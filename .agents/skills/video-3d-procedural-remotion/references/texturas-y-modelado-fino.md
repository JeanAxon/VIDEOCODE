# Texturas PBR Procedurales, Acabado Fino y Auditoría Visual (v5)

Guía técnica para eliminar el aspecto de «cajas planas», plástico mate y defectos de geometría en escenas 3D 100% procedurales **sin imágenes externas ni GLB**.

## 1. Regla anti-bloques (geometría recomendada por tipo de pieza)

| Pieza | Prohibido | Estándar v5 |
|---|---|---|
| **Torso del personaje** | `CylinderGeometry` o `BoxGeometry` recto | `LatheGeometry` (cadera → cintura → pecho → trapecio) + camiseta en V y solapas sobre `r(y)` |
| **Cabello corto** | Media esfera inclinada que pela la nuca | Malla esculpida sobre el elipsoide craneal (`yCorte`: `+0.56` frente / `-0.42` nuca) |
| **Zapatos / Tenis** | `BoxGeometry` + suela plana | `ExtrudeGeometry` biselada con perfil lateral, talón, empeine redondeado y cuello de tobillo |
| **Carrocería de auto** | Perfil con base recta y discos pegados encima | `ExtrudeGeometry` (`bevelSegments >= 4`) con **`Shape.absarc` recortando los pasos de rueda** |
| **Neumáticos** | `CylinderGeometry` liso o `scale` lateral | `LatheGeometry` (48 seg) con talón/flanco/hombro/banda + deformación real solo en `-Y` |
| **Rines de aleación** | Aro + barras `BoxGeometry` planas | Barril hueco `LatheGeometry` + 5 radios biselados `ExtrudeGeometry` + rotor ventilado y espárragos |
| **Ventanas y espejos** | Caja atravesando carrocería / cubo flotante | Paneles separados en el plano exterior sin z-fighting + pilares A/B/C + espejo con vástago |

## 2. Fábrica de Texturas PBR (`CanvasTexture` 100% determinista)

Usa siempre PRNG con semilla fija (nunca `Math.random()`), `SRGBColorSpace` en albedo (`map`), espacio lineal en `bumpMap` / `roughnessMap`, `RepeatWrapping` y `anisotropy = 4`:

```js
import * as THREE from 'three';

export function crearPRNG(semillaTexto) {
  let h = 2166136261;
  for (let i = 0; i < semillaTexto.length; i++) {
    h ^= semillaTexto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let s = h >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function crearCanvas(tam = 512) {
  const c = document.createElement('canvas');
  c.width = tam;
  c.height = tam;
  return { c, ctx: c.getContext('2d') };
}

function aTextura(canvas, { color = true, repX = 1, repY = 1 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, repY);
  if (color) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
```

### Recetas clave de texturas v5

| Superficie | Qué dibujar en `<canvas>` | Parámetros PBR |
|---|---|---|
| **Asfalto urbano** | Base `#363d47` + 6.000 micro-granos + bandas de desgaste + grietas finas | `roughness: 0.88`, `bumpScale: 0.022`, `repeat(9, 2)` |
| **Acera de concreto** | Base `#cbc5ba` + juntas de losas con bisel claro/oscuro + moteado fino | `roughness: 0.84`, `bumpScale: 0.018`, `repeat(14, 1)` |
| **Tela / Denim** | Trama diagonal o cruzada (`2–4 px`, ±8 brillo) + variación sutil | `roughness: 0.82`, `bumpScale: 0.008`, `repeat(3, 3)` |
| **Estuco / Tejas** | Estuco: moteado orgánico tenue · Tejas: hileras escalonadas con sombra inferior | `roughness: 0.84 / 0.78`, `bumpScale: 0.02` |
| **Banda de llanta (UV de `LatheGeometry`)** | Centro `v ∈ [0.35, 0.65]`: **4 surcos longitudinales + bloques en chevron**; extremos `v < 0.28` / `v > 0.72`: flanco liso con anillo fino protector | `roughness: 0.80`, `bumpScale: 0.018`, `repeat(1, 1)` *(sin distorsión en tapas!)* |
| **Disco de freno ventilado** | Círculos concéntricos cepillados (`radial` + `arc`) + 12 perforaciones/ranuras oscuras en anillo medio | `metalness: 0.82`, `roughness: 0.30`, `bumpScale: 0.008` |
| **Césped orgánico** | Base `#68924e` + manchas radiales oliva/lima + micro-briznas | `roughness: 0.92`, `repeat(8, 6)` |

## 3. Reflejos IBL de cielo (`PMREMGenerator`) e iluminación

```js
export function crearEntornoCieloIBL(renderizador) {
  const pmrem = new THREE.PMREMGenerator(renderizador);
  const escenaCielo = new THREE.Scene();
  const domo = new THREE.Mesh(
    new THREE.SphereGeometry(20, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        cieloArriba: { value: new THREE.Color('#6ca8e2') },
        horizonte: { value: new THREE.Color('#ebf4fd') },
        suelo: { value: new THREE.Color('#8e877a') },
      },
      vertexShader: `varying vec3 vPos; void main() { vPos = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform vec3 cieloArriba, horizonte, suelo;
        varying vec3 vPos;
        void main() {
          float h = vPos.y;
          vec3 col = h >= 0.0 ? mix(horizonte, cieloArriba, pow(h, 0.55)) : mix(horizonte, suelo, clamp(-h * 3.0, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  escenaCielo.add(domo);
  const envRT = pmrem.fromScene(escenaCielo, 0.04);
  pmrem.dispose();
  return envRT.texture;
}
```

- **Pintura de auto (`MeshPhysicalMaterial`):** `roughness: 0.24`, `metalness: 0.35`, `clearcoat: 0.88`, `clearcoatRoughness: 0.12`.
- **Vidrios y micas de faros:** `MeshPhysicalMaterial` con `roughness: 0.08`, `metalness: 0.15`, `clearcoat: 1.0`.
- **Sombras suaves:** `THREE.PCFSoftShadowMap`, `2048×2048`, `bias: -0.0003`, `normalBias: 0.02` + sombras radiales suaves de contacto bajo pies y ruedas.

## 4. Protocolo de Auditoría Visual con Visión (OBLIGATORIO antes del MP4 final)

Las miniaturas (`preview.png` comprimidas) **esconden** defectos graves como nuca pelada, brazos cruzados, z-fighting o manos a 15 cm del mango. **Siempre** extrae y revisa **fotogramas en resolución completa** (`720×1280` o `1080×1920`) antes de dar por bueno el video:

```bash
# Extraer fotogramas clave en resolución completa para inspección con visión
ffmpeg -y -ss <seg> -i video.mp4 -frames:v 1 audit/<nombre>.png
```

Audita **2 lotes obligatorios**:
1. **Turntable de activos (4 ángulos):** frente del personaje (frente despejada + cejas + lentes), perfil (solapas + cinturón + tenis), **nuca (`180°`)** (cobertura total de cabello) y vista lateral del auto **con rueda desmontada** (hueco recortado + forro `+Y` + 5 espárragos + disco ventilado + mordaza).
2. **Subfases de acción:** mínimo 1 frame de cada contacto clave (`aflojar`, `bombeo abajo/arriba`, `sacar llanta`, `cargar repuesto`, `montar`, `bajar`, `cierre`). Si **cualquiera** muestra clipping, brazos cruzados, hueco mano↔herramienta, prop desaparecido o texto tapando pies/herramienta, **corrige y vuelve a auditar antes del render final**.
