import * as T from 'three';

const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const caja = (g, [w, h, d], color, [x, y, z], o) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M(color, o)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
function letrero(texto, ancho, alto, fondo = '#f4efe2', tinta = '#222222') {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * alto / ancho);
  const x = c.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle';
  let tam = c.height * 0.7; do { x.font = `900 ${tam}px sans-serif`; tam -= 4; } while (x.measureText(texto).width > c.width * 0.9);
  x.fillText(texto, c.width / 2, c.height / 2);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  return new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshBasicMaterial({ map: tex }));
}

/** Medidor de temperatura de motor, alto, que se llena de azul a naranja. familia: rotulo */
export function crearMedidorMotor({ nombre = 'MOTOR' } = {}) {
  const g = new T.Group();
  caja(g, [0.62, 0.08, 0.3], '#33363d', [0, 0.04, 0]);
  caja(g, [0.46, 1.5, 0.08], '#e9e4d6', [0, 0.83, 0]);
  caja(g, [0.2, 1.24, 0.02], '#2a2d33', [0, 0.8, 0.045]);
  const nivel = caja(g, [0.16, 1.2, 0.03], '#3b8ee8', [0, 0.8, 0.055], { emissive: '#1b4f8c', emissiveIntensity: 0.5 });
  caja(g, [0.3, 0.025, 0.03], '#2f9e55', [0, 1.19, 0.07]);
  const rot = letrero(nombre, 0.46, 0.17); rot.position.set(0, 1.5, 0.045); g.add(rot);
  const pie = letrero(nombre, 0.46, 0.13); pie.position.set(0, 0.13, 0.16); g.add(pie);
  const frio = new T.Color('#3b8ee8'), caliente = new T.Color('#f08a24');
  const poner = (v) => { const k = Math.max(0.06, Math.min(1, v)); nivel.scale.y = k; nivel.position.y = 0.2 + 0.6 * k; nivel.material.color.copy(frio).lerp(caliente, k); nivel.material.emissive.copy(nivel.material.color).multiplyScalar(0.4); };
  poner(0.1);
  return { grupo: g, poner };
}

/** Depósito de aceite cortado: gotas de gasolina caen y el nivel sube y se aclara. familia: corte */
export function crearTanqueAceite() {
  const g = new T.Group();
  caja(g, [1.0, 0.06, 0.5], '#3a3d44', [0, 0.03, 0]);
  caja(g, [0.06, 0.6, 0.5], '#8b919c', [-0.5, 0.36, 0], { metalness: 0.7 });
  caja(g, [0.06, 0.6, 0.5], '#8b919c', [0.5, 0.36, 0], { metalness: 0.7 });
  caja(g, [0.94, 0.6, 0.04], '#5b606a', [0, 0.36, -0.23], { metalness: 0.5 });
  const aceite = caja(g, [0.94, 0.26, 0.4], '#2a1606', [0, 0.19, 0], { roughness: 0.15, metalness: 0.1 });
  const gas = letrero('GASOLINA', 0.42, 0.11, '#ffd84d', '#1c1e22'); gas.position.set(0, 1.47, 0.1); g.add(gas);
  const rot = letrero('ACEITE', 0.55, 0.14, '#1d1f24', '#f2c14e'); rot.position.set(0, 0.2, 0.26); g.add(rot);
  const tubo = caja(g, [0.16, 0.34, 0.16], '#9aa0aa', [0, 1.2, 0], { metalness: 0.8, roughness: 0.3 });
  tubo.name = 'piston';
  const gotas = [0, 1, 2, 3].map(() => { const s = new T.Mesh(new T.SphereGeometry(0.045, 16, 12), M('#ffe45e', { emissive: '#c9a20a', emissiveIntensity: 0.7 })); s.scale.y = 1.4; g.add(s); return s; });
  const oscuro = new T.Color('#2a1606'), aguado = new T.Color('#c99a3a');
  const poner = (t, mezcla) => {
    gotas.forEach((s, i) => { const f = (t * 0.9 + i / 4) % 1; s.position.set((i - 1.5) * 0.05, 1.0 - f * f * 0.66, 0.05); });
    const k = Math.max(0, Math.min(1, mezcla));
    aceite.scale.y = 1 + 0.55 * k; aceite.position.y = 0.06 + 0.13 * aceite.scale.y; aceite.material.color.copy(oscuro).lerp(aguado, k);
  };
  poner(0, 0);
  return { grupo: g, poner };
}

