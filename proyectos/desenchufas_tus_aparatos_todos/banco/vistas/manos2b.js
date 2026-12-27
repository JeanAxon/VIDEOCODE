import { crearMano3 } from '../../utileria/mano.js';
import { crearElla, POSES, PUF_ELLA, MALETA_ELLA } from '../../utileria/persona.js';
import { crearMaleta } from '../../utileria/maleta.js';
import { crearEnchufe, crearClavija, crearCargador, enchufar } from '../../utileria/enchufe.js';
import { crearMoneda, GRUESO_MONEDA } from '../../utileria/dinero.js';

const enPared = (tipo, fuera, o = {}) => (m) => { const e = crearEnchufe(); e.position.set(0, 0.35, 0); const c = tipo === 'cargador' ? crearCargador() : crearClavija(); const h = crearMano3(); m.grupo.add(e, c, h); m.grupo.updateMatrixWorld(true); enchufar(c, e, 0, fuera); h.agarrar(c, tipo, { codo: [0.55, 0.45, 0.65], ...o }); };
const PA = { pos: [-0.18, 0.46, 0.62], mira: [0.03, 0.36, 0.05], fov: 34, radio: 0.2 };
const ella = (pose, extra) => (m) => { const p = crearElla(); m.grupo.add(p.grupo); if (m.casa) m.casa.puf.position.set(...PUF_ELLA); extra?.(m); return (t) => p.actua(t, [POSES[pose]]); };
export default {
  c_mano_cargador: { ...PA, crear: enPared('cargador', 0.012) }, c_mano_cargador_lado: { ...PA, pos: [-0.5, 0.42, 0.30], crear: enPared('cargador', 0.012) }, c_mano_clavija: { ...PA, crear: enPared('clavija', 0.012) }, c_mano_clavija_lado: { ...PA, pos: [-0.5, 0.42, 0.30], crear: enPared('clavija', 0.012) },
  c_metido: { ...PA, pos: [-0.5, 0.42, 0.30], crear: enPared('cargador', 0) }, c_metida: { ...PA, pos: [-0.5, 0.42, 0.30], crear: enPared('clavija', 0) },
  c_mano_suelta: { ...PA, pos: [-0.5, 0.42, 0.30], crear: enPared('cargador', 0.05, { abre: 1 }) }, c_mano_baja: { ...PA, pos: [-0.42, 0.44, 0.46], crear: enPared('clavija', 0.02, { gira: 0.45 }) },
  c_dedo: { ...PA, crear: (m) => { const e = crearEnchufe(); e.position.set(0, 0.35, 0); const h = crearMano3(); m.grupo.add(e, h); h.tocar([0, 0.33, 0.01], { hacia: [-0.35, -0.1, -1], codo: [0.45, 0.45, 0.7] }); } },
  c_palma: { escenario: 'mesa', pos: [-0.12, 0.36, 0.40], mira: [0.01, 0.11, 0.0], fov: 30, radio: 0.17, crear: (m) => { const h = crearMano3(); m.grupo.add(h); const q = h.ofrecer({ en: [0.09, 0.11, 0.05], dedos: [-1, 0, -0.35], codo: [0.6, 0.10, 0.35] }); [[-0.012, 0, 0.006], [0.015, 0, -0.005], [0.001, GRUESO_MONEDA, 0.004]].forEach(([x, y, z]) => { const c = crearMoneda(); c.position.copy(q).add({ x, y: y + GRUESO_MONEDA / 2, z }); m.grupo.add(c); }); } },
  c_moneda: { escenario: 'mesa', pos: [-0.22, 0.17, 0.38], mira: [0.02, 0.04, 0], fov: 30, radio: 0.16, crear: (m) => { const c = crearMoneda(); c.position.set(0, 0.012, 0); const h = crearMano3(); m.grupo.add(c, h); h.agarrar(c, 'moneda', { codo: [0.45, 0.35, 0.35] }); } },
  c_cansada: { escenario: 'casa', pos: [-2.45, 1.05, 3.3], mira: [-2.05, 0.68, 0.8], fov: 34, radio: 0.9, crear: ella('cansada') }, c_sonrie: { escenario: 'casa', pos: [-2.3, 1.1, 3.0], mira: [-2.02, 0.78, 0.8], fov: 34, radio: 0.9, crear: ella('sonrie') },
  c_maleta: { escenario: 'casa', pos: [-0.75, 1.15, 5.0], mira: [-0.80, 0.86, 1.0], fov: 34, radio: 1.1, crear: ella('conMaleta', (m) => { const a = crearMaleta().asa(1); a.position.set(...MALETA_ELLA); m.grupo.add(a); }) },
};
