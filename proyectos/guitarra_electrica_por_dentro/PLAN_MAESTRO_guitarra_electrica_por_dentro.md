# PLAN MAESTRO 3D — `guitarra_electrica_por_dentro`

> **Formato:** 3D cel-shaded (Three.js) · 720×1280 · 30 fps · **un solo plano secuencia** · **permanencia de objetos**.
> Reemplaza al plan 2D (respaldado en `ANTERIOR_plan_2D_guitarra.md`, solo como archivo; no lo sigas).
> **Lee antes, en este orden:** `AGENTS.md` → `APRENDIZAJES.md` → `reglas/ESTILO.md` (sección "Mundo Vivo… Stupy Doo 3D") → `reglas/API_MOTOR.md` → `reglas/limites_duros.json` (manda sobre este plan).
> **El ejecutor debe tener visión** para revisar los PNG.

<!-- AUTO:ESTADO_PLAN:INICIO -->
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Las 8 leyes (si un beat rompe una, está mal)

1. **Cero cortes.** La cámara nunca salta, no hay transiciones, fundidos ni cambios de escena.
2. **Un solo mundo**, construido una vez. Los 20 beats son ventanas de tiempo sobre ese mundo.
3. **Permanencia.** Ningún objeto se crea, se borra ni se sustituye por otro. Todo existe desde el fotograma 0 (puesto, en la mesa de piezas o en el patio) y solo se **mueve, gira, encaja o deforma**. Lo que se quita (tacos de madera, clavos) queda a la vista.
4. **Estado = función pura de (beat, t).** Saltar a cualquier fotograma da la misma imagen. Nada de acumular (`+=`), `Math.random` ni `Date.now`.
5. **Causa → efecto.** Todo movimiento tiene una razón física visible. Sin temblores decorativos ni órbitas sin motivo.
6. **Cero penetración.** Las piezas viajan en arco: subir, desplazar, bajar.
7. **Guías efímeras.** Flechas, ondas, líneas de campo y etiquetas son lo único que aparece y desaparece, siempre dentro de su beat.
8. **La cámara mira lo que dice la voz**, y llega antes del golpe de la acción.

---

## 1. Arquitectura (obligatoria)

```
proyectos/guitarra_electrica_por_dentro/
├── index.html           (copiar de cinturon_inercia; cambiar <title>)
├── proyecto.js          (crearEscenaBase perspectiva + HUD + 20 beats + crearTimeline)
├── proyecto.json        (formato de API_MOTOR §0)
├── guion.json
├── beats/beat_01..20.js (idénticos salvo el número)
└── utileria/
    ├── piezas.js        (geometría de cada objeto, con nombre)
    ├── entorno.js       (patio, banco, mesa de piezas, poste, foco, amplificador, nube)
    ├── pistas.js        (tabla de movimientos: §4)
    ├── camara.js        (lista de encuadres: §5)
    └── mundo.js         (montarMundo, pintarMundo)
```

> **Árbol de archivos definitivo: ver §3C.2 (amplía y reemplaza el de arriba).**

`proyecto.js`: seguir el de `cinturon_inercia`, con `tipoCamara: 'perspectiva'`, `fov: 34`, `grosorContorno: 1.45`, desenfoque óptico suave (`autoFoco: true`, `zonaNitida: 3`, `radioMaxPx: 4`).

### 1.1 Beat tipo (no escribir nada más dentro de un beat)

```js
import { crearSincronizadorAnclas } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { montarMundo, pintarMundo } from '../utileria/mundo.js';

const sincro = crearSincronizadorAnclas(ANCLAS, 'beat_05');

export const beat05 = {
  id: 'beat_05',
  duracion: sincro.duracion,
  preparar(ctx) { montarMundo(ctx); },   // idempotente: solo construye la primera vez
  actualizar(ctx, tLocal, progreso) { pintarMundo(ctx, 5, progreso * sincro.duracion, sincro); },
};
```

### 1.2 Motor de permanencia (`pistas.js`)

```js
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';

const mezclaValor = (a, b, k) => Array.isArray(a) ? a.map((x, i) => mezclar(x, b[i], k)) : mezclar(a, b, k);

// cambios: [beat, cuando, segundos, destino] ordenados. cuando = 'palabra' o fracción 0..1
export function inicioDe(cuando, seg, sincro) {
  let t0 = cuando * sincro.duracion;
  if (typeof cuando === 'string') {
    const w = sincro.palabra(cuando);
    if (!w.encontrada) console.warn('[ancla no encontrada]', sincro.id, cuando);
    t0 = w.t0;
  }
  return Math.max(0, Math.min(t0, sincro.duracion - seg - 0.05)); // termina dentro del beat
}

export function pista(inicial, cambios, n, t, sincro) {
  let v = inicial;
  for (const [beat, cuando, seg, destino] of cambios) {
    if (beat < n) { v = destino; continue; }
    if (beat > n) break;
    const t0 = inicioDe(cuando, seg, sincro);
    const k = progresoTramo(t, t0, t0 + seg, easing.easeInOutCubic);
    if (k > 0) v = mezclaValor(v, destino, k);
  }
  return v;
}
```

Con esto el final del beat N es exactamente el inicio del N+1, sin copiar valores a mano.
Dos cambios de la misma pista en un beat no deben solaparse.

### 1.3 Orden dentro de `pintarMundo`

1. Evaluar pistas y colocar cada pieza.
2. `escena.updateMatrixWorld(true)`.
3. Recalcular cuerdas, correa y cable **desde los puntos de anclaje de las piezas** (así nunca se despegan).
4. Poner **todas** las guías en `visible = false` y encender solo las del beat.
5. Luz y color de fondo (interpolados con pista; nunca cambiar de preset de golpe).
6. Cámara (§5).
7. Titular (`ctx.hud.mostrarTitularPop`) y etiquetas.

### 1.4 Prohibiciones técnicas (errores reales de este motor)

- **No usar `esqueleto:beat --modo=3d`**: genera `gestor.reiniciar` (oculta todo), atmósfera y cámara por beat.
- **No llamar funciones `crear*` dentro de `beats/`**: `lint_beats` marca monotonía si se repiten en más de 9 beats. Por eso se llaman `montarMundo` / `pintarMundo`.
- **No usar `clippingPlanes` para cortes**: el pase de contornos los ignora y dibuja bordes fantasma. Los "cortes" se hacen con **tapas y tacos físicos** que salen y quedan en la mesa.
- Objetos transparentes, lluvia, ondas, césped y líneas: `userData.sinContorno = true`.
- No usar `registrarFX`: todo se pinta desde `pintarMundo`.

---

## 2. El mundo: "patio-taller de un luthier"

Escenografía propia (no copiar la disposición del video de referencia). Mediodía claro, pastel.

Coordenadas: `y` arriba. La guitarra es un solo `Group` llamado `guitarra`, con posición base `(0, 2.0, 0)`. En local: **+X = hacia la cabeza**, `y = 0` = cara superior del cuerpo.

| Elemento | Dónde (mundo) | Notas |
|---|---|---|
| Patio de baldosas + borde de césped | `y = 0` | `crearCesped` de `@libreria/cesped.js` alrededor |
| Banco de trabajo | tablero con cara superior `y = 1.6`, x −4..5.2, z −1.8..1.8 | pintado gris azulado, para que la madera de la guitarra destaque |
| Mesa de piezas | cara `y = 1.6`, x −4..7, z −3.6..−1.85 (medidas definitivas en §3C.8) | todo lo que aún no se instala está aquí, ordenado |
| Poste con gancho y correa | x 0.2, z −3.7, alto 5.6 | correa colgando desde el inicio |
| Poste de luz con foco | poste x −3.8; foco `(-2.5, 4.0, -2.5)` | apagado hasta el beat 13 |
| Amplificador + cable enrollado | `(0.8, 0, 2.8)`, alto 1.3 | apagado hasta el beat 12 |
| Nube | `(-12, 8, -8)` | visible lejos; llega en el beat 17 |
| Cobertizo con teja y tablero de herramientas | z −8 y x +9 | **nunca** entre cámara y banco |
| Vida | maceta, una mariposa | determinista, discreta |

Luz: césped/patio claros, brillo medio 0.55–0.72, contraste ≤ 0.25. Sombras duras.

---

## 3. Inventario de objetos

Todos existen en el fotograma 0. Medidas en unidades locales de `guitarra` salvo indicación.

| ID | Geometría | Estado en t = 0 | Color |
|---|---|---|---|
| `tabla` | x −3.2..0, z ±1.2, grosor 0.4 (y −0.4..0). Hecha de piezas: cuerpo + `tacoCaja` + `tacoPastilla1` + `tacoPastilla2` (al ras) | en el banco | `#D9A066` |
| `mastil` | x −0.9..3.6, ancho 0.62 en el cuerpo (x −0.9) → 0.52 en la cabeza (x 3.6), alto 0.22, 12+ segmentos para curvarse; cabeza x 3.6..4.6. Lleva `tacoCanal` al ras | en la mesa de piezas | `#EBCB94` |
| `clavosPuente`, `clavosCabeza` | 6 + 6 | a medio clavar junto a su sitio | `#8F98A2` |
| `cuerdas` ×6 | cilindros r 0.012 entre dos anclajes; z cejuela `(i−2.5)*0.08`, z puente `(i−2.5)*0.11` | enrolladas en la mesa | `#E8EBF0` |
| `puente` | placa 0.5×1.0 en x −2.2 + 4 tornillos | mesa | `#C9CED6` |
| `clavijas` ×6 | poste + sinfín + engrane + tapa + perilla; x `3.75 + i*0.14`, z −0.28. Solo la clavija 0 tiene tapa que se levanta | mesa | metal / latón |
| `placaMastil` + 4 tornillos | 0.7×0.55 | mesa | `#C9CED6` |
| `diapason` | x −0.9..3.6, alto 0.07, con trastes y cejuela | mesa | `#5B3A2A` |
| `varilla` + `tuercaAlma` | r 0.035, a lo largo del mástil; tuerca en la cabeza | mesa | `#8D96A3` / latón |
| `tapita` | tapa triangular sobre la tuerca | mesa | `#2F3238` |
| `pastillaA`, `pastillaB` | 6 imanes + bobina; A en x −1.35, B en x −1.10. B va con imanes de color invertido | mesa | cobre `#C8683A` |
| `cuerno` | prolongación x −0.6..0.9, z −1.2..−0.5 | **retraído dentro de la tabla** (crece estirándose) | igual que tabla |
| `boton1`, `boton2` | botones de correa | boton1 en el extremo x −3.2; boton2 en la mesa | latón |
| `correa`, `cable`, `amp`, `foco`, `nube`, `llaveAllen` | — | correa en poste; cable enrollado; llave en la mesa | — |

**Función única de curvatura** (la usan mástil, diapasón, trastes, varilla y tacos; así nunca se separan):
`flex(x, k) = −k * 4*s*(1−s)`, con `s = lim((x+0.9)/4.5, 0, 1)` y `k` máximo **0.16** (más penetra el banco).

Alturas ensambladas: mástil en la caja y −0.22..0; diapasón 0..0.07; cuerdas y 0.12 en cejuela y 0.20 en puente. Antes del beat 7 el mástil va encima de la tabla (y 0..0.22) y las cuerdas a 0.30.

---

## 3B. Cómo se construye cada elemento (manual de modelado)

### 3B.1 El estilo en una frase
Maqueta de taller en cel-shading: formas simples de canto vivo, color plano en 3 tonos, textura suave, línea de tinta `#141414`, sin brillos ni degradados.

### 3B.2 Reglas comunes (todas las piezas)

