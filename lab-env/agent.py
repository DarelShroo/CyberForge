#!/usr/bin/env python3
"""CyberForge lab agent.

Runs inside the learner's own microVM. Only the lab runner can reach it, from
a network namespace with no other exits. It exposes a tiny JSON API:

    GET  /health                         -> agent status, loaded lab and session
    POST /labs/<lab>/reset               -> run the lab's runtime/setup.sh

Every successful reset opens a new *session* (random id). The web backend
records the session a learner's checks belong to, so results from an
environment that no longer exists (reset, container recreated) are never
shown as current.
    POST /labs/<lab>/checks/<check>      -> run runtime/checks/<check>.sh
    POST /exec   {"command": "..."}      -> run one non-interactive command
    POST /confirm                        -> the platform can still reach the agent

Interactive terminal (real PTY, for nano, vim, less, top, ssh, su...):
    POST /term                {"cols","rows"}  -> open a login shell, {"id"}
    GET  /term/<id>/output?since=N             -> long poll: output bytes from N
    POST /term/<id>/input     {"data"}         -> keystrokes
    POST /term/<id>/resize    {"cols","rows"}
    POST /term/<id>/close
Terminals are closed when a lab is reset (the environment they ran in is gone)
and after TERM_IDLE_SECONDS without the browser polling them.

Firewall safety net ("commit confirmed", as on network equipment): if a
command changes the nftables ruleset (nft or iptables-nft), the previous
ruleset is kept and restored automatically after ROLLBACK_SECONDS unless the
web backend confirms, over a NEW connection, that it can still reach the
agent. A learner can therefore practise default-deny policies without ever
locking the platform out of the lab.

Lab definitions live in /labs (mounted read-only from content/labs).
"""
from __future__ import annotations

import base64
import fcntl
import json
import os
import struct
import termios
import re
import shutil
import signal
import socket
import subprocess
import tempfile
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

LABS_DIR = Path(os.environ.get("LABS_DIR", "/labs"))
PORT = int(os.environ.get("AGENT_PORT", "7070"))
EXEC_TIMEOUT = int(os.environ.get("EXEC_TIMEOUT_SECONDS", "15"))
SCRIPT_TIMEOUT = int(os.environ.get("SCRIPT_TIMEOUT_SECONDS", "60"))
MAX_OUTPUT = 64 * 1024
MAX_COMMAND_LENGTH = 1000
ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")

ROLLBACK_SECONDS = int(os.environ.get("FIREWALL_ROLLBACK_SECONDS", "20"))
NFT = shutil.which("nft")

state = {"lab": None, "loaded_at": None, "session": None, "firewall_rollback_at": None}
reset_lock = threading.Lock()
firewall_lock = threading.Lock()
pending_rollback: dict = {}
# Last ruleset seen by the watchdog: commands typed in an interactive terminal
# do not go through /exec, so their firewall changes are detected by polling.
fw_seen: dict = {"ruleset": None}

TERM_MAX_SESSIONS = 4
TERM_IDLE_SECONDS = int(os.environ.get("TERM_IDLE_SECONDS", "1800"))
TERM_BUFFER = 256 * 1024
TERM_POLL_SECONDS = 20
TERM_ENV = {
    "PATH": "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
    "HOME": "/root",
    "USER": "root",
    "LOGNAME": "root",
    "SHELL": "/bin/bash",
    "LANG": "C.UTF-8",
    "TERM": "xterm-256color",
    "COLORTERM": "truecolor",
    "EDITOR": "nano",
    "VISUAL": "nano",
}


def ruleset() -> str | None:
    if not NFT:
        return None
    r = subprocess.run([NFT, "list", "ruleset"], capture_output=True, text=True, timeout=10)
    return r.stdout if r.returncode == 0 else None


BASELINE_RULESET = Path("/run/cyberforge/baseline.nft")


def restore_ruleset(saved: str) -> None:
    """Restore a saved ruleset; if it cannot be parsed back (e.g. iptables-nft
    extensions), fall back to the start-up ruleset."""
    for candidate in (saved, BASELINE_RULESET.read_text() if BASELINE_RULESET.exists() else ""):
        subprocess.run([NFT, "flush", "ruleset"], capture_output=True, timeout=10)
        if not candidate.strip():
            return
        r = subprocess.run([NFT, "-f", "-"], input=candidate, capture_output=True, text=True, timeout=10)
        if r.returncode == 0:
            return


