// 22 · Calma ganada: manda el video al grupo y la familia elige la palabra al oído, en la mesa y con la puerta abierta. La palabra nunca se oye ni se lee.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, pulso, mezclar } from '../utileria/animar.js';
import { posarConTelefono, enPie, PECHO, CARAS } from '../utileria/elenco.js';
import { sostener, MOSTRAR } from '../utileria/telefono.js';
import { pellizcar } from '../utileria/agarres.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, brillo, COLORES, ELLA } from '../utileria/actores.js';
import { sostenerConPulgar } from '../utileria/pulgar.js';
import { agenda, deFrente, FILA_HIJO, AGARRE_MEDIO } from '../utileria/agenda.js';
import { mesaFamilia, enMesa, MESA } from '../utileria/mesa_familia.js';
import { ENVIAR } from '../utileria/chat.js';

const w = palabras('beat_22'); const ENV = w('video'); const S1 = w('palabra') - 0.25; const S2 = w('elige') + 0.02; const S3 = w('todos') + 0.02; const RIE = w('en') - 0.42; const PAN = w('próxima') - 0.05; const TAPA = w('no') - 0.10; const BORRA = w('dejen') - 0.12; const SUENA = w('escrita');
const RISA = { ...CARAS.alegre, abre: 0.90, abajo: 0.42, pena: 0.2, ceja: 0.55, abreBoca: 0.050, luz: 0.5, mira: [0, 0.03] }; const CALMA = { boca: 0.6, ancho: 0.074, linea: 1, abre: 0.95, ceja: 0.35, luz: 0.4 };
const A0 = [-0.60, -2.60]; const H0 = [0.60, -2.60]; const N0 = [0.0, -2.16]; const P0 = [0.04, -3.10];
const abajo = (s) => ({ loc: true, en: [s * 0.34, 0.36, 0.34], dedos: [-s * 0.5, -0.1, 0.85], palma: [0, -1, 0], pose: 'apoyada', codo: [s * 0.8, -0.6, -0.3] });
export function crear(e) {
  const plano = planoCon(e); const M = e.madre; const H = e.hijo; const F = () => mesaFamilia(e);
  /** Manos de ella (la pareja) en los hombros de los dos que están sentados. */
  const hombros = (P) => ({ manoI: { en: [H0[0] - 0.20, 1.60, H0[1] - 0.02], dedos: [0.35, -0.25, 0.9], palma: [0.1, -1, -0.1], pose: 'apoyada', codo: [0.9, -0.3, -0.5] }, manoD: { en: [A0[0] + 0.18, 1.52, A0[1] - 0.02], dedos: [-0.35, -0.25, 0.9], palma: [-0.1, -1, -0.1], pose: 'apoyada', codo: [-0.9, -0.3, -0.5] } });
  return armarBeat({
    id: 'beat_22', construir: construirCon(e), ambiente: 0.34,
    rotulos: [{ texto: 'ACUÉRDENLA|ENTRE TODOS', de: w('todos') - 0.04, a: w('Y') - 0.10, y: 118, px: 60, ...COLORES.amarillo }],
    planos: [
      plano({ tipo: 'PD', en: 'Manda' }, (camara, t) => {
        const f = F(); e.lado('dia', { madre: true }); f.cel.visible = true; const toca = pulso(t, ENV - 0.10, 0.28); f.chat.poner({ envio: sube(t, ENV + 0.03, 0.20), toca, visto: lim((t - ENV - 0.20) / 0.08) + lim((t - ENV - 0.27) / 0.08) });
        posarConTelefono(M, t, { pos: ELLA, giro: -0.24, cabeza: [0.14, -0.14, 0.03], cara: { ...CALMA, mira: [-0.24, -0.34] }, manoI: PECHO }, { manos: () => ({ manoD: sostenerConPulgar(M, -1, f.cel, { centro: V3(ELLA[0] - 0.36, 1.66, -0.72), mira: [0.26, 0.08, 1], arriba: [0.05, 1, -0.10], codo: [-0.7, -1, 0.1], ...AGARRE_MEDIO, baja: 0.08 }, ENVIAR, 0.024 * (1 - toca)) }) }); brillo(M);
        camara(...viaje(t, [[0, ...deFrente(f.cel, { v: 0, d: 0.94, y: 545 })], [w('familia'), ...deFrente(f.cel, { v: 0.0, d: 0.86, y: 545 })]]));
      }),
      plano({ tipo: 'PG', en: 'familia' }, (camara, t) => {
        const f = F().encender(); const { nino: N, pareja: P } = f; const s1 = sube(t, S1, 0.34); const s2 = sube(t, S2, 0.32); const s3 = sube(t, S3, 0.32); const rie = lim(gesto(t, RIE, 0.42, 0.4)); const f1 = s1 * (1 - s2); const f2 = s2 * (1 - s3); const f3 = s3 * (1 - rie); const da = sube(t, PAN, 0.55); const ja = 0.012 * Math.sin((t - RIE) * 17) * rie;
        // Carlitos → abuela
        enMesa(N, t, { pos: N0, giro: mez(-0.10, -0.95, f1), inclina: 0.06 * f1 - 0.05 * rie, cabeza: [mez(0.0, -0.20, Math.max(f1, 0.5 * f2)), mez(mez(0, -0.10, f1), 0.35, f2 + f3), 0.03 + ja], cara: mezclar(mezclar({ ...CALMA, boca: 0.8 }, { boca: 0.2, ancho: 0.044, abre: 1.0, ceja: 0.4, abreBoca: 0.014 + 0.012 * Math.sin(t * 19) ** 2, mira: [-0.1, 0.12] }, f1), RISA, rie), manoI: mezclar(abajo(1), { loc: true, en: [0.10, 0.40, 0.44], dedos: [-0.3, 0.25, 0.9], palma: [0, 1, 0.1], pose: 'copa', codo: [0.7, -1, 0] }, da), manoD: mezclar(abajo(-1), { loc: true, en: [-0.20, 0.72, 0.42], dedos: [0.05, 1, 0.15], palma: [0.9, 0, -0.3], pose: 'copa', codo: [-0.9, -0.8, 0] }, f1) }, { alto: null, sube: 0.10 * f1 + 0.03 * rie - 1.15 * s2 * (1 - sube(t, RIE - 0.10, 0.36)), parpadea: [4.95], fase: 0.1 });
        // abuela: oye, abre los ojos y se lo pasa al hijo
        enMesa(M, t, { pos: A0, giro: mez(mez(0.12, 0.25, f1), 0.85, f2), inclina: 0.04 + 0.10 * f1 + 0.16 * f2 - 0.05 * rie, cabeza: [mez(0.02, 0.10, f1), mez(0.05, 0.05, f1) + 0.15 * f2, -0.02 - 0.20 * f1 + ja], cara: mezclar(mezclar(mezclar(CALMA, { boca: 0.75, ancho: 0.070, linea: 1, abre: 1.16, ceja: 0.9, mira: [0.30, -0.05], luz: 0.5 }, f1), { boca: 0.3, ancho: 0.046, abre: 0.95, ceja: 0.4, abreBoca: 0.014 + 0.012 * Math.sin(t * 21) ** 2, mira: [0.15, 0.08] }, f2), RISA, rie), manoI: mezclar(abajo(1), { loc: true, en: [0.24, 0.86, 0.36], dedos: [-0.05, 1, 0.15], palma: [-0.9, 0, -0.3], pose: 'copa', codo: [0.9, -0.8, 0] }, f2), manoD: mezclar(abajo(-1), { loc: true, en: [-0.20, 0.52, 0.42], dedos: [0.55, 0.45, 0.6], palma: [0.3, 0.3, -0.9], pose: 'copa', codo: [-0.8, -1, 0] }, da) }, { parpadea: [3.05], fase: 0.4 });
        // hijo: se inclina a oírla y se lo cuenta a su pareja, que se asoma por detrás
        enMesa(H, t, { pos: H0, giro: mez(mez(-0.12, -0.05, f2), -0.55, f3), inclina: 0.04 + 0.06 * f2 - 0.05 * rie, cabeza: [mez(0.02, -0.16, f3), mez(mez(-0.12, 0.05, f2), -0.35, f3), 0.02 + 0.20 * f2 + ja], cara: mezclar(mezclar(mezclar({ ...CALMA, mira: [-0.35, 0] }, { boca: 0.7, ancho: 0.068, linea: 1, abre: 1.12, ceja: 0.85, mira: [-0.30, 0], luz: 0.5 }, f2), { boca: 0.3, ancho: 0.046, abre: 0.95, ceja: 0.4, abreBoca: 0.014 + 0.012 * Math.sin(t * 20) ** 2, mira: [-0.1, 0.12] }, f3), RISA, rie), manoI: abajo(1), manoD: mezclar(abajo(-1), { loc: true, en: [-0.34, 0.44, 0.56], dedos: [-0.55, 0.1, 0.8], palma: [0.1, -0.9, -0.2], pose: 'copa', codo: [-0.9, -0.6, 0] }, da) }, { parpadea: [2.2], fase: 0.7 });
        enMesa(P, t, { pos: P0, giro: mez(0, 0.30, f3), inclina: 0.10 + 0.20 * f3 - 0.03 * rie, cabeza: [0.10, 0.12 * f3 - 0.25 * f1 * 0.5, -0.06 - 0.14 * f3 + ja], cara: mezclar(mezclar({ ...CALMA, mira: [-0.1, -0.2] }, { boca: 0.75, ancho: 0.070, linea: 1, abre: 1.14, ceja: 0.9, mira: [0.05, -0.05], luz: 0.5 }, f3), RISA, rie), ...hombros(P) }, { alto: null, sube: 0.17 * rie, parpadea: [2.1], fase: 0.2 }); for (const p of [M, H, N, P]) brillo(p);
        // pan: del hijo a Carlitos, y la abuela con el suyo
        const [b1, b2] = f.panes; const mano = (p, q) => p.grupo.localToWorld(V3(...q)); b1.visible = da > 0.05; b1.position.copy(mano(H, [-0.36, 0.36, 0.66]).lerp(mano(N, [0.02, 0.50, 0.58]), sube(t, PAN + 0.35, 0.35))); b1.rotation.set(0.3, 0.5, 0.1); b2.visible = da > 0.4; b2.position.copy(mano(M, [-0.07, 0.62, 0.52])); b2.rotation.set(0.9, 0.3, 0.5);
        camara(...viaje(t, [[w('familia') - 0.06, [-0.15, 2.75, 5.2], [0.05, 1.98, -2.6], 34], [S1 + 0.10, [-0.50, 2.30, 3.05], [-0.06, 2.00, -2.5], 34], [S2, [-0.46, 2.30, 2.85], [-0.05, 2.02, -2.5], 34], [S2 + 0.40, [-0.10, 2.36, 2.75], [0.0, 2.12, -2.6], 34], [S3 + 0.25, [0.36, 2.42, 3.05], [-0.04, 2.24, -2.7], 34], [RIE, [0.30, 2.45, 3.05], [0.03, 2.24, -2.6], 34], [w('Y'), [-0.40, 2.50, 3.3], [0.0, 2.12, -2.6], 34]]));
      }),
      plano({ tipo: 'PD', en: 'Y' }, (camara, t) => {
        const f = F().encender({ nino: false, pareja: false }); f.cel2.visible = true; const T = 'LA PALABRA ES'; const n = t < BORRA ? Math.round(T.length * lim((t - w('Y') + 0.10) / 0.36)) : Math.round(T.length * (1 - lim((t - BORRA) / 0.30))); f.chat2.poner({ texto: T.slice(0, n) }); const tapa = lim(gesto(t, TAPA, 0.22, 0.4)) * (1 - sube(t, BORRA - 0.04, 0.24)); const tec = pulso((t * 7) % 1, 0, 1) * (t < TAPA ? 1 : 0);
        enMesa(H, t, { pos: H0, giro: -0.10, inclina: 0.06, cabeza: [0.16, -0.10, 0], cara: { ...CALMA, mira: [-0.1, -0.4] }, manoI: abajo(1) }, { luego: (r) => { H.posar(r); const m = sostenerConPulgar(H, -1, f.cel2, { centro: V3(0.06, 1.74, -2.02), mira: [0, 0.16, 1], arriba: [0, 1, -0.16], codo: [-0.7, -1, 0.1], ...AGARRE_MEDIO }, [0.22 - 0.10 * Math.sin(t * 9), t > BORRA - 0.05 ? -0.30 : -0.36], 0.003 + 0.012 * tec); return { ...r, manoD: { ...m, ...local(H, r, m) } }; } });
        enMesa(M, t, { pos: A0, giro: 0.45, inclina: 0.10, cabeza: [0.12, 0.25, 0], cara: { ...CALMA, ceja: 0.7, mira: [0.35, -0.3] }, manoD: abajo(-1) }, { luego: (r) => { M.posar(r); const m = { en: [mez(-0.60, -0.07, tapa), mez(1.50, 1.80, tapa), mez(-1.98, -1.90, tapa)], dedos: [1, mez(-0.2, 0.05, tapa), 0.05], palma: [0.05, -0.1, -1], pose: 'apoyada', codo: [-0.1, -1, 0.3] }; return { ...r, manoI: { ...m, ...local(M, r, m) } }; } });
        camara(...viaje(t, [[w('Y') - 0.06, ...deFrente(f.cel2, { v: -0.02, d: 0.86, y: 600 })], [SUENA, ...deFrente(f.cel2, { v: 0.0, d: 0.78, y: 600 })]]));
      }),
      plano({ tipo: 'PM', en: 'escrita' }, (camara, t) => {
        const f = F().encender(); const { nino: N, pareja: P } = f; const A = agenda(e); A.cel.visible = true; A.lista.poner({ baja: 1, marca: FILA_HIJO, entra: 1, ondas: t }); const s = t - SUENA; const vib = 0.0028 * Math.sin(t * 88); const mira = lim(gesto(t, SUENA + 0.22, 0.36, 0.4)); const ceja = lim(gesto(t, w('el') - 0.02, 0.34, 0.8)); f.mordida.visible = true;
        enMesa(M, t, { pos: A0, giro: mez(0.10, 0.34, mira), inclina: 0.05, cabeza: [mez(0.14, 0.02, mira), mez(-0.10, 0.36, mira), 0.03 + 0.05 * ceja], cara: mezclar({ ...CALMA, mira: [0.05, -0.35] }, { boca: 0.70, ladeo: 0.4, ancho: 0.070, linea: 1, abre: 0.94, abajo: 0.15, ceja: 0.15, cejaD: 0.95 * ceja, cejaI: -0.15 * ceja, mira: [0.36, 0.02], luz: 0.5 }, mira), manoI: abajo(1) }, { luego: (r) => { M.posar(r); const m = sostener(M, -1, A.cel, { centro: [-0.80 + vib, 1.66, -2.00], mira: [0.16, 0.18, 1], arriba: [0.03 + 5 * vib, 1, -0.14], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [-0.8, -1, 0] }); return { ...r, manoD: { ...m, ...local(M, r, m) } }; }, parpadea: [6.55] });
        const mastica = 0.006 * Math.sin(s * 15) * (1 - sube(t, w('el'), 0.2)); const alza = lim(gesto(t, w('el') + 0.04, 0.34, 0.7));
        enMesa(H, t, { pos: H0, giro: -0.12, inclina: 0.03 - 0.03 * alza, cabeza: [0.02 + mastica, -0.10, 0.05 * alza], cara: { boca: 0.15, ancho: 0.042, linea: 1, abre: mez(0.95, 1.18, mira), ceja: mez(0.2, 0.95, alza), pena: 0.3 * alza, mira: [mez(0.1, -0.36, mira), -0.02], luz: 0.4 } }, { luego: (r) => { H.posar(r); const b = f.mordida; b.position.copy(H.grupo.localToWorld(V3(-0.13, 0.70, 0.50))); b.rotation.set(0.5, 0.35, 0.35); b.updateMatrixWorld(true); const mD = pellizcar(H, -1, b.localToWorld(V3(-0.075, -0.035, 0.02)), { dedos: [0.35, 0.80, 0.30], palma: [0.35, 0.10, -0.9], codo: [-0.8, -1, 0.1] }); const mI = mezclar({ en: [0.86, 1.22, -2.20], dedos: [-0.3, -0.1, 0.9], palma: [0, -1, 0], pose: 'apoyada', codo: [0.8, -0.6, -0.3] }, { en: [1.10, 1.58, -2.18], dedos: [0.55, 0.25, 0.6], palma: [-0.1, 0.95, 0.3], pose: 'abierta', codo: [0.7, -1, -0.2] }, alza); return { ...r, manoD: { ...mD, ...local(H, r, mD) }, manoI: { ...mI, ...local(H, r, mI) } }; } });
        enMesa(N, t, { pos: N0, giro: mez(-0.15, 0.45, mira), cabeza: [mez(0.05, -0.20, mira), mez(-0.2, 0.40, mira), 0.03], cara: { ...RISA, abre: 0.98, mira: [mez(-0.3, 0.3, mira), mez(-0.1, 0.15, mira)] }, manoI: abajo(1), manoD: abajo(-1) }, { alto: null, sube: 0.08, fase: 0.1, parpadea: [6.75] });
        enMesa(P, t, { pos: P0, giro: 0.06, inclina: 0.10, cabeza: [0.14, mez(-0.25, 0.42, mira), 0.05], cara: { boca: 0.85, ancho: 0.084, linea: 1, abre: 0.90, ceja: 0.5, abajo: 0.2, mira: [mez(-0.3, 0.32, mira), -0.18], luz: 0.4 }, ...hombros(P) }, { alto: null, fase: 0.2 }); for (const p of [M, H, N, P]) brillo(p);
        const cerca = deFrente(A.cel, { u: 0.8, v: 0.0, d: 1.75, y: 770 }); camara(...viaje(t, [[SUENA - 0.06, ...cerca], [SUENA + 0.20, ...cerca], [SUENA + 0.80, [-0.18, 2.44, 3.35], [-0.09, 1.98, -2.6], 34], [w.fin, [-0.16, 2.44, 3.2], [-0.09, 1.99, -2.6], 34]]));
      }),
    ],
  });
}
/** Pasa una mano del mundo a coordenadas del cuerpo sentado. */
function local(p, r, m) { const g = -(r.giro || 0); const k = 1 / p.grupo.scale.y; const y = V3(0, 1, 0); const d = (v) => V3(...v).applyAxisAngle(y, g).toArray(); return { loc: true, en: V3(...m.en).sub(V3(...r.pos)).multiplyScalar(k).applyAxisAngle(y, g).toArray(), dedos: d(m.dedos), palma: d(m.palma), codo: d(m.codo) }; }
void enPie; void MESA; void RIE;
