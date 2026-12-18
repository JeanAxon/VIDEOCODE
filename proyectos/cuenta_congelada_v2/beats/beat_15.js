// Beat 15 — «CIERRE Y LOOP» · Tres escudos (Banco, Seguro, Testamento) + aviso educativo + empalme al Frame 0.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE,
  ease, tramo, lim,
} from '../utileria/congelada.js';
import { crearCuentaCongeladaProp, SVG_CHECK } from '../utileria/componentesHielo.js';

export const beat15 = armarBeat(15, {
  fxImpacto: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tTarde = palabra('tarde', 0, 4.08);
    const closeup = t < tTarde + 0.5
      ? { tIni: tBomba, tFin: tTarde + 0.45, orig: [360, 540], zoom: 1.08, vuelta: true }
      : { tIni: tTarde + 0.6, tFin: duracion - 0.25, orig: [360, 560], zoom: 1.05, vuelta: true };
    return { closeup, punch: [{ t: tBomba, amp: 0.06 }] };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 155, acento: C.verde });

    // Respaldo de lista de revisión en capas.medio
    const respaldo = objeto(
      capas.medio,
      `<svg width="510" height="260" viewBox="0 0 510 260" style="display:block">
        <rect x="8" y="8" width="494" height="244" rx="28" fill="rgba(253,246,232,0.68)" stroke="${C.tinta}" stroke-width="5.5"/>
      </svg>`,
      510, 260, { sombra: 6 }
    );

    const escudos = [
      { tit: 'BANCO',      sub: 'Beneficiarios', col: C.azul },
      { tit: 'SEGURO',     sub: 'Póliza al día', col: C.verde },
      { tit: 'TESTAMENTO', sub: 'En orden',      col: C.oro },
    ].map((e) =>
      objeto(
        capas.heroe,
        `<svg width="166" height="196" viewBox="0 0 166 196" style="display:block;font-family:${FUENTE}">
          <rect class="bg" x="6" y="6" width="154" height="184" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
          <rect x="6" y="6" width="154" height="46" rx="16" fill="${e.col}" stroke="${C.tinta}" stroke-width="5.5"/>
          <text x="83" y="36" text-anchor="middle" font-weight="900" font-size="18" fill="${e.col === C.oro ? C.tinta : C.blanco}">${e.tit}</text>
          <g class="chk" transform="translate(65 76)" opacity="0.25">${SVG_CHECK(C.verde, 36)}</g>
          <text x="83" y="156" text-anchor="middle" font-weight="800" font-size="16" fill="${C.tinta}">${e.sub}</text>
        </svg>`,
        166, 196, { sombra: 6 }
      )
    );

    const avisoEducativo = objeto(
      capas.frente,
      `<svg width="456" height="68" viewBox="0 0 456 68" style="display:block;font-family:${FUENTE}">
        <rect x="4" y="4" width="448" height="60" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="228" y="31" text-anchor="middle" font-weight="900" font-size="17" fill="${C.azul}">CONTENIDO INFORMATIVO Y EDUCATIVO</text>
        <text x="228" y="53" text-anchor="middle" font-weight="800" font-size="15" fill="${C.gris}">No constituye asesoría legal ni financiera</text>
      </svg>`,
      456, 68, { sombra: 4 }
    );

    // Cuenta congelada para el empalme de loop en el último segundo
    const cuentaLoop = crearCuentaCongeladaProp(capas.heroe, { etiqueta: 'TU BANCO', saldo: '$12,450' });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    return { decor, respaldo, escudos, avisoEducativo, cuentaLoop, anillo };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    const tBanco = palabra('banco', 0, 1.20);
    const tSeguro = palabra('seguro', 0, 2.04);
    const tTest = palabra('testamento', 0, 2.84);
    const tEducativo = palabra('educativo', 0, 6.16);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.back);
    const qLoop = tramo(t, duracion - 1.25, duracion - 0.15, ease.inOut);
    const qVisEsc = qEnt * (1 - qLoop);

    o.respaldo.poner({ x: 360, y: 538, s: 0.96 * qVisEsc, op: 0.85 * qVisEsc });

    const hitos = [tBanco - 0.1, tSeguro - 0.1, tTest - 0.1];
    o.escudos.forEach((esc, idx) => {
      const activo = t >= hitos[idx];
      const dt = Math.max(0, t - hitos[idx]);
      const pulso = activo ? 1 + 0.08 * Math.sin(dt * 11) * Math.exp(-dt * 2.5) : 1;
      esc.poner({
        x: 194 + idx * 166,
        y: 538 + Math.sin(t * 2.4 + idx * 0.9) * 5,
        s: 0.92 * qVisEsc * pulso,
        r: (idx - 1) * 2 + Math.sin(t * 1.8 + idx) * 1.4,
        op: qVisEsc,
      });
      const bg = esc.el.querySelector('.bg');
      const chk = esc.el.querySelector('.chk');
      if (bg) bg.setAttribute('fill', activo ? C.verdeClaro : C.papel);
      if (chk) chk.setAttribute('opacity', activo ? '1' : '0.25');
    });

    const qEdu = tramo(t, tEducativo - 0.35, tEducativo + 0.15, ease.back);
    o.avisoEducativo.poner({
      x: 360,
      y: 745 + Math.sin(t * 2.4) * 3,
      s: 0.92 * qEdu,
      op: lim(qEdu),
    });

    // Empalme suave al estado del Frame 0 al cierre del video
    o.cuentaLoop.poner({
      x: 360,
      y: 530 + Math.sin(t * 2.3) * 4,
      s: 0.95 * qLoop,
      op: qLoop,
    });
    o.cuentaLoop.congelar(qLoop * 0.7);

    o.anillo.poner(t, tBomba, { x: 360, y: 538, r0: 70, r1: 255, dur: 0.36, col: C.verde });
  },
});
