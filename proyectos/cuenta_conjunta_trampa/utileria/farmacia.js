// Farmacia de barrio y lo que sale en esta historia: mostrador, estantes, lector de tarjetas, frasco de ahorros con cadena,
// llave dorada, documentos grandes, escritorio de banco y mazo. Todo en metros, apoyado en y = 0 y mirando a +z.
import * as T from 'three';
import { mesh, mat, lathe, rr, cvt } from '../motor/web/formas.js';

const madera = (color = '#8a5a34') => mat({ color, roughness: .62 });
const metal = (color = '#c9ced6') => mat({ color, roughness: .28, metalness: .85 });
const oro = () => mat({ color: '#f2bb36', roughness: .26, metalness: .9 });

function letrero(texto, { ancho = 1, alto = .25, fondo = '#1d7a55', tinta = '#ffffff', tam = 120, cruz = false } = {}) {
  const w = 1024, h = Math.round(1024 * alto / ancho);
  const tex = cvt(w, h, (x) => {
    x.fillStyle = fondo; x.fillRect(0, 0, w, h); x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `800 ${tam}px F, sans-serif`; x.fillText(texto, w / 2 + (cruz ? h * .35 : 0), h / 2);
    if (cruz) { const c = h * .5, s = h * .5; x.fillStyle = '#7ff0b0'; x.fillRect(c - s / 6, h / 2 - s / 2, s / 3, s); x.fillRect(c - s / 2, h / 2 - s / 6, s, s / 3); }
  });
  const g = new T.Group(); mesh(rr(ancho + .04, alto + .04, .03, .02), madera('#5d4030'), [0, 0, -.02], g);
  mesh(new T.PlaneGeometry(ancho, alto), mat({ map: tex, roughness: .7 }), [0, 0, .01], g);
  return g;
}

/** Mostrador de farmacia con vitrina de cajas y cubierta clara. familia: mostrador */
export function crearMostradorFarmacia({ ancho = 1.5 } = {}) {
  const g = new T.Group();
  mesh(rr(ancho, .9, .46, .03), madera('#2f8a72'), [0, .45, 0], g);
  mesh(rr(ancho + .1, .06, .56, .02), mat({ color: '#e9e2d2', roughness: .35 }), [0, .93, 0], g);
  mesh(rr(ancho - .16, .46, .02, .02), mat({ color: '#173c33', roughness: .5 }), [0, .52, .235], g);
  const cols = ['#e7553d', '#3d8be7', '#f2c14e', '#f4f1e8', '#7a5bd0'];
  for (let f = 0; f < 2; f++) for (let i = 0; i < 9; i++) {
    const x = -ancho / 2 + .17 + i * (ancho - .34) / 8, y = .38 + f * .21;
    mesh(rr(.09, .15, .05, .008), mat({ color: cols[(i + f * 2) % cols.length], roughness: .55 }), [x, y, .262], g);
    mesh(new T.PlaneGeometry(.06, .03), mat({ color: '#ffffff' }), [x, y, .301], g, false);
  }
  for (const y of [.29, .50]) mesh(rr(ancho - .14, .02, .09, .004), madera('#b9a37c'), [0, y - .005, .265], g);
  mesh(rr(ancho + .02, .08, .5, .01), madera('#4a3222'), [0, .04, 0], g);
  return g;
}

/** Pared de farmacia con estantes llenos de cajas y frascos, y letrero con cruz verde. familia: estante */
export function crearEstanteFarmacia() {
  const g = new T.Group();
  mesh(new T.PlaneGeometry(5.6, 3.4), mat({ color: '#d9e7dc', roughness: .9 }), [0, 1.7, -.1], g);
  const cols = ['#e7553d', '#3d8be7', '#f2c14e', '#f4f1e8', '#7a5bd0', '#43b08a', '#e88bb0'];
  let n = 0;
  for (const y of [.55, 1.05, 1.55]) {
    mesh(rr(3.4, .05, .26, .01), madera('#9c6b40'), [0, y, .04], g);
    for (let x = -1.6; x < 1.6; n++) {
      const c = mat({ color: cols[(n * 3) % cols.length], roughness: .5 });
      if (n % 4 === 3) { const r = .05 + (n % 3) * .008; lathe([[0, 0], [r, 0], [r, .17], [r * .55, .2], [r * .55, .24], [0, .24]], mat({ color: '#b9773a', roughness: .18, transparent: true, opacity: .85 }), [x + r, y + .026, .06], g); mesh(new T.CylinderGeometry(r * .62, r * .62, .035, 20), mat({ color: '#f4f1e8' }), [x + r, y + .275, .06], g); x += r * 2 + .045; }
      else { const w = .11 + (n % 3) * .035, h = .2 + (n % 4) * .03; mesh(rr(w, h, .12, .008), c, [x + w / 2, y + .026 + h / 2, .05], g); mesh(new T.PlaneGeometry(w * .75, h * .24), mat({ color: '#ffffff' }), [x + w / 2, y + .026 + h * .52, .125], g, false); x += w + .03; }
    }
  }
  for (const s of [-1, 1]) mesh(rr(.08, 2.0, .3, .01), madera('#7a5130'), [s * 1.74, 1.0, .05], g);
  const l = letrero('FARMACIA', { ancho: 1.5, alto: .3, tam: 150, cruz: true }); l.position.set(0, 2.05, .08); g.add(l);
  return g;
}

