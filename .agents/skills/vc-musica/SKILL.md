---
name: vc-musica
description: Compone la música de un video según lo que debe sentir el público en cada parte; escribe musica.json. Úsala para crear o cambiar la música, antes de los efectos.
---

# Música que cuenta la historia

El guion dice **qué** se siente, la voz y las escenas dicen **cuándo**, y tú decides **cómo suena**. Escribes un solo archivo, `proyectos/<id>/musica.json`; el resto lo hace `mezcla:pro`. **Solo si el dueño pide música a medida:** por defecto suena el fondo de Stupy Doo (`stupy_doo_audio_1_original`) y este archivo no se usa; para usarlo, la pista del guion debe ser `misterio`.

**Quién decide qué:** el guion trae lo que debe sentir el público (`siente:` en sus notas). Una sola persona diseña todo el sonido, en este orden: **música → silencios → efectos**. La música es lo que se siente; los efectos, lo que se ve.

Lee solo el texto del guion (`guion.json` o `directo.json`), las líneas `> Nota:` de `borrador_guion.md` y, si existe, `direccion.md`. No abras el compositor ni escribas uno propio.

## 1. Piensa antes de elegir sonidos

Contesta por dentro, en este orden:

1. **¿Qué historia es, en una frase?** Quién quiere qué, y cómo termina.
2. **¿Qué sabe el público que el personaje no sabe?** Ahí está el humor o la angustia. La música se pone del lado del público o del lado del personaje, y eso lo cambia todo: un tonto que se cree genial es más gracioso con música de héroe que con música de payaso.
3. **¿Qué debe sentir el público en cada parte?** Escríbelo como sensación («le da pena reírse»), no como tema («habla de dinero»).
4. **¿Dónde cambia lo que siente?** Solo ahí cambia la música. Lo ideal son **3 a 5 cambios por minuto** (arcos claros: gancho → desarrollo → giro → cierre). Si nada cambia de verdad, déjala quieta: cambiar de emoción cada 5 segundos hace que suene a collage nervioso.
5. **¿Cuál es EL momento?** Uno por video. Lo demás se guarda para que ese pese.

## 2. Elige una paleta que suene real

En `libreria/audio/instrumentos/` hay **instrumentos grabados de estudio** (suenan mucho mejor que los sintetizados): `piano`, `cuerdas`, `cello`, `contrabajo`, `pizzicato`, `arpa`, `marimba`, `xilofono`, `caja_musica`, `flauta`, `clarinete`, `oboe`, `fagot`, `trompa`, `trompeta`, `trombon`, `tuba`, `violin`, `organo`, y la percusión `orquesta`, `medieval`, `casera`, `tambores`, `timbales`, `marcha`, `tropical`, `oriental`, `navidad`, `metal`, `bateria`. Además, `nube`, `colchon_sint`, `bajo_sint`, `pulso`, `punteo_sint`, `vibrafono` y la percusión `moderna`/`electronica` usan el sintetizador cálido del canal.

**Regla de oro:** usa **al menos 4 papeles con instrumentos grabados o el sintetizador cálido**. Evita llenar la paleta con instrumentos sin grabación (`laud`, `guitarra`, `ukelele`, `banjo`, `acordeon`, `coro`, `theremin`) salvo que el tema lo exija.

### Paletas probadas (punto de partida rápido)

- **Fraudes, dinero, tecnología, alerta:** `bajo: bajo_sint`, `arpegio: pulso`, `acordes: piano`, `manto: nube`, `comentario: vibrafono`, `percusion: moderna` (pulso 96–112).
- **Casa, comedia, anécdota, oficios:** `bajo: contrabajo` o `pizzicato`, `arpegio: marimba`, `acordes: piano`, `manto: cuerdas`, `comentario: clarinete`, `percusion: casera` (pulso 104–116).
- **Salud, ciencia, explicación clara:** `bajo: cello`, `arpegio: pizzicato` o `marimba`, `acordes: piano`, `manto: nube`, `comentario: flauta`, `percusion: moderna` (pulso 96–108).
- **Drama, historia, épica, familia:** `bajo: contrabajo`, `arpegio: arpa`, `acordes: piano`, `manto: cuerdas`, `comentario: cello` o `trompa`, `percusion: orquesta` o `timbales` (pulso 74–96).

Usa lo que el público reconoce sin pensarlo. **Una sola asociación clara por video** da el lugar o la época; las emociones se mueven dentro de ella.

