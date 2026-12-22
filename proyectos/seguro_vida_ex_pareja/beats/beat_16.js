// beat_16 — «PASO 2: COMPROBANTE» · Sello físico de goma cae con rebote estampando "ACTUALIZADO"
// sobre la hoja y activa el escudo dorado de BENEFICIARIO SUSTITUTO.
import { ease, tramo, mezcla, componerBeatPapel2D, montarVelosProtectores } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETAS, svgEl, asegurarLienzoSvg, ponerTransform, textoSeguro,
  construirFondoCine, montarCamaraBeat, montarNotificacionFintech, transicionActo,
} from '../utileria/escenaComicPro.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: PALETAS.papel.fondo1,
  velos: false,
  titular: { texto: 'PASO 2: COMPROBANTE', palabraAcento: 'PASO 2', color: '#111827', colorAcento: '#15803D', fuente: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif", peso: 800, trazo: 0, fuenteAcento: "'Fraunces', Georgia, serif", estiloAcento: "italic", pesoAcento: 700, escalaAcento: 1.08, relleno: "#111827" },
  bomba: { texto: 'EXIGE TU ACUSE', fondo: '#1B8A5A', color: '#FFFFFF' },
  transicion: transicionActo(16),
  construir({ capas, ui, ctx }) {
    montarVelosProtectores(ui.velos, { color: '#071A16', opacidadSup: 0.06, opacidadInf: 0.68, altoSup: 225, yInf: 840 });
    const fx = crearFXPantalla(null, { ctx });
    const fondo = construirFondoCine(capas, 'papel', 16);
    const svgH = asegurarLienzoSvg(capas.heroe, 'svg-heroe');
    const cam = montarCamaraBeat(svgH);

    const gHoja = svgEl('g', { transform: 'translate(360, 590) scale(0.92)' }, cam.g);
    svgEl('rect', { x: -225, y: -200, width: 450, height: 390, rx: 20, fill: '#FFFDF7', stroke: '#080B10', 'stroke-width': 7 }, gHoja);
    svgEl('rect', { x: -225, y: -200, width: 450, height: 64, rx: 16, fill: '#14532D' }, gHoja);
    textoSeguro(gHoja, 'BENEFICIARIOS ACTUALIZADOS', { x: 0, y: -158, fs: 22, anchoMax: 410, color: '#FFFFFF' });

    svgEl('rect', { x: -190, y: -102, width: 380, height: 86, rx: 14, fill: '#DCFCE7', stroke: '#22C55E', 'stroke-width': 5 }, gHoja);
    textoSeguro(gHoja, '1. BENEFICIARIO PRINCIPAL', { x: 0, y: -66, fs: 19, anchoMax: 340, color: '#14532D' });
    textoSeguro(gHoja, 'TU FAMILIA ACTUAL (100%)', { x: 0, y: -32, fs: 22, anchoMax: 340, color: '#052E16' });

    const gSust = svgEl('g', {}, gHoja);
    svgEl('rect', { x: -190, y: 12, width: 380, height: 86, rx: 14, fill: '#FEF9C3', stroke: '#EAB308', 'stroke-width': 5 }, gSust);
    textoSeguro(gSust, '2. BENEFICIARIO SUSTITUTO', { x: 0, y: 48, fs: 19, anchoMax: 340, color: '#713F12' });
    textoSeguro(gSust, 'RESPALDO SI EL 1RO FALTA', { x: 0, y: 82, fs: 20, anchoMax: 340, color: '#854D0E' });

    // Tinta verde "SELLADO" que queda sobre el papel tras el golpe del cuño
    const gTinta = svgEl('g', { opacity: '0' }, gHoja);
    svgEl('rect', { x: -115, y: -34, width: 230, height: 68, rx: 12, fill: 'none', stroke: '#15803D', 'stroke-width': 8 }, gTinta);
    textoSeguro(gTinta, 'ACTUALIZADO', { x: 0, y: 10, fs: 28, anchoMax: 206, color: '#15803D' });

    // Sello físico de madera/goma bajando desde arriba
    const gCuno = svgEl('g', {}, cam.g);
    svgEl('rect', { x: -24, y: -115, width: 48, height: 78, rx: 16, fill: '#92400E', stroke: '#080B10', 'stroke-width': 5 }, gCuno);
    svgEl('rect', { x: -82, y: -42, width: 164, height: 34, rx: 8, fill: '#15803D', stroke: '#080B10', 'stroke-width': 5 }, gCuno);

    const notif = montarNotificacionFintech(capas.frente, {
      app: 'CONFIRMACIÓN DIGITAL',
      tiempo: 'ahora',
      mensaje: 'Beneficiario + Sustituto guardados',
      monto: '100% OK',
      colorAcento: '#22C55E',
    });
    return { fondo, fx, cam, gSust, gTinta, gCuno, notif };
  },
  render(o, t, { tBomba }) {
    o.fondo.actualizar(t);
    const tGolpe = 1.65;
    const pBaja = ease.in(tramo(t, 0.85, tGolpe));
    const pSube = ease.out(tramo(t, tGolpe + 0.15, tGolpe + 0.85));
    const pSust = ease.back(tramo(t, tBomba - 0.5, tBomba));

    const yCuno = t < tGolpe ? mezcla(220, 680, pBaja) : mezcla(680, 210, pSube);
    ponerTransform(o.gCuno, { x: 425, y: yCuno, s: 1.0, op: t < tGolpe + 0.8 ? 1 : 0 });
    o.gTinta.setAttribute('opacity', t >= tGolpe ? '0.94' : '0');
    o.gTinta.setAttribute('transform', 'translate(68, 144) rotate(-8)');

    ponerTransform(o.gSust, { x: 0, y: 0, s: 0.96 + pSust * 0.05, op: 0.35 + pSust * 0.65 });
    o.cam.aplicar({ x: 360, y: 565, zoom: mezcla(0.96, 1.04, pSust), t, tImpacto: tBomba });

    o.notif.actualizar(t, tBomba);
    o.fx.flash(tramo(t, tGolpe - 0.04, tGolpe + 0.14), { color: '#22C55E', opacidadMax: 0.28 });
  },
});
