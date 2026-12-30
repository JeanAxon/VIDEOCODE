# `planos.json`: el video en órdenes cortas

Tú decides quién, dónde, qué hace, con qué cara y cómo se ve. `--paso=montar` (medio segundo, sin navegador) calcula lo demás y escribe `motor/escenas.js` e `historia.json`: no los toques. `bocetos`, `fotos`, `revisar` y `video` lo repiten solos. **No leas** nada más: un guardián frena `libreria/`, `scripts/`, `motor/web/` y las piezas de otros videos. `montar` corrige lo evidente y da juntos los demás errores, con lo que sí existe. Córrelo antes de grabar la voz.

```json
{
  "importa": ["import { crearMuroVictimas } from '../../utileria/escenarios.js';"],
  "casa": { "tema": "moderna" },
  "reparto": { "ana": ["madre", { "ropa": "sueter" }], "falso": "desconocido" },
  "cosas": { "cel": { "objeto": "celular", "opciones": { "pantalla": "llamada" } }, "billete": { "objeto": "billete", "opciones": { "texto": "$900" } },
    "otra": { "objeto": "tarjeta", "opciones": { "texto": "OTRA CUENTA", "color": "#a8322e" } } },
  "lugares": { "guarida": { "listo": "oscuro", "js": ["crearMuroVictimas()"] } },
  "nombra": { "dinero": "billete", "hombre": "falso", "cuenta": "otra" },
  "planos": [
    { "en": [1], "cuenta": "Le cae un dinero que no es suyo", "con": ["ana", "billete"], "cuarto": "cocina", "gente": { "ana": { "en": "silla3", "cara": "sorpresa" } }, "cosas": { "billete": { "viaja": ["arriba", "ana"], "t": 0 } } },
    { "en": [2], "cuenta": "La llama un desconocido", "con": ["ana", "falso"], "gente": { "ana": { "tiene": "cel", "ve": "cel" } }, "causa": "suena el teléfono",
      "partida": { "lugar": "guarida", "luz": "noche", "gente": { "falso": { "en": "centro", "cara": "picaro" } } } },
    { "en": [2, "pide"], "cuenta": "Él pide que lo mande a una cuenta distinta", "con": ["falso", "otra"], "lugar": "guarida", "gente": { "falso": { "tiene": "otra enseña" } }, "a": "falso", "causa": "ya la convenció" }
  ]
}
```

**Todo se hereda.** Quien estaba en el lugar sigue ahí con su sitio, su cara y lo que tiene en la mano; las cosas se quedan donde las dejaste; lo abierto sigue abierto. Escribe solo lo que cambia.

## Con storyboard
Si existe `storyboard.json` (todo video nuevo que no sea de prueba), manda él: aquí van los mismos planos, uno a uno y en el mismo orden, sin repetir `en`, `cuenta`, `causa`, `une`, `lugar` ni `con`. La cámara sale de su `intencion`; escribe `camara` o `a` solo para corregirla. **Cada acción prometida necesita una orden que la mueva:** `mano maneja bebe camina gesto tiene rueda viaja casa`, `poner` con `[desde, hasta]`, o una línea de `js` que nombre a quien actúa y use `u`. `montar` dice cuáles faltan.

## Primero la historia
**Dirige antes de buscar piezas.** Personajes, física y luz ya están resueltos; tu trabajo es este: por cada frase, ¿en qué **lugar** ocurre y qué **situación** la explica sin sonido? Escribe la lista de lugares del guion y consíguelos en este orden:
1. **Listo:** `"lugar": "cafe"` y ya está amueblado, con su luz y su cielo: `oficina notaria consultorio hospital tienda farmacia cafe escuela bodega oscuro plato calle patio parque banco cajeros boveda bolsa fachada_banco taller prado rio patio_antiguo lavanderia_romana castillo sembrado corte_suelo avenida playa muelle mar_abierto`, o un `cuarto` de la casa. Todos tienen `centro izquierda derecha`; además `camilla barra escritorio pizarron ventanilla cajero puerta mesa librero` donde los haya.
2. **Listo con lo tuyo dentro:** `{ "listo": "consultorio", "js": ["crearMaqueta()"] }`, con `opciones: { "color": "#…", "texto": "…" }` para que no se vea repetido. Construyes solo el objeto que cuenta la idea.
3. **De cero**, solo si el guion lo exige (un mar, un calentador por dentro): rápido, en `utileria/escenarios.js`, con piso, fondo y tres cosas reconocibles; no lo pulas: el motor lo remata y lo disimula, y queda apuntado para otra sesión.
- Que el lugar diga algo por sí mismo: una pared de fotos tachadas cuenta que hay más víctimas.
- Al menos un plano debe **explicar** la idea central con una imagen inventada para este video (una maqueta, un recorrido, un tablero), no con alguien hablando.
- **Rehacer un video publicado:** guion, voz, orden de escenas y rótulos se quedan **iguales**. Parte de `npm run version:nueva` y de su `historia.json`, y mejora solo dibujo, actuación y lugares.