1. Toda malla nace en `utileria/estilo.js` mediante `mat()` y `pieza()`. En `piezas.js` y `entorno.js` no hay `new MeshStandardMaterial`, `MeshPhong` ni colores escritos a mano.
2. Sin biseles ni bordes redondeados. Las curvas salen de cilindros o de `THREE.Shape` extruido (`bevelEnabled: false`).
3. Segmentos de cilindro: 32 si aparece en macro (clavija, tuerca, imanes, perillas), 16 el resto.
4. Tamaño mínimo visible: nada importante mide menos de 0.03 u. En plano general 1 u ≈ 115 px; en macro ≈ 700 px.
5. Proporción exagerada para leerse: cuerdas, trastes, tornillos y alambre más gruesos que los reales, igual en todo el video.
6. Cada pieza es un `Group` con nombre = su ID del §3, origen en el origen de `guitarra` (los giros se hacen en hijos `pivote_*`; única excepción `llaveAllen`, §3C.6), construida en coordenadas de `guitarra` (posición "instalada" = 0,0,0). La mesa de piezas es solo un desplazamiento.
7. Sombras: proyectan y reciben los sólidos; no proyectan césped, cuerdas, guías ni lluvia.

**Tinta (dos sistemas del motor; usar así):**

| Tipo de pieza | Contorno del pase | Aristas (`agregarAristasNegras`) |
|---|---|---|
| Sólido rígido ≥ 0.1 u | sí | sí, `anguloUmbral: 30` |
| Pieza que se curva (mástil, diapasón, varilla) | sí | **no** (las aristas no se deforman y quedarían flotando) |
| Capas y tacos al ras del cuerpo | sí | **no** (se verían las juntas) |
| Cuerdas, trastes, alambre, dientes finos | **no** (`sinContorno`; la tinta las dejaría negras) | no |
| Césped, lluvia, ondas, líneas | no | no |

Al usar `@libreria`, el parámetro correcto es `anguloUmbral`; `umbral` y `umbralGrados` se ignoran.

### 3B.3 Paleta única

| Token | Hex | Uso |
|---|---|---|
| `maderaCuerpo` / `vetaCuerpo` | `#D9A066` / `#A8733F` | tabla, cuerno, tacos |
| `maderaMastil` / `vetaMastil` | `#EBCB94` / `#C29A62` | mástil |
| `diapason` | `#5B3A2A` | diapasón |
| `banco` / `banco2` | `#7D93A6` / `#5F7488` | banco y mesa de piezas |
| `acero` / `aceroOscuro` | `#C9CED6` / `#8D96A3` | puente, placa, tornillos, varilla |
| `cuerda` | `#F4F6F8` | cuerdas y trastes |
| `laton` | `#D9B23C` | tuerca, engrane, botones |
| `cobre` | `#C8683A` | bobinas |
| `imanN` / `imanS` | `#D9534F` / `#2F7FD1` | polos (pastilla B invertida) |
| `negro` | `#2F3238` | amplificador, cable, tapita, carcasas |
| `alerta` | `#E5392E` | solo problema o fuerza |
| `senal` | `#2F7FD1` | solo corriente, señal o empuje corrector |
| `baldosa` / `teja` / `pared` | `#D9CBB0` / `#C0705A` / `#EFE6D4` | entorno |

### 3B.4 Código base obligatorio (`utileria/estilo.js`)

```js
import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';

export const COLOR = {
  maderaCuerpo: 0xd9a066, vetaCuerpo: 0xa8733f, maderaMastil: 0xebcb94, vetaMastil: 0xc29a62,
  diapason: 0x5b3a2a, banco: 0x7d93a6, banco2: 0x5f7488, acero: 0xc9ced6, aceroOscuro: 0x8d96a3,
  cuerda: 0xf4f6f8, laton: 0xd9b23c, cobre: 0xc8683a, imanN: 0xd9534f, imanS: 0x2f7fd1,
  negro: 0x2f3238, alerta: 0xe5392e, senal: 0x2f7fd1, baldosa: 0xd9cbb0, teja: 0xc0705a, pared: 0xefe6d4,
};
const cache = new Map();
export function mat(token, textura = null, extra = {}) {
  const clave = token + (textura?.uuid ?? '') + JSON.stringify(extra);
  if (!cache.has(clave)) cache.set(clave, crearMaterialToon(textura ? 0xffffff : COLOR[token], textura, extra));
  return cache.get(clave);
}

export function pieza(nombre, geo, material, { tinta = true, aristas = true, sombra = true } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.name = nombre;
  m.castShadow = sombra;
  m.receiveShadow = true;
  if (!tinta) m.userData.sinContorno = true;
  else if (aristas) agregarAristasNegras(m, { anguloUmbral: 30 });
  return m;
}

// Cuerdas, correa y cable: n cilindros que siguen una curva punto(u), u = 0..1
const EJE_Y = new THREE.Vector3(0, 1, 0);
export function cadena(nombre, n, radio, material, opciones) {
  const grupo = new THREE.Group();
  grupo.name = nombre;
  const geo = new THREE.CylinderGeometry(radio, radio, 1, 8);
  const tramos = Array.from({ length: n }, () => pieza(nombre, geo, material, opciones));
  grupo.add(...tramos);
  const d = new THREE.Vector3();
  function poner(punto) {
    tramos.forEach((s, i) => {
      const a = punto(i / n), b = punto((i + 1) / n);
      d.subVectors(b, a);
      s.position.addVectors(a, b).multiplyScalar(0.5);
      s.scale.set(1, d.length(), 1);
      s.quaternion.setFromUnitVectors(EJE_Y, d.normalize());
    });
  }
  return { grupo, poner };
}

export const flex = (x, k) => { const s = Math.min(1, Math.max(0, (x + 0.9) / 4.5)); return -k * 4 * s * (1 - s); };
export function curvar(malla, k) {   // geometría ya trasladada a coordenadas de guitarra
  const p = malla.geometry.attributes.position;
  const base = (malla.userData.base ??= p.array.slice());
  for (let i = 0; i < p.count; i++) p.setY(i, base[i * 3 + 1] + flex(base[i * 3], k));
  p.needsUpdate = true;
  malla.geometry.computeBoundingSphere();
}
```

Cuerdas: `cadena(…, 24, 0.012, mat('cuerda'), { tinta: false, sombra: false })`. Vibración: sumar en `y` `amp * sin(PI*u) * sin(2*PI*11*t)`.

### 3B.5 Texturas (deterministas, una por material, creadas una sola vez)

| Superficie | Cómo |
|---|---|
| Cuerpo, mástil, diapasón, banco | `crearTexturaMadera({ semilla, colorBase, colorVeta, colorVetaSuave })` de `@libreria/madera.js`; semilla fija por pieza; veta a lo largo de X |
| Metal | `crearTexturaLienzo` (`@libreria/texturasCanvas.js`): base `acero` + 40 rayas horizontales al 12 % de opacidad |
| Baldosas, teja, pared | `crearTexturaLienzo`: juntas 2 px más oscuras, variación por baldosa con `crearAleatorio` |
| Amplificador | rejilla de tela: trama diagonal |

En `ExtrudeGeometry` las UV salen en unidades: ajustar `texture.repeat` (cuerpo ≈ `0.3, 0.42`) para que la veta no se vea estirada ni en mosaico.

### 3B.6 Fichas de la guitarra

| ID | Construcción | Detalle que la hace reconocible |
|---|---|---|
| `tabla` | 2 capas extruidas: fondo (y −0.4..−0.22) y tapa (−0.22..0) con huecos para mástil y 2 pastillas; 3 tacos del mismo material rellenan los huecos. Contorno exterior dibujado con `THREE.Line` `sinContorno` | rectángulo claro, veta visible; es una "tabla" hasta el beat 16 |
| `cuerno` | `Shape` curvo propio, extruido 0.4; escala en X desde su base | punta redondeada y cintura que deja libre el mástil |
| `mastil` | fondo + 2 rieles + `tacoCanal` (\|z\| < 0.05, prof. 0.1); cada uno `BoxGeometry` con 40 segmentos en X, afinado en Z de 0.62 a 0.52, `curvar()` | cabeza: `Shape` propio de 1.0 × 0.55 con borde superior recto |
| `diapason` | caja segmentada 0.07; 18 trastes (cilindro r 0.015, sin tinta) que se acercan hacia el cuerpo; 7 puntos claros | cejuela clara de 0.06 × 0.06 en la cabeza |
| `puente` | placa 0.5 × 0.08 × 1.0, 6 selletas cilíndricas, 4 `crearTornillo({ escala: 0.25 })`, 6 discos oscuros delante y detrás | las 6 cuerdas nacen de sus selletas |
| `clavija_i` | base 0.12 × 0.12, poste r 0.035, rueda `crearEngranaje({ dientes: 14, radioPrimitivo: 0.045, alturaDiente: 0.015, grosor: 0.03 })` acostada (medidas definitivas en §3C.6), sinfín = cilindro r 0.025 + hélice `TubeGeometry`, eje y perilla ovalada | relación visible **14:1**: 14 vueltas de sinfín = 1 del engrane |
| `placaMastil` | placa 0.7 × 0.05 × 0.55 con 4 agujeros (discos) + 4 `crearTornillo({ escala: 0.4 })` | tornillos largos, rosca visible al entrar |
| `varilla`, `tuercaAlma` | cilindro r 0.035 con 40 segmentos a lo largo; tuerca = cilindro de 6 lados r 0.07 con hueco hexagonal simulado | la tuerca gira y se le ve una marca roja para leer el cuarto de vuelta |
| `tapita` | `Shape` de campana extruido 0.03 + 2 tornillos | negra sobre madera clara |
| `pastillaA/B` | base negra 0.2 × 0.1 × 0.75, 6 cilindros imán r 0.035, bobina = hélice `TubeGeometry` cobre (crece con `geometry.setDrawRange`) | B lleva los imanes del color contrario |
| `cuerdas` | `cadena`, r 0.012; las 3 graves r 0.016 | brillantes, sin tinta |
| `clavos` | cilindro r 0.025 + cabeza r 0.055 | cabeza ancha para ver cómo se inclinan |
| `boton1/2` | dos cilindros en forma de hongo | latón |
| `llaveAllen` | 2 cilindros de 6 lados en L | negra, extremo entra en la tuerca |

### 3B.7 Fichas del entorno (menos detalle y saturación que la guitarra)

| Elemento | Construcción |
|---|---|
| Suelo | `crearCesped()` de `@libreria/cesped.js` + patio de baldosas a y 0.01 |
| Banco y mesa de piezas | tablero con textura, 4 patas 0.25 × 0.25, travesaños |
| Amplificador | caja `negro`, rejilla, cono (cilindro + toro) que late escalando, 4 perillas, conector |
| `cable`, `correa` | `cadena` (cable 32 tramos r 0.03; correa 20 tramos aplanados) |
| Postes, foco | cilindros; foco = esfera + casquillo, encendido con `MeshBasicMaterial` amarillo |
| Nube y lluvia | 5 esferas fusionadas; lluvia con `crearLluviaAgua` de `@libreria/fx.js` |
| Cobertizo | caja + 2 planos de teja inclinados + tablero con 4 siluetas de herramienta |
| Maceta, mariposa | tronco de cono + 3 hojas; 2 triángulos que aletean con `sin(t)` |

### 3B.8 Guías (mismo diseño en todo el video)

| Guía | Forma |
|---|---|
| Fuerza o problema | `crearFlecha3D({ colorHex: 0xe5392e, grosor: 0.05, longitudPunta: 0.2 })` |
| Corrección o señal | la misma flecha en `#2F7FD1` |
| Corriente | `crearFlujoCurva` (puntos r 0.04) sobre la curva del cable |
| Onda y campo | tubos finos r 0.01, `sinContorno` |
| Cota | línea con dos topes, `alerta` |
| Etiqueta | `ctx.hud.etiqueta3D`, una a la vez |

### 3B.9 Lámina de piezas (aprobar antes de animar)

Crear `proyectos/_pruebas/guitarra_piezas/` (index, proyecto.js, proyecto.json, un beat) que importe `piezas.js` y muestre todas las piezas en rejilla, con la misma luz y contornos del video; repetir con encuadres si no caben. Revisar con `npm run ver:beats -- --proyecto=_pruebas/guitarra_piezas --beats=1..1`:

- [ ] Todas parecen del mismo juego de maqueta.
- [ ] Cada una se reconoce sin etiqueta.
- [ ] Sin manchas negras por exceso de tinta ni bordes flotantes.
- [ ] Ningún color fuera de la paleta; rojo y azul solo en guías e imanes.
- [ ] Sin texturas estiradas.

