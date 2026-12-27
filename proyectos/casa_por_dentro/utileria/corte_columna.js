// LA PIEZA CLAVE: la columna abierta a lo largo. Una sola pieza con todos sus estados, que se mezclan de 0 a 1 en `.poner({...})`:
//   crece     el concreto llega y rodea al acero (1 = completo)
//   tuneles   red de túneles que dejó el agua sobrante (sube de abajo arriba)      beats 6, 10
//   grietas   red de grietas del sol, en la piel y entrando por el corte           beats 8, 10
//   tubo      0 sin tubo · 1 tubo blanco entero · 'cortado' tubo abierto: se ve el hueco   beats 9, 10
//   macizo    concreto denso y parejo de lado a lado                               beats 8, 12, 13
//   humedad   altura mojada desde el pie, de 0 a 1                                 beats 6, 7, 13
//   hilo      agua que entra por un poro y baja al acero (camino HILO); de 1 a 2 empapa alrededor             beat 3
//   abre      0 cerrada · 1 las dos hojas del frente abiertas                      beat 9
//   tapa      la misma tapa, pero se corre entera hacia la izquierda: 0 puesta · 1 fuera
//   oxido     radio de óxido en la varilla derecha, alrededor de `foco`; 99 = toda
// Medidas propias: lado 2.4, alto 6.4, centro en el origen; el corte es el plano z = 0 y mira a +z. Varillas en x = ±0.78.
import * as THREE from 'three';
import { V3, lim, mez, suave, malla, caja, cilindro, mate, lienzo } from './malla.js';
import { azar, ruido, concreto, geoCanto } from './obra.js';
import { crearVarilla } from './varilla.js';

export const LADO = 2.4; export const ALTO = 6.4; export const XV = 0.78; export const RT = 0.34; const RV = 0.15; const FONDO = 1.2; const TAPA = 0.5;
/** Camino del agua en el corte: del poro de la orilla derecha hasta la varilla. */
export const HILO = [[1.215, 1.02, 0.02], [1.13, 0.94, 0.03], [1.16, 0.76, 0.03], [1.05, 0.64, 0.035], [1.09, 0.46, 0.035], [0.99, 0.34, 0.04], [0.945, 0.20, 0.06]];
const PX = 256;

