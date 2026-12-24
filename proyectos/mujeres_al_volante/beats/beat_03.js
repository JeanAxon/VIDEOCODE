// Beat 03 · «Él le recuerda la noche que tardó diez minutos en estacionarse. Y en una prueba los hombres sí estacionaron mejor y más rápido.»
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { llaves, cono, botella } from '../utileria/objetos.js';
import { sujetar } from '../utileria/agarres.js';
import { carro } from '../utileria/carro.js';
import { calle, lucesNoche } from '../utileria/lugar.js';
import { caja, malla, mate, grano } from '../utileria/malla.js';
import { cinturon } from '../utileria/cinturon.js';
import { sentado, manoVolante } from '../utileria/cabina.js';
import { decorado, persona, entrar, gesto, NARANJA, AZUL } from '../utileria/escena.js';
import { palabras, sube, curva, onda } from '../utileria/animar.js';
import { poses, viva, abrir, mecerLlaves, mecerPelo, girar, camina } from '../utileria/accion.js';

const w = palabras('beat_03');
/* 1 · el volante de aire: las dos manos giran alrededor del mismo centro */
const TIMON = [-0.34, 1.98, 0.48]; const EJE = [0.316, 0, 0.949];
const giroAire = (t) => 0.62 * Math.sin((t - 0.8) * 5.4) * (1 - 0.35 * sube(t, 0.6, 0.3));
const manoAire = (s, en, a) => { const g = (v) => girar(v, EJE, a); const r = g(en.map((v, i) => v - TIMON[i])); return { en: r.map((v, i) => v + TIMON[i]), dedos: g(s > 0 ? [0.24, 0.30, 0.93] : [0.44, 0.30, 0.85]), palma: g(s > 0 ? [-0.90, -0.35, 0.33] : [0.92, -0.35, -0.38]), pose: 'volante', codo: [s * 0.8, -1, -0.1] }; };
/* 2 · la noche de los diez minutos: el carro entra, sale y vuelve a entrar; él cambia de postura en cada salto de tiempo */
const SALTO1 = 1.40; const SALTO2 = w('diez') - 0.02; const FIN = 2.52;
const SUYO = (t) => poses(t, [{ x: -2.62, z: -7.2, g: 0.02, v: 0 }, { t: 0.90, d: 0.50, z: -2.0, x: -2.40, g: 0.16, v: 0.35 }, { t: SALTO1 + 0.02, d: 0.44, z: -5.0, x: -2.75, g: -0.10, v: -0.45 }, { t: SALTO2 - 0.02, d: FIN - SALTO2 + 0.02, z: -0.55, x: -2.50, g: 0.20, v: 0.30 }]);
const SENTADO = { pos: [-4.74, 0.33, 4.10], giro: 0.62, inclina: 0.30, cara: gesto('hartazgo', { cabeza: [-0.10, 0.10, -0.12], abre: 0.42, mira: [0.1, 0.05] }), pies: [[-4.14, 0.09, 4.92, 0.45], [-3.86, 0.09, 4.66, 0.75]], rodillas: [[0.4, 1, 0.5], [0.5, 1, 0.3]],
  manoI: { en: [-4.40, 1.07, 4.44], dedos: [-0.15, 0.95, -0.15], palma: [-0.6, 0.2, -0.8], pose: 'puño', codo: [0.3, -1, 0.3] }, manoD: { en: [-4.44, 0.74, 4.66], dedos: [0.5, -0.7, 0.3], palma: [0.2, -0.5, 0.2], pose: 'relajada', codo: [-0.6, -0.4, 0] } };
/* 3 · la prueba: el naranja entra de una vez; el azul duda ante el cono, retrocede y acaba torcido */
// los dos ya vienen rodando cuando empieza el plano; el naranja avanza sin parar y se detiene en «mejor»
const LLEGA = w('mejor') + 0.10; const ELLOS = (t) => ({ x: -2.05, z: 10.4 * (1 - Math.min(1, Math.max(0, (t - 3.30) / (LLEGA - 3.30)))) ** 1.7, g: 0 });
const ELLAS = (t) => poses(t, [{ x: 2.05, z: 12.0, g: 0 }, { t: 3.20, d: 1.45, z: 7.95, x: 2.26, g: -0.09 }, { t: 4.80, d: 0.85, z: 9.7, x: 2.02, g: 0.03 }, { t: 5.62, d: 0.80, z: 8.9, x: 1.95, g: 0 }, { t: 6.38, d: 1.26, z: 0.30, x: 2.12, g: -0.085 }]); // acaba torcido, con la cola lejos de los conos de dentro
const rodar = (coche, metros, volante = 0) => coche.ruedas.forEach((r, i) => { r.rotation.order = 'YXZ'; r.rotation.set(0, i < 2 ? volante : 0, -metros / 0.51); });

