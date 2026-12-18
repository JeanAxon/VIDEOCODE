// beat_09 — «EL COMPRESOR» (Domo negro en contrapicado 2.5D -> vibración 1.50s -> corte mecánico 3.52s -> aplasta gas + fx.lineasImpacto 4.40s -> latido 5.54s)
import {
  componerBeatPapel2D,
  objeto,
  crearAnillo,
  crearParticulas,
  anticiparSalida,
  llegadaConPeso,
  respirarSutil,
  ease,
  tramo,
  mezcla,
  lim,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA_REFRI,
  titularEditorial,
  aplicarCamaraEditorial,
  dibujarCocinaBase,
} from '../utileria/escenaRefri.js';

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('EL COMPRESOR', {
    palabraAcento: 'COMPRESOR',
    colorAcento: PALETA_REFRI.tibio,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 109,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.caliente,
      colorHalo: PALETA_REFRI.tibio,
      intensidadHalo: 0.78,
      semilla: 109,
    });

    // Domo metálico negro en contrapicado bajo 2.5D con tacos de goma y ventana de corte mecánico (sin refri encima)
    const svgDomo = `
      <svg viewBox="0 0 580 460" width="580" height="460">
        <defs>
          <pattern id="b09_ht_domo" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.4" fill="#0B0E15"/>
          </pattern>
          <radialGradient id="b09_esfera" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stop-color="#4A546C"/>
            <stop offset="50%" stop-color="#232837"/>
            <stop offset="100%" stop-color="#10131C"/>
          </radialGradient>
          <radialGradient id="b09_presion_glow" cx="50%" cy="62%" r="48%">
            <stop offset="0%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0.88"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Suelo oscuro en contrapicado bajo -->
        <ellipse cx="290" cy="406" rx="236" ry="26" fill="#05070B" opacity="0.88"/>
        <line x1="42" y1="396" x2="538" y2="396" stroke="#2D3549" stroke-width="3.5" opacity="0.65"/>

        <!-- Tubos de cobre entrando/saliendo por los costados -->
        <path d="M22 256 H110" fill="none" stroke="${PALETA_REFRI.tinta}" stroke-width="24" stroke-linecap="round"/>
        <path d="M22 256 H110" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="13" stroke-linecap="round"/>
        <path d="M466 232 H554" fill="none" stroke="${PALETA_REFRI.tinta}" stroke-width="24" stroke-linecap="round"/>
        <path d="M466 232 H554" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="13" stroke-linecap="round"/>

        <!-- Tacos antivibración de goma -->
        <rect x="134" y="366" width="54" height="32" rx="7" fill="#181C26" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
        <rect x="392" y="366" width="54" height="32" rx="7" fill="#181C26" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>

        <!-- Cuerpo principal del compresor negro 2.5D -->
        <g class="domo-cuerpo">
          <path d="M108 260 C108 118, 174 74, 290 74 C406 74, 472 118, 472 260
                   C472 342, 424 374, 290 374 C156 374, 108 342, 108 260 Z"
            fill="url(#b09_esfera)" stroke="${PALETA_REFRI.tinta}" stroke-width="6.5"/>
          <path d="M108 260 C108 118, 174 74, 290 74 C406 74, 472 118, 472 260
                   C472 342, 424 374, 290 374 C156 374, 108 342, 108 260 Z"
            fill="url(#b09_ht_domo)" opacity="0.52"/>
          <!-- Cordón de soldadura ecuatorial -->
          <path d="M108 262 Q290 278 472 262" fill="none" stroke="#090B0F" stroke-width="6"/>
          <path d="M114 256 Q290 272 466 256" fill="none" stroke="#535E7A" stroke-width="2.5" opacity="0.55"/>
          <!-- Reflejo metálico curvo superior -->
          <path d="M158 148 Q228 96 322 106" fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="8" stroke-linecap="round" opacity="0.22"/>

          <!-- Cámara de corte mecánica revelada en 3.52s -->
          <g class="ventana-corte" opacity="0">
            <rect x="196" y="132" width="188" height="196" rx="20" fill="#101522" stroke="${PALETA_REFRI.caliente}" stroke-width="4.5"/>
            <ellipse class="resplandor-compresion" cx="290" cy="272" rx="84" ry="52" fill="url(#b09_presion_glow)" opacity="0"/>
            <!-- Nube de gas aplastada -->
            <ellipse class="masa-gas-c" cx="290" cy="288" rx="68" ry="28" fill="${PALETA_REFRI.tibio}" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
            <!-- Émbolo metálico superior aplastando -->
            <g class="embolo-c">
              <rect x="272" y="136" width="36" height="58" fill="#5D6B88" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
              <rect x="218" y="182" width="144" height="44" rx="10" fill="#7887A6" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
              <line x1="226" y1="194" x2="354" y2="194" stroke="${PALETA_REFRI.marfil}" stroke-width="3" opacity="0.5"/>
            </g>
          </g>
        </g>

        <!-- Ondas sonoras de zumbido (1.50s+) -->
        <g class="ondas-zumbido" opacity="0" fill="none" stroke-linecap="round">
          <path d="M84 188 Q54 226 84 264" stroke="${PALETA_REFRI.tecnico}" stroke-width="6.5"/>
          <path d="M58 164 Q18 226 58 288" stroke="${PALETA_REFRI.tibio}" stroke-width="5.5"/>
          <path d="M496 188 Q526 226 496 264" stroke="${PALETA_REFRI.tecnico}" stroke-width="6.5"/>
          <path d="M522 164 Q562 226 522 288" stroke="${PALETA_REFRI.tibio}" stroke-width="5.5"/>
        </g>
      </svg>`;
    const domo = objeto(capas.heroe, svgDomo, 580, 460, { sombra: 16, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.caliente, grosor: 8 });
    const chispasFrente = crearParticulas(capas.frente, 16, 'chispa', {
      colores: [PALETA_REFRI.caliente, PALETA_REFRI.tibio, PALETA_REFRI.tecnico],
    });

    return {
      capas,
      cocina,
      domo,
      cuerpo: domo.el.querySelector('.domo-cuerpo'),
      ondas: domo.el.querySelector('.ondas-zumbido'),
      corte: domo.el.querySelector('.ventana-corte'),
      embolo: domo.el.querySelector('.embolo-c'),
      masaGas: domo.el.querySelector('.masa-gas-c'),
      resplandor: domo.el.querySelector('.resplandor-compresion'),
      anillo,
      chispasFrente,
      fx: null,
    };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const sfx = ANCLAS.beat_09?.sfx || {};
    const tVibra = sfx.telefono_vibra?.[0] ?? 1.5;
    const tCorte = sfx.clank_metal?.[0] ?? 3.52;
    const tAplasta = Math.min(duracion * 0.85, sfx['banco_cc0/boom_profundo_01']?.[0] ?? 4.4);
    const tLatido = sfx.latido_grave?.[0] ?? 5.54;
    const pAplasta = lim(tAplasta / Math.max(0.1, duracion));

    const qVibra = tramo(t, tVibra - 0.1, tVibra + 0.3, ease.out);
    const qCorte = tramo(t, tCorte - 0.08, tCorte + 0.38, llegadaConPeso);
    const qPush = tramo(t, tCorte - 0.2, tAplasta + 0.15, anticiparSalida);
    const qAplasta = tramo(t, tAplasta - 0.14, tAplasta + 0.22, ease.in);
    const qPulsoPost =
      t > tLatido - 0.1 ? Math.max(0, Math.sin((t - tLatido) * 9)) * 0.5 + 0.5 : 0;

    const qSacImpacto =
      tramo(t, tAplasta - 0.02, tAplasta + 0.12, ease.out) *
      (1 - tramo(t, tAplasta + 0.12, tAplasta + 0.5, ease.out));

    const zoom = mezcla(1.15, 1.85, qPush) + respirarSutil(t, 1.9, 0.03);
    const camX = 360;
    const camY = mezcla(586, 540, qPush);
    const rotDeg = mezcla(0.6, -1.2, qPush);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSacImpacto * 12 + qVibra * Math.abs(Math.sin(t * 28)) * 2.4,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: 360,
      haloY: 560,
      haloFrioOp: lim(0.55 * (1 - qAplasta), 0.1, 0.7),
      haloCalorOp: lim(0.25 + qCorte * 0.45 + qAplasta * 0.55, 0, 1.1),
    });

    o.domo.poner({ x: 360, y: 565, s: 1.0, op: 1 });
    if (o.cuerpo) {
      const vibY = qVibra * Math.sin(t * 42) * 3.2;
      o.cuerpo.setAttribute('transform', `translate(0 ${vibY.toFixed(1)})`);
    }
    if (o.ondas) {
      const sOndas = 0.92 + ((t * 2.2) % 1) * 0.18;
      o.ondas.setAttribute('opacity', lim(qVibra * (0.75 + 0.25 * Math.sin(t * 16)), 0, 1).toFixed(2));
      o.ondas.setAttribute('transform', `translate(290 226) scale(${sOndas.toFixed(3)}) translate(-290 -226)`);
    }
    if (o.corte) o.corte.setAttribute('opacity', qCorte.toFixed(2));

    // Émbolo desciende y aplasta el gas al golpe de 4.40s + latido en 5.54s
    const cicloComp = qAplasta * (1 + qPulsoPost * 0.12);
    const dyEmbolo = mezcla(-16, 48, lim(cicloComp, 0, 1.15));
    if (o.embolo) o.embolo.setAttribute('transform', `translate(0 ${dyEmbolo.toFixed(1)})`);
    if (o.masaGas) {
      const sxG = mezcla(1.0, 1.24, lim(qAplasta, 0, 1));
      const syG = mezcla(1.15, 0.52, lim(qAplasta, 0, 1));
      o.masaGas.setAttribute('fill', qAplasta > 0.55 ? PALETA_REFRI.caliente : PALETA_REFRI.tibio);
      o.masaGas.setAttribute(
        'transform',
        `translate(290 302) scale(${sxG.toFixed(3)} ${syG.toFixed(3)}) translate(-290 -288)`
      );
    }
    if (o.resplandor) {
      o.resplandor.setAttribute('opacity', lim(qAplasta * (0.75 + qPulsoPost * 0.25), 0, 1).toFixed(2));
    }

    o.anillo.poner(t, tAplasta, { x: 360, y: 560, r0: 32, r1: 210, dur: 0.5 });
    o.chispasFrente.poner(t, tAplasta, {
      origen: { x: 360, y: 560 },
      vel: [150, 310],
      vida: 2.35,
      g: 100,
      semilla: 909,
    });

    fx.ocultarTodo();
    fx.vigneta(0.14);
    if (tAplasta <= duracion * 0.85) {
      fx.lineasImpacto(progreso, {
        inicio: Math.max(0, pAplasta - 0.01),
        duracion: 0.14,
        color: PALETA_REFRI.caliente,
      });
    }
  },
});