/** Cochera pegada a la casa, cortada: portón abierto a un lado y puerta que da a la cocina. familia: lugar */
export function crearCocheraCorte() {
  const g = new T.Group();
  caja(g, [9.6, 0.04, 4], '#8d8a83', [0.6, 0.02, -0.6]);
  caja(g, [5.6, 3, 0.15], '#c9bfa8', [-1.4, 1.5, -2.5]);
  caja(g, [4, 3, 0.15], '#e8d9b5', [3.4, 1.5, -2.5]);
  caja(g, [0.14, 0.9, 3.8], '#c9bfa8', [1.35, 2.55, -0.6]);
  caja(g, [0.14, 2.1, 0.9], '#c9bfa8', [1.35, 1.05, -2.0]);
  caja(g, [9.8, 0.16, 4.1], '#7a4a3a', [0.6, 3.08, -0.6]);
  caja(g, [0.2, 3, 0.2], '#8a8378', [-4.2, 1.5, 1.2]);
  caja(g, [0.2, 0.4, 3.8], '#b9b2a3', [-4.2, 2.8, -0.6]);
  const porton = letrero('PORTÓN ABIERTO', 1.7, 0.3, '#2f6f4f', '#ffffff'); porton.position.set(-3, 2.75, 1.25); g.add(porton);
  caja(g, [1.3, 0.9, 0.6], '#7b5134', [3.9, 0.45, -2.1]);
  caja(g, [1.0, 0.8, 0.06], '#9fd0e8', [3.4, 1.95, -2.4], { emissive: '#2c4c60', emissiveIntensity: 0.4 });
  return g;
}

/** Parabrisas con escarcha que un raspador va quitando. familia: corte */
export function crearParabrisas() {
  const g = new T.Group();
  caja(g, [1.4, 0.45, 0.3], '#22457a', [0, 0.45, 0.22]);
  caja(g, [1.3, 0.08, 0.12], '#1c1e22', [0, 1.02, 0]);
  caja(g, [1.3, 0.14, 0.2], '#27508c', [0, 1.93, 0]);
  caja(g, [0.09, 0.95, 0.12], '#27508c', [-0.66, 1.48, 0]);
  caja(g, [0.09, 0.95, 0.12], '#27508c', [0.66, 1.48, 0]);
  
  const vidrio = caja(g, [1.24, 0.84, 0.02], '#8fc3e6', [0, 1.46, -0.03], { transparent: true, opacity: 0.35, roughness: 0.05 });
  vidrio.castShadow = false;
  [-0.38, 0.14].forEach((x) => { const w = caja(g, [0.46, 0.028, 0.025], '#14161a', [x + 0.16, 1.11, 0.09]); w.rotation.z = 0.22; });
  caja(g, [0.26, 0.09, 0.05], '#14161a', [0, 1.79, 0.08]);
  caja(g, [1.5, 0.3, 0.4], '#27508c', [0, 0.82, 0.22], { metalness: 0.4, roughness: 0.3 });
  [-0.55, 0.55].forEach((x) => { const r = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.14, 28), M('#17181b')); r.rotation.z = Math.PI / 2; r.position.set(x, 0.2, 0.22); g.add(r); });
  const tiras = Array.from({ length: 12 }, (_, i) => { const m = new T.Mesh(new T.PlaneGeometry(0.105, 0.82), new T.MeshBasicMaterial({ color: i % 2 ? '#e4eef8' : '#f2f8ff' })); m.position.set(-0.568 + i * 0.1033, 1.46, 0.02); g.add(m); return m; });
  const raspador = new T.Group(); caja(raspador, [0.07, 0.34, 0.05], '#d8443a', [0, 0, 0]); caja(raspador, [0.2, 0.06, 0.06], '#222222', [0, 0.18, 0]); raspador.position.z = 0.07; g.add(raspador);
  const poner = (k) => {
    const x = -0.6 + 1.2 * Math.max(0, Math.min(1, k));
    tiras.forEach((m) => { m.visible = m.position.x > x; });
    raspador.position.x = x; raspador.position.y = 1.4 + 0.14 * Math.sin(k * 30);
  };
  poner(0);
  return { grupo: g, poner };
}

