// Parte común de todos los videos directos: arranque, luces, reloj de la voz y ayudas de plano.
// Se monta como base.js + comun.js + escenas.js. escenas.js define VIDEO, escenario(), ocultar() y planos().
import { crearAcabado } from './luz.js';
import { RoundedBoxGeometry as CajaRedonda } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { crearSubtitulos } from './subtitulos.js';
import { crearEstampador, sellosEn } from '@motor/marcaEnObjetos.js';
const AL = {};
const EXTRAS = [];
/** Objeto propio del video: se oculta al empezar cada plano y el plano que lo usa lo enciende. */
const extra = (o) => { EXTRAS.push(o); if (!o.parent) S.add(o); return o; };
const luzEn = (x) => { key.position.set(x - 4, 6, 10); key.target.position.set(x, 0, 0); };
const solo = (c) => { w.g.visible = c === w; m.g.visible = c === m; };
const habla = (t, k = 1) => talk(t) * k;
const dos = (u, d0 = 19.5, d1 = 18.3, y = -1.5) => cam(0, -.3, lerp(d0, d1, ss(0, 2.5, u)), 0, y, 0);
const titulo = (u, texto, y, tam, color, t0 = 0) => tx(texto, 540, y, tam, color, ap(u, t0), pop(u, t0));
const fuente = (u, texto) => tx(texto, 540, 1545, 32, '#e8f4ff', ap(u, .2));

/* Pantalla partida: dos planos a la vez. Se dibuja una mitad, luego la otra, y cada una pone solo su franja. MITAD: cuál se está posando. */
let MITADES = null, MITAD = 0;
/** Franja del cuadro entero que se ve de la mitad que está puesta, y dónde cae: { sx, sy, x, y, w, h }. */
function franja() {
  const { corte, linea, centro: [cx, cy] } = MITADES, filas = corte === 'filas', L = Math.round((filas ? H : W) * linea), w = filas ? W : MITAD ? W - L : L, h = filas ? (MITAD ? H - L : L) : H;
  return { w, h, x: filas || !MITAD ? 0 : L, y: filas && MITAD ? L : 0, sx: filas ? 0 : Math.round(Math.max(0, Math.min(W - w, cx - w / 2))), sy: filas ? Math.round(Math.max(0, Math.min(H - h, cy - h * .47))) : 0 };
}
function reset() {
  MITADES = null; RAPIDO = false;
  for (const o of EXTRAS) o.visible = false;
  room.visible = w.g.visible = m.g.visible = true;
  w.g.position.set(WX, 0, 0); m.g.position.set(MX, 0, 0); w.g.rotation.y = .42; m.g.rotation.y = -.42;
  key.position.set(-5, 6, 9); key.target.position.set(0, -1, 0);
  for (const c of [w, m]) for (const a of c.arms) a.prop.visible = false;
  ocultar(); restaurar();
}

