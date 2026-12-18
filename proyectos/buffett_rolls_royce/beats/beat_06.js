// Beat 06 — «HÁBITO 1: QUE TRABAJE» · Acto 2 (Hábito 1).
// Un cliente se acerca al coche y entrega $35 por día mientras el calendario gira 1..10;
// al décimo alquiler cae el sello PAGADO y la fórmula 10 x $35 = $350.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearIconoHabito, crearSelloTexto, crearMonedaSimple, crearPlacaCifra,
  crearPersona, crearCocheClasico,
} from '../utileria/revelado.js';

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: PALETA.rosa,
  titular: { texto: 'HÁBITO 1: QUE TRABAJE', palabraAcento: 'TRABAJE', colorAcento: PALETA.verde },
  bomba: { texto: 'TRABAJE', fondo: PALETA.verde, color: '#FFFFFF', fs: 62 },
  transicion: transicionBeatRevelado(6),
  camara: (t, { tBomba, duracion }) => ({
    zoom: [1.0, 1.06],
    punch: [{ t: tBomba, amp: 0.08 }, { t: duracion * 0.72, amp: 0.07 }],
    sacudidas: [[duracion * 0.72, 0.15, 9]],
  }),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 66,
      etiquetaEscena: 'HÁBITO 1 · TRABAJA',
      contadorHabito: '1/3',
    });
    const medio = capas.medio;
    const heroe = capas.heroe;
    const frente = capas.frente;

    const iconoTrabaja = crearIconoHabito(medio, 'trabaja', { tam: 108 });
    const coche = crearCocheClasico(medio, { gris: false, polvo: false });
    const cliente = crearPersona(heroe, { camisa: PALETA.azulOscuro, gorra: true });

    const calCont = objeto(heroe, `
      <svg width="210" height="230" viewBox="0 0 240 260" style="overflow:visible">
        <rect x="16" y="28" width="208" height="214" rx="16" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="6"/>
        <rect x="16" y="28" width="208" height="58" rx="14" fill="${PALETA.azulOscuro}" stroke="${PALETA.tinta}" stroke-width="6"/>
        <text x="120" y="66" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="22" fill="#FFFFFF">ALQUILERES</text>
        <text class="num-cal" x="120" y="184" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="96" fill="${PALETA.tinta}">1</text>
      </svg>
    `, 210, 230, { sombra: 7 });
    const numCal = calCont.el.querySelector('.num-cal');

    const monedas = [0, 1, 2].map(() => crearMonedaSimple(frente));
    const selloPagado = crearSelloTexto(frente, { texto: 'PAGADO', color: PALETA.verde, ancho: 250, alto: 78 });

    const formula = crearPlacaCifra(frente, {
      texto: '10 × $35 = $350',
      fondo: PALETA.amarillo,
      color: PALETA.tinta,
      fs: 44,
      relleno: '8px 20px 10px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });

    return { fondoVivo, iconoTrabaja, coche, cliente, calCont, numCal, monedas, selloPagado, formula, anillo, fx };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.45, ease.back);
    o.iconoTrabaja.poner({ x: 120, y: 475, s: mezcla(0.5, 0.95, qIn), r: t * 22, op: qIn });

    // Cliente se acerca al coche y paga
    const qCli = tramo(t, 0.4, 1.4, ease.out);
    o.coche.poner({ x: 255, y: 665, s: 0.72 * qIn, op: qIn });
    o.cliente.poner({ x: mezcla(85, 145, qCli), y: 635 + Math.sin(t * 3) * 3, s: 0.82 * qIn, op: qIn });

    // Flip de hojas del 1 al 10
    const qFlip = tramo(t, Math.max(0.8, tBomba + 0.1), duracion * 0.72, ease.inOut);
    const paso = Math.min(10, 1 + Math.floor(qFlip * 9.99));
    if (o.numCal) o.numCal.textContent = String(paso);

    o.calCont.poner({
      x: 500,
      y: 550 + Math.sin(t * 2.4) * 3,
      s: mezcla(0.6, 1.0, qIn),
      r: Math.sin(qFlip * Math.PI * 10) * 2.5,
      op: qIn,
    });

    // Monedas volando del cliente al calendario
    o.monedas.forEach((m, i) => {
      const c = ((qFlip * 3 + i * 0.33) % 1);
      m.poner({
        x: mezcla(185, 455, c),
        y: 560 - Math.sin(c * Math.PI) * 50,
        s: 0.85,
        r: c * 180,
        op: qFlip > 0.05 && qFlip < 0.98 ? Math.sin(c * Math.PI) : 0,
      });
    });

    const tPagado = duracion * 0.72;
    const qSello = tramo(t, tPagado, tPagado + 0.22, ease.back);
    o.selloPagado.poner({ x: 500, y: 550, s: mezcla(1.8, 1.0, qSello), r: -8, op: qSello });

    const qF = tramo(t, tPagado - 0.1, tPagado + 0.25, ease.out);
    o.formula.poner({ x: 360, y: 782 + Math.sin(t * 2.6) * 3, s: mezcla(0.6, 1.0, qF), op: qF });

    o.anillo.poner(t, tBomba, { x: 120, y: 475, r0: 30, r1: 180, dur: 0.35, col: PALETA.verde });
    if (t >= tPagado - 0.02 && t <= tPagado + 0.22) {
      o.fx.flash(tramo(t, tPagado, tPagado + 0.18), { intensidad: 0.45, color: PALETA.verde });
    }
  },
});