/** Asiento de carro con su cinturón cruzado que se abrocha. familia: objeto */
export function crearHebilla() {
  const g = new T.Group();
  caja(g, [0.5, 0.06, 0.4], '#3a3d44', [0, 0.03, 0]);
  caja(g, [0.2, 0.3, 0.2], '#54575f', [0, 0.2, 0]);
  caja(g, [0.8, 0.18, 0.6], '#8a5c3f', [0, 0.44, 0.05]);
  const espalda = caja(g, [0.74, 0.95, 0.16], '#8a5c3f', [0, 0.98, -0.2]); espalda.rotation.x = -0.08;
  caja(g, [0.56, 0.8, 0.05], '#a5714c', [0, 0.98, -0.1]).rotation.x = -0.08;
  caja(g, [0.34, 0.24, 0.14], '#8a5c3f', [0, 1.62, -0.24]);
  caja(g, [0.14, 0.11, 0.1], '#1c1e22', [0.34, 0.62, 0.22]); caja(g, [0.07, 0.04, 0.02], '#e0362c', [0.34, 0.69, 0.24], { emissive: '#801010', emissiveIntensity: 0.6 });
  const cinta = caja(g, [1, 0.085, 0.02], '#23252b', [0, 1, 0.2]);
  const lengua = caja(g, [0.11, 0.12, 0.04], '#d9dde3', [0, 0.65, 0.24], { metalness: 0.9, roughness: 0.2 });
  const rc = letrero('CINTURÓN', 0.62, 0.15, '#f2c14e', '#1c1e22'); rc.position.set(0, 1.92, -0.2); g.add(rc);
  const de = new T.Vector2(-0.34, 1.42), suelta = new T.Vector2(-0.3, 0.8), puesta = new T.Vector2(0.27, 0.65);
  const poner = (k) => {
    const f = Math.max(0, Math.min(1, k)); const x = suelta.x + (puesta.x - suelta.x) * f, y = suelta.y + (puesta.y - suelta.y) * f;
    const dx = x - de.x, dy = y - de.y; cinta.position.set((x + de.x) / 2, (y + de.y) / 2, 0.2); cinta.scale.x = Math.hypot(dx, dy); cinta.rotation.z = Math.atan2(dy, dx);
    lengua.position.set(x, y, 0.25); lengua.rotation.z = cinta.rotation.z;
  };
  poner(0);
  return { grupo: g, poner };
}

/** Taza de café con su asa, para la mano o una mesa. familia: objeto */
export function crearTazaCafe() {
  const g = new T.Group();
  const cuerpo = new T.Mesh(new T.CylinderGeometry(0.05, 0.043, 0.11, 24), M('#f4efe2', { roughness: 0.3 })); cuerpo.position.set(-0.12, 0, 0); g.add(cuerpo);
  const cafe = new T.Mesh(new T.CircleGeometry(0.044, 24), M('#4a2a12', { roughness: 0.2 })); cafe.rotation.x = -Math.PI / 2; cafe.position.set(-0.12, 0.056, 0); g.add(cafe);
  const asa = new T.Mesh(new T.TorusGeometry(0.03, 0.009, 10, 20), M('#f4efe2')); asa.position.set(-0.062, 0, 0); g.add(asa);
  return g;
}

/** Cronómetro grande de treinta segundos con su aguja. familia: objeto */
export function crearCronometro() {
  const base = new T.Group(); const g = new T.Group(); g.position.y = 0.6; base.add(g);
  caja(base, [0.08, 0.66, 0.06], '#6d727c', [0, 0.33, -0.02]); caja(base, [0.5, 0.05, 0.34], '#3a3d44', [0, 0.025, 0]);
  const aro = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.09, 48), M('#d8362c', { roughness: 0.35, metalness: 0.3 })); aro.rotation.x = Math.PI / 2; aro.position.y = 0.45; g.add(aro);
  const cara = new T.Mesh(new T.CircleGeometry(0.36, 48), new T.MeshBasicMaterial({ color: '#f8f4e8' })); cara.position.set(0, 0.45, 0.047); g.add(cara);
  caja(g, [0.12, 0.09, 0.07], '#2a2d33', [0, 0.91, 0]);
  for (let i = 0; i < 12; i += 1) { const a = i / 12 * Math.PI * 2; caja(g, [0.022, 0.05, 0.006], '#2a2d33', [Math.sin(a) * 0.31, 0.45 + Math.cos(a) * 0.31, 0.05]).rotation.z = -a; }
  const num = letrero('30 s', 0.34, 0.14, '#f8f4e8', '#d8362c'); num.position.set(0, 0.31, 0.056); g.add(num);
  const aguja = new T.Group(); aguja.position.set(0, 0.45, 0.064); caja(aguja, [0.022, 0.27, 0.008], '#1c1e22', [0, 0.12, 0]); g.add(aguja);
  const poner = (k) => { aguja.rotation.z = -Math.PI * Math.max(0, Math.min(1, k)); };
  poner(0);
  return { grupo: base, poner };
}

