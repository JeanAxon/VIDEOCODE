// Capa 2D compartida: POV de gusanos refractivos, cronómetro 5 s, punto de mira y titulares cinematográficos
// con fuente Sora 800, trazo grueso redondeado (paint-order: stroke) y acentos en dorado/coral (sin cajas pesadas).
import { crearCapa2D } from '@libreria/capas2d.js';
import { lim, mez } from '@libreria/piezas3d/index.js';

let instancia = null;
let letraCargada = false;

export async function cargarLetra() {
  if (letraCargada) return;
  const f800 = new FontFace('SoraVideo', 'url(/libreria/fuentes/sora-800.woff2)', { weight: '800' });
  const f700 = new FontFace('SoraVideo', 'url(/libreria/fuentes/sora-700.woff2)', { weight: '700' });
  const [c800, c700] = await Promise.all([f800.load(), f700.load()]);
  document.fonts.add(c800);
  document.fonts.add(c700);
  letraCargada = true;
}

function escaparXml(txt) {
  return String(txt || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Convierte segmentos *destacado* en <tspan fill="colorAcento">...</tspan>
function construirTspans(linea, colorBase, colorAcento) {
  const partes = linea.split(/(\*[^*]+\*)/g).filter(Boolean);
  return partes.map((p) => {
    if (p.startsWith('*') && p.endsWith('*')) {
      return `<tspan fill="${colorAcento}">${escaparXml(p.slice(1, -1))}</tspan>`;
    }
    return `<tspan fill="${colorBase}">${escaparXml(p)}</tspan>`;
  }).join('');
}

export function obtenerCapaPOV(contenedor) {
  if (instancia) return instancia;

  const capa = crearCapa2D({ contenedor, ancho: 720, alto: 1280, zIndex: 4500, id: 'capa-pov-rotulos' });
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 720 1280');
  svg.setAttribute('width', '720');
  svg.setAttribute('height', '1280');
  Object.assign(svg.style, { position: 'absolute', inset: '0', pointerEvents: 'none' });
  capa.raiz.appendChild(svg);

  const defs = document.createElementNS(ns, 'defs');
  defs.innerHTML = `
    <filter id="pov-blur-suave" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="2.0" />
    </filter>
    <filter id="pov-blur-halo" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="4.8" />
    </filter>
    <filter id="pov-blur-relampago" x="0" y="0" width="720" height="1280" filterUnits="userSpaceOnUse">
      <feGaussianBlur stdDeviation="9" />
    </filter>
    <filter id="sombra-titular" x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#0b0807" flood-opacity="0.52" />
    </filter>
    <radialGradient id="pov-vignette" cx="50%" cy="50%" r="56%">
      <stop offset="62%" stop-color="rgba(14,34,62,0)" />
      <stop offset="88%" stop-color="rgba(18,48,84,0.25)" />
      <stop offset="100%" stop-color="rgba(10,22,40,0.62)" />
    </radialGradient>
    <radialGradient id="grad-halo-relampago" cx="62%" cy="50%" r="55%">
      <stop offset="0%" stop-color="rgba(96,222,255,0.44)" />
      <stop offset="48%" stop-color="rgba(56,178,245,0.18)" />
      <stop offset="100%" stop-color="rgba(28,96,170,0)" />
    </radialGradient>
  `;
  svg.appendChild(defs);

  // Grupo POV de gusanos refractivos (cielo azul o pared blanca)
  const grupoGusanos = document.createElementNS(ns, 'g');
  grupoGusanos.innerHTML = `
    <g id="pov-g1" transform="translate(345, 585)">
      <path d="M -115 -75 C -45 -135, 35 -25, 90 -65 C 145 -100, 175 -10, 115 55 C 65 110, -15 90, -45 150"
            fill="none" stroke="rgba(255,255,255,0.66)" stroke-width="30" stroke-linecap="round" filter="url(#pov-blur-halo)"/>
      <path d="M -115 -75 C -45 -135, 35 -25, 90 -65 C 145 -100, 175 -10, 115 55 C 65 110, -15 90, -45 150"
            fill="none" stroke="rgba(26,48,82,0.46)" stroke-width="17" stroke-linecap="round" filter="url(#pov-blur-suave)"/>
      <path d="M -115 -75 C -45 -135, 35 -25, 90 -65 C 145 -100, 175 -10, 115 55 C 65 110, -15 90, -45 150"
            fill="none" stroke="rgba(235,248,255,0.88)" stroke-width="5.2" stroke-linecap="round" stroke-dasharray="16 11"/>
      <circle cx="-72" cy="-92" r="14" fill="rgba(255,255,255,0.58)" stroke="rgba(26,48,82,0.50)" stroke-width="3.5" filter="url(#pov-blur-suave)"/>
      <circle cx="18" cy="-56" r="16" fill="rgba(255,255,255,0.55)" stroke="rgba(26,48,82,0.46)" stroke-width="3.5" filter="url(#pov-blur-suave)"/>
      <circle cx="122" cy="-18" r="13" fill="rgba(255,255,255,0.58)" stroke="rgba(26,48,82,0.50)" stroke-width="3.5" filter="url(#pov-blur-suave)"/>
      <circle cx="38" cy="92" r="15" fill="rgba(255,255,255,0.54)" stroke="rgba(26,48,82,0.46)" stroke-width="3.5" filter="url(#pov-blur-suave)"/>
    </g>
    <g id="pov-g2" transform="translate(525, 405) rotate(-14)">
      <path d="M -62 -22 C -18 -62, 42 18, 82 -14 C 110 -34, 98 32, 48 60"
            fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="20" stroke-linecap="round" filter="url(#pov-blur-halo)"/>
      <path d="M -62 -22 C -18 -62, 42 18, 82 -14 C 110 -34, 98 32, 48 60"
            fill="none" stroke="rgba(28,50,86,0.38)" stroke-width="10" stroke-linecap="round" filter="url(#pov-blur-suave)"/>
      <circle cx="12" cy="-20" r="9.5" fill="rgba(255,255,255,0.55)" stroke="rgba(28,50,86,0.44)" stroke-width="2.5" filter="url(#pov-blur-suave)"/>
    </g>
    <g id="pov-burbujas" transform="translate(175, 765)">
      <circle cx="0" cy="0" r="17" fill="rgba(255,255,255,0.45)" stroke="rgba(26,48,82,0.46)" stroke-width="3.4" filter="url(#pov-blur-suave)"/>
      <circle cx="34" cy="28" r="11" fill="rgba(255,255,255,0.48)" stroke="rgba(26,48,82,0.42)" stroke-width="2.8" filter="url(#pov-blur-suave)"/>
      <circle cx="-22" cy="42" r="13" fill="rgba(255,255,255,0.44)" stroke="rgba(26,48,82,0.40)" stroke-width="2.8" filter="url(#pov-blur-suave)"/>
    </g>
  `;
  grupoGusanos.style.display = 'none';
  svg.appendChild(grupoGusanos);

  // Punto de mira suave para la prueba de 5 segundos (Beat 04)
  const grupoMira = document.createElementNS(ns, 'g');
  grupoMira.innerHTML = `
    <circle cx="0" cy="0" r="46" fill="none" stroke="#1d1210" stroke-width="7" stroke-dasharray="12 10" opacity="0.55"/>
    <circle cx="0" cy="0" r="46" fill="none" stroke="#ffd23f" stroke-width="4" stroke-dasharray="12 10"/>
    <circle cx="0" cy="0" r="9" fill="#ffd23f" stroke="#1d1210" stroke-width="3"/>
    <line x1="-62" y1="0" x2="-36" y2="0" stroke="#1d1210" stroke-width="6" stroke-linecap="round"/>
    <line x1="-62" y1="0" x2="-36" y2="0" stroke="#ffd23f" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="36" y1="0" x2="62" y2="0" stroke="#1d1210" stroke-width="6" stroke-linecap="round"/>
    <line x1="36" y1="0" x2="62" y2="0" stroke="#ffd23f" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="0" y1="-62" x2="0" y2="-36" stroke="#1d1210" stroke-width="6" stroke-linecap="round"/>
    <line x1="0" y1="-62" x2="0" y2="-36" stroke="#ffd23f" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="0" y1="36" x2="0" y2="62" stroke="#1d1210" stroke-width="6" stroke-linecap="round"/>
    <line x1="0" y1="36" x2="0" y2="62" stroke="#ffd23f" stroke-width="3.2" stroke-linecap="round"/>
  `;
  grupoMira.style.display = 'none';
  svg.appendChild(grupoMira);

  // Cronómetro cinematográfico «5s» en esquina derecha segura (mismo estilo Sora + trazo oscuro + dorado)
  const grupoCrono = document.createElementNS(ns, 'g');
  grupoCrono.setAttribute('transform', 'translate(596, 330)');
  grupoCrono.setAttribute('filter', 'url(#sombra-titular)');
  grupoCrono.innerHTML = `
    <circle cx="0" cy="0" r="56" fill="rgba(29, 18, 16, 0.22)" stroke="#1d1210" stroke-width="12"/>
    <circle cx="0" cy="0" r="56" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="6"/>
    <circle id="crono-arco" cx="0" cy="0" r="56" fill="none" stroke="#ffd23f" stroke-width="8"
            stroke-linecap="round" stroke-dasharray="352" stroke-dashoffset="0" transform="rotate(-90)"/>
    <text id="crono-txt" x="0" y="3" text-anchor="middle" dominant-baseline="central"
          fill="#ffd23f" stroke="#1d1210" stroke-width="8.5" stroke-linejoin="round" paint-order="stroke"
          style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:44px">5s</text>
  `;
  grupoCrono.style.display = 'none';
  svg.appendChild(grupoCrono);

  // Viñeta óptica suave
  const vineta = document.createElementNS(ns, 'rect');
  vineta.setAttribute('x', '0');
  vineta.setAttribute('y', '0');
  vineta.setAttribute('width', '720');
  vineta.setAttribute('height', '1280');
  vineta.setAttribute('fill', 'url(#pov-vignette)');
  vineta.setAttribute('opacity', '0');
  svg.appendChild(vineta);

  // Capa POV de puntitos blancos brillantes rápidos en zigzag (Beat 05: fenómeno campo azul)
  const grupoPuntitos = document.createElementNS(ns, 'g');
  grupoPuntitos.style.display = 'none';
  const puntitos = [];
  for (let i = 0; i < 24; i += 1) {
    const g = document.createElementNS(ns, 'g');
    const bx = 95 + ((i * 197 + 43) % 530);
    const by = 290 + ((i * 131 + 71) % 620);
    const r = 3.6 + (i % 4) * 1.1;
    g.innerHTML = `
      <circle cx="0" cy="0" r="${(r * 2.4).toFixed(1)}" fill="rgba(180,238,255,0.42)" filter="url(#pov-blur-suave)"/>
      <circle cx="0" cy="0" r="${r.toFixed(1)}" fill="#ffffff"/>
      <path d="M ${(-r * 3.4).toFixed(1)} 0 Q ${(-r * 1.7).toFixed(1)} ${(-r * 1.4).toFixed(1)} 0 0"
            fill="none" stroke="rgba(255,255,255,0.58)" stroke-width="${(r * 0.65).toFixed(1)}" stroke-linecap="round"/>
    `;
    grupoPuntitos.appendChild(g);
    puntitos.push({ el: g, bx, by, fase: i * 1.37, vel: 4.8 + (i % 5) * 1.15, amp: 24 + (i % 4) * 10 });
  }
  svg.appendChild(grupoPuntitos);

  // Comparador visual limpio (Beat 05): hilo gris lento vs puntitos blancos rápidos
  const grupoComparador = document.createElementNS(ns, 'g');
  grupoComparador.setAttribute('filter', 'url(#sombra-titular)');
  grupoComparador.innerHTML = `
    <line x1="360" y1="265" x2="360" y2="950" stroke="#1d1210" stroke-width="8" stroke-linecap="round" opacity="0.55"/>
    <line x1="360" y1="265" x2="360" y2="950" stroke="#ffffff" stroke-width="3.5" stroke-dasharray="12 10" stroke-linecap="round"/>
    <text x="180" y="910" text-anchor="middle" fill="#d8e8f8" stroke="#1d1210" stroke-width="7" stroke-linejoin="round" paint-order="stroke"
          style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:26px">HILOS GRISES</text>
    <text x="180" y="942" text-anchor="middle" fill="#ffd23f" stroke="#1d1210" stroke-width="6" stroke-linejoin="round" paint-order="stroke"
          style="font-family:SoraVideo,sans-serif;font-weight:700;font-size:20px">LENTOS (GEL)</text>
    <text x="540" y="910" text-anchor="middle" fill="#ffffff" stroke="#1d1210" stroke-width="7" stroke-linejoin="round" paint-order="stroke"
          style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:26px">PUNTITOS</text>
    <text x="540" y="942" text-anchor="middle" fill="#8cecff" stroke="#1d1210" stroke-width="6" stroke-linejoin="round" paint-order="stroke"
          style="font-family:SoraVideo,sans-serif;font-weight:700;font-size:20px">RÁPIDOS (SANGRE)</text>
  `;
  grupoComparador.style.display = 'none';
  svg.appendChild(grupoComparador);

  // Indicador limpio «1 de cada 7» (Beat 07): 7 ojos en fila, 6 neutros y 1 en coral-alerta
  const grupoUnoDeSiete = document.createElementNS(ns, 'g');
  grupoUnoDeSiete.setAttribute('transform', 'translate(360, 885)');
  grupoUnoDeSiete.setAttribute('filter', 'url(#sombra-titular)');
  let ojosHtml = '';
  for (let i = 0; i < 7; i += 1) {
    const ox = (i - 3) * 82;
    const alerta = i === 6;
    const trazo = alerta ? '#ff5a5f' : '#e6f2ff';
    const iris = alerta ? '#ff5a5f' : '#7ec8f2';
    ojosHtml += `
      <g id="ojo-ind-${i}" transform="translate(${ox}, 0)">
        <path d="M -30 0 Q 0 -22 30 0 Q 0 22 -30 0 Z" fill="rgba(20,26,38,0.68)" stroke="#1d1210" stroke-width="8" stroke-linejoin="round"/>
        <path d="M -30 0 Q 0 -22 30 0 Q 0 22 -30 0 Z" fill="none" stroke="${trazo}" stroke-width="3.6" stroke-linejoin="round"/>
        <circle cx="0" cy="0" r="10.5" fill="${iris}" stroke="#1d1210" stroke-width="2.5"/>
        <circle cx="0" cy="0" r="4.5" fill="#12161f"/>
      </g>
    `;
  }
  grupoUnoDeSiete.innerHTML = `
    ${ojosHtml}
    <text x="0" y="54" text-anchor="middle" fill="#ff5a5f" stroke="#1d1210" stroke-width="8.5" stroke-linejoin="round" paint-order="stroke"
          style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:38px">1 DE CADA 7</text>
  `;
  grupoUnoDeSiete.style.display = 'none';
  svg.appendChild(grupoUnoDeSiete);

  // Calendario limpio «DÍA 1 → DÍA 2 → DÍA 3» en esquina derecha segura (Beat 08)
  const grupoCalendario = document.createElementNS(ns, 'g');
  grupoCalendario.setAttribute('transform', 'translate(580, 340)');
  grupoCalendario.setAttribute('filter', 'url(#sombra-titular)');
  grupoCalendario.innerHTML = `
    <rect x="-66" y="-66" width="132" height="132" rx="22" fill="rgba(22,30,44,0.86)" stroke="#1d1210" stroke-width="10"/>
    <rect x="-66" y="-66" width="132" height="132" rx="22" fill="none" stroke="#ffd23f" stroke-width="4"/>
    <rect x="-62" y="-62" width="124" height="36" rx="16" fill="#ff5a5f"/>
    <text x="0" y="-42" text-anchor="middle" dominant-baseline="central" fill="#ffffff"
          style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:20px;letter-spacing:2px">DÍA</text>
    <text id="cal-num" x="0" y="22" text-anchor="middle" dominant-baseline="central"
          fill="#ffd23f" stroke="#1d1210" stroke-width="8" stroke-linejoin="round" paint-order="stroke"
          style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:60px">1</text>
  `;
  grupoCalendario.style.display = 'none';
  svg.appendChild(grupoCalendario);

  // Lluvia repentina de muchas manchas oscuras nuevas (Beat 10 · Señal 1 POV)
  const grupoLluvia = document.createElementNS(ns, 'g');
  grupoLluvia.style.display = 'none';
  const manchasLluvia = [];
  for (let i = 0; i < 38; i += 1) {
    const g = document.createElementNS(ns, 'g');
    const bx = 55 + ((i * 173 + 67) % 610);
    const by = 335 + ((i * 139 + 41) % 650);
    const esHilo = i % 3 === 0;
    const esc = 0.72 + (i % 5) * 0.20;
    if (esHilo) {
      g.innerHTML = `
        <path d="M -28 -10 C -8 -24, 12 18, 30 -8" fill="none" stroke="rgba(22,30,44,0.62)" stroke-width="7.5" stroke-linecap="round" filter="url(#pov-blur-suave)"/>
        <path d="M -28 -10 C -8 -24, 12 18, 30 -8" fill="none" stroke="rgba(12,18,28,0.78)" stroke-width="3.2" stroke-linecap="round"/>
      `;
    } else {
      const r = 6.5 + (i % 4) * 3.8;
      g.innerHTML = `
        <circle cx="0" cy="0" r="${(r * 1.45).toFixed(1)}" fill="rgba(255,255,255,0.22)" filter="url(#pov-blur-suave)"/>
        <circle cx="0" cy="0" r="${r.toFixed(1)}" fill="rgba(20,28,42,0.72)" stroke="rgba(8,14,22,0.58)" stroke-width="2" filter="url(#pov-blur-suave)"/>
      `;
    }
    grupoLluvia.appendChild(g);
    manchasLluvia.push({ el: g, bx, by, esc, rot0: (i * 47) % 360, velY: 38 + (i % 6) * 14, fase: i * 0.73, retardo: (i % 12) * 0.045 });
  }
  svg.appendChild(grupoLluvia);

  // Relámpago de luz lateral en arco periférico (Beat 10 · Señal 2 POV, WCAG-safe: sin flash global, despejado bajo insignia)
  const grupoRelampago = document.createElementNS(ns, 'g');
  grupoRelampago.style.display = 'none';
  grupoRelampago.innerHTML = `
    <ellipse cx="640" cy="655" rx="190" ry="340" fill="url(#grad-halo-relampago)"/>
    <path d="M 522 458 Q 612 656 518 854" fill="none" stroke="rgba(120,224,255,0.34)" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="14 14" filter="url(#pov-blur-relampago)"/>
    <path d="M 568 370 Q 690 655 562 945" fill="none" stroke="rgba(72,208,255,0.72)" stroke-width="42" stroke-linecap="round" filter="url(#pov-blur-relampago)"/>
    <path d="M 578 386 Q 678 655 572 930" fill="none" stroke="rgba(198,244,255,0.92)" stroke-width="16" stroke-linecap="round" filter="url(#pov-blur-relampago)"/>
    <path d="M 586 408 Q 668 655 582 908" fill="none" stroke="#ffffff" stroke-width="6.2" stroke-linecap="round"/>
    <path d="M 616 532 L 584 554 L 594 568 L 560 584 M 626 656 L 582 676 L 592 692 L 548 708 M 614 782 L 582 800 L 590 812 L 562 828"
          fill="none" stroke="rgba(88,216,255,0.62)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" filter="url(#pov-blur-relampago)"/>
    <path d="M 616 532 L 584 554 L 594 568 L 560 584 M 626 656 L 582 676 L 592 692 L 548 708 M 614 782 L 582 800 L 590 812 L 562 828"
          fill="none" stroke="#e9fbff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  `;
  svg.appendChild(grupoRelampago);

  // Sombra tipo cortina gris lateral con borde suave (Beat 11 · Señal 3 POV)
  const cortinaDefs = document.createElementNS(ns, 'linearGradient');
  cortinaDefs.setAttribute('id', 'grad-cortina-gris');
  cortinaDefs.setAttribute('x1', '0%');
  cortinaDefs.setAttribute('x2', '100%');
  cortinaDefs.setAttribute('y1', '0%');
  cortinaDefs.setAttribute('y2', '0%');
  cortinaDefs.innerHTML = `
    <stop offset="0%" stop-color="rgba(12,18,27,0.0)" />
    <stop offset="28%" stop-color="rgba(12,18,27,0.72)" />
    <stop offset="65%" stop-color="rgba(10,14,22,0.95)" />
    <stop offset="100%" stop-color="rgba(8,12,18,0.99)" />
  `;
  defs.appendChild(cortinaDefs);

  const grupoCortina = document.createElementNS(ns, 'g');
  grupoCortina.style.display = 'none';
  grupoCortina.innerHTML = `
    <rect id="cortina-rect" x="720" y="0" width="520" height="1280" fill="url(#grad-cortina-gris)"/>
  `;
  svg.appendChild(grupoCortina);

  // Tarjetas de las 3 señales (Beat 09 en lista cascada; Beats 10-11 como insignia compacta)
  const grupoTarjetas = document.createElementNS(ns, 'g');
  grupoTarjetas.setAttribute('filter', 'url(#sombra-titular)');
  grupoTarjetas.style.display = 'none';
  const datosSenales = [
    { num: 1, titulo: 'LLUVIA DE MANCHAS', color: '#ff9f43', icono: '<circle cx="-8" cy="-8" r="5" fill="#ff9f43"/><circle cx="8" cy="-2" r="6" fill="#ff9f43"/><circle cx="-4" cy="10" r="4.5" fill="#ff9f43"/><circle cx="10" cy="11" r="3.5" fill="#ff9f43"/>' },
    { num: 2, titulo: 'RELÁMPAGOS LATERALES', color: '#68d8ff', icono: '<path d="M -2 -16 Q 14 0 -2 16" fill="none" stroke="#68d8ff" stroke-width="5" stroke-linecap="round"/><path d="M -11 -10 Q -2 0 -11 10" fill="none" stroke="#dff7ff" stroke-width="3.5" stroke-linecap="round"/>' },
    { num: 3, titulo: 'CORTINA GRIS', color: '#ff5a5f', icono: '<rect x="-15" y="-14" width="30" height="28" rx="6" fill="none" stroke="#ff5a5f" stroke-width="3"/><rect x="0" y="-14" width="15" height="28" rx="4" fill="#ff5a5f"/>' },
  ];
  const cardsLista = [];
  for (let i = 0; i < datosSenales.length; i += 1) {
    const s = datosSenales[i];
    const g = document.createElementNS(ns, 'g');
    const yC = 435 + i * 158;
    g.setAttribute('transform', `translate(360, ${yC})`);
    g.innerHTML = `
      <rect x="-306" y="-56" width="612" height="112" rx="22" fill="rgba(16,24,38,0.92)" stroke="#121822" stroke-width="10"/>
      <rect x="-306" y="-56" width="612" height="112" rx="22" fill="none" stroke="${s.color}" stroke-width="4.5"/>
      <circle cx="-244" cy="0" r="32" fill="${s.color}"/>
      <text x="-244" y="2" text-anchor="middle" dominant-baseline="central" fill="#101826"
            style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:38px">${s.num}</text>
      <text x="-192" y="2" text-anchor="start" dominant-baseline="central" fill="#ffffff"
            style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:28px">${escaparXml(s.titulo)}</text>
      <g transform="translate(256, 0)">${s.icono}</g>
    `;
    grupoTarjetas.appendChild(g);
    cardsLista.push({ el: g, yC });
  }
  svg.appendChild(grupoTarjetas);

  const grupoInsignia = document.createElementNS(ns, 'g');
  grupoInsignia.setAttribute('filter', 'url(#sombra-titular)');
  grupoInsignia.setAttribute('transform', 'translate(360, 266)');
  grupoInsignia.style.display = 'none';
  grupoInsignia.innerHTML = `
    <rect id="ins-borde" x="-290" y="-34" width="580" height="68" rx="34" fill="rgba(14,22,36,0.92)" stroke="#ff9f43" stroke-width="4.5"/>
    <circle id="ins-circ" cx="-244" cy="0" r="24" fill="#ff9f43"/>
    <text id="ins-num" x="-244" y="1" text-anchor="middle" dominant-baseline="central" fill="#101826"
          style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:30px">1</text>
    <text id="ins-txt" x="-202" y="1" text-anchor="start" dominant-baseline="central" fill="#ffffff"
          style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:28px">LLUVIA DE MANCHAS</text>
  `;
  svg.appendChild(grupoInsignia);

  // Barra compacta de alerta para Beat 12 («un cambio brusco nunca espera»)
  const grupoAlertaCambio = document.createElementNS(ns, 'g');
  grupoAlertaCambio.setAttribute('transform', 'translate(360, 885)');
  grupoAlertaCambio.setAttribute('filter', 'url(#sombra-titular)');
  grupoAlertaCambio.style.display = 'none';
  grupoAlertaCambio.innerHTML = `
    <rect x="-306" y="-58" width="612" height="116" rx="22" fill="rgba(16,24,38,0.92)" stroke="#ff9f43" stroke-width="4.5"/>
    <g transform="translate(-204, 0)">
      <circle cx="-12" cy="-22" r="6" fill="#ff9f43"/><circle cx="8" cy="-20" r="7" fill="#ff9f43"/><circle cx="-2" cy="-10" r="5" fill="#ff9f43"/>
      <text x="0" y="24" text-anchor="middle" dominant-baseline="central" fill="#ffffff" style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:28px">LLUVIA</text>
    </g>
    <line x1="-102" y1="-34" x2="-102" y2="34" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
    <g transform="translate(0, 0)">
      <path d="M -6 -34 Q 10 -18 -6 -2" fill="none" stroke="#68d8ff" stroke-width="5" stroke-linecap="round"/>
      <text x="0" y="24" text-anchor="middle" dominant-baseline="central" fill="#ffffff" style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:28px">DESTELLO</text>
    </g>
    <line x1="102" y1="-34" x2="102" y2="34" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
    <g transform="translate(204, 0)">
      <rect x="-13" y="-32" width="26" height="26" rx="5" fill="none" stroke="#ff5a5f" stroke-width="3"/>
      <rect x="0" y="-32" width="13" height="26" rx="3" fill="#ff5a5f"/>
      <text x="0" y="24" text-anchor="middle" dominant-baseline="central" fill="#ffffff" style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:28px">CORTINA</text>
    </g>
  `;
  svg.appendChild(grupoAlertaCambio);

  // Grupo SVG de etiquetas didácticas cortas con líneas guía + flechas direccionales (B06..B10)
  const grupoGuiasOjo = document.createElementNS(ns, 'g');
  grupoGuiasOjo.setAttribute('filter', 'url(#sombra-titular)');
  grupoGuiasOjo.style.display = 'none';
  svg.appendChild(grupoGuiasOjo);

  // Velo óptico muy sutil para transiciones de cámara atravesando la pupila (cero corte duro)
  const veloOptico = document.createElementNS(ns, 'rect');
  veloOptico.setAttribute('x', '0');
  veloOptico.setAttribute('y', '0');
  veloOptico.setAttribute('width', '720');
  veloOptico.setAttribute('height', '1280');
  veloOptico.setAttribute('fill', '#e8f5ff');
  veloOptico.setAttribute('opacity', '0');
  svg.appendChild(veloOptico);

  // Grupo SVG de titulares cinematográficos (sin botones/cápsulas UI)
  const grupoTitular = document.createElementNS(ns, 'g');
  grupoTitular.setAttribute('filter', 'url(#sombra-titular)');
  svg.appendChild(grupoTitular);

  const g1 = svg.getElementById('pov-g1');
  const g2 = svg.getElementById('pov-g2');
  const burb = svg.getElementById('pov-burbujas');
  const cronoArco = svg.getElementById('crono-arco');
  const cronoTxt = svg.getElementById('crono-txt');
  const calNum = svg.getElementById('cal-num');
  const cortinaRect = svg.getElementById('cortina-rect');
  const insBorde = svg.getElementById('ins-borde');
  const insCirc = svg.getElementById('ins-circ');
  const insNum = svg.getElementById('ins-num');
  const insTxt = svg.getElementById('ins-txt');

  let ultimoClaveRotulo = '';

  function mostrarRotulo({ tag = '', titulo = '', tono = 'azul', visible = true } = {}) {
    grupoTitular.style.display = visible ? 'block' : 'none';
    if (!visible) return;

    const clave = `${tag}||${titulo}||${tono}`;
    if (clave === ultimoClaveRotulo) return;
    ultimoClaveRotulo = clave;

    const colorAcento = tono === 'alerta' ? '#ff5a5f' : tono === 'verde' ? '#5ef2b3' : '#ffd23f';
    const colorTag = tono === 'alerta' ? '#ff9ea2' : tono === 'verde' ? '#a6ffda' : '#b8e6ff';

    const lineas = String(titulo || '').split('|').map((l) => l.trim()).filter(Boolean);
    const dosLineas = lineas.length >= 2;
    const tam = dosLineas ? 50 : 56;
    const yTag = dosLineas ? 94 : 104;
    const yIni = dosLineas ? 148 : 162;
    const inter = 58;

    const tagHtml = tag
      ? `<text x="360" y="${yTag}" text-anchor="middle" dominant-baseline="central"
               fill="${colorTag}" stroke="#1d1210" stroke-width="6.5" stroke-linejoin="round" paint-order="stroke"
               letter-spacing="3.2"
               style="font-family:SoraVideo,sans-serif;font-weight:700;font-size:22px">${escaparXml(tag.toUpperCase())}</text>`
      : '';

    const lineasHtml = lineas.map((lin, i) => `
      <text x="360" y="${yIni + i * inter}" text-anchor="middle" dominant-baseline="central"
            stroke="#1d1210" stroke-width="${(tam * 0.21).toFixed(1)}" stroke-linejoin="round" paint-order="stroke"
            style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:${tam}px">${construirTspans(lin, '#ffffff', colorAcento)}</text>
    `).join('');

    grupoTitular.innerHTML = `${tagHtml}${lineasHtml}`;
  }

  function actualizarPOV({
    visible = false,
    t = 0,
    despX = 0,
    despY = 0,
    rot = 0,
    opacidad = 1,
    mira = null,
    crono = null,
    opVineta = 0,
    puntitosAzules = null,
    comparador = null,
    unoDeSiete = null,
    calendario = null,
    lluviaManchas = null,
    relampagoLateral = null,
    cortinaGris = null,
    tarjetasSenales = null,
    alertaCambio = null,
    guiasOjo = null,
    velo = 0,
  } = {}) {
    grupoGusanos.style.display = visible ? 'block' : 'none';
    if (visible) {
      grupoGusanos.setAttribute('opacity', lim(opacidad).toFixed(2));
      const bx1 = 345 + despX + Math.sin(t * 2.5) * 7;
      const by1 = 585 + despY + Math.cos(t * 2.1) * 5;
      g1.setAttribute('transform', `translate(${bx1.toFixed(1)}, ${by1.toFixed(1)}) rotate(${rot.toFixed(1)})`);
      g2.setAttribute('transform', `translate(${(525 + despX * 0.72).toFixed(1)}, ${(405 + despY * 0.72).toFixed(1)}) rotate(${(-14 + rot * 0.6).toFixed(1)})`);
      burb.setAttribute('transform', `translate(${(175 + despX * 0.78).toFixed(1)}, ${(765 + despY * 0.65).toFixed(1)})`);
    }

    if (mira && mira.visible) {
      grupoMira.style.display = 'block';
      grupoMira.setAttribute('transform', `translate(${mira.x.toFixed(1)}, ${mira.y.toFixed(1)}) scale(${(mira.escala || 1).toFixed(2)})`);
      grupoMira.setAttribute('opacity', lim(mira.opacidad ?? 1).toFixed(2));
    } else {
      grupoMira.style.display = 'none';
    }

    if (crono && crono.visible) {
      grupoCrono.style.display = 'block';
      const p = lim(crono.progreso);
      const restante = Math.max(1, Math.ceil(mez(5, 0.01, p)));
      cronoTxt.textContent = `${restante}s`;
      cronoArco.setAttribute('stroke-dashoffset', (p * 352).toFixed(1));
    } else {
      grupoCrono.style.display = 'none';
    }

    if (puntitosAzules && puntitosAzules.visible) {
      grupoPuntitos.style.display = 'block';
      grupoPuntitos.setAttribute('opacity', lim(puntitosAzules.opacidad ?? 1).toFixed(2));
      const soloDer = Boolean(puntitosAzules.soloDerecha);
      const tp = puntitosAzules.t ?? t;
      for (let i = 0; i < puntitos.length; i += 1) {
        const pt = puntitos[i];
        const ang = tp * pt.vel + pt.fase;
        const zx = Math.sin(ang) * pt.amp + Math.cos(ang * 2.1) * (pt.amp * 0.45);
        const zy = Math.cos(ang * 1.35) * pt.amp + Math.sin(ang * 2.6) * (pt.amp * 0.35);
        const px = soloDer ? (395 + ((pt.bx * 0.55) % 270)) + zx * 0.6 : pt.bx + zx;
        const py = pt.by + zy;
        const rotDeg = (Math.atan2(Math.cos(ang * 1.35), Math.cos(ang)) * 180) / Math.PI;
        const destello = 0.45 + 0.55 * Math.abs(Math.sin(tp * 7.5 + pt.fase));
        pt.el.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${rotDeg.toFixed(0)})`);
        pt.el.setAttribute('opacity', destello.toFixed(2));
      }
    } else {
      grupoPuntitos.style.display = 'none';
    }

    if (comparador && comparador.visible) {
      grupoComparador.style.display = 'block';
      grupoComparador.setAttribute('opacity', lim(comparador.opacidad ?? 1).toFixed(2));
    } else {
      grupoComparador.style.display = 'none';
    }

    if (unoDeSiete && unoDeSiete.visible) {
      grupoUnoDeSiete.style.display = 'block';
      const p7 = lim(unoDeSiete.progreso ?? 1);
      grupoUnoDeSiete.setAttribute('opacity', lim(unoDeSiete.opacidad ?? p7).toFixed(2));
      const esc7 = mez(0.86, 1.0, p7);
      grupoUnoDeSiete.setAttribute('transform', `translate(360, 885) scale(${esc7.toFixed(3)})`);
    } else {
      grupoUnoDeSiete.style.display = 'none';
    }

    if (calendario && calendario.visible) {
      grupoCalendario.style.display = 'block';
      grupoCalendario.setAttribute('opacity', lim(calendario.opacidad ?? 1).toFixed(2));
      const dia = Math.max(1, Math.min(3, Math.round(calendario.dia ?? 1)));
      calNum.textContent = String(dia);
      const escC = 0.92 + 0.08 * lim(calendario.pulso ?? 1);
      grupoCalendario.setAttribute('transform', `translate(580, 340) scale(${escC.toFixed(3)})`);
    } else {
      grupoCalendario.style.display = 'none';
    }

    if (lluviaManchas && lluviaManchas.visible) {
      grupoLluvia.style.display = 'block';
      const pLlu = lim(lluviaManchas.progreso ?? 1);
      const tL = lluviaManchas.t ?? t;
      grupoLluvia.setAttribute('opacity', lim(lluviaManchas.opacidad ?? 1).toFixed(2));
      for (let i = 0; i < manchasLluvia.length; i += 1) {
        const m = manchasLluvia[i];
        const ap = lim((pLlu - m.retardo * 0.65) / 0.35);
        m.el.setAttribute('opacity', ap.toFixed(2));
        const px = m.bx + Math.sin(tL * 1.9 + m.fase) * 26;
        const py = m.by + ((tL * m.velY + m.fase * 55) % 240) - 110;
        const rot = m.rot0 + tL * 18 * (i % 2 === 0 ? 1 : -1);
        m.el.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${(m.esc * (0.4 + 0.6 * ap)).toFixed(2)})`);
      }
    } else {
      grupoLluvia.style.display = 'none';
    }

    if (relampagoLateral && relampagoLateral.visible && (relampagoLateral.intensidad ?? 0) > 0.01) {
      grupoRelampago.style.display = 'block';
      const kR = lim(relampagoLateral.intensidad);
      grupoRelampago.setAttribute('opacity', kR.toFixed(2));
      const offX = mez(10, -6, kR);
      grupoRelampago.setAttribute('transform', `translate(${offX.toFixed(1)}, 0)`);
    } else {
      grupoRelampago.style.display = 'none';
    }

    if (cortinaGris && cortinaGris.visible) {
      grupoCortina.style.display = 'block';
      const kC = lim(cortinaGris.progreso ?? 0);
      const xBorde = mez(720, 265, kC);
      cortinaRect.setAttribute('x', xBorde.toFixed(1));
      grupoCortina.setAttribute('opacity', lim(cortinaGris.opacidad ?? 1).toFixed(2));
    } else {
      grupoCortina.style.display = 'none';
    }

    if (tarjetasSenales && tarjetasSenales.visible) {
      if (tarjetasSenales.modo === 'lista') {
        grupoTarjetas.style.display = 'block';
        grupoInsignia.style.display = 'none';
        const pList = lim(tarjetasSenales.progreso ?? 1);
        const opL = lim(tarjetasSenales.opacidad ?? 1);
        grupoTarjetas.setAttribute('opacity', opL.toFixed(2));
        for (let i = 0; i < cardsLista.length; i += 1) {
          const c = cardsLista[i];
          const pCard = lim((pList - i * 0.24) / 0.34);
          const sCard = pCard * pCard * (3 - 2 * pCard);
          const dx = mez(-64, 0, sCard);
          c.el.setAttribute('opacity', sCard.toFixed(2));
          c.el.setAttribute('transform', `translate(${(360 + dx).toFixed(1)}, ${c.yC})`);
        }
      } else {
        grupoTarjetas.style.display = 'none';
        grupoInsignia.style.display = 'block';
        const idx = Math.max(0, Math.min(2, (tarjetasSenales.numero || 1) - 1));
        const info = datosSenales[idx];
        insBorde.setAttribute('stroke', info.color);
        insCirc.setAttribute('fill', info.color);
        insNum.textContent = String(info.num);
        insTxt.textContent = info.titulo;
        grupoInsignia.setAttribute('opacity', lim(tarjetasSenales.opacidad ?? 1).toFixed(2));
      }
    } else {
      grupoTarjetas.style.display = 'none';
      grupoInsignia.style.display = 'none';
    }

    if (alertaCambio && alertaCambio.visible) {
      grupoAlertaCambio.style.display = 'block';
      const pA = lim(alertaCambio.opacidad ?? 1);
      grupoAlertaCambio.setAttribute('opacity', pA.toFixed(2));
    } else {
      grupoAlertaCambio.style.display = 'none';
    }

    if (guiasOjo && ((guiasOjo.etiquetas && guiasOjo.etiquetas.length) || (guiasOjo.flechas && guiasOjo.flechas.length))) {
      grupoGuiasOjo.style.display = 'block';
      grupoGuiasOjo.setAttribute('opacity', lim(guiasOjo.opacidad ?? 1).toFixed(2));
      const parts = [];

      // Flechas direccionales limpias (tracción o flujo de líquido)
      for (const f of (guiasOjo.flechas || [])) {
        const dx = f.x2 - f.x1;
        const dy = f.y2 - f.y1;
        const len = Math.hypot(dx, dy);
        if (len < 12) continue;
        const ux = dx / len;
        const uy = dy / len;
        const px = -uy;
        const py = ux;
        const col = f.color || '#ffd23f';
        const op = lim(f.opacidad ?? 1).toFixed(2);
        const hLen = Math.min(20, len * 0.42);
        const hW = hLen * 0.58;
        const bx = f.x2 - ux * hLen;
        const by = f.y2 - uy * hLen;
        const p1x = bx + px * hW;
        const p1y = by + py * hW;
        const p2x = bx - px * hW;
        const p2y = by - py * hW;
        parts.push(`<g opacity="${op}">
          <line x1="${f.x1.toFixed(1)}" y1="${f.y1.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}"
                stroke="#0a1220" stroke-width="11" stroke-linecap="round"/>
          <line x1="${f.x1.toFixed(1)}" y1="${f.y1.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}"
                stroke="${col}" stroke-width="5.5" stroke-linecap="round"/>
          <polygon points="${f.x2.toFixed(1)},${f.y2.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}"
                   fill="${col}" stroke="#0a1220" stroke-width="4" stroke-linejoin="round"/>
        </g>`);
      }

      // Etiquetas cortas (>= 28 px reales) con cápsula oscura ligera y línea guía exacta al punto 3D
      for (const e of (guiasOjo.etiquetas || [])) {
        const col = e.color || '#ffffff';
        const op = lim(e.opacidad ?? 1).toFixed(2);
        const txt = String(e.texto || '');
        const wBox = Math.max(128, Math.round(txt.length * 17.5 + 36));
        const hBox = 48;
        // Clamp dentro del margen seguro de pantalla 720x1280 (fuera de titulares arriba y subtítulos abajo)
        const cx = Math.max(wBox * 0.5 + 18, Math.min(702 - wBox * 0.5, e.x));
        const cy = Math.max(255, Math.min(1010, e.y));
        const tieneTarget = typeof e.tx === 'number' && typeof e.ty === 'number';
        const sx = tieneTarget ? (e.tx < cx - wBox * 0.35 ? cx - wBox * 0.44 : e.tx > cx + wBox * 0.35 ? cx + wBox * 0.44 : cx) : cx;
        const sy = tieneTarget ? (e.ty < cy - hBox * 0.45 ? cy - hBox * 0.5 : e.ty > cy + hBox * 0.45 ? cy + hBox * 0.5 : cy) : cy;
        const lineaHtml = tieneTarget ? `
          <line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${e.tx.toFixed(1)}" y2="${e.ty.toFixed(1)}"
                stroke="#0a1220" stroke-width="7.5" stroke-linecap="round"/>
          <line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${e.tx.toFixed(1)}" y2="${e.ty.toFixed(1)}"
                stroke="${col}" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="${e.tx.toFixed(1)}" cy="${e.ty.toFixed(1)}" r="8.5" fill="${col}" stroke="#0a1220" stroke-width="3.5"/>
        ` : '';
        parts.push(`<g opacity="${op}">
          ${lineaHtml}
          <rect x="${(cx - wBox * 0.5).toFixed(1)}" y="${(cy - hBox * 0.5).toFixed(1)}" width="${wBox}" height="${hBox}" rx="24"
                fill="rgba(10,16,28,0.90)" stroke="#060a12" stroke-width="7"/>
          <rect x="${(cx - wBox * 0.5).toFixed(1)}" y="${(cy - hBox * 0.5).toFixed(1)}" width="${wBox}" height="${hBox}" rx="24"
                fill="none" stroke="${col}" stroke-width="3.2"/>
          <text x="${cx.toFixed(1)}" y="${(cy + 1).toFixed(1)}" text-anchor="middle" dominant-baseline="central"
                fill="${col}" stroke="#0a1220" stroke-width="3" stroke-linejoin="round" paint-order="stroke"
                style="font-family:SoraVideo,sans-serif;font-weight:800;font-size:28px">${escaparXml(txt)}</text>
        </g>`);
      }

      grupoGuiasOjo.innerHTML = parts.join('');
    } else {
      grupoGuiasOjo.style.display = 'none';
    }

    veloOptico.setAttribute('opacity', lim(velo).toFixed(2));
    vineta.setAttribute('opacity', lim(opVineta).toFixed(2));
  }

  let grupoActivo = null;
  function activarGrupo(grupo) {
    if (grupoActivo && grupoActivo !== grupo) {
      grupoActivo.visible = false;
    }
    if (grupo) grupo.visible = true;
    grupoActivo = grupo;
  }

  function proyectar2D(vec3, camara) {
    camara.updateMatrixWorld(true);
    const p = vec3.clone().project(camara);
    return { x: (p.x * 0.5 + 0.5) * 720, y: (-p.y * 0.5 + 0.5) * 1280 };
  }

  instancia = { capa, mostrarRotulo, actualizarPOV, activarGrupo, proyectar2D };
  return instancia;
}
