// Beat 06 — «CON TESTAMENTO TAMBIÉN ESPERAS» · Testamento + tablero de 3 requisitos obligatorios.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE,
  ease, tramo, mezcla, lim,
} from '../utileria/congelada.js';
import { crearDocumentoLegal, SVG_CHECK } from '../utileria/componentesHielo.js';

export const beat06 = armarBeat(6, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tImp = palabra('impuestos', 0, 8.08);
    const closeup = t < tImp - 0.2
      ? { tIni: tBomba - 0.1, tFin: tImp - 0.22, orig: [420, 560], zoom: 1.09, vuelta: true }
      : { tIni: tImp - 0.1, tFin: duracion - 0.22, orig: [420, 620], zoom: 1.11, vuelta: true };
    return { closeup, punch: [{ t: tBomba, amp: 0.065 }, { t: tImp, amp: 0.06 }] };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 66, acento: C.violeta });

    // Reloj de arena / espera en capas.medio
    const fondoLista = objeto(
      capas.medio,
      `<svg width="460" height="310" viewBox="0 0 460 310" style="display:block">
        <rect x="14" y="14" width="432" height="282" rx="26" fill="rgba(253,246,232,0.45)" stroke="${C.tinta}" stroke-width="5" stroke-dasharray="14 10"/>
      </svg>`,
      460, 310, { sombra: 0 }
    );

    const testamento = crearDocumentoLegal(capas.heroe, {
      titulo: 'TESTAMENTO',
      subtitulo: 'ANTE NOTARIO',
      colorCabecera: C.oro,
      sello: 'NO BASTA',
      colorSello: C.rojo,
    });

    // Tablero de 3 requisitos legales obligatorios
    const tablero = objeto(
      capas.heroe,
      `<svg width="320" height="304" viewBox="0 0 320 304" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="8" y="8" width="304" height="288" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
        <rect x="8" y="8" width="304" height="56" rx="18" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="6.5"/>
        <text x="160" y="44" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">PRIMERO EXIGE:</text>
        ${[
          { y: 84,  cls: 'req-1', num: '1', txt: 'SUCESIÓN LEGAL' },
          { y: 152, cls: 'req-2', num: '2', txt: 'VALIDAR HEREDEROS' },
          { y: 220, cls: 'req-3', num: '3', txt: 'PAGO DE IMPUESTOS' },
        ].map((r) => `
          <g class="${r.cls}" transform="translate(22 ${r.y})">
            <rect class="bg" x="0" y="0" width="276" height="56" rx="14" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/>
            <circle cx="28" cy="28" r="17" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="3.5"/>
            <text x="28" y="35" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">${r.num}</text>
            <text x="56" y="35" font-weight="900" font-size="18" fill="${C.tinta}">${r.txt}</text>
          </g>
        `).join('')}
      </svg>`,
      320, 304, { sombra: 8 }
    );

    const etiquetaTiempo = objeto(
      capas.frente,
      `<svg width="268" height="62" viewBox="0 0 268 62" style="display:block;font-family:${FUENTE}">
        <rect x="4" y="4" width="260" height="54" rx="14" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="5"/>
        <g transform="translate(16 17)">${SVG_CHECK(C.papel, 28)}</g>
        <text x="148" y="39" text-anchor="middle" font-weight="900" font-size="18" fill="${C.tinta}">TRÁMITE PREVIO</text>
      </svg>`,
      268, 62, { sombra: 5 }
    );

    const anillo = crearAnillo(capas.frente, { color: C.violeta, grosor: 8 });
    return { decor, fondoLista, testamento, tablero, etiquetaTiempo, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tLibera = palabra('libera', 0, 2.10);
    const tVal = palabra('validacion', 0, 6.38);
    const tImp = palabra('impuestos', 0, 8.08);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.back);
    const qNoLibera = tramo(t, tLibera - 0.10, tLibera + 0.30, ease.back);
    const qTab = tramo(t, tBomba - 0.35, tBomba + 0.15, ease.back);

    o.fondoLista.poner({ x: 360, y: 565, s: 1.0, op: 0.75 * qEnt });

    o.testamento.poner({
      x: mezcla(360, 175, qTab),
      y: 566 + Math.sin(t * 2.2) * 4,
      s: mezcla(1.02, 0.78, qTab) * qEnt,
      r: -3 + Math.sin(t * 1.8) * 1.6,
      op: qEnt,
    });
    o.testamento.sellar(qNoLibera);

    o.tablero.poner({
      x: 472,
      y: 566 + Math.sin(t * 2.1 + 1) * 4,
      s: 0.94 * qTab,
      r: 1.5 + Math.sin(t * 1.7) * 1.2,
      op: qTab,
    });

    const pasos = [
      { cls: '.req-1', tIni: tBomba - 0.1, col: C.oroRealce },
      { cls: '.req-2', tIni: tVal - 0.1, col: C.oroRealce },
      { cls: '.req-3', tIni: tImp - 0.1, col: C.hielo },
    ];
    pasos.forEach((p) => {
      const el = o.tablero.el.querySelector(p.cls);
      if (!el) return;
      const activo = t >= p.tIni;
      const q = tramo(t, p.tIni, p.tIni + 0.25, ease.back);
      const bg = el.querySelector('.bg');
      if (bg) bg.setAttribute('fill', activo ? p.col : C.azulClaro);
      const sc = activo ? 1 + 0.05 * Math.sin((t - p.tIni) * 6) * Math.exp(-(t - p.tIni) * 2) * q : 1;
      el.setAttribute('transform', `translate(22 ${p.cls === '.req-1' ? 84 : p.cls === '.req-2' ? 152 : 220}) scale(${sc.toFixed(3)})`);
    });

    const qEti = tramo(t, tVal, tVal + 0.35, ease.back);
    o.etiquetaTiempo.poner({
      x: 344,
      y: 758 + Math.sin(t * 3.0) * 4,
      s: 0.94 * qEti,
      r: -1 + Math.sin(t * 2.3) * 1.5,
      op: lim(qEti),
    });

    o.anillo.poner(t, tBomba, { x: 472, y: 566, r0: 65, r1: 240, dur: 0.36, col: C.violeta });
  },
});