/** Lector de tarjetas sobre su base. poner(estado): 'listo' | 'mal' | 'bien'. familia: lector */
export function crearLector() {
  const g = new T.Group();
  mesh(rr(.19, .035, .2, .012), mat({ color: '#2b2f38' }), [0, .018, 0], g);
  const cuerpo = new T.Group(); cuerpo.position.set(0, .17, 0); cuerpo.rotation.x = -.22; g.add(cuerpo);
  mesh(rr(.2, .28, .055, .03), mat({ color: '#363c48', roughness: .42 }), [0, 0, 0], cuerpo);
  const caras = [['ACERQUE', 'SU TARJETA', '#2a6fb0', '·'], ['TARJETA', 'RECHAZADA', '#c6352b', 'X'], ['PAGO', 'ACEPTADO', '#1e8c56', '✓']].map(([a, b, c, s]) => cvt(512, 384, (x) => {
    x.fillStyle = c; x.fillRect(0, 0, 512, 384); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '800 150px F, sans-serif'; x.fillText(s, 256, 92); x.font = '800 76px F, sans-serif'; x.fillText(a, 256, 220); x.fillText(b, 256, 310);
  }));
  const pant = mat({ map: caras[0], emissive: '#ffffff', emissiveMap: caras[0], emissiveIntensity: .45, roughness: .3 });
  mesh(new T.PlaneGeometry(.168, .126), pant, [0, .06, .043], cuerpo, false);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) mesh(rr(.034, .022, .012, .005), mat({ color: ['#e9edf2', '#e9edf2', '#e9edf2'][i] }), [-.048 + i * .048, -.035 - j * .033, .04], cuerpo);
  return { grupo: g, poner(estado = 'listo') { const t = caras[{ listo: 0, mal: 1, bien: 2 }[estado]]; pant.map = t; pant.emissiveMap = t; pant.needsUpdate = true; } };
}

/** Cajitas de pastillas y un frasco de jarabe: la compra de la farmacia. familia: medicina */
export function crearMedicinas() {
  const g = new T.Group();
  const caja = (x, c, h, t) => { mesh(rr(.12, h, .06, .008), mat({ color: c }), [x, h / 2, 0], g); const tex = cvt(256, 128, (q) => { q.fillStyle = '#fff'; q.fillRect(0, 0, 256, 128); q.fillStyle = '#23303c'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '800 46px F, sans-serif'; q.fillText(t, 128, 66); }); mesh(new T.PlaneGeometry(.095, .048), mat({ map: tex }), [x, h * .55, .0425], g, false); };
  caja(-.07, '#3d8be7', .11, 'PRESIÓN'); caja(.07, '#e7553d', .09, 'DOLOR');
  return g;
}

