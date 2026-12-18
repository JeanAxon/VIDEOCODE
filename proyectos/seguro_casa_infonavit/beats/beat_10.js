// Beat 10 — «2. SOLO 5 DÍAS HÁBILES» · Acto 3 los pasos.
// Cinta L-V con barra regresiva viva y sello rojo SI SE PASA: CANCELADO.
import { crearBeat, C, crearSemana5, crearPegatina } from '../utileria/casita.js';
import { crearAnillo, ease, tramo } from '@libreria/papel2d/index.js';

export const beat10 = crearBeat(10, {
  construir(esc) {
    const { heroe, frente } = esc.capas;
    const semana = crearSemana5(heroe);
    const etq = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14, borde: 5 });
    const anillo = crearAnillo(frente, { color: C.rojo, grosor: 7 });
    return { semana, etq, anillo };
  },
  render(o, t, { A, tBomba }) {
    const dur = A.duracion || 6.0;
    const pulso = t >= tBomba ? 1 + 0.03 * Math.sin((t - tBomba) * 10) : 1;
    o.semana.poner({ x: 360, y: 550, s: 1.02 * pulso });

    const qDias = tramo(t, 0.15, tBomba + 0.7, ease.out);
    const qBarra = tramo(t, 0.15, dur - 0.6, ease.linear);
    o.semana.marcar(Math.round(qDias * 5), qBarra);

    const qVence = tramo(t, tBomba + 0.9, tBomba + 1.3, ease.back);
    o.semana.vencer(qVence);

    o.etq.poner({
      texto: 'SUBE DOCUMENTOS AL PORTAL',
      fondo: C.cobalto,
      color: '#FFFFFF',
      x: 360,
      y: 745,
      op: tramo(t, 0.25, 0.65, ease.out),
    });
    o.anillo.poner(t, tBomba, { x: 360, y: 550, r0: 60, r1: 240, dur: 0.35, col: C.rojo });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.06],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
});
