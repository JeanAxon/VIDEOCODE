---
name: vc-directo
description: Modo directo de VIDEOCODE. Un solo agente, en un chat nuevo, escribe el guion y el código de un video 3D a medida, sin preguntas en medio. Rápido, con pocos tokens y con una revisión a ojos nuevos. Úsala cuando el dueño pida un «video directo», «en modo directo» o «como el del chat».
---

# Modo directo

Tú haces todo el video en esta conversación. Lo que gasta es releer el contexto en cada paso: **pocos pasos, escritos de una vez, y nada que no haga falta leer.**

## Reglas
- Chat nuevo y un video por chat. Si este chat ya trae otro trabajo, dilo en una línea antes de empezar.
- No preguntes modo, estilo, pasos ni aprobaciones: al pedir este modo, el dueño ya contestó (todo automático, él mira el video terminado).
- No abras otras skills, guías ni la librería (salvo la guía 2D que se cita abajo). Lee solo esta página, `reglas/directo_dinamicas.md` y, si vas a usar algo que no sale aquí, el trozo de `motor/web/` que lo define.
- **Ninguna pregunta, tampoco sobre la gráfica.** El 2026-12-26 el dueño dio permiso permanente, solo para este modo: si Colab está ocupado o falla, usa su gráfica dedicada sin consultarle. No esperes cola ni reintentes en Colab; di en la entrega que se usó. Cada paso va así: `npm run permiso:local -- --confirmado-en-chat --motivo="Modo directo: permiso permanente del dueño; Colab <ocupado|falló>" -- node scripts/directo.mjs --proyecto=<id> --paso=<voz|revisar|fotos|video> --en-pc`.
- El permiso cubre **voz**, marcado de palabras, fotos y video. Solo la gráfica dedicada, nunca la integrada. Si no está libre, espera en Colab con `--esperar-cola`, sin preguntar. No sirve para otros modos.
- La voz local usa el modelo pequeño (0,6B; el de Colab es 1,7B): dilo en la entrega. Si una parte salió en Colab y el resto en tu gráfica, repite la voz entera con `--paso=voz --en-pc --forzar` para que no cambie a mitad del video.
- No cambies guardianes ni la librería. Si algo se bloquea, lee el motivo; si no hay vía prevista, detente y dilo.

## Recorrido

**1. Decidir la dinámica (antes de escribir código).** Lee `reglas/directo_dinamicas.md`. Elige lugar, forma de contar, recurso visual y remate que **no** estén ahí; en el mismo mensaje añade tu línea. No tiene que ser una pareja discutiendo con cifras: puede ser un juicio, un concurso, un antes y después, una cuenta atrás, un recorrido por una casa, un solo personaje que la va liando.

**2. Datos y guion.** Busca todas las cifras en un solo mensaje y abre la página antes de citar; sin página abierta, no entra. Una sola historia, gancho en los primeros 3 s, 150 a 200 palabras, sin nombrar países en la voz, sin «casi nadie». Fuente en pantalla.

```bash
npm run directo -- --proyecto=<id> --paso=nuevo
```

Escribe `proyectos/<id>/directo.json`:

```json
{ "titulo": "PLATOS", "musica": "fondo_casita_v1",
  "partes": [ { "texto": "Frase.", "pausa": 0.15, "sfx": [["banco_ampliado/golpe_seco_01", 0.05]] } ] }
```

Sonidos: `libreria/audio/sfx/banco_ampliado/` (nombre sin `.wav`). Música: `libreria/audio/musica/fondo_*.wav`.

**2b. Qué ya está dibujado (antes de construir nada).** Hay más de 500 piezas 3D hechas en otros videos, con foto y medidas. Busca de una vez todo lo que pide el guion y mira la hoja:

```bash
npm run directo -- --proyecto=<id> --paso=piezas --buscar=cama,cocina,cajero
npm run directo -- --proyecto=<id> --paso=piezas --usar=cuenta_congelada_definitivo/lugares.js,llamada_voz_clonada/persona.js
```

La segunda copia las piezas al video y da las líneas `import` para poner arriba de `escenas.js`. Construye a mano **solo** lo que no salga.

**3. Voz.** `npm run directo -- --proyecto=<id> --paso=voz` en segundo plano. Mientras tanto, escribe las escenas.

**4. Plan de planos y escenas.** Antes del código, en el mismo archivo y como comentario arriba, una línea por plano: `segundo · tamaño · ángulo · movimiento · qué hace el personaje`. Dos seguidos no repiten tamaño y ángulo. Luego reescribe entero `motor/escenas.js`, de una vez: `VIDEO`, `escenario()`, `ocultar()` y `planos({ at, add })`.

**Tres mundos; se mezclan plano a plano** (cada plano usa uno):

