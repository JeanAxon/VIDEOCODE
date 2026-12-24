// El cajero, la repisa con la cartera, la calle al atardecer y la foto que lleva en la cartera.
import * as THREE from 'three';
import { V3, mate, malla, caja, lienzo } from './piezas.js';
import { crearPersona } from './persona.js';

const F = 'SoraMuestra, sans-serif';
const VERDE = '#1d5a4c'; const CREMA = '#f6ead2'; const AMBAR = '#f7b23c';

function pantallas() {
  const base = (g, w, h, fondo) => { g.fillStyle = fondo; g.fillRect(0, 0, w, h); g.textAlign = 'center'; };
  const hoja = (pintar) => lienzo(1024, 720, pintar);
  return {
    hola: hoja((g, w, h) => { base(g, w, h, CREMA); g.fillStyle = VERDE; g.font = `800 118px ${F}`; g.fillText('INSERTA', w / 2, 300); g.fillText('TU TARJETA', w / 2, 440); g.fillStyle = AMBAR; g.beginPath(); g.moveTo(w / 2 + 70, 520); g.lineTo(w / 2 + 170, 585); g.lineTo(w / 2 + 70, 650); g.fill(); g.fillRect(w / 2 - 150, 562, 230, 46); }),
    clave: hoja((g, w, h) => { base(g, w, h, CREMA); g.fillStyle = VERDE; g.font = `800 128px ${F}`; g.fillText('TU CLAVE', w / 2, 270); for (let i = 0; i < 4; i += 1) { g.beginPath(); g.roundRect(142 + i * 190, 360, 160, 190, 28); g.fill(); } g.fillStyle = AMBAR; for (let i = 0; i < 4; i += 1) { g.beginPath(); g.arc(222 + i * 190, 455, 36, 0, 7); g.fill(); } }),
    no: hoja((g, w, h) => { base(g, w, h, '#a8321f'); g.fillStyle = '#fff6e6'; g.font = `800 190px ${F}`; g.fillText('NO', w / 2, 300); g.font = `800 122px ${F}`; g.fillText('DISPONIBLE', w / 2, 470); g.fillRect(162, 550, 700, 18); }),
  };
}

export function crearTarjeta() {
  const g = new THREE.Group(); const w = 0.17; const h = 0.108;
  g.add(caja(w, 0.0035, h, mate('#e9a52d', { roughness: 0.35, clearcoat: 0.7 }), 0, 0, 0, 0.0016));
  const cara = lienzo(710, 450, (c, W, H) => {
    const d = c.createLinearGradient(0, 0, W, H); d.addColorStop(0, '#f8c04a'); d.addColorStop(1, '#e08d1f'); c.fillStyle = d; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.arc(600, 60, 260, 0, 7); c.fill();
    c.fillStyle = '#fbe7b4'; c.beginPath(); c.roundRect(54, 120, 116, 88, 16); c.fill(); c.strokeStyle = '#a8741a'; c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(54, 164); c.lineTo(170, 164); c.moveTo(112, 120); c.lineTo(112, 208); c.stroke();
    c.fillStyle = '#3a2208'; c.font = `800 62px ${F}`; c.fillText('•••• 4821', 54, 318); c.font = `800 50px ${F}`; c.fillText('TU NOMBRE', 54, 398);
  });
  for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.985, h * 0.975), mate('#ffffff', { map: cara, roughness: 0.35, clearcoat: 0.6 })); p.rotation.set(-s * Math.PI / 2, 0, 0); p.position.y = s * 0.0021; g.add(p); }
  return g;
}

/** Retrata a papá e hijo dos veces: juntos, y con el lugar de papá recortado en papel. */
function retratar(render, entorno) {
  const esc = new THREE.Scene(); esc.environment = entorno; esc.environmentIntensity = 0.45;
  const jardin = lienzo(256, 320, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#e08a3a'); d.addColorStop(0.55, '#c9a045'); d.addColorStop(1, '#3f6a35'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.filter = 'blur(6px)'; g.fillStyle = '#4c7f3c'; for (let i = 0; i < 9; i += 1) { g.beginPath(); g.arc(i * 34, 250 + (i % 3) * 14, 40, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,240,200,.7)'; g.beginPath(); g.arc(200, 60, 30, 0, 7); g.fill(); });
  const telon = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.2), new THREE.MeshBasicMaterial({ map: jardin })); telon.position.set(0, 1.5, -1.2); esc.add(telon);
  const papa = crearPersona({ canas: true, pelo: '#e4ded4', ropa: '#1f6e5c', camiseta: '#fbf3e2', piel: '#bd7d56' }); papa.grupo.position.set(-0.19, 0.0, 0.05); papa.grupo.rotation.y = 0.14; papa.cuello.rotation.z = -0.10; papa.actuar({ pena: 0, abre: 0.66 });
  const hijo = crearPersona(); hijo.grupo.position.set(0.21, 0.0, -0.05); hijo.grupo.rotation.y = -0.16; hijo.cuello.rotation.z = 0.12; hijo.actuar({ pena: 0, abre: 0.72 });
  for (const x of [papa, hijo]) for (const b of x.brazos) b.poner({ m: V3(b.s * 0.25, 0.80, 0.1), dedos: V3(0, -1, 0.1), dorso: V3(b.s, 0, 0) });
  const sol = new THREE.DirectionalLight(0xffe6bd, 2.6); sol.position.set(-1.5, 3, 3); esc.add(papa.grupo, hijo.grupo, sol);
  const cam = new THREE.PerspectiveCamera(24, 0.86, 0.1, 20); cam.position.set(0, 1.56, 2.35); cam.lookAt(0, 1.50, 0);
  const tomar = () => { const rt = new THREE.WebGLRenderTarget(860, 1000, { type: THREE.HalfFloatType, samples: 4 }); render.setRenderTarget(rt); render.clear(); render.render(esc, cam); render.setRenderTarget(null); return rt.texture; };
  const juntos = tomar();
  const papel = new THREE.MeshBasicMaterial({ color: '#fff4dc', side: THREE.DoubleSide }); papa.grupo.traverse((o) => { if (o.isMesh) o.material = papel; });
  return { juntos, sinPapa: tomar() };
}

