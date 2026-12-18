// Avatar estilizado identificador del autor en primer plano (@libreria/papel2d/avatarAutor.js).
// Sombrero de copa, monóculo minimalista, bigote estilizado, chaleco esmeralda, corbatín dorado,
// dos brazos articulados con puntero de profesor, parpadeo determinista, lip-sync y drop-shadow 2.5D.
import { C as C_DEF, objeto } from './papel2d.js';
import { lim, mezcla } from './fx2d.js';

/**
 * Crea el avatar estilizado del autor en `padre`.
 * Por defecto usa `primerPlano: true` (montado sobre la explicación, más cerca de cámara, sin piernas).
 */
export function crearAvatarAutorEstilizado(padre, paleta = null, { primerPlano = true } = {}) {
  const C = {
    tinta: '#1A1A1A',
    papel: '#FDF6E8',
    blanco: '#FFFFFF',
    azul: '#1D4E89',
    verde: '#2E8B57',
    oro: '#E8A92C',
    oroRealce: '#F6C95A',
    ...(C_DEF || {}),
    ...(paleta || {}),
  };
  const T = C.tinta;

  const html = `<svg width="210" height="320" viewBox="0 0 210 320" style="display:block;overflow:visible">
    <ellipse class="av-sombra" cx="105" cy="306" rx="50" ry="11" fill="rgba(20,24,38,0.22)" opacity="${primerPlano ? '0' : '1'}"/>
    <g class="av-cuerpo-raiz" transform="translate(105 298)">
      <g class="av-pierna-izq" transform="translate(-14 -58)" opacity="${primerPlano ? '0' : '1'}">
        <path d="M0 0 L-4 46" stroke="${T}" stroke-width="15" stroke-linecap="round"/>
        <path d="M0 0 L-4 46" stroke="#10294A" stroke-width="7" stroke-linecap="round"/>
        <path d="M-12 46 Q-2 40 12 46 L14 54 Q0 56 -12 54 Z" fill="${T}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="-8" y="42" width="12" height="5" rx="2" fill="${C.papel}"/>
      </g>
      <g class="av-pierna-der" transform="translate(14 -58)" opacity="${primerPlano ? '0' : '1'}">
        <path d="M0 0 L4 46" stroke="${T}" stroke-width="15" stroke-linecap="round"/>
        <path d="M0 0 L4 46" stroke="#153A66" stroke-width="7" stroke-linecap="round"/>
        <path d="M-8 46 Q4 40 18 46 L20 54 Q4 56 -8 54 Z" fill="${T}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="-3" y="42" width="12" height="5" rx="2" fill="${C.papel}"/>
      </g>
      <g class="av-brazo-izq" transform="translate(-38 -134)">
        <path d="M0 0 Q-20 18 -14 42" fill="none" stroke="${T}" stroke-width="17" stroke-linecap="round"/>
        <path d="M0 0 Q-20 18 -14 42" fill="none" stroke="#153A66" stroke-width="9" stroke-linecap="round"/>
        <circle cx="-14" cy="45" r="8.5" fill="${C.papel}" stroke="${T}" stroke-width="4"/>
      </g>
      <g class="av-torso" transform="translate(0 -146)">
        <path d="M-38 86 L-48 112 L-16 102 Z" fill="#10294A" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M38 86 L48 112 L16 102 Z" fill="#10294A" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M-42 94 L-44 26 Q-44 -4 0 -4 Q44 -4 44 26 L42 94 Q0 102 -42 94 Z"
              fill="#153A66" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M-22 14 L22 14 L25 90 Q0 96 -25 90 Z" fill="${C.verde}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M-16 0 L0 32 L16 0 Z" fill="${C.papel}" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M-24 2 L-38 24 L-20 44 L-12 24 Z" fill="${C.azul}" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M24 2 L38 24 L20 44 L12 24 Z" fill="${C.azul}" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="0" cy="48" r="3.6" fill="${C.oroRealce}" stroke="${T}" stroke-width="2"/>
        <circle cx="0" cy="66" r="3.6" fill="${C.oroRealce}" stroke="${T}" stroke-width="2"/>
        <g class="av-corbatin" transform="translate(0 12)">
          <path d="M-22 -9 L-3 -2 L-3 5 L-22 10 Z" fill="${C.oro}" stroke="${T}" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M22 -9 L3 -2 L3 5 L22 10 Z" fill="${C.oro}" stroke="${T}" stroke-width="3.8" stroke-linejoin="round"/>
          <circle cx="0" cy="1" r="6.5" fill="${C.oroRealce}" stroke="${T}" stroke-width="3.8"/>
        </g>
      </g>
      <g class="av-cabeza" transform="translate(0 -196)">
        <circle cx="-39" cy="4" r="9" fill="#FBE8D0" stroke="${T}" stroke-width="4.5"/>
        <circle cx="39" cy="4" r="9" fill="#FBE8D0" stroke="${T}" stroke-width="4.5"/>
        <ellipse cx="0" cy="0" rx="39" ry="41" fill="#FDEEDB" stroke="${T}" stroke-width="6"/>
        <ellipse cx="-21" cy="12" rx="7" ry="4" fill="rgba(224,104,88,0.28)"/>
        <ellipse cx="21" cy="12" rx="7" ry="4" fill="rgba(224,104,88,0.28)"/>
        <g class="av-ojos">
          <ellipse cx="-14" cy="-5" rx="8.5" ry="9.5" fill="${C.blanco}" stroke="${T}" stroke-width="3.5"/>
          <ellipse cx="14" cy="-5" rx="8.5" ry="9.5" fill="${C.blanco}" stroke="${T}" stroke-width="3.5"/>
          <g class="av-pupilas">
            <circle cx="-13" cy="-5" r="4.5" fill="${T}"/>
            <circle cx="-11.5" cy="-7" r="1.6" fill="${C.blanco}"/>
            <circle cx="15" cy="-5" r="4.5" fill="${T}"/>
            <circle cx="16.5" cy="-7" r="1.6" fill="${C.blanco}"/>
          </g>
        </g>
        <g class="av-parpados" opacity="0">
          <path d="M-22 -5 Q-14 -1 -6 -5" fill="none" stroke="${T}" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M6 -5 Q14 -1 22 -5" fill="none" stroke="${T}" stroke-width="4.5" stroke-linecap="round"/>
        </g>
        <g class="av-monoculo">
          <circle cx="15" cy="-5" r="13" fill="rgba(191,227,242,0.22)" stroke="${C.oro}" stroke-width="3.2"/>
          <path d="M27 -2 Q35 16 29 36" fill="none" stroke="${C.oro}" stroke-width="2.2" stroke-dasharray="3 2"/>
        </g>
        <path class="av-ceja-izq" d="M-23 -19 Q-14 -24 -6 -19" fill="none" stroke="${T}" stroke-width="4.2" stroke-linecap="round"/>
        <path class="av-ceja-der" d="M6 -19 Q14 -24 23 -19" fill="none" stroke="${T}" stroke-width="4.2" stroke-linecap="round"/>
        <path class="av-boca" d="M-12 18 Q0 25 12 18" fill="none" stroke="${T}" stroke-width="4.5" stroke-linecap="round"/>
        <path class="av-bigote" d="M0 11 C-8 6 -19 7 -24 14 C-16 16 -7 14 0 13 C7 14 16 16 24 14 C19 7 8 6 0 11 Z"
              fill="${T}" stroke="${T}" stroke-width="1.5" stroke-linejoin="round"/>
        <g class="av-sombrero" transform="translate(0 -34)">
          <path d="M-50 -2 Q0 8 50 -2 Q48 -11 0 -9 Q-48 -11 -50 -2 Z" fill="${T}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M-28 -6 L-33 -58 Q0 -66 33 -58 L28 -6 Z" fill="#182032" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M-19 -52 L-16 -18" stroke="rgba(255,255,255,0.22)" stroke-width="5" stroke-linecap="round"/>
          <path d="M-29 -18 Q0 -14 29 -18 L28 -7 Q0 -3 -28 -7 Z" fill="${C.oro}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>
          <rect x="-8" y="-18" width="16" height="12" rx="3" fill="${C.oroRealce}" stroke="${T}" stroke-width="2.5"/>
        </g>
      </g>
      <g class="av-brazo-der" transform="translate(38 -134)">
        <path d="M0 0 Q18 -6 34 -18" fill="none" stroke="${T}" stroke-width="17" stroke-linecap="round"/>
        <path d="M0 0 Q18 -6 34 -18" fill="none" stroke="#153A66" stroke-width="9" stroke-linecap="round"/>
        <circle cx="36" cy="-19" r="8.5" fill="${C.papel}" stroke="${T}" stroke-width="4"/>
        <g class="av-puntero" transform="translate(36 -19)">
          <line x1="-10" y1="6" x2="78" y2="-44" stroke="${T}" stroke-width="6.5" stroke-linecap="round"/>
          <line x1="-10" y1="6" x2="78" y2="-44" stroke="${C.oro}" stroke-width="2.5" stroke-linecap="round"/>
          <g class="av-punta" transform="translate(78 -44)">
            <circle cx="0" cy="0" r="8.5" fill="${C.oroRealce}" stroke="${T}" stroke-width="3.2"/>
            <path class="av-destello" d="M0 -15 L3 -4 L14 0 L3 4 L0 15 L-3 4 L-14 0 L-3 -4 Z" fill="${C.oroRealce}" opacity="0.85"/>
          </g>
        </g>
      </g>
    </g>
  </svg>`;

  const obj = objeto(padre, html, 210, 320, { sombra: 0 });
  if (primerPlano) obj.el.style.filter = 'drop-shadow(0 14px 20px rgba(12, 24, 48, 0.36))';

  const q = (sel) => obj.el.querySelector(sel);
  const elSombra = q('.av-sombra'), elRaiz = q('.av-cuerpo-raiz'), elTorso = q('.av-torso');
  const elCabeza = q('.av-cabeza'), elSombrero = q('.av-sombrero'), elOjos = q('.av-ojos');
  const elParpados = q('.av-parpados'), elPupilas = q('.av-pupilas'), elCejaI = q('.av-ceja-izq');
  const elCejaD = q('.av-ceja-der'), elBoca = q('.av-boca'), elBigote = q('.av-bigote');
  const elBrazoI = q('.av-brazo-izq'), elBrazoD = q('.av-brazo-der'), elDestello = q('.av-destello');
  const elPiernaI = q('.av-pierna-izq'), elPiernaD = q('.av-pierna-der'), elCorbatin = q('.av-corbatin');

  obj.actualizar = ({
    x = 92, y = 976, s = 1.12, t = 0, dir = 1, caminando = 0,
    focoX = 380, focoY = 520, senalar = 0.5, modo = 'explica',
    hablando = 0.7, pulsoBomba = 0, inerciaViaje = 0, op = 1,
  } = {}) => {
    const flip = dir >= 0 ? 1 : -1;
    const fasePaso = t * 9.5;
    const paso = Math.sin(fasePaso) * caminando;
    const rebotePaso = Math.abs(Math.sin(fasePaso)) * (primerPlano ? 7 : 11) * caminando;
    const respira = Math.sin(t * 2.6) * 3.0 * (1 - caminando * 0.5);

    obj.poner({ x, y: y - rebotePaso + respira, s, op });
    if (elRaiz) {
      const inclina = paso * 4.0 + pulsoBomba * 3.5 * flip + inerciaViaje * 7.5;
      elRaiz.setAttribute('transform', `translate(105 298) scale(${flip} 1) rotate(${inclina.toFixed(1)})`);
    }
    if (elSombra) {
      elSombra.setAttribute('rx', (50 - rebotePaso * 0.7).toFixed(1));
      elSombra.setAttribute('cy', (306 + rebotePaso).toFixed(1));
    }
    if (elPiernaI) elPiernaI.setAttribute('transform', `translate(-14 -58) rotate(${(paso * 26).toFixed(1)})`);
    if (elPiernaD) elPiernaD.setAttribute('transform', `translate(14 -58) rotate(${(-paso * 26).toFixed(1)})`);
    if (elTorso) elTorso.setAttribute('transform', `translate(0 -146) rotate(${(Math.sin(t * 2.2) * 1.8 + pulsoBomba * 3).toFixed(1)})`);
    if (elCorbatin) elCorbatin.setAttribute('transform', `translate(0 12) rotate(${(Math.sin(t * 5.2) * 4 + pulsoBomba * 10).toFixed(1)})`);

    const dxFoco = (focoX - x) * flip;
    const dyFoco = focoY - (y - 140 * s);
    const angFoco = Math.atan2(dyFoco, Math.max(40, Math.abs(dxFoco))) * (180 / Math.PI);
    const giroCabeza = lim((angFoco + 20) / 40) * 14 - 7 + Math.sin(t * 2.1) * 2.5;
    if (elCabeza) elCabeza.setAttribute('transform', `translate(0 -196) rotate(${giroCabeza.toFixed(1)})`);
    if (elSombrero) {
      const levanta = modo === 'saludo' ? 12 + Math.sin(t * 5) * 3 : pulsoBomba * 9 + rebotePaso * 0.4;
      const rotS = (modo === 'saludo' ? -14 : 0) + Math.sin(t * 3.1) * 2.5 - paso * 5;
      elSombrero.setAttribute('transform', `translate(0 ${(-34 - levanta).toFixed(1)}) rotate(${rotS.toFixed(1)})`);
    }
    if (elPupilas) {
      elPupilas.setAttribute('transform', `translate(${Math.max(-3.2, Math.min(3.2, dxFoco / 90)).toFixed(2)} ${Math.max(-2.8, Math.min(2.8, dyFoco / 110)).toFixed(2)})`);
    }
    const cicloParp = t % 3.4;
    const parpadea = cicloParp > 3.24 && cicloParp < 3.38;
    if (elOjos) elOjos.setAttribute('opacity', parpadea ? '0' : '1');
    if (elParpados) elParpados.setAttribute('opacity', parpadea ? '1' : '0');

    if (elCejaI && elCejaD) {
      if (modo === 'alerta') { elCejaI.setAttribute('d', 'M-23 -22 L-6 -15'); elCejaD.setAttribute('d', 'M6 -15 L23 -22'); }
      else if (modo === 'duda') { elCejaI.setAttribute('d', 'M-23 -18 Q-14 -20 -6 -17'); elCejaD.setAttribute('d', 'M6 -22 Q15 -30 24 -22'); }
      else if (modo === 'feliz' || modo === 'saludo') { elCejaI.setAttribute('d', 'M-23 -21 Q-14 -28 -6 -21'); elCejaD.setAttribute('d', 'M6 -21 Q14 -28 23 -21'); }
      else { elCejaI.setAttribute('d', 'M-23 -19 Q-14 -24 -6 -19'); elCejaD.setAttribute('d', 'M6 -19 Q14 -24 23 -19'); }
    }
    const ondaHabla = hablando > 0.1 ? Math.max(0, Math.sin(t * 17.5) * 0.6 + Math.sin(t * 27.3) * 0.4) * hablando : 0;
    if (elBoca) {
      if (modo === 'alerta') {
        const rO = (5 + ondaHabla * 3.5).toFixed(1);
        elBoca.setAttribute('d', `M-${rO} 20 Q0 ${(26 + ondaHabla * 5).toFixed(1)} ${rO} 20 Q0 14 -${rO} 20`);
        elBoca.setAttribute('fill', '#7A1C1C');
      } else if (modo === 'feliz' || modo === 'saludo') {
        elBoca.setAttribute('d', `M-14 16 Q0 ${(28 + ondaHabla * 5).toFixed(1)} 14 16`);
        elBoca.setAttribute('fill', ondaHabla > 0.35 ? '#7A1C1C' : 'none');
      } else if (modo === 'duda') {
        elBoca.setAttribute('d', 'M-10 21 Q0 17 11 20'); elBoca.setAttribute('fill', 'none');
      } else {
        elBoca.setAttribute('d', `M-11 17 Q0 ${(20 + ondaHabla * 7).toFixed(1)} 11 17`);
        elBoca.setAttribute('fill', ondaHabla > 0.42 ? '#7A1C1C' : 'none');
      }
    }
    if (elBigote) elBigote.setAttribute('transform', `translate(0 ${(-ondaHabla * 1.4).toFixed(2)})`);
    if (elBrazoI) {
      const rotI = modo === 'saludo' ? 125 + Math.sin(t * 9) * 18 : modo === 'feliz' ? 28 + Math.sin(t * 4) * 10 : -paso * 18 + Math.sin(t * 3.5) * 7;
      elBrazoI.setAttribute('transform', `translate(-38 -134) rotate(${rotI.toFixed(1)})`);
    }
    if (elBrazoD) {
      const angBase = Math.max(-42, Math.min(28, angFoco * 0.55));
      elBrazoD.setAttribute('transform', `translate(38 -134) rotate(${(mezcla(14, angBase - 8, senalar) + Math.sin(t * 4.2) * 3.5 - pulsoBomba * 12).toFixed(1)})`);
    }
    if (elDestello) {
      const scD = 0.7 + 0.35 * Math.sin(t * 7) + pulsoBomba * 0.65;
      elDestello.setAttribute('transform', `rotate(${(t * 90).toFixed(1)}) scale(${scD.toFixed(2)})`);
      elDestello.setAttribute('opacity', (0.45 + 0.55 * lim(senalar + pulsoBomba)).toFixed(2));
    }
  };

  return obj;
}