Escribe de corrido el `cuenta` de **todos** los planos: leídos seguidos, sin voz, deben contar el video. Luego, a cada uno, `con`.
- `cuenta` (obligatoria): qué debe entender aquí quien mira sin sonido; no lo que se ve («Él pide otra cuenta», no «hombre con tarjeta»).
- `con` (obligatoria): qué personas o cosas lo enseñan. Tienen que verse en el plano. **No cambies la idea por lo que ya hay hecho**.
- `nombra`: qué enseña cada palabra importante de la voz. A toda persona que nombre la voz hay que verla. Solo una forma de hablar admite `"-figurado: por qué"`, y como mucho dos.
- **Dos lados a la vez** (llamadas, mientras tanto, quien gana y quien pierde): `partida: { cuarto o lugar, hora, luz, gente, cosas, camara, a }` es la otra mitad del plano. `corte`: `filas` (por defecto) o `columnas`; `linea`: parte de la primera mitad, `0.5`, o `[0.8, 0.5]` si se mueve. Cada lado recuerda su lugar.
- **Algo que pasa de uno a otro:** `"cosas": { "billete": { "viaja": ["ana", "falso"], "t": "manda" } }`; también desde `"arriba"` o `[x, y, z]`, y a través de la pantalla partida. Quien lo recibe se lo queda.
- **Rótulos que son objetos**, con tu texto en `opciones`: `billete` y `tarjeta` (`texto`, `color`; tarjeta: `poner: { "bloquea": [0, 1] }`, candado), `placa` (`texto`), `carpeta` (`nombre`, `foto: { pelo, ropa, largo }`; `poner: { "sella": [0, 1] }`), `hoja` (`texto`, `lineas`, `firma`), `frasco` (`texto`, `billetes`). `"tiene": "otra enseña"` lo muestra de frente al público.

## Plano
- `en`: `[parte, "palabra", vez]`, cuando empieza. `cuarto`: `sala cocina dormitorio dormitorio2 bano lavadero pasillo` · o `lugar`: uno de `lugares`. `hora`: `dia atardecer noche`; `luz` si quieres otra (`banco sol oscuro`).
- `foto`: la fotografía (luz, contraste, color y fondo juntos): `hogar intriga clinica epoca dinero campo taller revelacion`. Arriba del todo, `"foto": "intriga"` es la del video; en un plano, vale desde ahí. Cámbiala solo en los 2 o 3 giros de la historia (`intriga` al empezar el engaño, `revelacion` al resolverse). Sin ella sale la del lugar. La hora se respeta y el sol no salta entre planos.
- `casa`: qué se abre o enciende, de 0 a 1 (`refri horno cajon alacena tv laptop closet lamparas cortinas llaveCocina…`). Se mueve en el plano; si alguien está en ese mueble, lo hace su mano. Puertas del camino, sillas, grifos y hornilla van solos.
- `astro`: `"luna"` (o `"luna creciente"`, `media`, `menguante`) de noche, `"sol"` de día o al atardecer, en `playa muelle mar_abierto avenida prado rio`. Sale junto a la persona, alumbra desde ahí y se queda fijo en ese lugar y hora; `"no"` lo quita. Solo si la frase gana con él. En ese plano la cámara no orbita: lo taparía. Otro sitio: `{ "que": "luna", "rumbo": -10, "alto": 9 }`.
- `causa` (obligatoria desde el segundo) y `une` si cambia el lugar: lo único que no se puede calcular. `cambia: { "ana": "motivo" }` si alguien salta de sitio en un corte sin caminar.
- `salen: ["leo"]`: ya no está. `titulo`: texto, o `{ texto, y, tam, color, t }`. `fuente`. Los subtítulos salen solos (frase grande, palabra fuerte y sitio libre): no pongas en `titulo` lo que ya dice la voz. `se_ve` y `estado`: opcionales.

**Palabras detrás del personaje**, arriba del todo: `"subtitulos": { "detras": [[2, "abono"], [5, "firmas"]] }`, de 3 a 5 por video: las que duelen o sorprenden, dichas en un plano `primer` o `medio` de una sola persona, sin `titulo`. Donde no quepa, sale grande en pantalla. Si no las escribes, las elige el montaje. `"fuertes"`, igual, cambia la palabra que manda en su frase.

