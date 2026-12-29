// Mostrador: pizarra, despertador, campana y letrero de pie. Vienen de directo_dormir2, con más detalle.
import * as T from 'three';
import { cvt, mat, mesh } from '../motor/web/formas.js';
import { azar, barniz, bola, caja, cil, enMetros, madera, torno, tubo } from '../motor/web/detalle.js';

const LETRA = 'F, "Bricolage Grotesque", sans-serif';
const acero = () => mat({ color: 0xd8dce2, metalness: 1, roughness: .25 }), oro = () => mat({ color: 0xffc040, metalness: 1, roughness: .22 });
/** Estómago dibujado con tiza, con pliegues, burbujas y el líquido siempre horizontal; giro en radianes. */
function estomago(x, giro) {
  const enGiro = (f) => { x.save(); x.translate(256, 256); x.rotate(giro); f(); x.restore(); };
  const forma = () => enGiro(() => {
    x.beginPath(); x.moveTo(-42, -205); x.lineTo(2, -205); x.lineTo(2, -112);
    x.bezierCurveTo(40, -175, 150, -130, 140, -10); x.bezierCurveTo(132, 110, 20, 165, -100, 120);
    x.lineTo(-92, 62); x.bezierCurveTo(-20, 85, 20, 40, 0, -10); x.bezierCurveTo(-40, -30, -42, -60, -42, -100); x.closePath();
  });
  x.lineJoin = x.lineCap = 'round';
  forma(); const p = x.createRadialGradient(300, 200, 20, 270, 260, 230); p.addColorStop(0, '#ffd9cd'); p.addColorStop(1, '#f39c8a'); x.fillStyle = p; x.fill();
  x.save(); forma(); x.clip();
  enGiro(() => { x.strokeStyle = 'rgba(200,80,70,.4)'; x.lineWidth = 7; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(40 + i * 20, -110 + i * 22); x.bezierCurveTo(95 + i * 9, -60 + i * 20, 70 - i * 10, 30 + i * 10, -60 + i * 12, 84 + i * 9); x.stroke(); } });
  const olas = (y) => { x.beginPath(); x.moveTo(0, y); for (let i = 0; i <= 512; i += 8) x.lineTo(i, y + 4 * Math.sin(i / 26)); x.lineTo(512, 512); x.lineTo(0, 512); x.closePath(); };
  olas(268); const l = x.createLinearGradient(0, 268, 0, 430); l.addColorStop(0, 'rgba(178,226,72,.95)'); l.addColorStop(1, 'rgba(104,158,24,.97)'); x.fillStyle = l; x.fill();
  x.strokeStyle = '#e4ff9c'; x.lineWidth = 6; x.beginPath(); for (let i = 0; i <= 512; i += 8) x.lineTo(i, 268 + 4 * Math.sin(i / 26)); x.stroke();
  const r = azar(6); for (let i = 0; i < 26; i++) { x.strokeStyle = 'rgba(240,255,190,.85)'; x.lineWidth = 2.5; x.beginPath(); x.arc(110 + r() * 300, 285 + r() * 120, 3 + r() * 9, 0, 7); x.stroke(); }
  x.restore();
  forma(); x.lineWidth = 15; x.strokeStyle = '#e4553f'; x.stroke(); forma(); x.lineWidth = 4; x.strokeStyle = '#ffb3a0'; x.stroke();
}
/** Pizarra de caballete con marco de madera, bandeja, tizas y borrador, y un estómago dibujado. poner(giro) lo gira; `dibujar: (x, giro) => {}` pinta otra cosa en 512 × 512 (de directo_dormir2). */
export function crearPizarra({ giro = 0, dibujar = estomago } = {}) {
  const g = new T.Group(), tx = cvt(1024, 1024, () => {}), ho = madera(0x80502b, { relieve: .001 }), ve = madera(0x80502b, { alta: true, relieve: .001 }), osc = madera(0x5a3520, { alta: true, relieve: .001 }), laton = oro();
  const polvo = cvt(1024, 1024, (x) => { const r = azar(2); x.fillStyle = '#17303a'; x.fillRect(0, 0, 1024, 1024); x.lineCap = 'round'; for (let i = 0; i < 60; i++) { const a = r() * 1024, b = r() * 1024, l = 120 + r() * 260, q = -.5 + r() * .5; x.strokeStyle = `rgba(215,232,232,${.012 + r() * .028})`; x.lineWidth = 40 + r() * 60; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + l / 2, b + q * l, a + l, b + q * 60); x.stroke(); } });
  const poner = (a = 0) => { const x = tx.c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(polvo.c, 0, 0); x.setTransform(2, 0, 0, 2, 0, 0); x.save(); dibujar(x, a); x.restore(); tx.needsUpdate = true; };
  mesh(new T.PlaneGeometry(2.36, 2.36), new T.MeshBasicMaterial({ map: tx }), [0, 0, .0], g, false); caja(2.4, 2.4, .06, ho, [0, 0, -.04], g);
  for (const s of [-1, 1]) { caja(2.62, .15, .13, ho, [0, s * 1.235, .0], g, .035); caja(.15, 2.34, .125, ve, [s * 1.235, 0, .0], g, .035); for (const q of [-1, 1]) cil(.026, .02, laton, [s * 1.235, q * 1.235, .068], g).rotation.x = Math.PI / 2; }
  // bandeja con tizas y borrador
  caja(2.1, .05, .26, ho, [0, -1.33, .13], g, .015); caja(2.1, .07, .03, ho, [0, -1.3, .26], g, .012);
  for (const [x, c, l, a] of [[-.75, 0xffffff, .26, .1], [-.42, 0xffb3a0, .2, -.25], [-.16, 0xc9ef7a, .15, .2]]) { const t = cil(.028, l, mat({ color: c, roughness: 1 }), [x, -1.277, .13], g); t.rotation.set(0, a, Math.PI / 2); }
  caja(.42, .06, .15, madera(0xc89455, { relieve: .0006 }), [.6, -1.215, .13], g, .02); caja(.4, .06, .14, mat({ color: 0x39434d, roughness: 1 }), [.6, -1.273, .13], g, .012);
  // caballete
  for (const s of [-1, 1]) { const p = caja(.13, 3.2, .1, osc, [s * .92, -.42, -.15], g, .025); p.rotation.z = s * .07; }
  const tras = caja(.12, 3.15, .09, osc, [0, -.42, -.6], g, .025); tras.rotation.x = .28; caja(1.9, .1, .07, ho, [0, -1.62, -.14], g, .02);
  poner(giro);
  return { grupo: enMetros(g, .3), poner };
}
/** Reloj despertador rojo con campanas, martillo, asa y minutero. poner(horas) mueve las agujas; `zona` pinta de verde desde las 12 hasta esa hora, 0 la quita (de directo_dormir2). familia: reloj */
export function crearDespertador({ horas = 7, zona = 7, color = 0xe8453a } = {}) {
  const g = new T.Group(), rojo = barniz(color, { metalness: .15, side: T.DoubleSide }), cromo = acero(), dorado = oro(), negro = mat({ color: 0x241018, roughness: .4 });
  const cuerpo = torno([[0, -.26], [.5, -.26], [.74, -.22], [.84, -.1], [.86, .05], [.85, .2], [.81, .245]], rojo, g); cuerpo.rotation.x = Math.PI / 2;
  mesh(new T.TorusGeometry(.8, .062, 16, 80), rojo, [0, 0, .235], g); mesh(new T.TorusGeometry(.742, .017, 10, 80), cromo, [0, 0, .245], g);
  const esfera = cvt(1024, 1024, (x) => {
    x.scale(2, 2); const f = x.createRadialGradient(256, 230, 60, 256, 256, 256); f.addColorStop(0, '#fffdf6'); f.addColorStop(1, '#efe5cf'); x.fillStyle = f; x.fillRect(0, 0, 512, 512);
    if (zona) { x.fillStyle = 'rgba(105,218,146,.8)'; x.beginPath(); x.moveTo(256, 256); x.arc(256, 256, 250, -Math.PI / 2, -Math.PI / 2 + zona / 12 * 6.2832); x.fill(); }
    x.strokeStyle = '#241018'; for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832, l = i % 5 ? 9 : 17; x.lineWidth = i % 5 ? 2.5 : 6; x.beginPath(); x.moveTo(256 + 242 * Math.cos(a), 256 + 242 * Math.sin(a)); x.lineTo(256 + (242 - l) * Math.cos(a), 256 + (242 - l) * Math.sin(a)); x.stroke(); }
    x.fillStyle = '#241018'; x.font = `800 52px ${LETRA}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.2832 - Math.PI / 2; x.fillText(String(i), 256 + 188 * Math.cos(a), 258 + 188 * Math.sin(a)); }
  });
  mesh(new T.CircleGeometry(.745, 64), new T.MeshBasicMaterial({ map: esfera }), [0, 0, .215], g, false);
  const aguja = (largo, ancho, z) => { const p = new T.Group(); p.position.z = z; g.add(p); const s = new T.Shape(); s.moveTo(-ancho * .5, -.1); s.lineTo(-ancho, largo * .62); s.lineTo(0, largo); s.lineTo(ancho, largo * .62); s.lineTo(ancho * .5, -.1); s.closePath(); mesh(new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelSize: .006, bevelThickness: .005, bevelSegments: 2 }), negro, null, p); return p; };
  const hora = aguja(.4, .042, .235), minuto = aguja(.6, .026, .262);
  const eje = cil(.05, .05, dorado, [0, 0, .28], g); eje.rotation.x = Math.PI / 2;
  // campanas, martillo y asa
  for (const s of [-1, 1]) {
    const c = new T.Group(); c.position.set(s * .5, .78, 0); c.rotation.z = -s * .56; g.add(c); cil(.03, .22, cromo, [0, -.04, 0], c);
    torno([[.3, .04], [.315, .05], [.3, .09], [.26, .2], [.15, .28], [0, .305]], mat({ color: 0xffc040, metalness: 1, roughness: .22, side: T.DoubleSide }), c); bola(.042, cromo, [0, .315, 0], c, [1, .8, 1]);
    const pie = new T.Group(); pie.position.set(s * .5, -.7, .02); pie.rotation.z = s * .5; g.add(pie); cil(.05, .4, cromo, [0, -.16, 0], pie, .075); bola(.08, dorado, [0, -.37, 0], pie);
  }
  cil(.02, .3, cromo, [0, .98, 0], g); const mazo = cil(.055, .17, cromo, [0, 1.12, 0], g); mazo.rotation.z = Math.PI / 2;
  tubo([[-.4, 1.09, 0], [-.36, 1.3, 0], [-.17, 1.43, 0], [.17, 1.43, 0], [.36, 1.3, 0], [.4, 1.09, 0]], .03, cromo, g);
  for (const [x, y] of [[-.3, .2], [.3, .2], [0, -.3]]) { const b = cil(.09, .1, dorado, [x, y, -.3], g); b.rotation.x = Math.PI / 2; }
  const poner = (h) => { hora.rotation.z = -h / 12 * 6.2832; minuto.rotation.z = -h * 6.2832; };
  const grupo = enMetros(g, .08); poner(horas);
  return { grupo, poner };
}
/** Campana dorada de mostrador, con base torneada. pulsar(q) hunde el botón, de 0 a 1 (de directo_dormir2). */
export function crearCampana() {
  const g = new T.Group(), dorado = mat({ color: 0xffc040, metalness: 1, roughness: .16, side: T.DoubleSide }), base = barniz(0x2a1620, { side: T.DoubleSide }), cromo = acero();
  torno([[0, .0], [.5, .0], [.515, .012], [.515, .035], [.5, .05], [.47, .055], [.46, .075], [.44, .1], [.36, .11], [0, .11]], base, g); mesh(new T.TorusGeometry(.485, .009, 8, 80), dorado, [0, .056, 0], g).rotation.x = Math.PI / 2;
  cil(.035, .2, cromo, [0, .17, 0], g);
  torno([[.425, .135], [.43, .15], [.415, .165], [.4, .2], [.385, .28], [.33, .39], [.23, .475], [.1, .515], [.05, .52]], dorado, g);
  for (const [r, y] of [[.408, .185], [.392, .255]]) mesh(new T.TorusGeometry(r, .0045, 8, 80), dorado, [0, y, 0], g).rotation.x = Math.PI / 2;
  torno([[.085, .51], [.085, .53], [.06, .545], [.05, .56]], cromo, g);
  const boton = new T.Group(); g.add(boton); cil(.026, .16, cromo, [0, .6, 0], boton); torno([[.0, .655], [.075, .655], [.088, .67], [.085, .695], [.05, .715], [0, .72]], dorado, boton);
  return { grupo: enMetros(g, .1), pulsar: (q) => { boton.position.y = -.07 * q; } };
}
/** Letrero de mesa con poste torneado, marco y tornillos, con el texto que pidas y una cruz de médico opcional (de directo_dormir2). */
export function crearLetreroPie({ texto = 'MÉDICO', cruz = texto === 'MÉDICO', color = '#2f7fd8' } = {}) {
  const g = new T.Group(), ve = madera(0x7a4c2a, { alta: true, relieve: .0008 }), cromo = acero();
  const cartel = cvt(1024, 768, (x) => {
    x.scale(2, 2); const f = x.createLinearGradient(0, 0, 0, 384); f.addColorStop(0, '#ffffff'); f.addColorStop(1, '#e9eef4'); x.fillStyle = f; x.fillRect(0, 0, 512, 384);
    x.strokeStyle = color; x.lineWidth = 4; x.beginPath(); x.roundRect(16, 16, 480, 352, 16); x.stroke(); x.fillStyle = color;
    if (cruz) { x.beginPath(); x.roundRect(212, 46, 88, 208, 9); x.fill(); x.beginPath(); x.roundRect(152, 106, 208, 88, 9); x.fill(); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(218, 52, 12, 196); x.fillStyle = color; }
    const tam = cruz ? 72 : 120; x.font = `800 ${tam}px ${LETRA}`; const n = Math.min(tam, tam * 430 / x.measureText(texto).width);
    x.font = `800 ${n}px ${LETRA}`; x.textAlign = 'center'; x.fillText(texto, 256, cruz ? 334 : 192 + n * .35);
  });
  const marco = barniz(color);
  caja(1.5, 1.13, .05, marco, [0, 0, -.03], g); mesh(new T.PlaneGeometry(1.45, 1.09), new T.MeshBasicMaterial({ map: cartel }), [0, 0, .002], g, false);
  for (const s of [-1, 1]) { caja(1.62, .075, .1, marco, [0, s * .575, -.01], g, .025); caja(.075, 1.2, .1, marco, [s * .77, 0, -.01], g, .025); for (const q of [-1, 1]) { const t = cil(.022, .02, cromo, [s * .77, q * .575, .043], g); t.rotation.x = Math.PI / 2; const r = caja(.032, .006, .006, mat({ color: 0x555b63 }), [s * .77, q * .575, .053], g, .001); r.rotation.z = s * q * .7; } }
  const poste = torno([[0, -2.12], [.34, -2.12], [.36, -2.09], [.36, -2.05], [.33, -2.01], [.2, -1.97], [.13, -1.92], [.105, -1.84], [.125, -1.78], [.1, -1.7], [.085, -1.2], [.095, -.78], [.13, -.72], [.13, -.68], [.09, -.63], [.085, -.4], [0, -.38]], ve, g); poste.position.z = -.14;
  caja(.3, .2, .04, cromo, [0, -.48, -.07], g, .012);
  return enMetros(g, .2);
}
