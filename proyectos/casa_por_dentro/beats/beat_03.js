// Beat 3 · el acero sano dentro de su concreto, la lluvia que no entra, la sombra con la cubeta y el hilo que llega al acero.
import { armarBeat, ver } from '../utileria/montaje.js';
import { viaje, sube } from '../utileria/animar.js';
import { lim, mez, suave } from '../utileria/malla.js';
import { FIN_02 } from './beat_02.js';

const FOCO = [0.16, 0.08, 0.05];
export const beat03 = armarBeat('beat_03', (w) => [{ texto: 'ALGUIEN DEJÓ|ENTRAR AGUA', y: 150, px: 70, de: w('alguien'), a: w('mucho') + 0.3 }], (t, w, cam) => {
  const tS = w('concreto') - 0.06;
  if (t < tS) { const [m] = ver(['macro'], 0.10); m.colocar([0, 0, 0], 1); const k = lim((t - 0.05) / 0.85); const c = cam(...FIN_02); m.poner({ camara: c, oxido: k < 1 ? mez(2.4, -0.7, k) : 0, tapas: 1 - sube(t, w('encerrado') - 0.16, tS - w('encerrado') + 0.20), abre: -0.16 }); return; }
  const [e, l] = ver(['corte', 'lluvia'], 0.22); e.tono('lluvia'); const cierra = sube(t, w('Entonces') - 0.2, 0.42); const abre2 = sube(t, w('entrar') - 0.05, 0.42); const tapa = Math.max(mez(0.20, 1, sube(t, tS - 0.05, 0.6)) * (1 - cierra), abre2); const llega = w('el') + 0.92; const h = lim((t - w('el') + 0.06) / 0.98) + lim((t - llega) / 1.0); const ox = lim((t - 6.12) / 0.8);
  e.corte.poner({ tapa, hilo: h, oxido: ox > 0 ? 0.03 + 0.27 * ox ** 1.3 : 0, foco: FOCO }); const ll = suave((t - tS + 0.4) / 0.5) * (1 - suave((t - 3.2) / 0.5)); l.poner(t, { lluvia: ll, gotas: Math.max(ll, 0.3 * suave((t - 3.4) / 0.3)), hilo: h, sombra: t > w('Entonces') + 0.1 && t < w('entrar') + 0.3 ? sube(t, w('Entonces') + 0.1, 0.65) : null });
  const [p, q, f] = viaje(t, [[tS - 0.1, [1.75, 0.20, 2.95], [0.86, 0.0, -0.1], 40], [2.45, [3.35, 0.95, 4.5], [0.92, 0.10, -0.2], 40], [3.25, [3.15, 0.85, 4.35], [0.92, 0.12, -0.2], 40], [3.95, [0.55, 0.55, 7.2], [0.0, 0.25, 0], 40], [4.6, [0.62, 0.55, 7.0], [0.0, 0.25, 0], 40], [5.2, [2.35, 1.05, 3.2], [0.98, 0.62, 0], 40], [6.0, [1.75, 0.55, 1.7], [0.96, 0.34, 0], 40], [6.93, [1.36, 0.30, 1.22], [0.90, 0.10, 0.05], 40]]); cam(p, q, f, 0, 0);
});
