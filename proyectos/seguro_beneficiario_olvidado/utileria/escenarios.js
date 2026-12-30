// Los lugares de esta historia: la sala donde la póliza manda, la aseguradora, el recuerdo de hace 18 años,
// el pastel de aniversario y la cómoda con el cajón. En metros, suelo en y = 0, abiertos por delante (+z).
import * as T from 'three';
import { Obra } from '@libreria/casa3d/obra.js';
import { crearMateriales } from '@libreria/casa3d/materiales.js';

let MAT; const M = () => (MAT ??= crearMateriales()), PI = Math.PI, LETRA = 'system-ui, "Segoe UI", Roboto, sans-serif';
const cl = (v) => Math.max(0, Math.min(1, v));
const letra = (g, t, x, y, n, c, { ancho = 1e4, peso = 800, al = 'center' } = {}) => { g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.font = `${peso} ${n}px ${LETRA}`; g.fillText(t, x, y, ancho); };
const liso = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

/** Plano con un dibujo en lienzo; `redibujar()` vuelve a pintarlo. */
function lienzo(padre, w, h, [x, y, z], pintar, { px = 720, vivo = false, rz = 0 } = {}) {
  const l = document.createElement('canvas'); l.width = px; l.height = Math.round(px * h / w);
  const g = l.getContext('2d'); pintar(g, l.width, l.height);
  const map = new T.CanvasTexture(l); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const o = new T.Mesh(new T.PlaneGeometry(w, h), vivo ? new T.MeshBasicMaterial({ map, toneMapped: false, transparent: true }) : new T.MeshStandardMaterial({ map, roughness: 0.85, transparent: true }));
  o.position.set(x, y, z); o.rotation.z = rz; padre.add(o);
  return { malla: o, redibujar(f = pintar) { g.clearRect(0, 0, l.width, l.height); f(g, l.width, l.height); map.needsUpdate = true; } };
}