/** Dibuja redes con trazos y las guarda en una textura: R túnel, G orden de llegada, B grieta, A hilo (orden). */
function datos(ancho, alto, { tuneles = [], grietas = [], hilo = null }) {
  const w = Math.round(ancho * PX); const h = Math.round(alto * PX); const capa = (pintar) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; pintar(g); return g.getImageData(0, 0, w, h).data; };
  const X = (x) => (x / ancho + 0.5) * w; const Y = (y) => (0.5 - y / alto) * h; const seg = (g, a, b, r, col) => { g.strokeStyle = col; g.lineWidth = Math.max(0.8, r * 2 * PX); g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.stroke(); };
  const perfil = (g, redes) => { for (const [f, v] of [[1.6, 28], [1.4, 62], [1.2, 105], [1.0, 150], [0.8, 195], [0.6, 230], [0.4, 255]]) for (const { p, r } of redes) for (let i = 1; i < p.length; i += 1) seg(g, p[i - 1], p[i], r * f * (0.7 + 0.6 * ruido(i * 0.8, p[0][0] * 9)), `rgb(${v},${v},${v})`); };
  const orden = (g, redes, k) => { for (const { p, r, o0 = 0, o1 = 1 } of redes) for (let i = 1; i < p.length; i += 1) { const v = Math.round(255 * (0.06 + 0.9 * mez(o0, o1, i / p.length))); seg(g, p[i - 1], p[i], r * k, `rgb(${v},${v},${v})`); } };
  const T = capa((g) => perfil(g, tuneles)); const O = capa((g) => { orden(g, grietas, 5); orden(g, tuneles, 2.2); }); const G = capa((g) => perfil(g, grietas)); const A = capa((g) => { if (hilo) orden(g, [{ p: hilo, r: 0.028 }], 1.9); });
  const d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const a = (x + (h - 1 - y) * w) * 4; const b = (x + y * w) * 4; d[a] = T[b]; d[a + 1] = O[b]; d[a + 2] = G[b]; d[a + 3] = A[b]; }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.leer = (x, y) => { const i = Math.round(lim(x / ancho + 0.5) * (w - 1)); const j = Math.round(lim(0.5 - y / alto) * (h - 1)); return T[(i + j * w) * 4]; }; return t;
}
/** Red de túneles: nacen abajo, suben torciéndose y se ramifican. */
function redTuneles() {
  const R = []; const ir = (x, y, a, largo, r, o0, sem, nivel) => { const p = [[x, y]]; let k = 0; const n = Math.round(largo / 0.05); for (let i = 0; i < n; i += 1) { a += (ruido(i * 0.33, sem) - 0.5) * 0.95 - a * 0.10; x += Math.sin(a) * 0.05; y += Math.cos(a) * 0.05; if (Math.abs(x) > 1.12) { a = -a; x = lim(x, -1.12, 1.12); } if (y > ALTO / 2) break; p.push([x, y]); k = i / n; if (nivel < 2 && i > 5 && azar(sem * 31 + i) > (nivel ? 0.985 : 0.935)) ir(x, y, a + (azar(sem + i) > 0.5 ? 1 : -1) * 1.1, largo * 0.45 * (0.5 + azar(i + sem)), r * 0.68, mez(o0, 1, k), sem * 7 + i, nivel + 1); } R.push({ p, r, o0, o1: 1 }); };
  for (let i = 0; i < 11; i += 1) ir(mez(-1.05, 1.05, ((i * 4) % 11 + 0.5) / 11) + 0.1 * (azar(i) - 0.5), mez(-3.1, 1.4, azar(i * 3 + 2)), 0.5 * (azar(i + 9) - 0.5), 1.3 + 1.7 * azar(i + 4), 0.019 + 0.013 * azar(i + 5), 0, i + 1, 0); return R;
}
/** Red de grietas de la piel: celdas irregulares, como barro seco. */
function redGrietas(ancho, alto, sem, celda = 0.42) {
  const nx = Math.ceil(ancho / celda) + 1; const ny = Math.ceil(alto / celda) + 1; const P = (i, j) => [-ancho / 2 + (i - 0.5) * celda + (j % 2) * celda * 0.5 + 0.55 * celda * (azar(i * 7 + j * 13 + sem) - 0.5), -alto / 2 + (j - 0.5) * celda + 0.55 * celda * (azar(i * 11 + j * 3 + sem + 50) - 0.5)]; const R = [];
  const linea = (a, b, s) => { const p = []; const n = 9; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let k = 0; k <= n; k += 1) { const u = k / n; const d = Math.sin(Math.PI * u) * L * 0.34 * (ruido(u * 4, s) - 0.5) * 2 + (k % n ? 0.03 * (azar(k + s * 5) - 0.5) : 0); p.push([mez(a[0], b[0], u) - ((b[1] - a[1]) / L) * d, mez(a[1], b[1], u) + ((b[0] - a[0]) / L) * d]); } const o = 0.75 * azar(s + 3); R.push({ p, r: 0.006 + 0.010 * azar(s) ** 2, o0: o, o1: Math.min(1, o + 0.3) }); };
  for (let j = 0; j <= ny; j += 1) for (let i = 0; i <= nx; i += 1) { const s = i * 17 + j * 29 + sem; if (azar(s + 1) > 0.22) linea(P(i, j), P(i + 1, j), s); if (azar(s + 2) > 0.22) linea(P(i, j), P(i + (j % 2), j + 1), s + 400); } return R;
}
/** En el corte, las grietas entran desde las dos orillas y se adelgazan. */
function grietasDeOrilla() { const R = []; for (let i = 0; i < 40; i += 1) { const s = i % 2 ? 1 : -1; let x = s * LADO / 2; let y = mez(-3.1, 3.1, (i + azar(i)) / 40); let a = 0; const p = [[x, y]]; const n = 9 + Math.floor(17 * azar(i + 8)); for (let k = 0; k < n; k += 1) { a += (azar(i * 9 + k) - 0.5) * 1.3 - a * 0.3; x -= s * 0.055 * Math.cos(a); y += 0.055 * Math.sin(a); p.push([x, y]); } R.push({ p: p.slice(0, Math.ceil(n * 0.5) + 1), r: 0.020, o0: 0, o1: 0.5 }, { p: p.slice(Math.ceil(n * 0.5)), r: 0.011, o0: 0.5, o1: 1 }); } return R; }

