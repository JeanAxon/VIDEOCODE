---
name: vc-directo
description: Modo directo de VIDEOCODE. Un solo agente, en un chat nuevo, escribe el guion y el código de un video 3D a medida, sin preguntas en medio. Úsala cuando el dueño pida un «video directo», «en modo directo» o «como el del chat».
---

# Modo directo

## Reglas
- Un video por chat nuevo.
- No preguntes modo, estilo, pasos ni aprobaciones: al pedir este modo, el dueño ya contestó (todo automático).
- Lee solo esta página, `reglas/directo_dinamicas.md`, la guía 2D que se cita abajo si la usas y, para algo que no sale aquí, el trozo de `motor/web/` que lo define. Ninguna otra skill, guía ni la librería.
- **Ninguna pregunta, tampoco sobre la gráfica.** El 2026-12-26 el dueño dio permiso permanente, solo para este modo: si Colab está ocupado o falla, usa su gráfica dedicada. No esperes cola ni reintentes en Colab; dilo en la entrega. Cada paso va así: `npm run permiso:local -- --confirmado-en-chat --motivo="Modo directo: permiso permanente del dueño; Colab <ocupado|falló>" -- node scripts/directo.mjs --proyecto=<id> --paso=<voz|revisar|fotos|video> --en-pc`.
- El permiso cubre voz, marcado de palabras, fotos y video, solo en la gráfica dedicada y en este modo. Si no está libre, espera en Colab con `--esperar-cola`.
- La voz local usa el modelo pequeño: dilo en la entrega. Si solo una parte salió en Colab, repítela entera con `--paso=voz --en-pc --forzar`.
- No cambies guardianes ni la librería. Si algo se bloquea, lee el motivo o detente y dilo.

## Recorrido

**1. Decidir la dinámica (antes de escribir código).** Elige lugar, forma de contar, recurso visual y remate que **no** estén en `reglas/directo_dinamicas.md` y añade ahí tu línea. No tiene que ser una pareja discutiendo.

**2. Datos y guion.** Busca todas las cifras en un solo mensaje y abre la página antes de citar; sin página abierta, no entra. Una sola historia, gancho en los primeros 3 s; arranque según la receta que fija `--paso=nuevo` (te pide cuáles encajan con el tema; dile al dueño cuál salió); 150 a 200 palabras, sin nombrar países en la voz, sin «casi nadie». Fuente en pantalla. **Frases de 7 palabras o más, y partes de unas 14 o más:** la voz del canal dice planas las cortas y sueltas; complétalas o únelas (`--paso=voz` avisa).

```bash
npm run directo -- --proyecto=<id> --paso=nuevo
```

Escribe `proyectos/<id>/directo.json`:

```json
{ "titulo": "PLATOS",
  "partes": [ { "texto": "Entonces suelta el aceite.", "pausa": 0.15, "sfx": [["banco_ampliado/golpe_seco_01", 0.05]],
    "musica": [{ "energia": "maximo", "palabra": "aceite", "golpe": true, "calla": "Entonces" }] } ] }
```

Pausas: dentro de `"texto"`, tras una palabra: `[pausa larga]` antes de la sorpresa o tras la revelación (2 o 3), `[pausa]` para un dato, `[seguido]` tras un punto si hay prisa. No se leen. `"pausa"` es la normal del final de la parte.

Sonidos: los de lo que se ve en cada plano, con la skill `vc-sonidos`. Música: escribe también `proyectos/<id>/musica.json` con la skill `vc-musica` (los beats son `beat_01`, `beat_02`… en el orden de las partes). Sin ese archivo suena «Misterio», y en `"musica"` de cada parte puedes marcarle golpes. `"musica": "fondo_casita_v1"` arriba del todo pone una pista fija. La voz es `voz_propia`; `"voz": "<perfil>"` en `directo.json` pone otra.

**2b. Qué ya está dibujado (justo después del guion).** Lee el guion y propone personas, lugares, objetos y 2D; mira la hoja y elige por número:

```bash
npm run directo -- --proyecto=<id> --paso=inventario
npm run directo -- --proyecto=<id> --paso=inventario --usar=3,7,12
```

La segunda copia las piezas y deja los `import` y su uso arriba de `escenas.js`: conserva ese bloque. Lo que el guion no nombra va en `directo.json`: `"necesita": ["cama", "-casa"]` (`-` quita). Algo suelto: `--paso=piezas --buscar=cama`. Construye **solo** lo que falte o mejores. Antes, `--paso=lecciones --sobre=tela,mano` (reglas cortas); parte de la pieza más parecida: elígela por su foto y abre el código de **una**. Va en `proyectos/<id>/utileria/<tema>.js` (no `banco*`, `escena`, `planos` ni `montaje`):

```js
import * as T from 'three';
import { mesh, mat, lathe, rr, cvt, glow } from '../motor/web/formas.js'; // también @libreria/piezas3d/index.js
/** Mesa plegable de feria, con mantel a rayas. */
export function crearMesaFeria({ mantel = '#d8443a' } = {}) { const g = new T.Group(); /* ... */ return g; } // o { grupo, ... }
```

Pruébala antes de usarla: `--paso=banco --esperar-cola` avisa de lo que flota, se hunde o no se ve, y deja una hoja por pieza; ábrela, corrige la falla mayor y repite (tres vueltas como mucho). Sale bien sin argumentos, en metros y apoyada en y = 0; el comentario de encima es su descripción (`familia: mesa` si el nombre no lo dice). `escenas.js` solo lleva montaje y planos, y la importa de `'../../utileria/<tema>.js'`.

**3. Voz.** `npm run directo -- --proyecto=<id> --paso=voz` en segundo plano. Mientras, escribe las escenas.

**4. Plan de planos y escenas.** Antes del código, como comentario arriba, una línea por plano: `segundo · tamaño · ángulo · movimiento · qué hace el personaje`. Dos seguidos no repiten tamaño y ángulo. Luego reescribe entero `motor/escenas.js`: `VIDEO`, `escenario()`, `ocultar()` y `planos({ at, add })`.

**Tres mundos** (cada plano usa uno):

| Mundo | Cuándo | Cómo |
|---|---|---|
| Los dos de siempre (medio cuerpo, muy expresivos) | Discutir detrás de una mesa, caras | `PO` / `actuar`, `dos(u)` |
| **En metros** (cuerpo entero, lugares y objetos reales) | Caminar, sentarse, dormir, cocinar, cualquier lugar | empieza con `mundo({...})` |
| **2D entero** | Explicar, recordar el pasado, cambiar de tono | `dibujo(svg)` |

Mundo en metros (x derecha, y arriba, z hacia la cámara; suelo en y = 0; `giro` 0 = mira a cámara):

