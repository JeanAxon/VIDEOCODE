# Flash 3D: lo que se puede escribir en el `js` de un plano

Solo para lo que `ORDENES.md` no cubre. Lee la sección que toque, no todo. En `js` ya están `t`, `u`, `at` y tus nombres; la casa, las personas y las cosas ya están colocadas.

**Tres mundos**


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
- **Ropa de hoy:** `abrigo.js`: `persona('hermano', { crear: crearConAbrigo, abrigo: { color, forro, asiento: [ancho, delante] } })`, abrigo largo abierto con peso (`asiento`: medidas de la silla, si se sienta). Solo con personas en `camisa`. Los dobleces pintados ya los trae toda la ropa; `pliegues: 0` los quita y `1.5` los marca más.
- **Tela suelta, con peso:** `telas.js` (túnica, calzones, trapo, cortina, sábana, manta, bulto, montón), con `tela: 'algodon|lana|lino|seda'`.
- **Actuar:** `gente(p, u, momentos)`: cada uno hereda el anterior. `sienta: .45`: altura del asiento; `inclina`, `tuerce`, `cabeza: [x, y, z]`. `camina(p, u, { de: [x, z], a: [x, z], ritmo: 'normal' }, CARA.feliz)`: `ritmo` paseo, normal, prisa, trote o corre (deja que él ponga el tiempo; `t1` solo si debe llegar en una palabra); `por: [[x, z]]` rodea, `suelo: [escalera]` sube, `suelo: campo.altura` pisa surcos; devuelve `{ fin, golpes }` (pisadas, para el sonido); si cambia de emoción, `[[0, cara('calma')], [3, cara('susto')]]`. `sienta(p, u, { en, alto, t, levanta })` se sienta y se levanta. `acostado(p, u, { en: [x, altura, z], postura: 'arriba|abajo|lado' }, [{ cara }])`.
- **Gestos:** un momento `{ t: .4, gesto: 'señalar', dura: 2, lado: 'D' }`: señalar (`a: punto`), encoger hombros, taparse la nariz, manos a la cabeza, brazos cruzados, contar con los dedos (`hasta`), ofrecer, rechazar, celebrar, pensar, limpiarse la frente, asomarse, saludar, aplaudir, explicar, asentir, negar, carcajada, mirar la hora. Ninguno más de dos veces.
- **Con peso:** `pisa(p, u)`, `levanta(p, u, caja, { de, ancho, fondo })`, `carga(... { de, a })`, `empuja(... { de, a })`.
- **Manos:** `en` en metros, o `loc: true` desde la cadera (su izquierda = +x). Poses: `relajada abierta apoyada uno dos puño lapiz pinza vaso celular escribir`.
- **Caras:** cabeza de cine animado de serie; `persona(…, { cabeza: 'comic' })` la da con tinta y trama, y `rasgos: { forma, peinado }` la cambia (`GUIA.md` de `piezas3d`). `calma feliz risa tierno orgulloso alivio esperanza sorpresa · triste llanto preocupado verguenza cansado decepcion · enojo determinado malvado esfuerzo asco · susto duda picaro dormido`; `cara('risa', habla(t), { mira: [.3, 0] })`. La emoción mueve también cuerpo y brazos: no los repitas a mano.
- **Mirada:** `ve: 'camara'` en un momento de `gente` mira al público (en el gancho y en la frase que más importa); `ve: ana` o `ve: [x, y, z]`, a quien o a lo que habla; `ve: null` lo suelta.
- **Luz:** `atardecer manana banco sol noche oscuro`; el acabado de fotografía (`foto: {}` en `VIDEO`: exposición, ventana de luz en casa, color de cine y desgaste) sale solo; objetos muy usados, `foto: { desgaste: 1.5 }`. El sol entra de lado según la cámara: no pongas `de` salvo que la luz venga de algo visible (ventana, fuego). **Fondo:** color, o `fondo2d(...)` de un lugar 2D (`calle avenida barrio parque plaza playa campo sala cocina dormitorio oficina`; `hora`, `clima`). Con fondo 2D, suelo 3D. **Lugares:** casa con cuartos y muebles que se usan: `libreria/casa3d/GUIA.md`; computadora, laptop, tele, mesas, sillas, luces, baño y cocina sueltos: `libreria/objetos3d/GUIA.md`; lomas, río y canales 3D: `libreria/campo3d/GUIA.md`; `piezas_directo/escenarios.js` (río, prado, cielo, patio, Roma, lavado; `.fluir(t)`); en otro, `baldosas`, `hierba` o un material, nunca color liso.
- **Materiales:** `piezas_directo/materiales.js`, `material('roca', { color, desgaste })`: `metal_pulido metal_oxidado lamina hierro_negro tierra_seca barro barro_cocido cemento roca piedra_rio piedra_tallada ladrillo arena`. `quebrar(geo)` rompe bordes.
- **Física** (`piezas_directo/fisica.js`; origen en la base): nada que caiga o ruede va a mano. `j = pieza(caer(vaso, { de: [0, 1, 0], piso: .8 }))`; `j.poner(t, { golpe: at(2, 'vaso') })` fija el golpe.
  `rodar|deslizar(o, { de, hacia: [x, z], v, paredes: [{ x: 1 }] })`, `lanzar(o, { de, a })`, `flotar(o, { en: [x, z], agua: .5, densidad: 250 })` (>1000 hunde). Persona: `c = empujar(p, o, {…})`, `c.poner(t)`, `empujon(p, t, c)`. Más: `chocar resorte pendulo crearGas`, `aire: 'papel'`, `aposta(o)`.
  **Cero traspasos entre muebles y varios cuerpos** (`@libreria/fisica3d.js`, re-exportado en `fisica.js`): `asentarSobre(obj, mesa)` y `separarSinTraspasar(obj, obstaculos)` para estáticos; y `simularEscenaFisica` para choques reales entre varios: `libreria/FISICA3D_GUIA.md`.
