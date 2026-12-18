// Beat 14 — «COMPÁRTELO» · Panel estilo Facebook con 3 botones + ráfaga de likes y corazones SVG.
import {
  armarBeat, C, FUENTE, objeto, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/congelada.js';

const FB_AZUL = '#1877F2';
const FB_AZUL_CLARO = '#E7F3FF';
const FB_ROJO = '#E41E3F';

function crearBurbujaSocial(padre, { tipo = 'like', tam = 44 } = {}) {
  const esLike = tipo === 'like';
  const col = esLike ? FB_AZUL : FB_ROJO;
  const icono = esLike
    ? `<path d="M18 28 V19 H22 L25 12 C25.5 10.6 27.5 10.8 27.6 12.6 L27 17 H32.2 C33.8 17 34.8 18.4 34.4 20 L33 27 C32.6 28.4 31.4 29 30 29 H21 C19.4 29 18 28.6 18 28 Z M13 19 H16.8 V29 H13 Z" fill="${C.blanco}"/>`
    : `<path d="M23 32 C23 32 13 25.4 13 18.4 C13 14.8 15.8 12.5 19 12.5 C21 12.5 22.3 13.6 23 15 C23.7 13.6 25 12.5 27 12.5 C30.2 12.5 33 14.8 33 18.4 C33 25.4 23 32 23 32 Z" fill="${C.blanco}"/>`;
  const html = `<svg width="${tam}" height="${tam}" viewBox="0 0 46 46" style="display:block;overflow:visible">
    <circle cx="23" cy="23" r="20" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.6"/>
    <circle cx="23" cy="23" r="15.5" fill="${col}"/>
    ${icono}
  </svg>`;
  return objeto(padre, html, tam, tam, { sombra: 3 });
}

export const beat14 = armarBeat(14, {
  fxImpacto: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.30, orig: [360, 585], zoom: 1.10, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 144, acento: FB_AZUL });

    const marcoMedio = objeto(
      capas.medio,
      `<svg width="560" height="410" viewBox="0 0 560 410" style="display:block">
        <rect x="8" y="8" width="544" height="394" rx="30" fill="rgba(24,119,242,0.12)" stroke="${FB_AZUL}" stroke-width="4" stroke-dasharray="16 12"/>
      </svg>`,
      560, 410, { sombra: 0 }
    );

    const tarjetaFb = objeto(
      capas.heroe,
      `<svg width="540" height="384" viewBox="0 0 540 384" style="display:block;overflow:visible">
        <rect x="6" y="6" width="528" height="372" rx="26" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="6" y="6" width="528" height="74" rx="24" fill="${FB_AZUL}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="6" y="52" width="528" height="28" fill="${FB_AZUL}"/>
        <line x1="6" y1="80" x2="534" y2="80" stroke="${C.tinta}" stroke-width="5"/>
        <circle cx="46" cy="43" r="22" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5"/>
        <path d="M49 63 V46 H55 L56 39 H49 V35 C49 33 50 31.5 52.8 31.5 H56.2 V25.5 C55.2 25.3 53 25 50.8 25 C45 25 41.5 28.5 41.5 34.6 V39 H36 V46 H41.5 V63 Z" fill="${FB_AZUL}"/>
        <text x="86" y="53" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${C.blanco}">PAUSA RÁPIDA</text>
        <rect x="478" y="27" width="10" height="32" rx="3.5" fill="${C.blanco}"/>
        <rect x="496" y="27" width="10" height="32" rx="3.5" fill="${C.blanco}"/>

        <text x="270" y="142" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="34" fill="${C.tinta}">¿TE SIRVIÓ ESTE</text>
        <text x="270" y="186" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="38" fill="${FB_AZUL}">VIDEO?</text>

        <circle cx="42" cy="222" r="13" fill="${FB_AZUL}" stroke="${C.blanco}" stroke-width="2.5"/>
        <circle cx="62" cy="222" r="13" fill="${FB_ROJO}" stroke="${C.blanco}" stroke-width="2.5"/>
        <text class="fb-likes-cnt" x="86" y="229" font-family="${FUENTE}" font-weight="800" font-size="21" fill="${C.gris}">1.4 mil</text>
        <text class="fb-comp-cnt" x="514" y="229" text-anchor="end" font-family="${FUENTE}" font-weight="800" font-size="21" fill="${C.gris}">380 compartidos</text>

        <line x1="22" y1="248" x2="518" y2="248" stroke="${C.azulClaro}" stroke-width="4"/>

        <g class="fb-btn-gusta" transform="translate(99 312)">
          <rect class="bg" x="-76" y="-46" width="152" height="92" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
          <g transform="translate(0 -16)">
            <path class="ico" d="M-9 14 V-3 H-1 L4 -15 C5.2 -17.8 9.2 -17.2 9.4 -13.8 L8.4 -5 H18.5 C21.8 -5 23.6 -2.2 22.8 1 L20.2 13 C19.5 15.8 17.2 17 14.4 17 H-4 C-7 17 -9 15.8 -9 14 Z M-21 -3 H-12.5 V17 H-21 Z" fill="${FB_AZUL}"/>
          </g>
          <text class="lbl" x="0" y="30" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${C.tinta}">ME GUSTA</text>
        </g>

        <g class="fb-btn-comenta" transform="translate(270 312)">
          <rect class="bg" x="-76" y="-46" width="152" height="92" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
          <g transform="translate(0 -16)">
            <path class="ico" d="M-19 -14 H19 A5 5 0 0 1 24 -9 V7 A5 5 0 0 1 19 12 H4 L-8 21 V12 H-19 A5 5 0 0 1 -24 7 V-9 A5 5 0 0 1 -19 -14 Z" fill="${C.azul}"/>
            <circle cx="-10" cy="-1" r="3" fill="${C.blanco}"/><circle cx="0" cy="-1" r="3" fill="${C.blanco}"/><circle cx="10" cy="-1" r="3" fill="${C.blanco}"/>
          </g>
          <text class="lbl" x="0" y="30" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${C.tinta}">COMENTAR</text>
        </g>

        <g class="fb-btn-comparte" transform="translate(441 312)">
          <rect class="glow" x="-82" y="-52" width="164" height="104" rx="22" fill="none" stroke="${FB_AZUL}" stroke-width="7" opacity="0"/>
          <rect class="bg" x="-76" y="-46" width="152" height="92" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
          <g transform="translate(0 -16)">
            <path class="ico" d="M2 -16 L22 0 L2 16 V7 C-9 7 -16 11 -22 18 C-20 4 -11 -6 2 -7 Z" fill="${FB_AZUL}"/>
          </g>
          <text class="lbl" x="0" y="30" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${C.tinta}">COMPARTIR</text>
        </g>
      </svg>`,
      540, 384, { sombra: 9 }
    );

    const burbujas = Array.from({ length: 18 }, (_, i) => {
      const capa = i % 2 === 0 ? capas.frente : capas.medio;
      const tipo = i % 2 === 0 ? 'like' : 'corazon';
      const tam = 44 + Math.round(hash01(141 + i * 17) * 18);
      return { obj: crearBurbujaSocial(capa, { tipo, tam }), i, sem: 311 + i * 23 };
    });

    const anillo = crearAnillo(capas.frente, { color: FB_AZUL, grosor: 8 });
    return { decor, marcoMedio, tarjetaFb, burbujas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tSirvio = palabra('sirvio', 0, 2.12);
    const tComenta = palabra('comentarios', 0, 6.38);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.08, 0.55, ease.back);
    const dtB = Math.max(0, t - tBomba);
    const pulsoCard = t >= tBomba ? 1 + 0.05 * Math.sin(dtB * 10) * Math.exp(-dtB * 2.5) : 1;

    o.marcoMedio.poner({ x: 374, y: 554, s: 0.90 * qEnt, op: 0.7 * qEnt });
    o.tarjetaFb.poner({
      x: 374,
      y: 554 + Math.sin(t * 2.2) * 4,
      s: 0.87 * qEnt * pulsoCard,
      r: mezcla(-3, 0, qEnt) + Math.sin(t * 1.9) * 0.7,
      op: qEnt,
    });

    const qLikes = tramo(t, tSirvio, tComenta + 1.5, ease.out);
    const likesEl = o.tarjetaFb.el.querySelector('.fb-likes-cnt');
    if (likesEl) likesEl.textContent = `${(1.4 + qLikes * 3.4).toFixed(1)} mil`;
    const compEl = o.tarjetaFb.el.querySelector('.fb-comp-cnt');
    if (compEl) {
      const qComp = tramo(t, tBomba, tComenta + 1.5, ease.out);
      compEl.textContent = `${Math.round(380 + qComp * 540)} compartidos`;
    }

    const onG = t >= tSirvio - 0.05;
    const btnG = o.tarjetaFb.el.querySelector('.fb-btn-gusta');
    if (btnG) {
      btnG.setAttribute('transform', `translate(99 312) scale(${(onG ? 1.08 : 1).toFixed(3)})`);
      const bg = btnG.querySelector('.bg');
      const lbl = btnG.querySelector('.lbl');
      if (bg) bg.setAttribute('fill', onG ? FB_AZUL_CLARO : C.papel);
      if (lbl) lbl.setAttribute('fill', onG ? FB_AZUL : C.tinta);
    }

    const onCp = t >= tBomba - 0.05;
    const btnCp = o.tarjetaFb.el.querySelector('.fb-btn-comparte');
    if (btnCp) {
      const scCp = onCp ? 1.10 + 0.04 * Math.sin(dtB * 9) : 1;
      btnCp.setAttribute('transform', `translate(441 312) scale(${scCp.toFixed(3)})`);
      const bg = btnCp.querySelector('.bg');
      const ico = btnCp.querySelector('.ico');
      const lbl = btnCp.querySelector('.lbl');
      const glow = btnCp.querySelector('.glow');
      if (bg) bg.setAttribute('fill', onCp ? FB_AZUL : C.papel);
      if (ico) ico.setAttribute('fill', onCp ? C.blanco : FB_AZUL);
      if (lbl) lbl.setAttribute('fill', onCp ? C.blanco : C.tinta);
      if (glow) glow.style.opacity = onCp ? String((0.5 + 0.4 * Math.sin(dtB * 10)).toFixed(3)) : '0';
    }

    const onCm = t >= tComenta - 0.05;
    const btnCm = o.tarjetaFb.el.querySelector('.fb-btn-comenta');
    if (btnCm) {
      const dtCm = Math.max(0, t - tComenta);
      const scCm = onCm ? 1.09 + 0.04 * Math.sin(dtCm * 9) : 1;
      btnCm.setAttribute('transform', `translate(270 312) scale(${scCm.toFixed(3)})`);
      const bg = btnCm.querySelector('.bg');
      const lbl = btnCm.querySelector('.lbl');
      if (bg) bg.setAttribute('fill', onCm ? FB_AZUL_CLARO : C.papel);
      if (lbl) lbl.setAttribute('fill', onCm ? FB_AZUL : C.tinta);
    }

    const qBoom = tramo(t, tBomba - 0.08, tBomba + 0.30, ease.out);
    o.burbujas.forEach(({ obj, i, sem }) => {
      const act = i >= 8 ? qBoom : qEnt;
      if (act <= 0.02) { obj.poner({ op: 0 }); return; }
      const fase = hash01(sem + 1);
      const p = (t * (0.38 + hash01(sem + 2) * 0.22) + fase) % 1;
      const xBase = i % 2 === 0 ? mezcla(60, 145, hash01(sem + 3)) : mezcla(575, 655, hash01(sem + 3));
      const x = lim(xBase + Math.sin(t * 2.8 + i) * 18, 54, 662);
      const y = mezcla(788, 368, p);
      obj.poner({ x, y, s: 0.8 + 0.25 * Math.sin(p * Math.PI), r: Math.sin(t * 3 + i) * 12, op: act * Math.sin(p * Math.PI) });
    });

    o.anillo.poner(t, tBomba, { x: 485, y: 690, r0: 42, r1: 215, dur: 0.40, col: FB_AZUL });
  },
});