def clamp_size(data: dict) -> tuple[int, int]:
    def num(key, default, lo, hi):
        value = data.get(key, default)
        if not isinstance(value, int):
            raise ValueError(f"'{key}' debe ser un entero")
        return max(lo, min(hi, value))
    return num("cols", 100, 20, 400), num("rows", 30, 5, 200)


class Terminal:
    """A login shell attached to a pseudo-terminal, with its output buffered
    so the browser can fetch it by offset (long polling)."""

    def __init__(self, cols: int, rows: int):
        self.id = uuid.uuid4().hex
        self.master, slave = os.openpty()
        self._winsize(slave, cols, rows)
        # setsid --ctty: new session whose controlling terminal is the PTY, so
        # job control, Ctrl+C and full-screen programs behave as in SSH.
        self.proc = subprocess.Popen(
            ["setsid", "--ctty", "bash", "--login"],
            stdin=slave, stdout=slave, stderr=slave,
            cwd="/root", env=TERM_ENV, close_fds=True,
        )
        os.close(slave)
        self.buffer = bytearray()
        self.base = 0  # absolute offset of buffer[0]
        self.closed = False
        self.reason = None
        self.exit_code = None
        self.last_seen = time.monotonic()
        self.cond = threading.Condition()
        threading.Thread(target=self._reader, daemon=True).start()

    @staticmethod
    def _winsize(fd: int, cols: int, rows: int) -> None:
        fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack("HHHH", rows, cols, 0, 0))

    def _append(self, data: bytes) -> None:
        with self.cond:
            self.buffer += data
            if len(self.buffer) > TERM_BUFFER:
                drop = len(self.buffer) - TERM_BUFFER
                del self.buffer[:drop]
                self.base += drop
            self.cond.notify_all()

    def notice(self, text: str) -> None:
        self._append(f"\r\n\x1b[33m[{text}]\x1b[0m\r\n".encode())

    def _reader(self) -> None:
        while True:
            try:
                data = os.read(self.master, 65536)
            except OSError:  # EIO: the shell exited and the PTY was closed
                data = b""
            if not data:
                break
            self._append(data)
        self.exit_code = self.proc.wait()
        with self.cond:
            self.closed = True
            self.reason = self.reason or "exit"
            self.cond.notify_all()
        try:
            os.close(self.master)
        except OSError:
            pass

    def read(self, since: int, wait: float) -> dict:
        self.last_seen = time.monotonic()
        with self.cond:
            end = lambda: self.base + len(self.buffer)  # noqa: E731
            if since >= end() and not self.closed:
                self.cond.wait(timeout=wait)
            start = max(since, self.base)
            chunk = bytes(self.buffer[start - self.base:])
            return {
                "data": base64.b64encode(chunk).decode("ascii"),
                "next": end(),
                "lost": start > since,  # part of the output was discarded (buffer full)
                "closed": self.closed and start + len(chunk) >= end(),
                "reason": self.reason,
                "exit_code": self.exit_code,
            }

    def write(self, data: str) -> None:
        if self.closed:
            raise ValueError("La terminal está cerrada")
        self.last_seen = time.monotonic()
        payload = data.encode("utf-8")
        while payload:
            payload = payload[os.write(self.master, payload):]

    def resize(self, cols: int, rows: int) -> None:
        if not self.closed:
            self._winsize(self.master, cols, rows)  # the kernel sends SIGWINCH

    def close(self, reason: str) -> None:
        if self.closed:
            return
        self.reason = reason
        # SIGHUP, as when an SSH connection drops: bash forwards it to its jobs.
        # Daemons started from the terminal (sshd, nginx...) detach and survive.
        for sig in (signal.SIGHUP, signal.SIGKILL):
            try:
                os.killpg(self.proc.pid, sig)
            except ProcessLookupError:
                break
            try:
                self.proc.wait(timeout=1)
                break
            except subprocess.TimeoutExpired:
                continue


terminals: dict[str, Terminal] = {}
terminals_lock = threading.Lock()