async function iniciar() {
  await document.fonts.load('800 60px F'); await load(); VO = await (await fetch('voz.json')).json();
  R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false);
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  S = new T.Scene(); S.background = new T.Color(VIDEO.fondo); C = new T.PerspectiveCamera(30, W / H, .5, 80); env();
  const [cielo, suelo] = VIDEO.ambiente;
  hemi = new T.HemisphereLight(cielo, suelo, 1.1); S.add(hemi);
  key = new T.DirectionalLight(VIDEO.principal, 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 4; S.add(key, key.target);
  rimC = new T.DirectionalLight(VIDEO.contraluz[0], 2.6); rimC.position.set(8, 3, -6);
  rimM = new T.DirectionalLight(VIDEO.contraluz[1], 2.8); rimM.position.set(-8, 3, -6); S.add(rimC, rimM);
  room = new T.Group(); S.add(room);
  w = new Char('W', VIDEO.ella); m = new Char('M', VIDEO.el); S.add(w.g, m.g);
  iniciarMetros(); await cargarLetra2d();
  await escenario(); await Promise.all(PENDIENTES);
  for (const o of PIEZAS) { const q = new T.Box3().setFromObject(o).getSize(v3(0, 0, 0)); o.userData.lugar = !GENTE.some((p) => p.marco === o) && Math.max(q.x, q.z) > 2.5; }
  for (const o of PIEZAS) if (o.userData.rapida) rematar(o);
  if (VIDEO.foto) for (const o of PIEZAS) pz.gastar(o, { nivel: (VIDEO.foto.desgaste ?? 1) * (o.userData.rapida ? 1.3 : 1) }); // con la foto, casa, objetos y ropa salen usados
  if (VIDEO.acabado !== false) { ACABADO = crearAcabado(R, W, H); ACABADO.preparar(S, S2); }
  SUB = await crearSubtitulos({ X, voz: VO, ...VIDEO.subtitulos }); CAPS = SUB.grupos;
  const porId = Object.fromEntries(VO.lines.map((l) => [l.id, l]));
  const limpia = (s) => s.toLowerCase().replace(/[^a-záéíóúñü]/g, '');
  /** Segundo en que la voz dice una palabra: at(3), at(3, 'casi'), at(8, 'o', 2). */
  const at = (parte, k = 0, veces = 1) => {
    const l = porId[`beat_${String(parte).padStart(2, '0')}`];
    if (typeof k === 'number') return l.words[k][1];
    let n = 0;
    for (const x of l.words) if (limpia(x[0]) === k && ++n === veces) return x[1];
    throw new Error(`No está «${k}» en la parte ${parte}`);
  };
  const add = (t, f) => shots.push([Math.max(0, t - .05), f]);
  planos({ at, add });
  shots.sort((a, b) => a[0] - b[0]);
  window.irAFrame = (f, fps) => window.frame(f / fps, 0);
  window.duracion = VO.dur;
  window.__VIDEOCODE_LISTO__ = true;
}