Una pieza rechazada se corrige aquí, nunca dentro de un beat.

---

## 3C. Especificación cerrada: archivos, medidas, poses, pistas y cámara

> **Manda sobre §3, §3B y §5 si hay contradicción.** Objetivo: el ejecutor **no decide** forma, medida, posición, movimiento ni encuadre. Si falta un dato, usa §3C.15 y anótalo en `utileria/DECISIONES.md`; no improvises. Todas las medidas están en unidades `u` y en el sistema de `guitarra` (+X hacia la cabeza, `y = 0` cara superior del cuerpo, +Z hacia la cámara).

### 3C.1 Ajustes que resuelven contradicciones

| # | Antes | Ahora (definitivo) |
|---|---|---|
| 1 | §3 daba ancho de mástil `0.52→0.62` | **0.62 en el cuerpo (x −0.9) → 0.52 en la cabeza (x 3.6)**: `ancho(x) = 0.62 − 0.10·s`, `s = lim((x+0.9)/4.5, 0, 1)` |
| 2 | Hex del §3 (`#E8EBF0`, `#8F98A2`) difieren de §3B.3 | Siempre el **token** de §3B.3: cuerdas `cuerda`, clavos `aceroOscuro` |
| 3 | Mesa de piezas x −3..1 (el mástil mide 5.5) | Mesa: x −4..7, z −3.6..−1.85, cara y 1.6 |
| 4 | Poste de luz en x −3.8, z −2.5 (chocaba con la mesa) | Poste de luz en **x −4.6**, z −2.5; el foco queda en `(-2.5, 4.0, -2.5)` |
| 5 | Clavijas z −0.28, engrane r 0.09 (se solapaban a 0.14 de paso) | Poste en **z −0.17**; engrane `radioPrimitivo 0.045`, `alturaDiente 0.015`, `grosor 0.03`; sinfín r 0.015; perilla en z −0.46 |
| 6 | Cabeza maciza (la tapita no tenía dónde abrir) | Cabeza en **2 capas** con bolsillo en la capa superior (§3C.6) |
| 7 | "Un solo `Group` guitarra con todo dentro" | `guitarra` contiene **solo** `tabla` (cuerpo), `cuerno`, `boton1` y los `ancla_*`. **Todas las demás piezas cuelgan del grupo `mundo`** y se colocan con poses (§3C.4); así pueden estar en la mesa mientras `guitarra` gira |
| 8 | Contador de kilos 0→50 | 0→46.5 (dato de §7); el titular redondea |
| 9 | `cuerno` aparece 2 veces en el beat 16 | Ancla de cámara pasa a `ese` |
| 10 | Los 6 discos del puente "delante y detrás" | Los discos traseros son **bolas de cuerda** (parte de `cuerdas`), no del puente |

### 3C.2 Árbol de archivos definitivo (este es el orden de creación)

```
proyectos/guitarra_electrica_por_dentro/
├── index.html · proyecto.js · proyecto.json · guion.json · beats/beat_01..20.js   (como §1)
└── utileria/
    ├── NOTAS_API.md          resultados de §3C.13 (solo hechos)
    ├── DECISIONES.md         todo valor tomado de §3C.15
    ├── constantes.js         §3C.3                                  ≤ 120 líneas
    ├── estilo.js             §3B.4 con COLOR completo                ≤ 150
    ├── texturas.js           export const TEX = { cuerpo, mastil, diapason, banco, metal, baldosa, teja, pared, tela }   ≤ 120
    ├── piezas/cuerpo.js      crearTabla, crearTacos, crearCuerno      ≤ 200
    ├── piezas/mastil.js      crearMastil, crearDiapason, crearVarilla, crearTuercaAlma, crearTapita   ≤ 300
    ├── piezas/herrajes.js    crearPuente, crearClavija(i), crearClavosPuente, crearClavosCabeza(i), crearClavosMastil, crearPlacaMastil, crearBoton1, crearBoton2, crearLlaveAllen   ≤ 350
    ├── piezas/electronica.js crearPastilla(id)                        ≤ 120
    ├── piezas/lineas.js      crearCuerdas, crearCorrea, crearCable    ≤ 200
    ├── piezas.js             reexporta y expone crearTodasLasPiezas() → { id: Group }   ≤ 60
    ├── entorno.js            crearEntorno() → { suelo, banco, mesa, posteCorrea, posteLuz, foco, amp, nube, lluvia, cobertizo, vida }   ≤ 350
    ├── guias.js              crearGuias() → { 'guia_bNN_nombre': Object3D }   ≤ 250
    ├── poses.js              POSES, MESA, ANCLAS_LOCALES, viaje(), matrizPose(), colocar()   ≤ 250
    ├── pistas.js             pista(), inicioDe() (§1.2 ampliado en §3C.4)   ≤ 80
    ├── pistasDatos.js        PISTAS = cuaderno de §3C.11 como arreglos   ≤ 250
    ├── camara.js             ENCUADRES + camaraMundo() (§3C.12)       ≤ 120
    └── mundo.js              montarMundo(ctx), pintarMundo(ctx, n, t, sincro)   ≤ 250
```

Cada función `crearX()` devuelve un `Group` con `name = id` y `userData = { id, tipo }` donde `tipo` ∈ `rigido | curvable | alRaz | fino | guia`.
Prefijos obligatorios: `ancla_*` (puntos de referencia), `pivote_*` (ejes de giro), `guia_bNN_*` (guías).

### 3C.3 `utileria/constantes.js` (copiar tal cual)

```js
export const SEG = { MACRO: 32, STD: 16, FINO: 8 };
export const GROSOR_MIN = 0.03;      // nada importante más fino (dientes, trastes y cuerdas exentos: sinContorno)
export const HOLGURA = 0.004;        // juego entre pieza y nicho
export const EPS_Z = 0.001;          // desfase para caras al ras (evita z-fighting)
export const Y_MESA = 1.6, Y_BANCO = 1.6;
export const G_BASE = [0, 2.0, 0];
export const K_MAX = 0.16;
export const lim = (v, a, b) => Math.min(b, Math.max(a, v));
export const ancho = (x) => 0.62 - 0.10 * lim((x + 0.9) / 4.5, 0, 1);
export const zPuente = (i) => (i - 2.5) * 0.11;
export const zCejuela = (i) => (i - 2.5) * 0.08;
export const X_POSTE = (i) => 3.75 + 0.14 * i;
export const Z_POSTE = -0.17;
export const X_PUENTE = -2.2, X_CEJUELA = 3.6, X_CLAVO_PUENTE = -3.0;
export const xTraste = (n) => X_CEJUELA - 5.8 * (1 - Math.pow(2, -n / 12)); // n = 1..18
```

### 3C.4 Marcos, poses y viajes (el movimiento de todas las piezas sale de aquí)

**Marcos.** Una pose vive en uno de tres marcos: `mundo`, `guitarra` (sigue a `G.pos/G.rot`) o `mastil` (sigue al mástil: su pose, `MC` y a `guitarra`). Todo lo que está sobre el cuello (diapasón, varilla, tuerca, tapita, clavijas, clavos de cabeza, tacoCanal) usa `mastil`; así el cabeceo del beat 7 arrastra la cabeza completa y las cuerdas se estiran solas.

**Pose** = `{ marco, T:[x,y,z], R:[rx,ry,rz] (grados), pivote?:[x,y,z] }`. Matriz: `T · traslada(pivote) · R · traslada(−pivote)`, multiplicada por la matriz del marco.
**Progreso de pieza** `P_<id>` es un número real: la parte entera elige el tramo entre `POSES[id][i]` y `POSES[id][i+1]`; la fracción es `k`.

```js
// poses.js — viaje en arco: subir → desplazar → bajar (ley 6). A y B son poses ya en MUNDO.
export function viaje(A, B, k, H) {
  const yTop = Math.max(A.pos.y, B.pos.y) + H;
  const dxz = Math.hypot(B.pos.x - A.pos.x, B.pos.z - A.pos.z);
  const e = easing.easeInOutCubic, q = new THREE.Quaternion(), p = new THREE.Vector3();
  if (dxz < 0.01 || H <= 0) {                      // tramo recto (vertical o lateral)
    p.lerpVectors(A.pos, B.pos, e(k)); q.slerpQuaternions(A.quat, B.quat, e(k));
  } else if (k < 0.3) {                            // sube
    const s = e(k / 0.3); p.set(A.pos.x, A.pos.y + (yTop - A.pos.y) * s, A.pos.z); q.copy(A.quat);
  } else if (k < 0.7) {                            // se desplaza arriba
    const s = e((k - 0.3) / 0.4);
    p.set(A.pos.x + (B.pos.x - A.pos.x) * s, yTop, A.pos.z + (B.pos.z - A.pos.z) * s); q.slerpQuaternions(A.quat, B.quat, s);
  } else {                                         // baja
    const s = e((k - 0.7) / 0.3); p.set(B.pos.x, yTop + (B.pos.y - yTop) * s, B.pos.z); q.copy(B.quat);
  }
  return { pos: p, quat: q };
}
```

`colocar(pieza, id, P)`: `i = floor(P)`, `k = P − i`; calcula `A = poseMundo(POSES[id][i])`, `B = poseMundo(POSES[id][i+1])`; si `k = 0` usa `A`; si no, `viaje(A, B, k, ARCO[id] ?? 1.2)`; asigna `pieza.position/quaternion` (el grupo `mundo` tiene identidad). Esto se hace **después** de colocar `guitarra` y su `updateMatrixWorld`.

`ARCO` (altura sobre el punto más alto): `mastil 0.6`, `tacoCaja 0.6`, `tacoPastilla1/2 0.9`, `tacoCanal 0.9`, `diapason 0.5`, resto `1.2`. Tramos `sobre → alzado → instalado` del mástil son verticales (`dxz < 0.01`) y no arquean.

**Reglas de coreografía:** (a) nunca viaja una pieza mientras `guitarra` rota o se desplaza; (b) dos viajes de piezas no se solapan en el tiempo, salvo los de la misma fila (con `retardo`); (c) cada acción termina antes del ancla de la siguiente.

**`inicioDe` ampliado** (§1.2): cada cambio admite `retardo` (s, se suma a `t0`) y `ease`:
`[beat, cuando, seg, destino, retardo = 0, ease = 'easeInOutCubic']`; `t0 = clamp(t0 + retardo, 0, dur − seg − 0.05)`. Si una ancla no aparece en `ANCLAS`, usa la **posición proporcional de la palabra en el texto del beat** (índice de palabra / nº de palabras × `dur`) y escribe el aviso en `DECISIONES.md`.

**Poses por pieza** (índice → marco, T, R). `mesa` = `T = (xc − cx, 1.601 − yMin, zc − cz)` con los datos de §3C.8.

| id | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| `mastil` | mesa | `sobre`: guitarra T[0,0.22,0] | `alzado`: guitarra T[0,1.3,0] | `instalado`: guitarra 0 |
| `tacoCaja`, `tacoPastilla1/2` | instalado (guitarra 0) | mesa | | |
| `tacoCanal` | instalado (mastil 0) | mesa | | |
| `clavosMastil` (×2) | mesa | `clavado`: guitarra 0 | `banco`: mundo T[−2.925,1.801,−1.5] | |
| `clavosPuente` (×6) | clavado (guitarra 0) | mesa | | |
| `clavosCabeza_i` | clavado (mastil 0) | mesa | | |
| `puente` | mesa | instalado (guitarra 0) | | |
| `clavija_i` | mesa | instalada (mastil 0) | | |
| `tapaClavija0` | sobre engranes (mastil 0) | `alLado`: mundo T[0.52,1.551,0.95] | | |
| `placaMastil` | mesa | instalada (guitarra 0, en el dorso) | | |
| `diapason` | mesa | instalado (mastil 0) | `flotando`: mastil T[0,0,1.4] | |
| `varilla`, `tuercaAlma` | mesa | instalada (mastil 0) | | |
| `tapita` | mesa | instalada (mastil 0) | `alLado`: mundo T[0.16,1.601,1.0] | |
| `llaveAllen` | mesa: mundo T[4.35,1.62,−2.1] R[0,0,90] | `enTuerca`: mastil T[3.84,−0.03,0] | | |
| `pastillaA` | mesa | instalada (guitarra 0) | | |
| `pastillaB` | mesa | `sobreCavidad`: guitarra T[0,0.9,0] | instalada (guitarra 0) | |
| `boton2` | mesa | instalado (guitarra 0, punta del cuerno) | | |