| Mundo | Cuándo | Cómo |
|---|---|---|
| Los dos de siempre (medio cuerpo, muy expresivos) | Discutir detrás de una mesa, caras | `PO` / `actuar`, `dos(u)` |
| **En metros** (cuerpo entero, lugares y objetos reales) | Caminar, sentarse, dormir, cocinar, cualquier lugar | empieza con `mundo({...})` |
| **2D entero** | Explicar, recordar el pasado, cambiar de tono | `dibujo(svg)` |

Mundo en metros (x derecha, y arriba, z hacia la cámara; suelo en y = 0; `giro` 0 = mira a cámara):

```js
import { crearCasa } from '...'; import { crearPersona } from '...'; import { taller } from '...'; // lo que dio --usar
let ana, abuela, casa, parque;
function escenario() {              // aquí se crea todo, una vez
  prestar(taller);                  // solo si --usar lo pide
  ana = persona('ella'); abuela = persona('suegra', { crear: crearPersona, ropa: 'sueter' });
  casa = pieza(crearCasa({ sala: true }));      // pieza(objeto, [x, y, z], giro, escala)
  parque = fondo2d({ lugar: 'parque', hora: 'atardecer' });
}
add(at(2, 'abuela'), (t, u) => {
  mundo({ luz: 'manana', ver: [abuela, ana, casa] });   // primero el mundo: solo se ve lo que nombras
  gente(abuela, u, [{ en: [-.3, 0], giro: .4, cara: cara('enojo', habla(t)) },
    { t: .6, manoI: { loc: true, en: [.1, .75, .5], dedos: [0, .4, 1], palma: [0, 0, 1], pose: 'uno' } }]);
  gente(ana, u, [{ en: [.4, .1], giro: -.4, cara: cara('susto') }]);
  acercar(u, enc(abuela, 'medio', { az: 15 }));         // la cámara, siempre al final
});
```

- **Personas:** de la librería `ella el amiga vecino`; de `llamada_voz_clonada/persona.js` `novio hermano hija suegra nina madre hijo desconocido` (calvo) `carlitos` (niño) `oyente`; de `lavar_el_pollo/persona.js` además `nuera cientifica mama suegra` (con mandil). Todos juntos: `.agents/skills/vc-directo/catalogo/elenco.jpg`. No uses `medico` (la nariz atraviesa el cubrebocas): usa `cientifica`. Los de `cuenta_congelada_definitivo` solo actúan de cintura para arriba y no van con `gente()`. `alto` en metros si hace falta. `ropa`: `camisa sueter sudadera vestido casa bata`; `nina` e `hija` necesitan una.
- **Actuar:** `gente(p, u, momentos)`; cada momento hereda el anterior. `sienta: .45` lo sienta a esa altura; `inclina`, `tuerce`, `cabeza: [x, y, z]`. `camina(p, u, { de: [x, z], a: [x, z], t0, t1 }, CARA.feliz)`. `acostado(p, u, { en: [x, altura, z], postura: 'arriba|abajo|lado', encoge: .6 }, [{ cara: cara('dormido') }])`.
- **Manos:** `en` en metros del mundo, o `loc: true` desde la cadera (izquierda del personaje = +x). Poses: `relajada abierta apoyada uno dos puño lapiz pinza vaso celular escribir`.
- **Caras:** `calma feliz risa enojo triste susto duda picaro dormido`; `cara('risa', habla(t), { mira: [.3, 0] })`.
- **Luz:** `atardecer manana banco sol noche oscuro`. **Fondo:** color, o `fondo2d(...)` de un lugar 2D (`calle avenida barrio parque plaza playa campo sala cocina dormitorio oficina`; `hora`, `clima`). Con fondo 2D pon un suelo 3D para que haya sombra.
- **Escala:** los adultos miden 1,75. Las piezas vienen a otro tamaño: usa la `escala` que da `--buscar`, `pieza(x, [0, 0, 0], 0, .57)`; si no la da, compara sus medidas con una persona.
- `enc`, `acercar`, `orbitar`, `grua` y las demás cámaras sirven igual en los dos mundos 3D.
- Materiales y formas ya hechos: `pz.caja pz.bola pz.cilindro pz.madera pz.paño pz.metal pz.mate`.
- **2D:** `dibujo(d2.fondoFijo({ lugar: 'cocina', hora: 'dia' }) + d2.cuerpo(nina, d2.caminar(u, { guinada: 40 }), { x: 360, y: 960, t }))` en un cuadro de 720 × 1280, con `nina = d2.crear('nina')`. Bases, poses y objetos: `libreria/personajes2d/GUIA.md` (léela solo si el video lleva planos 2D). `lamina(svg)` convierte un dibujo en textura para un cuadro o una pantalla 3D.
- Nombres ocupados: no declares `pz d2 cara gente persona pieza mundo dibujo lamina imagen`.

