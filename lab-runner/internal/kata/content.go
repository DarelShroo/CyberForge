package kata

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"io"
	"io/fs"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
)

// contentStore convierte los guiones de un laboratorio en un disco ext4 de solo
// lectura. Cada laboratorio tiene el suyo: las comprobaciones de los demás
// contienen las respuestas. Se reutiliza mientras el contenido no cambie.
type contentStore struct {
	source, dir string
	mu          sync.Mutex
}

func (c *contentStore) device(ctx context.Context, labID string) (string, error) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if err := os.MkdirAll(c.dir, 0o700); err != nil {
		return "", err
	}
	stage, err := os.MkdirTemp(c.dir, "stage-")
	if err != nil {
		return "", err
	}
	defer os.RemoveAll(stage)

	hash, size := sha256.New(), int64(0)
	for _, dir := range []string{"_common", filepath.Join(labID, "runtime")} {
		copied, err := copyTree(filepath.Join(c.source, dir), filepath.Join(stage, "root", dir), hash, dir)
		if err != nil {
			return "", err
		}
		size += copied
	}
	image := filepath.Join(c.dir, labID+"-"+hex.EncodeToString(hash.Sum(nil))[:16]+".img")
	if _, err := os.Stat(image); err != nil {
		partial := filepath.Join(stage, "image")
		blocks := fmt.Sprintf("%dk", size/1024*5/4+4096)
		if err := run(ctx, "", "mkfs.ext4", "-q", "-F", "-m", "0", "-O", "^has_journal", "-L", "labs",
			"-d", filepath.Join(stage, "root"), partial, blocks); err != nil {
			return "", err
		}
		if err := run(ctx, "", "debugfs", "-w", "-R", "rmdir lost+found", partial); err != nil {
			return "", err
		}
		if err := os.Chmod(partial, 0o400); err != nil {
			return "", err
		}
		if err := os.Rename(partial, image); err != nil {
			return "", err
		}
		c.forget(ctx, labID, image)
	}
	// --nooverlap reutiliza el dispositivo si la imagen ya tiene uno.
	out, err := exec.CommandContext(ctx, "losetup", "--read-only", "--nooverlap", "--find", "--show", image).Output()
	if err != nil {
		return "", fmt.Errorf("losetup: %w", err)
	}
	return strings.TrimSpace(string(out)), nil
}

// forget retira las versiones anteriores. Si una máquina aún usa alguna, el
// núcleo conserva dispositivo y fichero hasta que termine.
func (c *contentStore) forget(ctx context.Context, labID, current string) {
	old, _ := filepath.Glob(filepath.Join(c.dir, labID+"-*.img"))
	for _, image := range old {
		// El nombre de un laboratorio puede ser prefijo del de otro.
		if image == current || len(filepath.Base(image)) != len(filepath.Base(current)) {
			continue
		}
		if out, err := exec.CommandContext(ctx, "losetup", "--noheadings", "--output", "NAME", "--associated", image).Output(); err == nil {
			for _, device := range strings.Fields(string(out)) {
				_ = run(ctx, "", "losetup", "--detach", device)
			}
		}
		_ = os.Remove(image)
	}
}

// copyTree copia solo ficheros y directorios normales y los añade a la huella.
func copyTree(from, to string, hash io.Writer, name string) (size int64, err error) {
	err = filepath.WalkDir(from, func(path string, entry fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		relative, err := filepath.Rel(from, path)
		if err != nil {
			return err
		}
		target := filepath.Join(to, relative)
		switch {
		case entry.IsDir() && entry.Name() == "__pycache__":
			return filepath.SkipDir
		case entry.IsDir():
			return os.MkdirAll(target, 0o755)
		case !entry.Type().IsRegular():
			return fmt.Errorf("%s no es un fichero normal", path)
		}
		info, err := entry.Info()
		if err != nil {
			return err
		}
		data, err := os.ReadFile(path)
		if err != nil {
			return err
		}
		mode := os.FileMode(0o644)
		if info.Mode()&0o111 != 0 {
			mode = 0o755
		}
		size += int64(len(data)) + 4096
		fmt.Fprintf(hash, "%s/%s %o %d\n", name, relative, mode, len(data))
		if _, err := hash.Write(data); err != nil {
			return err
		}
		return os.WriteFile(target, data, mode)
	})
	return size, err
}