def get_terminal(term_id: str) -> Terminal:
    with terminals_lock:
        term = terminals.get(term_id)
    if term is None:
        raise FileNotFoundError("La terminal no existe (se cerró o el laboratorio se reinició)")
    return term


def close_terminals(reason: str) -> None:
    with terminals_lock:
        sessions = list(terminals.values())
        terminals.clear()
    for term in sessions:
        term.close(reason)


def firewall_watchdog() -> None:
    tick = 0
    while True:
        time.sleep(1)
        tick += 1
        with terminals_lock:
            open_terms = [t for t in terminals.values() if not t.closed]
        if open_terms and tick % 2 == 0:
            current = ruleset()
            with firewall_lock:
                if fw_seen["ruleset"] is None:
                    fw_seen["ruleset"] = current
                elif current is not None and current != fw_seen["ruleset"]:
                    # Changed from a terminal: same commit-confirmed protection as /exec.
                    if not pending_rollback:
                        pending_rollback["ruleset"] = fw_seen["ruleset"]
                    pending_rollback["deadline"] = time.monotonic() + ROLLBACK_SECONDS
                    fw_seen["ruleset"] = current
                    # Wake the browser's pending output polls so the platform
                    # confirms access now, well before the rollback deadline.
                    for term in open_terms:
                        with term.cond:
                            term.cond.notify_all()
        with firewall_lock:
            if pending_rollback and time.monotonic() > pending_rollback["deadline"]:
                restore_ruleset(pending_rollback["ruleset"])
                pending_rollback.clear()
                fw_seen["ruleset"] = ruleset()
                state["firewall_rollback_at"] = time.strftime("%Y-%m-%dT%H:%M:%S%z")
                print("[agent] cortafuegos revertido: la plataforma no confirmó el acceso", flush=True)
                for term in open_terms:
                    term.notice("cortafuegos revertido: la plataforma perdió el acceso al laboratorio y se han restaurado las reglas anteriores")
        if tick % 30 == 0:
            now = time.monotonic()
            with terminals_lock:
                stale = [t for t in terminals.values() if t.closed or now - t.last_seen > TERM_IDLE_SECONDS]
                for t in stale:
                    terminals.pop(t.id, None)
            for t in stale:
                t.close("idle")


def run(argv: list[str], timeout: int, cwd: str = "/root") -> dict:
    """Run a process with output captured to temp files.

    Files (not pipes) are used on purpose: if the command leaves a daemon
    running in the background (e.g. restarting sshd), we must not block
    waiting for a pipe that the daemon keeps open.
    """
    with tempfile.TemporaryFile() as out, tempfile.TemporaryFile() as err:
        started = time.monotonic()
        proc = subprocess.Popen(
            argv,
            cwd=cwd,
            stdin=subprocess.DEVNULL,
            stdout=out,
            stderr=err,
            start_new_session=True,
            env={
                "PATH": "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
                "HOME": "/root",
                "LANG": "C.UTF-8",
                "TERM": "dumb",
            },
        )
        timed_out = False
        try:
            proc.wait(timeout=timeout)
        except subprocess.TimeoutExpired:
            timed_out = True
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
            proc.wait()
        duration_ms = int((time.monotonic() - started) * 1000)

        def read(fh) -> tuple[str, bool]:
            fh.seek(0)
            data = fh.read(MAX_OUTPUT + 1)
            return data[:MAX_OUTPUT].decode("utf-8", errors="replace"), len(data) > MAX_OUTPUT

        stdout, out_trunc = read(out)
        stderr, err_trunc = read(err)

    return {
        "exit_code": proc.returncode,
        "stdout": stdout,
        "stderr": stderr,
        "timed_out": timed_out,
        "truncated": out_trunc or err_trunc,
        "duration_ms": duration_ms,
    }


def lab_runtime(lab: str) -> Path:
    if not ID_RE.match(lab):
        raise ValueError("Identificador de laboratorio no válido")
    runtime = LABS_DIR / lab / "runtime"
    if not (runtime / "setup.sh").is_file():
        raise FileNotFoundError(f"El laboratorio '{lab}' no tiene runtime/setup.sh")
    return runtime


