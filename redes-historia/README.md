# Historia diaria "Tu mañana en 5 datos"

Rama `redes/historias` (no se mergea a main). La usa la tarea programada de lunes a viernes a las 8.

- `redes-historia/historia.py espec.json salida.png` genera la historia 1080x1920 (ver el docstring para el formato de `espec.json`). Sale con código 2 si el texto no entra.
- Las imágenes de cada día quedan en `redes/historias/historia-AAAA-MM-DD.png` y Buffer las toma de
  `https://raw.githubusercontent.com/fabianfar/asesoria/redes/historias/redes/historias/historia-AAAA-MM-DD.png`.
