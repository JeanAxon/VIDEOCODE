// 04 · «El aceite echa humo y ella sonríe porque cree que ya está listo.» Orgullo delante, peligro detrás.
import { beat, toma, pasos, actua, suave, mez, dice } from '../utileria/escena.js';

const O = Math.PI / 2, id = 'beat_04';
export default beat(id, (C) => {
  const { A, carmen, nieto, W } = C, cara = (n) => A.cara(n), quema = (t) => 0.06 + 0.49 * suave(0.1, 3.3, t);
  const humo = (t) => { const k = suave(1.0, 2.9, t); return { cantidad: mez(0.85 + 0.15 * suave(0, 0.6, t), 0.9, k), ancho: mez(0.018 + 0.020 * suave(0.1, 1.1, t), 0.055, k), tono: mez(0.30, 0.5, k) }; };
  const cocina = (t, o) => C.preparar({ t, estufa: 1, sarten: { hervor: 1, quema: quema(t) }, fuego: { intensidad: 0, humo: humo(t) }, ...o });
  return { caras: () => [carmen, nieto], planos: [
    [0, { tipo: 'PM' }, (t, u) => { // A: a ras del sartén; el hilo de humo cruza el cuadro y ella lo huele con gusto
      C.situar(); cocina(t, { personas: ['carmen'], naranja: { en: W(-5.1, 1.6, -3.7), fuerza: 0.75 } }); const huele = { ...cara('alivio'), abre: 0 };
      actua(carmen, u, { en: C.piso([-4.08, -4.16]), giro: -O + 0.05, cara: cara('tierno'), ve: C.aceite(), inclina: 0.16 }, [{ t: 0.22, d: 0.34, cara: huele, inclina: 0.20, cabeza: [-0.10, 0, 0.06] }, { t: 0.78, d: 0.4, cara: { ...cara('feliz'), abre: 0 }, inclina: -0.04, cabeza: [-0.24, 0, -0.08], hombros: 0.02 }]);
      const c = toma(u, [[0, [-5.64, 1.18, -3.84], [-4.47, 1.13, -4.24], 50], [1.58, [-5.54, 1.17, -3.88], [-4.44, 1.17, -4.24], 48]]); C.corte(); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [1.56, { tipo: 'PM' }, (t, u) => { // B: de espaldas al humo, manos a la cintura; el humo engorda detrás del moño y ella pide «un momentito»
      C.situar(); cocina(t); C.nieto.marco && A.sienta(nieto, u + 6, { ...C.casa.sitio(C.P.nieto), cara: cara('feliz') });
      const q = pasos(carmen, u, [[-0.2, [-4.08, -4.16], -1.0], [0.28, [-4.06, -4.12], 0.26], [9, [-4.06, -4.12], 0.26]]), n = W(-1.98, 1.02, -1.40), jarras = (l) => ({ loc: true, en: [l * 0.205, 0.115, 0.045], dedos: [-l * 0.55, -0.35, 0.75], palma: [-l, 0, -0.35], pose: 'apoyada', codo: [l, 0, -0.25] }), S = dice(id, 'ya') - 1.56;
      const dedo = { loc: true, en: [0.255, 0.475, 0.20], dedos: [-0.06, 1, 0.10], palma: [-0.12, 0, 1], pose: 'uno', codo: [0.8, -0.8, 0] };
      actua(carmen, u, { ...q, cara: cara('feliz'), ve: n, manoI: null, manoD: null }, [{ t: 0.16, d: 0.34, cara: cara('orgulloso'), inclina: -0.05, cabeza: [-0.10, 0, 0.05], manoI: jarras(1), manoD: jarras(-1) }, { t: 0.80, d: 0.4, cara: cara('orgulloso'), inclina: -0.06, cabeza: [-0.12, 0, -0.08], peso: 0.35, manoI: jarras(1), manoD: jarras(-1) }, { t: S, d: 0.28, cara: cara('feliz'), cabeza: [-0.04, 0, 0.12], peso: 0.35, inclina: 0.02, manoI: dedo, manoD: jarras(-1) }, { t: S + 0.42, d: 0.2, cara: cara('feliz'), cabeza: [0.03, 0, 0.14], manoI: { ...dedo, en: [0.255, 0.455, 0.235] }, manoD: jarras(-1) }, { t: S + 0.64, d: 0.2, cara: cara('feliz'), cabeza: [-0.04, 0, 0.12], manoI: dedo, manoD: jarras(-1) }]);
      const c = toma(u, [[0, [-3.06, 1.44, -2.16], [-4.20, 1.17, -4.10], 45], [2.45, [-3.22, 1.44, -2.42], [-4.21, 1.26, -4.12], 37]]); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
  ] };
});