/** Hoja de póliza gigante sobre un caballete: el nombre escrito manda. poner({ nombre, tachado, sello, candado, segunda, lupa }). familia: documento */
export function crearPoliza({ titulo = 'PÓLIZA DE VIDA', color = '#1f4e79', ancho = 0.9 } = {}) {
  const G = new T.Group(), O = new Obra(M()), alto = ancho * 1.28, y0 = 0.42, cy = y0 + alto / 2;
  for (const s of [-1, 1]) O.caja('madera', [0.05, y0 + alto * 0.92, 0.05], [s * ancho * 0.4, 0, -0.07], '#6b4426');
  O.caja('madera', [ancho * 1.02, 0.05, 0.12], [0, y0 - 0.05, 0.0], '#7a4f2c').caja('madera', [ancho + 0.05, alto + 0.05, 0.03], [0, y0 - 0.02, -0.035], '#8a5a34');
  G.add(O.cerrar('caballete'));
  let est = {}, clave = '';
  const pintar = (g, w, h) => {
    const { nombre = 'MARTA', tachado = 0, sello = 0, segunda = 0, nuevo = 'LUCÍA' } = est;
    liso(g, 0, 0, w, h, '#f4f0e4'); liso(g, 0, 0, w, h * 0.15, color);
    letra(g, titulo, w / 2, h * 0.078, h * 0.062, '#ffffff', { ancho: w * 0.92 });
    for (let i = 0; i < 4; i += 1) liso(g, w * 0.08, h * (0.20 + i * 0.045), w * (i === 3 ? 0.5 : 0.84), h * 0.014, '#c9c2b0');
    liso(g, w * 0.05, h * 0.41, w * 0.9, h * 0.34, '#fff7d6'); g.strokeStyle = '#d9a21b'; g.lineWidth = 8; g.strokeRect(w * 0.05, h * 0.41, w * 0.9, h * 0.34);
    letra(g, 'QUIÉN COBRA:', w / 2, h * 0.465, h * 0.05, '#4a4436');
    const cambiado = tachado > 0.55;
    letra(g, nombre, w / 2, h * (cambiado ? 0.55 : 0.60), h * (cambiado ? 0.085 : 0.15), cambiado ? '#9a8f86' : '#b3201f', { ancho: w * 0.84, peso: 900 });
    liso(g, w * 0.12, h * (cambiado ? 0.595 : 0.69), w * 0.76, cambiado ? 0 : 6, '#4a4436');
    if (tachado > 0.02) { g.strokeStyle = '#b3201f'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * 0.2, h * (cambiado ? 0.552 : 0.60)); g.lineTo(w * 0.2 + w * 0.6 * cl(tachado / 0.55), h * (cambiado ? 0.546 : 0.594)); g.stroke(); }
    if (cambiado) letra(g, nuevo, w / 2, h * 0.665, h * 0.125 * (0.7 + 0.3 * cl((tachado - 0.55) / 0.45)), '#1f7a45', { ancho: w * 0.84, peso: 900 });
    if (segunda > 0.3) { liso(g, w * 0.05, h * 0.775, w * 0.9, h * 0.085, '#dff0e2'); letra(g, 'DESPUÉS: SU HIJA', w / 2, h * 0.82, h * 0.052, '#1f7a45', { ancho: w * 0.86, peso: 900 }); }
    else for (let i = 0; i < 2; i += 1) liso(g, w * 0.08, h * (0.79 + i * 0.045), w * 0.84, h * 0.014, '#c9c2b0');
    letra(g, 'Firma:  Ernesto', w * 0.08, h * 0.925, h * 0.042, '#22324a', { al: 'left', peso: 600 });
    if (sello > 0.02) { const k = 1 + 1.4 * (1 - cl(sello)); g.save(); g.globalAlpha = cl(sello * 1.6); g.translate(w * 0.72, h * 0.89); g.rotate(-0.22); g.scale(k, k); g.strokeStyle = '#1f7a45'; g.fillStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 12; g.beginPath(); g.rect(-w * 0.21, -h * 0.042, w * 0.42, h * 0.084); g.fill(); g.stroke(); letra(g, 'CAMBIADO', 0, 4, h * 0.052, '#1f7a45', { ancho: w * 0.39, peso: 900 }); g.restore(); }
  };
  const hoja = lienzo(G, ancho, alto, [0, cy, 0.0], pintar, { vivo: true });
  // candado que cae sobre el nombre
  const candado = new T.Group(), oro = new T.MeshStandardMaterial({ color: '#c99a2e', metalness: 0.75, roughness: 0.32 }), acero = new T.MeshStandardMaterial({ color: '#8f979f', metalness: 0.85, roughness: 0.28 });
  const cuerpo = new T.Mesh(new T.BoxGeometry(0.2, 0.17, 0.07), oro); cuerpo.castShadow = true; candado.add(cuerpo);
  const aro = new T.Mesh(new T.TorusGeometry(0.07, 0.018, 16, 40, PI), acero); aro.position.y = 0.085; candado.add(aro);
  const ojo = new T.Mesh(new T.CircleGeometry(0.022, 24), new T.MeshBasicMaterial({ color: '#2a2118' })); ojo.position.set(0, 0.005, 0.0365); candado.add(ojo);
  const raja = new T.Mesh(new T.PlaneGeometry(0.014, 0.05), ojo.material); raja.position.set(0, -0.028, 0.0365); candado.add(raja);
  G.add(candado);
  // lupa que recorre los renglones
  const lupa = new T.Group(), aroL = new T.Mesh(new T.TorusGeometry(0.13, 0.018, 16, 48), acero); lupa.add(aroL);
  const vidrio = new T.Mesh(new T.CircleGeometry(0.13, 40), new T.MeshBasicMaterial({ color: '#bfe3ff', transparent: true, opacity: 0.18 })); lupa.add(vidrio);
  const mango = new T.Mesh(new T.CylinderGeometry(0.024, 0.028, 0.2, 16), new T.MeshStandardMaterial({ color: '#4a2f1c', roughness: 0.55 })); mango.position.set(0.14, -0.14, 0); mango.rotation.z = PI / 4; lupa.add(mango);
  G.add(lupa);
  const api = {
    grupo: G,
    poner(e = {}) {
      const { t, ...resto } = e; est = resto;
      const k = JSON.stringify(resto, (_, v) => (typeof v === 'number' ? Math.round(v * 60) / 60 : v));
      if (k !== clave) { clave = k; hoja.redibujar(); }
      const c = cl(resto.candado || 0); candado.visible = c > 0.02; candado.position.set(ancho * 0.3, y0 + alto * 0.47 + (1 - c) * 0.55, 0.075); candado.scale.setScalar(1.1);
      const l = resto.lupa || 0; lupa.visible = l > 0.02; const p = cl(l); lupa.position.set(Math.sin(p * PI * 3) * ancho * 0.22, y0 + alto * (0.80 - 0.44 * p), 0.085);
      return api;
    },
  };
  return api.poner({});
}