/** Frasco grande de ahorros con billetes y monedas dentro. poner(q): cuánto queda, de 0 a 1. familia: frasco */
export function crearFrascoAhorros() {
  const g = new T.Group();
  const vidrio = new T.MeshPhysicalMaterial({ color: '#cfefff', transparent: true, opacity: .26, roughness: .06, metalness: 0, side: T.DoubleSide, depthWrite: false });
  lathe([[0, .005], [.2, .005], [.23, .05], [.23, .42], [.19, .49], [.15, .52], [.15, .57]], vidrio, [0, 0, 0], g, false);
  mesh(new T.TorusGeometry(.152, .014, 12, 40), mat({ color: '#dff4ff', roughness: .1 }), [0, .57, 0], g).rotation.x = Math.PI / 2;
  const tapa = mesh(new T.CylinderGeometry(.17, .17, .05, 40), madera('#b5793f'), [0, .605, 0], g);
  const dentro = new T.Group(); g.add(dentro);
  const tex = cvt(256, 120, (x) => { x.fillStyle = '#8fd49b'; x.fillRect(0, 0, 256, 120); x.strokeStyle = '#2f7a46'; x.lineWidth = 10; x.strokeRect(10, 10, 236, 100); x.beginPath(); x.arc(128, 60, 34, 0, 7); x.stroke(); x.fillStyle = '#2f7a46'; x.font = '800 48px F, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 128, 62); });
  const bm = mat({ map: tex, side: T.DoubleSide }); const mm = oro(); const piezas = [];
  for (let i = 0; i < 70; i++) {
    const a = i * 2.39996, r = .14 * Math.sqrt((i % 14) / 14), y = .085 + (i / 70) * .3;
    const o = i % 3 === 0 ? mesh(new T.CylinderGeometry(.04, .04, .012, 24), mm, [Math.cos(a) * r, y, Math.sin(a) * r], dentro) : mesh(new T.PlaneGeometry(.15, .072), bm, [Math.cos(a) * r * .7, y, Math.sin(a) * r * .7], dentro);
    o.rotation.set(i % 3 === 0 ? Math.sin(i) * .4 : -1.25 + Math.sin(i * 1.7) * .5, a, Math.sin(i * 2.1) * .35); piezas.push(o);
  }
  const et = letrero('AHORROS', { ancho: .28, alto: .09, fondo: '#fff4d2', tinta: '#5a3a10', tam: 190 }); et.position.set(0, .22, .245); g.add(et);
  return { grupo: g, poner(q = 1, abierto = false) { tapa.visible = !abierto; const n = Math.round(piezas.length * Math.max(0, Math.min(1, q))); piezas.forEach((o, i) => { o.visible = i < n; }); } };
}

/** Cadena de eslabones que rodea un cuerpo redondo de ese radio, con candado al frente. Ponla a la altura que ciña. familia: cadena */
export function crearCadenaCandado({ radio = .26 } = {}) {
  const g = new T.Group(), hierro = mat({ color: '#59606c', roughness: .34, metalness: .85 });
  const n = Math.round(radio * 2 * Math.PI / .052);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, e = mesh(new T.TorusGeometry(.034, .0095, 10, 24), hierro, [Math.sin(a) * radio, 0, Math.cos(a) * radio], g);
    e.rotation.order = 'YXZ'; e.rotation.set(i % 2 ? Math.PI / 2 : 0, a, 0); e.scale.x = 1.2;
  }
  const c = new T.Group(); c.position.set(0, -.07, radio + .03); g.add(c);
  mesh(rr(.14, .12, .05, .025), oro(), [0, -.015, 0], c);
  mesh(new T.TorusGeometry(.042, .012, 12, 28, Math.PI), metal('#aab1bd'), [0, .048, 0], c);
  mesh(new T.CircleGeometry(.014, 20), mat({ color: '#3a2a08' }), [0, -.005, .04], c, false);
  mesh(new T.PlaneGeometry(.012, .034), mat({ color: '#3a2a08' }), [0, -.028, .0401], c, false);
  return g;
}

/** Llave dorada grande, de pie, con aro redondo y dientes; el origen queda abajo, en la punta. familia: llave */
export function crearLlaveDorada() {
  const g = new T.Group(), m = oro();
  mesh(new T.TorusGeometry(.085, .028, 16, 40), m, [0, .34, 0], g);
  mesh(new T.CylinderGeometry(.022, .022, .26, 20), m, [0, .13, 0], g);
  mesh(new T.CylinderGeometry(.036, .036, .03, 20), m, [0, .235, 0], g);
  mesh(rr(.075, .03, .03, .005), m, [.045, .025, 0], g); mesh(rr(.05, .03, .03, .005), m, [.033, .085, 0], g);
  mesh(new T.SphereGeometry(.024, 16, 12), m, [0, .025, 0], g);
  return g;
}

/** Hoja grande y legible sobre tablero de madera. lineas: [[texto, color]]. familia: documento */
export function crearDocumento({ titulo = 'CONTRATO', lineas = [], sello = '', colorSello = '#c6352b', ancho = .62, alto = .78 } = {}) {
  const w = 768, h = Math.round(768 * alto / ancho);
  const tex = cvt(w, h, (x) => {
    x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h); x.fillStyle = '#22405a'; x.fillRect(0, 0, w, 130);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let t = 76; x.font = `800 ${t}px F, sans-serif`; while (x.measureText(titulo).width > w - 50) x.font = `800 ${t -= 4}px F, sans-serif`; x.fillText(titulo, w / 2, 68);
    let y = 230;
    for (const [s, c = '#22303c'] of lineas) { let k = 70; x.font = `800 ${k}px F, sans-serif`; while (x.measureText(s).width > w - 70) x.font = `800 ${k -= 3}px F, sans-serif`; x.fillStyle = c; x.fillText(s, w / 2, y); x.fillStyle = '#cbbf a6'.replace(' ', ''); x.fillRect(60, y + 56, w - 120, 4); y += 140; }
    if (sello) { x.save(); x.translate(w / 2, Math.min(h - 120, 230 + lineas.length * 140 + 50)); x.rotate(-.08); x.strokeStyle = colorSello; x.fillStyle = colorSello; x.lineWidth = 12; let k = 84; x.font = `800 ${k}px F, sans-serif`; while (x.measureText(sello).width > w - 130) x.font = `800 ${k -= 4}px F, sans-serif`; const a = x.measureText(sello).width; x.strokeRect(-a / 2 - 26, -68, a + 52, 136); x.fillText(sello, 0, 4); x.restore(); }
  });
  const g = new T.Group();
  mesh(rr(ancho + .06, alto + .06, .03, .02), madera('#7a5130'), [0, alto / 2 + .03, -.02], g);
  mesh(new T.PlaneGeometry(ancho, alto), mat({ map: tex, roughness: .85 }), [0, alto / 2 + .03, .012], g);
  mesh(rr(.16, .05, .03, .012), metal(), [0, alto + .085, .025], g);
  return g;
}