/** Suelo de la prueba visto desde arriba: dos cajones pintados y conos en las esquinas. */
function pista() {
  const g = new THREE.Group(); const piso = malla(new THREE.PlaneGeometry(30, 40), mate('#3b3848', { roughness: 0.9, bumpMap: grano('pared', 20, 26), bumpScale: 0.8 })); piso.rotation.x = -Math.PI / 2; g.add(piso); const bl = mate('#f2e8cf', { roughness: 0.8 });
  for (const x of [-2.05, 2.05]) { for (const s of [-1, 1]) { g.add(caja(0.13, 0.012, 7.7, bl, x + s * 1.85, 0.008, 0, 0.004)); for (const z of [-3.95, 3.95]) { const c = cono(); c.scale.setScalar(1.25); c.position.set(x + s * 1.85, 0, z); g.add(c); } } g.add(caja(3.7, 0.012, 0.13, bl, x, 0.008, -3.85, 0.004)); }
  g.luces = lucesNoche(g, { clave: 3.0, naranja: 1.2, azul: 1.2, relleno: 1.5 }); const k = g.luces.clave; k.position.set(4, 12, 5); k.target.position.set(0, 0, 0); Object.assign(k.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 30 }); return g;
}

export const beat03 = armarBeat({
  id: 'beat_03', ambiente: 0.16,
  rotulos: [{ texto: '1 MIN', de: 0.92, a: 1.40, seco: true, y: 138, px: 96, color: '#ffffff' }, { texto: '5 MIN', de: 1.40, a: 1.86, seco: true, y: 138, px: 96, color: '#ffffff' }, { texto: '10 MIN', de: 1.86, a: 3.40, seco: true, y: 138, px: 96, color: '#ffffff' }, { texto: 'ELLOS', de: 3.62, x: 196, y: 150, px: 58, color: NARANJA }, { texto: 'ELLAS', de: 3.86, x: 524, y: 150, px: 58, color: AZUL }],
  construir(ctx, { grupo }) {
    const noche = decorado({ luces: { azul: 0.35 } }); /* con más azul, el pliegue de la risa parecía una lágrima */ const otra = new THREE.Group(); otra.add(calle().avanzar(5)); { const k = lucesNoche(otra, { en: [-3.0, 0, 2.2] }).clave; Object.assign(k.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); } const cen = pista(); grupo.add(noche, otra, cen);
    const el = persona('el'); const ella = persona('ella'); const ll = llaves(0.88); const bo = botella(); bo.position.set(1.05, 2.527, -2.50);
    const suyo = carro('#1f5d6b', { faros: true }); suyo.position.set(-2.50, 0, -0.55); suyo.rotation.y = -Math.PI / 2 + 0.20; otra.add(suyo); // viene hacia la cámara, torcido respecto al hueco
    { const v = suyo.vidrios[0]; v.material = new THREE.MeshPhysicalMaterial({ color: '#9cc3d0', roughness: 0.2, transparent: true, opacity: 0.10, envMapIntensity: 0.3, side: THREE.DoubleSide, depthWrite: false }); } // parabrisas claro: a ella se la tiene que ver
    { const bl = mate('#f2e8cf', { roughness: 0.8 }); otra.add(caja(0.13, 0.012, 8.2, bl, -0.95, 0.012, -0.4, 0.004), caja(3.5, 0.012, 0.13, bl, -2.70, 0.012, 3.70, 0.004)); } // el hueco pintado: así se ve lo torcido que va
    /* ella al volante: se posa con el mundo sin girar (el cinturón mide la ropa con rayos) y luego todo el puesto se mete en el carro */
    const sitioElla = new THREE.Group(); const cinto = cinturon(ella, 'conductora'); sitioElla.add(cinto); const luzDentro = new THREE.PointLight('#ffd9b0', 0.9, 1.9, 1.6); luzDentro.position.set(0.30, 1.62, 0.95); sitioElla.add(luzDentro);
    const a = carro('#c9682a', { dentro: false }); a.rotation.y = Math.PI / 2; a.position.set(-2.05, 0, 0); const b = carro('#1f7f95', { dentro: false }); b.rotation.y = Math.PI / 2 - 0.13; b.position.set(2.02, 0, 0.36); cen.add(a, b); for (const c of [a, b]) c.vidrios.forEach((v) => { v.material = mate('#0b0f16', { roughness: 0.18, clearcoat: 1, side: THREE.DoubleSide }); });
    return { sets: { noche, otra, cen }, actores: [el, ella, ll, bo], a, b, suyo, sitioElla, cinto, el, ella, ll, bo, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PM', en: 'Él', cuadros: [['b03_p1', 'imita un volante', 0.8]], montar(e, camara, t) { // desde el lado de él: volante de aire con las llaves colgando; ella baja la mirada
      entrar(e, 'noche', [e.el, e.ella, e.ll, e.bo]); const { el, ella, ll } = e; /* para tener las dos manos libres dejó la botella en el techo */
      const a = giroAire(t); const I = (s) => manoAire(1, [-0.10, 1.98, 0.40], giroAire(s)).en;
      el.posar({ pos: [-0.52, el.alto, 0], ...abrir(viva(poses(t, [{ giro: 0.35, inclina: 0, cara: gesto('descaro', { cabeza: [-0.02, 0.30, 0.02], mira: [0.20, 0] }) }, { t: 0.10, d: 0.30, q: 0.6, inclina: 0.04, cara: gesto('triunfo', { cabeza: [-0.06, 0.35, 0.10], mira: [0.20, 0] }) }]), t)), lado: -0.05 * a, manoI: manoAire(1, [-0.10, 1.98, 0.40], a), manoD: manoAire(-1, [-0.58, 1.98, 0.56], a) }); sujetar(el, 'I', ll, 'llaves'); ll.encarar(-0.45); mecerLlaves(ll, t, -0.5, I, { tope: 0.5, topeZ: 0.3 });
      const baja = [{ giro: -0.70, cara: gesto('hartazgo', { cabeza: [-0.02, 0.04, 0.02], abre: 0.85, enojo: 0.15, pena: 0.4, mira: [-0.38, 0.08], cejaI: 0.2 }) }, { t: w('recuerda') - 0.10, d: 0.34, giro: -0.80, cara: gesto('verguenza', { mira: [-0.16, -0.30] }) }];
      ella.posar({ pos: [0.72, ella.alto, -0.10], ...abrir(viva(poses(t, baja), t, { ojos: [0.34] })), manoI: { loc: true, en: [0.02, 0.10, 0.20], dedos: [-0.9, -0.35, 0.1], palma: [0, 0.1, -1], pose: 'relajada', codo: [0.9, -0.5, -0.2] }, manoD: { loc: true, en: [-0.09, 0.13, 0.22], dedos: [0.85, -0.45, 0.1], palma: [0, 0.1, -1], pose: 'relajada', codo: [-0.9, -0.5, -0.2] } }); mecerPelo(ella, t, 0, (s) => [0.10 * sube(s, w('recuerda') - 0.10, 0.34), 0, 0.03 * sube(s, w('recuerda') - 0.10, 0.34)]);
      camara([-1.30, 2.25, 2.75], [0.02, 1.93, 0.05], 41);
    } },
    { tipo: 'PG', en: 'noche', cuadros: [['b03_p2', 'diez minutos', 2.6]], montar(e, camara, t) { // otra noche: ella maniobra; él espera de pie, recostado y sentado
      entrar(e, 'otra', [e.el]); const { el, ella, sitioElla, suyo } = e; const c = SUYO(t);
      sitioElla.removeFromParent(); sitioElla.position.set(0, 0, 0); sitioElla.rotation.set(0, 0, 0); sitioElla.add(ella.grupo); sitioElla.updateMatrixWorld(true); ella.grupo.visible = true;
      const h = viva(poses(t, [{ cara: gesto('verguenza', { cabeza: [-0.02, 0.20, 0], mira: [0.25, 0.05], abre: 1.0, pena: 0.6 }) }, { t: 1.05, d: 0.25, cara: gesto('verguenza', { cabeza: [-0.02, -0.25, 0], mira: [-0.25, 0], abre: 1.0, pena: 0.6 }) }, { t: SALTO1, d: 0.25, cara: gesto('susto', { cabeza: [-0.04, 0.45, 0.03], mira: [0.25, 0] }) }, { t: 2.10, d: 0.34, cara: gesto('verguenza', { cabeza: [0.02, -0.30, 0.04], mira: [-0.30, 0], abre: 0.95 }) }, { t: 2.86, d: 0.34, cara: gesto('verguenza', { cabeza: [0.16, -0.34, 0.06], mira: [-0.26, -0.10], abre: 0.70 }) }]), t);
      const v = 0.30 * onda(t, 0.9) * (1 - sube(t, FIN - 0.2, 0.25)); const base = sentado(ella, 'conductora'); mecerPelo(ella, t, 0.9, () => [0, 0, 0]); ella.posar({ ...base, ...abrir(h), inclina: base.inclina, manoI: manoVolante(ella, 'I', 1.05, v), manoD: manoVolante(ella, 'D', -1.05, v) }); if (!e.ceñido) { e.cinto.poner(); e.ceñido = true; } // el torso no se mueve: basta una vez
      sitioElla.rotation.y = Math.PI / 2; sitioElla.position.set(0, 0.42, -0.09); suyo.add(sitioElla);
      const freno = 0.018 * Math.exp(-Math.max(0, t - FIN) * 7) * Math.sin(Math.max(0, t - FIN) * 20); suyo.position.set(c.x, 0, c.z); suyo.rotation.set(0, -Math.PI / 2 + c.g, freno); rodar(suyo, c.z + 7.2, c.v); suyo.faros(1);
      if (t < SALTO1) { const q = viva(poses(t, [{ giro: 0.75, inclina: 0, cara: gesto('neutra', { cabeza: [-0.04, -0.15, 0], boca: 0.35, mira: [0.10, 0] }) }, { t: 1.00, d: 0.30, cara: gesto('neutra', { cabeza: [0.02, 0.10, 0.04], ceja: 0.35, mira: [0.10, 0] }) }]), t); const seña = 0.10 * onda(t, 0.36); el.posar({ pos: [-4.68, el.alto + 0.16, 3.30], ...abrir(q), pies: [[-4.84, 0.25, 3.38, 0.6], [-4.60, 0.25, 3.24, 0.9]], piso: 0.164, manoI: { en: [-4.18, 1.98 + seña * 0.4, 3.62 + seña], dedos: [0.35, 0.85, 0.30], palma: [0.25, 0.10, -0.95], pose: 'abierta', codo: [0.5, -1, 0.2] } }); } else if (t < SALTO2) { /* recostado en el farol */
        const X = -4.90; const Z = -2.0; el.posar({ pos: [X + 0.12, el.alto + 0.10, Z + 0.38], giro: 0.32, inclina: -0.13, ...abrir(poses(t, [{ cara: gesto('hartazgo', { cabeza: [0.02, 0.0, 0.10], abre: 0.7, mira: [0.1, 0] }) }, { t: 1.50, d: 0.3, cara: gesto('hartazgo', { cabeza: [-0.24, 0.0, 0.14], abre: 0.35 }) }])), piso: 0.164, pies: [[X + 0.04, 0.25, Z + 0.92, 0.15], [X + 0.29, 0.25, Z + 0.74, 0.20]], manoD: { loc: true, en: [0.10, 0.42, 0.28], dedos: [1, 0.16, -0.20], palma: [-0.15, -0.1, -1], pose: 'copa', codo: [-0.9, -0.9, 0.1] }, manoI: { loc: true, en: [-0.13, 0.30, 0.30], dedos: [-1, 0.40, -0.26], palma: [-0.10, 0.42, -1], pose: 'copa', codo: [0.9, -0.9, 0.1] } });
      } else { /* sentado; cuando ella por fin para, aplaude despacio */
        const pal = (t > 2.95 ? 0.13 * Math.abs(Math.cos((t - 3.06) * Math.PI / 0.30)) : 0.13); const m = (s) => ({ en: [-4.18 + s * (0.045 + pal * 0.8), 1.16, 4.58 - s * (0.045 + pal * 0.55)], dedos: [0.45, 0.72, 0.52], palma: [-s * 0.80, 0.05, s * 0.60], pose: 'relajada', codo: [s * 0.7, -1, -0.1] });
        el.posar(abrir(viva(poses(t, [{ ...SENTADO, cara: gesto('hartazgo', { cabeza: [-0.02, 0.10, -0.12], abre: 0.62, mira: [0.1, 0.05] }) }, { t: 2.02, d: 0.40, cara: SENTADO.cara }, { t: w('estacionarse') - 0.04, d: 0.24, inclina: 0.20, cara: gesto('hartazgo', { cabeza: [-0.10, 0.22, 0.02], abre: 0.62, boca: 0.35, ladeo: 0.6, enojo: 0, cejaI: 0.9, mira: [0.16, 0.06] }), manoI: m(1), manoD: m(-1) }]), t, { ojos: [2.30] }))); }
      const k = curva((t - 2.66) / 0.70); camara(camina([-3.8, 2.4, 9.8], [-3.42, 2.60, 13.0], k), camina([-3.86, 0.86, -0.2], [-3.18, 0.90, -0.2], k), 45);
    } },
    { tipo: 'CEN', en: 'Y', cuadros: [['b03_p3', 'dos cajones', 7.95]], montar(e, camara, t) { // el naranja entra de una vez y queda centrado; el azul acaba después y torcido
      entrar(e, 'cen', []); const poner = (c, f) => { const q = f(t); const v = (f(t + 0.03).g - f(t - 0.03).g) / 0.06; const fr = (f(t + 0.03).z - f(t - 0.03).z) / 0.06; c.position.set(q.x, 0, q.z); c.rotation.set(0, Math.PI / 2 + q.g, 0); rodar(c, q.z, Math.max(-0.45, Math.min(0.45, v * 1.3 * Math.sign(-fr || 1)))); };
      poner(e.a, ELLOS); poner(e.b, ELLAS); const k = curva((t - w('mejor')) / 1.2); camara([0, 20.6 - 1.2 * k, 2.4], [0, 0, 0.95], 46);
    } },
  ],
});