```js
// arriba, los import que dio --usar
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

- **Personas:** de la librería `ella el amiga vecino`; de `llamada_voz_clonada/persona.js` `novio hermano hija suegra nina madre hijo desconocido` (calvo) `carlitos` (niño) `oyente`; de `lavar_el_pollo/persona.js` además `nuera cientifica mama suegra` (con mandil). Todos juntos: `.agents/skills/vc-directo/catalogo/elenco.jpg`. Para médico, `cientifica`. Los de `cuenta_congelada_definitivo` no van con `gente()`. `alto` en metros si hace falta. `ropa`: `camisa sueter sudadera vestido casa bata`; `nina` e `hija` necesitan una.
- **Actuar:** `gente(p, u, momentos)`; cada momento hereda el anterior. `sienta: .45` lo sienta a esa altura; `inclina`, `tuerce`, `cabeza: [x, y, z]`. `camina(p, u, { de: [x, z], a: [x, z], t0, t1 }, CARA.feliz)`. `acostado(p, u, { en: [x, altura, z], postura: 'arriba|abajo|lado', encoge: .6 }, [{ cara: cara('dormido') }])`.
- **Manos:** `en` en metros, o `loc: true` desde la cadera (su izquierda = +x). Poses: `relajada abierta apoyada uno dos puño lapiz pinza vaso celular escribir`.
- **Caras:** `calma feliz risa enojo triste susto duda picaro dormido`; `cara('risa', habla(t), { mira: [.3, 0] })`.
- **Luz:** `atardecer manana banco sol noche oscuro`. **Fondo:** color, o `fondo2d(...)` de un lugar 2D (`calle avenida barrio parque plaza playa campo sala cocina dormitorio oficina`; `hora`, `clima`). Con fondo 2D, pon suelo 3D (sombra).
- **Escala:** los adultos miden 1,75. `--usar` la pone si se sabe; si no, compara con una persona.
- Hechos: `pz.caja pz.bola pz.cilindro pz.madera pz.paño pz.metal pz.mate`.
- **Líquidos y humo no se hacen con bolitas sueltas:** `piezas_directo/efectos.js`. `pieza(crearChorroAgua({ liquido: 'orina' }))` y `.poner(u, {...})` en cada plano; `mojar(malla, { liquido })` mancha ropa. Opciones: en el archivo.
- **2D:** `dibujo(d2.fondoFijo({ lugar: 'cocina', hora: 'dia' }) + d2.cuerpo(nina, d2.caminar(u, { guinada: 40 }), { x: 360, y: 960, t }))` en un cuadro de 720 × 1280, con `nina = d2.crear('nina')`. Bases, poses y objetos: el inventario da la línea; más en `libreria/personajes2d/GUIA.md`. `lamina(svg)`: dibujo como textura de un cuadro o pantalla 3D.
- No declares `pz d2 cara gente persona pieza mundo dibujo lamina imagen asir toca lleva cuelga`.

**Cámara** (igual en los dos mundos 3D): `enc(c | [x,y,z], 'detalle'|'primer'|'medio'|'amplio', { az, el, rollo })` da un encuadre; va con `acercar`, `alejar`, `golpe`, `orbitar(u, s, grados)`, `grua(u, s, desde)`, `travelling(u, s, dx)`, `barrido`, `toma(u, a, b, dur)`, `hombro(u, desde, hacia)` y `temblor(u)`. Varía ángulo (`az` ±35, `el` -15 a 30), con cosas delante y detrás.

**Actuación:** `actuar(c, t, u, [[0, pose], [0.6, pose]])`: un cambio de gesto o de brazos cada 1,5 s; el otro reacciona 0,2 s después.

**Manos que sujetan** (en metros; `'I'` o `'D'`), nunca a ojo:
- Mango: `gente(p, u, [{ manoD: asir(p, 'D', [x, y, z], { giro }) }]); empuña(p, 'D', palo, { en, eje })`. Tela: `cuelga(p, u, tela, centro, ancho, momentos)` (`tela.agarres`). Caja u olla: `lleva(p, u, caja, centro, ancho, momentos)`.
- Botón: `manoD: aprieta(p, 'D', punto)` y, al llegar, `toca(p, 'D', boton)`. `toca` va en todo lo sujeto de otro modo (ropa blanda: `toca(p, 'D', bulto, 'el bulto', 6)`).
- `solido(obj, 'la mesa')`: nada debe atravesarlo; `juntos(a, b)`: encajan a propósito.

- `add(segundo, (t, u) => {...})`: un plano desde ese segundo; `u` es el tiempo dentro del plano. `at(parte, 'palabra')`: segundo en que se dice.
- Personajes `w` (ella) y `m` (él): `PO(c, t, { ...pose, op, lx, ly, yaw, pitch, roll, ar, al })`. Poses: `ANG SAD LAU SMK SHO FAKE`, `mx(a, b, k)`, `habla(t)` para la boca. Brazo: `{ p: muñeca, f: dedos, n: palma, e: codo, h: 'open|relax|grip|fist|point|pinch' }`.
- Cámara: `cu(c, distancia, altura, dx)`, `dos(u)`, `cam(px,py,pz, tx,ty,tz)`, `loc(c, x,y,z)` para poner un objeto en su mano.
- Ayudas de forma: `mesh(geo, mat({color}), pos, padre)`, `lathe(perfil, mat, pos, padre)`, `rr(ancho,alto,fondo,radio)`, `cvt(w,h,dibujar)` (textura), `glow(pos,color,tam,padre)`. `extra(obj)`: sale solo en los planos que lo encienden.
- Texto: `titulo(u, texto, y, tam, color, t0)`, `fuente(u, texto)`, en `AL.f = () => {...}`. Subtítulos automáticos (y≈1412).

**Los dos de siempre** no tienen piernas ni se giran de lado; la cabeza gira poco (`yaw` ±0.6, `pitch` ±0.35, `roll` ±0.25). Sin una mesa delante que tape de y≈-3.5 hacia abajo (z≈2.3), flotan. Otra postura: una persona en metros, nunca miembros sueltos.

Calidad, lo que se nota:
- Un plano nuevo cada 1 a 3 s; **ningún encuadre más de dos veces**.
- Los personajes **hacen cosas**. Al menos un chiste que se entienda sin sonido. Nada tapa la cara; títulos sobre la cabeza; nada bajo los subtítulos.

**5. Control y fotos.** `npm run directo -- --proyecto=<id> --paso=revisar` lista, en segundos y centímetros, contactos, brazos cortos, cruces, ropa atravesada, congelados, saltos y encuadres repetidos. Corrige hasta `sin avisos` o saber cuál es falso (dos vueltas). Después `--paso=fotos`: caras tapadas, texto pisado, cosas cortadas.

**6. Video.** `--paso=video` en segundo plano. Solo dibuja los planos que cambiaron (`--todo`: todos; `--planos=3,7`: esos) y deja en `salida/<id>/hojas/` el video a 2 fotogramas por segundo (`h_*.jpg`) y, tras corregir, lo rehecho con sus vecinos (`cambios_*.jpg`). Si tocas algo común, solo rehace los planos que se ven distintos.

**7. Ojos nuevos, sobre el video.** Lanza **un** agente (`general-purpose`, modelo `sonnet`) con las rutas completas de esas hojas y este encargo:

> Eres el director. Estas hojas son un video vertical a 2 fotogramas por segundo (la hora va en cada cuadro). No leas código ni otros archivos y no edites nada. Di como mucho 8 problemas, del peor al menor, con su segundo: objetos o miembros que se atraviesan, posturas imposibles o raras, personajes quietos demasiado tiempo, encuadres planos o repetidos, cámara sin intención, algo que no se entienda. Para cada uno, qué cambiarías.

Corrige en **una sola ronda** lo que sea real, repite `revisar` y `video`, y mira solo `cambios_*.jpg`.

**8. Guardar y entregar.** `--paso=guardar --esperar-cola` en segundo plano suma tus piezas al catálogo; arregla las que diga que no se guardaron. Envía `salida/<id>/<id>.mp4` y, con `--paso=medir`, el tiempo y los tokens. Tres líneas: duración, peor defecto que veas y qué no comprobaste (el audio, si no lo oíste). Si el dueño lo aprueba en el chat: `--paso=aprobar --confirmado-en-chat`. Si te dice que una pieza está mal: `--paso=marcar --pieza=<video>/<archivo>#<nombre> --motivo="..."`. Toda corrección suya que valga para otro video: `--paso=leccion --dice="<sus palabras>" --regla="<una frase>" --temas=tela,mano --foto=salida/<id>/<id>.mp4@<segundo>`; ya corregida, `--numero=<n> --bien=<igual>`. No se publica en redes; antes de publicar, el dueño sigue `vc-aprender`.

## Qué no hace este modo
No pasa por `cerrar` ni por las compuertas de ritmo, visual y piezas. Si el tema es legal, de salud o de dinero, dilo: nadie más leyó el guion.
