---
name: vc-directo
description: Modo Flash en 3D de VIDEOCODE (antes «modo directo»). Un solo agente, en un chat nuevo, escribe el guion y el código de un video 3D a medida, sin preguntas en medio. Úsala cuando el dueño pida un video «Flash» en 3D, «directo» o «como el del chat», o cuando el modo Automático elija Flash 3D.
---

# Flash 3D (modo directo)

## Reglas
- Un video, un chat.
- No preguntes modo, estilo, pasos ni aprobaciones.
- Lee solo esta página, `reglas/directo_dinamicas.md`, la guía 2D de abajo si la usas y, si algo no sale aquí, el trozo de `motor/web/` que lo define. Nada más.
- **Colab ocupado: gráfica dedicada, sin preguntar ni esperar** (voz, marcado, fotos y video). Cada paso va así: `npm run permiso:local -- --colab-ocupado -- node scripts/directo.mjs --proyecto=<id> --paso=<voz|revisar|fotos|video> --en-pc`. Si responde que la gráfica tampoco está libre, repite el paso normal con `--esperar-cola`. Dilo en la entrega.
- Si Colab **falla** sin estar ocupado, ese permiso no vale: es lo único que se pregunta (`AGENTS.md`, regla 7).
- La voz local usa el modelo pequeño: dilo al entregar. Si solo una parte salió en Colab, repítela entera con `--paso=voz --en-pc --forzar`.
- No cambies guardianes ni librería.
- **De prueba** (`--paso=nuevo --prueba --idea="..."`): sin receta y sin mirar `directo_dinamicas.md`; haz lo que pidió el dueño. `revisar` se corre una vez y los graves no frenan: díselos al entregar. Sin `plan.json`, bocetos ni los pasos 7 y 8 salvo que los pida. A oficial, solo si él lo dice (`AGENTS.md`, «De prueba»).

## Recorrido

**1. Decidir la dinámica.** Elige lugar, forma de contar, recurso visual y remate que **no** estén en `reglas/directo_dinamicas.md` y añade ahí tu línea.

**2. Datos, plan y guion.** Busca las cifras en un solo mensaje y abre la página antes de citar. Una sola historia, gancho en los primeros 3 s; arranque según la receta que fija `--paso=nuevo` (te pide cuáles encajan con el tema; dile al dueño cuál salió); 150 a 200 palabras, sin nombrar países en la voz, sin «casi nadie». Fuente en pantalla. **Frases de 7 palabras o más, y partes de unas 14 o más:** la voz del canal dice planas las cortas y sueltas; complétalas o únelas (`--paso=voz` avisa).

```bash
npm run directo -- --proyecto=<id> --paso=nuevo
```

Escribe `proyectos/<id>/directo.json`:

```json
{ "titulo": "PLATOS",
  "partes": [ { "texto": "Entonces suelta el aceite.", "pausa": 0.15, "sfx": [["banco_ampliado/golpe_seco_01", 0.05]],
    "musica": [{ "energia": "maximo", "palabra": "aceite", "golpe": true, "calla": "Entonces" }] } ] }
```

Añade `"fuentes": [{ "dato": "...", "url": "https://...", "partes": [4] }]` y rellena `plan.json` (lo deja `nuevo`, con sus reglas): tres ganchos, mapa de retención y dirección creativa. Corrige con `--paso=plan` hasta que no pida nada, sin preguntar; `--paso=voz` lo repite y no graba si falla. Las escenas dibujan la idea elegida en cada frase clave.

Pausas: dentro de `"texto"`, tras una palabra: `[pausa larga]` antes de la sorpresa o tras la revelación (2 o 3), `[pausa]` para un dato, `[seguido]` tras un punto si hay prisa. No se leen. `"pausa"` es la normal del final de la parte.

Sonidos: los de lo que se ve en cada plano, con la skill `vc-sonidos`. Música: `musica.json` con `vc-musica` (beats `beat_01`, `beat_02`… por parte). Sin él suena «Misterio», y `"musica"` de cada parte le marca golpes. `"musica": "fondo_casita_v1"` arriba del todo pone una pista fija. La voz es `voz_propia`; `"voz": "<perfil>"` en `directo.json` pone otra.