| Mundo de la historia | Paleta reconocible |
|---|---|
| Edad Media, aldeas, reyes | laúd, fagot, flauta, percusión `medieval`; trompa para el rey |
| Roma, Egipto, imperios | arpa, trompa, coro, percusión `orquesta` |
| Familia, abuelos, recuerdos | guitarra o piano, cuerdas, cello |
| Infancia, bebés, juguetes | caja_musica, marimba, clarinete |
| Cocina, casa, oficios | guitarra o pizzicato, clarinete, percusión `casera` |
| Dinero, bancos, fraudes | pulso, nube, piano, percusión `moderna` o `reloj` |
| Cuerpo, salud, miedo físico | cello, nube, percusión `corazon` |
| Ciencia, cómo se hace algo | marimba, pizzicato, pulso |
| Muerte, pérdida, justicia | piano solo, cello, coro |
| Selva, aventura, tribus, persecución | percusión `tambores`, contrabajo, marimba, flauta |
| Batalla, épica, deporte | percusión `timbales`, trombon, trompeta, violin, coro |
| Futuro, robots, internet, hackers | bajo_sint o subgrave, punteo_sint, colchon_sint, solista_sint, percusión `electronica` |
| Videojuegos, años 80 | ocho_bits y percusión `juego`; o piano_electrico y solista_sint |
| México, pueblo, fiesta patria | guitarra, violin, trompeta, contrabajo, percusión `marcha` |
| Terror, misterio antiguo | organo, theremin, clavecin, contrabajo, percusión `timbales` |
| Rebeldía, motores, rudeza | guitarra_electrica, bajo_electrico, percusión `bateria` o `metal` |
| China, Japón, meditación | arpa, kalimba, flauta, percusión `oriental`, remate `gong` |
| Playa, trópico | ukelele, kalimba, silbido, percusión `tropical` |
| Oeste, campo, vaqueros | banjo, silbido, violin, percusión `casera` |
| París, café, romance antiguo | acordeon, clarinete, contrabajo |
| Noche, detectives, elegancia | contrabajo, vibrafono, trompeta, piano, percusión `bateria` |
| Navidad | campanas, caja_musica, percusión `navidad` |

| Lo que debe sentir | `emocion` |
|---|---|
| Complicidad, picardía | `travesura` |
| Risa por alguien que falla | `ridiculo` |
| Ganas de saber | `curiosidad`, `intriga` |
| Algo va a pasar | `tension` (con `"crece": true`) |
| Peligro, prisa, rabia | `miedo`, `prisa`, `enojo` |
| Empeño, manos a la obra | `esfuerzo` |
| Se cree importante, o lo es | `orgullo`, `grandeza` |
| Respeto por algo real y duro | `solemne` |
| Pena, recuerdo, cariño | `tristeza`, `nostalgia`, `ternura` |
| Descanso, maravilla, respiro | `calma`, `asombro`, `alivio` |
| Fiesta, victoria | `alegria`, `triunfo` |
| El vacío después de algo fuerte | `silencio` |

La tabla es punto de partida, no receta. Si la primera idea es la obvia, prueba la contraria: calma sobre algo terrible, o grandeza sobre una tontería. Úsala solo si se entiende de inmediato.

## 3. El silencio y los remates

Un remate cae cuando `palabra` termina de sonar; la música calla desde esa palabra, o desde `calla` si quieres más aire.

| `remate` | Cuándo |
|---|---|
| `seco` | chiste corto, respuesta cortante |
| `torpe` | tropiezo, fracaso gracioso |
| `boom` | revelación o impacto; tres por minuto como mucho |
| `brillo` | descubrimiento, buena idea |
| `campana` | algo grave e irreversible |
| `triunfo` | logro, de verdad o de mentira |
| `gong` | sentencia, misterio oriental, solemnidad exagerada |
| `platillos` | llegada grandiosa, final de función |
| `nada` | la música vuelve sin subrayar: el silencio ya lo dijo |

- **Si el golpe se ve, manda la imagen.** `"imagen"` pone el remate en el instante de un efecto de ese beat (`"imagen": "explosion_lejana_01"`) o en los segundos desde que empieza (`"imagen": 1.6`). Úsalo cuando algo cae, choca, se rompe o se abre; `palabra`, cuando el golpe está en lo que se dice.
- Con `palabra`, el remate va en la **última palabra** de la frase que remata, nunca en medio.
- **Pocos cambios:** apunta a **3–5 cambios por minuto** y **1–3 remates por minuto** (el tope duro de `mezcla:pro` es 9 y 5, pero acercarse al tope vuelve la pista nerviosa). Una música que comenta cada frase distrae de la voz. Marca solo donde de verdad cambia lo que se siente.
- Cuando alguien se golpea o grita, usa `"remate": "nada"` con `"imagen"`: la música se corta y se oyen el golpe y el quejido.
- Remates separados 4 s o más; los `boom`, 8 s o más.
- En un hecho triste y real no va remate gracioso ni antes ni encima.
- `campana`, `boom` y `triunfo` no compiten con un efecto fuerte en la misma palabra: elige uno.