## Persona
- **Dónde:** `en` un sitio de la casa o del lugar, o `[x, z]` · `junto: "ana"` (busca hueco y se miran) · `camina: "porche>sofa"`, o solo el destino si ya estaba; `ritmo`: `paseo normal prisa trote corre`; `llega`: palabra. Tras caminar a un asiento, el plano siguiente se sienta solo.
- **Sitios:** `sofa sofa_izquierda sofa_derecha sillon silla1..4 escritorio inodoro cama cama2` (sentarse) · `cama_acostado cama_acostado2 cama2_acostado` (`postura: arriba abajo lado`) · `tv librero fregadero encimera estufa horno alacena refri lavabo ducha closet closet2 tocador lavadora pileta` (de pie; `usa: false` si solo está ahí). Mesa del comedor: `silla1` y `silla2` a un lado, `silla3` y `silla4` enfrente.
- `cara` · `habla: true` (mueve la boca con la voz) · `ve`: `"camara"`, una persona o una cosa · `gesto`, `lado` · `tiene: "cel"` (o `"cel I"`; `null` lo suelta).
- Sin orden, cada uno mira a quien habla, cambia de postura y hace algún gesto según su cara: no lo escribas.
- `luego`: `[{ "t": 0.6, "cara": "susto", "gesto": "manos a la cabeza", "ve": "camara" }]`; `t` en segundos o la palabra. Un gesto no cabe mientras camina o se sienta.
- `ropa`, `hace`: para la historia, si lo que ve el público no se deduce.

- **Tocar algo:** `mano: { "a": "auto", "punto": "cofre", "como": "acaricia", "t": "palabra" }`. `como`: `apoya acaricia limpia raspa empuja golpea frota`; `con: "espatula"` usa esa cosa; `hasta`, `lado: "I"`; dos manos, una lista. En un carro, `punto`: `cofre parabrisas techo puerta ventana faro cajuela`, y sin `en` se para solo donde llega. En otra cosa, `punto: [x, y, z]` suyo.
- **Manejar:** `maneja: "auto"`, manos al volante; el carro avanza con `rueda`. **Beber:** `tiene: "taza"` y `bebe: 0.6` (segundo o palabra).
- **Deporte y caídas** (de pie, sin nada más en ese plano): `lanza: { "que": "bola", "a": "leo", "t": 1.5 }` y Leo la atrapa solo, o la batea si lleva `batea: "bate"` · `patea`, igual · `a` también es `[x, y, z]` · `cae: "atras"` (`frente lado`; `{ hacia, t, levanta }`), y sigue en el suelo hasta que lo muevas. Deja 3 m entre los dos y 2,5 s de plano.
- **Ejercicio:** `ejercicio: "sentadilla"` o `{ "que": "press", "reps": 8, "ritmo": 1, "cansa": 0.6 }`. Hay: `sentadilla zancada tijera curl press peso_muerto plancha lagartija abdominal abdominal_corto puente gato_vaca dominada burpee`. Mancuernas, barra y colchoneta salen solas (en `sentadilla` y `zancada`, con `con: "mancuernas"`), y `en` es el centro del cuerpo. `cansa` (0 a 1) lo frena y le hace temblar hacia la última de sus `reps`. Sigue en los planos siguientes hasta que haga otra cosa o `ejercicio: null`. `medio` y `amplio` lo enseñan entero; `primer`, la cara. De estar de pie al suelo se pasa con un corte. En el suelo, con pantalón o traje de baño: un vestido se mete en la colchoneta.
- **Por dentro:** `rayos: { "organos": true, "barrido": [0, 1] }` enseña esqueleto, corazón, pulmones y vasos (`organos: ["corazon"]`, `lpm`, `rpm`); mejor con `luz: "oscuro"`.

## Animal
En `reparto`: `"toby": { "animal": "perro", "raza": "negro" }`, y se dirige en `gente` como una persona. `perro gato zorro conejo oso` · `hormiga cucaracha mariquita escarabajo arana mariposa abeja mosca` (tamaño real; `escala: 40` para un protagonista).
- `en junto camina ritmo giro ve habla` como una persona; `sobre: "sofa"` (`x`, `z`); fuera, `en: [x, y, z]` para la altura.
- `hace`: `sentado tumbado dormido olfatea salta`; insectos, `vuela muerto patalea erguido` · `cara`: `neutro alegre tierno triste enojado sorpresa sueno`.

## Cámara
`"camara": "medio 35 10 acercar"`: tamaño (`detalle primer medio amplio`), ángulo respecto a su cara (0 = de frente), altura del ángulo y movimiento (`acercar alejar orbitar grua quieta golpe seguir hombro`). Sobra todo lo que omitas: elige un ángulo limpio, sin muebles ni gente delante, distinto del anterior. `a`: a quién o a qué mira; dos nombres encuadran a los dos (ponlos a un metro: más lejos salen diminutos). A quien camina por la casa lo espera una cámara fija en un punto libre del cuarto; `seguir` va detrás de él (`delante`: viéndole la cara). `hombro` con `a: [desde, hacia]`.

