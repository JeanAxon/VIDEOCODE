// Beat 07 — «TRES GASTOS SORPRESA» · Casa central se repliega y caen en cascada Impuestos, Seguro y Reparar + sello EXTRA.
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/casa.js';
import {
  crearCasaPapel, crearGastoTarjeta, crearSello,
} from '../utileria/componentesCasa.js';

export const beat07 = armarBeat(7, {
  fxImpacto: true,
  camara: (_t, { palabra, tBomba, duracion }) => {
    const tImp = palabra('impuestos', 0, tBomba + 0.9);
    return {
      closeup: {
        tIni: tImp - 0.16,
        tFin: duracion - 0.30,
        orig: [360, 610],
        zoom: 1.09,
        vuelta: true,
      },
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 71, acento: C.ambar });

    // Capa medio: halo de alerta y conectores punteados desde la casa hacia las 3 tarjetas
    const conectores = objeto(
      capas.medio,
      `<svg width="560" height="240" viewBox="0 0 560 240" style="display:block;overflow:visible">
        <circle cx="280" cy="40" r="96" fill="${C.ambar}" fill-opacity="0.14" stroke="${C.ambar}" stroke-width="4" stroke-dasharray="14 10"/>
        <path class="con-1" d="M240 84 Q150 116 86 168" fill="none" stroke="${C.rojo}" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="12 10"/>
        <path class="con-2" d="M280 90 L280 168" fill="none" stroke="${C.ambar}" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="12 10"/>
        <path class="con-3" d="M320 84 Q410 116 474 168" fill="none" stroke="${C.rojo}" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="12 10"/>
      </svg>`,
      560,
      240,
      { sombra: 0 }
    );

    // Capa héroe: casa central + 3 tarjetas de gastos sorpresa
    const casa = crearCasaPapel(capas.heroe, {
      etiqueta: 'TU CASA',
      colorTecho: C.azul,
      colorMuro: C.papel,
      colorPuerta: C.oro,
    });

    const tarjImp = crearGastoTarjeta(capas.heroe, {
      titulo: 'IMPUESTOS',
      tipo: 'impuesto',
      color: C.rojo,
    });
    const tarjSeg = crearGastoTarjeta(capas.heroe, {
      titulo: 'SEGURO',
      tipo: 'seguro',
      color: C.ambar,
    });
    const tarjRep = crearGastoTarjeta(capas.heroe, {
      titulo: 'REPARAR',
      tipo: 'techo',
      color: C.rojo,
    });

    // Capa frente: sello EXTRA, anillos de impacto y etiquetas flotantes de cobro
    const selloExtra = crearSello(capas.frente, {
      texto: 'EXTRA',
      color: C.rojo,
      colorTexto: C.blanco,
    });

    const anilloBomba = crearAnillo(capas.frente, { color: C.ambar, grosor: 8 });
    const anilloImp = crearAnillo(capas.frente, { color: C.rojo, grosor: 6 });
    const anilloSeg = crearAnillo(capas.frente, { color: C.ambar, grosor: 6 });
    const anilloRep = crearAnillo(capas.frente, { color: C.rojo, grosor: 7 });

    const etiquetas = Array.from({ length: 6 }, (_, i) => {
      const txt = i % 2 === 0 ? '-$' : '!';
      const col = i % 2 === 0 ? C.rojo : C.ambar;
      const obj = objeto(
        capas.frente,
        `<svg width="42" height="42" viewBox="0 0 42 42" style="display:block;overflow:visible">
          <circle cx="21" cy="21" r="18" fill="${col}" stroke="${C.tinta}" stroke-width="4"/>
          <text x="21" y="28" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="18" fill="${C.blanco}">${txt}</text>
        </svg>`,
        42,
        42,
        { sombra: 3 }
      );
      return {
        obj,
        rx: hash01(701 + i * 17),
        fase: hash01(733 + i * 23),
        vel: 0.34 + hash01(751 + i * 13) * 0.22,
      };
    });

    return {
      decor,
      conectores,
      casa,
      tarjImp,
      tarjSeg,
      tarjRep,
      selloExtra,
      anilloBomba,
      anilloImp,
      anilloSeg,
      anilloRep,
      etiquetas,
    };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    const tImp = palabra('impuestos', 0, Math.min(duracion - 2.2, tBomba + 0.95));
    const tSeg = palabra('seguro', 0, Math.min(duracion - 1.5, tImp + 0.85));
    const tRep = palabra('reparaciones', 0, Math.min(duracion - 0.8, tSeg + 0.85));

    o.decor.actualizar(t);

    // 1) Casa entra protagonista y se repliega arriba en tBomba ("sorpresa")
    const qEnt = tramo(t, 0.08, 0.56, ease.back);
    const qRepl = tramo(t, tBomba - 0.06, tBomba + 0.38, ease.out);
    const dtB = Math.max(0, t - tBomba);
    const pulsoCasa = t >= tBomba ? 1 + 0.05 * Math.sin(dtB * 12) * Math.exp(-dtB * 3.0) : 1;

    const casaX = mezcla(360, 290, qRepl);
    const casaY = mezcla(555, 456, qRepl) + Math.sin(t * 2.4) * 4;
    const casaS = mezcla(0.94, 0.56, qRepl) * qEnt * pulsoCasa;
    o.casa.poner({
      x: casaX,
      y: casaY,
      s: casaS,
      r: mezcla(-3, 0, qEnt) + Math.sin(t * 1.9) * 1.4,
      op: qEnt,
    });

    // La casa se agrieta al entrar "reparaciones"
    const qGrieta = tramo(t, tRep - 0.05, tRep + 0.28, ease.out);
    o.casa.agrietar(qGrieta);

    // Conectores en capa medio
    const qCon = tramo(t, tBomba, tBomba + 0.42, ease.out);
    o.conectores.poner({
      x: 360,
      y: 528,
      s: 0.96 + 0.02 * Math.sin(t * 2.6),
      op: qCon * 0.92,
    });
    const c1 = o.conectores.el.querySelector('.con-1');
    const c2 = o.conectores.el.querySelector('.con-2');
    const c3 = o.conectores.el.querySelector('.con-3');
    if (c1) c1.style.opacity = String(tramo(t, tImp - 0.12, tImp + 0.16, ease.out).toFixed(3));
    if (c2) c2.style.opacity = String(tramo(t, tSeg - 0.12, tSeg + 0.16, ease.out).toFixed(3));
    if (c3) c3.style.opacity = String(tramo(t, tRep - 0.12, tRep + 0.16, ease.out).toFixed(3));

    // 2) Sello EXTRA se estampa junto a la casa replegada en tBomba
    const qSello = tramo(t, tBomba - 0.04, tBomba + 0.24, ease.back);
    o.selloExtra.poner({
      x: 502,
      y: 468 + Math.sin(t * 2.8) * 3,
      s: mezcla(1.38, 0.74, qSello) * (qSello > 0.01 ? 1 : 0),
      r: -7 + Math.sin(t * 3.1) * 1.5,
      op: lim(qSello * 1.3),
    });

    // 3) Cascada de las 3 tarjetas de gastos en zona segura (y: 580..744, x: 72..648)
    const ponerTarjeta = (obj, tAct, xFin, rotBase, fase) => {
      const q = tramo(t, tAct - 0.08, tAct + 0.30, ease.back);
      const dt = Math.max(0, t - tAct);
      const pulso = t >= tAct ? 1 + 0.08 * Math.sin(dt * 12) * Math.exp(-dt * 3.2) : 1;
      obj.poner({
        x: xFin,
        y: mezcla(768, 668, q) + Math.sin(t * 2.6 + fase) * 5,
        s: 0.85 * q * pulso,
        r: mezcla(rotBase * 2.6, rotBase, q) + Math.sin(t * 2.1 + fase) * 1.4,
        op: q,
      });
    };

    ponerTarjeta(o.tarjImp, tImp, 158, -3.2, 0.0);
    ponerTarjeta(o.tarjSeg, tSeg, 360, 0.8, 1.4);
    ponerTarjeta(o.tarjRep, tRep, 562, 3.2, 2.8);

    // 4) Etiquetas flotantes en capa frente a partir de tBomba
    const qEtiq = tramo(t, tBomba, tBomba + 0.36, ease.out);
    o.etiquetas.forEach((it, idx) => {
      if (qEtiq <= 0.01) {
        it.obj.poner({ op: 0 });
        return;
      }
      const p = (Math.max(0, t - tBomba) * it.vel + it.fase) % 1;
      const x = lim(mezcla(92, 628, it.rx) + Math.sin(t * 2.4 + idx) * 18, 72, 648);
      const y = mezcla(765, 395, p);
      const op = qEtiq * Math.sin(p * Math.PI) * 0.88;
      it.obj.poner({ x, y, s: 0.74 + 0.16 * Math.sin(p * Math.PI), r: Math.sin(t * 3.2 + idx) * 14, op });
    });

    // Anillos de impacto sincronizados
    o.anilloBomba.poner(t, tBomba, { x: 360, y: 500, r0: 42, r1: 210, dur: 0.40, col: C.ambar });
    o.anilloImp.poner(t, tImp, { x: 158, y: 668, r0: 28, r1: 125, dur: 0.34, col: C.rojo });
    o.anilloSeg.poner(t, tSeg, { x: 360, y: 668, r0: 28, r1: 125, dur: 0.34, col: C.ambar });
    o.anilloRep.poner(t, tRep, { x: 562, y: 668, r0: 28, r1: 135, dur: 0.36, col: C.rojo });
  },
});
