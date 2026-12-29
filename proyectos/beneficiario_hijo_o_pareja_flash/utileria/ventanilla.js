import * as T from 'three';
import { mesh, mat, rr, cvt, lathe } from '../motor/web/formas.js';

const caja = (w, h, d, color, x, y, z, padre, r = .015, o = {}) => mesh(rr(w, h, d, r), mat({ color, ...o }), [x, y, z], padre);
const letras = (c, texto, x, y, tam, color = '#1c2b3a', peso = 800) => { c.fillStyle = color; c.font = `${peso} ${tam}px 'Bricolage Grotesque', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texto, x, y); };
const plano = (w, h, tex, x, y, z, padre) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: .85 })); q.position.set(x, y, z); padre.add(q); return q; };

/** Sucursal de banco: piso de losetas, muro del fondo con rótulo y dos ventanas, y una planta (familia: lugar). */
export function crearSucursal() {
  const g = new T.Group();
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) caja(.595, .04, .595, (i + j) & 1 ? '#d9d2c3' : '#c9c0ae', i * .6, -.021, j * .6, g, .004, { roughness: .5 });
  caja(8, 3.4, .12, '#2f6f73', 0, 1.7, -2.1, g);
  caja(8, .9, .03, '#24585c', 0, .45, -2.02, g);
  const rot = cvt(1024, 256, (c) => { c.fillStyle = '#f4ead4'; c.fillRect(0, 0, 1024, 256); letras(c, 'BANCO', 512, 138, 170, '#1d4a4e'); });
  plano(1, .25, rot, 0, 1.88, -2.012, g);
  for (const x of [-1.55, 1.55]) { caja(.9, 1.15, .05, '#f4ead4', x, 1.55, -2.04, g); caja(.78, 1.03, .03, '#9fd0e8', x, 1.55, -2.0, g, .01, { roughness: .15 }); caja(.03, 1.03, .03, '#f4ead4', x, 1.55, -1.975, g); }
  const pl = new T.Group(); pl.position.set(-1.35, 0, -1.55); g.add(pl);
  lathe([[0, 0], [.16, 0], [.21, .36], [.19, .38], [0, .36]], mat({ color: '#b5603c', roughness: .8 }), [0, 0, 0], pl);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, h = .55 + (i % 4) * .14; const hoja = mesh(new T.SphereGeometry(1, 16, 10), mat({ color: i % 2 ? '#3f8a4a' : '#56a35a', roughness: .7 }), [Math.cos(a) * .12, h, Math.sin(a) * .12], pl); hoja.scale.set(.07, .2, .025); hoja.rotation.set(Math.sin(a) * .7, a, Math.cos(a) * .7); }
  return g;
}

/** Mostrador de atención: madera con cubierta de piedra y campanita (familia: mesa). */
export function crearMostradorAtencion() {
  const g = new T.Group();
  caja(.8, .98, .42, '#9a6435', 0, .49, 0, g);
  for (const x of [-.2, .2]) caja(.33, .7, .02, '#b67a42', x, .5, .215, g);
  caja(.9, .06, .52, '#e8e2d4', 0, 1.01, 0, g, .02, { roughness: .25 });
  lathe([[0, 0], [.055, 0], [.05, .025], [.03, .05], [.008, .056], [.008, .07], [0, .072]], mat({ color: '#d9b24a', metalness: .7, roughness: .3 }), [-.28, 1.04, .1], g);
  return g;
}

/** Contrato gigante sobre un atril: poner('blanco' | 'nombre' | 'vacio' | 'partes') (familia: documento). */
export function crearContratoAtril() {
  const g = new T.Group();
  const hoja = (estado) => cvt(640, 820, (c) => {
    c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 640, 820); c.fillStyle = '#1d4a4e'; c.fillRect(0, 0, 640, 130); letras(c, 'CONTRATO DE CUENTA', 320, 68, 48, '#f4ead4');
    c.fillStyle = '#c9c4b6'; for (let i = 0; i < 4; i++) c.fillRect(60, 180 + i * 44, i === 3 ? 320 : 520, 14);
    letras(c, 'BENEFICIARIO', 320, 420, 58, '#1c2b3a');
    c.strokeStyle = '#1c2b3a'; c.lineWidth = 6; c.strokeRect(50, 470, 540, estado === 'partes' ? 250 : 170);
    if (estado === 'blanco') { c.fillStyle = '#c9c4b6'; c.fillRect(100, 545, 440, 18); }
    if (estado === 'nombre') { c.fillStyle = '#ffe45c'; c.fillRect(70, 490, 500, 130); letras(c, 'ROSA (MAMÁ)', 320, 557, 66, '#b3261e'); }
    if (estado === 'vacio') letras(c, '— EN BLANCO —', 320, 557, 56, '#b3261e');
    if (estado === 'partes') { letras(c, 'PERSONA 1 · 60 %', 320, 535, 50); c.fillStyle = '#1c2b3a'; c.fillRect(80, 590, 480, 4); letras(c, 'PERSONA 2 · 40 %', 320, 650, 50); }
    c.fillStyle = '#c9c4b6'; for (let i = 0; i < 2; i++) c.fillRect(60, 750 + i * 34, 520 - i * 180, 14);
  });
  const texturas = Object.fromEntries(['blanco', 'nombre', 'vacio', 'partes'].map((e) => [e, hoja(e)]));
  for (const x of [-.24, .24]) { const pata = caja(.035, .9, .035, '#6e4525', x, .44, .02, g, .008); pata.rotation.z = x * .1; }
  const atras = caja(.035, .92, .035, '#6e4525', 0, .43, -.22, g, .008); atras.rotation.x = .26;
  caja(.66, .05, .1, '#6e4525', 0, .72, .04, g);
  caja(.62, .8, .025, '#8a5a30', 0, 1.15, -.005, g);
  const q = plano(.58, .75, texturas.blanco, 0, 1.15, .025, g);
  return { grupo: g, poner: (e) => { q.material.map = texturas[e]; } };
}

/** Celular gigante en un soporte: poner('app' | 'buscar' | 'lista') (familia: celular). */
export function crearCelularSoporte() {
  const g = new T.Group();
  const pantalla = (estado) => cvt(500, 940, (c) => {
    c.fillStyle = '#eef4f4'; c.fillRect(0, 0, 500, 940); c.fillStyle = '#1d4a4e'; c.fillRect(0, 0, 500, 150); letras(c, 'Mi banco', 250, 92, 52, '#f4ead4');
    const fila = (y, t, fondo = '#ffffff', tinta = '#1c2b3a') => { c.fillStyle = fondo; c.fillRect(35, y, 430, 100); letras(c, t, 250, y + 52, 42, tinta, 700); };
    if (estado === 'app') { fila(220, 'Mis cuentas'); fila(340, 'Pagos'); fila(460, 'Mi perfil'); fila(580, 'Ayuda'); }
    if (estado === 'buscar') { c.strokeStyle = '#1d4a4e'; c.lineWidth = 8; c.strokeRect(35, 210, 430, 100); letras(c, 'beneficiarios', 250, 262, 46); fila(360, 'Beneficiarios', '#ffe45c'); }
    if (estado === 'lista') { letras(c, 'Beneficiarios', 250, 240, 50); fila(320, '¿Quién aparece?', '#ffe45c'); fila(450, '+ Agregar', '#1d4a4e', '#ffffff'); }
  });
  const texturas = Object.fromEntries(['app', 'buscar', 'lista'].map((e) => [e, pantalla(e)]));
  caja(.34, .04, .26, '#44505c', 0, .02, 0, g);
  caja(.05, .62, .04, '#44505c', 0, .33, -.03, g);
  caja(.46, .84, .04, '#1a1e24', 0, 1.05, 0, g, .05, { roughness: .25 });
  const q = plano(.42, .79, texturas.app, 0, 1.05, .037, g);
  return { grupo: g, poner: (e) => { q.material.map = texturas[e]; } };
}

/** Rincón de casa: piso de madera, muro cálido, sofá, ventana y cuadro (familia: lugar). */
export function crearRinconCasa() {
  const g = new T.Group();
  for (let i = -10; i <= 10; i++) caja(.295, .04, 6, i & 1 ? '#a8714a' : '#9c6842', i * .3, -.021, 0, g, .004, { roughness: .6 });
  caja(8, 3.4, .12, '#e3a66f', 0, 1.7, -1.9, g);
  caja(8, .14, .03, '#f4ead4', 0, .07, -1.83, g);
  const sofa = new T.Group(); sofa.position.set(0, 0, -1.4); g.add(sofa);
  caja(1.7, .32, .7, '#2f6f73', 0, .26, 0, sofa, .08); caja(1.7, .55, .2, '#2f6f73', 0, .67, -.27, sofa, .09);
  for (const x of [-.93, .93]) caja(.2, .5, .72, '#285f63', x, .35, 0, sofa, .08);
  for (const x of [-.42, .42]) caja(.82, .12, .6, '#3b8286', x, .46, .03, sofa, .05);
  caja(.95, .95, .05, '#f4ead4', -1.05, 1.85, -1.83, g); caja(.83, .83, .03, '#8fc6ea', -1.05, 1.85, -1.8, g); caja(.03, .83, .03, '#f4ead4', -1.05, 1.85, -1.775, g);
  const foto = cvt(400, 300, (c) => { c.fillStyle = '#f7e6c4'; c.fillRect(0, 0, 400, 300); c.fillStyle = '#c4472f'; c.beginPath(); c.moveTo(80, 150); c.lineTo(200, 60); c.lineTo(320, 150); c.fill(); c.fillStyle = '#fff'; c.fillRect(110, 150, 180, 100); c.fillStyle = '#1d4a4e'; c.fillRect(180, 180, 45, 70); c.fillStyle = '#56a35a'; c.fillRect(0, 250, 400, 50); });
  caja(.66, .52, .05, '#6e4525', .75, 1.95, -1.83, g); plano(.56, .42, foto, .75, 1.95, -1.785, g);
  return g;
}

/** Mazo de juez sobre su base (familia: herramienta). */
export function crearMazoJuez() {
  const g = new T.Group(); const madera = mat({ color: '#6e4525', roughness: .45 });
  mesh(new T.CylinderGeometry(.075, .085, .035, 28), madera, [0, .018, 0], g);
  const cab = mesh(new T.CylinderGeometry(.042, .042, .14, 28), madera, [0, .078, 0], g); cab.rotation.z = Math.PI / 2;
  const mango = mesh(new T.CylinderGeometry(.014, .018, .22, 16), madera, [0, .078, .13], g); mango.rotation.x = Math.PI / 2;
  return g;
}