**Cámara libre**, para una composición que las palabras no dan (alguien delante y algo al fondo, desde dentro de un carro): `"camara": { "desde": [x, y, z], "hasta": [x, y, z], "mira": "beto", "fov": 40 }`; `mira` es un nombre o un punto, y `miraHasta` lo cambia.

El montaje ya cuida lo demás, no lo escribas: ningún plano queda en un parpadeo, dos encuadres casi iguales se separan y el movimiento varía.

**Cámara lenta:** `"lenta": "cae"` en un plano (desde esa palabra hasta el corte; `["cae", "suelo"]`, de una a otra; `true`, entero). Para una o dos caídas, golpes o sustos por video, en un plano de 2 s o más y sin nadie con `habla`; las telas sueltas no se frenan.

**Recursos de cine**, uno o dos por video y solo si la frase lo pide. En `camara`: `barrido` (llega girando de golpe: cambio de lugar o de bando), `ojos` con `a: [quién, qué mira]` (se ve lo que ve), `pulso` (cámara al hombro: tensión, prisa), `abajo` (desde el suelo: poder, amenaza; mejor `medio` y una persona), `temblor` (golpe o susto). `pulso`, `abajo` y `temblor` se suman a otro movimiento: `"medio 10 abajo acercar"`. Aparte: `"temblor": "cae"`, en esa palabra; `"enfoque": "madre"` con `a: [primero, después]`, lo nítido pasa del uno al otro en esa palabra. No van con `partida`.

## Cosas y lugares
- `cosas`: un nombre de `objetos3d` (`celular laptop tableta tv pc impresora microondas mesa silla foco lamparaMesa…`) con `opciones`, `{ "pieza": "crearBarco" }` del catálogo (la que dio `inventario` o `--buscar`: se copia sola), o `{ "js": "crearVaso()" }` tuya. Juego: `pelota` (`tipo: futbol beisbol tenis basquet`) y `{ "objeto": "bate", "para": "leo" }`. Carro: `{ "objeto": "carro", "opciones": { "tipo": "sedan", "color": "#27508c" } }` (`suv deportivo`; mira a +x; `poner`: `puertas cofre faros frenos intermitente`, de 0 a 1). **Avanza por el suelo:** `rueda: [[x, z], [x, z]]`, de dónde a dónde, con `t`, `frena`, `lanzado` (ya venía en marcha), `atras` o `alto` (en `calle`, el asfalto está a `-0.11` desde z = 1,7). Cultivos: `crearMaiz crearTomate crearFrijol` (`poner: { "crece": [0, 1] }`); órganos: `crearCorazon crearCorazonAbierto` (`abre`) `crearPulmones`. En un plano: `sobre` un mueble (`x`, `z` desde su centro), `en: [x, y, z]`, `giro` en grados, `poner: { "encendido": 0 }`, o `null` para quitarla. Pantallas del celular: `llamada mensaje deposito`.
- Se construye con `Obra` (`@libreria/casa3d/obra.js`: `caja cilindro bola mullido tubo torno`) y sus materiales (`madera tela estuco duela loseta laca hierro`), en metros, abierto por delante. `asiento: 0.45` sienta a alguien fuera de la casa; `"cel oreja"` le pone el teléfono en la oreja; `lejos: 4` fija la distancia de la cámara en metros.
- `lugares` de cero: `{ "mina": { "fondo": { "lugar": "campo", "hora": "atardecer" }, "suelo": "tierra_seca", "js": ["crearMina()"] } }`, con el centro en `[0, 0]` y la cámara hacia +z. En `js` cabe `{ "pieza": "crearRascacielos", "en": [0, 0, -40], "giro": 20 }`. `pon` en un plano mueve el lugar: `"pon": { "crece": [0.2, 0.9] }` en `sembrado` (`opciones: { "cultivo": "tomate" }`). Fondos: `calle avenida barrio parque plaza playa campo`. De noche, playa, muelle, mar_abierto, avenida, prado y río llevan Vía Láctea; en los cuatro primeros se ajusta con `"opciones": { "noche": { "contaminacion": 0.85 } }` (`libreria/cielo3d/GUIA.md`).

## Cuando no alcanza
Una parte rara no obliga a programar el video entero: `"js": ["…"]` en un plano corre después de colocar a la gente y antes de la cámara, con `t`, `u`, `at` y tus nombres (`ana`, `cel`, `casa`). Si esas líneas ponen la cámara, escribe `"camara"` igual o no pongas a nadie en `a`. Arriba del todo: `importa` (líneas `import`), `codigo` (variables y funciones) y `escenario` (lo que se crea una vez: física, líquidos). Los `import` que deja `inventario --usar` se conservan. Física, telas y plano secuencia: en la skill.
