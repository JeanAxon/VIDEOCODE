// 20 · El segundo golpe: un señor amable de saco claro ofrece recuperar el dinero y cobra por adelantado. El hilo baja hasta sus tenis: a este lo conozco.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, mezclar } from '../utileria/animar.js';
import { posarConTelefono, enLaOreja, PECHO, CARAS } from '../utileria/elenco.js';
import { pellizcar } from '../utileria/agarres.js';
import { MOSTRAR } from '../utileria/telefono.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, brillo, COLORES, ELLA } from '../utileria/actores.js';
import { sostenerConPulgar } from '../utileria/pulgar.js';
import { ventana, LLENA } from '../utileria/ventana.js';
import { posarEl, habla, boca, PARTIDO } from '../utileria/llamada.js';
import { LADO, CAM_PARTIDA, AGARRE_MEDIO, trasladar } from '../utileria/agenda.js';
import { golpeDos, CONTESTA, MALETIN } from '../utileria/golpe_dos.js';

const w = palabras('beat_20'); const ABRE = w('recuperar') - 0.16; const PIDE = w('Te') + 0.02; const COM = w('comisión'); const BAJA = w('adelantado') - 0.10; const ROBA = w('roba') - 0.06; const CORTA = w('vez') - 0.12;
const MZ = 0.12; const ALTO = 1.28;
export function crear(e) {
  const plano = planoCon(e); const M = e.madre; const O = e.otro; const G = () => golpeDos(e);
  /** Su cuarto gris con mesa, maletín y fajo. jala: 0..1 el hilo se lleva el fajo. */
  const cuarto = (t, { jala = 0 } = {}) => {
    const g = G(); e.lado('gris'); e.sueter.poner(); e.monitor.visible = false; e.lGris.pantalla.intensity = 0; e.mesa.visible = e.hilo.visible = true; e.mesa.position.set(0, 0, MZ); e.mesa.rotation.y = 0; g.saco(); g.maletin.visible = true; g.maletin.position.set(0, ALTO, MZ); const ab = gesto(t, ABRE, 0.55, 0.5); g.maletin.abrir(ab);
    const pide = lim(gesto(t, PIDE, 0.45, 0.5)); const alza = lim((t - ABRE) / 0.12); posarEl(e, t, { pos: [0, -0.66], giro: 0.04, inclina: 0.03 + 0.05 * pide - 0.03 * jala, cabeza: [0.08 - 0.05 * jala, 0.02, 0.05 * Math.sin(t * 1.7)], cara: boca(habla(t, 1.7, ABRE + 0.3, 0.030) + habla(t, PIDE, 5.6, 0.034), { boca: mez(0.8, -0.4, jala), ancho: 0.074 }) }, { respira: 0.5, manos: () => {
      const borde = g.maletin.tapa.localToWorld(V3(0.30, 0.05, MALETIN.d - 0.02)); const enTapa = { en: [borde.x + 0.13, borde.y - 0.02, borde.z - 0.10], dedos: [-0.65, 0.1, 0.75], palma: [-0.3, -0.9, -0.2], pose: 'copa', codo: [1, -0.6, -0.2] }; const muestra = { en: [0.64, 1.72, 0.02], dedos: [0.45, 0.15, 0.9], palma: [-0.35, 0.9, 0.2], pose: 'abierta', codo: [0.9, -0.8, -0.2] }; const palmaS = { en: [0.40, 1.80, 0.16], dedos: [-0.18, 0.04, 1], palma: [-0.12, 1, 0.10], pose: 'abierta', codo: [0.8, -1, -0.1] };
      const m = mezclar(mezclar(mezclar({ en: [0.44, 1.55, 0.12], dedos: [-0.6, -0.5, 0.6], palma: [-0.2, -1, 0], pose: 'apoyada', codo: [1, -0.6, -0.2] }, enTapa, alza), muestra, sube(t, ABRE + 0.50, 0.32)), palmaS, pide); return { manoI: m }; } });
    // el fajo dentro; cuando el hilo tira, salta por encima del borde hacia los pies
    const c0 = V3(0.02, ALTO + 0.05, MZ + 0.02); const p = c0.clone().lerp(V3(0.30, 0.10, 0.02), jala * jala).add(V3(0.30 * Math.sin(Math.PI * jala), 0.42 * Math.sin(Math.PI * jala), 0.55 * Math.sin(Math.PI * jala))); const F = g.fajo(p.toArray(), 0.10 + 1.5 * jala, 1.2 * Math.sin(Math.PI * jala)); const n = F.localToWorld(V3(0, 0.100, 0.03)); const z1 = MZ + MALETIN.d / 2; const x = 0.32; const pie = [0.20, 0.165, -0.43];
    e.hilo.poner(jala > 0.02 ? [n, n.clone().lerp(V3(...pie), 0.5).add(V3(0.12 * (1 - jala), 0, 0.22 * (1 - jala))), V3(...pie).add(V3(0.02, 0.02, 0.10)), V3(...pie)] : [n, V3(0.09, ALTO + 0.232, MZ + 0.07), V3(0.17, ALTO + 0.205, MZ + 0.17), V3(x, ALTO + MALETIN.h + 0.012, z1), V3(x + 0.01, ALTO + 0.06, z1 + 0.06), V3(x + 0.02, ALTO + 0.012, 0.50), V3(x + 0.03, ALTO - 0.10, 0.545), V3(x + 0.02, 0.70, 0.52), V3(x + 0.03, 0.10, 0.50), V3(x + 0.12, 0.014, 0.42), V3(x + 0.05, 0.014, 0.12), V3(0.30, 0.05, -0.10), V3(...pie).add(V3(0.02, 0.03, 0.05)), V3(...pie)]); return g;
  };
  /** Ella a la izquierda con el celular en la oreja y, si `da` > 0, el billete en la mano izquierda. */
  const casa = (t, pose, { da = 0, retira = 0, baja = 0, ...o } = {}) => {
    const g = G(); e.lado('dia', { madre: true }); g.pant.poner({ seg: t }); g.cel.visible = true; const B = g.billete; B.visible = da > 0.25;
    posarConTelefono(M, t, { pos: LADO, ...pose }, { ...o, manos: () => {
      const n = M.direccion([1, -0.10, -0.12]).toArray(); const oreja = { centro: M.punto([-0.475, -0.115, 0.055]), mira: n, arriba: M.direccion([0.06, 0.93, -0.36]).toArray(), angulo: 0.62, codo: [-0.4, -1, 0.35] }; const frente = { centro: V3(LADO[0] - 0.12, 1.66, LADO[1] + 0.56), mira: [0.18, 0.20, 1], arriba: [0.05, 1, -0.10], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [-0.6, -1, 0.1] };
      const r = { manoD: baja > 0 ? trasladar(M, -1, g.cel, oreja, frente, baja, [-0.10, 0, 0.12]) : enLaOreja(M, g.cel) }; if (da > 0) { const c = V3(LADO[0] + mez(0.10, 0.17, da) - 0.13 * retira, mez(1.36, 1.68, da) - 0.12 * retira, LADO[1] + mez(0.36, 0.66, da) - 0.20 * retira); B.position.copy(c); B.rotation.set(-0.12, -0.10 + 0.2 * retira, 0.10 - 0.5 * retira); B.updateMatrixWorld(true); r.manoI = mezclar({ ...PECHO, en: M.torso.localToWorld(V3(...PECHO.en)).toArray(), loc: false }, pellizcar(M, 1, B.localToWorld(V3(0.095, -0.036, 0)), { dedos: [-0.45, 0.85, 0.25], palma: [-0.35, -0.10, 0.92], codo: [0.9, -1, 0.1] }), sube(da, 0, 0.5)); } return r; }, }); brillo(M); return g;
  };
  const NORMAL = [[0.0, 2.45, 4.7], [0.02, 2.16, 0], 34];
  return armarBeat({
    id: 'beat_20', construir: construirCon(e), ambiente: 0.34,
    rotulos: [{ texto: 'EL SEGUNDO GOLPE', de: 0.10, a: w('alguien') - 0.06, y: 132, px: 56, ...COLORES.rojo }, { texto: 'RECUPERO|TU DINERO', de: ABRE + 0.20, a: PIDE + 0.30, y: 112, px: 58, ...COLORES.amarillo }, { texto: 'COMISIÓN', de: COM + 0.22, a: BAJA + 0.34, y: 140, px: 76, ...COLORES.rojo }],
    planos: [
      plano({ tipo: 'PM', en: 'Días' }, (camara, t) => {
        const g = G(); e.lado('dia', { madre: true }); const toca = sube(t, w('llamarte') + 0.02, 0.16); const ya = t > w('llamarte') + 0.22; const s = ya ? 0 : 0.0035 * Math.sin(t * 88); const mira = sube(t, w('puede') - 0.2, 0.4); g.pant.poner({ ondas: t, toca, seg: ya ? 0 : -1 });
        posarConTelefono(M, t, { pos: ELLA, giro: -0.28, inclina: 0.02 + 0.03 * mira, cabeza: [0.13, -0.14, 0.03 + 0.09 * mira], cara: mezclar({ ...CARAS.duda, abreBoca: 0, linea: 1, mira: [-0.24, -0.32] }, { ceja: 0.25, cejaI: 0.55, cejaD: -0.35, enojo: 0.25, pena: 0.2, boca: -0.25, ladeo: -0.3, ancho: 0.050, linea: 1, abreBoca: 0, abre: 0.84, mira: [-0.24, -0.34], luz: 0.3 }, mira), manoI: PECHO }, { parpadea: [0.62], manos: () => ({ manoD: sostenerConPulgar(M, -1, g.cel, { centro: [-0.76 + s, 1.97, -0.66], mira: [0.34, 0.08, 1], arriba: [0.05 + 4 * s, 1, -0.08], codo: [-0.7, -1, 0.1], ...AGARRE_MEDIO, baja: 0.07 }, CONTESTA, 0.026 * (1 - toca)) }) }); brillo(M, { reflejo: 1.3 });
        camara(...viaje(t, [[0, [-0.50, 2.24, 2.45], [-0.42, 2.12, -1.3], 34], [w('alguien'), [-0.54, 2.20, 1.95], [-0.47, 2.09, -1.3], 34]]));
      }),
      plano({ tipo: 'PG', en: 'alguien' }, (camara, t) => {
        const V = ventana(e); const esp = sube(t, w('tu') - 0.1, 0.5); const saca = lim(gesto(t, w('cobra') + 0.05, 0.42, 0.3)); const entra = gesto(t, w('alguien') - 0.10, 0.45, 0.4);
        V.pintar((cam2) => { cuarto(t); cam2(...viaje(t, [[w('alguien'), ...NORMAL], [ABRE + 0.15, ...NORMAL], [w('dinero') + 0.15, [0.02, 2.62, 3.75], [0.02, 1.90, 0], 34], [PIDE, [0.02, 2.62, 3.65], [0.02, 1.90, 0], 34], [COM, [0.06, 2.50, 4.0], [0.04, 1.98, 0], 34]])); }, 0.20);
        casa(t, { giro: 0.32, inclina: 0.03 * esp, cabeza: [0.04, 0.16, 0.05 + 0.04 * esp], cara: mezclar({ ...CARAS.duda, abreBoca: 0, linea: 1, mira: [0.42, 0] }, { ceja: 0.75, pena: 0.85, boca: 0.45, ancho: 0.062, abre: 1.12, abreBoca: 0.018, dientes: 0.6, mira: [0.42, -0.04], luz: 0.5 }, esp) }, { da: saca, parpadea: [2.2, 3.95] });
        const c = camara(...CAM_PARTIDA); V.poner(c, { ...PARTIDO, x: mez(980, PARTIDO.x, entra), giro: -0.10 });
      }),
      { ...plano({ tipo: 'PD', en: 'comisión' }, (camara, t) => {
        const V = ventana(e); const z = sube(t, COM - 0.06, 0.34); const el = (cam2) => { cuarto(t); return cam2(...viaje(t, [[COM - 0.06, [0.06, 2.50, 4.0], [0.04, 1.98, 0], 34], [COM + 0.32, [0.30, 2.11, 2.55], [0.30, 1.63, 0.2], 34], [BAJA, [0.31, 2.11, 2.48], [0.30, 1.63, 0.2], 34], [BAJA + 0.34, [0.52, 1.10, 2.5], [0.24, 0.70, 0.2], 34], [BAJA + 0.66, [0.40, 0.62, 2.05], [0.10, 0.24, -0.25], 34], [ROBA, [0.38, 0.60, 1.85], [0.10, 0.23, -0.25], 34]])); };
        if (z >= 1) { el(camara); return; } V.pintar(el, 0.20); casa(t, { giro: 0.32, inclina: 0.03, cabeza: [0.04, 0.16, 0.09], cara: { ceja: 0.75, pena: 0.85, boca: 0.45, ancho: 0.062, abre: 1.12, abreBoca: 0.018, dientes: 0.6, mira: [0.42, -0.04], luz: 0.5 } }, { da: 1 });
        const c = camara(...CAM_PARTIDA); V.poner(c, { x: mez(PARTIDO.x, 360, z), y: mez(PARTIDO.y, 640, z), alto: mez(PARTIDO.alto, LLENA, z), giro: -0.10 * (1 - z) });
      }), ambiente: (t) => (sube(t, COM - 0.06, 0.34) >= 1 ? 0.20 : 0.34) },
      plano({ tipo: 'PG', en: 'roba' }, (camara, t) => {
        const V = ventana(e); const cae = sube(t, w('por', 2) + 0.02, 0.30); const firme = lim(gesto(t, w('por', 2) - 0.02, 0.34, 0.6)); const baja = sube(t, CORTA - 0.10, 0.30); const corta = sube(t, CORTA + 0.12, 0.16); const gana = sube(t, CORTA + 0.24, 0.35);
        V.pintar((cam2) => { cuarto(t, { jala: sube(t, w('roba') + 0.02, 0.42) }); cam2([0.12, 1.55, 6.2], [0.05, 0.98, 0], 34); }, 0.20); V.isla.parent.children.forEach((q) => { if (q.material?.map && q.geometry.type === 'ShapeGeometry') q.material.color.setScalar(1 - 0.93 * corta); });
        const FIJA = { ceja: -0.10, enojo: 0.85, pena: 0, boca: -0.35, ancho: 0.058, linea: 1, abreBoca: 0, abre: 0.92, mira: [0.42, -0.10], luz: 0.4 }; casa(t, { giro: mez(0.32, 0.10, gana), inclina: 0.05 - 0.08 * firme, cabeza: [mez(0.10, -0.03, firme), mez(0.18, 0.02, gana), 0.05 * (1 - firme)], cara: mezclar(mezclar({ ...CARAS.susto, abre: 1.2, mira: [0.42, -0.22] }, FIJA, firme), { ceja: 0.35, enojo: 0.25, boca: 0.75, ancho: 0.078, linea: 1, abre: 0.92, abajo: 0.25, mira: [0.10, 0], luz: 0.5 }, gana) }, { da: 1, retira: firme, baja });
        const c = camara(...viaje(t, [[ROBA, ...CAM_PARTIDA], [CORTA, ...CAM_PARTIDA], [w.fin, [-0.22, 2.06, 3.3], [-0.24, 1.84, -1.9], 34]])); V.poner(c, { ...PARTIDO, x: PARTIDO.x + 190 * gana, giro: -0.10 - 0.35 * gana }); void cae;
      }),
    ],
  });
}
