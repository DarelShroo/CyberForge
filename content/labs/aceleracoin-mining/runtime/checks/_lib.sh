# Utilidades de las comprobaciones de "aceleracoin-mining". Convención: la
# última línea impresa es el mensaje para el alumno; 0 = superada, 1 = no.
pass() { echo "$1"; exit 0; }
fail() { echo "$1"; exit 1; }
A=/root/aceleracoin

# Comprueba un bloque 4 minado con la dificultad indicada.
check_block() {
  local file="$1" pattern="$2"
  [[ -s $file ]] || fail "No encuentro $file. Escribe en él la línea completa del bloque 4 minado."
  python3 - "$file" "$pattern" "$A/cadena.txt" <<'PY'
import hashlib, sys
path, pattern, chain = sys.argv[1:]
line = next((l.rstrip('\n') for l in open(path, encoding='utf-8') if l.strip()), '')
h = lambda s: hashlib.sha256(s.encode('utf-8')).hexdigest()
prev = h(open(chain, encoding='utf-8').read().splitlines()[3])
f = line.split('|')
if len(f) != 6:
    print(f'La línea tiene {len(f)} campos separados por | y deben ser 6: NUM_BLOQUE|HASH_ANTERIOR|TRANSACCIONES|NOMBRE|DIRECCION|NONCE.'); sys.exit(1)
expected = ['4', prev, 'Elena->Ana:2;Bruno->David:1;', 'alumno', 'ACLC-DEMO-ALUMNO']
names = ['NUM_BLOQUE', 'HASH_ANTERIOR', 'TRANSACCIONES', 'NOMBRE', 'DIRECCION']
for name, got, exp in zip(names, f, expected):
    if got != exp:
        extra = ' Debe ser el hash completo del bloque 3 de cadena.txt (calculado, no copiado del campo de otro bloque).' if name == 'HASH_ANTERIOR' else ''
        print(f'El campo {name} es «{got[:70]}» y debería ser «{exp}».{extra}'); sys.exit(1)
if not f[5].isdigit():
    print('El NONCE debe ser un número entero.'); sys.exit(1)
d = h(line)
if not d.startswith(pattern):
    hint = ' Los ceros tienen que ir al PRINCIPIO del hash.' if pattern in d else ''
    print(f'El hash de esa línea es {d[:16]}… y no empieza por {pattern}.{hint}'); sys.exit(1)
print(f'Correcto: con el nonce {f[5]} el hash es {d[:20]}…, que empieza por {pattern}. Verificarlo ha costado un solo hash.')
PY
}