/** Segunda hoja: la del ahorro para el retiro. familia: documento */
export function crearPolizaRetiro() { return crearPoliza({ titulo: 'AHORRO PARA EL RETIRO', color: '#6a3f86' }); }

/** Cuarto abierto por delante. */
function cuarto(G, { ancho = 11, fondo = 1.3, alto = 3.6, pared, zocalo, piso, suelo = 'duela' }) {
  const O = new Obra(M()), z0 = -fondo;
  O.losa(suelo, [ancho, 0.05, fondo + 5], [0, -0.05, z0 + (fondo + 5) / 2], piso).losa('estuco', [ancho, alto, 0.08], [0, 0, z0 - 0.04], pared).caja('madera', [ancho, 0.12, 0.03], [0, 0, z0 + 0.015], zocalo);
  G.add(O.cerrar('cuarto')); return z0;
}

function monedas(O, x, z, n) { for (let i = 0; i < n; i += 1) O.cilindro('laca', 0.07, 0.07, 0.022, [x + Math.sin(i * 2.3) * 0.012, i * 0.023, z + Math.cos(i * 1.7) * 0.012], '#e3b02c'); }

/** Sala de la póliza: fondo azul noche con foco redondo y pilas de monedas. familia: estudio */
export function crearSalaDinero() {
  const G = new T.Group(), z = cuarto(G, { pared: '#2b4560', zocalo: '#1c2d40', piso: '#8a5f3d' }), O = new Obra(M());
  lienzo(G, 2.6, 2.6, [0, 1.25, z + 0.006], (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,214,150,0.55)'); r.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }, { vivo: true, px: 256 });
  monedas(O, -1.0, -0.75, 9); monedas(O, -0.82, -0.62, 5); monedas(O, 1.02, -0.7, 12); monedas(O, 0.86, -0.55, 6);
  G.add(O.cerrar('monedas')); return G;
}

/** Aseguradora: mostrador a la derecha, letrero, archivero y planta. familia: oficina */
export function crearAseguradora({ letrero = 'ASEGURADORA', pared = '#d7e3e0' } = {}) {
  const G = new T.Group(), z = cuarto(G, { pared, zocalo: '#4d6b68', piso: '#b9a58a', suelo: 'loseta' }), O = new Obra(M());
  O.caja('madera', [0.62, 0.9, 0.9], [1.22, 0, -0.45], '#8a5a34').caja('laca', [0.74, 0.05, 1.0], [1.22, 0.9, -0.45], '#efe9dc');
  O.caja('mate', [0.2, 0.012, 0.28], [1.05, 0.95, -0.2], '#f7f4ec').cilindro('loza', 0.035, 0.038, 0.09, [1.3, 0.95, -0.1], '#2f6b6a');
  for (let i = 0; i < 4; i += 1) O.caja('laca', [0.5, 0.26, 0.4], [-1.4, 0.04 + i * 0.28, z + 0.22], i % 2 ? '#7f9491' : '#8ba19d').caja('cromo', [0.14, 0.025, 0.02], [-1.4, 0.2 + i * 0.28, z + 0.43], '#dfe4e6');
  O.cilindro('loza', 0.13, 0.1, 0.24, [-1.4, 1.16, z + 0.22], '#b5623c'); for (let i = 0; i < 9; i += 1) O.bola('mate', 0.09, [-1.4 + Math.cos(i * 2.1) * 0.11, 1.47 + (i % 3) * 0.08, z + 0.22 + Math.sin(i * 2.1) * 0.08], i % 2 ? '#4f8a4a' : '#66a35a', [0.7, 1.15, 0.7]);
  G.add(O.cerrar('aseguradora'));
  lienzo(G, 1.7, 0.34, [0, 1.84, z + 0.012], (g, w, h) => { liso(g, 0, 0, w, h, '#1f4e79'); letra(g, letrero, w / 2, h * 0.54, h * 0.56, '#ffffff', { ancho: w * 0.94 }); });
  return G;
}

/** El recuerdo de hace 18 años: pared sepia, hojas de calendario y el letrero. familia: estudio */
export function crearRecuerdo() {
  const G = new T.Group(), z = cuarto(G, { pared: '#c9a878', zocalo: '#6e4c2d', piso: '#9a7048' }), O = new Obra(M());
  for (const s of [-1, 1]) O.caja('madera', [0.5, 0.62, 0.04], [s * 1.05, 1.15, z + 0.02], '#6e4c2d').caja('mate', [0.42, 0.54, 0.02], [s * 1.05, 1.19, z + 0.045], '#efe0bd');
  G.add(O.cerrar('marcos'));
  lienzo(G, 1.25, 0.44, [0, 2.02, z + 0.012], (g, w, h) => { liso(g, 0, 0, w, h, '#fbf3df'); liso(g, 0, 0, w, h * 0.24, '#a8322e'); letra(g, 'HACE 18 AÑOS', w / 2, h * 0.64, h * 0.44, '#4a3320', { ancho: w * 0.92, peso: 900 }); });
  return G;
}

/** Pastel de aniversario con velas encendidas y dos copas. familia: comida */
export function crearPastel() {
  const G = new T.Group(), O = new Obra(M());
  O.cilindro('loza', 0.15, 0.16, 0.015, [0, 0, 0], '#f4f1ea').cilindro('mate', 0.12, 0.125, 0.085, [0, 0.015, 0], '#f3d7c4').cilindro('mate', 0.124, 0.124, 0.022, [0, 0.088, 0], '#b3445a');
  for (let i = 0; i < 5; i += 1) { const a = i * PI * 2 / 5; O.cilindro('mate', 0.006, 0.006, 0.06, [Math.cos(a) * 0.065, 0.11, Math.sin(a) * 0.065], '#f7e9a8'); }
  for (let i = 0; i < 10; i += 1) { const a = i * PI / 5; O.bola('mate', 0.014, [Math.cos(a) * 0.1, 0.115, Math.sin(a) * 0.1], '#c2263f'); }
  G.add(O.cerrar('pastel'));
  const fuego = new T.MeshBasicMaterial({ color: new T.Color('#ffb53a').multiplyScalar(2.2), toneMapped: false });
  const llamas = [...Array(5)].map((_, i) => { const a = i * PI * 2 / 5, f = new T.Mesh(new T.SphereGeometry(0.009, 12, 10), fuego); f.position.set(Math.cos(a) * 0.065, 0.183, Math.sin(a) * 0.065); f.scale.y = 1.9; G.add(f); return f; });
  return { grupo: G, poner({ t = 0 } = {}) { llamas.forEach((f, i) => { f.scale.y = 1.9 + Math.sin(t * 13 + i * 2) * 0.3; }); } };
}

/** Cómoda con el cajón abierto y la póliza vieja dentro. poner({ abierto: 0..1 }). familia: mueble */
export function crearComoda() {
  const G = new T.Group(), O = new Obra(M()), C = new Obra(M());
  O.caja('madera', [1.0, 0.86, 0.46], [0, 0.04, -0.05], '#8a5531').caja('madera', [1.08, 0.04, 0.52], [0, 0.9, -0.04], '#6f4225');
  for (const s of [-1, 1]) O.caja('madera', [0.07, 0.06, 0.07], [s * 0.45, 0, 0.12], '#4a2c18');
  for (let i = 0; i < 2; i += 1) O.caja('madera', [0.9, 0.22, 0.02], [0, 0.11 + i * 0.25, 0.19], '#9a6339').caja('cromo', [0.16, 0.022, 0.022], [0, 0.21 + i * 0.25, 0.21], '#d9b45a');
  G.add(O.cerrar('comoda'));
  C.caja('madera', [0.86, 0.02, 0.4], [0, 0, 0], '#c08a58').caja('madera', [0.9, 0.2, 0.025], [0, 0, 0.21], '#9a6339').caja('cromo', [0.16, 0.022, 0.022], [0, 0.1, 0.235], '#d9b45a');
  for (const s of [-1, 1]) C.caja('madera', [0.02, 0.14, 0.4], [s * 0.43, 0, 0], '#b07b4b');
  const cajon = new T.Group(); cajon.add(C.cerrar('cajon'));
  const hoja = lienzo(cajon, 0.56, 0.32, [0, 0.05, 0.02], (g, w, h) => { liso(g, 0, 0, w, h, '#efe6c9'); liso(g, 0, 0, w, h * 0.24, '#1f4e79'); letra(g, 'MI SEGURO', w / 2, h * 0.13, h * 0.16, '#fff'); letra(g, 'QUIÉN COBRA:', w / 2, h * 0.45, h * 0.13, '#4a4436'); letra(g, '¿ ?', w / 2, h * 0.75, h * 0.36, '#b3201f', { peso: 900 }); }, { vivo: true, px: 480 });
  hoja.malla.rotation.x = -PI / 2 + 0.5; hoja.malla.position.y = 0.11;
  cajon.position.set(0, 0.6, 0.0); G.add(cajon);
  const api = { grupo: G, poner({ abierto = 1 } = {}) { cajon.position.z = -0.02 + 0.34 * cl(abierto); return api; } };
  return api.poner({ abierto: 1 });
}

/** Rincón de casa: pared cálida, cuadro y lámpara de pie. familia: casa */
export function crearRincon() {
  const G = new T.Group(), z = cuarto(G, { pared: '#c8b39a', zocalo: '#6e4c2d', piso: '#8a5f3d' }), O = new Obra(M());
  O.caja('madera', [0.6, 0.46, 0.035], [-0.95, 1.55, z + 0.02], '#6e4c2d').caja('mate', [0.52, 0.38, 0.02], [-0.95, 1.59, z + 0.042], '#9fc4d8').bola('mate', 0.07, [-1.03, 1.83, z + 0.05], '#f4c86a', [1, 1, 0.2]).caja('mate', [0.52, 0.12, 0.012], [-0.95, 1.59, z + 0.055], '#6f9a5a');
  O.cilindro('laca', 0.16, 0.18, 0.03, [1.15, 0, z + 0.3], '#3a2c22').cilindro('cromo', 0.016, 0.016, 1.5, [1.15, 0.03, z + 0.3], '#b99a55').cilindro('tela', 0.15, 0.23, 0.26, [1.15, 1.5, z + 0.3], '#f3dfb4');
  G.add(O.cerrar('rincon')); return G;
}
