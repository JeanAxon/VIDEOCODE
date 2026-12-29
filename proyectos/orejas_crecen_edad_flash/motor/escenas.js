// <inventario> lo escribe --usar; déjalo arriba al reescribir escenas.js
import { crearPersona } from '../../utileria/_reuso/piezas_directo/utileria/persona.js';
import { crearSilla } from '../../utileria/_reuso/cuenta_congelada_definitivo/utileria/lugares.js';
import { taller } from '../../utileria/_reuso/cuenta_congelada_definitivo/utileria/montaje.js';
// Cómo se usa (3D, en escenario()):
//   hijo: persona('hijo', { crear: crearPersona })
//   pieza(crearSilla(), [0, 0, 0], 0, 0.9)
//   prestar(taller)  // lo primero de escenario()
// </inventario>
import { crearBarberia, crearPoste, crearSillon, crearTijeras, crearRegla, crearLapiz, crearOreja, crearCaballete, crearBanca, crearConsultorio } from '../../utileria/barberia.js';

const VIDEO = { fondo: 0x2a4a58, ambiente: [0xaac8e8, 0x40261a], principal: 0xffd9b0, contraluz: [0x2cc4ff, 0xff9a3a], ella: {}, el: {} };

let julio, barbero, medico, senora, joven, barberia, poste, sillon, consulta, banca, tijeras, regla, lapiz, caba, caba2, oreja, oreja2, barras, rot30, rot93;
const OREJAS = new Map();

/** Alarga las orejas de una persona (1 = las suyas). */
function orejas(p, k = 1) {
  if (!OREJAS.has(p)) OREJAS.set(p, p.cabeza.children.filter((o) => o.isMesh && Math.abs(o.position.x) > 0.2 && Math.abs(o.position.y + 0.035) < 0.001).map((o) => [o, o.position.clone(), o.scale.clone()]));
  // de frente las orejas quedaban tapadas por el cráneo: se separan y se giran hacia la cámara
  for (const [o, pos, esc] of OREJAS.get(p)) {
    const lado = Math.sign(pos.x), dentro = Math.abs(pos.x) - Math.abs(OREJAS.get(p)[lado < 0 ? 0 : 2][1].x), giro = -lado * 0.75, fuera = 0.038 * k;
    o.rotation.y = giro; o.scale.set(esc.x * (1 + (k - 1) * 0.3), esc.y * k, esc.z * (1 + (k - 1) * 0.5));
    o.position.set(lado * (Math.abs(pos.x) - dentro + fuera + dentro * Math.cos(0.75)), pos.y - (k - 1) * 0.06, pos.z + (dentro > 0 ? dentro * Math.sin(0.75) + 0.012 : 0));
  }
}
/** Punto del mundo del lóbulo/oreja: s = 1 la izquierda de la persona, -1 la derecha. */
function puntoOreja(p, s = 1, dy = -0.06, fuera = 0.04) {
  orejas(p, p.k || 1); const o = OREJAS.get(p).find(([, pos]) => Math.sign(pos.x) === s);
  const w = p.punto([o[1].x + s * fuera, o[1].y + dy, o[1].z + 0.02]); return [w.x, w.y, w.z];
}