## 4. Escríbelo

```json
{
  "motor": "ia",
  "prompt": "Warm cinematic documentary score with fingerpicked acoustic guitar, expressive cello, light organic percussion and subtle piano",
  "idea": "Un cobarde razonable se arruina solo; la música se lo toma tan en serio como él",
  "pulso": 108, "arranque": "seco", "cierre": "boom",
  "instrumentos": { "bajo": "fagot", "arpegio": "laud", "acordes": "laud", "manto": "cuerdas", "comentario": "flauta", "percusion": "medieval" },
  "tramos": [
    { "beat": "beat_01", "siente": "se pone de su lado, le hace gracia", "emocion": "travesura" },
    { "beat": "beat_02", "palabra": "catapulta", "calla": "vas", "siente": "se ríe de lo en serio que va", "emocion": "orgullo", "remate": "triunfo" }
  ]
}
```

- **Motor IA recomendado (`"motor": "ia"`):** genera música instrumental original de estudio con gancho melódico memorable en Google Colab T4 (**ACE-Step 3.5B**, 48 kHz estéreo, estructura de canción completa) usando `prompt` (o armándolo desde `instrumentos` + `emocion`), y aplica encima los silencios exactos, los remates y el bolsillo vocal del canal. Se guarda en caché (`salida/<id>/cache_audio/`) para no regenerarse si no cambia `musica.json`. Describe el `prompt` en inglés, siempre instrumental (sin voces ni canto), con género, instrumentos concretos y una melodía/gancho claro (`catchy memorable hook`). Sin `"motor": "ia"`, usa el sintetizador local (`"motor": "sintesis"`).
- **La voz manda.** El compositor escucha a quien habla y afina la música con su tono, deja los acordes por encima y el bajo por debajo, y toca menos notas mientras habla. Sale distinto para cada voz, sin que escribas nada. `tonica` (do, do#, re…) es opcional: no la pongas salvo que haya una razón.
- `pulso`: 60-75 pena o respeto · 80-100 contar · 104-125 acción y humor · 126-145 prisa.
- `instrumentos`: la paleta de todo el video. Los papeles son `bajo`, `arpegio` (movimiento), `acordes`, `manto` (fondo), `comentario` (contesta en las pausas de la voz) y `percusion`. Los nombres válidos están en `reglas/musica_emociones.json`, campo `instrumentos`.
- Un tramo puede cambiar solo un papel (`"instrumentos": { "manto": "coro" }`) o callarlo (`"percusion": "nada"`). No cambies más de dos papeles a la vez: se pierde la identidad.
- `beat` sin `palabra` empieza con el beat; con `palabra` y sin `remate`, al decirse esa palabra. `palabra#2` es la segunda vez que se dice en el beat.
- `tema`: el personaje tiene su propia frase de 3 a 6 notas, `"tema": { "notas": [0,4,3,2,0], "tiempos": [0.5,0.5,0.5,0.5,1.5] }` (0 es la nota de casa, 4 la quinta; `tiempos` en pulsos). En un tramo, `"tema": "entero"`, `"roto"` (sin acabar), `"lento"` o `"triunfal"`. La emoción la cambia sola: la misma frase suena orgullosa al principio y triste al final. De 2 a 4 veces por video, solo cuando le pasa algo al personaje. Sin personaje, no pongas tema.
- `fuerza` de 0.3 a 1.3. `cierre`: `boom` (la firma del canal) o `suave` si la historia termina en pena.

**Lo que el dueño no quiere:** una melodía corta repetida en bucle, cumbia, dembow, ritmos genéricos de baile, melodías por encima de la voz y una música que distraiga de lo que se dice.

## 5. Fabrica y revisa

```bash
npm run mezcla:pro -- --proyecto=<id> --musica=historia --salida=salida/<id>/prueba_musica.wav
```

Si algo está mal escrito o una palabra no se dice, se detiene y explica qué corregir. Si avisa de un **«Choque con la música»**, hazle caso: quita las fanfarrias, redobles y subidas de tensión del banco de efectos, porque ese papel ya lo hace la música, y junta con `imagen` los golpes que casi coinciden. Antes de entregar, repasa:

- Leyendo solo la columna `siente`, ¿se entiende la historia?
- ¿El momento más fuerte de la música es el más fuerte del guion?
- ¿Reconocería alguien el mundo de la historia con los ojos cerrados?
- ¿Hay al menos un silencio de verdad?

No puedes oírla: dilo y deja que el dueño la juzgue por el oído.