**Cámara** (`motor/web/camara.js`): `enc(c | [x,y,z], 'detalle'|'primer'|'medio'|'amplio', { az, el, rollo })` da un encuadre y se usa con `acercar`, `alejar`, `golpe`, `orbitar(u, s, grados)`, `grua(u, s, desde)`, `travelling(u, s, dx)`, `barrido` (transición), `toma(u, a, b, dur)`, `hombro(u, desde, hacia)` y `temblor(u)`. Varía ángulo (`az` ±35, `el` de -15 a 30) y pon cosas delante y detrás para que haya profundidad. Nada de todo de frente.

**Actuación:** `actuar(c, t, u, [[0, pose], [0.6, pose], [1.4, pose]])`: al menos un cambio de gesto o de brazos cada 1,5 s. Preparación antes del golpe (encogerse antes de saltar) y el otro personaje reacciona 0,2 s después.

**Lo que los dos de medio cuerpo no pueden:** no tienen piernas, no se acuestan ni se giran de lado; la cabeza gira poco (`yaw` ±0.6, `pitch` ±0.35, `roll` ±0.25). Si el plano pide otra postura, hazlo en metros con una persona entera. No hagas miembros sueltos con cilindros.

**Cruces:** marca con `solido(obj, 'la mesa')` los objetos en los que no se puede meter una cabeza o una mano.

- `add(segundo, (t, u) => {...})`: un plano desde ese segundo; `u` es el tiempo dentro del plano. `at(parte, 'palabra')` da el segundo en que la voz la dice.
- Personajes `w` (ella) y `m` (él): `PO(c, t, { ...pose, op, lx, ly, yaw, pitch, roll, ar, al })`. Poses: `ANG SAD LAU SMK SHO FAKE`, `mx(a, b, k)`, `habla(t)` para la boca. Brazo: `{ p: muñeca, f: dedos, n: palma, e: codo, h: 'open|relax|grip|fist|point|pinch' }`.
- Cámara: `cu(c, distancia, altura, dx)`, `dos(u)`, `cam(px,py,pz, tx,ty,tz)`, `loc(c, x,y,z)` para poner un objeto en su mano.
- Construir: `mesh(geo, mat({color}), pos, padre)`, `lathe(perfil, mat, pos, padre)`, `rr(ancho,alto,fondo,radio)`, `cvt(w,h,dibujar)` (textura de lienzo), `glow(pos,color,tam,padre)`. `extra(obj)` para lo que sale en algunos planos (se oculta solo).
- Texto: `titulo(u, texto, y, tam, color, t0)`, `fuente(u, texto)`, dentro de `AL.f = () => {...}`. Los subtítulos salen solos (línea y≈1412).

**Los dos de siempre son medio cuerpo:** siempre necesitan delante una mesa, mostrador, atril o ventanilla que tape de y≈-3.5 hacia abajo (hacia z≈2.3); sin eso flotan.

Calidad, lo que se nota:
- Un plano nuevo cada 1 a 3 s y **nunca el mismo encuadre más de dos veces**.
- Los personajes **hacen cosas** (cogen, rompen, esconden, señalan un objeto); no solo se miran.
- Al menos un chiste que se entienda sin sonido.
- En primer plano, nada tapa la cara; títulos por encima de la cabeza; nada bajo los subtítulos.

**5. Control y fotos.** `npm run directo -- --proyecto=<id> --paso=revisar` lista cruces, congelados, cuellos forzados, saltos y encuadres repetidos con su segundo (0 tokens). Corrige hasta que quede `sin avisos` o sepas por qué uno es falso (dos vueltas como mucho). Después `--paso=fotos` y mira las hojas tú: caras tapadas, texto pisado, cosas cortadas.

**6. Video.** `--paso=video` en segundo plano. Deja además `salida/<id>/hojas/h_*.jpg`, el video a 2 fotogramas por segundo.

**7. Ojos nuevos, sobre el video.** Lanza **un** agente (`general-purpose`, modelo `sonnet`) con las rutas completas de esas hojas y este encargo:

> Eres el director. Estas hojas son un video vertical a 2 fotogramas por segundo (la hora va en cada cuadro). No leas código ni otros archivos y no edites nada. Di como mucho 8 problemas, del peor al menor, con su segundo: objetos o miembros que se atraviesan, posturas imposibles o raras, personajes quietos demasiado tiempo, encuadres planos o repetidos, cámara sin intención, algo que no se entienda. Para cada uno, qué cambiarías.

Corrige en **una sola ronda** lo que sea real, repite `revisar` y `video`.

**8. Entrega.** Envía `salida/<id>/<id>.mp4` y, con `--paso=medir`, el tiempo y los tokens. Tres líneas: duración, peor defecto que veas y qué no comprobaste (el audio, si no lo oíste). No se publica en redes; antes de publicar, el dueño sigue `vc-aprender`.

## Qué no hace este modo
No pasa por `npm run cerrar` ni por las compuertas de ritmo, visual y piezas: solo voz, nota de estética (informativa), ojos nuevos y el dueño. Dilo si el tema es legal, de salud o de dinero: nadie más leyó el guion.