- **Escala:** adultos 1,75. Hechos: `pz.caja(w,h,d,mat) pz.bola(r,mat) pz.cilindro(r1,r2,h,mat)` (centradas), `pz.madera|mate(color)`.
- **Líquidos y humo, sin bolitas:** `piezas_directo/efectos.js`. `pieza(crearChorroAgua({ liquido: 'orina' }))` y `.poner(u, {...})`; `mojar(malla, { liquido })` mancha ropa.
- **2D:** `dibujo(d2.fondoFijo({ lugar: 'cocina', hora: 'dia' }) + d2.cuerpo(nina, d2.caminar(u, { guinada: 40 }), { x: 360, y: 960, t }))` en un cuadro de 720 × 1280, con `nina = d2.crear('nina')`. Lo demás: `libreria/personajes2d/GUIA.md`. `lamina(svg)`: dibujo como textura de un cuadro o pantalla 3D.
- No declares `pz d2 cara gente persona pieza mundo dibujo lamina imagen asir toca lleva cuelga pende pellizca pisa levanta carga empuja recorrido seguir ojos contrapicado`.

**Cámara** (igual en los dos mundos 3D): `enc(c | [x,y,z], 'detalle'|'primer'|'medio'|'amplio', { az, el, rollo })` da un encuadre; va con `acercar alejar golpe barrido`, `orbitar(u, s, grados)`, `grua(u, s, desde)`, `travelling(u, s, dx)`, `toma(u, a, b, dur)`, `hombro(u, desde, hacia)` y `temblor(u)`. Varía ángulo (`az` ±35, `el` -15 a 30). Alejamiento grande: `alejar(u, s, dur, .2)`.

**Plano secuencia** (en metros): un solo `add` y una cámara que pasa por varios encuadres sin cortar ni frenar. Uno o dos por video, en el gancho o el giro; lo demás, cortes. Cada 2 o 3 s, algo nuevo a la vista.