class Handler(BaseHTTPRequestHandler):
    server_version = "CyberForgeLabAgent/1.0"

    def log_message(self, fmt, *args):  # concise single-line access log
        print(f"[agent] {self.command} {self.path} -> {args[1] if len(args) > 1 else ''}", flush=True)

    def send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json(self) -> dict:
        length = int(self.headers.get("Content-Length") or 0)
        if length > 16 * 1024:
            raise ValueError("Petición demasiado grande")
        raw = self.rfile.read(length) if length else b"{}"
        data = json.loads(raw or b"{}")
        if not isinstance(data, dict):
            raise ValueError("Se esperaba un objeto JSON")
        return data

    def do_GET(self):
        url = urlsplit(self.path)
        parts = [p for p in url.path.split("/") if p]
        try:
            if parts == ["health"]:
                with terminals_lock:
                    open_terms = sum(1 for t in terminals.values() if not t.closed)
                return self.send_json(200, {"status": "ok", **state, "terminals": open_terms})
            if len(parts) == 3 and parts[0] == "term" and parts[2] == "output":
                query = parse_qs(url.query)
                since = int(query.get("since", ["0"])[0])
                if since < 0:
                    raise ValueError("'since' no válido")
                result = get_terminal(parts[1]).read(since, TERM_POLL_SECONDS)
                with firewall_lock:
                    result["firewall_pending"] = bool(pending_rollback)
                return self.send_json(200, result)
            self.send_json(404, {"error": "Ruta no encontrada"})
        except ValueError as exc:
            self.send_json(400, {"error": str(exc)})
        except FileNotFoundError as exc:
            self.send_json(404, {"error": str(exc)})

    def do_POST(self):
        try:
            parts = [p for p in self.path.split("/") if p]
            if parts == ["exec"]:
                return self.handle_exec(self.read_json())
            if parts == ["confirm"]:
                with firewall_lock:
                    pending_rollback.clear()
                return self.send_json(200, {"ok": True})
            if parts == ["term"]:
                return self.handle_term_open(self.read_json())
            if len(parts) == 3 and parts[0] == "term":
                return self.handle_term(parts[1], parts[2], self.read_json())
            if len(parts) == 3 and parts[0] == "labs" and parts[2] == "reset":
                return self.handle_reset(parts[1])
            if len(parts) == 4 and parts[0] == "labs" and parts[2] == "checks":
                return self.handle_check(parts[1], parts[3])
            self.send_json(404, {"error": "Ruta no encontrada"})
        except (ValueError, json.JSONDecodeError) as exc:
            self.send_json(400, {"error": str(exc)})
        except FileNotFoundError as exc:
            self.send_json(404, {"error": str(exc)})
        except Exception as exc:  # never crash the agent on a bad request
            print(f"[agent] error: {exc!r}", flush=True)
            self.send_json(500, {"error": "Error interno del agente"})

    def handle_exec(self, data: dict) -> None:
        command = data.get("command")
        if not isinstance(command, str) or not command.strip():
            raise ValueError("El comando no puede estar vacío")
        if len(command) > MAX_COMMAND_LENGTH:
            raise ValueError(f"El comando supera {MAX_COMMAND_LENGTH} caracteres")
        before = ruleset()
        result = run(["bash", "-c", command], EXEC_TIMEOUT)
        after = ruleset()
        result["firewall_changed"] = before is not None and after != before
        with firewall_lock:
            if after is not None:
                fw_seen["ruleset"] = after
        if result["firewall_changed"]:
            with firewall_lock:
                if not pending_rollback:  # keep the last ruleset known to be reachable
                    pending_rollback["ruleset"] = before
                pending_rollback["deadline"] = time.monotonic() + ROLLBACK_SECONDS
        self.send_json(200, result)

    def handle_term_open(self, data: dict) -> None:
        cols, rows = clamp_size(data)
        # Reference ruleset taken BEFORE the shell exists: otherwise a change typed
        # before the watchdog's first look would be its baseline, with no rollback.
        current = ruleset()
        with firewall_lock:
            if fw_seen["ruleset"] is None:
                fw_seen["ruleset"] = current
        with terminals_lock:
            if sum(1 for t in terminals.values() if not t.closed) >= TERM_MAX_SESSIONS:
                raise ValueError(f"Hay demasiadas terminales abiertas (máximo {TERM_MAX_SESSIONS}). Cierra alguna.")
            term = Terminal(cols, rows)
            terminals[term.id] = term
        self.send_json(200, {"id": term.id, "session": state["session"]})

    def handle_term(self, term_id: str, action: str, data: dict) -> None:
        if not re.fullmatch(r"[0-9a-f]{32}", term_id):
            raise ValueError("Identificador de terminal no válido")
        term = get_terminal(term_id)
        if action == "input":
            text = data.get("data")
            if not isinstance(text, str):
                raise ValueError("'data' debe ser texto")
            term.write(text)
        elif action == "resize":
            term.resize(*clamp_size(data))
        elif action == "close":
            with terminals_lock:
                terminals.pop(term_id, None)
            term.close("closed")
        else:
            raise FileNotFoundError("Ruta no encontrada")
        self.send_json(200, {"ok": True})

    def handle_reset(self, lab: str) -> None:
        runtime = lab_runtime(lab)
        with reset_lock:
            # The shells ran in the environment that is about to be rebuilt.
            close_terminals("reset")
            with firewall_lock:
                pending_rollback.clear()
                fw_seen["ruleset"] = None
            state["firewall_rollback_at"] = None
            result = run(["bash", str(runtime / "setup.sh")], SCRIPT_TIMEOUT, cwd=str(runtime))
            ok = result["exit_code"] == 0 and not result["timed_out"]
            if ok:
                state.update(lab=lab, loaded_at=time.strftime("%Y-%m-%dT%H:%M:%S%z"), session=uuid.uuid4().hex)
            else:
                # A half-applied setup is not a known state: nothing is loaded.
                state.update(lab=None, loaded_at=None, session=None)
        self.send_json(200, {"ok": ok, **state, "output": result["stdout"] + result["stderr"]})

    def handle_check(self, lab: str, check: str) -> None:
        if not ID_RE.match(check):
            raise ValueError("Identificador de comprobación no válido")
        script = lab_runtime(lab) / "checks" / f"{check}.sh"
        if not script.is_file():
            raise FileNotFoundError(f"No existe la comprobación '{check}'")
        result = run(["bash", str(script)], SCRIPT_TIMEOUT, cwd=str(script.parent))
        lines = [line for line in result["stdout"].strip().splitlines() if line.strip()]
        self.send_json(200, {
            "check": check,
            "passed": result["exit_code"] == 0 and not result["timed_out"],
            "message": lines[-1] if lines else "La comprobación no devolvió ningún mensaje",
            "details": lines[:-1],
        })


