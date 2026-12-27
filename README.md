# Pica Boricua — PROTOTIPO DE ESCENA (copia de prueba)

La nueva piel del juego: la **escena ilustrada aprobada por René**
(maqueta v3, landscape) convertida en mesa jugable, sobre el motor
intacto de la v16. **No es el sitio de producción** — ese sigue siendo
https://picaboricua.com/ (v16, sin tocar).

Repo de prueba: `renito-san/pica-boricua-escena-prueba`
URL: https://renito-san.github.io/pica-boricua-escena-prueba/

## Qué es esta copia

- La pantalla principal es la escena: la ilustración de base
  (`escena.webp`, desde `base-v3.png`) con el **tablero tocable sobre
  el fieltro**, alineado por homografía al quad medido de la maqueta
  (395,748) (1525,748) (1655,922) (265,922) en espacio 1920×1080.
- **Geometría oficial del tablero (planta de René, 2026-12-27):**
  4 filas de 6 a lo largo — desde el jugador: **19-24 · 13-18 · 7-12 ·
  1-6**. La **línea** es la fila de 6; la **cuarta** es la columna de
  4 que cruza ({1,7,13,19} es la del 19); **bajando** conserva el
  bloque 2×2 del juego (la otra jugada de 4, mismo pago 5× y tope $20:
  en esta geometría la columna ya es la cuarta oficial).
  Los carriles de la pista (ROWS del motor) NO cambian.
- El **globo del piquero** vive junto a él en la escena y guía el
  flujo: saludo → jugada → monto → «¡Nadie más!» → relato de la
  carrera → resultado (las líneas salen del propio `say()` del motor).
- Al correr, la pista del motor aparece sobre la escena como
  **«vista de la definición»** (con su photo finish y su medallón);
  al liquidar, la vista vuelve sola a la mesa.
- La **franja inferior** (la antigua tarjeta de apuestas, vestida de
  madera) lleva saldo, tipos de apuesta, fichas de monto y ¡A CORRER!,
  sin tapar ni una casilla.

## Neutralizaciones (copia de prueba)

1. **Torneo en línea desactivado:** sin servidor — los tres caminos de
   red del módulo (envío de puntos, tabla, campeones) están stubbeados
   en el propio código; ningún dato sale del teléfono. La Copa local
   sigue contando. En el código servido no queda ni el nombre del
   servicio (grep: 0).
2. **Sin analítica:** el script de conteo y todas sus llamadas están
   fuera (grep: 0). Tampoco se escribe la clave de medición de
   instalaciones; las demás claves `picaspr_*` quedan intactas.
3. **Sonido intacto:** el bloque cerrado PicaSnd es byte a byte el de
   la v15/v16 (sha256 `a644d5f5…f43b725`, verificado tras la
   transformación) y los WAV son los mismos archivos.
4. **Publicación:** el repo solo admite archivos de texto por el
   conector, así que la copia publicada difiere de esta carpeta en:
   la imagen de la escena viaja incrustada (data URI) en el
   `index.html` publicado; los iconos y el logo se cargan desde
   https://picaboricua.com/ (archivos idénticos); el service worker
   publicado sirve los sonidos desde producción y los cachea.
   En la **primera** apertura los sonidos pueden no sonar (el motor
   pide los WAV antes de que el service worker tome control); desde
   la segunda apertura suenan siempre. Esta carpeta local sí trae
   los archivos reales y suena desde el primer momento.

## Cómo se construyó

`transform.py` aplica sobre una copia de la v16 las sustituciones
verificadas una a una (título, URL del juego, neutralizaciones,
`selectionFor` con la geometría oficial, el «¡Nadie más!», los textos
de ayuda y la sección de la escena), y `proto-append.html` trae el CSS
y el script de montaje de la escena que van al final del `index.html`.
El motor (carrera, juez, pagos, puntos) no se reescribió: la prueba
heredada `tests/verificar-juez.mjs` pasa sobre este archivo con
equivalencia total contra la v15 (1,000 carreras, 0 diferencias).

Este repo se puede borrar cuando René juzgue el prototipo.