Nota: los 2 `clavosMastil` y las 6 `clavosPuente` viajan como un grupo (una sola pieza con 2 y 6 hijos).

### 3C.5 Contrato de las funciones constructoras

```js
// Plantilla. Toda crearX() sigue exactamente este molde.
export function crearPuente() {
  const g = new THREE.Group(); g.name = 'puente'; g.userData = { id: 'puente', tipo: 'rigido' };
  const placa = pieza('puente_placa', new THREE.BoxGeometry(0.5, 0.08, 1.0), mat('acero', TEX.metal));
  placa.position.set(-2.2, 0.04, 0);
  g.add(placa /* , selletas, tornillos… */);
  return g;                                  // origen = origen de guitarra; geometría en coords de guitarra
}
```

Por pieza: nombre de mallas `<id>_<parte>`; `userData.tipo` según §3B.2 (tinta); cero `Math.random` (usa `crearAleatorio(semilla)`); materiales **solo** `mat()`; nunca `.clone()` de geometría para variar tamaño (usa `scale`).

### 3C.6 Fichas dimensionadas de modelos

Leyenda: `C` = centro local de la malla; `seg` = segmentos radiales; mástil y diapasón usan `curvar()`.

| Pieza.parte | Primitiva y medidas | Centro / posición | Material y textura | Tinta |
|---|---|---|---|---|
| `tabla.fondo` | Box 3.2×0.18×2.4 | C (−1.6, −0.31, 0) | `maderaCuerpo` + `TEX.cuerpo` | contorno, sin aristas |
| `tabla.tapa` | `ExtrudeGeometry` de `Shape(x,z)`: contorno con muesca (−3.2,−1.2)→(0,−1.2)→(0,−0.31)→(−0.9,−0.31)→(−0.9,0.31)→(0,0.31)→(0,1.2)→(−3.2,1.2); 2 huecos (`Path`): A x −1.45..−1.25 / z ±0.375, B x −1.20..−1.00 / z ±0.375; profundidad 0.22; `rotateX(+π/2)` (extruye hacia −y: ocupa y −0.22..0) | — | `maderaCuerpo` + `TEX.cuerpo` | contorno, sin aristas |
| `tacoCaja` | Box 0.9×0.22×0.62 | C (−0.45, −0.11, 0) | igual que tapa | contorno, sin aristas |
| `tacoPastilla1` / `2` | Box 0.2×0.22×0.75 | C (−1.35, −0.11, 0) / (−1.10, −0.11, 0) | igual que tapa | contorno, sin aristas |
| `cuerno` | `Shape(x,z)`: (−0.6,−0.5)→(−0.6,−1.2)→(0.2,−1.2)→curva cuadrática ctl (0.75,−1.15) a (0.9,−0.85)→curva ctl (0.95,−0.65) a (0.75,−0.55)→cierra; geometría trasladada +0.6 en x; extrusión 0.4; ocupa y −0.398..0.002 (`EPS_Z`); `grupo.position.x = −0.6`, `scale.x = max(CUERNO, 0.001)` | — | `maderaCuerpo` | contorno + aristas 30° |
| `mastil.fondo` | Box 4.5×0.10×0.62, 40 seg en x; z × `ancho(x)/0.62` | C (1.35, −0.17, 0) | `maderaMastil` + `TEX.mastil` | contorno, sin aristas |
| `mastil.rielL/R` | 2 Box 4.5×0.12×0.26, 40 seg en x; borde interior fijo en \|z\|=0.05; borde exterior × `ancho(x)/0.62` | C (1.35, −0.06, ±0.18) | igual | contorno, sin aristas |
| `mastil.tacoCanal` | Box 4.5×0.12×0.10, 40 seg | C (1.35, −0.06, 0) | igual | contorno, sin aristas |
| `mastil.cabezaFondo` | `Shape(x,z)` (3.6,−0.26)→(4.45,−0.275)→(4.6,−0.2)→(4.6,0.2)→(4.45,0.275)→(3.6,0.26); extruye 0.10; `rotateX(+π/2)`; luego `translateY(−0.12)` | ocupa y −0.22..−0.12 | `maderaMastil` | contorno + aristas 30° |
| `mastil.cabezaTapa` | mismo Shape + hueco rectangular x 3.69..3.99, z ±0.11; extruye 0.12; `rotateX(+π/2)` | ocupa y −0.12..0 | `maderaMastil` | contorno + aristas 30° |
| `diapason.cuerpo` | Box 4.5×0.07×`ancho(x)`, 40 seg en x | C (1.35, 0.035, 0) | `diapason` + `TEX.diapason` | contorno, sin aristas |
| `diapason.traste_n` (n=1..18) | Cylinder r 0.015, largo `ancho(xTraste(n)) − 0.04`, eje z, seg 8 | C (`xTraste(n)`, 0.07 + `flex`, 0) | `cuerda` | `sinContorno` |
| `diapason.punto_n` (n=3,5,7,9,12,15,17) | Cylinder r 0.03, h 0.004, seg 16 | C (`(xTraste(n−1)+xTraste(n))/2`, 0.072 + `flex`, 0) | `cuerda` | `sinContorno` |
| `diapason.cejuela` | Box 0.06×0.05×0.52 | C (3.60, 0.095, 0) | `cuerda` | contorno |
| `varilla` | Cylinder r 0.035, largo 4.54, eje x, 40 seg a lo largo | C (1.57, −0.07, 0); x −0.70..3.84 | `aceroOscuro` + `TEX.metal` | contorno + `curvar()` |
| `tuercaAlma` | Cylinder r 0.07, h 0.12, **6 lados**, eje y; hueco = Cylinder r 0.03, h 0.125, 6 lados, `negro`; marca = Box 0.02×0.13×0.05 `alerta` en el vértice +x | C (3.84, −0.08, 0) | `laton` | contorno + aristas 30° |
| `tapita` | `Shape(x,−z)`: (3.70,−0.10)→(3.90,−0.10)→(3.99,−0.04)→(3.99,0.04)→(3.90,0.10)→(3.70,0.10); extruye 0.03; `rotateX(−π/2)` (hacia arriba); 2 `crearTornillo({escala:0.15})` en (3.75, 0.03, ±0.06) | ocupa y 0..0.03 | `negro` | contorno + aristas |
| `puente.placa` | Box 0.5×0.08×1.0 | C (−2.2, 0.04, 0) | `acero` + `TEX.metal` | contorno + aristas |
| `puente.selleta_i` | Cylinder r 0.04, h 0.12, seg 16 | C (−2.2, 0.14, `zPuente(i)`) | `acero` | contorno + aristas |
| `puente.tornillo_j` | `crearTornillo({escala:0.25})` | (−2.37 / −2.03, 0.08, ±0.4) | `aceroOscuro` | contorno |
| `clavija_i.poste` | Cylinder r 0.035, h 0.42, seg 32 | C (`X_POSTE(i)`, −0.01, `Z_POSTE`) | `acero` | contorno + aristas |
| `clavija_i.engrane` | `crearEngranaje({dientes:14, radioPrimitivo:0.045, alturaDiente:0.015, grosor:0.03})`, eje y | C (`X_POSTE(i)`, 0.03, `Z_POSTE`) | `laton` | contorno |
| `clavija_i.sinfin` | Cylinder r 0.015, largo 0.16, eje z + hélice `TubeGeometry` (6 vueltas, radio 0.018, tubo 0.006) | C (`X_POSTE(i)+0.06`, 0.03, `Z_POSTE`) | `aceroOscuro` | cilindro con contorno; hélice `sinContorno` |
| `clavija_i.eje` | Cylinder r 0.015, largo 0.20, eje z, seg 16 | C (`X_POSTE(i)+0.06`, 0.03, −0.35) | `aceroOscuro` | contorno |
| `clavija_i.perilla` | Sphere r 1, `scale (0.05, 0.04, 0.03)`, seg 32 | C (`X_POSTE(i)+0.06`, 0.03, −0.46) | `laton` | contorno |
| `clavija_0.tapa` | Box 0.18×0.03×0.22 | C (`X_POSTE(0)+0.03`, 0.065, `Z_POSTE`−0.03) | `negro` | contorno + aristas |
| `placaMastil.placa` | Box 0.7×0.05×0.55 | C (−0.45, −0.425, 0) | `acero` | contorno + aristas |
| `placaMastil.tornillo_j` | `crearTornillo({escala:0.4})`, eje y, cabeza hacia −y; **cabeza a y −0.53 (fuera) → −0.45 (a ras)** | (−0.67 / −0.23, ·, ±0.18) | `aceroOscuro` | contorno |
| `pastilla.base` | Box 0.19×0.04×0.75 | C (`xp`, −0.20, 0), `xp` = −1.35 (A) / −1.10 (B) | `negro` | contorno + aristas |
| `pastilla.iman_i` | Cylinder r 0.035, h 0.22, **32 seg** | C (`xp`, −0.07, `zPuente(i)`) | A: `imanN`; B: `imanS` | contorno |
| `pastilla.bobina` | `TubeGeometry` sobre hélice en eje z: elipse rx 0.095 / ry 0.07 centrada en y −0.08; z −0.33..0.33; 18 vueltas; tubo r 0.012; 252 segmentos tubulares × 6 radiales. Crece con `setDrawRange(0, floor(frac · index.count / 6) · 6)` | C (`xp`, −0.08, 0) | `cobre` | `sinContorno` |
| `clavosPuente_i` | shaft Cylinder r 0.025 (y −0.20..0.30) + cabeza Cylinder r 0.055, h 0.04 (y 0.30..0.34), seg 16; ancla de cuerda y 0.24; pivote de torcedura en (x, 0, z) | (−3.0, ·, `zPuente(i)`) | `aceroOscuro` | contorno |
| `clavosCabeza_i` | shaft r 0.025 (y −0.14..0.20) + cabeza r 0.055, h 0.04 (y 0.20..0.24); ancla y 0.12 | (`X_POSTE(i)`, ·, `Z_POSTE`) en marco mastil | `aceroOscuro` | contorno |
| `clavosMastil_j` | misma geometría que `clavosPuente` | (−0.55, ·, ±0.20) | `aceroOscuro` | contorno |
| `boton1` | Cylinder r 0.05, h 0.08 (eje x) + disco r 0.09, h 0.03 | C (−3.24, −0.2, 0) / disco C (−3.295, −0.2, 0) | `laton` | contorno + aristas |
| `boton2` | Cylinder r 0.05, h 0.08 + disco r 0.09, h 0.03 (eje y) | C (0.85, 0.04, −0.85) / disco (0.85, 0.095, −0.85) | `laton` | contorno + aristas |
| `llaveAllen` | **Excepción:** origen en la punta. 2 Cylinder r 0.02 de 6 lados: vertical de y 0 a 0.45 y horizontal de z 0 a 0.5 en y 0.45 | punta en (0,0,0) | `negro` | contorno |
| `cuerdas` | `cadena(·, 24, r, mat('cuerda'), {tinta:false, sombra:false})`; r 0.016 para i = 0..2, r 0.012 para i = 3..5; bola = Cylinder r 0.05, h 0.012 `negro` en el extremo inicial | §3C.7 | `cuerda` | `sinContorno` (bola con contorno) |

Contornos: `fondo/tapa/tacos/rieles` jamás llevan aristas (§3B.2). Todo `Shape` extruido se hace con `bevelEnabled:false`, `curveSegments: 12`.

### 3C.7 Cuerdas, correa y cable (fórmulas cerradas)

