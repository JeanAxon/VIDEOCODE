# Encargo: gráficos y render mudo · ducha eléctrica

Haces **solo la imagen**. Guion, voz, música, efectos y montaje final los hace otra sesión: no los toques.

## Recibes
- `storyboard.md` y `storyboard.json`: planos, encuadres, rótulos y golpes con su segundo y fotograma.
- `tiempos.json`: texto, inicio y fin de cada bloque, y tiempo de cada palabra en segundos absolutos.
- `../fuentes.md`: los datos ya comprobados. No añadas cifras ni afirmaciones.

## Entregas
1. `salida/ducha_electrica_por_dentro/graficos/video_mudo.mp4`: 1080×1920, 30 fps constantes, H.264, yuv420p, BT.709, **sin pista de audio**, con exactamente `framesTotales` fotogramas.
2. `encargo_graficos/eventos.json`: `[{"t": 12.4, "beat": "beat_03", "que": "chispa sale del alambre"}]`, los golpes visibles que merezcan sonido, en el segundo en que ocurren en tu video. De 25 a 45.
3. `salida/ducha_electrica_por_dentro/graficos/hoja.png`: un fotograma por bloque.

## Historia
La corriente quiere bajar del alambre hasta la persona. Tres defensas la frenan: el agua conduce mal, el cable verde la desvía a tierra y el diferencial corta. Un solo mundo continuo: la misma ducha, vista por fuera, en corte y en el camino hasta el tablero. La corriente es siempre el mismo elemento, reconocible por color y forma, y es el hilo del video.

El storyboard ya está hecho: `storyboard.md` para leerlo y `storyboard.json` para programarlo. Tú decides estilo, diseño de los objetos, luz, color y animación. No cambies el orden, el sentido ni los segundos de los planos. Si un plano no funciona, resuélvelo de otra forma dentro de su mismo tiempo y dilo al final.

## Cómo encaja con la voz
- La voz ya está grabada y no cambia. Tu código lee los tiempos de `storyboard.json` y `tiempos.json`; no los copies a mano.
- Cada plano entra en su `frameInicio`. Cada golpe ocurre en su `t`: el impacto cae ahí, con margen de 2 fotogramas, y su preparación empieza antes.
- El video dura exactamente `framesTotales`. No lo aceleres ni lo estires.

## Imagen
- Estilo libre dentro del 2D animado de explicador, con objetos grandes como protagonistas, buena luz, volumen y movimiento con peso. Que no parezca una presentación de diapositivas.
- Persona vestida o tapada: solo cabeza y hombros bajo el agua. Nunca una persona electrocutada ni herida.
- Nada quieto más de 3 s.
- Lo que se nombra aparece en el instante de su palabra (`tiempos.json`).
- Subtítulos por palabras o frases cortas, siempre legibles. Rótulos de 5 palabras como máximo, de 44 px o más en base 720. Nada importante en el 20 % inferior ni en el borde derecho inferior (botones de la red).
- Todo texto en español correcto, con tildes. Sin países, marcas ni logotipos.
- No muestres cómo cablear, ni a nadie abriendo la ducha o tocando cables.

## Reglas técnicas
- No sigas las estaciones de VIDEOCODE ni uses `npm run cerrar`, `auto` o `render`: tu trabajo es un dibujo propio. No cambies `libreria/`, `motor/`, `scripts/`, `reglas/` ni otros proyectos.
- Pon tu código en `proyectos/ducha_electrica_por_dentro/encargo_graficos/codigo/`.
- Dibujo determinista: cada fotograma depende solo de su número. Sin `Math.random` ni `Date.now`.
- La PC del dueño no renderiza. Capturas y render van a Colab con `npm run colab:correr -- --proyecto=ducha_electrica_por_dentro -- node <script>`, y el navegador se abre con `abrirNavegador()` de `scripts/equipo_local.mjs`. Reparte los fotogramas entre varias páginas (`scripts/paginas_paralelas.mjs`). Si un guardián frena algo, lee el motivo y no lo rodees.
- Al acabar, `npm run colab:apagar`.
- No hagas commit ni publiques nada.

## Antes de entregar
1. Mira al menos un fotograma por bloque a tamaño completo y corrige lo que no se reconozca, se corte o se tape.
2. Comprueba con `ffprobe` tamaño, fps, número de fotogramas y que no haya audio.
3. En tu mensaje final di la ruta, la duración y el peor defecto que quede.