/** El plano pasa en un lugar hecho deprisa: el fondo se desenfoca antes, se apaga y la luz se queda en quien actúa. */
let RAPIDO = false;
/** Remate de una pieza hecha deprisa: cantos que cogen luz, facetas suaves, materiales con cuerpo y sombra. Lo que ya venía bien no se toca. */
function rematar(raiz) {
  const cambiados = new Map(), caja = new T.Box3(), q = v3(0, 0, 0), c = v3(0, 0, 0);
  const material = (m) => { if (!m || m.transparent || m.toneMapped === false || m.isShaderMaterial || m.isMeshPhysicalMaterial) return m; if (cambiados.has(m)) return cambiados.get(m); let n = m;
    if (m.isMeshBasicMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial) n = new T.MeshStandardMaterial({ color: m.color, map: m.map, vertexColors: m.vertexColors, side: m.side, roughness: .68 }); else if (m.isMeshStandardMaterial && !m.roughnessMap && !m.metalness && m.roughness > .97) n.roughness = .8;
    n.flatShading = false; n.needsUpdate = true; cambiados.set(m, n); return n; };
  raiz.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return; if (Array.isArray(o.material) || o.material?.colorWrite === false) return; /* una marca invisible sigue invisible */ const brilla = o.material?.toneMapped === false, vidrio = o.material?.transparent; o.material = material(o.material); if (!brilla && !vidrio) o.castShadow = o.receiveShadow = true;
    const g = o.geometry, p = g.parameters; if (g.type !== 'BoxGeometry' || !p || o.material.map || (p.widthSegments || 1) > 1) return; caja.setFromBufferAttribute(g.attributes.position); caja.getSize(q); caja.getCenter(c); const menor = Math.min(q.x, q.y, q.z);
    if (Math.abs(q.x - p.width) + Math.abs(q.y - p.height) + Math.abs(q.z - p.depth) > 1e-4 || menor < .004) return; o.geometry = new CajaRedonda(q.x, q.y, q.z, 3, Math.min(.014, menor * .3)).translate(c.x, c.y, c.z);
  });
}
/** Dibuja el mundo 3D del plano. `acabado: false` en VIDEO vuelve a la luz sencilla. */
let ACABADO = null, CARAS = [], SUB = null;
/** Lo que se mira dentro de una pieza: letreros (textura dibujada sobre algo plano) y lo que brilla (llamas, luces, pantallas). Se busca una vez por pieza. */
const IMPORTA = new WeakMap();
const importanDe = (raiz) => { if (!IMPORTA.has(raiz)) { const l = []; raiz.traverse((o) => { const m = o.material; if (!o.isMesh || !m || Array.isArray(m) || m.colorWrite === false) return; const letrero = m.map?.isCanvasTexture && /^(Plane|Shape)/.test(o.geometry.type); if (letrero || m.toneMapped === false) l.push([o, letrero ? 4 : 2]); }); IMPORTA.set(raiz, l); } return IMPORTA.get(raiz); };
const seEnciende = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
/** Qué hay en el cuadro en el segundo t, para que los subtítulos busquen sitio: caras, textos y objetos, en píxeles. */
function mirarPlano(t) {
  const n = planoEn(t), corte = shots[n + 1]?.[0] ?? VO.dur; conPasado(n, shots[n], t);
  ROTULOS.length = 0; if (AL.f) AL.f(); const textos = ROTULOS.map((r) => ({ x: r.x, y: r.y, w: r.an, h: r.al, peso: 15 })), titulo = Math.max(0, ...textos.filter((c) => c.y < 600).map((c) => c.y + c.h)), nada = { cajas: textos, cabezas: [], camara: null, corte, titulo }; ROTULOS.length = 0;
  if (MUNDO?.svg) return nada; if (MITADES) return { ...nada, linea: MITADES.corte === 'filas' ? H * MITADES.linea : 0 };
  const K = CA(); (MUNDO === 'm' ? S2 : S).updateMatrixWorld(true); K.updateMatrixWorld(); K.matrixWorldInverse.copy(K.matrixWorld).invert();
  const caja = (c) => ({ x: c.x - c.r, y: c.y - c.r, w: 2 * c.r, h: 2.4 * c.r, peso: 15 }); if (MUNDO !== 'm') return { ...nada, cajas: [...textos, ...[w, m].filter((c) => c.g.visible).map(caraEn).filter(Boolean).map(caja)] };
  const px = (p) => { const q = p.clone().project(K); return [540 + q.x * 540, 960 - q.y * 960]; }, cosas = PIEZAS.filter((o) => o.visible && !GENTE.some((p) => p.marco === o));
  const cabezas = GENTE.filter((p) => p.marco.visible && p.cabeza.visible).map((p) => { const c = p.cabeza.getWorldPosition(v3(0, 0, 0)), hondo = -c.clone().applyMatrix4(K.matrixWorldInverse).z, radio = p.ficha.R * (p.ficha.esc || 1) * p.grupo.scale.y * 1.35, [x, y] = px(c); return { x, y, hondo, radio, r: radio * 960 / (hondo * Math.tan(K.fov * Math.PI / 360)) }; }).filter((c) => c.x > -100 && c.x < 1180 && c.y > -200 && c.y < 2000 && c.hondo > 0);
  const cajaDe = (o) => { const b = new T.Box3().setFromObject(o); if (b.isEmpty()) return null; const l = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => v3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); if (l.some((p) => p.clone().applyMatrix4(K.matrixWorldInverse).z > -K.near)) return null; // rodea a la cámara
    const p = l.map(px), x = p.map((q) => q[0]), y = p.map((q) => q[1]); return { x: Math.min(...x), y: Math.min(...y), w: Math.max(...x) - Math.min(...x), h: Math.max(...y) - Math.min(...y) }; };
  const objetos = cosas.filter((o) => !o.userData.interior).flatMap((o) => { const c = cajaDe(o); return !c || (o.userData.lugar && c.w >= 800) ? [] : [{ ...c, peso: 1.5 }]; });
  const importan = cosas.flatMap((o) => importanDe(o).flatMap(([q, peso]) => { const c = seEnciende(q) && cajaDe(q); return c && c.w > 40 && c.w < 700 && c.h > 30 && c.h < 600 ? [{ ...c, peso }] : []; }));
  /** ¿Hay aire entre la cámara y d metros en esos puntos, sin contar a la gente? */
  const libre = (xs, y, d) => { const R3 = new T.Raycaster(); R3.camera = K; return xs.every((x) => { R3.setFromCamera(new T.Vector2(x / 540 - 1, 1 - y / 960), K); R3.far = d * 1.03 / Math.max(.2, R3.ray.direction.dot(K.getWorldDirection(v3(0, 0, 0)))); return !R3.intersectObjects(cosas, true).some((h) => { for (let o = h.object; o; o = o.parent) if (!o.visible) return false; return true; }); }); };
  return { cajas: [...cabezas.map(caja), ...textos, ...objetos, ...importan], cabezas, camara: K, corte, titulo, libre };
}
/** `foto: {}` en VIDEO: acabado de fotografía. La ventana de luz sale sola si quien actúa (o el centro del plano) está dentro de una casa. */
const fotoDe = () => { const L = VIDEO.foto && fotografiaDe(FOTO_PLANO); return L ? { ...fotoBase(), look: L, ...L.foto } : fotoBase(); };
const fotoBase = () => { if (!VIDEO.foto || VIDEO.foto.ventana !== undefined) return VIDEO.foto; const p = CARAS[0] || luces2.sol.target.position; return { ...VIDEO.foto, ventana: PIEZAS.some((o) => { const c = o.visible && o.userData.interior; if (!c) return false; const q = o.worldToLocal(p.clone()); return q.x > c[0] && q.x < c[2] && q.z > c[1] && q.z < c[3]; }) }; };
const hondo = (C, o) => -o.getWorldPosition(v3(0, 0, 0)).applyMatrix4(C.matrixWorldInverse).z;
const esconder = (lista) => { const antes = lista.map((o) => o.visible); for (const o of lista) o.visible = false; return () => lista.forEach((o, i) => { o.visible = antes[i]; }); };
async function pintar(c, t = 0) {
  if (!ACABADO) { R.render(MUNDO ? S2 : S, c); return; }
  c.matrixWorldInverse.copy(c.matrixWorld).invert(); SUB.mundo(t, c);
  if (MUNDO) { // nítido hasta lo último que actúa; detrás, el lugar se va desenfocando
    const ve = PIEZAS.filter((o) => o.visible), fondo = (o) => o.userData.lugar && !o.userData.enfocado, lugares = ve.filter(fondo), resto = ve.filter((o) => !fondo(o)), f = S2.background, { sol, lamp } = luces2;
    const clave = JSON.stringify([f.isTexture ? f.uuid : f.getHex(), sol.position.clone().sub(sol.target.position).toArray().map((v) => +v.toFixed(2)), sol.color.getHex(), sol.intensity, lamp.intensity, lugares.map((o) => [o.id, ...o.position.toArray(), o.rotation.y])]);
    await ACABADO.dibujar(S2, c, { foto: fotoDe(), caras: CARAS, t, sol, hemi: S2.children.find((o) => o.isHemisphereLight), lugar: { clave, centro: [0, 1.1, .5], soloLugar: () => esconder(resto) }, desde: Math.max(.5, ...resto.map((o) => hondo(c, o) + (o.userData.enfocado || 0))) + (RAPIDO ? .3 : .45) + NITIDO, foco: ENFOQUE, barre: BARRE, ...(RAPIDO ? { tramo: 2.6, borroso: 10, apaga: .62 } : { tramo: 5 }) }); return;
  }
  const actores = [w, m].filter((q) => q.g.visible), clave = `dos ${room.visible} ${S.background.isTexture ? S.background.uuid : S.background.getHex()} ${key.position.toArray()} ${key.intensity}`;
  await ACABADO.dibujar(S, c, { foto: VIDEO.foto, t, sol: key, hemi, separa: .3, radio: 1.1, rebote: .55, lugar: { clave, centro: [0, 0, 3], soloLugar: () => esconder(S.children.filter((o) => !o.isLight && o !== room)) }, desde: actores.length ? Math.max(...actores.map((q) => hondo(c, q.g))) + 2.5 : 1e3, tramo: 22 });
}