/** Motor de cuatro cilindros cortado, en su banco: pistones que suben y bajan y chorros de gasolina. familia: corte */
export function crearMotorCorte() {
  const g = new T.Group();
  caja(g, [1.5, 0.08, 0.6], '#7a5232', [0, 0.72, 0]);
  [[-0.68, -0.24], [0.68, -0.24], [-0.68, 0.24], [0.68, 0.24]].forEach(([x, z]) => caja(g, [0.09, 0.7, 0.09], '#4a3220', [x, 0.35, z]));
  const metal = { metalness: 0.75, roughness: 0.35 };
  caja(g, [1.2, 0.2, 0.36], '#4a4f58', [0, 0.86, 0], metal);
  caja(g, [1.2, 0.62, 0.08], '#8b919c', [0, 1.27, -0.14], metal);
  [-0.6, -0.3, 0, 0.3, 0.6].forEach((x) => caja(g, [0.05, 0.62, 0.24], '#9aa0aa', [x, 1.27, 0], metal));
  caja(g, [1.25, 0.12, 0.34], '#c23a2e', [0, 1.64, 0], { roughness: 0.4 });
  const eje = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 1.24, 16), M('#c9ced6', metal)); eje.rotation.z = Math.PI / 2; eje.position.set(0, 0.99, 0.06); g.add(eje);
  caja(g, [0.5, 0.2, 0.16], '#20232a', [-0.34, 1.94, 0]); caja(g, [0.02, 0.2, 0.02], '#111111', [-0.34, 1.77, 0]);
  const pc = letrero('COMPUTADORA', 0.46, 0.1, '#20232a', '#7ee0a0'); pc.position.set(-0.34, 1.97, 0.085); g.add(pc);
  const fr = letrero('FRÍO', 0.2, 0.07, '#2f7fd0', '#ffffff'); fr.position.set(-0.34, 1.875, 0.085); g.add(fr);
  const gs = letrero('+ GASOLINA', 0.46, 0.13, '#ff7a1f', '#1c1e22'); gs.position.set(0.34, 1.86, 0.05); g.add(gs);
  const cil = [-0.45, -0.15, 0.15, 0.45].map((x) => {
    const pist = caja(g, [0.22, 0.14, 0.2], '#d9dde3', [x, 1.3, 0], metal);
    const biela = caja(g, [0.055, 0.3, 0.05], '#aab0b9', [x, 1.12, 0.05], metal);
    const gotas = [0, 1, 2].map(() => { const m = new T.Mesh(new T.SphereGeometry(0.019, 12, 10), M('#ff7a1f', { emissive: '#c2410c', emissiveIntensity: 0.9 })); g.add(m); return m; });
    return { x, pist, biela, gotas };
  });
  const poner = (t) => cil.forEach((c, i) => {
    const y = 1.3 + 0.12 * Math.sin(t * 6 + (i % 2) * Math.PI);
    c.pist.position.y = y; c.biela.position.y = (y + 0.99) / 2; c.biela.scale.y = (y - 0.99) / 0.3;
    c.gotas.forEach((m, k) => { const f = (t * 1.6 + k / 3 + i * 0.21) % 1; m.position.set(c.x + (k - 1) * 0.05, 1.56 - f * Math.max(0.02, 1.5 - y + 0.02), 0.12); });
  });
  poner(0);
  return { grupo: g, poner };
}

