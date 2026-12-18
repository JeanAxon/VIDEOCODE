// Beat 08 — «TU NOMBRE SE VENDE» · Acto 3 · Plantilla C (lista PAGA A TIEMPO -> empaquetada -> VENDIDO -> círculo rojo en TÚ).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/bancos.js';
import {
  crearLista, crearCajaEnvioLista, crearParticulas,
} from '../utileria/componentesBanco.js';

export const beat08 = armarBeat(8, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tNombres = palabra('nombres', 0, 6.86);
    return {
      closeup: {
        tIni: tNombres - 0.10,
        tFin: duracion - 0.08,
        orig: [360, 585],
        zoom: 1.09,
        vuelta: true,
      },
      punch: [
        { t: tBomba, amp: 0.08 },
        { t: tNombres, amp: 0.06 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 8, acento: C.rojo });
    const envio = crearCajaEnvioLista(capas.medio);
    const lista = crearLista(capas.heroe, {
      titulo: 'LA LISTA',
      colorCabecera: C.azul,
      textoTu: '03 · TÚ · PAGA BIEN',
      modo: 'paga',
    });
    const particulas = crearParticulas(capas.frente, { n: 7, semilla: 88, tipo: 'moneda' });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, envio, lista, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tOro = palabra('oro', 0, 0.86);
    const tNombres = palabra('nombres', 0, 6.86);

    const qOro = tramo(t, tOro - 0.10, tOro + 0.40, ease.out);
    o.particulas.actualizar(t, { xMin: 75, xMax: 645, yMin: 350, alto: 450, vel: 135, op: lim(0.35 + 0.55 * qOro) });

    const qEmpaque = tramo(t, tBomba - 0.30, tBomba + 0.15, ease.out);
    const qViaje = tramo(t, tBomba - 0.05, tBomba + 0.95, ease.inOut);
    const qSello = tramo(t, tBomba + 0.10, tBomba + 0.45, ease.back);
    const qNombres = tramo(t, tNombres - 0.35, tNombres + 0.15, ease.back);

    // Envío + sello VENDIDO en medio (se retira limpio al reabrir la lista al final)
    o.envio.actualizar({ qViaje, qSello });
    o.envio.poner({
      x: 360,
      y: mezcla(710, 760, qNombres) + Math.sin(t * 2.0) * 3,
      s: mezcla(0.92, 0.72, qNombres),
      op: lim(qEmpaque * (1 - qNombres * 0.95)),
    });

    // LA LISTA: grande al principio -> se encoge para entrar a la caja -> vuelve grande con círculo rojo en TÚ
    const scLista = mezcla(0.84, 0.48, qEmpaque) + (0.84 - 0.48) * qNombres;
    const yLista = mezcla(596, 520, qEmpaque) + (596 - 520) * qNombres;
    o.lista.resaltarTu(1 - qNombres, qNombres, qNombres > 0.35 ? '03 · TÚ · VENDIDO' : '03 · TÚ · PAGA BIEN');
    o.lista.poner({
      x: 360,
      y: yLista + Math.sin(t * 1.9) * 3,
      s: scLista,
      op: 1,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 615, r0: 55, r1: 245, dur: 0.44, col: C.rojo });
  },
});