/** La marca del dueño en objetos del video: la elige una página y todas la ponen (dibujar.mjs). Planos 2D: no hay dónde. */
const estampador = (opciones) => {
  const gente = new Set([...GENTE.map((p) => p.marco), w.g, m.g]);
  return crearEstampador({ escena: () => (MUNDO === 'm' ? S2 : S), camara: () => CA(), sellos: sellosEn(), excluir: (o) => gente.has(o), irA: (t) => conPasado(planoEn(t), shots[planoEn(t)], t), ...opciones });
};
window.elegirMarca = (opciones) => {
  const momentos = shots.flatMap(([ini], i) => { const fin = Math.min(shots[i + 1]?.[0] ?? VO.dur, VO.dur); return fin - ini < .2 ? [] : [.12, .5, .9].map((k) => ini + (fin - ini) * k); })
    .filter((t) => { conPasado(planoEn(t), shots[planoEn(t)], t); return !MUNDO?.svg; });
  return estampador(opciones).elegir(momentos);
};
window.ponerMarca = (elegidos, opciones) => estampador(opciones).poner(elegidos);

const planoEn = (t) => { let n = 0; shots.forEach((s, i) => { if (t >= s[0] - 1e-4) n = i; }); return n; };
/** Para dibujar.mjs: fotogramas exactos y código de cada plano, y la voz que usan los subtítulos y las bocas. */
window.planosDelVideo = () => {
  const lista = shots.map(([inicio, f]) => ({ inicio, codigo: f.toString(), desde: 0, hasta: 0 }));
  for (let f = 0, antes = -1; f < Math.floor(VO.dur * 30); f++) { const n = planoEn(f / 30); if (n !== antes) lista[n].desde = f; lista[n].hasta = f + 1; antes = n; }
  const gl = R.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info');
  return { planos: lista, grafica: gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER), voz: { subtitulos: CAPS.map((g) => ({ palabras: g, fin: g.end })), volumen: VO.env, partes: VO.lines, dur: VO.dur } };
};
/** El cuadro que se acaba de dibujar, en miniatura, para saber si sigue viéndose igual. */
window.testigo = (w = 54, h = 96) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(O, 0, 0, w, h);
  let s = ''; x.getImageData(0, 0, w, h).data.forEach((v, i) => { if (i % 4 < 3) s += String.fromCharCode(v); }); return btoa(s);
};