/** Mesita de calle con una taza de café humeante. familia: objeto */
export function crearMesaCafe() {
  const g = new T.Group();
  const tapa = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.04, 32), M('#8a5a34')); tapa.position.y = 0.86; g.add(tapa);
  caja(g, [0.06, 0.84, 0.06], '#3a3d44', [0, 0.43, 0]); caja(g, [0.36, 0.03, 0.36], '#3a3d44', [0, 0.015, 0]);
  const taza = crearTazaCafe(); taza.scale.setScalar(1.6); taza.position.set(0.19, 0.97, 0); g.add(taza);
  return g;
}

/** Manual del propietario: librito con su portada. familia: objeto */
export function crearManual() {
  const g = new T.Group();
  caja(g, [0.24, 0.32, 0.045], '#1f4e8c', [0, 0, 0]);
  caja(g, [0.225, 0.3, 0.052], '#f4efe2', [0.012, 0, -0.004]);
  const a = letrero('MANUAL', 0.2, 0.07, '#1f4e8c', '#ffffff'); a.position.set(0, 0.05, 0.028); g.add(a);
  const b = letrero('DEL CARRO', 0.2, 0.05, '#1f4e8c', '#f2c14e'); b.position.set(0, -0.03, 0.028); g.add(b);
  return g;
}

/** Nube de gas suave que sale de un punto y avanza hacia otro. familia: efecto */
export function crearNubeGas({ color = '#cfd2d8', n = 26, tam = 0.5, opacidad = 0.5 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(c);
  const g = new T.Group();
  const humos = Array.from({ length: n }, () => { const s = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex, color, transparent: true, depthWrite: false, side: T.DoubleSide })); g.add(s); return s; });
  const poner = (t, de, a, avance = 1) => humos.forEach((s, i) => {
    const f = (t * 0.32 + i / n) % 1; const k = f * avance;
    s.visible = true;
    s.position.set(de[0] + (a[0] - de[0]) * k + Math.sin(i * 7 + t) * 0.12 * f, de[1] + (a[1] - de[1]) * k + Math.sin(i * 3 + t * 1.4) * 0.1 * f, de[2] + (a[2] - de[2]) * k + Math.cos(i * 5) * 0.12 * f);
    s.scale.setScalar(tam * (0.35 + f));
    s.material.opacity = opacidad * Math.min(1, f * 6) * (1 - f * 0.75);
  });
  return { grupo: g, poner };
}

/** Escarcha sobre el parabrisas del carro (mira a +X) que un raspador va quitando. familia: efecto */
export function crearEscarcha() {
  const g = new T.Group(); const n = 12;
  const tiras = Array.from({ length: n }, (_, i) => {
    const a = -1 + 2 * i / n, b = -1 + 2 * (i + 1) / n;
    const v = [[1.22, 0.99, a * 0.8], [1.22, 0.99, b * 0.8], [0.52, 1.45, b * 0.64], [0.52, 1.45, a * 0.64]];
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap((k) => v[k]), 3));
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: i % 2 ? '#dfeaf6' : '#f4f9ff', side: T.DoubleSide, transparent: true, opacity: 0.94 })); g.add(m); return m;
  });
  const rasp = new T.Group(); caja(rasp, [0.07, 0.34, 0.1], '#d8362c', [0, 0, 0]); caja(rasp, [0.09, 0.07, 0.26], '#17181b', [0, 0.19, 0]); rasp.rotation.z = 0.99; g.add(rasp);
  const poner = (k) => {
    const f = Math.max(0, Math.min(1, k)); const z = -0.75 + 1.5 * f;
    tiras.forEach((m, i) => { m.visible = -0.8 + 1.6 * (i + 0.5) / n > z; });
    rasp.position.set(0.92 + 0.14 * Math.sin(k * 22), 1.27 - 0.09 * Math.sin(k * 22), z);
  };
  poner(0);
  return { grupo: g, poner };
}

/** Rótulo de pieza fría, con un copo, para señalar una llanta. familia: rotulo */
export function crearRotuloFrio() {
  const g = new T.Group();
  const r = letrero('❄ FRÍAS', 0.8, 0.24, '#2f7fd0', '#ffffff'); g.add(r);
  caja(g, [0.05, 0.93, 0.03], '#6d727c', [0, -0.585, -0.02]); caja(g, [0.3, 0.03, 0.2], '#3a3d44', [0, -1.035, -0.02]);
  return g;
}