function concretoVivo(color, tex, U, { rep = [1.2, 3.2], cara = 0, tablas = 0 } = {}) {
  const m = concreto(color, { rep, bumpScale: 1.1 }); const sinRepetir = m.onBeforeCompile; const propio = { uDatos: { value: tex }, uCara: { value: cara }, uTablas: { value: tablas } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, propio); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vUvD;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvUvD = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vUvD; uniform sampler2D uDatos; uniform float uCara; uniform float uTablas; uniform float uTunel; uniform float uGrieta; uniform float uHilo; uniform float uHumedo; uniform float uMacizo; uniform float uHueco; uniform float uCrece; uniform float uEmpapa; uniform vec3 uCamino[7];
      float ondas(vec2 u){ return sin(u.x*17.+3.*sin(u.y*9.))*.5+sin(u.x*41.+u.y*23.)*.25; }
      vec3 capas(vec2 u){ vec4 q=texture2D(uDatos,u); float o=q.g; return vec3(q.r*uCara*step(.002,uTunel)*(1.-smoothstep(uTunel*1.08-.02,uTunel*1.08+.02,o)), q.b*step(.002,uGrieta)*(1.-smoothstep(uGrieta*1.1-.03,uGrieta*1.1+.03,o)), 0.); }
      // concreto mojado alrededor del hilo: se mide la distancia al camino, por eso el borde sale liso y no dentado
      float mojado(vec2 u){ if (uCara<.5||uHilo<=0.) return 0.; vec2 P=(u-.5)*vec2(${LADO.toFixed(2)},${ALTO.toFixed(2)}); float m=0.; float on=.010*sin(P.x*31.+4.*sin(P.y*17.))+.007*sin(P.y*53.+P.x*22.); for(int i=0;i<6;i++){ vec3 a=uCamino[i]; vec3 b=uCamino[i+1]; if(a.z>uHilo) break; float tope=clamp((uHilo-a.z)/(b.z-a.z),0.,1.); vec2 ba=b.xy-a.xy; float h=min(clamp(dot(P-a.xy,ba)/dot(ba,ba),0.,1.),tope); float s=mix(a.z,b.z,h); float an=.030+.022*(1.-exp(-6.*max(0.,uHilo-s)))+uEmpapa*(.018+.075*s*s); m=max(m,1.-smoothstep(an-.016,an+.016,distance(P,a.xy+ba*h)+on)); } return m; }
      float hondo(vec2 u){ vec3 k=capas(u); float tb=uTablas*(1.-smoothstep(.0,.03,abs(fract(u.x*4.)-.5)*.25)); return -k.x*1.0-k.y*.7-tb*.18; }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      if (uCara>.5 && uHueco>0. && abs((vUvD.x-.5)*${LADO.toFixed(2)})<uHueco) discard;
      { float xx=abs((vUvD.x-.5)*${LADO.toFixed(2)}-${XV.toFixed(2)}); float lle=uCrece*2.6-(2.2-xx)+.10*ondas(vUvD*vec2(1.,2.6)); if (uCara>.5 && uCrece<1. && lle<0.) discard; }
      vec3 kk=capas(vUvD); float lum=diffuseColor.g; diffuseColor.rgb=mix(diffuseColor.rgb, vec3(.262,.272,.285)*(.78+.5*lum), uMacizo*.8); diffuseColor.rgb*=mix(1.,.16,kk.x)*mix(1.,.09,kk.y); float sube=uHumedo*1.15-vUvD.y+.035*ondas(vUvD*vec2(1.4,1.)); float moj=max(smoothstep(-.012,.03,sube)*step(.001,uHumedo),mojado(vUvD)); diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.54,.60),moj);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.32,moj);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec2 dx=dFdx(vUvD); vec2 dy=dFdy(vUvD); float h0=hondo(vUvD); vec2 dH=vec2(hondo(vUvD+dx)-h0,hondo(vUvD+dy)-h0)*4.5; normal=perturbNormalArb(-vViewPosition,normal,dH,faceDirection); }');
  };
  const vivo = m.onBeforeCompile; m.onBeforeCompile = (s) => { vivo(s); sinRepetir(s); }; m.customProgramCacheKey = () => 'concreto_vivo'; return m;
}

