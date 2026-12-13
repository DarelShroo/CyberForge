Has aplicado las medidas de la unidad: procedimiento, erradicación,
recuperación, cuarentena, escalado y lecciones aprendidas.

- **Causa raíz**, que es el 80 % del análisis.
  - El atacante no explotó ninguna vulnerabilidad. Usó un **servicio
    legítimo** (SSH con contraseña) y una contraseña débil adivinada por
    **fuerza bruta**: el caso más frecuente según el material.
  - Desde ahí: sudo (un comercial con privilegios), una cuenta con UID 0,
    claves SSH, un cron y una copia dormida del cifrador.
- **Erradicación radical**, la recomendación *lean* de pulcritud.
  - Se elimina todo lo del atacante: cuenta, claves, binario y tareas.
  - Se cierra la vía de entrada: cuenta bloqueada, fuera de sudo e IP
    bloqueada.
  - Se respeta lo legítimo: la clave de comercial2 y la copia diaria.
- **Recuperación sin precipitarse.**
  - Las copias del 5 y del 6 contenían la muestra dormida. Restaurarlas
    habría reproducido el incidente.
  - La del 4 era la última limpia. Se pierden dos días de trabajo, como
    advierte el material.
- **Cuarentena.** El sistema vuelve a producción con vigilancia reforzada
  por **hash**, no por nombre. En una empresa con SOC, esta vigilancia
  estaría centralizada en el SIEM y el EDR.
- **Escalado.**
  - Peligrosidad **alta** en la Guía Nacional. El cifrado es
    «modificación no autorizada de información» (la Tabla 3 cita
    expresamente el ransomware), el servidor es un «sistema infectado» y
    comercial2 es una cuenta con privilegios comprometida: los tres tipos
    son de nivel alto. «Sabotaje» e «interrupciones» (muy alto) se refieren
    a causas físicas o ajenas, no a un cifrado.
  - Al ser **alto**, la notificación al CSIRT es obligatoria para los
    sujetos obligados, con notificación inicial inmediata.
  - La salida de `clientes.csv` es una **brecha de datos personales**:
    notificación a la AEPD en **72 horas** (art. 33 del RGPD).
  - CSIRT de referencia: **INCIBE-CERT**.
  - Se avisa al **CISO** y al **CLO** (jurídico).
  - No se paga: hay copia limpia y pagar no evita la publicación.
- **Lecciones aprendidas.** Causa, **coste (16 860 €)** y medidas:
  - SSH solo con clave o doble factor;
  - bloqueo tras intentos fallidos;
  - mínimo privilegio;
  - copias desconectadas o inmutables, con análisis antes de restaurar;
  - vigilancia de inicios de sesión.

  Conocer el coste es lo que hace que la dirección invierta antes de que se
  repita.
