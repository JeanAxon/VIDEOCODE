// Beat 15 — "LA LLAMADA" · Acto 4 Clímax.
// Secuencia multi-fase articulada:
// Fase A ("Entonces sonó el teléfono"): Teléfono inteligente vibra con 3 arcos de ondas de sonido expandiéndose
//         arriba + botón verde CONTESTAR que se desliza físicamente de izquierda a derecha.
// Fase B ("Era Mark Zuckerberg"): La pantalla se abre revelando a mark_zuckerberg.svg + logo_facebook.svg.
// Fase C ("ponía diecinueve mil millones sobre la mesa para comprarlo"): Maletín ejecutivo SVG se desliza desde
//         la derecha, su tapa superior gira abriéndose hacia arriba y emerge el cheque dorado $19,000M con destello.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearStickerSVG, objeto, ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

export const beat15 = crearBeat(15, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.azulFb });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.oro, n: 8 });

    // 3 arcos de ondas de sonido expandiéndose desde arriba del teléfono (Fase A)
    const ondasTel = objeto(capas.medio, `<svg width="260" height="90" viewBox="0 0 260 90" style="display:block;overflow:visible">
      <path class="ot1" d="M90 72 Q130 46 170 72" fill="none" stroke="${C.azulFb}" stroke-width="6" stroke-linecap="round" opacity="0"/>
      <path class="ot2" d="M64 56 Q130 18 196 56" fill="none" stroke="${C.verde}" stroke-width="6" stroke-linecap="round" opacity="0"/>
      <path class="ot3" d="M36 40 Q130 -8 224 40" fill="none" stroke="${C.oro}" stroke-width="5.5" stroke-linecap="round" opacity="0"/>
    </svg>`, 260, 90, { sombra: 0 });
    const otEls = [1, 2, 3].map((i) => ondasTel.el.querySelector(`.ot${i}`));
    ondasTel.animar = (t, vis) => {
      otEls.forEach((el, i) => {
        if (!el) return;
        const ciclo = ((t * 2.4 - i * 0.28) % 1 + 1) % 1;
        const op = vis * Math.sin(ciclo * Math.PI);
        el.setAttribute('opacity', op.toFixed(2));
      });
    };

    // Teléfono inteligente con slider físico CONTESTAR (Fase A)
    const telLlamada = objeto(capas.heroe, `<div style="width:246px;height:368px;box-sizing:border-box;background:#111827;border:7px solid ${C.tinta};border-radius:36px;padding:22px 16px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font-family:${FUENTE}">
      <div style="font-size:14px;font-weight:800;letter-spacing:.14em;color:#93C5FD">ENTRANTE</div>
      <div style="text-align:center">
        <div style="width:82px;height:82px;border-radius:50%;background:${C.azulFb};border:4px solid ${C.blanco};margin:0 auto 12px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:38px;color:#fff">f</div>
        <div style="font-weight:900;font-size:23px;color:#fff;line-height:1.1">MARK<br/>ZUCKERBERG</div>
      </div>
      <div class="carril-cont" style="position:relative;width:198px;height:50px;border-radius:25px;background:#1E293B;border:3px solid ${C.verde};box-sizing:border-box;overflow:hidden;display:flex;align-items:center;justify-content:center">
        <div class="relleno-cont" style="position:absolute;left:0;top:0;bottom:0;width:44px;background:${C.verde};border-radius:22px;opacity:0.45"></div>
        <span class="txt-cont" style="position:relative;z-index:2;font-weight:900;font-size:16px;letter-spacing:.08em;color:${C.blanco};padding-left:28px">CONTESTAR</span>
        <div class="perilla-cont" style="position:absolute;left:3px;top:3px;width:38px;height:38px;border-radius:50%;background:${C.verde};border:3px solid ${C.tinta};display:flex;align-items:center;justify-content:center;z-index:3">
          <svg width="18" height="18" viewBox="0 0 18 18"><polyline points="5,3 13,9 5,15" fill="none" stroke="${C.tinta}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
      </div>
    </div>`, 246, 368, { sombra: 10 });
    const perilla = telLlamada.el.querySelector('.perilla-cont');
    const relleno = telLlamada.el.querySelector('.relleno-cont');
    const txtCont = telLlamada.el.querySelector('.txt-cont');
    telLlamada.deslizar = (p) => {
      const q = lim(p);
      if (perilla) perilla.style.left = `${(3 + q * 148).toFixed(1)}px`;
      if (relleno) relleno.style.width = `${(44 + q * 154).toFixed(1)}px`;
      if (txtCont) {
        txtCont.textContent = q > 0.85 ? 'CONECTADO' : 'CONTESTAR';
        txtCont.style.paddingLeft = q > 0.85 ? '0px' : '28px';
      }
    };

    // Fase B: Mark Zuckerberg + Logo Facebook
    const fb = crearStickerSVG(capas.medio, { archivo: 'logo_facebook.svg', w: 128, h: 128 });
    const zuck = crearStickerSVG(capas.heroe, { archivo: 'mark_zuckerberg.svg', w: 248, h: 290 });

    // Fase C: Cheque dorado $19,000M que emerge desde dentro del maletín con destello diagonal
    const cheque = objeto(capas.heroe, `<div style="width:368px;height:112px;box-sizing:border-box;background:linear-gradient(135deg,#FDE68A 0%,#F59E0B 52%,#FBBF24 100%);border:6px solid ${C.tinta};border-radius:18px;padding:10px 18px;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:${FUENTE}">
      <div class="brillo-ch" style="position:absolute;top:-20px;left:-90px;width:64px;height:160px;background:rgba(255,255,255,0.65);transform:rotate(22deg)"></div>
      <div style="font-size:14px;font-weight:900;letter-spacing:.14em;color:${C.tinta};opacity:0.78">CHEQUE OFICIAL · ACUERDO</div>
      <div style="font-family:${FUENTE_MONO};font-size:46px;font-weight:900;color:${C.tinta};line-height:1.05;letter-spacing:-.02em">$19,000M</div>
    </div>`, 368, 112, { sombra: 8 });
    const brilloCh = cheque.el.querySelector('.brillo-ch');
    cheque.destellar = (p) => {
      if (brilloCh) brilloCh.style.left = `${(-90 + lim(p) * 520).toFixed(1)}px`;
    };

    // Maletín ejecutivo SVG articulado (cuerpo + tapa superior giratoria)
    const maletin = objeto(capas.frente, `<svg width="290" height="156" viewBox="0 0 290 156" style="display:block;overflow:visible">
      <line x1="-80" y1="148" x2="370" y2="148" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round" opacity="0.35"/>
      <rect x="25" y="48" width="240" height="96" rx="14" fill="#334155" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="35" y="56" width="220" height="80" rx="8" fill="#1E293B"/>
      <g class="tapa-mal" style="transform-origin:145px 52px">
        <path d="M108 44 V26 Q108 16 118 16 H172 Q182 16 182 26 V44" fill="none" stroke="${C.tinta}" stroke-width="8" stroke-linecap="round"/>
        <rect x="20" y="42" width="250" height="36" rx="12" fill="#475569" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="86" y="66" width="24" height="18" rx="4" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3.5"/>
        <rect x="180" y="66" width="24" height="18" rx="4" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3.5"/>
      </g>
    </svg>`, 290, 156, { sombra: 8 });
    const tapaMal = maletin.el.querySelector('.tapa-mal');
    maletin.abrirTapa = (p) => {
      const q = lim(p);
      if (tapaMal) {
        tapaMal.style.transform = `translateY(${(-q * 22).toFixed(1)}px) scaleY(${(1 - q * 0.72).toFixed(3)}) rotate(${(-q * 10).toFixed(1)}deg)`;
      }
    };

    const anilloAzul = crearAnillo(capas.frente, { color: C.azulFb, grosor: 8 });
    const anilloOro = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });
    return {
      particulas, ondasTel, telLlamada, fb, zuck, cheque, maletin, anilloAzul, anilloOro,
    };
  },
  render(o, t, { tBomba, palabra }) {
    animarParticulas(o.particulas, t);
    const tTel = palabra('telefono', 1.32);
    const tMark = palabra('mark', 2.18);
    const tAhora = palabra('ahora', 6.24);
    const tDiecinueve = palabra('diecinueve', 6.8);

    // Fase A: Teléfono vibrando en ráfagas con 3 arcos de sonido + slider CONTESTAR
    const qTelIn = tramo(t, 0.04, 0.3, ease.back);
    const qSlide = tramo(t, tTel - 0.1, tMark - 0.14, ease.inOut);
    const qTelOut = tramo(t, tMark - 0.12, tMark + 0.18, ease.in);
    const rafaga = Math.max(0, Math.sin(t * 7.5)) > 0.15 ? 1 : 0;
    const vibra = Math.sin(t * 62) * 8 * rafaga * (1 - qSlide * 0.85) * (1 - qTelOut);

    o.telLlamada.deslizar(qSlide);
    o.telLlamada.poner({
      x: mezcla(360, 110, qTelOut) + vibra,
      y: 586,
      s: mezcla(0.96, 0.65, qTelOut),
      r: vibra * 0.55 - qTelOut * 14,
      op: qTelIn * (1 - qTelOut),
    });

    o.ondasTel.animar(t, qTelIn * (1 - qTelOut));
    o.ondasTel.poner({
      x: 360 + vibra * 0.4,
      y: 392,
      s: 0.96,
      op: qTelIn * (1 - qTelOut),
    });

    // Fase B: Mark Zuckerberg + logo Facebook entran con firmeza
    const qZ = tramo(t, tMark - 0.04, tMark + 0.34, ease.back);
    const qAcomoda = tramo(t, tAhora - 0.15, tAhora + 0.32, ease.out);
    o.zuck.poner({
      x: mezcla(270, 232, qAcomoda),
      y: mezcla(548, 474, qAcomoda),
      s: mezcla(0.98, 0.82, qAcomoda),
      r: -2.2,
      op: qZ,
    });
    o.fb.poner({
      x: mezcla(505, 514, qAcomoda),
      y: mezcla(495, 456, qAcomoda),
      s: mezcla(0.98, 0.88, qAcomoda),
      r: 7,
      op: qZ,
    });

    // Fase C: Maletín ejecutivo entra desde la derecha, abre su tapa y emerge el cheque dorado $19,000M
    const qMalIn = tramo(t, tAhora - 0.08, tAhora + 0.38, ease.back);
    const qAbrir = tramo(t, tDiecinueve - 0.12, tDiecinueve + 0.36, ease.back);
    const qCheque = tramo(t, tDiecinueve + 0.06, tDiecinueve + 0.56, ease.back);
    const qBrillo = tramo(t, tBomba - 0.45, tBomba + 0.45, ease.inOut);

    o.maletin.abrirTapa(qAbrir);
    o.maletin.poner({
      x: mezcla(840, 360, qMalIn),
      y: 722,
      s: 0.96,
      r: mezcla(6, 0, qMalIn),
      op: qMalIn,
    });

    const dtB = Math.max(0, t - tBomba);
    const popCheque = dtB > 0 ? 1 + Math.exp(-6 * dtB) * Math.sin(dtB * 22) * 0.09 : 1;
    o.cheque.destellar(qBrillo);
    o.cheque.poner({
      x: 360,
      y: mezcla(724, 626, qCheque),
      s: mezcla(0.42, 0.96, qCheque) * popCheque,
      r: -1.6 + (1 - qCheque) * 6,
      op: qCheque,
    });

    o.anilloAzul.poner(t, tMark + 0.02, { x: 270, y: 540, r0: 44, r1: 205, dur: 0.38, col: C.azulFb });
    o.anilloOro.poner(t, tBomba, { x: 360, y: 632, r0: 54, r1: 245, dur: 0.44, col: C.oro });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.07], rot: [-0.25, 0.3], punch: [{ t: tBomba, amp: 0.09 }], sacudidas: [[tBomba, 0.16, 10]] }),
});
