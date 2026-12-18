// Beat 04 — «TU BANCO LO ANOTA» · Acto 2 · Plantilla F (edificio-banco con ojo + barra de saldo + LA LISTA escribiendo).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/bancos.js';
import {
  crearBancoOjo, crearLista, crearBocadilloNota, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat04 = armarBeat(4, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, duracion }) {
    const tVista = palabra('vista', 0, 3.90);
    return {
      closeup: {
        tIni: tVista - 0.08,
        tFin: duracion - 0.12,
        orig: [350, 590],
        zoom: 1.07,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 4, acento: C.verde });
    const etiqueta = crearBocadilloNota(capas.medio, { texto: 'REGISTRO AUTOMÁTICO', fondo: C.azul, ancho: 280 });
    const bancoOjo = crearBancoOjo(capas.heroe);
    const lista = crearLista(capas.heroe, {
      titulo: 'LA LISTA',
      colorCabecera: C.verde,
      textoTu: 'TÚ · +$1.200',
    });
    const particulas = crearParticulas(capas.frente, { n: 6, semilla: 44, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    return { fondo, etiqueta, bancoOjo, lista, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tDeposito = palabra('deposito', 0, 2.40);
    const tVista = palabra('vista', 0, 3.90);
    const tAnota = palabra('anota', 0, 5.88);

    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 450, vel: 115, op: 0.78 });

    const qBanco = tramo(t, 0.06, tBomba + 0.18, ease.back);
    const qDep = tramo(t, tDeposito - 0.06, tDeposito + 0.42, ease.out);
    const qVista = tramo(t, tVista - 0.05, tVista + 0.35, ease.out);
    const qAnota = tramo(t, tAnota - 0.12, tAnota + 0.35, ease.back);

    o.etiqueta.poner({
      x: 360,
      y: 804 + Math.sin(t * 2.0) * 3,
      s: 0.90,
      op: lim(0.65 + 0.35 * qAnota),
    });

    // Banco con ojo (izq)
    o.bancoOjo.dilatar(qVista, Math.sin(t * 2.2) * 0.7);
    o.bancoOjo.saltarSaldo(qDep);
    o.bancoOjo.entrarHoja(qDep);
    o.bancoOjo.poner({
      x: mezcla(350, 226, qAnota) + Math.sin(t * 1.8) * 2,
      y: 592 + Math.cos(t * 1.6) * 3,
      s: mezcla(0.84, 0.74, qAnota) * lim(0.74 + 0.26 * qBanco),
      op: 1,
    });

    // LA LISTA (der) anotando TÚ · +$1.200 (entra en qAnota sin asomar cortada antes)
    o.lista.escribirTu(qAnota);
    o.lista.resaltarTu(qAnota, 0, 'TÚ · +$1.200');
    o.lista.poner({
      x: mezcla(560, 502, qAnota),
      y: 598 + Math.sin(t * 2.0) * 3,
      s: mezcla(0.45, 0.64, qAnota),
      r: 2,
      op: qAnota,
    });

    o.anillo.poner(t, tAnota, { x: 502, y: 588, r0: 45, r1: 195, dur: 0.44, col: C.verde });
  },
});