```js
const paso = camina(ana, u, { ...casa.ruta('porche', 'comedor'), t1: llega });
recorrido(u, [                                             // t: cuándo llega · queda: segundos que espera · foco: metros nítidos de más
  { t: 0, ...contrapicado(ana, 'medio', { az: 20 }) },     // desde el suelo, hacia arriba
  { t: 3, ...seguir(paso, { detras: 1.6, lado: .3 }) },    // detrás, por su mismo camino; detras negativo: delante, viéndole la cara
  ...entraEnOjos(ana, llega + .8, { mira: carta }),        // primera persona, sin atravesar la cabeza; sus manos: manoI, manoD
  ...saleDeOjos(ana, 9, { mira: carta }),
  { t: 13, ...enc(ana, 'amplio', { d: 9, az: 30, el: 60, foco: 12 }) }, // se aleja
], { luz: 20 });                                           // az del sol, fijo; `mano: 0` quita el pulso
```

Solo primera persona: `recorrido(u, [{ t: 0, ...ojos(ana, { mira: carta }) }])`. Si camina más de 2 m, `mundo({ luz: { modo: 'manana', a: [x, 1.1, z] } })` lleva el sol con ella. En una casa, el techo se quita (`maqueta`) mientras mira hacia abajo. `revisar` avisa si la cámara atraviesa algo o salta. En `historia.json`, `"cara": false` para quien presta sus ojos. Ejemplo entero: `proyectos/directo_ensayo_secuencia/motor/escenas.js`.

**Actuación:** `actuar(c, t, u, [[0, pose], [0.6, pose]])` cada 1,5 s; el otro reacciona.
**Sujetar** (en metros; `'I'` o `'D'`):
- Teléfono en la oreja: `alOido(p, u, cel, momentos, { lado: 'D' })`; el pelo se aparta solo. Mango: `gente(p, u, [{ manoD: asir(p, 'D', [x, y, z], { giro }) }]); empuña(p, 'D', palo, { en, eje })`. Tela: `cuelga(p, u, tela, centro, ancho, momentos)`; de una mano, `manoD: pellizca(p, 'D', punto)` y luego `pende(p, 'D', tela)`. Caja u olla: `lleva(p, u, caja, centro, ancho, momentos)`.
- Botón: `manoD: aprieta(p, 'D', punto)` y, al llegar, `toca(p, 'D', boton)`. `toca` va en todo lo sujeto de otro modo (ropa blanda: `toca(p, 'D', bulto, 'el bulto', 6)`).
- `solido(obj, 'la mesa')`: nada debe atravesarlo; `juntos(a, b)`: encajan a propósito.

- `add(segundo, (t, u) => {...})`: un plano desde ese segundo; `u` es el tiempo dentro del plano. `at(parte, 'palabra')`: segundo en que se dice.
- Personajes `w` (ella) y `m` (él): `PO(c, t, { ...pose, op, lx, ly, yaw, pitch, roll, ar, al })`. Poses: `ANG SAD LAU SMK SHO FAKE`, `mx(a, b, k)`, `habla(t)` para la boca. Brazo: `{ p: muñeca, f: dedos, n: palma, e: codo, h: 'open|relax|grip|fist|point|pinch' }`.
- Cámara: `cu(c, distancia, altura, dx)`, `dos(u)`, `cam(px,py,pz, tx,ty,tz)`, `loc(c, x,y,z)` para poner un objeto en su mano.
- Ayudas de forma: `mesh(geo, mat({color}), pos, padre)`, `lathe(perfil, mat, pos, padre)`, `rr(ancho,alto,fondo,radio)`, `cvt(w,h,dibujar)` (textura), `glow(pos,color,tam,padre)`. `extra(obj)`: sale solo en los planos que lo encienden.
- Texto: `titulo(u, texto, y, tam, color, t0)`, `fuente(u, texto)`, en `AL.f = () => {...}`. Subtítulos solos (`web/subtitulos.js`; esquivan caras, textos y objetos); en `VIDEO`, `subtitulos: { detras: [[2, 'abono']] }`.

**Los dos de siempre** no tienen piernas ni perfil (`yaw` ±0.6, `pitch` ±0.35, `roll` ±0.25): sin una mesa que tape de y≈-3.5 abajo (z≈2.3), flotan.