**Anclas de cada cuerda `i`** (puntos en mundo, recalculados cada cuadro desde las piezas):
`A` = ancla de inicio: `clavosPuente_i` (y 0.24) mientras `ANC = 0`; se mezcla con `selleta` y con la bola trasera `(−2.2, −0.45, zPuente(i))` según `ANC_i = lim((ANC·1.5 − i·0.09)/0.55, 0, 1)` (entran una por una).
`S` = selleta `(−2.2, 0.20, zPuente(i))`, mezclada igual que `A` (en `ANC_i = 0` coincide con `A`).
`N` = cejuela `(3.60, 0.12, zCejuela(i))` en marco mastil.
`H` = ancla de poste `(X_POSTE(i), 0.12, Z_POSTE)` en marco mastil (sobre el `clavosCabeza_i` o la `clavija_i`, el que esté).
Polilínea `A → S → N → H`.

**Despliegue** `D`: `d_i = lim((D − i·0.09)/0.55, 0, 1)`. Punto `u` de la cuerda = `mezclar(helice(u), recta(u), ease(d_i))`; `helice` = espiral de 3 vueltas, radio 0.13, centro en la mesa `(1.15 + 0.33·i, 1.64, −2.0)`; `recta` = polilínea con panza `−0.35·(1 − TEN)·sin(π·u)` en y.
**Vibración:** `y += 0.05 · VIB · sin(π·u) · sin(2π·11·tGlobal)` (solo cuerdas 0 y 3 cuando `VIB`; en beats 12, 17 y 20 las seis).
**Cuerda 0 en el poste:** al estar `clavija_0` instalada, `H` pasa al poste y se añaden `giroPoste/360` vueltas de espiral (r 0.04) sobre él; `AFL0` hunde la panza de la cuerda 0 (`TEN_0 = TEN − 0.5·AFL0`).

**Correa** (`cadena('correa', 20, …)` plana: `scale.x = 3`): polilínea `[extremo1, gancho, extremo2]`. `extremo1` = `boton1` (`mezclar` a `boton2` con `MUD`), `extremo2` = `ancla_cabezaCorrea (4.3, 0, 0)` de guitarra, `gancho` = `(0.2, 5.2, −3.2)` (colgada: `P_correa = 0`: ambos extremos cuelgan 1.5 por debajo del gancho). Cada tramo lleva panza `−0.12·sin(π·s)`. `P_correa`: 0 colgada · 1 enganchada · 2 suelta sobre la guitarra (el punto del gancho baja al punto medio − (0, 0.5, 0)).
**Cable** (`cadena('cable', 32, 0.03, …)`): `CatmullRomCurve3([P_amp, W1, W2, P_libre])`. `P_amp = (1.53, 0.45, 2.8)` fijo. `P_libre` = enrollado `(1.7, 0.08, 3.4)` (3 vueltas, r 0.35) → `ancla_jack` de guitarra `(−2.6, −0.2, 1.2)` con `P_cable` (viaje con `H = 1.0`). `W1 = lerp(P_amp, P_libre, 0.33) + (0, −0.2, 0)`; `W2 = lerp(P_libre, P_amp, 0.33) + (0, 0.3, 0)`. Restricciones: `y ≥ 0.06`; si `z` ∈ (1.75, 2.05) entonces `y ≥ 1.75` (pasa por encima del borde del banco).

### 3C.8 Entorno y mesa (medidas definitivas)

| Elemento | Construcción | Posición / medidas | Material |
|---|---|---|---|
| Suelo | `crearCesped()` 40×40 en y 0 + patio Box 14×0.02×12 | patio C (0.8, 0.01, −0.5); baldosa 0.8 u | `baldosa` + `TEX.baldosa` |
| Banco | tablero Box 9.2×0.18×3.6; 4 patas 0.25×1.42×0.25; 2 travesaños 8.7×0.12×0.10 | tablero C (0.6, 1.51, 0); patas (−3.7 / 4.9, 0.71, ±1.5); travesaños (0.6, 0.9, ±1.5) | `banco`/`banco2` + `TEX.banco` |
| Mesa de piezas | tablero Box 11×0.14×1.75; 6 patas 0.22×1.46×0.22 | tablero C (1.5, 1.53, −2.725); patas (−3.8 / 1.5 / 6.8, 0.73, −3.45 y −2.0) | `banco`/`banco2` |
| Poste de correa | Cylinder r 0.09, h 5.6; gancho Cylinder r 0.05, largo 0.5 (eje z) + esfera r 0.08 | poste (0.2, 2.8, −3.7); gancho C (0.2, 5.2, −3.45), esfera (0.2, 5.2, −3.2) | `acero` |
| Poste de luz + foco | poste Cylinder r 0.07, h 4.8; brazo Box 1.3×0.07×0.07; casquillo Cylinder r 0.09, h 0.15 con unión r 0.04; foco Sphere r 0.22 | poste (−4.6, 2.4, −2.5); brazo C (−3.55, 4.75, −2.5); foco (−2.5, 4.0, −2.5) | `acero`; foco `MeshBasicMaterial` amarillo `#FFE27A` encendido, `#B9B4A0` apagado |
| Amplificador | caja Box 1.4×1.3×0.8; rejilla Box 1.1×0.8×0.02 (`TEX.tela`); cono Cylinder r 0.3, h 0.08 + Torus R 0.3, r 0.03; 4 perillas Cylinder r 0.05, h 0.06; conector Cylinder r 0.05, h 0.06 | caja C (0.8, 0.65, 2.8); rejilla (0.8, 0.65, 3.21); cono (0.8, 0.8, 3.23); perillas (0.35 + 0.3·j, 1.12, 3.18); conector (1.53, 0.45, 2.8) | `negro`; perillas `laton` |
| Nube | 5 esferas solapadas, radios 1.6, 2.1, 1.7, 1.4, 1.2 en (−2,0,0), (0,0.3,0), (2,0,0), (−0.9,0.9,0.3), (0.9,0.8,−0.2) | base (−12, 8, −8) → llega a (0, 9.5, −2) con `NUBE` | `cuerda` |
| Lluvia | `crearLluviaAgua` en x −6..6, z −5..4, y 0..9, `sinContorno`; visible solo con `LLUVIA > 0` | — | `senal` claro |
| Cobertizo | caja 5×3×3; 2 planos de teja 5.4×0.1×2.0 a ±28°; tablero Box 2.5×1.5×0.06 con 4 siluetas planas | caja C (9, 1.5, −8); tablero (9, 1.6, −6.47) | `pared`, `teja` |
| Maceta + mariposa | tronco de cono r 0.25→0.18, h 0.3 + 3 hojas planas; mariposa = 2 triángulos que aletean con `sin(2π·3·t)` en elipse rx 0.8 / rz 0.4 | maceta (−5.5, 0.15, 2.2); centro de la mariposa (−3, 2.6, 3) | `teja`, verde del césped |

**Disposición en la mesa** (`xc, zc` = centro de la huella en mundo; `cx, cz` = centro local de la pieza; `yMin` = punto más bajo local). `T = (xc − cx, 1.601 − yMin, zc − cz)`.

| Pieza | cx, cz | yMin | Huella x×z | Mesa xc, zc |
|---|---|---|---|---|
| `mastil` | 1.85, 0 | −0.22 | 5.5×0.62 | −1.25, −2.95 |
| `diapason` | 1.35, 0 | 0 | 4.5×0.62 | −1.75, −2.25 |
| `varilla` | 1.57, 0 | −0.105 | 4.54×0.07 | −1.6, −3.5 |
| `tacoCanal` | 1.35, 0 | −0.12 | 4.5×0.10 | 3.1, −3.52 |
| `puente` | −2.2, 0 | 0 | 0.5×1.0 | 2.4, −2.95 |
| `placaMastil` | −0.45, 0 | −0.53 | 0.7×0.55 | 3.3, −2.95 |
| `pastillaA` / `B` | −1.35 / −1.10, 0 | −0.22 | 0.2×0.75 | 4.0, −2.95 / 4.3, −2.95 |
| `clavija_i` (i=0..5) | `X_POSTE(i)`, −0.275 | −0.22 | 0.14×0.35 | 4.7 + 0.16·i, −2.95 |
| `tacoCaja` | −0.45, 0 | −0.22 | 0.9×0.62 | 6.4, −2.95 |
| `tacoPastilla1` / `2` | −1.35 / −1.10, 0 | −0.22 | 0.2×0.75 | 5.9, −2.35 / 6.25, −2.35 |
| `cuerdas` (6 espirales) | — | — | r 0.13 | 1.15 + 0.33·i, −2.0 |
| `clavosMastil` (×2) | −0.55, 0 | −0.2 | 0.1×0.4 | 0.8, −2.4 |
| `tuercaAlma` | 3.84, 0 | −0.14 | 0.14×0.14 | 3.4, −2.1 |
| `tapita` | 3.845, 0 | 0 | 0.29×0.2 | 3.75, −2.1 |
| `llaveAllen` | pose directa (§3C.4) | — | 0.5×0.45 | 4.35, −2.1 |
| `boton2` | 0.85, −0.85 | 0 | 0.18×0.18 | 4.75, −2.1 |
| `clavosCabeza_i` | `X_POSTE(i)`, −0.17 | −0.14 | 0.11×0.11 | 4.95 + 0.1·i, −2.1 |
| `clavosPuente` (×6) | −3.0, 0 | −0.2 | 0.11×0.55 | 6.7, −2.2 |
| `cable` (enrollado) | — | — | r 0.35 | junto al amp, §3C.7 |
| `correa` | — | — | — | colgada del gancho |

### 3C.9 Luz, sombra, fondo y tinta por plano

| Parámetro | Valor |
|---|---|
| Luz hemisférica | cielo `#FFFFFF`, suelo `#D9CBB0`, intensidad 0.55 × (1 − 0.35·`LUZ`) |
| Luz direccional | color `#FFF4E0`, intensidad 1.0 × (1 − 0.5·`LUZ`), posición (−6, 12, 7), objetivo (0.5, 1.8, −0.5) |
| Sombra | mapa 2048; ortográfica ±12; near 1, far 40; `bias −0.0004`; `normalBias 0.02`; dureza máxima |
| Fondo | `#CDE8F6` → `#9FB0BE` con `LUZ` |
| Foco | `PointLight` `#FFE27A`, intensidad 1.2 × `FOCO`, alcance 8 |
| Otras luces | ninguna |
| Brillo medio objetivo | 0.55–0.72; contraste ≤ 0.25 (§2) |
| Contorno por plano (si el motor lo permite por cuadro; si no, fijo en 1.45) | general ×1.00 · medio ×0.80 · detalle ×0.60 · macro ×0.45 (aplicar al `grosorContorno` base 1.45) |
| Desenfoque | `autoFoco: true`, `zonaNitida: 3`, `radioMaxPx: 4` (como §1) |

### 3C.10 Guías (ids fijos, todas `visible=false` salvo en su beat)

| Beat | Guías (`guia_bNN_*`) |
|---|---|
| 02 | `flechaTiroPuente`, `flechaTiroCabeza` (rojas, opuestas), `contadorKg` |
| 03 | `etiquetaPuente` |
| 04 | `flechaGiro` (circular roja) |
| 05 | `etiquetaSinfin`, `etiquetaEngrane` |
| 06 | `contadorVueltas`, `etiquetaClavijas`, `flechaJalon` |
| 07 | `flechaJalon`, `polvoEncaje` |
| 08 | `etiquetaPlacaMastil` |
| 09 | `cotaCuerdaTraste` (roja) |
| 10 | `flechaEmpuje1..3` (azules), `etiquetaAlma` |
| 11 | `ondasApagadas`, `contadorBobina` |
| 12 | `lineasCampo`, `puntosCorriente`, `etiquetaPastilla` |
| 13 | `ondasRuido` (rojas), `puntosRuido` |
| 14 | `trazosEspejo`, `trazosSuma`, `marcoDoble`, `etiquetaPastillaDoble` |
| 15 | `flechaPeso` |
| 16 | `etiquetaCuerno` |
| 17 | `gotas` (lluvia), `cotaAccion` (roja) |
| 18 | `etiquetaTuerca` |
| 19 | `arco90`, `etiquetaDia` ("+1 DÍA") |
| 20 | `brilloMastil` |

