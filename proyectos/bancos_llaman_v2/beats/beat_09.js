// Beat 09 — «SIN SER CLIENTE» · Acto 4 · Plantilla D (BANCO X con candado SIN CUENTA + teléfono + 4 chips orbitando).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, lim,
} from '../utileria/bancos.js';
import {
  crearBancoCandado, crearPantallaLlamada, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat09 = armarBeat(9, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, duracion }) {
    const tForm = palabra('formulario', 0, 4.48);
    const qPan = tramo(t, tForm, duracion - 0.2, ease.out);
    return {
      pan: [[-10, 0], [12 * qPan, 0]],
      zoom: [1.0, 1.04],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 9, acento: C.violeta });
    const particulasMedio = crearParticulas(capas.medio, { n: 4, semilla: 91, tipo: 'destello', color: C.azulClaro });
    const bancoCandado = crearBancoCandado(capas.heroe);
    const llamada = crearPantallaLlamada(capas.heroe, {
      numero: 'BANCO X',
      subtitulo: 'SIN CUENTA AHÍ',
      colorCabecera: C.violeta,
      chipTexto: '¿DE DÓNDE?',
    });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 99, tipo: 'destello', color: C.violeta });
    const anillo = crearAnillo(capas.frente, { color: C.violeta, grosor: 9 });
    return { fondo, particulasMedio, bancoCandado, llamada, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tBancos = palabra('bancos', 0, 0.88);
    const tForm = palabra('formulario', 0, 4.48);
    const tTienda = palabra('tienda', 0, 5.74);
    const tApp = palabra('app', 0, 7.06);
    const tContrato = palabra('contrato', 0, 7.92);

    o.particulasMedio.actualizar(t, { xMin: 80, xMax: 640, yMin: 360, alto: 420, vel: 55, op: 0.45 });
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 450, vel: 110, op: 0.78 });

    const qBanco = tramo(t, tBancos - 0.65, tBancos + 0.18, ease.back);
    const qCandado = tramo(t, tBomba - 0.20, tBomba + 0.25, ease.back);
    const qChips = [
      tramo(t, tForm - 0.12, tForm + 0.22, ease.back),
      tramo(t, tTienda - 0.12, tTienda + 0.22, ease.back),
      tramo(t, tApp - 0.12, tApp + 0.22, ease.back),
      tramo(t, tContrato - 0.12, tContrato + 0.22, ease.back),
    ];

    o.bancoCandado.actualizar({ qBanco, qCandado, qChips, t });
    o.bancoCandado.poner({
      x: 356,
      y: 636 + Math.sin(t * 1.9) * 3,
      s: 0.92,
      op: 1,
    });

    o.llamada.actualizar({ qChip: qCandado, qInterrog: qCandado, t });
    o.llamada.poner({
      x: 526 + o.llamada.vibrar(t, t >= tBomba ? 2.5 : 0),
      y: 534 + Math.cos(t * 2.1) * 3,
      s: 0.56,
      op: lim(0.65 + 0.35 * qBanco),
    });

    o.anillo.poner(t, tBomba, { x: 260, y: 545, r0: 45, r1: 215, dur: 0.42, col: C.violeta });
  },
});
