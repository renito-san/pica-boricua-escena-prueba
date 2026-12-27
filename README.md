# Pica Boricua — PROTOTIPO DE ESCENA v2 (copia de prueba)

La escena ilustrada aprobada por René (composición de la maqueta v3)
convertida en mesa jugable, **reescrita desde cero** como aplicación
nacida para la escena — sin empalmes sobre la v16. La diferencia grande
contra la v1 de este mismo repo: **la carrera corre DENTRO de la
escena** — los 24 caballitos se animan sobre el anillo pintado de la
caseta, con la física y el juez del motor actual; ya no hay «vista de
la definición» enmarcada que saque al jugador de la caseta.

**No es el sitio de producción** — ese sigue siendo
https://picaboricua.com/ (v16, sin tocar).

Repo de prueba: `renito-san/pica-boricua-escena-prueba`
URL: https://renito-san.github.io/pica-boricua-escena-prueba/

## Qué es esta copia

- **Base NUEVA generada** desde las dos ilustraciones originales de
  René, con la misma composición aprobada de la maqueta v3 y **la
  pista del anillo VACÍA** (sin caballitos pintados): los pone la
  animación. Medidas de la pista pintada sobre la base (lienzo
  1920×1080): centro (1047, 447); carril exterior rx 222, ry 53.
- **El anillo animado:** los 24 caballitos (sprite plano en la paleta
  de la escena, con su placa numerada del color de su carril) corren
  en carriles elípticos medidos sobre la pista pintada — escala y
  orden de dibujo por lado (lejos = más pequeños y detrás; cerca =
  más grandes y por delante), volteo por tangente, y una copia de la
  base con `clip-path` hace que el piquero oculte el tramo izquierdo
  de la pista, como en la caseta real. La **marca blanca** de la meta
  está en el arco 0. La definición hace **zoom ×2.02 dentro de la
  escena** sobre el centro de la pista: quién se pasa de la línea se
  ve pasarse, y el ganador queda junto a la marca.
- **Geometría oficial del tablero (planta de René, 2026-12-27):**
  4 filas de 6 a lo largo del fieltro — desde el jugador:
  **19-24 · 13-18 · 7-12 · 1-6** — alineadas al fieltro por
  homografía (quad TL(430,736) TR(1490,736) BR(1780,908) BL(140,908)).
  La **línea** es la fila de 6; la **cuarta** es la columna de 4 que
  cruza ({1,7,13,19} es la del 19); **bajando** es el bloque 2×2
  (decisión aprobada en la v1: mismo pago 5× y tope $20). Los
  carriles de la pista (ROWS del motor) NO cambian.
- El **globo del piquero** vive junto a él y guía el flujo: saludo →
  jugada → monto → «¡Nadie más!» → relato de la carrera → resultado.
  Al apostar, el marcador (billete + ficha de dominó) vuela desde las
  manos del jugador hasta la casilla.
- La **franja lateral** lleva saldo, tipos de apuesta, fichas de
  monto, ¡A CORRER!, el panel de resultado (se trae a la vista al
  liquidar) y el historial, sin tapar ni una casilla.
- **Presentación:** landscape primero. **Manda la rotación del
  teléfono; la página nunca pelea con ella.** En portrait, la puerta
  de giro (con la **maqueta v3 terminada** y un teléfono animado que
  se gira solo) pide girar el teléfono: en cuanto el viewport pasa a
  landscape, la puerta desaparece y el juego corre en el landscape
  NATIVO. El botón «Girar la vista» queda solo como respaldo para
  navegadores que no rotan (webviews con la app en vertical): es
  consciente de la orientación (`screen.orientation.angle` escoge la
  dirección de la rotación CSS) y su CSS vive solo dentro del media
  query portrait — al llegar el landscape real se desmonta limpio,
  sin doble rotación en ningún punto. La etapa llena el marco en
  ambos modos, sin franjas muertas.

## Lo que se reutilizó EXACTO (activo congelado, no es empalme)

- El bloque de sonido **PicaSnd** de la v15/v16, byte a byte
  (sha256 `a644d5f5…f43b725`, asertado en cada build por
  `build.py`, que lo extrae en vivo del build congelado de la v16).
- La **lógica del motor**: física/inercia, juez (gana el poste más
  cerca de la marca sin pasarse), tabla de pagos (número 20×, línea
  4×, cuarta 5×, bajando 5×), sorteo y puntos de caseta — extraídos
  verbatim por el build. El juez mide sobre los caminos de carril de
  la v16 (círculos de centro (200,150), radio LANE_R), reconstruidos
  idénticos en un SVG oculto.
- Las claves `localStorage` **`picaspr_*`** intactas.

## Verificación (sobre el archivo construido)

- **Juez:** la prueba heredada `tests/verificar-juez.mjs` contra la
  v16: **1,000 carreras, 0 discrepancias** con el juicio
  independiente; liquidaciones 0 errores; equivalencia con la v16:
  1,000 carreras, 0 diferencias.
- **Mapeo de apuestas:** 10/10 casos (número, línea, cuarta y los
  tres casos de bajando, incluidos los bordes).
- **Carreras reales headless** en landscape 932×430 y en vista girada
  390×844: selección al tacto, definición con zoom dentro de la
  escena, liquidación con ganador válido y **saldo exacto**
  ($50 → $48 apostando $2 al número y perdiendo, en ambos modos).
- **Neutralización:** grep sobre el index servido = **0**
  (sin Supabase, sin GoatCounter, sin envío de puntos; el torneo queda
  desactivado con su nota en la franja).

## Neutralizaciones (copia de prueba)

1. **Torneo en línea desactivado:** la app no contiene cliente de red
   alguno; ningún dato sale del teléfono. Los puntos de caseta se
   guardan localmente, como en la copia local.
2. **Sin analítica:** ningún script de conteo ni llamadas (grep: 0).
3. **Sonido intacto:** PicaSnd byte a byte y los WAV son los mismos
   archivos de producción.
4. **Publicación:** la escena, el sprite y la imagen de la puerta
   son **archivos `.webp` separados** del repo (`escena.webp`,
   `caballo.webp`, `puerta.webp` — esta última reducida a 1120 px de
   ancho, lo que la puerta muestra a ≤560 px CSS) y el service
   worker (caché `pica-escena-prototipo-v6`) los cachea por su lado.
   El `index.html` pesa **67,495 bytes** (la versión data-URI pesaba
   1,965,356: el HTML gigante llegó a tumbar la carga en WebKit).
   Los iconos y el logo se cargan desde https://picaboricua.com/
   (archivos idénticos) y el service worker sirve los sonidos desde
   producción y los cachea. En la **primera** apertura los sonidos
   pueden no sonar (el motor pide los WAV antes de que el service
   worker tome control); desde la segunda apertura suenan siempre.
   La carpeta local trae los archivos reales y suena desde el
   primer momento.

## Cómo se construyó

`build.py` ensambla `index.html` desde piezas nuevas de esta carpeta
(`work/src-index.html`, `work/src-app.js`) + las piezas verbatim del
motor y PicaSnd extraídas en vivo de la v16. `build-publish.py`
genera esta carpeta `publish/` con reemplazos contados y verificados.

Este repo se puede borrar cuando René juzgue el prototipo.