export function crearLugar(render, entorno) {
  const g = new THREE.Group(); const frente = new THREE.Group(); const calle = new THREE.Group(); const repisa = new THREE.Group(); g.add(frente, calle, repisa);
  const mVerde = mate(VERDE, { roughness: 0.42, clearcoat: 0.35 }); const mCrema = mate(CREMA, { roughness: 0.55 }); const metal = new THREE.MeshStandardMaterial({ color: '#cfc8ba', roughness: 0.28, metalness: 0.85 }); const negro = mate('#171310', { roughness: 0.5 });

  // fachada
  const estuco = lienzo(512, 512, (c, w, h) => { c.fillStyle = '#e7b978'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i += 1) { const a = (i * 97.13) % w; const b = (i * 53.71 + (i % 13) * 31) % h; c.fillStyle = i % 2 ? 'rgba(255,236,200,.10)' : 'rgba(140,80,30,.08)'; c.beginPath(); c.arc(a, b, 3 + (i % 7), 0, 7); c.fill(); } }); estuco.wrapS = estuco.wrapT = THREE.RepeatWrapping; estuco.repeat.set(4, 3);
  frente.add(caja(6, 4, 0.2, mate('#ffffff', { map: estuco, roughness: 0.95 }), 0, 2, -0.16, 0.01), caja(6, 0.7, 0.06, mVerde, 0, 0.35, -0.05, 0.01), caja(6, 0.05, 0.09, mCrema, 0, 0.72, -0.05, 0.01));
  // cuerpo del cajero
  frente.add(caja(1.06, 1.06, 0.16, mVerde, 0, 0.53, 0.0, 0.03), caja(1.06, 0.92, 0.12, mVerde, 0, 1.50, -0.01, 0.05), caja(0.98, 0.62, 0.03, mCrema, 0, 1.44, 0.052, 0.025));
  const letrero = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.17), new THREE.MeshBasicMaterial({ map: lienzo(1176, 204, (c, w, h) => { c.fillStyle = AMBAR; c.fillRect(0, 0, w, h); c.fillStyle = '#2b1706'; c.font = `800 150px ${F}`; c.textAlign = 'center'; c.fillText('CAJERO', w / 2, 156); }) })); letrero.material.color.setScalar(1.25); letrero.position.set(0, 1.86, 0.092); frente.add(caja(1.04, 0.22, 0.14, mVerde, 0, 1.86, 0.02, 0.03), letrero);
  const tx = pantallas();
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.394), new THREE.MeshBasicMaterial({ map: tx.hola })); pantalla.position.set(-0.155, 1.485, 0.079); frente.add(caja(0.61, 0.445, 0.03, negro, -0.155, 1.485, 0.062, 0.02), pantalla);
  // lector de tarjeta
  const luz = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.4, 1.1) })); luz.position.set(0.325, 1.418, 0.098);
  frente.add(caja(0.235, 0.13, 0.05, negro, 0.325, 1.38, 0.075, 0.02), caja(0.175, 0.014, 0.03, metal, 0.325, 1.38, 0.096, 0.004), luz);
  // salida de billetes
  frente.add(caja(0.56, 0.075, 0.03, metal, -0.155, 1.195, 0.07, 0.012), caja(0.48, 0.026, 0.03, negro, -0.155, 1.195, 0.079, 0.006));

  // repisa: teclado, bandeja iluminada y cartera
  repisa.add(caja(1.10, 0.05, 0.44, mCrema, 0, 1.055, 0.22, 0.018));
  const boton = new THREE.BoxGeometry(0.034, 0.012, 0.026); const mBot = mate('#efe7d8', { roughness: 0.4 });
  repisa.add(caja(0.19, 0.014, 0.17, negro, -0.40, 1.085, 0.17, 0.006)); for (let i = 0; i < 12; i += 1) repisa.add(malla(boton, i === 11 ? mate('#2f9a68') : i === 9 ? mate('#d8452c') : mBot, -0.452 + (i % 3) * 0.052, 1.097, 0.113 + Math.floor(i / 3) * 0.038));
  const bandeja = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.17), new THREE.MeshBasicMaterial({ map: lienzo(512, 240, (c, w, h) => { const d = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); d.addColorStop(0, '#ffd98a'); d.addColorStop(1, '#c9781d'); c.fillStyle = d; c.fillRect(0, 0, w, h); }) })); bandeja.rotation.x = -Math.PI / 2; bandeja.position.set(-0.08, 1.0815, 0.17);
  repisa.add(bandeja); for (const [w, d, x, z] of [[0.40, 0.02, -0.08, 0.075], [0.40, 0.02, -0.08, 0.265], [0.02, 0.19, -0.27, 0.17], [0.02, 0.19, 0.11, 0.17]]) repisa.add(caja(w, 0.03, d, metal, x, 1.09, z, 0.008));

  // cartera abierta con la foto arriba y las ranuras de tarjetas abajo
  const cartera = new THREE.Group(); const cuero = mate('#7a4526', { roughness: 0.55, clearcoat: 0.2 }); const cueroB = mate('#925733', { roughness: 0.6 });
  cartera.add(caja(0.150, 0.010, 0.152, cuero, 0, 0.005, -0.078, 0.005), caja(0.150, 0.010, 0.124, cuero, 0, 0.005, 0.064, 0.005), caja(0.146, 0.006, 0.02, cuero, 0, 0.004, 0, 0.003));
  const fotos = retratar(render, entorno); const plano = (map, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.118, 0.137), new THREE.MeshBasicMaterial({ map, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.set(0, y, -0.079); return m; };
  const marco = caja(0.127, 0.002, 0.146, mate('#fff8ea', { roughness: 0.6 }), 0, 0.0108, -0.079, 0.001); const sin = plano(fotos.sinPapa, 0.0123); const con = plano(fotos.juntos, 0.0127); con.renderOrder = 2; sin.renderOrder = 1; cartera.add(marco, sin, con);
  for (let i = 0; i < 3; i += 1) cartera.add(caja(0.132, 0.004, 0.10 - i * 0.026, i % 2 ? cuero : cueroB, 0, 0.0115 + i * 0.0032, 0.070 + i * 0.012, 0.002));
  cartera.position.set(0.31, 1.081, 0.285); cartera.scale.setScalar(1.12); repisa.add(cartera);

  // calle al atardecer (se ve desde el cajero)
  const fondo = lienzo(1080, 1440, (c, w, h) => {
    const d = c.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#6a3f6b'); d.addColorStop(0.35, '#d9694f'); d.addColorStop(0.56, '#f8b765'); d.addColorStop(0.7, '#8c5a4c'); d.addColorStop(1, '#4c3432'); c.fillStyle = d; c.fillRect(0, 0, w, h); c.filter = 'blur(11px)';
    const casas = [[0, 430, 210, '#7d3f3d'], [190, 520, 190, '#a8573f'], [370, 590, 150, '#8a4a48'], [610, 560, 170, '#9b5341'], [760, 470, 180, '#74403f'], [920, 400, 170, '#8f4b3e']];
    for (const [x, y, a, col] of casas) { c.fillStyle = col; c.fillRect(x, y, a, 1000 - y); c.fillStyle = '#ffdf97'; for (let i = 0; i < 2; i += 1) for (let j = 0; j < 4; j += 1) if ((i + j * 2 + x) % 3) c.fillRect(x + 32 + i * (a / 2 - 8), y + 50 + j * 98, 40, 54); }
    c.fillStyle = '#5b3f3e'; c.fillRect(0, 990, w, 450); c.filter = 'blur(7px)';
    for (let i = 0; i < 24; i += 1) { c.fillStyle = ['rgba(255,214,130,.62)', 'rgba(255,170,90,.5)', 'rgba(255,240,205,.5)'][i % 3]; c.beginPath(); c.arc((i * 193) % w, 860 + ((i * 71) % 190), 15 + (i % 4) * 8, 0, 7); c.fill(); }
  });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 7.2), new THREE.MeshBasicMaterial({ map: fondo })); f.rotation.y = Math.PI; f.position.set(0, 1.75, 5.2); calle.add(f);
  g.add(caja(8, 0.1, 9, mate('#b98f6d', { roughness: 0.8 }), 0, -0.05, 3.5, 0.01));
  return { grupo: g, frente, calle, repisa, bandeja,
    ver(estado) { pantalla.material.map = tx[estado]; }, borrarPapa(k) { con.material.opacity = 1 - k; }, luz };
}