/** Escritorio de oficina de banco con patas y cubierta. familia: escritorio */
export function crearEscritorio({ ancho = 1.2 } = {}) {
  const g = new T.Group();
  mesh(rr(ancho, .05, .6, .015), madera('#a5673a'), [0, .775, 0], g);
  mesh(rr(ancho - .08, .5, .03, .01), madera('#7d4a28'), [0, .48, .22], g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(rr(.06, .75, .06, .01), madera('#6b3f22'), [sx * (ancho / 2 - .06), .375, sz * .24], g);
  return g;
}

/** Mazo de juez sobre su base redonda. poner(q): 0 en alto, 1 golpeando. familia: mazo */
export function crearMazoJuez() {
  const g = new T.Group();
  lathe([[0, 0], [.14, 0], [.15, .02], [.13, .06], [0, .06]], madera('#5a331c'), [-.14, 0, 0], g);
  const brazo = new T.Group(); brazo.position.set(.3, .11, 0); g.add(brazo);
  mesh(new T.CylinderGeometry(.022, .028, .42, 20), madera('#8a5430'), [-.22, 0, 0], brazo).rotation.z = Math.PI / 2;
  const cabeza = new T.Group(); cabeza.position.set(-.44, 0, 0); brazo.add(cabeza);
  mesh(new T.CylinderGeometry(.065, .065, .2, 28), madera('#6e3f22'), [0, .04, 0], cabeza);
  for (const y of [-.05, .13]) mesh(new T.CylinderGeometry(.072, .072, .025, 28), oro(), [0, y, 0], cabeza);
  return { grupo: g, poner(q = 0) { brazo.rotation.z = -(1 - Math.max(0, Math.min(1, q))) * .95; } };
}

/** Rótulo de sección sobre poste, para decir de quién es cada parte. familia: letrero */
export function crearRotulo({ texto = 'DE ELLA', color = '#1d7a55' } = {}) {
  const g = new T.Group();
  mesh(new T.CylinderGeometry(.015, .015, .34, 16), metal(), [0, .17, 0], g);
  mesh(new T.CylinderGeometry(.09, .1, .025, 24), metal('#8a929e'), [0, .012, 0], g);
  const l = letrero(texto, { ancho: .44, alto: .15, fondo: color, tam: 200 }); l.position.set(0, .42, 0); g.add(l);
  return g;
}

/** Piso de baldosas grandes en dos tonos, con juntas. familia: piso */
export function crearBaldosasSuaves({ a = '#cfc4ae', b = '#bfb29a', lado = 9 } = {}) {
  const tex = cvt(1024, 1024, (x) => {
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * 64, j * 64, 64, 64); x.fillStyle = 'rgba(70,55,40,.25)'; x.fillRect(i * 64, j * 64, 64, 2); x.fillRect(i * 64, j * 64, 2, 64); }
  });
  const g = new T.Group();
  mesh(new T.PlaneGeometry(lado, lado), mat({ map: tex, roughness: .72 }), [0, .001, 0], g).rotation.x = -Math.PI / 2;
  return g;
}

/** Pared de cuarto con zoclo, para detrás de un escritorio o una mesa. familia: pared */
export function crearParedCuarto({ color = '#7fa9a0', zoclo = '#4d6f68' } = {}) {
  const g = new T.Group();
  const tex = cvt(1024, 640, (x) => { x.fillStyle = color; x.fillRect(0, 0, 1024, 640); x.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 1024; i += 64) x.fillRect(i, 0, 28, 640); });
  mesh(new T.PlaneGeometry(6, 3.6), mat({ map: tex, roughness: .9 }), [0, 1.8, 0], g);
  mesh(rr(6, .14, .04, .01), mat({ color: zoclo }), [0, .07, .02], g);
  const cuadro = (px, py, c) => { mesh(rr(.42, .32, .04, .01), madera('#6b4326'), [px, py, .03], g); mesh(new T.PlaneGeometry(.34, .24), mat({ color: c }), [px, py, .055], g); };
  cuadro(-.95, 1.85, '#f0d9a8'); cuadro(.98, 2.0, '#bcd8e8');
  return g;
}