**2b. Qué ya está dibujado.** Mira la hoja y elige por número:

```bash
npm run directo -- --proyecto=<id> --paso=inventario
npm run directo -- --proyecto=<id> --paso=inventario --usar=3,7,12
```

La segunda copia y deja su uso arriba de `escenas.js`: consérvalo. Lo no nombrado va en `directo.json`: `"necesita": ["cama", "-casa"]` (`-` quita). Algo suelto: `--paso=piezas --buscar=cama`. Construye **solo** lo que falte. Antes, `--paso=lecciones --sobre=tela,mano`; parte de la pieza más parecida por su foto y abre el código de **una**. Va en `proyectos/<id>/utileria/<tema>.js` (no `banco*`, `escena`, `planos` ni `montaje`):

```js
import * as T from 'three';
import { mesh, mat, lathe, rr, cvt, glow } from '../motor/web/formas.js'; // también @libreria/piezas3d/index.js · plantas, animales, lugares y efectos: están en el inventario
/** Mesa plegable de feria, con mantel a rayas. */
export function crearMesaFeria({ mantel = '#d8443a' } = {}) { const g = new T.Group(); /* ... */ return g; } // o { grupo, ... }
```

Pruébala: `--paso=banco --esperar-cola` avisa de lo que flota, se hunde o no se ve; corrige lo peor (tres vueltas máximo). Sale bien sin argumentos, en metros y apoyada en y = 0; el comentario de encima la describe (`familia: mesa`). `escenas.js` solo lleva montaje y planos, y la importa de `'../../utileria/<tema>.js'`.

**3. Voz.** `npm run directo -- --proyecto=<id> --paso=voz` en segundo plano. Mientras, escribe las escenas.

**4. Historia y escenas.** Antes de dibujar, `proyectos/<id>/historia.json`: una fila por plano, con las variables de `escenas.js` (`gesto`, en la persona).

```json
{ "nombra": { "agua": ["gotas", "tina"], "baño": "-es un olor" },
  "planos": [ { "en": [11, "calzones"], "se_ve": "saca los calzones", "lugar": "lavadero",
    "encuadre": "primer 16 0", "personas": { "ana": { "ropa": "camisa", "donde": "junto a la canasta", "hace": "los enseña" } },
    "objetos": ["calzones"], "estado": { "mancha": "en el trapo" }, "causa": "acaba de abrir la canasta" } ] }
```

`causa`: qué del plano anterior lo provoca. Si cambia lugar o época, `"une"` (voz, objeto o movimiento); si cambia ropa, sitio o estado, `"cambia": { "ana": "motivo" }`. Dos acciones a la vez piden dos personas. Corrige con `--paso=historia` y reescribe entero `motor/escenas.js`: `VIDEO`, `escenario()`, `ocultar()` y `planos({ at, add })`.

**Tres mundos:**

| Mundo | Cuándo | Cómo |
|---|---|---|
| Los dos de siempre (medio cuerpo, muy expresivos) | Discutir detrás de una mesa, caras | `PO` / `actuar`, `dos(u)` |
| **En metros** (cuerpo entero, lugares y objetos reales) | Caminar, sentarse, dormir, cocinar, cualquier lugar | empieza con `mundo({...})` |
| **2D entero** | Solo si todo el video es 2D | `dibujo(svg)` |

Un proceso se explica con lo que ya sale, una causa por paso.

Mundo en metros (x derecha, y arriba, z hacia la cámara; suelo en y = 0; `giro` 0 = mira a cámara):

