# Minero de aceleraCOIN (ACLC)

Minero de prueba de trabajo del taller aceleraCOIN. Cada bloque es la línea

    NUM_BLOQUE|HASH_ANTERIOR|TRANSACCIONES|NOMBRE|DIRECCION|NONCE

y el minero busca el primer nonce cuyo SHA-256 empiece por el prefijo pedido.

Estado: **prototipo 0.9**, sin auditar. No usar en producción.