window.frame = async (t, q = .92) => {
  if (SUB.preparar(t, mirarPlano, S2, VO.dur)) RELOJ.plano = -1; // miró otros momentos: las telas vuelven a contar desde el inicio del plano
  const s = shots[planoEn(t)];
  conPasado(planoEn(t), s, t);
  if (MUNDO?.svg) X.drawImage(await imagen(MUNDO.svg), 0, 0, W, H);
  else if (MITADES) {
    for (MITAD = 0; MITAD < 2; MITAD++) { if (MITAD) conPasado(planoEn(t), s, t); const c = CA(); c.updateMatrixWorld(); await pintar(c, t); const q = franja(); if (q.w > 0 && q.h > 0) X.drawImage(R.domElement, q.sx, q.sy, q.w, q.h, q.x, q.y, q.w, q.h); }
    MITAD = 0; const { corte, linea } = MITADES, L = (corte === 'filas' ? H : W) * linea; X.fillStyle = '#10141a'; X.fillRect(...(corte === 'filas' ? [0, L - 9, W, 18] : [L - 9, 0, 18, H])); X.fillStyle = '#ffd23f'; X.fillRect(...(corte === 'filas' ? [0, L - 4, W, 8] : [L - 4, 0, 8, H]));
  } else { const c = CA(); c.updateMatrixWorld(); await pintar(c, t); X.drawImage(R.domElement, 0, 0); }
  const g = X.createRadialGradient(540, 900, 700, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  if (AL.f) AL.f(); SUB.pantalla(t);
  return q ? O.toDataURL('image/jpeg', q) : 0;
};