Paleta de guías: §3B.8. Cada guía nace y muere dentro de su beat con fundido de escala 0→1 de 0.25 s.

### 3C.11 Cuaderno de pistas (se transcribe a `pistasDatos.js`)

Formato `[beat, cuando, seg, destino, retardo?, ease?]`. `cuando` = palabra o fracción 0..1 del beat. Valores iniciales en t = 0: todo `0` salvo `G.pos = [0,2,0]`, `G.rot = [0,0,0]` (orden de Euler `ZXY`), `P_mastil = 0.2`.

Pistas: `G.pos`, `G.rot` (grados) · `K` curvatura · `MC` cabeceo del mástil (° en Z, pivote (−0.9, 0, 0)) · `P_<id>` progreso de pose · `D` despliegue · `TEN` tensión · `ANC` entrada trasera · `AFL0` · `KG` · `CT` torcedura de clavos (° hacia el centro: clavos de puente rotan `−CT` en Z, de cabeza `+CT`) · `C0R` giro de clavo 0 · `PER` vueltas de perilla (poste = `PER/14·360°`) · `BA`, `BB` bobinas · `BFLIP` (°, eje X por pivote (−1.10, −0.1, 0)) · `CUERNO` · `MUD` · `FOCO` · `RUIDO` · `ZUM` · `AMP` · `VIB` · `NUBE` · `LLUVIA` · `LUZ` · `HINCH` (escala z del mástil 1 + 0.06·`HINCH`) · `LLR` (° de la llave en y) · `AFINA` · `SOL` · `TORNPU`, `TORNP`, `TORNT` (0..1 de tornillos de puente, placa y tapita; 720° de giro y avance).

```
B01  @0        1.4  P_mastil → 1
     @tabla    1.0  P_clavosMastil → 1
     @tiendes  1.8  D → 1
     @guitarra 0.3  VIB → 1
B02  @jalan    0.3  VIB → 0
     @jalan    1.2  TEN → 1            retardo 0.2
     @niño     1.6  KG → 46.5
     @doblan   1.0  CT → 30
B03  @atornillas 1.0 P_clavosPuente → 1
     @placa    1.4  P_puente → 1
     @pasas    0.9  TORNPU → 1
     @agujero  1.2  G.pos → [0,3.2,0]
     @agujero  1.2  G.rot → [-70,0,0]
     @metiéndola 1.8 ANC → 1
     @puente   1.2  G.pos → [0,2,0]
     @puente   1.2  G.rot → [0,0,0]
B04  @giras    0.8  C0R → 180
     @regresa  0.7  C0R → 0            ease easeOutBack (resorte)
     @regresa  0.7  AFL0 → 0.5
B05  @enrollas 1.0  P_clavosCabeza0 → 1
     @poste    1.3  P_clavija0 → 1
     @tornillo 0.8  P_tapaClavija0 → 1
     @dientes  1.5  PER → 1
B06  @vueltas  3.0  PER → 14
     @apenas   0.8  AFL0 → 0
     @clavijas 0.5  P_tapaClavija0 → 0
     @clavijas 0.9  P_clavosCabeza1..5 → 1   retardo 0.08·i (i=1..5)
     @clavijas 1.1  P_clavija1..5 → 1        retardo 0.7 + 0.10·i
B07  @inclina  1.0  MC → 12
     @arranca  1.0  P_clavosMastil → 2
     @arranca  0.8  MC → 0             retardo 0.3
     @nicho    0.6  P_mastil → 2
     @medida   1.0  P_tacoCaja → 1     retardo 0.2
     @encajas  0.9  P_mastil → 3
B08  @atrás    1.2  G.pos → [0,3.6,0]
     @atrás    1.2  G.rot → [180,0,0]
     @tornillos 1.0 P_placaMastil → 1  retardo 0.3
     @muerden  1.6  TORNP → 1
     0.80      1.0  G.pos → [0,2,0]
     0.80      1.0  G.rot → [0,0,0]
B09  @pegas    1.4  P_diapason → 1
     @arco     1.5  K → 0.16
B10  @cavas    1.0  P_diapason → 2
     @canal    1.0  P_tacoCanal → 1
     @metes    1.2  P_varilla → 1
     @acero    0.9  P_tuercaAlma → 1
     @acero    0.9  P_tapita → 1       retardo 1.0
     @empuja   1.4  K → 0
     @tapas    1.2  P_diapason → 1
B11  @imanes   1.0  P_tacoPastilla1 → 1
     @imanes   1.2  P_pastillaA → 1    retardo 1.0
     @vueltas  1.8  BA → 1
B12  @vibra    0.3  VIB → 1
     @corriente 1.6 P_cable → 1
     @amplificador 0.6 AMP → 1
B13  @cables   0.4  VIB → 0
     @cables   0.8  FOCO → 1
     @cables   0.8  RUIDO → 1
     @zumba    0.4  ZUM → 1
     @otra     1.0  P_tacoPastilla2 → 1
     @otra     1.2  P_pastillaB → 1    retardo 1.0
     @revés    1.0  BB → 1
     @volteado 0.9  BFLIP → 360
     @volteado 0.9  P_pastillaB → 2    retardo 0.9
B14  @resta    1.2  ZUM → 0
     @resta    1.2  AMP → 0.4
     @doble    0.8  FOCO → 0
     @doble    0.8  RUIDO → 0
B15  @colgártela 1.0 G.pos → [0,4.5,0]
     @hombro   1.5  G.pos → [0.2,3.4,-3.0]
     @hombro   1.5  G.rot → [90,0,0]
     @hombro   0.9  P_correa → 1       retardo 1.2
     @inclina  1.2  G.rot → [90,0,-30] ease easeOutBack
B16  @estiras  1.0  CUERNO → 1
     @botón    1.0  P_boton2 → 1
     @botón    0.8  MUD → 1            retardo 1.0
     @ese      1.4  G.rot → [90,0,0]
B17  @suena    0.3  VIB → 1
     @suena    0.5  AMP → 1
     @lluvias  1.6  NUBE → 1
     @lluvias  1.6  LUZ → 1
     @lluvias  0.3  LLUVIA → 1         retardo 1.0
     @hincha   1.0  HINCH → 1
     @dobla    1.4  K → 0.16
B18  0.00      0.9  G.rot → [0,0,0]
     0.00      0.9  G.pos → [0.2,4.0,-1.2]
     0.00      0.9  P_correa → 2
     0.11      0.9  G.pos → [0,2,0]
     @tuerca   0.9  P_tapita → 2
     @llave    1.1  P_llaveAllen → 1
     @enderezar 1.4 LLR → 90
     @enderezar 1.4 K → 0
B19  @amanece  1.0  K → 0.10
     @amanece  1.4  NUBE → 0
     @amanece  1.2  LUZ → 0
     @amanece  0.5  LLUVIA → 0
     @afínala  1.6  AFINA → 1
     @cuarto   1.2  LLR → 180
     @cuarto   1.2  K → 0
     @cuarto   0.8  HINCH → 0          retardo 0.2
     @espera   2.0  SOL → 1
B20  @tapita   1.0  P_tapita → 1
     @tapita   0.8  TORNT → 1          retardo 1.0
     @felicidades 1.0 P_llaveAllen → 0
     @felicidades 0.3 VIB → 1          retardo 0.4
```

`brilloMastil` (beat 20, `@varilla`, 1.5 s) es una guía: Box translúcida 0.3×0.02×0.62 `cuerda` que recorre x −0.9 → 3.6 con `sinContorno`.
**Si los segundos no caben antes del ancla siguiente:** primero se baja `seg` (mínimo 0.8), nunca se solapan viajes de piezas. Los cambios se ajustan solo en este cuaderno, no en los beats.

### 3C.12 `utileria/camara.js` (encuadres literales; no recalcular)

```js
import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { inicioDe } from './pistas.js';

export const ANCLAS_LOCALES = {   // en coords de guitarra
  centro: [0.4, 0, 0], cabeza: [4.1, 0.1, 0], clavo0: [3.9, 0.2, -0.2], clavija0: [3.75, 0.1, -0.3],
  junta: [-0.4, 0, 0], mastil: [1.4, 0.1, 0], puente: [-2.2, 0.1, 0], pastilla: [-1.22, 0.1, 0], cuerno: [0.5, 0, -1.0],
};
export const ANCLAS_MUNDO = { amp: [0.8, 0.8, 2.8], foco: [-2.5, 4, -2.5], patio: [0, 1.8, -0.5] };

// [beat, cuando, seg, ancla, dist, az, el]  (az/el en grados)
export const ENCUADRES = [
  [1,0,1.5,'centro',18,-62,38],[1,'guitarra',1.5,'centro',15,-56,36],
  [2,0,1.2,'centro',13,-66,50],[2,'doblan',1.0,'clavo0',4.5,-48,40],
  [3,0,1.3,'puente',6,-65,45],[3,'agujero',1.2,'puente',9,-72,22],
  [4,0,1.4,'clavo0',3.5,-42,38],
  [5,0,1.0,'clavija0',3.6,-50,48],[5,'tornillo',1.2,'clavija0',3.0,-36,62],
  [6,'apenas',1.2,'clavija0',4.5,-55,50],[6,'clavijas',1.2,'cabeza',7,-62,45],
  [7,0,1.3,'junta',10,-30,18],[7,'nicho',1.2,'junta',6.5,-55,52],
  [8,0,1.5,'junta',9,-60,55],
  [9,0,1.3,'mastil',9,-58,45],[9,'arco',1.2,'mastil',10,-22,15],
  [10,'cavas',1.2,'mastil',8,-48,58],[10,'empuja',1.0,'mastil',9,-26,18],
  [11,0,1.6,'centro',14,-60,40],[11,'imanes',1.2,'pastilla',5,-68,42],
  [12,'campo',1.0,'pastilla',3.6,-45,30],[12,'corriente',1.8,'amp',9,-50,30],
  [13,'cables',1.4,'entreFocoPastilla',14,-35,18],[13,'otra',1.2,'pastilla',5,-60,45],
  [14,'resta',1.2,'pastilla',6.5,-75,25],[14,'doble',1.0,'pastilla',4.5,-55,45],
  [15,0,2.2,'centro',21,-45,20],
  [16,'estiras',1.0,'cuerno',8,-40,18],[16,'ese',1.2,'centro',20,-45,20],
  [17,'lluvias',1.6,'centro',22,-55,24],[17,'dobla',1.2,'mastil',9,-22,16],
  [18,0,1.8,'cabeza',8,-55,40],[18,'llave',1.0,'cabeza',3.8,-42,52],
  [19,0,1.2,'mastil',9,-24,17],[19,'cuarto',1.2,'cabeza',3.8,-70,45],
  [20,'varilla',1.5,'mastil',7,-50,40],[20,'felicidades',2.2,'patio',22,-62,38],
];

const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function ancla(nombre, guitarra) {
  if (nombre === 'entreFocoPastilla') return _b.fromArray(ANCLAS_MUNDO.foco).add(ancla('pastilla', guitarra)).multiplyScalar(0.5).clone();
  if (ANCLAS_MUNDO[nombre]) return new THREE.Vector3(...ANCLAS_MUNDO[nombre]);
  return new THREE.Vector3(...ANCLAS_LOCALES[nombre]).applyMatrix4(guitarra.matrixWorld);
}

export function camaraMundo(ctx, guitarra, n, t, sincro) {   // llamar tras colocar piezas y updateMatrixWorld
  const obj = ancla('centro', guitarra);
  let dist = 18, az = -62, el = 38;
  for (const [b, cuando, seg, nombre, d2, az2, el2] of ENCUADRES) {
    if (b > n) break;
    let k = 1;
    if (b === n) { const t0 = inicioDe(cuando, seg, sincro); k = progresoTramo(t, t0, t0 + seg, easing.easeInOutCubic); }
    obj.lerp(ancla(nombre, guitarra), k);
    dist = mezclar(dist, d2, k); az = mezclar(az, az2, k); el = mezclar(el, el2, k);
  }
  const T = ctx.tGlobal;
  az += 1.8 * Math.sin(T * 0.33);
  dist *= 1 - 0.025 * Math.sin(T * 0.47);
  const A = THREE.MathUtils.degToRad(az), E = THREE.MathUtils.degToRad(el);
  const pos = obj.clone().add(new THREE.Vector3(dist * Math.cos(E) * Math.sin(A), dist * Math.sin(E), dist * Math.cos(E) * Math.cos(A)));
  ctx.camaraRig.posicion = pos; ctx.camaraRig.objetivo = obj; ctx.camaraRig.zoom = 1; ctx.camaraRig.aplicar();
}
```

