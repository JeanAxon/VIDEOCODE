// 12 · Diez minutos en la rejilla, sin tapar: la humedad de adentro viaja a la capa y la ablanda.
import { matHumedad } from './beat_02.js';
import { crearPlanos, definirBeat } from '../utileria/beat.js';
import { crearMesa, crearTabla, poner } from '../utileria/cocina.js';
import { crearDescanso, crearGotasHumedad, crearRejilla, crearTapa } from '../utileria/descanso.js';
import { crearRotulo, crearVapor, enfocar } from '../utileria/estudio.js';
import { PAN_PALIDO, RUG_HEROE, crearCorte } from '../utileria/pollo.js';
import { azar, caer, mezclar, paso } from '../utileria/ruido3d.js';

export default definirBeat('beat_12', ['diez', 'rejilla', 'no', 'humedad', 'ablanda'], ({ g, capa }, cuando) => {
  const { p, ver } = crearPlanos(g, 2), D = cuando('diez'), N = cuando('no'), T = cuando('tapes'), B = cuando('La') - 0.1, H = cuando('humedad'), K = cuando('capa'), A = cuando('ablanda');
  const d = crearDescanso(), tapa = crearTapa(2.35), vapor = crearVapor(8, 0.14, { ancho: 2.6, desde: 1.7 }); p[0].add(poner(crearMesa(), 0, -0.29, 0), crearTabla(), d.g, tapa, vapor.g);
  const rej = crearRejilla(6, 4), c = crearCorte({ semilla: 3, estado: 'palido', pan: PAN_PALIDO, rug: RUG_HEROE }), gotas = crearGotasHumedad(c.borde, matHumedad, 40), cara = c.mitades[0].children[1]; c.g.position.set(0, 1.4, 0.4); c.g.rotation.y = -1.42; c.mitades[1].visible = false; c.mitades[0].add(gotas.m); p[1].add(poner(crearMesa(), 0, -0.29, 0), crearTabla(), rej, c.g);
  const rot = crearRotulo(capa, { grande: '10 MIN', chico: 'sin tapar', x: 530, y: 92, tam: 92, ancho: 350 });
  return (t) => {
    const n = ver(t, [B]); rot.poner(paso(T - 0.05, T + 0.2, t) * (1 - paso(H + 0.7, H + 1.0, t)));
    if (n === 0) {
      d.trozos.forEach((x, i) => { const s = [0.02, 0.2, 0.32, 0.12, 0.42][i], b = caer(s, s + 0.36, t), q = t - s - 0.36, reb = q > 0 ? Math.exp(-q * 10) * Math.abs(Math.sin(q * 17)) * 0.16 : 0; x.position.y = mezclar(5.2 + azar(i) * 0.6, d.y, b) + reb; x.rotation.z = (1 - b) * (i % 2 ? 0.5 : -0.5); });
      const late = Math.sin(Math.min(1, Math.max(0, (t - D) / 0.4)) * Math.PI); d.reloj.cab.scale.setScalar(1 + late * 0.12); d.poner(600 - Math.max(0, t - D - 0.3) * 11);
      const baja = paso(N - 0.62, N + 0.02, t), fuera = paso(N + 0.08, T + 0.3, t); tapa.visible = baja > 0 && fuera < 1; tapa.position.set(0.1 + fuera * 6, mezclar(6.6, 2.55, baja) + fuera * 2.4, 0.1); tapa.rotation.z = -fuera * 0.9 + Math.sin(baja * Math.PI) * 0.08; vapor.poner(t, paso(0.5, 1, t));
      const z = paso(0, 3.4, t); enfocar([0.5, 6.6, mezclar(15.6, 14.4, z)], [0, 1.5, 0], { nitida: 4 });
    } else {
      const llega = paso(H + 0.45, K + 0.45, t), blando = paso(K + 0.15, A + 0.75, t); gotas.poner(t, { nace: paso(H - 0.1, H + 0.75, t), llega }); c.estado.poner('palido', 'humedo', blando); cara.scale.set(1, 1 - 0.05 * blando, 1 - 0.04 * blando); c.g.scale.set(1 + 0.03 * blando, 1 - 0.07 * blando, 1); c.g.position.y = 1.4 - 0.05 * blando;
      const z = paso(B, A + 0.3, t); enfocar([mezclar(0.5, 0.15, z), 3.2, mezclar(9.6, 7.9, z)], [0, mezclar(1.45, 1.55, z), 0.4], { nitida: 2.6 });
    }
  };
});