function rotulo(texto, w = 0.5, h = 0.16, fondo = '#f5e3bd', tinta = '#2b1a12') {
  const t = cvt(512, Math.round(512 * h / w), (c) => { const H = Math.round(512 * h / w); c.fillStyle = fondo; c.fillRect(0, 0, 512, H); c.fillStyle = tinta; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${H * 0.66}px F`; c.fillText(texto, 256, H * 0.55); });
  return new T.Mesh(new T.PlaneGeometry(w, h), mat({ color: 0xffffff, map: t, roughness: 0.8 }));
}

function escenario() {
  prestar(taller);
  julio = persona('desconocido', { crear: crearPersona, ropa: 'sueter' });
  barbero = persona('hijo', { crear: crearPersona, ropa: 'camisa' });
  medico = persona('medico', { crear: crearPersona });
  senora = persona('suegra', { crear: crearPersona, ropa: 'sueter' });
  joven = persona('novio', { crear: crearPersona, ropa: 'camisa' });
  julio.k = 1.4;
  // bigote y cejas canosas: don Julio es el mayor de la sala
  const cana = mat({ color: 0xd9d6d0, roughness: 0.8 });
  for (const s of [-1, 1]) {
    const c = julio.cabeza;
    const zb = julio.zCara(0.05, -0.17);
    c.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([v3(0, -0.165, zb + 0.035), v3(s * 0.07, -0.17, zb + 0.028), v3(s * 0.13, -0.205, julio.zCara(0.13, -0.2) + 0.012)]), 20, 0.022, 10), cana));
  }
  barberia = pieza(crearBarberia());
  poste = pieza(crearPoste(), [1.15, 1.75, -1.38]);
  sillon = pieza(crearSillon(), [0, 0, 0]);
  tijeras = pieza(crearTijeras());
  regla = pieza(crearRegla());
  lapiz = pieza(crearLapiz());
  consulta = pieza(crearConsultorio());
  banca = pieza(crearBanca(), [0, 0, -0.1]);
  caba = pieza(crearCaballete(), [0, 0, 0]);
  caba2 = pieza(crearCaballete(), [0, 0, 0]);
  oreja = crearOreja(); pieza(oreja, [0, 1.36, 0.1], 0, 0.62);
  oreja2 = crearOreja(); pieza(oreja2, [0, 1.36, 0.1], 0, 0.62);
  rot30 = pieza(rotulo('30 años'), [0, 0.98, 0.09]);
  rot93 = pieza(rotulo('93 años'), [0, 0.98, 0.09]);
  barras = new T.Group();
  [[-0.23, 0.13, '#4fdcff', '0,13'], [0, 0.175, '#ffd23f', '0,17'], [0.23, 0.22, '#ffa03c', '0,22']].forEach(([x, v, col, txt]) => {
    const h = v * 2.2; const b = mesh(rr(0.15, h, 0.07, 0.015), mat({ color: col, roughness: 0.5 }), [x, 1.02 + h / 2, 0.05], barras);
    const r = rotulo(txt, 0.19, 0.09); r.position.set(x, 1.02 + h + 0.07, 0.09); barras.add(r);
  });
  pieza(barras);
}

function ocultar() { if (julio) { for (const p of [julio, barbero, medico, senora, joven]) if (p) orejas(p, p.k || 1); oreja.lobulo(1); oreja.resorte(0); oreja.marca(false); oreja2.lobulo(1); oreja2.resorte(0); oreja2.marca(false); } }

const BRAZOS = { manoI: { en: [0.36, 0.76, 0.06], dedos: [0, -0.1, 1], palma: [0, -1, 0], pose: 'apoyada' }, manoD: { en: [-0.36, 0.76, 0.06], dedos: [0, -0.1, 1], palma: [0, -1, 0], pose: 'apoyada' } };
/** Pies sobre el estribo del sillón: las rodillas suben y el muslo pasa por encima del asiento. */
function enEstribo(p, x = 0) { const y = p.ficha.tobillo * p.grupo.scale.y + 0.18; return [-1, 1].map((q) => [x + q * 0.09, y, 0.45, q * 0.1, 0]); }
/** Don Julio sentado en el sillón. */
function sentado(u, extra = [{}]) {
  const [a, ...r] = extra;
  const pies = enEstribo(julio); // en cada momento: gente() no hereda los pies
  gente(julio, u, [{ en: [0, -0.02], giro: 0, sienta: 0.55, ...BRAZOS, cara: CARA.calma, ...a }, ...r, ...VIVO(1)].map((m) => ({ ...m, pies })));
  vive(julio, u, 0);
}
/** El peluquero de pie a su lado. */
function peluquero(u, extra = [{}], x = 0.58, z = -0.28, giro = -0.55) {
  const [a, ...r] = extra;
  gente(barbero, u, [{ en: [x, z], giro, cara: CARA.calma, ...a }, ...r, ...VIVO(-0.8)]);
  vive(barbero, u, 2);
}
/** Giros pequeños de cabeza y torso para que nadie se quede quieto. */
const VIVO = (f = 1) => [{ t: 1.0, cabeza: [0.12, -0.2 * f, 0.05], inclina: 0.06 }, { t: 1.9, cabeza: [-0.06, 0.18 * f, -0.04], inclina: 0 }, { t: 2.8, cabeza: [0.1, -0.1 * f, 0], inclina: 0.05 }, { t: 3.7, cabeza: [0, 0.12 * f, 0], inclina: 0 }];
/** La cabeza nunca queda quieta del todo. */
function vive(p, u, f) { p.cabeza.rotation.y += 0.09 * Math.sin(u * 2.3 + f); p.cabeza.rotation.x += 0.05 * Math.sin(u * 3.1 + f); p.grupo.updateMatrixWorld(true); }
/** Encuadre de los dos: sillón y peluquero. */
const par = (o = {}) => enc([0.3, 1.18, -0.12], 'medio', { d: 4.3, ...o });
const LOCAL = [barberia, poste, sillon];
function local(ver, t, luz = 'manana') { poste.girar(t); mundo({ luz, fondo: 0xa9cfc4, ver: [barberia, poste, sillon, ...ver] }); }
const jx = () => enc(julio, 'primer');
function conUtil(p, u, obj, punto, { eje = [0, 1, 0], en = [0, 0, 0], giro = -0.55, lado = 'D', cara = CARA.calma, x = 0.58, z = -0.28, mirar = [0, 0, 0] } = {}) {
  gente(p, u, [{ en: [x, z], giro, cara, cabeza: mirar, [lado === 'D' ? 'manoD' : 'manoI']: asir(p, lado, punto, { giro }) }]);
  empuña(p, lado, obj, { en, eje });
}

/* consultorio */
function consultorio(u, t, hablaM = false) {
  mundo({ luz: 'banco', ver: [consulta, medico, senora, sillon, regla] });
  gente(senora, u, [{ en: [-0.05, 0], giro: -0.45, sienta: 0.55, manoI: { en: [0.2, 0.72, 0.28], dedos: [-0.3, 0, 1], palma: [0, -1, 0], pose: 'relajada' }, manoD: { en: [-0.14, 0.72, 0.3], dedos: [0.3, 0, 1], palma: [0, -1, 0], pose: 'relajada' }, cara: CARA.calma }, { t: 1.2, cara: CARA.susto }, ...VIVO(1)].map((m) => ({ ...m, pies: enEstribo(senora, -0.05) })));
  const o = puntoOreja(senora, 1, -0.12, 0.11); o[0] += 0.09; // al lado de la oreja, sin taparla
  gente(medico, u, [{ en: [0.5, -0.22], giro: -0.75, inclina: 0.1, cabeza: [0.12, 0, 0], manoD: asir(medico, 'D', o, { giro: -0.75 }), cara: hablaM ? cara('calma', habla(t)) : CARA.calma }]);
  empuña(medico, 'D', regla, { en: [0, 0, 0], eje: [0, 1, 0] });
}

function planos({ at, add }) {
  // 1. el tirón
  const tiron = (u, t, k) => {
    local([julio, barbero], t);
    julio.k = 1.4 + k; sentado(u, [{ cara: cara('susto'), cabeza: [0, 0, -0.16 * Math.min(1, k * 2)] }]);
    const e = puntoOreja(julio, 1, -0.09 - k * 0.04, 0.045);
    gente(barbero, u, [{ en: [0.56, -0.24], giro: -0.6, cara: CARA.risa, manoD: pellizca(barbero, 'D', e) }]);
    toca(barbero, 'D', julio.cabeza, 'la oreja', 8); julio.k = 1.4;
  };
  add(at(1, 0), (t, u) => { tiron(u, t, 0.25 + 0.3 * ss(0.3, 1.4, u)); golpe(u, par({ az: 8 })); AL.f = () => titulo(u, '¿ME LA ESTIRÓ?', 260, 92, '#fff', 0.05); });
  add(at(1, 'estirado'), (t, u) => { tiron(u, t, 0.55 + 0.25 * ss(0, 0.8, u)); acercar(u, enc([0.22, 1.2, 0], 'primer', { az: 14, d: 3.6 })); });
  add(at(1, 'puros'), (t, u) => { tiron(u, t, 0.5 + 0.3 * Math.abs(Math.sin(u * 9))); acercar(u, par({ az: -12, d: 5.0 })); temblor(u); });

  // 2. el peluquero se defiende
  add(at(2, 0), (t, u) => {
    local([julio, barbero, tijeras], t); sentado(u, [{ cabeza: [0, 0.35, 0], cara: CARA.enojo }]);
    conUtil(barbero, u, tijeras, [0.52, 1.25, 0.05], { giro: -0.45, cara: cara('susto', habla(t)) });
    gente(barbero, u, [{ en: [0.58, -0.28], giro: -0.45, cara: cara('susto', habla(t)), manoI: { loc: true, en: [0.12, 0.38, 0.3], dedos: [-0.7, 0.5, 0], palma: [0, 0, -1], pose: 'abierta' }, manoD: asir(barbero, 'D', [0.4, 1.12, 0.02], { giro: -0.45 }) }]);
    empuña(barbero, 'D', tijeras, { eje: [0, 1, 0] });
    acercar(u, par({ az: -10, d: 5.2 }));
  });
  add(at(2, 'solo'), (t, u) => {
    local([julio, barbero, tijeras], t); sentado(u, [{ cara: CARA.duda }]);
    const c = julio.punto([0.12, 0.5, 0.05]);
    conUtil(barbero, u, tijeras, [c.x + 0.05 + 0.02 * Math.sin(u * 16), c.y + 0.07, c.z], { giro: -0.6, cara: cara('feliz', habla(t)), x: 0.52, z: -0.22 });
    acercar(u, par({ az: 14, el: 8, d: 5.0 })); AL.f = () => titulo(u, 'corta… ¿qué pelo?', 270, 70, '#ffd23f', 0.5);
  });
  add(at(2, 'orejas'), (t, u) => {
    local([julio, barbero], t); sentado(u, [{ cara: CARA.susto }]);
    peluquero(u, [{ cara: cara('calma', habla(t)) }, { t: 0.2, gesto: 'señalar', a: puntoOreja(julio, 1, 0, 0.1), dura: 2, lado: 'D' }]);
    toma(u, par({ az: -18, d: 5.2 }), par({ az: -8, d: 4.4 }), 2);
  });

  // 3. la prueba
  add(at(3, 0), (t, u) => {
    local([julio, barbero, regla], t); sentado(u, [{ cara: CARA.duda }]);
    conUtil(barbero, u, regla, [0.38, 1.28, 0.2], { giro: -0.3, cara: cara('picaro', habla(t)) });
    golpe(u, par({ az: -6, d: 4.4 })); AL.f = () => titulo(u, 'LA PRUEBA', 260, 100, '#4fdcff', 0.1);
  });
  add(at(3, 'médico'), (t, u) => { consultorio(u, t); acercar(u, enc([0.26, 1.1, 0], 'medio', { az: -8, d: 5.0 })); AL.f = () => fuente(u, 'Heathcote · BMJ, 1995'); });
  add(at(3, 'regla'), (t, u) => { consultorio(u, t); const s = puntoOreja(senora, 1, -0.02, 0.05); acercar(u, enc([s[0], s[1], s[2]], 'primer', { az: -4, d: 2.2 })); AL.f = () => fuente(u, 'Heathcote · BMJ, 1995'); });
  add(at(3, 'doscientas'), (t, u) => { consultorio(u, t, true); alejar(u, enc([0.26, 1.15, 0], 'amplio', { az: 6, d: 5.6 })); AL.f = () => { titulo(u, `${Math.round(206 * ss(0, 1.1, u))} pacientes`, 330, 120, '#ffd23f', 0); fuente(u, 'Heathcote · BMJ, 1995'); }; });

  // 4. comparación por edad
  const dosOrejas = (u, k) => {
    mundo({ luz: 'banco', ver: [consulta, caba, caba2, oreja, oreja2, rot30, rot93] });
    caba.grupo ? 0 : 0;
    caba.position.set(-0.34, 0, 0); caba2.position.set(0.34, 0, 0); caba.scale.set(0.72, 1, 1); caba2.scale.set(0.72, 1, 1);
    oreja.grupo.position.set(-0.34, 1.33, 0.045); oreja2.grupo.position.set(0.34, 1.33, 0.045);
    oreja.grupo.scale.setScalar(0.44); oreja2.grupo.scale.set(0.45 + 0.02 * k, 0.44 + 0.17 * k, 0.45);
    rot30.position.set(-0.34, 1.75, 0.04); rot93.position.set(0.34, 1.75, 0.04); rot30.scale.setScalar(0.9); rot93.scale.setScalar(0.9);
  };
  add(at(4, 0), (t, u) => { dosOrejas(u, 0.4 * ss(0.4, 1.6, u)); golpe(u, enc([0, 1.3, 0], 'amplio', { d: 4.6 })); AL.f = () => { titulo(u, 'de 30 a 93 años', 260, 88, '#fff', 0.1); fuente(u, 'Heathcote · BMJ, 1995'); }; });
  add(at(4, 'mayores'), (t, u) => { dosOrejas(u, ss(0, 1, u)); toma(u, enc([0, 1.3, 0], 'amplio', { d: 4.4 }), enc([0.3, 1.3, 0], 'medio', { d: 3.0, az: -8 }), 1.6); AL.f = () => { titulo(u, 'más largas', 260, 110, '#ffa03c', 0.2); fuente(u, 'Heathcote · BMJ, 1995'); }; });

  // 5. el ritmo
  add(at(5, 0), (t, u) => { consultorio(u, t); const s = puntoOreja(senora, 1, -0.05, 0.05); acercar(u, enc([s[0] + 0.05, s[1], s[2]], 'primer', { az: 8, el: 4, d: 2.0 })); AL.f = () => { titulo(u, '+0,22 mm al año', 260, 100, '#ffd23f', 0.2); fuente(u, 'Heathcote · BMJ, 1995'); }; });
  add(at(5, 'cada'), (t, u) => {
    local([julio, barbero], t); sentado(u, [{ cara: CARA.duda }]);
    peluquero(u, [{ cara: cara('calma', habla(t)) }, { t: 0.1, gesto: 'contar con los dedos', hasta: 3, dura: 2, lado: 'D' }]);
    acercar(u, par({ az: -16, d: 4.8 })); AL.f = () => titulo(u, 'por cada año cumplido', 270, 68, '#fff', 0.1);
  });

  // 6. el lápiz
  const conLapiz = (u, t, c) => {
    local([julio, barbero, lapiz], t); sentado(u, [{ cara: CARA.duda, cabeza: [0, 0.1, 0] }]);
    const e = puntoOreja(julio, 1, -0.05, 0.09);
    conUtil(barbero, u, lapiz, [e[0] + 0.05, e[1] - 0.01, e[2] + 0.06], { giro: -0.6, cara: c, x: 0.56, z: -0.22 });
  };
  add(at(6, 0), (t, u) => { conLapiz(u, t, cara('calma', habla(t))); acercar(u, par({ az: 12, d: 5.0 })); AL.f = () => titulo(u, 'en 30 años…', 260, 100, '#fff', 0.1); });
  add(at(6, 'grueso'), (t, u) => { conLapiz(u, t, cara('picaro', habla(t))); const e = puntoOreja(julio, 1, -0.03, 0.08); acercar(u, enc(e, 'detalle', { az: 8, d: 1.2 })); AL.f = () => { titulo(u, '≈ 6,6 mm', 270, 130, '#ffd23f', 0.2); titulo(u, 'casi un lápiz (7 mm)', 440, 56, '#fff', 0.5); }; });
  add(at(6, 'dice'), (t, u) => { conLapiz(u, t, cara('calma', habla(t))); toma(u, par({ az: -20, d: 5.4 }), par({ az: -8, d: 4.4 }), 1.5); });

  // 7. don Julio protesta
  add(at(7, 0), (t, u) => { local([julio], t); sentado(u, [{ cara: cara('enojo', habla(t)) }]); golpe(u, enc(julio, 'primer', { az: -10, d: 1.9 })); });
  add(at(7, 'nadie'), (t, u) => { local([julio], t); sentado(u, [{ cara: cara('enojo', habla(t)) }, { t: 0.15, manoD: { en: [-0.34, 1.12, 0.22], dedos: [0, 1, 0.1], palma: [0.3, 0, 1], pose: 'uno' } }]); acercar(u, enc(julio, 'medio', { az: 12, d: 2.7 })); });

  // 8. la duda es buena
  add(at(8, 0), (t, u) => { local([julio, barbero], t); sentado(u, [{ cara: CARA.picaro }]); peluquero(u, [{ cara: cara('calma', habla(t)) }, { t: 0.4, cabeza: [0.22, 0, 0] }, { t: 0.7, cabeza: [-0.02, 0, 0] }, { t: 1, cabeza: [0.18, 0, 0] }]); acercar(u, par({ az: -14, d: 4.6 })); });
  const espera = (u, t) => {
    mundo({ luz: 'manana', fondo: 0xa9cfc4, ver: [barberia, poste, banca, joven, senora] }); poste.girar(t);
    gente(joven, u, [{ en: [-0.4, -0.1], giro: 0.2, sienta: 0.48, cara: CARA.feliz, manoI: { en: [-0.22, 0.68, 0.18], dedos: [0, -0.2, 1], palma: [0, -1, 0], pose: 'apoyada' }, manoD: { en: [-0.58, 0.68, 0.18], dedos: [0, -0.2, 1], palma: [0, -1, 0], pose: 'apoyada' } }, ...VIVO(1)]);
    gente(senora, u, [{ en: [0.4, -0.1], giro: -0.2, sienta: 0.48, cara: CARA.calma, manoI: { en: [0.55, 0.68, 0.18], dedos: [0, -0.2, 1], palma: [0, -1, 0], pose: 'apoyada' }, manoD: { en: [0.24, 0.68, 0.18], dedos: [0, -0.2, 1], palma: [0, -1, 0], pose: 'apoyada' } }, { t: 0.9, cara: CARA.feliz }, ...VIVO(-1)]);
  };
  add(at(8, 'compararon'), (t, u) => { espera(u, t); toma(u, enc([0, 1.05, 0], 'medio', { d: 5.4, az: -10 }), enc([0, 1.05, 0], 'medio', { d: 4.9, az: 6 }), 2.2); AL.f = () => titulo(u, 'personas distintas', 270, 96, '#ffd23f', 0.3); });
  add(at(8, 'mismas'), (t, u) => { espera(u + 1.6, t); acercar(u, enc([0, 1.1, 0], 'medio', { d: 4.7, az: 12 })); AL.f = () => titulo(u, 'no la misma con los años', 270, 70, '#fff', 0.1); });

  // 9. otros estudios
  const grafica = () => { mundo({ luz: 'banco', ver: [consulta, caba, barras] }); caba.position.set(0, 0, 0); caba.scale.setScalar(1); barras.position.set(0, 0, 0); };
  add(at(9, 0), (t, u) => { grafica(); barras.scale.set(1, 1, 1); golpe(u, enc([0, 1.3, 0], 'medio', { d: 3.0 })); AL.f = () => { titulo(u, 'mm por año', 270, 90, '#fff', 0.1); fuente(u, 'BMJ 1995 · Meijerman 2007'); }; });
  add(at(9, 'todos'), (t, u) => { dosOrejas(u, 1); toma(u, enc([0, 1.3, 0], 'amplio', { d: 4.6, az: -14 }), enc([0, 1.3, 0], 'amplio', { d: 4.1, az: 8 }), 2); AL.f = () => { titulo(u, 'en todos, más con la edad', 270, 68, '#ffd23f', 0.1); fuente(u, 'BMJ 1995 · Meijerman 2007'); }; });

  // 10. el lóbulo
  const laOreja = (k = 1) => { mundo({ luz: 'banco', ver: [consulta, caba, oreja] }); caba.position.set(0, 0, 0); caba.scale.setScalar(1); oreja.grupo.position.set(0, 1.43, 0.05); oreja.grupo.scale.setScalar(0.55); oreja.lobulo(k); };
  add(at(10, 0), (t, u) => { laOreja(1 + 0.45 * ss(0.4, 1.8, u)); acercar(u, enc([0, 1.35, 0.1], 'medio', { d: 2.7, az: -12 })); AL.f = () => { titulo(u, 'EL LÓBULO', 270, 110, '#ffa03c', 0.6); fuente(u, 'Meijerman 2007 · 1353 personas'); }; });
  add(at(10, 'donde'), (t, u) => { laOreja(1.45 + 0.06 * Math.sin(u * 5)); oreja.marca(true); acercar(u, enc([0, 1.22, 0.1], 'primer', { d: 2.0, az: 16 })); AL.f = () => fuente(u, 'Meijerman 2007 · 1353 personas'); });

  // 11. el cartílago
  add(at(11, 0), (t, u) => { laOreja(1); oreja.resorte(0.02 + 0.1 * ss(0.5, 1.5, u)); acercar(u, enc([0, 1.45, 0.12], 'primer', { d: 2.2, az: 24 })); AL.f = () => { titulo(u, 'menos elastina', 270, 96, '#4fdcff', 0.6); fuente(u, 'Riedler 2017'); }; });
  add(at(11, 'resorte'), (t, u) => { laOreja(1.1); oreja.resorte(0.3 + 0.55 * Math.abs(Math.sin(u * 4)) * Math.exp(-u * 0.5)); acercar(u, enc([0, 1.4, 0.12], 'primer', { d: 2.3, az: -26 })); AL.f = () => fuente(u, 'Riedler 2017'); });
  add(at(11, 'gravedad'), (t, u) => { laOreja(1.1 + 0.3 * ss(0.1, 1.2, u)); oreja.resorte(0.8 + 0.2 * ss(0, 1, u)); toma(u, enc([0, 1.35, 0.1], 'medio', { d: 2.7, az: 10 }), enc([0, 1.3, 0.1], 'medio', { d: 2.5, az: -4 }), 1.8); AL.f = () => { titulo(u, '↓ gravedad', 270, 100, '#ffd23f', 0.1); titulo(u, '(se cree)', 420, 56, '#fff', 0.4); }; });

  // 12. ¿cien años?
  add(at(12, 0), (t, u) => { local([julio, barbero], t); julio.k = 1.7; sentado(u, [{ cara: cara('risa', habla(t)) }, { t: 0.5, manoD: { en: [-0.34, 1.45, 0.14], dedos: [0, 1, 0], palma: [0.2, 0, 1], pose: 'puño' }, manoI: { en: [0.34, 1.45, 0.14], dedos: [0, 1, 0], palma: [-0.2, 0, 1], pose: 'puño' } }, { t: 1.6, manoD: { en: [-0.38, 1.46, 0.16], dedos: [0, 1, 0], palma: [0.2, 0, 1], pose: 'puño' } }, { t: 2.4, manoD: { en: [-0.32, 1.28, 0.2], dedos: [0, 1, 0], palma: [0.2, 0, 1], pose: 'puño' }, inclina: -0.1 }, { t: 3.0, manoD: { en: [-0.38, 1.45, 0.16], dedos: [0, 1, 0], palma: [0.2, 0, 1], pose: 'puño' }, inclina: 0.08 }]); peluquero(u, [{ cara: CARA.susto }, { t: 1.6, cara: CARA.risa, manoD: { loc: true, en: [-0.2, 0.45, 0.28], dedos: [0, 1, 0.2], palma: [0.2, 0, 1], pose: 'abierta' } }, { t: 2.8, cabeza: [0.2, 0.2, 0], inclina: 0.1 }], 0.66, -0.32); grua(u, par({ az: 6, d: 4.9 }), -6, 1.4); julio.k = 1.4; });
  add(at(12, 'vivir'), (t, u) => { local([julio], t); julio.k = 1.7; sentado(u, [{ cara: cara('feliz', habla(t)), cabeza: [-0.08, 0, 0.1] }, { t: 0.3, manoD: { en: [-0.34, 1.35, 0.16], dedos: [0, 1, 0], palma: [0.2, 0, 1], pose: 'uno' }, cabeza: [0.08, -0.15, -0.08], inclina: 0.08 }]); acercar(u, enc(julio, 'primer', { az: -16, d: 1.9 })); julio.k = 1.4; AL.f = () => titulo(u, '¿100 AÑOS?', 260, 120, '#ffd23f', 0.2); });

  // 13. el peluquero niega
  add(at(13, 0), (t, u) => { local([julio, barbero], t); sentado(u, [{ cara: CARA.feliz }, { t: 0.8, cara: CARA.duda }]); peluquero(u, [{ cara: cara('calma', habla(t)), cabeza: [0, 0.3, 0] }, { t: 0.3, cabeza: [0, -0.3, 0] }, { t: 0.6, cabeza: [0, 0.25, 0] }, { t: 0.9, cabeza: [0, -0.15, 0] }]); acercar(u, par({ az: -10, d: 4.5 })); });
  add(at(13, 'lóbulo'), (t, u) => { local([julio], t); sentado(u, [{ cara: CARA.triste }]); const e = puntoOreja(julio, 1, -0.06, 0.02); acercar(u, enc([e[0] - 0.1, e[1] + 0.05, e[2]], 'detalle', { az: 30, d: 1.6 })); AL.f = () => { titulo(u, 'lóbulo largo ≠ vida larga', 270, 68, '#ffa03c', 0.2); fuente(u, 'Grammaticos 2019 · estudio pequeño'); }; });

  // 14. el corte
  add(at(14, 0), (t, u) => { local([julio, barbero], t); sentado(u, [{ cara: cara('triste', habla(t)), cabeza: [0, 0.3, 0] }, { t: 0.7, manoI: { en: [0.33, 1.2, 0.2], dedos: [-0.3, 1, 0], palma: [-1, 0, -0.2], pose: 'abierta' }, manoD: { en: [-0.33, 1.2, 0.2], dedos: [0.3, 1, 0], palma: [1, 0, -0.2], pose: 'abierta' } }]); peluquero(u, [{ cara: CARA.calma, cabeza: [0.15, 0, 0] }]); acercar(u, par({ az: -6, d: 4.8 })); });
  add(at(14, 'corte'), (t, u) => { local([julio], t); sentado(u, [{ cara: cara('duda', habla(t)), cabeza: [0, 0, 0.12] }]); acercar(u, enc(julio, 'primer', { az: 22, d: 1.9 })); });

  // 15. el remate
  add(at(15, 0), (t, u) => { local([julio, barbero], t); sentado(u, [{ cara: CARA.duda, cabeza: [0.25, 0, 0] }]); peluquero(u, [{ cara: CARA.duda, cabeza: [0.3, 0, 0], inclina: 0.12 }]); toma(u, par({ az: 4, el: 12, d: 5.0 }), par({ az: 10, el: 18, d: 4.3 }), 2); });
  add(at(15, 'con'), (t, u) => { local([julio, barbero], t); sentado(u, [{ cara: CARA.susto }]); peluquero(u, [{ cara: cara('picaro', habla(t)) }, { t: 0.1, gesto: 'encoger hombros', dura: 1.6 }]); acercar(u, par({ az: -16, d: 4.6 })); });
  add(at(15, 'milagro'), (t, u) => { local([julio], t); julio.k = 1.65; sentado(u, [{ cara: CARA.triste }, { t: 0.7, cara: CARA.enojo }]); golpe(u, enc(julio, 'primer', { az: 0, d: 2.1 })); julio.k = 1.4; });
}