Reglas fijas: `fov 34`; `az ∈ [−80, −20]`; `el ∈ [15, 68]`; macro `dist ≥ 2.8`; titular `y 64–236` libre; sujeto `y 340–856`. La cámara usa siempre el mismo orden: **primero piezas y guitarra, luego cámara** (§1.3).

### 3C.13 Verificaciones de API (una sola vez, antes de escribir código; resultados en `NOTAS_API.md`)

1. Firma exacta de `crearMaterialToon`, `agregarAristasNegras`, `crearEngranaje`, `crearTornillo`, `crearFlecha3D`, `crearFlujoCurva`, `crearLluviaAgua`, `crearTexturaMadera`, `crearTexturaLienzo`, `crearCesped`, `crearAleatorio` (leer `libreria/` y `reglas/API_MOTOR.md`).
2. Cómo `sincro.palabra()` normaliza tildes y mayúsculas (`niño`, `botón`, `atrás`, `metiéndola`, `colgártela`, `afínala`, `revés`) y qué ocurrencia devuelve si la palabra se repite (en este plan se usa siempre la **primera**; `tuerca` en el beat 18 es la primera).
3. Si el grosor del contorno se puede cambiar por cuadro (para la tabla de §3C.9).
4. Que `userData.sinContorno` funciona en `Mesh` de `TubeGeometry` y en `Line`.
5. Que `ExtrudeGeometry` con muesca y huecos (`tabla.tapa`, `cabezaTapa`) triangula bien: renderizar solo esa pieza y mirarla.

### 3C.14 Orden de producción de modelos y criterios medibles

**Orden:** 1) `constantes.js`, `estilo.js`, `texturas.js` → 2) `piezas/cuerpo.js` → 3) `piezas/mastil.js` → 4) `piezas/herrajes.js` → 5) `piezas/electronica.js` → 6) `piezas/lineas.js` → 7) `entorno.js` → 8) `poses.js` + `pistasDatos.js` → 9) lámina §3B.9 → 10) tanda 0. Snapshot (`snapshots.mjs crear`) al terminar cada paso.

**Criterios de la lámina (todos medibles):**

| Criterio | Umbral |
|---|---|
| Triángulos por pieza | ≤ 6 000 (mástil+diapasón ≤ 12 000); escena completa ≤ 250 000 |
| Texturas | ≤ 512×512, una por material, creadas una sola vez |
| Relleno negro de tinta | ≤ 12 % de los píxeles del recuadro de la pieza en macro |
| Luminancia media por pieza (render) | entre 0.25 y 0.85 |
| Grosor de línea de tinta | uniforme ±20 % entre piezas del mismo plano |
| Colores | solo tokens de `COLOR`; rojo/azul solo en guías e imanes |
| Nombres | `Group.name` = id; mallas `<id>_<parte>`; sin duplicados |
| Colisión en reposo | ninguna intersección entre piezas de la mesa (huellas de §3C.8) |
| Z-fighting | ninguna cara al ras parpadea al rotar la cámara 360° en la lámina |

Una pieza que falla se corrige en `piezas/`, nunca en un beat.

### 3C.15 Valores por defecto (úsalos sin preguntar y anótalos en `DECISIONES.md`)

- Segmentos: `SEG.STD` (16); `SEG.MACRO` (32) para clavija, tuerca, imanes y perillas.
- Color ausente → token más cercano de §3B.3. Hex nuevo: prohibido.
- Textura ausente → color plano del token.
- `seg` omitido en una pista: 1.2 s. Mínimo 0.8, máximo 2.2.
- Altura de arco omitida: 1.2.
- Ancla de palabra no encontrada → posición proporcional de la palabra (§3C.4).
- Ante dos medidas distintas en el documento: manda la de §3C; luego §3B; luego §3; luego §5.
- Cualquier pieza no listada en §3C.6: `Box` de la medida del §3, material `acero`, y avisar en `DECISIONES.md`.

---

## 4. Guion y coreografía

`guion.json`: texto **tal cual** (una oración nunca se parte entre beats). Voz, música y pausas: copiar el bloque de `ANTERIOR_plan_2D_guitarra.md` §1.4 y sus SFX §1.5.
La columna "Ancla" es la palabra que dispara cada acción; comprobar que exista en `ANCLAS`.

| # | Titular | Texto | Ancla → acción (objeto: de → a) | Guías del beat |
|---|---|---|---|---|
| 01 | YA TIENES GUITARRA | Si le clavas un palo a una tabla y le tiendes seis cuerdas de acero, ya tienes una guitarra. | f0: tabla en banco, palo ya volando hacia ella · *palo*: `mastil` mesa → sobre la tabla, entran 2 clavos · *tiendes*: `cuerdas` se desenrollan una a una entre `clavosPuente` y `clavosCabeza` · *guitarra*: una cuerda vibra | ninguna |
| 02 | 50 KILOS DE JALÓN (rojo) | Pero al afinarlas, las seis jalan casi cincuenta kilos juntas, como colgar a un niño grande de la tabla, y doblan los clavos donde van amarradas. | *jalan*: cuerdas se tensan (dejan la panza y quedan rectas) · *niño*: contador 0→46.5 kg (dato verificado §7; el titular redondea a 50) · *doblan*: los 12 clavos se inclinan 30° hacia el centro | 2 flechas rojas opuestas; contador |
| 03 | EL PUENTE | Entonces atornillas una placa gruesa de acero y pasas cada cuerda por un agujero, metiéndola desde atrás. Ese es el puente. | *placa*: `clavosPuente` salen → mesa; `puente` mesa → x −2.2, 4 tornillos giran · *agujero*: `guitarra` sube a y 3.2 e inclina 70° en X, se ve el dorso y las cuerdas entran una por una · *puente*: vuelve plana y baja | etiqueta PUENTE |
| 04 | SE REGRESA SOLA (rojo) | Pero una cuerda amarrada a un clavo no se afina: la giras con los dedos y se regresa sola. | *giras*: clavo 0 gira +180° y su cuerda sube de tensión · *regresa*: el clavo rebota a 0° (resorte amortiguado) y la cuerda se afloja | flecha circular roja |
| 05 | TORNILLO SIN FIN | Entonces la enrollas en un poste que gira con un tornillo sin fin, apoyado en los dientes de un engrane. | *poste*: `clavosCabeza[0]` → mesa; `clavija0` mesa → cabeza; cuerda 0 pasa al poste · *tornillo*: su `tapa` se levanta y queda al lado · *dientes*: sinfín y engrane giran acoplados (14:1, sin deslizar) | 2 etiquetas: SINFÍN, ENGRANE |
| 06 | LAS CLAVIJAS | Más de diez vueltas de perilla mueven el poste apenas una, y la cuerda ya no puede hacer girar la perilla. Esas son las clavijas. | *vueltas*: perilla gira, contador 1→14 · *apenas*: poste completa 1 vuelta, cuerda se enrolla · *puede*: la cuerda jala y la perilla no se mueve · *clavijas*: tapa vuelve; las otras 5 clavijas vuelan en fila y los 5 clavos salen a la mesa | contador; etiqueta CLAVIJAS |
| 07 | EL MÁSTIL CABECEA (rojo) | Pero ese jalón inclina la cabeza del mástil hacia adelante y lo arranca de la tabla. Entonces le abres un nicho a su medida y lo encajas ahí. | *inclina*: `mastil` rota +12° (pivote x −0.9) · *arranca*: sus 2 clavos saltan y quedan en el banco · *nicho*: mástil sube; `tacoCaja` sale → mesa · *encajas*: mástil baja a y −0.22, golpe y polvo | flecha roja de jalón |
| 08 | PLACA DEL MÁSTIL | Lo sujetas desde atrás con cuatro tornillos largos que muerden una placa de acero. Esa es la placa del mástil. | *atrás*: `guitarra` sube a y 3.6 y gira 180° en X · *tornillos*: `placaMastil` mesa → dorso; 4 tornillos entran girando, uno por golpe · último 30 %: vuelve a 0° y baja | etiqueta PLACA DEL MÁSTIL |
| 09 | COMO UN ARCO (rojo) | Encima le pegas la tabla con los trastes. Pero esos cincuenta kilos lo doblan como un arco y las cuerdas se alejan de los trastes. | *pegas*: `diapason` mesa → mástil; cuerdas pasan sobre la cejuela · *arco*: `k` 0 → 0.16 · *alejan*: se sostiene la curva | cota roja cuerda–traste |
| 10 | EL ALMA | Entonces le cavas un canal a lo largo, metes una varilla de acero que empuja en sentido contrario y lo tapas. Ese es el alma. | *cavas*: `diapason` se despega y flota a z +1.4; `tacoCanal` sale → mesa · *varilla*: `varilla` mesa → canal, `tapita` y `tuercaAlma` a la cabeza · *empuja*: `k` 0.16 → 0 · *tapas*: `diapason` regresa (él es la tapa) | 3 flechas azules; etiqueta EL ALMA |
| 11 | SOLO MADERA | Pero eléctrica todavía no es. La tabla es maciza y casi no suena, así que debajo de las cuerdas metes imanes con miles de vueltas de alambre de cobre. | *suena*: cuerda vibra, ondas grises que se apagan · *imanes*: `tacoPastilla1` sale → mesa; `pastillaA` mesa → cavidad por un lado, bajo las cuerdas · *vueltas*: el cobre se enrolla (hélice que crece) | ondas; contador de vueltas |
| 12 | LA PASTILLA | Cuando la cuerda vibra sobre el imán, sacude su campo y empuja una corriente por el alambre hasta el amplificador. Esa es la pastilla. | *vibra*: cuerda con panza senoidal · *campo*: líneas de campo se mueven con ella · *corriente*: extremo del `cable` vuela al conector; puntos azules recorren el cable · *amplificador*: cono del `amp` late | líneas de campo, puntos; etiqueta PASTILLA |
| 13 | ZUMBIDO (rojo) | Pero esa bobina también capta el campo de los cables de tu casa, y el amplificador zumba. Entonces le pegas otra, enrollada al revés y con su imán volteado. | *cables*: `foco` se enciende, ondas rojas bajan a la bobina · *zumba*: `amp` vibra, puntos rojos en el cable · *otra*: `tacoPastilla2` → mesa; `pastillaB` se acerca · *volteado*: gira 180° antes de encajar | ondas rojas |
| 14 | PASTILLA DOBLE | El zumbido llega igual a las dos y, como una va al revés, se resta hasta desaparecer. La cuerda, en cambio, suma, porque los imanes también van invertidos. Esa es la pastilla doble. | *llega*: onda roja toca A y B · *resta*: dos trazos en espejo sobre las bobinas se juntan en línea plana; `amp` se calma · *suma*: dos trazos azules iguales se unen en uno del doble · *doble*: `foco` se apaga, un marco une A y B | trazos 3D; etiqueta PASTILLA DOBLE |
| 15 | SE VA AL PISO (rojo) | Pero al colgártela del hombro, el cuello pesa más que el cuerpo y la guitarra se inclina hacia el piso. | *colgártela*: cable sigue conectado; `guitarra` sube a y 4.5 → va al poste `(0.2, 3.4, -3.0)` → se pone de pie (rot X 90°); correa engancha en `boton1` y cabeza · *pesa*: flecha de peso · *inclina*: rot Z −30° con rebote | flecha de peso |
| 16 | EL CUERNO | Entonces estiras la tabla en un cuerno hacia arriba y ahí pones el botón de la correa. Ese es el cuerno. | *estiras*: `cuerno` sale de la tabla (escala 0→1 desde su base) · *botón*: `boton2` mesa → punta; la correa se muda ahí · *cuerno*: rot Z → 0° | etiqueta CUERNO |
| 17 | LLEGAN LAS LLUVIAS (rojo) | Ahora sí suena, hasta que llega la temporada de lluvias: la madera se hincha, el mástil se dobla otra vez y las cuerdas quedan altísimas. | *suena*: cuerdas vibran, amp late · *lluvias*: `nube` llega, luz baja, lluvia · *hincha*: mástil escala z 1.06 · *dobla*: `k` → 0.16 | gotas; cota roja |
| 18 | TUERCA DEL ALMA | Entonces el alma no va fija: termina en una tuerca, y con una llave Allen la aprietas para enderezar el mástil. Esa es la tuerca del alma. | primer 25 %: `guitarra` regresa al banco, aún curvada · *tuerca*: `tapita` se levanta y queda al lado · *llave*: `llaveAllen` mesa → tuerca · *enderezar*: llave gira 90°, `k` 0.16 → 0 | etiqueta TUERCA DEL ALMA |
| 19 | UN CUARTO DE VUELTA | Si después de las lluvias tu guitarra amanece con las cuerdas altísimas, no se arruinó. Destapa la cabeza, afínala y dale a la tuerca un cuarto de vuelta a la derecha. Espera un día. | Repaso con la MISMA guitarra: *amanece*: `k` → 0.10, nube se va · *destapa*: tapita ya fuera se señala · *afínala*: las 6 perillas giran · *cuarto*: llave gira exactamente 90° y `k` → 0 · *espera*: sombra del sol barre el patio | arco de 90°; "+1 DÍA" |
| 20 | CONSTRUISTE UNA GUITARRA | Ya sabes por qué tu guitarra trae una varilla escondida y una tapita en la cabeza. Felicidades, construiste una guitarra eléctrica. | *varilla*: un brillo recorre el mástil · *tapita*: tapita vuelve y se atornilla, llave → mesa · *felicidades*: rasgueo; se ve el patio con los tacos y clavos sobrantes en la mesa | ninguna |