```js
// arriba, los import que dio --usar
let ana, abuela, casa, parque;
function escenario() {              // aquí se crea todo, una vez
  prestar(taller);                  // solo si --usar lo pide
  ana = persona('madre'); abuela = persona('suegra', { ropa: 'sueter' });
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

- **Personas, una sola base:** `persona('hija', { ropa: 'sueter' })` del elenco, o una nueva solo con su ficha: `persona({ nombre: 'ana', base: 'mujer', piel, pelo, peinado: 'mono', ropa: 'traje', gorro, lentes, colores: { ropa } })`. Valores y nombres: `libreria/personajes3d/GUIA.md`. No copies `persona.js` ni dibujes otro cuerpo.
- **Época:** `ropa_epoca.js`: `persona('novio', { crear: crearRomano })`, `crearCampesino`, `crearConMandil`.
- **Ropa de hoy:** `abrigo.js`: `persona('hermano', { crear: crearConAbrigo, abrigo: { color, forro, asiento: [ancho, delante] } })`, abrigo largo abierto con peso (`asiento`: medidas de la silla, si se sienta). `crear: crearConPliegues` (mismo archivo) pinta dobleces en la camisa y el pantalón. Las dos, solo con personas de `persona.js` en `camisa`.
- **Tela suelta, con peso:** `telas.js` (túnica, calzones, trapo, cortina, sábana, manta, bulto, montón), con `tela: 'algodon|lana|lino|seda'`.
- **Actuar:** `gente(p, u, momentos)`: cada uno hereda el anterior. `sienta: .45`: altura del asiento; `inclina`, `tuerce`, `cabeza: [x, y, z]`. `camina(p, u, { de: [x, z], a: [x, z], ritmo: 'normal' }, CARA.feliz)`: `ritmo` paseo, normal, prisa, trote o corre (deja que él ponga el tiempo; `t1` solo si debe llegar en una palabra); `por: [[x, z]]` rodea, `suelo: [escalera]` sube; devuelve `{ fin, golpes }` (pisadas, para el sonido). `sienta(p, u, { en, alto, t, levanta })` se sienta y se levanta. `acostado(p, u, { en: [x, altura, z], postura: 'arriba|abajo|lado' }, [{ cara }])`.
- **Gestos:** un momento `{ t: .4, gesto: 'señalar', dura: 2, lado: 'D' }`: señalar (`a: punto`), encoger hombros, taparse la nariz, manos a la cabeza, brazos cruzados, contar con los dedos (`hasta`), ofrecer, rechazar, celebrar, pensar, limpiarse la frente, asomarse, saludar, aplaudir, explicar, asentir, negar, carcajada, mirar la hora. Ninguno más de dos veces.
- **Con peso:** `pisa(p, u)`, `levanta(p, u, caja, { de, ancho, fondo })`, `carga(... { de, a })`, `empuja(... { de, a })`.
- **Manos:** `en` en metros, o `loc: true` desde la cadera (su izquierda = +x). Poses: `relajada abierta apoyada uno dos puño lapiz pinza vaso celular escribir`.
- **Caras:** cabeza de cine animado de serie; `persona(…, { cabeza: 'comic' })` la da con tinta y trama, y `rasgos: { forma, peinado }` la cambia (`GUIA.md` de `piezas3d`). `calma feliz risa tierno orgulloso alivio esperanza sorpresa · triste llanto preocupado verguenza cansado decepcion · enojo determinado malvado esfuerzo asco · susto duda picaro dormido`; `cara('risa', habla(t), { mira: [.3, 0] })`. La emoción mueve también cuerpo y brazos: no los repitas a mano.
- **Mirada:** `ve: 'camara'` en un momento de `gente` mira al público (en el gancho y en la frase que más importa); `ve: ana` o `ve: [x, y, z]`, a quien o a lo que habla; `ve: null` lo suelta.
- **Luz:** `atardecer manana banco sol noche oscuro`; el acabado sale solo y el sol entra de lado según la cámara: no pongas `de` salvo que la luz venga de algo visible (ventana, fuego). **Fondo:** color, o `fondo2d(...)` de un lugar 2D (`calle avenida barrio parque plaza playa campo sala cocina dormitorio oficina`; `hora`, `clima`). Con fondo 2D, suelo 3D. **Lugares:** ciudad, edificios o puentes 3D: `libreria/ciudad3d/GUIA.md`; casa con cuartos y muebles que se usan: `libreria/casa3d/GUIA.md`; campo de cultivo, lomas, río y canales 3D: `libreria/campo3d/GUIA.md`; `piezas_directo/escenarios.js` (río, prado, cielo, patio, Roma, lavado; `.fluir(t)`); en otro, `baldosas`, `hierba` o un material, nunca color liso.
- **Materiales:** `piezas_directo/materiales.js`, `material('roca', { color, desgaste })`: `metal_pulido metal_oxidado lamina hierro_negro tierra_seca barro barro_cocido cemento roca piedra_rio piedra_tallada ladrillo arena`. `quebrar(geo)` rompe bordes.
- **Física** (`piezas_directo/fisica.js`; origen en la base): nada que caiga o ruede va a mano. `j = pieza(caer(vaso, { de: [0, 1, 0], piso: .8 }))`; `j.poner(t, { golpe: at(2, 'vaso') })` fija el golpe.
  `rodar|deslizar(o, { de, hacia: [x, z], v, paredes: [{ x: 1 }] })`, `lanzar(o, { de, a })`, `flotar(o, { en: [x, z], agua: .5, densidad: 250 })` (>1000 hunde). Persona: `c = empujar(p, o, {…})`, `c.poner(t)`, `empujon(p, t, c)`. Más: `chocar resorte pendulo crearGas`, `aire: 'papel'`, `aposta(o)`.
  **Cero traspasos entre muebles y varios cuerpos** (`@libreria/fisica3d.js`, re-exportado en `fisica.js`): `asentarSobre(obj, mesa)` y `separarSinTraspasar(obj, obstaculos)` para estáticos; `const sim = await simularEscenaFisica({ estaticos: [mesa], dinamicos: [{ obj: vaso, de: [0, 1.5, 0], material: 'vidrio' }], duracion: 4 })` y `sim.poner(t, { desde })` para choques rígidos reales (Rapier3D pre-simulado con CCD).
- **Escala:** adultos 1,75. Hechos: `pz.caja(w,h,d,mat) pz.bola(r,mat) pz.cilindro(r1,r2,h,mat)` (centradas), `pz.madera|mate(color)`.
- **Líquidos y humo, sin bolitas:** `piezas_directo/efectos.js`. `pieza(crearChorroAgua({ liquido: 'orina' }))` y `.poner(u, {...})`; `mojar(malla, { liquido })` mancha ropa.
- **2D:** `dibujo(d2.fondoFijo({ lugar: 'cocina', hora: 'dia' }) + d2.cuerpo(nina, d2.caminar(u, { guinada: 40 }), { x: 360, y: 960, t }))` en un cuadro de 720 × 1280, con `nina = d2.crear('nina')`. Lo demás: `libreria/personajes2d/GUIA.md`. `lamina(svg)`: dibujo como textura de un cuadro o pantalla 3D.
- No declares `pz d2 cara gente persona pieza mundo dibujo lamina imagen asir toca lleva cuelga pende pellizca pisa levanta carga empuja`.

**Cámara** (igual en los dos mundos 3D): `enc(c | [x,y,z], 'detalle'|'primer'|'medio'|'amplio', { az, el, rollo })` da un encuadre; va con `acercar alejar golpe barrido`, `orbitar(u, s, grados)`, `grua(u, s, desde)`, `travelling(u, s, dx)`, `toma(u, a, b, dur)`, `hombro(u, desde, hacia)` y `temblor(u)`. Varía ángulo (`az` ±35, `el` -15 a 30).

**Actuación:** `actuar(c, t, u, [[0, pose], [0.6, pose]])` cada 1,5 s; el otro reacciona.
**Sujetar** (en metros; `'I'` o `'D'`):
- Mango: `gente(p, u, [{ manoD: asir(p, 'D', [x, y, z], { giro }) }]); empuña(p, 'D', palo, { en, eje })`. Tela: `cuelga(p, u, tela, centro, ancho, momentos)`; de una mano, `manoD: pellizca(p, 'D', punto)` y luego `pende(p, 'D', tela)`. Caja u olla: `lleva(p, u, caja, centro, ancho, momentos)`.
- Botón: `manoD: aprieta(p, 'D', punto)` y, al llegar, `toca(p, 'D', boton)`. `toca` va en todo lo sujeto de otro modo (ropa blanda: `toca(p, 'D', bulto, 'el bulto', 6)`).
- `solido(obj, 'la mesa')`: nada debe atravesarlo; `juntos(a, b)`: encajan a propósito.

- `add(segundo, (t, u) => {...})`: un plano desde ese segundo; `u` es el tiempo dentro del plano. `at(parte, 'palabra')`: segundo en que se dice.
- Personajes `w` (ella) y `m` (él): `PO(c, t, { ...pose, op, lx, ly, yaw, pitch, roll, ar, al })`. Poses: `ANG SAD LAU SMK SHO FAKE`, `mx(a, b, k)`, `habla(t)` para la boca. Brazo: `{ p: muñeca, f: dedos, n: palma, e: codo, h: 'open|relax|grip|fist|point|pinch' }`.
- Cámara: `cu(c, distancia, altura, dx)`, `dos(u)`, `cam(px,py,pz, tx,ty,tz)`, `loc(c, x,y,z)` para poner un objeto en su mano.
- Ayudas de forma: `mesh(geo, mat({color}), pos, padre)`, `lathe(perfil, mat, pos, padre)`, `rr(ancho,alto,fondo,radio)`, `cvt(w,h,dibujar)` (textura), `glow(pos,color,tam,padre)`. `extra(obj)`: sale solo en los planos que lo encienden.
- Texto: `titulo(u, texto, y, tam, color, t0)`, `fuente(u, texto)`, en `AL.f = () => {...}`. Subtítulos solos (y≈1412).

**Los dos de siempre** no tienen piernas ni perfil (`yaw` ±0.6, `pitch` ±0.35, `roll` ±0.25): sin una mesa que tape de y≈-3.5 abajo (z≈2.3), flotan.

Plano cada 1–3 s, con gente que **hace cosas** y un chiste sin sonido. Nada tapa la cara ni los subtítulos.

**4b. Bocetos, antes de animar.** Coloca primero lugar, personas, pose principal y cámara de cada plano, sin movimiento, y corre `--paso=bocetos` (hasta 8 fotos). Abre la hoja, enséñasela al dueño **sin esperar respuesta**, corrige lo que no se reconozca o quede vacío y entonces anima. Una sola vuelta.

**5. Control y fotos.** `--paso=revisar` lista lo que no se ve, cortes de cabeza, texto en la cara, contactos, cruces, física y congelados. Cabeza cortada adrede: `"cara": false`. Separa `[graves]` y `[leves]`: **con un grave pendiente, o si cambiaste algo sin volver a revisar, `--paso=video` no arranca.** Corrige los leves fáciles. Si tras dos vueltas queda uno, enséñaselo al dueño; no entregues otro viejo. Solo si él lo acepta: `--con-graves --confirmado-en-chat`. Después, `--paso=fotos`.

**6. Video.** `--paso=video` en segundo plano dibuja lo que cambió (`--todo`; `--planos=3,7`) y deja las hojas en `salida/<id>/hojas/`.

**7. Ojos nuevos.** Lanza **un** agente (`general-purpose`, `sonnet`) con las rutas completas: «Sigue `proyectos/<id>/motor/revisor.md` con las hojas de `salida/<id>/hojas/`». Corrige en **una sola ronda** lo real (lo que se vea roto o no se entienda, siempre: también es grave), repite `revisar` y `video`, y mira solo `cambios_*.jpg`.

**8. Guardar y entregar.** `--paso=guardar --esperar-cola` en segundo plano suma tus piezas; arregla las que no entren. Envía `salida/<id>/<id>.mp4` y lo de `--paso=medir`, en tres líneas: duración, peor defecto y qué no comprobaste (el audio, si no lo oíste). Si el dueño lo aprueba en el chat: `--paso=aprobar --confirmado-en-chat`. Si te dice que una pieza está mal: `--paso=marcar --pieza=<video>/<archivo>#<nombre> --motivo="..."`. Corrección suya que sirva a otro video: `--paso=leccion --dice="<sus palabras>" --regla="<una frase>" --temas=tela,mano --foto=salida/<id>/<id>.mp4@<segundo>`; ya corregida, `--numero=<n> --bien=<igual>`. No se publica en redes; antes de publicar, el dueño sigue `vc-aprender`.

## Qué no hace este modo
Ni `cerrar` ni compuertas. El guion lo corrigen el programa y tú: en legal, salud o dinero, di que nadie más lo leyó.
