# Plantillas de imágenes para redes

Generan las piezas semanales con un mismo estilo: papel crema con renglones, lomo dorado e ilustración como foto pegada ("Archivo"), y placas de números verde y crema.

## Uso
```bash
cd redes-plantillas && npm install && cd ..
node redes-plantillas/render.js especificacion.json carpeta-de-salida
```
Requiere Playwright con Chromium (ya instalado en la nube de Claude). Si el texto no entra, el script avisa con `AVISO …` y sale con código 2: hay que acortar el texto o bajar `titulo_tam`.

`especificacion.json` es una lista de piezas. Ejemplo completo: `ejemplos/ejemplo.json`. Usá `**texto**` para negrita y `|` en `titulo` para cortar la línea.

| `tipo` | Tamaño | Uso | Campos |
|---|---|---|---|
| `sabias-portada` | 1080×1350 | 1.ª lámina del carrusel de IG/FB | `numero`, `categoria`, `ilustracion` (ruta al SVG), `leyenda` (lugar · años), `titulo`, `dato` (frase "…" con el dato curioso), `titulo_tam` opcional |
| `sabias-lamina` | 1080×1350 | Láminas interiores | `etiqueta`, `titulo`, `pagina` ("2/5"), y uno o más de: `fechas` [[año, texto]], `parrafos`, `puntos`, `destacado`; `cierre: true` en la última (enlace + aviso); opcionales `cierre_texto` y `cierre_enlace` para cambiar el recuadro final (por defecto «Leé la historia completa en» + fariasfinanzas.com.ar/sabias-que, pensado para el carrusel del Sabías que) |
| `sabias-estado` | 1080×1920 | Estado de WhatsApp del Sabías que | los de la portada + `resumen` (1 o 2 frases) |
| `numeros-estado` | 1080×1920 | Estado de WhatsApp "La semana en 4 números" | `periodo`, `nota` (fecha del cierre), `tarjetas` [{`nombre`, `valor`, `variacion` (con signo + o -), `texto` (qué es, en una línea), `invertir` (opcional)}], `dato_util` |
| `numeros-x` | 1080×1350 | Placa vertical para el hilo de X de los viernes | igual que `numeros-estado`, sin `dato_util`, con `texto` corto |

Todas incluyen el aviso "Información general, no es recomendación de inversión" (en el carrusel, en la última lámina). Sin fotos de terceros, logos ajenos ni retratos de personas reales.

**Colores de la variación** (`numeros-estado` y `numeros-x`): ▲ en verde y ▼ en rojo, salvo el **riesgo país**, que va al revés: si sube es rojo y si baja es verde (pedido de Fabián, 02/01/2027). Se detecta solo por el `nombre` de la tarjeta ("Riesgo país"); con `invertir: true` o `false` se fuerza en cualquier tarjeta. Las imágenes que se arman a mano (por ejemplo la x-pizarra.png del viernes) siguen la misma regla.
