// Beat 03 — «LA ESCENA MÁS ABURRIDA» · Acto 1 (Gancho 3: bucle abierto).
// Cuerda con tres tarjetas de escena: la 1 llena, la 2 y la 3 en sombra con '?';
// la 3 con etiqueta LA MÁS ABURRIDA.
import {
  ease, tramo, mezcla, componerBeatPapel2D, objeto,
} from '@libreria/papel2d/index.js';
import { escalonar } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearPlacaCifra,
} from '../utileria/revelado.js';

function crearTarjetaEscena(padre, { num = 1, llena = false } = {}) {
  const html = `
    <svg width="166" height="220" viewBox="0 0 166 220" style="overflow:visible">
      <rect x="6" y="10" width="154" height="200" rx="14" fill="${llena ? PALETA.crema : '#2F2C27'}" stroke="${PALETA.tinta}" stroke-width="5"/>
      <rect x="18" y="24" width="130" height="114" rx="8" fill="${llena ? PALETA.rosa : '#1B1A17'}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
      ${llena
        ? `<rect x="34" y="68" width="98" height="34" rx="8" fill="${PALETA.azulOscuro}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
           <circle cx="56" cy="106" r="14" fill="${PALETA.tinta}"/><circle cx="110" cy="106" r="14" fill="${PALETA.tinta}"/>`
        : `<text x="83" y="102" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="64" fill="${PALETA.oro}">?</text>`
      }
      <text x="83" y="176" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="22" fill="${llena ? PALETA.tinta : PALETA.crema}">ESCENA ${num}</text>
    </svg>
  `;
  return objeto(padre, html, 166, 220, { sombra: 6 });
}

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: PALETA.sepia,
  titular: { texto: 'LA ESCENA MÁS ABURRIDA', palabraAcento: 'ABURRIDA', colorAcento: PALETA.azulOscuro },
  bomba: { texto: 'ABURRIDA', fondo: PALETA.amarillo, color: PALETA.tinta, fs: 60 },
  transicion: transicionBeatRevelado(3),
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.07],
    pan: [24, -18],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 33,
      etiquetaEscena: 'BUCLE ABIERTO',
      contadorHabito: '1/3',
    });
    const medio = capas.medio, heroe = capas.heroe, frente = capas.frente;

    const cuerda = objeto(medio, `
      <svg width="620" height="40" viewBox="0 0 620 40">
        <path d="M10 12 Q310 34 610 12" fill="none" stroke="${PALETA.marron}" stroke-width="5" stroke-linecap="round"/>
      </svg>
    `, 620, 40, { sombra: 0 });

    const t1 = crearTarjetaEscena(heroe, { num: 1, llena: true });
    const t2 = crearTarjetaEscena(heroe, { num: 2, llena: false });
    const t3 = crearTarjetaEscena(heroe, { num: 3, llena: false });

    const etqAburrida = crearPlacaCifra(frente, {
      texto: 'LA MÁS ABURRIDA',
      fondo: PALETA.rojo,
      color: '#FFFFFF',
      fs: 28,
      relleno: '6px 16px 7px',
    });

    return { fondoVivo, cuerda, t1, t2, t3, etqAburrida };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);
    o.cuerda.poner({ x: 360, y: 455, op: tramo(t, 0.05, 0.3, ease.out) });

    const tarjetas = [
      { el: o.t1, x: 162, y: 580 },
      { el: o.t2, x: 360, y: 588 },
      { el: o.t3, x: 558, y: 580 },
    ];
    tarjetas.forEach((item, i) => {
      const q = escalonar(i, 3, tramo(t, 0.15, Math.min(duracion - 1.0, 1.5)), { solape: 0.5 });
      const pulso3 = i === 2 && t >= tBomba ? 1 + 0.08 * Math.sin((t - tBomba) * 7) * Math.exp(-(t - tBomba) * 1.5) : 1;
      item.el.poner({
        x: item.x,
        y: item.y + Math.sin(t * 2.0 + i * 1.3) * 6,
        s: mezcla(0.4, 1.0, q) * pulso3,
        r: Math.sin(t * 1.6 + i) * 3,
        op: q,
      });
    });

    const qEtq = tramo(t, tBomba - 0.05, tBomba + 0.25, ease.back);
    o.etqAburrida.poner({
      x: 500,
      y: 748 + Math.sin(t * 2.5) * 4,
      s: mezcla(0.5, 1.0, qEtq),
      r: -3,
      op: qEtq,
    });
  },
});