DNS_ADDRESS = ("127.0.0.11", 53)


def dns_server(platform_ip: str) -> None:
    """Internal DNS: answers only for "web" (the platform's address) and says
    that nothing else exists. It listens on the loopback interface, so a learner
    who forgets to allow "lo" loses name resolution, as on a real server."""
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.bind(DNS_ADDRESS)
    while True:
        try:
            query, client = sock.recvfrom(512)
            pos, labels = 12, []
            while query[pos]:
                labels.append(query[pos + 1:pos + 1 + query[pos]])
                pos += query[pos] + 1
            question = query[12:pos + 5]
            found = len(labels) == 1 and labels[0].lower() == b"web"
            answer = b""
            if found and question[-4:] == b"\x00\x01\x00\x01":  # A, IN
                answer = b"\xc0\x0c\x00\x01\x00\x01\x00\x00\x02\x58\x00\x04" + socket.inet_aton(platform_ip)
            flags = b"\x85\x80" if found else b"\x85\x83"  # NOERROR / NXDOMAIN
            header = query[:2] + flags + struct.pack("!HHHH", 1, 1 if answer else 0, 0, 0)
            sock.sendto(header + question + answer, client)
        except (IndexError, OSError):  # malformed query, or blocked by the learner's firewall
            continue


def main() -> None:
    platform_ip = os.environ.pop("CYBERFORGE_PLATFORM_IP", "")
    if platform_ip:
        threading.Thread(target=dns_server, args=(platform_ip,), daemon=True).start()
    threading.Thread(target=firewall_watchdog, daemon=True).start()
    server = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    signal.signal(signal.SIGTERM, lambda *_: threading.Thread(target=server.shutdown).start())
    print(f"[agent] escuchando en :{PORT}, laboratorios en {LABS_DIR}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
