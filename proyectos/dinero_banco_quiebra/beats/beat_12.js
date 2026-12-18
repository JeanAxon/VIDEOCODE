// Beat 12 — «PAUSA: COMPÁRTELO» · Panel estilo Facebook con 3 botones limpios + ráfaga de likes y corazones SVG.
import {
  armarBeat, C, FUENTE, objeto, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/quiebra.js';

// Colores oficiales de Facebook permitidos dentro del SVG social del beat 12
const FB_AZUL = '#1877F2';
const FB_AZUL_CLARO = '#E7F3FF';
const FB_ROJO = '#E41E3F';

/** Burbuja SVG propia de Like (pulgar azul Facebook) o Corazón (rojo Facebook). Cero emojis Unicode. */
function crearBurbujaSocial(padre, { tipo = 'like', tam = 46 } = {}) {
  const esLike = tipo === 'like';
  const col = esLike ? FB_AZUL : FB_ROJO;
  const icono = esLike
    ? `<path d="M18 28 V19 H22 L25 12 C25.5 10.6 27.5 10.8 27.6 12.6 L27 17 H32.2 C33.8 17 34.8 18.4 34.4 20 L33 27 C32.6 28.4 31.4 29 30 29 H21 C19.4 29 18 28.6 18 28 Z M13 19 H16.8 V29 H13 Z"
        fill="${C.blanco}"/>`
    : `<path d="M23 32 C23 32 13 25.4 13 18.4 C13 14.8 15.8 12.5 19 12.5 C21 12.5 22.3 13.6 23 15 C23.7 13.6 25 12.5 27 12.5 C30.2 12.5 33 14.8 33 18.4 C33 25.4 23 32 23 32 Z"
        fill="${C.blanco}"/>`;
  const html = `<svg width="${tam}" height="${tam}" viewBox="0 0 46 46" style="display:block;overflow:visible">
    <circle cx="23" cy="23" r="20" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.6"/>
    <circle cx="23" cy="23" r="15.5" fill="${col}"/>
    ${icono}
  </svg>`;
  return objeto(padre, html, tam, tam, { sombra: 3 });
}

export const beat12 = armarBeat(12, {
  fxImpacto: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: {
      tIni: tBomba - 0.14,
      tFin: duracion - 0.32,
      orig: [364, 608],
      zoom: 1.12,
      vuelta: true,
    },
  }),
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 123, acento: FB_AZUL });

    // Tarjeta principal estilo publicación/panel de Facebook (552×392)
    // Todos los botones tienen icono ARRIBA (y:-36..-4) y texto grande ABAJO (y:+31) -> 19px de separación real, cero solapes!
    const tarjetaFb = objeto(
      capas.heroe,
      `<svg width="552" height="392" viewBox="0 0 552 392" style="display:block;overflow:visible">
        <!-- Marco blanco de tarjeta Facebook -->
        <rect x="6" y="6" width="540" height="380" rx="26" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6"/>
        <!-- Barra superior azul Facebook (#1877F2) -->
        <rect x="6" y="6" width="540" height="76" rx="24" fill="${FB_AZUL}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="6" y="54" width="540" height="28" fill="${FB_AZUL}"/>
        <line x1="6" y1="82" x2="546" y2="82" stroke="${C.tinta}" stroke-width="5"/>
        <!-- Icono "f" limpio estilo Facebook -->
        <circle cx="48" cy="44" r="23" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5"/>
        <path d="M51 64.5 V47 H57.2 L58.2 39.8 H51 V35.6 C51 33.4 51.8 32 54.8 32 H58.4 V25.8 C57.4 25.6 55.2 25.4 52.8 25.4 C46.9 25.4 43.2 28.9 43.2 35.1 V39.8 H37.4 V47 H43.2 V64.5 Z"
          fill="${FB_AZUL}"/>
        <!-- Título grande en cabecera (margen 17px respecto al círculo) -->
        <text x="88" y="54" text-anchor="start" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${C.blanco}">PAUSA RÁPIDA</text>
        <!-- Barras de pausa minimalistas a la derecha -->
        <rect x="488" y="28" width="10" height="32" rx="3.5" fill="${C.blanco}"/>
        <rect x="506" y="28" width="10" height="32" rx="3.5" fill="${C.blanco}"/>

        <!-- Pregunta central muy grande y nítida -->
        <text x="276" y="148" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="36" fill="${C.tinta}">¿TE SIRVE ESTE</text>
        <text x="276" y="194" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="40" fill="${FB_AZUL}">CONTENIDO?</text>

        <!-- Barra de reacciones y contadores estilo Facebook -->
        <circle cx="42" cy="230" r="14" fill="${FB_AZUL}" stroke="${C.blanco}" stroke-width="2.5"/>
        <path d="M38 235 V229 H41 L43 224.5 C43.4 223.6 44.8 223.8 44.8 225 L44.4 228 H48 C49 228 49.6 229 49.3 230 L48.4 234.5 C48.2 235.3 47.4 235.8 46.5 235.8 H40 Z M35 229 H37.4 V235.8 H35 Z" fill="${C.blanco}"/>
        <circle cx="64" cy="230" r="14" fill="${FB_ROJO}" stroke="${C.blanco}" stroke-width="2.5"/>
        <path d="M64 236.5 C64 236.5 57.5 232.3 57.5 228 C57.5 225.8 59.3 224.3 61.3 224.3 C62.6 224.3 63.5 225 64 226 C64.5 225 65.4 224.3 66.7 224.3 C68.7 224.3 70.5 225.8 70.5 228 C70.5 232.3 64 236.5 64 236.5 Z" fill="${C.blanco}"/>
        <text class="fb-likes-cnt" x="88" y="237" text-anchor="start" font-family="${FUENTE}" font-weight="800" font-size="22" fill="${C.gris}">1.2 mil</text>
        <text class="fb-comp-cnt" x="524" y="237" text-anchor="end" font-family="${FUENTE}" font-weight="800" font-size="22" fill="${C.gris}">320 compartidos</text>

        <line x1="22" y1="256" x2="530" y2="256" stroke="${C.azulClaro}" stroke-width="4"/>

        <!-- BARRA DE 3 BOTONES GRANDES ESTILO FACEBOOK (y: 268..372) -->
        <!-- Botón 1: ME GUSTA -->
        <g class="fb-btn-gusta" transform="translate(101 320)">
          <rect class="bg" x="-80" y="-48" width="160" height="96" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
          <g transform="translate(0 -18)">
            <path class="ico" d="M-9 14 V-3 H-1 L4 -15 C5.2 -17.8 9.2 -17.2 9.4 -13.8 L8.4 -5 H18.5 C21.8 -5 23.6 -2.2 22.8 1 L20.2 13 C19.5 15.8 17.2 17 14.4 17 H-4 C-7 17 -9 15.8 -9 14 Z M-21 -3 H-12.5 V17 H-21 Z"
              fill="${FB_AZUL}"/>
          </g>
          <text class="lbl" x="0" y="32" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.tinta}">ME GUSTA</text>
        </g>

        <!-- Botón 2: COMENTAR -->
        <g class="fb-btn-comenta" transform="translate(276 320)">
          <rect class="bg" x="-80" y="-48" width="160" height="96" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
          <g transform="translate(0 -18)">
            <path class="ico" d="M-19 -14 H19 A5 5 0 0 1 24 -9 V7 A5 5 0 0 1 19 12 H4 L-8 21 V12 H-19 A5 5 0 0 1 -24 7 V-9 A5 5 0 0 1 -19 -14 Z"
              fill="${C.azul}"/>
            <circle cx="-10" cy="-1" r="3" fill="${C.blanco}"/>
            <circle cx="0" cy="-1" r="3" fill="${C.blanco}"/>
            <circle cx="10" cy="-1" r="3" fill="${C.blanco}"/>
          </g>
          <text class="lbl" x="0" y="32" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.tinta}">COMENTAR</text>
        </g>

        <!-- Botón 3: COMPARTIR -->
        <g class="fb-btn-comparte" transform="translate(451 320)">
          <rect class="glow" x="-86" y="-54" width="172" height="108" rx="22" fill="none" stroke="${FB_AZUL}" stroke-width="7" opacity="0"/>
          <rect class="bg" x="-80" y="-48" width="160" height="96" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
          <g transform="translate(0 -18)">
            <path class="ico" d="M2 -16 L22 0 L2 16 V7 C-9 7 -16 11 -22 18 C-20 4 -11 -6 2 -7 Z"
              fill="${FB_AZUL}"/>
          </g>
          <text class="lbl" x="0" y="32" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.tinta}">COMPARTIR</text>
        </g>
      </svg>`,
      552,
      392,
      { sombra: 10 }
    );

    // 20 burbujas voladoras de Likes (pulgar #1877F2) y Corazones (#E41E3F):
    // 10 en capas.medio (detrás/costados) y 10 en capas.frente (subiendo por ambos lados y frente)
    const burbujas = Array.from({ length: 20 }, (_, i) => {
      const capa = i % 2 === 0 ? capas.frente : capas.medio;
      const tipo = i % 2 === 0 ? 'like' : 'corazon';
      const tam = 46 + Math.round(hash01(121 + i * 17) * 22);
      const lado = i < 12 ? (i % 2 === 0 ? 'izq' : 'der') : 'frente';
      return {
        obj: crearBurbujaSocial(capa, { tipo, tam }),
        i,
        lado,
        sem: 211 + i * 23,
      };
    });

    const anilloGusta = crearAnillo(capas.frente, { color: FB_AZUL, grosor: 7 });
    const anilloComparte = crearAnillo(capas.frente, { color: FB_AZUL, grosor: 9 });
    const anilloComenta = crearAnillo(capas.frente, { color: FB_AZUL, grosor: 7 });

    return {
      decor,
      tarjetaFb,
      burbujas,
      anilloGusta,
      anilloComparte,
      anilloComenta,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tGusta = palabra('gusta', 0, 2.10);
    const tComenta = palabra('comentarios', 0, 6.12);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.10, 0.62, ease.back);
    const dtB = Math.max(0, t - tBomba);
    const pulsoCard = t >= tBomba ? 1 + 0.055 * Math.sin(dtB * 11) * Math.exp(-dtB * 2.5) : 1;

    // Tarjeta Facebook centrada en zona segura (y: 392..764 con s=0.95 -> 0 solapes!)
    o.tarjetaFb.poner({
      x: 364,
      y: 578 + Math.sin(t * 2.2) * 4,
      s: 0.95 * qEnt * pulsoCard,
      r: mezcla(-3.5, 0, qEnt) + Math.sin(t * 1.9) * 0.8,
      op: qEnt,
    });

    // Contadores dinámicos en vivo
    const qLikesCnt = tramo(t, tGusta, tComenta + 1.8, ease.out);
    const likesEl = o.tarjetaFb.el.querySelector('.fb-likes-cnt');
    if (likesEl) likesEl.textContent = `${(1.2 + qLikesCnt * 3.6).toFixed(1)} mil`;
    const compEl = o.tarjetaFb.el.querySelector('.fb-comp-cnt');
    if (compEl) {
      const qCompCnt = tramo(t, tBomba, tComenta + 1.8, ease.out);
      compEl.textContent = `${Math.round(320 + qCompCnt * 570)} compartidos`;
    }

    // 1) Botón ME GUSTA se ilumina y pulsa exactamente en "si te gusta"
    const qG = tramo(t, tGusta - 0.10, tGusta + 0.24, ease.back);
    const dtG = Math.max(0, t - tGusta);
    const btnG = o.tarjetaFb.el.querySelector('.fb-btn-gusta');
    if (btnG) {
      const onG = t >= tGusta - 0.04;
      const focoG = t >= tGusta - 0.04 && t < tBomba - 0.05;
      const scG = onG
        ? 1 + 0.11 * qG * (focoG ? 1 + 0.18 * Math.sin(dtG * 10) : 0.45)
        : 1;
      btnG.setAttribute('transform', `translate(101 320) scale(${scG.toFixed(3)})`);
      const bg = btnG.querySelector('.bg');
      const lbl = btnG.querySelector('.lbl');
      if (bg) {
        bg.setAttribute('fill', onG ? FB_AZUL_CLARO : C.papel);
        bg.setAttribute('stroke', onG ? FB_AZUL : C.tinta);
        bg.setAttribute('stroke-width', onG ? '5.5' : '4.5');
      }
      if (lbl) lbl.setAttribute('fill', onG ? FB_AZUL : C.tinta);
    }

    // 2) Botón COMPARTIR se ilumina con resplandor y pulso exactamente en "compártelo" (tBomba)
    const qCp = tramo(t, tBomba - 0.10, tBomba + 0.24, ease.back);
    const btnCp = o.tarjetaFb.el.querySelector('.fb-btn-comparte');
    if (btnCp) {
      const onCp = t >= tBomba - 0.04;
      const focoCp = t >= tBomba - 0.04 && t < tComenta - 0.05;
      const scCp = onCp
        ? 1 + 0.13 * qCp * (focoCp ? 1 + 0.22 * Math.sin(dtB * 11) : 0.55)
        : 1;
      btnCp.setAttribute('transform', `translate(451 320) scale(${scCp.toFixed(3)})`);
      const bg = btnCp.querySelector('.bg');
      const ico = btnCp.querySelector('.ico');
      const lbl = btnCp.querySelector('.lbl');
      const glow = btnCp.querySelector('.glow');
      if (bg) {
        bg.setAttribute('fill', onCp ? FB_AZUL : C.papel);
        bg.setAttribute('stroke', C.tinta);
        bg.setAttribute('stroke-width', onCp ? '5.5' : '4.5');
      }
      if (ico) ico.setAttribute('fill', onCp ? C.blanco : FB_AZUL);
      if (lbl) lbl.setAttribute('fill', onCp ? C.blanco : C.tinta);
      if (glow) {
        const opGlow = onCp ? (0.45 + 0.45 * Math.sin(dtB * 10)) * (focoCp ? 1 : 0.55) : 0;
        glow.style.opacity = String(lim(opGlow).toFixed(3));
      }
    }

    // 3) Botón COMENTAR se ilumina y pulsa exactamente en "en los comentarios"
    const qCm = tramo(t, tComenta - 0.10, tComenta + 0.24, ease.back);
    const dtCm = Math.max(0, t - tComenta);
    const btnCm = o.tarjetaFb.el.querySelector('.fb-btn-comenta');
    if (btnCm) {
      const onCm = t >= tComenta - 0.04;
      const scCm = onCm ? 1 + 0.12 * qCm * (1 + 0.20 * Math.sin(dtCm * 10)) : 1;
      btnCm.setAttribute('transform', `translate(276 320) scale(${scCm.toFixed(3)})`);
      const bg = btnCm.querySelector('.bg');
      const ico = btnCm.querySelector('.ico');
      const lbl = btnCm.querySelector('.lbl');
      if (bg) {
        bg.setAttribute('fill', onCm ? FB_AZUL_CLARO : C.papel);
        bg.setAttribute('stroke', onCm ? FB_AZUL : C.tinta);
        bg.setAttribute('stroke-width', onCm ? '5.5' : '4.5');
      }
      if (ico) ico.setAttribute('fill', onCm ? FB_AZUL : C.azul);
      if (lbl) lbl.setAttribute('fill', onCm ? FB_AZUL : C.tinta);
    }

    // 20 Likes y corazones voladores (8 desde el inicio, 14 desde "gusta", EXPLOSIÓN de los 20 en "compártelo"!)
    const qGustaFlujo = tramo(t, tGusta - 0.10, tGusta + 0.35, ease.out);
    const qBoom = tramo(t, tBomba - 0.08, tBomba + 0.32, ease.out);
    const velBase = mezcla(0.34, 0.54, qBoom);

    o.burbujas.forEach(({ obj, i, lado, sem }) => {
      // Nivel de activación por oleadas
      let act = 1;
      if (i >= 8 && i < 14) act = qGustaFlujo;
      else if (i >= 14) act = qBoom;
      if (act <= 0.01) {
        obj.poner({ op: 0 });
        return;
      }

      const fase = hash01(sem + 1);
      const vel = velBase + hash01(sem + 2) * 0.24;
      // En la explosión de tBomba, las oleadas extra arrancan juntas desde abajo
      const tCiclo = i >= 12 ? Math.max(0, t - tBomba) * vel + fase * 0.45 : t * vel + fase;
      const p = tCiclo % 1;

      let xBase;
      if (lado === 'izq') {
        xBase = mezcla(58, 146, hash01(sem + 3));
      } else if (lado === 'der') {
        xBase = mezcla(572, 660, hash01(sem + 3));
      } else {
        // Oleada frontal que brota desde la barra de botones y rodea la tarjeta
        xBase = i % 2 === 0
          ? mezcla(86, 210, hash01(sem + 3))
          : mezcla(510, 646, hash01(sem + 3));
      }

      const ondaX = Math.sin(t * (2.6 + hash01(sem + 4) * 2.2) + i) * 22;
      const x = lim(xBase + ondaX, 54, 662);
      // Suben siempre dentro de la zona segura (y: 792 -> 362)
      const y = mezcla(792, 362, p);
      const op = act * Math.sin(p * Math.PI) * (i >= 12 ? 0.98 : 0.90);
      const sc = (0.78 + 0.32 * Math.sin(p * Math.PI)) * mezcla(0.95, 1.14, qBoom);
      const rot = Math.sin(t * 3.4 + i) * 14;

      obj.poner({ x, y, s: sc, r: rot, op });
    });

    // Anillos de impacto exactamente sobre cada uno de los 3 botones en su palabra clave
    o.anilloGusta.poner(t, tGusta, { x: 198, y: 696, r0: 36, r1: 155, dur: 0.36, col: FB_AZUL });
    o.anilloComparte.poner(t, tBomba, { x: 530, y: 696, r0: 45, r1: 215, dur: 0.42, col: FB_AZUL });
    o.anilloComenta.poner(t, tComenta, { x: 364, y: 696, r0: 38, r1: 165, dur: 0.36, col: FB_AZUL });
  },
});