export function crearCorteColumna({ pie = true } = {}) {
  const g = new THREE.Group(); const U = Object.fromEntries(['uTunel', 'uGrieta', 'uHilo', 'uHumedo', 'uMacizo', 'uHueco', 'uCrece', 'uEmpapa'].map((k) => [k, { value: 0 }])); { const L = HILO.map((p, i) => (i ? Math.hypot(p[0] - HILO[i - 1][0], p[1] - HILO[i - 1][1]) : 0)); const T = L.reduce((a, b) => a + b, 0); let s = 0; U.uCamino = { value: HILO.map(([x, y], i) => { s += L[i]; return V3(x, y, s / T); }) }; } const cuerpo = new THREE.Group(); g.add(cuerpo);
  const dCara = datos(LADO, ALTO, { tuneles: redTuneles(), grietas: grietasDeOrilla(), hilo: HILO.map(([x, y]) => [x, y]) }); const dLado = datos(FONDO, ALTO, { grietas: redGrietas(FONDO, ALTO, 5) }); const dFrente = datos(LADO, ALTO, { grietas: redGrietas(LADO, ALTO, 90) });
  const plano = (w, h, m, x, y, z, ry = 0, rx = 0) => { const q = malla(new THREE.PlaneGeometry(w, h), m, x, y, z); q.rotation.set(rx, ry, 0); return q; };
  const PIEL = '#d6cfc2'; const DENTRO = '#b5ada0'; const mCara = concretoVivo(DENTRO, dCara, U, { cara: 1 }); const mLado = concretoVivo(PIEL, dLado, U, { rep: [0.6, 3.2], tablas: 1 }); const mFrente = concretoVivo(PIEL, dFrente, U, { rep: [1.2, 3.2], tablas: 1 });
  cuerpo.add(plano(LADO, ALTO, mCara, 0, 0, 0)); for (const s of [-1, 1]) cuerpo.add(plano(FONDO, ALTO, mLado, s * LADO / 2, 0, -FONDO / 2, s * Math.PI / 2)); cuerpo.add(plano(LADO, ALTO, mFrente, 0, 0, -FONDO, Math.PI));
  // filo del corte: una arista gastada separa la piel clara del interior
  for (const s of [-1, 1]) cuerpo.add(caja(0.035, ALTO, 0.035, concreto('#e2dccf'), s * (LADO / 2 - 0.012), 0, -0.010, 0.012));
  /* cara de arriba, con y sin el agujero del tubo */
  const techo = (hueco) => { const s = new THREE.Shape(); s.moveTo(-LADO / 2, 0); if (hueco) { s.lineTo(-RT, 0); s.absarc(0, 0, RT, Math.PI, 0, true); } s.lineTo(LADO / 2, 0); s.lineTo(LADO / 2, FONDO); s.lineTo(-LADO / 2, FONDO); s.closePath(); const m = malla(new THREE.ShapeGeometry(s, 40), concreto(DENTRO, { rep: [0.5, 0.5] }), 0, ALTO / 2, 0); m.rotation.x = -Math.PI / 2; return m; }; const t0 = techo(false); const t1 = techo(true); cuerpo.add(t0, t1);
  /* piedras cortadas: asoman apenas. No pisan los túneles, así la red se lee entera entre los granos */
  const tonos = ['#8b8174', '#6f6961', '#a0927c', '#7d6b58', '#918c84', '#5f5c58'].map((c) => new THREE.Color(c)); const o = new THREE.Object3D();
  const grava = (n, cabe, sem) => { const L = []; for (let i = 0; i < n * 5 && L.length < n; i += 1) { const x = mez(-1.13, 1.13, azar(i + sem)); const y = mez(-3.12, 3.12, azar(i * 3 + sem + 1)); const r = mez(0.030, 0.125, azar(i + sem + 7) ** 1.5); if (!cabe(x, r) || Math.min(Math.abs(x - XV), Math.abs(x + XV)) < RV + r * 0.7) continue; let ok = true; for (let k = 0; k < 8 && ok; k += 1) if (dCara.leer(x + Math.cos(k * 0.785) * r, y + Math.sin(k * 0.785) * r * 0.8) > 40) ok = false; if (HILO.some(([a, b], k) => k && [0, 0.5, 1].some((u) => Math.hypot(mez(HILO[k - 1][0], a, u) - x, mez(HILO[k - 1][1], b, u) - y) < r + 0.035))) ok = false; if (!ok || L.some((q) => Math.hypot(q.x - x, q.y - y) < (q.r + r) * 0.86)) continue; L.push({ x, y, r, i }); }
    const im = new THREE.InstancedMesh(geoCanto(sem % 7 + 2), mate('#ffffff', { roughness: 0.75 }), L.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; L.forEach((q, k) => im.setColorAt(k, tonos[k % 6])); let ult = -1; im.crecer = (c, seco) => { const clave = c * 10 + seco; if (clave === ult) return; ult = clave; L.forEach((q, k) => { const lle = c >= 1 ? 1 : suave((c * 2.6 - (2.2 - Math.abs(q.x - XV))) / 0.12); o.position.set(q.x, q.y, -q.r * 0.16); o.rotation.set(0, 0, q.i); o.scale.set(q.r * lle, q.r * lle, q.r * 0.42 * lle); o.updateMatrix(); im.setMatrixAt(k, o.matrix); }); im.instanceMatrix.needsUpdate = true; }; cuerpo.add(im); return im; };
  const gOrilla = grava(430, (x, r) => Math.abs(x) > RT + 0.05 + r, 11); const gCentro = grava(170, (x, r) => Math.abs(x) + r < RT + 0.03, 300);
  /* acero: dos varillas a lo largo y los anillos por detrás. El tramo del centro se quita con el tubo cortado: el anillo lo rodea, nunca lo cruza */
  const centros = [];
  g.varillas = [-1, 1].map((s) => { const v = crearVarilla({ r: RV, largo: 7.2, nU: 760, nV: 72, comida: (y) => 0.95 * (0.35 + 0.65 * Math.exp(-((y - 0.2) ** 2) / 0.5)) }); v.position.set(s * XV, 0.12, 0.02); g.add(v, cilindro(RV * 0.98, RV * 0.98, 0.02, mate('#8d9296', { roughness: 0.5, metalness: 0.2 }), s * XV, 3.715, 0.02)); return v; });
  for (let i = 0; i < 6; i += 1) { const y = -2.72 + i * 1.12; for (const [x, l] of [[-0.68, 0.64], [0, 0.74], [0.68, 0.64]]) { const e = crearVarilla({ r: 0.062, largo: l, nU: 80, nV: 24, comida: () => 0 }).oxido(0); e.rotation.z = Math.PI / 2; e.position.set(x, y, -0.045); g.add(e); if (!x) centros.push(e); } }
  /* tubo del drenaje: entero (blanco, redondo) o cortado (se ve el vacío) */
  const pvc = mate('#f3f4f2', { roughness: 0.32, clearcoat: 0.5, side: THREE.DoubleSide }); const entero = new THREE.Group(); entero.add(malla(new THREE.CylinderGeometry(RT - 0.02, RT - 0.02, 7.0, 64, 1, true), pvc, 0, 0.12, 0), cilindro(RT + 0.035, RT + 0.035, 0.42, pvc, 0, -1.1, 0), cilindro(RT + 0.05, RT + 0.05, 0.05, pvc, 0, -0.9, 0), cilindro(RT + 0.05, RT + 0.05, 0.05, pvc, 0, -1.3, 0));
  const cortado = new THREE.Group(); const sombra = lienzo(64, 8, (c) => { const f = c.createLinearGradient(0, 0, 64, 0); f.addColorStop(0, '#d9dcdb'); f.addColorStop(0.35, '#6d7272'); f.addColorStop(0.6, '#4b5051'); f.addColorStop(1, '#c4c8c7'); c.fillStyle = f; c.fillRect(0, 0, 64, 8); }); cortado.add(malla(new THREE.CylinderGeometry(RT - 0.035, RT - 0.035, 7.0, 64, 1, true, Math.PI / 2, Math.PI), mate('#ffffff', { map: sombra, side: THREE.BackSide, roughness: 0.4 }), 0, 0.12, 0)); for (const s of [-1, 1]) cortado.add(caja(0.045, 7.0, 0.03, pvc, s * (RT - 0.018), 0.12, 0.004, 0.008)); g.add(entero, cortado);
  /* pie macizo: abajo la columna sigue entera, así se entiende que lo de arriba es un corte */
  if (pie) { const p = new THREE.Group(); const pf = plano(LADO, 0.7, mFrente, 0, -ALTO / 2 + 0.35, TAPA); { const u = pf.geometry.attributes.uv; for (let i = 0; i < u.count; i += 1) u.setY(i, u.getY(i) * 0.7 / ALTO); } p.add(pf); for (const s of [-1, 1]) p.add(plano(TAPA, 0.7, concreto(PIEL, { rep: [0.3, 0.4] }), s * LADO / 2, -ALTO / 2 + 0.35, TAPA / 2, s * Math.PI / 2)); p.add(plano(LADO, TAPA, concreto(DENTRO, { rep: [1.2, 0.3] }), 0, -ALTO / 2 + 0.7, TAPA / 2, 0, -Math.PI / 2)); cuerpo.add(p); }
  /* frente en dos hojas con bisagra en las orillas */
  const hojas = new THREE.Group(); g.add(hojas); const H2 = pie ? ALTO - 0.7 : ALTO; const yH = pie ? 0.35 : 0; const uvParte = (geo, u0, u1, v0, v1) => { const u = geo.attributes.uv; for (let i = 0; i < u.count; i += 1) u.setXY(i, mez(u0, u1, u.getX(i)), mez(v0, v1, u.getY(i))); return geo; }; const v0 = pie ? 0.7 / ALTO : 0;
  g.hojas = [-1, 1].map((s) => { const h = new THREE.Group(); h.position.set(s * LADO / 2, yH, 0); const w = LADO / 2; const f = malla(uvParte(new THREE.PlaneGeometry(w, H2), s < 0 ? 0 : 0.5, s < 0 ? 0.5 : 1, v0, 1), mFrente, -s * w / 2, 0, TAPA); const cuerpoH = caja(w - 0.004, H2 - 0.004, TAPA - 0.008, concreto(DENTRO, { rep: [0.6, 3] }), -s * w / 2, 0, TAPA / 2, 0.006); const lado = plano(TAPA, H2, concreto(PIEL, { rep: [0.3, 3] }), s * 0.001, 0, TAPA / 2, s * Math.PI / 2); h.add(cuerpoH, f, lado); hojas.add(h); return h; });
  g.frente = hojas;
  g.poner = ({ crece = 1, tuneles = 0, grietas = 0, tubo = 0, macizo = 0, humedad = 0, hilo = 0, abre = 0, tapa = 1, oxido = 0, foco = [0, 0, 0] } = {}) => {
    U.uCrece.value = crece; U.uTunel.value = tuneles; U.uGrieta.value = grietas; U.uMacizo.value = macizo; U.uHumedo.value = humedad; U.uHilo.value = Math.min(1, hilo); U.uEmpapa.value = lim(hilo - 1); U.uHueco.value = tubo === 'cortado' ? RT : 0; entero.visible = tubo === 1; cortado.visible = tubo === 'cortado'; centros.forEach((e) => { e.visible = !tubo; }); gCentro.visible = !tubo; t0.visible = !tubo && crece >= 1; t1.visible = !!tubo && crece >= 1; gOrilla.crecer(crece, 0); gCentro.crecer(crece, 0);
    hojas.visible = tapa < 1; hojas.position.set(-tapa * 3.4, 0, 0.02 + 0.5 * Math.sin(Math.PI * lim(tapa * 1.5) / 2)); g.hojas.forEach((h, i) => { h.rotation.y = (i ? 1 : -1) * 2.05 * abre; }); g.varillas[1].oxido(oxido, foco); g.varillas[0].oxido(oxido >= 99 ? 99 : 0); return g;
  };
  return g.poner({});
}

/** Lugar neutro para mirar la columna abierta: fondo en degradado y tres luces. tono: 'lluvia' | 'calido' | 'claro'. */
export function crearEstudioCorte() {
  const g = new THREE.Group(); const T = { lluvia: ['#5d7187', '#1d2834'], calido: ['#d8a878', '#5b3b30'], claro: ['#dfe6e6', '#93a3a6'] }; const fondo = {}; for (const [k, [a, b]] of Object.entries(T)) { const e = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: lienzo(8, 256, (c) => { const f = c.createLinearGradient(0, 60, 0, 200); f.addColorStop(0, a); f.addColorStop(1, b); c.fillStyle = f; c.fillRect(0, 0, 8, 256); }) })); fondo[k] = e; g.add(e); }
  const key = new THREE.DirectionalLight('#ffe9d0', 2.7); key.position.set(-4.5, 5.5, 6.5); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); Object.assign(key.shadow.camera, { left: -4.2, right: 4.2, top: 4.6, bottom: -4.6, near: 0.5, far: 20 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.012; key.shadow.radius = 4; const fr = new THREE.DirectionalLight('#9cc6ee', 1.35); fr.position.set(6, 2, 1.5); g.add(key, key.target, fr, fr.target, new THREE.HemisphereLight('#dfe9f5', '#6b6058', 0.55)); g.key = key; g.frio = fr;
  g.corte = crearCorteColumna(); g.add(g.corte); g.tono = (k) => { for (const n of Object.keys(fondo)) fondo[n].visible = n === k; return g; }; return g.tono('claro');
}