Cada beat debe tener **algo en movimiento cada 2–3 s**. En los beats 14 y 19 repartir las tres acciones en toda la duración.

---

## 5. Dirección de cámara

La cámara es **una sola lista de encuadres**, evaluada igual que las pistas. Cada encuadre apunta a un **ancla con nombre** que sigue a la pieza real, así no se escriben posiciones a mano.

```js
// pos = objetivo + dist*(cos(el)*sin(az), sin(el), cos(el)*cos(az))   (grados → radianes)
// [beat, cuando, segundos, ancla, dist, az, el]
let obj = ancla('centro'), dist = 18, az = -62, el = 38;
for (const [b, cuando, seg, nombre, d2, az2, el2] of ENCUADRES) {
  if (b > n) break;
  let k = 1;
  if (b === n) { const t0 = inicioDe(cuando, seg, sincro); k = progresoTramo(t, t0, t0 + seg, easing.easeInOutCubic); }
  obj.lerp(ancla(nombre), k);
  dist = mezclar(dist, d2, k); az = mezclar(az, az2, k); el = mezclar(el, el2, k);
}
const T = ctx.tGlobal;                 // deriva continua: nunca se congela
az += 1.8 * Math.sin(T * 0.33);
dist *= 1 - 0.025 * Math.sin(T * 0.47);
```
Aplicar con `ctx.camaraRig.posicion / objetivo / zoom` y `aplicar()`.

**Anclas** (locales de `guitarra`, convertir a mundo cada frame): `centro (0.4,0,0)`, `cabeza (4.1,0.1,0)`, `clavo0 (3.9,0.2,-0.2)`, `clavija0 (3.75,0.1,-0.3)`, `junta (-0.4,0,0)`, `mastil (1.4,0.1,0)`, `puente (-2.2,0.1,0)`, `pastilla (-1.22,0.1,0)`, `cuerno (0.5,0,-1.0)`. Fijas del mundo: `amp (0.8,0.8,2.8)`, `foco (-2.5,4,-2.5)`, `patio (0,1.8,-0.5)`; `entreFocoPastilla` = punto medio.

Escala de planos: **general** 17–22 · **medio** 8–11 · **detalle** 4–5.5 · **macro** 3–3.5 (nunca < 2.8). `az` siempre entre −80 y −20 (no se cruza el eje: la cabeza queda arriba/derecha en todo el video). `el` entre 15 y 68.

| Beat | Cuándo (s) | Ancla | dist | az | el | Intención |
|---|---|---|---:|---:|---:|---|
| 01 | 0 (1.5) | centro | 18 | −62 | 38 | presentar patio y guitarra |
| 01 | *guitarra* (1.5) | centro | 15 | −56 | 36 | acercamiento de cierre |
| 02 | 0 (1.2) | centro | 13 | −66 | 50 | ver las dos tensiones |
| 02 | *doblan* (1.0) | clavo0 | 4.5 | −48 | 40 | clavos cediendo |
| 03 | 0 (1.3) | puente | 6 | −65 | 45 | la placa baja |
| 03 | *agujero* (1.2) | puente | 9 | −72 | 22 | ver el dorso |
| 04 | 0 (1.4) | clavo0 | 3.5 | −42 | 38 | macro del fallo |
| 05 | 0 (1.0) | clavija0 | 3.6 | −50 | 48 | la clavija llega |
| 05 | *tornillo* (1.2) | clavija0 | 3.0 | −36 | 62 | interior casi cenital |
| 06 | *apenas* (1.2) | clavija0 | 4.5 | −55 | 50 | perilla y poste juntos |
| 06 | *clavijas* (1.2) | cabeza | 7 | −62 | 45 | las seis en fila |
| 07 | 0 (1.3) | junta | 10 | −30 | 18 | perfil: se ve el cabeceo |
| 07 | *nicho* (1.2) | junta | 6.5 | −55 | 52 | caja y encaje |
| 08 | 0 (1.5) | junta | 9 | −60 | 55 | dorso arriba |
| 09 | 0 (1.3) | mastil | 9 | −58 | 45 | pegar diapasón |
| 09 | *arco* (1.2) | mastil | 10 | −22 | 15 | **perfil rasante**: el arco |
| 10 | *cavas* (1.2) | mastil | 8 | −48 | 58 | **plano héroe**: canal y varilla |
| 10 | *empuja* (1.0) | mastil | 9 | −26 | 18 | perfil: se endereza |
| 11 | 0 (1.6) | centro | 14 | −60 | 40 | respirar, cambio de capítulo |
| 11 | *imanes* (1.2) | pastilla | 5 | −68 | 42 | la pastilla entra |
| 12 | *campo* (1.0) | pastilla | 3.6 | −45 | 30 | macro cuerda-imán |
| 12 | *corriente* (1.8) | amp | 9 | −50 | 30 | seguir la corriente por el cable |
| 13 | *cables* (1.4) | entreFocoPastilla | 14 | −35 | 18 | de dónde viene el ruido |
| 13 | *otra* (1.2) | pastilla | 5 | −60 | 45 | segunda bobina |
| 14 | *resta* (1.2) | pastilla | 6.5 | −75 | 25 | trazos legibles de frente |
| 14 | *doble* (1.0) | pastilla | 4.5 | −55 | 45 | firma |
| 15 | 0 (2.2) | centro | 21 | −45 | 20 | seguir el vuelo al poste |
| 16 | *estiras* (1.0) | cuerno | 8 | −40 | 18 | el cuerno crece |
| 16 | *ese* (1.2) | centro | 20 | −45 | 20 | queda nivelada (`ese` = "Ese es el cuerno"; evita la ambigüedad de `cuerno`, que aparece 2 veces) |
| 17 | *lluvias* (1.6) | centro | 22 | −55 | 24 | cambia el clima |
| 17 | *dobla* (1.2) | mastil | 9 | −22 | 16 | mismo perfil del beat 9 (eco) |
| 18 | 0 (1.8) | cabeza | 8 | −55 | 40 | volver al banco |
| 18 | *llave* (1.0) | cabeza | 3.8 | −42 | 52 | macro de la tuerca |
| 19 | 0 (1.2) | mastil | 9 | −24 | 17 | comprobar cuerdas altas |
| 19 | *cuarto* (1.2) | cabeza | 3.8 | −70 | 45 | el giro de 90° |
| 20 | *varilla* (1.5) | mastil | 7 | −50 | 40 | recorrido del mástil |
| 20 | *felicidades* (2.2) | patio | 22 | −62 | 38 | **grúa final**: regresa al encuadre del beat 1 |

Reglas: un viaje largo dura ≥ 1.2 s; si dos anclas de un beat quedan a menos de 1 s, retrasar la segunda. Sujeto entre y 340–856; titular y 64–236 despejado; etiquetas solo dentro de la zona del sujeto.

---

## 6. Orden de producción

**Compuerta 1 (antes de cualquier 3D):** `proyecto.json` y `guion.json` →
`npm run pre:vuelo -- --proyecto=guitarra_electrica_por_dentro && npm run audio -- --proyecto=guitarra_electrica_por_dentro && npm run anclas:palabras -- --proyecto=guitarra_electrica_por_dentro && node scripts/auditoria_qa.mjs --proyecto=guitarra_electrica_por_dentro --solo-guion-audio`

**Tanda 0 — maqueta gris (la más importante):** todas las piezas como cajas y cilindros simples, todas las pistas de §4 y todos los encuadres de §5. Revisar `ver:beats` de los 20 beats. **No pulir nada hasta que pase:**
- [ ] El último fotograma de N y el primero de N+1 se ven iguales (probar 1→2, 7→8, 14→15, 17→18).
- [ ] Ningún objeto aparece ni desaparece (salvo guías).
- [ ] Ninguna pieza atraviesa otra al viajar.
- [ ] Cuerdas, correa y cable siguen pegados a sus anclajes en beats 3, 8 y 15.
- [ ] El sujeto se entiende en cada encuadre sin audio.

**Lámina de piezas (§3B.9):** se aprueba después de la tanda 0 y antes del detalle.

**Tandas 1–5, 6–10, 11–15, 16–20 — detalle:** geometría final, texturas, tintas, guías y etiquetas. Por tanda:
`npm run pre:vuelo -- --proyecto=guitarra_electrica_por_dentro && npm run ver:beats -- --proyecto=guitarra_electrica_por_dentro --beats=A..B` → abrir el PNG con visión → `node scripts/estado_plan.mjs --proyecto=guitarra_electrica_por_dentro --visto=A-B`.

Antes de cambios grandes: `node scripts/snapshots.mjs crear --proyecto=guitarra_electrica_por_dentro --etiqueta=<motivo>`. Un solo reintento por fallo. No delegar a un modelo sin visión ni aceptar trabajo sin renderizar.

**Cierre:**
`npm run qa -- --proyecto=guitarra_electrica_por_dentro && npm run auditar:audio -- --proyecto=guitarra_electrica_por_dentro && npm run mezcla:pro -- --proyecto=guitarra_electrica_por_dentro --publicar && npm run render:rapido -- --proyecto=guitarra_electrica_por_dentro`
Después: ver el MP4 completo buscando saltos, escuchar `mezcla_pro.wav`, `npm run tokens:runs && npm run aprendizajes`.

---

## 7. Datos por verificar antes de publicar (`fuentes.md`)

- Tensión ≈ 46.5 kg con calibre 10–46 (el plan anterior la da por verificada; volver a confirmar en la tabla del fabricante).
- "Más de diez vueltas de perilla por una del poste".
- Sentido de ajuste del alma (derecha = endereza) y que no todas las guitarras la ajustan por la cabeza; no forzar la tuerca.
- Efecto de la humedad en el mástil.
- Principio de la pastilla doble (bobinado y polaridad invertidos).
