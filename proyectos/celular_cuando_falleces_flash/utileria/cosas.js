import * as T from 'three';
import { mesh, mat, rr, cvt, cl } from '../motor/web/formas.js';

const W = 540, H = 1100;
const texto = (x, s, px, py, tam, color = '#fff', peso = 800) => { x.font = `${peso} ${tam}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(s, px, py); };
const caja = (x, px, py, w, h, r, color) => { x.fillStyle = color; x.beginPath(); x.roundRect(px, py, w, h, r); x.fill(); };
const disco = (x, px, py, r, color) => { x.fillStyle = color; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };
/** Retrato de la niña a una edad (0 bebé, 3 grande), para fotos. */
export function retrato(x, px, py, w, h, edad) {
  const fondos = ['#ffd58a', '#9fd8f2', '#b8e6a0', '#f4b6c8', '#cdb8f0', '#ffc0a0'];
  caja(x, px, py, w, h, 14, fondos[edad % fondos.length]);
  const cx = px + w / 2, cy = py + h * .46, r = w * (.2 + .012 * (edad % 4));
  caja(x, cx - r * 1.15, cy + r * .9, r * 2.3, h * .54 - r * .9, r * .5, ['#e8546a', '#3c7fd0', '#f0a020', '#7a4cc0'][edad % 4]);
  disco(x, cx, cy - r * .12, r * 1.12, '#5a3320'); disco(x, cx, cy + r * .06, r * .9, '#f2c29a');
  disco(x, cx - r * .32, cy, r * .1, '#2a1a12'); disco(x, cx + r * .32, cy, r * .1, '#2a1a12');
  x.strokeStyle = '#a8402c'; x.lineWidth = r * .1; x.beginPath(); x.arc(cx, cy + r * .2, r * .38, .2, Math.PI - .2); x.stroke();
}
function pantalla(x, estado, k) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d2b55'); g.addColorStop(1, '#0b1024'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (estado === 'bloqueo' || estado === 'codigo' || estado === 'mal') {
    // candado
    x.strokeStyle = '#fff'; x.lineWidth = 22; x.beginPath(); x.arc(W / 2, 170, 52, Math.PI, 0); x.lineTo(W / 2 + 52, 215); x.moveTo(W / 2 - 52, 170); x.lineTo(W / 2 - 52, 215); x.stroke();
    caja(x, W / 2 - 80, 205, 160, 120, 22, estado === 'mal' ? '#ff5b5b' : '#fff');
    texto(x, estado === 'mal' ? 'CÓDIGO ERRÓNEO' : 'BLOQUEADO', W / 2, 400, 50, estado === 'mal' ? '#ff7b7b' : '#fff');
    const n = estado === 'bloqueo' ? 0 : estado === 'mal' ? 6 : Math.floor(cl(k) * 6.99);
    for (let i = 0; i < 6; i++) disco(x, 120 + i * 60, 475, 17, i < n ? '#fff' : '#4a5788');
    for (let i = 0; i < 9; i++) { const px = 135 + (i % 3) * 135, py = 590 + Math.floor(i / 3) * 135; disco(x, px, py, 55, '#2e3c6e'); texto(x, String(i + 1), px, py, 52); }
    disco(x, W / 2, 995, 55, '#2e3c6e'); texto(x, '0', W / 2, 995, 52);
  } else if (estado === 'espera') {
    texto(x, 'INTENTA DE NUEVO', W / 2, 260, 46, '#ff9a9a'); texto(x, 'EN', W / 2, 340, 46, '#ff9a9a');
    const m = [1, 5, 15, 60][Math.min(3, Math.floor(k * 4))];
    texto(x, String(m), W / 2, 540, 250); texto(x, m === 1 ? 'minuto' : 'minutos', W / 2, 720, 70);
  } else if (estado === 'fotos') {
    texto(x, 'Fotos', W / 2, 90, 66);
    for (let i = 0; i < 8; i++) if (k * 9 > i) retrato(x, 20 + (i % 2) * 260, 160 + Math.floor(i / 2) * 230, 240, 215, i);
  } else if (estado === 'cobros') {
    texto(x, 'Cobros del mes', W / 2, 110, 54);
    [['Música', '#d8456a'], ['Series', '#7a4cc0'], ['Almacenamiento', '#2f8fd0'], ['Gimnasio', '#e0902a']].forEach(([n, c], i) => {
      const py = 200 + i * 210; caja(x, 30, py, W - 60, 180, 24, '#232f5c'); disco(x, 95, py + 90, 38, c);
      x.textAlign = 'left'; x.font = '800 40px sans-serif'; x.fillStyle = '#fff'; x.fillText(n, 155, py + 60);
      if (k * 4.6 > i + .4) { x.fillStyle = '#ff6b6b'; x.fillText('COBRADO', 155, py + 125); }
    });
  } else if (estado === 'ajustes') {
    texto(x, 'Ajustes', W / 2, 90, 62);
    caja(x, 30, 160, W - 60, 140, 26, k > .25 ? '#3b6fe0' : '#232f5c'); disco(x, 110, 230, 45, '#f2c29a'); texto(x, 'Tu nombre', 330, 230, 46);
    if (k > .45) { caja(x, 30, 340, W - 60, 120, 24, '#232f5c'); texto(x, 'Inicio de sesión', W / 2, 380, 36); texto(x, 'y seguridad', W / 2, 425, 36); }
    if (k > .65) { caja(x, 30, 500, W - 60, 190, 26, '#2e9e66'); texto(x, 'Contacto', W / 2, 560, 58); texto(x, 'para legado', W / 2, 630, 58); }
    if (k > .9) { caja(x, 60, 750, W - 120, 120, 60, '#fff'); texto(x, '+ Agregar', W / 2, 810, 52, '#1d2b55'); }
  } else if (estado === 'llave') {
    texto(x, 'Contacto de legado', W / 2, 130, 44); retrato(x, 150, 200, 240, 240, 3); texto(x, 'Tu hija', W / 2, 490, 56);
    caja(x, 40, 560, W - 80, 400, 30, '#fff'); texto(x, 'CLAVE DE ACCESO', W / 2, 620, 38, '#1d2b55');
    for (let i = 0; i < 121; i++) if ((i * 7 + i % 11 * 3) % 3) { x.fillStyle = '#111a38'; x.fillRect(135 + (i % 11) * 25, 665 + Math.floor(i / 11) * 25, 24, 24); }
  } else if (estado === 'nube') {
    for (const [px, py, r] of [[200, 250, 80], [290, 210, 105], [370, 260, 75]]) disco(x, px, py, r, '#fff'); caja(x, 120, 250, 330, 90, 45, '#fff');
    texto(x, 'En la nube', W / 2, 420, 58);
    [['Fotos', '#d8456a'], ['Mensajes', '#2e9e66'], ['Notas', '#e0a020']].forEach(([n, c], i) => { if (k * 3.4 > i) { const py = 500 + i * 170; caja(x, 40, py, W - 80, 140, 28, c); texto(x, n, W / 2, py + 70, 60); } });
  } else if (estado === 'no') {
    texto(x, 'NO ENTREGA', W / 2, 140, 66, '#ff8b8b');
    [['Contraseñas', 0], ['Tarjetas', 1]].forEach(([n, i]) => { if (k * 2.4 > i) { const py = 260 + i * 340; caja(x, 40, py, W - 80, 290, 34, '#232f5c'); texto(x, '✕', W / 2, py + 105, 150, '#ff5b5b'); texto(x, n, W / 2, py + 225, 62); } });
  } else if (estado === 'google') {
    texto(x, 'Google', W / 2, 100, 72);
    caja(x, 30, 180, W - 60, 190, 30, '#3b6fe0'); texto(x, 'Administrador de', W / 2, 240, 46); texto(x, 'cuentas inactivas', W / 2, 305, 46);
    for (let i = 0; i < 10; i++) if (k * 11 > i) { const px = 120 + (i % 3) * 150, py = 480 + Math.floor(i / 3) * 150; disco(x, px, py, 56, ['#d8456a', '#2e9e66', '#e0a020', '#7a4cc0'][i % 4]); disco(x, px, py - 12, 18, '#fff'); caja(x, px - 30, py + 10, 60, 30, 15, '#fff'); }
    texto(x, 'hasta 10 personas', W / 2, 1040, 46);
  } else if (estado === 'comparte') {
    texto(x, 'Plan activado', W / 2, 130, 58, '#7be0a0'); disco(x, W / 2, 310, 100, '#2e9e66'); texto(x, '✓', W / 2, 315, 130);
    ['Fotos', 'Correo', 'Documentos'].forEach((n, i) => { if (k * 3.4 > i) { const py = 500 + i * 170; caja(x, 40, py, W - 80, 140, 28, '#232f5c'); texto(x, `${n}  →`, W / 2, py + 70, 56); } });
  }
}
/** Teléfono de pie (base en y = 0, 0.36 m de alto, pantalla hacia +z). .poner(estado, k). */
export function crearTelefonoGrande() {
  const g = new T.Group();
  const cuerpo = mat({ color: 0x1a1d24, roughness: .3, metalness: .6 });
  mesh(rr(.185, .36, .018, .028), cuerpo, [0, .18, 0], g);
  const tex = cvt(W, H, (x) => pantalla(x, 'bloqueo', 0));
  mesh(new T.PlaneGeometry(.17, .345), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), [0, .18, .0225], g, false);
  let ultimo = '';
  g.poner = (estado, k = 1) => { const id = `${estado}${Math.round(k * 60)}`; if (id !== ultimo) { ultimo = id; const x = tex.c.getContext('2d'); x.clearRect(0, 0, W, H); pantalla(x, estado, k); tex.needsUpdate = true; } };
  return g;
}
/** Mesa de madera de 0.75 m de alto. */
export function crearMesaSala({ ancho = 1.3, fondo = .7 } = {}) {
  const g = new T.Group(), m = mat({ color: 0x9a6236, roughness: .5 });
  mesh(new T.BoxGeometry(ancho, .05, fondo), m, [0, .725, 0], g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(new T.BoxGeometry(.06, .7, .06), mat({ color: 0x6e4222 }), [sx * (ancho / 2 - .07), .35, sz * (fondo / 2 - .07)], g);
  return g;
}
/** Suelo de tablas. */
export function crearSuelo({ color = '#8a5a36' } = {}) {
  const t = cvt(512, 512, (x) => { x.fillStyle = color; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(0,0,0,${.05 + (i % 3) * .05})`; x.fillRect(i * 64, 0, 64, 512); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(i * 64, 0, 3, 512); x.fillRect(i * 64, (i * 137) % 512, 64, 3); } });
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(5, 5);
  const g = new T.Group(); const s = mesh(new T.PlaneGeometry(14, 14), mat({ map: t, roughness: .7 }), [0, 0, 0], g); s.rotation.x = -Math.PI / 2; s.castShadow = false;
  return g;
}
/** Marco con foto de la niña, de pie. */
export function crearMarco(edad = 0) {
  const g = new T.Group();
  mesh(rr(.19, .23, .02, .01), mat({ color: 0xd9a441, metalness: .4, roughness: .4 }), [0, .115, 0], g);
  mesh(new T.PlaneGeometry(.16, .2), new T.MeshBasicMaterial({ map: cvt(240, 300, (x) => retrato(x, 0, 0, 240, 300, edad)), toneMapped: false }), [0, .115, .025], g, false);
  return g;
}
const hoja = (w, h, dibuja) => new T.MeshStandardMaterial({ map: cvt(w, h, dibuja), roughness: .9 });
/** Certificado de defunción en papel (vertical, 0.21 × 0.29 m, centrado). */
export function crearCertificado() {
  const g = new T.Group();
  mesh(new T.BoxGeometry(.21, .29, .004), mat({ color: 0xf6f0df }), [0, 0, 0], g);
  mesh(new T.PlaneGeometry(.205, .285), hoja(420, 580, (x) => { x.fillStyle = '#f8f2e0'; x.fillRect(0, 0, 420, 580); x.strokeStyle = '#8a7440'; x.lineWidth = 8; x.strokeRect(20, 20, 380, 540); texto(x, 'CERTIFICADO', 210, 90, 46, '#2a2418'); texto(x, 'DE DEFUNCIÓN', 210, 145, 40, '#2a2418'); x.fillStyle = '#8c8478'; for (let i = 0; i < 7; i++) x.fillRect(60, 210 + i * 36, i % 3 === 2 ? 190 : 300, 9); disco(x, 300, 485, 45, '#b33a3a'); }), [0, 0, .0035], g, false);
  return g;
}
/** Sobre con la clave impresa (plano vertical, 0.24 × 0.15 m, centrado). */
export function crearSobreClave() {
  const g = new T.Group();
  mesh(new T.BoxGeometry(.24, .15, .012), mat({ color: 0xe9c98a }), [0, 0, 0], g);
  mesh(new T.PlaneGeometry(.23, .14), hoja(480, 290, (x) => { x.fillStyle = '#efd39a'; x.fillRect(0, 0, 480, 290); x.strokeStyle = '#b58a45'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(240, 100); x.lineTo(480, 0); x.stroke(); texto(x, 'MI CLAVE', 240, 185, 66, '#4a3416'); texto(x, 'para mi hija', 240, 245, 38, '#4a3416'); }), [0, 0, .0075], g, false);
  return g;
}
/** Calendario de sobremesa. .poner(rotulo). */
export function crearCalendario() {
  const g = new T.Group();
  const dibuja = (x, s, n) => { x.fillStyle = '#fbf7ee'; x.fillRect(0, 0, 400, 440); x.fillStyle = '#d8443a'; x.fillRect(0, 0, 400, 110); texto(x, 'SIN USAR', 200, 58, 50); texto(x, n, 200, 240, 170, '#22252e'); texto(x, s, 200, 370, 58, '#22252e'); };
  const tex = cvt(400, 440, (x) => dibuja(x, 'meses', '1'));
  mesh(new T.BoxGeometry(.32, .35, .02), mat({ color: 0x3a3f4c }), [0, .175, -.012], g);
  mesh(new T.PlaneGeometry(.3, .33), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), [0, .175, .0005], g, false);
  g.poner = (n, s) => { dibuja(tex.c.getContext('2d'), s, n); tex.needsUpdate = true; };
  return g;
}
/** Moneda suelta, apoyada plana. */
export function crearMoneda() {
  const g = new T.Group(); mesh(new T.CylinderGeometry(.042, .042, .011, 32), mat({ color: 0xf6c344, metalness: .45, roughness: .35, emissive: 0x5a3c08 }), [0, .0065, 0], g);
  const b = mesh(new T.TorusGeometry(.032, .0028, 8, 32), mat({ color: 0xfff0a8, metalness: .4, roughness: .3, emissive: 0x6a5010 }), [0, .012, 0], g); b.rotation.x = Math.PI / 2; return g;
}
/** Candado cerrado, de pie. */
export function crearCandado() {
  const g = new T.Group(), oro = mat({ color: 0xd9a441, metalness: .8, roughness: .35 }), acero = mat({ color: 0xc8ccd4, metalness: .9, roughness: .25 });
  mesh(rr(.14, .12, .05, .02), oro, [0, .06, 0], g);
  const a = mesh(new T.TorusGeometry(.045, .013, 12, 30, Math.PI), acero, [0, .14, 0], g);
  for (const s of [-1, 1]) mesh(new T.CylinderGeometry(.013, .013, .03, 14), acero, [s * .045, .128, 0], g);
  mesh(new T.CircleGeometry(.018, 20), mat({ color: 0x2a1e10 }), [0, .065, .0385], g);
  return g;
}
/** Carpeta del banco, de pie. */
export function crearCarpetaBanco() {
  const g = new T.Group();
  mesh(new T.BoxGeometry(.24, .3, .035), mat({ color: 0x1f5c48 }), [0, .15, 0], g);
  mesh(new T.PlaneGeometry(.22, .28), hoja(440, 560, (x) => { x.fillStyle = '#236b53'; x.fillRect(0, 0, 440, 560); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(90, 190); x.lineTo(220, 100); x.lineTo(350, 190); x.fill(); for (let i = 0; i < 4; i++) x.fillRect(110 + i * 62, 205, 34, 110); x.fillRect(90, 325, 260, 26); texto(x, 'BANCO', 220, 430, 74); texto(x, 'trámite aparte', 220, 500, 42); }), [0, .15, .019], g, false);
  return g;
}
/** Mostrador de tienda, 1.5 m de ancho y 1 m de alto. */
export function crearMostradorTienda() {
  const g = new T.Group();
  mesh(new T.BoxGeometry(1.5, .95, .5), mat({ color: 0x2f4d7a }), [0, .475, 0], g);
  mesh(new T.BoxGeometry(1.6, .06, .58), mat({ color: 0xd8d2c4, roughness: .3 }), [0, .98, 0], g);
  mesh(new T.PlaneGeometry(.6, .15), hoja(660, 165, (x) => { x.fillStyle = '#f4efe2'; x.fillRect(0, 0, 660, 156); texto(x, 'SOPORTE', 330, 82, 90, '#2f4d7a'); }), [-.4, .62, .252], g, false);
  return g;
}
