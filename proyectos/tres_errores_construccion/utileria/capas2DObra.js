import { lim, tramo, ease } from '@libreria/papel2d/index.js';
import { ANCLAS } from './anclasPalabras.js';
import { PALETA_HEX } from './paletaObra.js';

function crearSvg(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function limpiarPalabra(p) {
  return String(p || '')
    .toUpperCase()
    .replace(/[.,;:!?¡¿"'()]/g, '')
    .trim();
}

const PALABRAS_ACENTO = new Set([
  'CASA', 'LADRILLO', 'TEMBLOR', 'CARTAS', 'ACERO', 'ESQUELETO', 'TUBO', 'COLUMNA',
  'NÚCLEO', 'SISMO', 'DUCTO', 'AGUA', 'ESPONJA', 'ÓXIDO', 'REVIENTA', 'VIBRAS',
  'SOL', 'HIDRATA', 'GRIETAS', 'SIETE', 'DOBLE', 'ATAJOS',
]);

/**
 * Capa de infografía 2D plana de alto contraste + subtítulos karaoke en zona segura (y 872..960)
 * para tres_errores_construccion (zIndex 5200, debajo de HUD 9999 y fxPantalla 5600).
 */
export function crearCapas2DObra(contenedor) {
  const previo = contenedor.querySelector('#capas-2d-obra');
  if (previo) previo.remove();

  const raiz = document.createElement('div');
  raiz.id = 'capas-2d-obra';
  raiz.style.cssText = [
    'position:absolute', 'inset:0', 'width:720px', 'height:1280px',
    'pointer-events:none', 'overflow:hidden', 'z-index:5200',
    'font-family:"Bahnschrift","Montserrat","Segoe UI",system-ui,sans-serif',
  ].join(';');
  contenedor.appendChild(raiz);

  // Velo superior sutil para legibilidad perfecta del titular sobre fondo pastel
  const veloSup = document.createElement('div');
  veloSup.style.cssText = [
    'position:absolute', 'left:0', 'top:0', 'width:720px', 'height:215px',
    'background:linear-gradient(180deg, rgba(216,235,245,0.82) 0%, rgba(216,235,245,0.35) 70%, rgba(216,235,245,0) 100%)',
    'opacity:0',
  ].join(';');
  raiz.appendChild(veloSup);

  // Badge / etiqueta efímera de zona bomba (y 252..300, bien despejado debajo del titular)
  const badge = document.createElement('div');
  badge.style.cssText = [
    'position:absolute', 'left:50%', 'top:258px',
    'transform:translate(-50%,-50%) scale(0.9)',
    'padding:7px 20px', 'border-radius:12px',
    'border:3.5px solid #1C1F24', 'box-shadow:0 5px 0 rgba(28,31,36,0.22)',
    'font-size:21px', 'font-weight:900', 'letter-spacing:0.04em',
    'text-transform:uppercase', 'white-space:nowrap', 'opacity:0',
  ].join(';');
  raiz.appendChild(badge);

  // Capa SVG de guías 2D efímeras dentro de zona central (22%..72%, y 280..860)
  const svgGuias = crearSvg('svg', { width: 720, height: 1280, viewBox: '0 0 720 1280' });
  svgGuias.style.cssText = 'position:absolute;inset:0;width:720px;height:1280px;opacity:0;';
  raiz.appendChild(svgGuias);

  // Lupa microscópica SVG (Beat 08: zoom 100x a poros capilares y microgrietas del concreto)
  const svgLupa = crearSvg('svg', { width: 720, height: 1280, viewBox: '0 0 720 1280' });
  svgLupa.style.cssText = 'position:absolute;inset:0;width:720px;height:1280px;opacity:0;';
  raiz.appendChild(svgLupa);
  let cacheFirmaLupa = '';

  // Barra de resistencia (55% rojo en Beat 12 vs 100% verde + contador DÍA 1->7 en Beat 13)
  const panelMedidor = document.createElement('div');
  panelMedidor.style.cssText = [
    'position:absolute', 'left:48px', 'top:234px', 'width:624px',
    'padding:10px 18px', 'border-radius:14px',
    'background:rgba(255,255,255,0.95)', 'border:3.5px solid #1C1F24',
    'box-shadow:0 6px 0 rgba(28,31,36,0.18)', 'opacity:0',
  ].join(';');
  const medidorCabecera = document.createElement('div');
  medidorCabecera.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;';
  const medidorTitulo = document.createElement('div');
  medidorTitulo.style.cssText = 'font-size:21px;font-weight:900;color:#1C1F24;letter-spacing:0.03em;';
  const medidorValor = document.createElement('div');
  medidorValor.style.cssText = 'font-size:26px;font-weight:900;font-family:"JetBrains Mono","Bahnschrift",monospace;';
  medidorCabecera.append(medidorTitulo, medidorValor);
  const barraFondo = document.createElement('div');
  barraFondo.style.cssText = 'width:100%;height:20px;background:#D6DADF;border-radius:10px;border:2.5px solid #1C1F24;overflow:hidden;';
  const barraRelleno = document.createElement('div');
  barraRelleno.style.cssText = 'height:100%;width:0%;background:#E5392E;';
  barraFondo.appendChild(barraRelleno);
  panelMedidor.append(medidorCabecera, barraFondo);
  raiz.appendChild(panelMedidor);

  // Tarjeta de resumen 3 palomas verdes (Beat 14) en zona superior-media sin tapar la casa
  const panelCierre = document.createElement('div');
  panelCierre.style.cssText = [
    'position:absolute', 'left:48px', 'top:232px', 'width:624px',
    'display:grid', 'grid-template-columns:1fr 1fr 1fr', 'gap:10px', 'opacity:0',
  ].join(';');
  const itemsCierre = ['ESQUELETO', 'DUCTO APARTE', 'CURADO 7D'].map((txt) => {
    const card = document.createElement('div');
    card.style.cssText = [
      'display:flex', 'align-items:center', 'justify-content:center', 'gap:6px',
      'padding:8px 8px', 'border-radius:12px',
      'background:rgba(255,255,255,0.95)', 'border:3px solid #1C1F24',
      'box-shadow:0 4px 0 rgba(28,31,36,0.18)', 'opacity:0',
    ].join(';');
    const svgCheck = crearSvg('svg', { width: 22, height: 22, viewBox: '0 0 24 24' });
    svgCheck.appendChild(crearSvg('circle', { cx: 12, cy: 12, r: 10, fill: '#2E9E5B', stroke: '#1C1F24', 'stroke-width': 2 }));
    svgCheck.appendChild(crearSvg('path', {
      d: 'M7 12.5l3.2 3.2L17.5 8.5', fill: 'none', stroke: '#FFFFFF',
      'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }));
    const lbl = document.createElement('span');
    lbl.textContent = txt;
    lbl.style.cssText = 'font-size:17px;font-weight:900;color:#1C1F24;';
    card.append(svgCheck, lbl);
    panelCierre.appendChild(card);
    return card;
  });
  raiz.appendChild(panelCierre);

  // Subtítulos karaoke en zona segura (y 876..960)
  const cajaKaraoke = document.createElement('div');
  cajaKaraoke.style.cssText = [
    'position:absolute', 'left:48px', 'top:878px', 'width:624px', 'min-height:76px',
    'display:flex', 'align-items:center', 'justify-content:center', 'opacity:0',
  ].join(';');
  const pildoraKaraoke = document.createElement('div');
  pildoraKaraoke.style.cssText = [
    'display:inline-flex', 'flex-wrap:wrap', 'justify-content:center', 'align-items:center',
    'gap:10px', 'padding:10px 22px', 'border-radius:18px',
    'background:rgba(28,31,36,0.90)', 'border:3px solid #1C1F24',
    'box-shadow:0 5px 0 rgba(0,0,0,0.20)',
  ].join(';');
  cajaKaraoke.appendChild(pildoraKaraoke);
  raiz.appendChild(cajaKaraoke);

  let cacheFirmaKaraoke = '';
  let cacheFirmaSvg = '';
  const cacheBloques = new Map();

  function obtenerBloques(idBeat) {
    if (cacheBloques.has(idBeat)) return cacheBloques.get(idBeat);
    const palabras = ANCLAS[idBeat]?.palabras || [];
    const bloques = [];
    let actual = [];
    for (let i = 0; i < palabras.length; i++) {
      const w = palabras[i];
      const txt = String(w.txt || w.palabra || '').trim();
      if (!txt) continue;
      actual.push({ txt, t0: w.t0, t1: w.t1 });
      const terminaPausa = /[.,;:!?]$/.test(txt);
      const chars = actual.reduce((s, it) => s + it.txt.length + 1, 0);
      if (actual.length >= 4 || (actual.length >= 2 && terminaPausa) || chars >= 24) {
        bloques.push({ t0: actual[0].t0, t1: actual[actual.length - 1].t1, palabras: actual });
        actual = [];
      }
    }
    if (actual.length > 0) {
      bloques.push({ t0: actual[0].t0, t1: actual[actual.length - 1].t1, palabras: actual });
    }
    cacheBloques.set(idBeat, bloques);
    return bloques;
  }

  function ocultarTodo() {
    veloSup.style.opacity = '0';
    badge.style.opacity = '0';
    svgGuias.style.opacity = '0';
    svgLupa.style.opacity = '0';
    panelMedidor.style.opacity = '0';
    panelCierre.style.opacity = '0';
    cajaKaraoke.style.opacity = '0';
  }

  function mostrarVeloSuperior(op = 0.85) {
    veloSup.style.opacity = String(lim(op, 0, 1));
  }

  function mostrarBadge(texto, { opacidad = 1, fondo = PALETA_HEX.alerta, color = '#FFFFFF', y = 258, escala = 1 } = {}) {
    if (opacidad <= 0.02) {
      badge.style.opacity = '0';
      return;
    }
    badge.textContent = texto;
    badge.style.background = fondo;
    badge.style.color = color;
    badge.style.top = `${y}px`;
    badge.style.opacity = String(lim(opacidad, 0, 1));
    badge.style.transform = `translate(-50%,-50%) scale(${escala.toFixed(3)})`;
  }

  function mostrarMedidorResistencia({ titulo, valorTexto, porcentaje, color = PALETA_HEX.alerta, opacidad = 1 }) {
    if (opacidad <= 0.02) {
      panelMedidor.style.opacity = '0';
      return;
    }
    panelMedidor.style.opacity = String(lim(opacidad, 0, 1));
    medidorTitulo.textContent = titulo;
    medidorValor.textContent = valorTexto;
    medidorValor.style.color = color;
    barraRelleno.style.width = `${Math.max(0, Math.min(100, porcentaje)).toFixed(1)}%`;
    barraRelleno.style.background = color;
  }

  function mostrarResumenCierre(progreso, opacidad = 1) {
    if (opacidad <= 0.02) {
      panelCierre.style.opacity = '0';
      return;
    }
    panelCierre.style.opacity = String(lim(opacidad, 0, 1));
    itemsCierre.forEach((card, i) => {
      const pItem = tramo(progreso, 0.16 + i * 0.09, 0.30 + i * 0.09, ease.outBack);
      card.style.opacity = String(lim(pItem, 0, 1));
      card.style.transform = `scale(${(0.82 + 0.18 * pItem).toFixed(3)})`;
    });
  }

  /**
   * Dibuja guías SVG efímeras (ondas sísmicas, cota de pérdida de sección, ondas de calor, flechas).
   */
  function mostrarGuiasSvg(firma, opacidad, dibujarFn) {
    if (opacidad <= 0.02) {
      svgGuias.style.opacity = '0';
      return;
    }
    svgGuias.style.opacity = String(lim(opacidad, 0, 1));
    if (cacheFirmaSvg !== firma) {
      cacheFirmaSvg = firma;
      svgGuias.innerHTML = '';
      dibujarFn(svgGuias, crearSvg);
    }
  }

  function mostrarLupaMicro(activo, progreso = 0, { opacidad = 1 } = {}) {
    if (!activo || opacidad <= 0.02) {
      svgLupa.style.opacity = '0';
      return;
    }
    const p = lim(progreso, 0, 1);
    const paso = Math.round(p * 60);
    const firma = `lupa_${paso}`;
    svgLupa.style.opacity = String(lim(opacidad, 0, 1));
    if (cacheFirmaLupa === firma) return;
    cacheFirmaLupa = firma;
    svgLupa.innerHTML = '';

    const cx = 360 + Math.sin(p * Math.PI * 2) * 12;
    const cy = 582 + Math.cos(p * Math.PI * 1.5) * 9;
    const r = 148;
    const zoom = 1 + p * 0.14;

    const defs = crearSvg('defs');
    const clip = crearSvg('clipPath', { id: 'clip-lupa-micro' });
    clip.appendChild(crearSvg('circle', { cx, cy, r: r - 7 }));
    defs.appendChild(clip);

    const gradConcreto = crearSvg('radialGradient', { id: 'grad-matriz-conc', cx: '42%', cy: '38%', r: '68%' });
    gradConcreto.appendChild(crearSvg('stop', { offset: '0%', 'stop-color': '#A8B0B8' }));
    gradConcreto.appendChild(crearSvg('stop', { offset: '65%', 'stop-color': '#8B949E' }));
    gradConcreto.appendChild(crearSvg('stop', { offset: '100%', 'stop-color': '#6F7882' }));
    defs.appendChild(gradConcreto);
    svgLupa.appendChild(defs);

    // Mango diagonal metálico hacia abajo-derecha (dentro de zona segura)
    const angMango = Math.PI * 0.27;
    const mx1 = cx + Math.cos(angMango) * (r - 2);
    const my1 = cy + Math.sin(angMango) * (r - 2);
    const mx2 = cx + Math.cos(angMango) * (r + 122);
    const my2 = cy + Math.sin(angMango) * (r + 122);
    svgLupa.appendChild(crearSvg('line', {
      x1: mx1, y1: my1, x2: mx2, y2: my2,
      stroke: '#1C1F24', 'stroke-width': 32, 'stroke-linecap': 'round',
    }));
    svgLupa.appendChild(crearSvg('line', {
      x1: mx1, y1: my1, x2: mx2, y2: my2,
      stroke: '#5E6873', 'stroke-width': 22, 'stroke-linecap': 'round',
    }));

    // Sombra suave de la lupa
    svgLupa.appendChild(crearSvg('circle', {
      cx: cx + 6, cy: cy + 10, r: r + 8, fill: 'rgba(28,31,36,0.30)',
    }));

    // Interior ampliado 100x con clip circular
    const interior = crearSvg('g', { 'clip-path': 'url(#clip-lupa-micro)' });
    interior.appendChild(crearSvg('rect', {
      x: cx - r, y: cy - r, width: r * 2, height: r * 2, fill: 'url(#grad-matriz-conc)',
    }));

    // Grano fino de arena/cemento hidratado en la matriz (determinista)
    for (let g = 0; g < 44; g++) {
      const a = g * 2.39996;
      const radG = Math.sqrt((g + 0.5) / 44) * (r - 12);
      const gx = cx + Math.cos(a) * radG;
      const gy = cy + Math.sin(a) * radG;
      interior.appendChild(crearSvg('circle', {
        cx: gx.toFixed(1),
        cy: gy.toFixed(1),
        r: (1.4 + (g % 3) * 0.9).toFixed(1),
        fill: g % 2 === 0 ? '#6E7780' : '#BCC4CC',
        opacity: 0.55,
      }));
    }

    // Áridos triturados poligonales (grava angular real con faceta iluminada)
    const aridos = [
      { pts: [[-104, -76], [-54, -92], [-34, -52], [-66, -24], [-110, -40]], col: '#7A838D', luz: '#9AA3AE' },
      { pts: [[26, -108], [94, -92], [110, -44], [62, -28], [22, -62]], col: '#B4BCC4', luz: '#CCD3DA' },
      { pts: [[-116, 26], [-64, 16], [-44, 62], [-84, 96], [-122, 68]], col: '#7D8791', luz: '#99A2AC' },
      { pts: [[48, 22], [108, 12], [122, 66], [76, 98], [38, 66]], col: '#A8B0B8', luz: '#C2C9D0' },
      { pts: [[-18, 86], [28, 82], [40, 126], [-12, 134], [-34, 110]], col: '#76808A', luz: '#929CA6' },
    ];
    aridos.forEach((ar) => {
      const polyPts = ar.pts.map(([x, y]) => `${(cx + x * zoom).toFixed(1)},${(cy + y * zoom).toFixed(1)}`).join(' ');
      interior.appendChild(crearSvg('polygon', {
        points: polyPts, fill: ar.col, stroke: '#555E68', 'stroke-width': 2.4, 'stroke-linejoin': 'round',
      }));
      // Faceta superior iluminada para lectura 3D de grava triturada
      const fPts = ar.pts.slice(0, 3).map(([x, y]) => `${(cx + x * zoom * 0.92).toFixed(1)},${(cy + y * zoom * 0.92).toFixed(1)}`).join(' ');
      interior.appendChild(crearSvg('polygon', {
        points: fPts, fill: ar.luz, opacity: 0.45,
      }));
    });

    // Helper para coordenadas escaladas con el zoom
    const px = (dx) => (cx + dx * zoom).toFixed(1);
    const py = (dy) => (cy + dy * zoom).toFixed(1);

    // Red orgánica de TÚNELES CAPILARES HUECOS serpenteando alrededor de las piedras
    const tuneles = [
      // Túnel capilar principal vertical-sinuoso (por donde escapa el exceso de agua hacia arriba)
      {
        d: `M ${px(-4)} ${py(122)} C ${px(-32)} ${py(74)}, ${px(28)} ${py(42)}, ${px(-8)} ${py(2)} C ${px(-36)} ${py(-30)}, ${px(18)} ${py(-66)}, ${px(-6)} ${py(-122)}`,
        ancho: 15 + p * 6.5,
      },
      // Túnel lateral izquierdo rodeando la grava superior e inferior izquierda
      {
        d: `M ${px(-134)} ${py(-4)} C ${px(-94)} ${py(-18)}, ${px(-58)} ${py(12)}, ${px(-8)} ${py(2)}`,
        ancho: 11.5 + p * 4.5,
      },
      // Túnel lateral derecho conectando hacia el borde derecho
      {
        d: `M ${px(-8)} ${py(2)} C ${px(32)} ${py(-10)}, ${px(66)} ${py(14)}, ${px(130)} ${py(-12)}`,
        ancho: 12 + p * 4.5,
      },
      // Ramal superior derecho serpenteando hacia la superficie
      {
        d: `M ${px(16)} ${py(-52)} C ${px(48)} ${py(-42)}, ${px(68)} ${py(-74)}, ${px(108)} ${py(-102)}`,
        ancho: 9 + p * 3.5,
      },
      // Ramal inferior izquierdo formando cámara cavernosa
      {
        d: `M ${px(-18)} ${py(52)} C ${px(-48)} ${py(64)}, ${px(-54)} ${py(96)}, ${px(-74)} ${py(126)}`,
        ancho: 9.5 + p * 3.5,
      },
    ];

    // Capa 1: Borde biselado claro/oscuro de la pared del túnel excavado en el cemento
    tuneles.forEach((t) => {
      interior.appendChild(crearSvg('path', {
        d: t.d, fill: 'none', stroke: '#4A525C', 'stroke-width': (t.ancho + 6.5).toFixed(1),
        'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }));
      // Capa 2: Pared interior sombreada del conducto hueco
      interior.appendChild(crearSvg('path', {
        d: t.d, fill: 'none', stroke: '#252B33', 'stroke-width': (t.ancho + 1.5).toFixed(1),
        'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }));
      // Capa 3: Núcleo profundo vacío del túnel (efecto caverna 3D)
      interior.appendChild(crearSvg('path', {
        d: t.d, fill: 'none', stroke: '#11151A', 'stroke-width': Math.max(4, t.ancho * 0.56).toFixed(1),
        'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }));
      // Capa 4: Película de agua residual evaporándose a medida que avanza el beat (azul -> vacío oscuro!)
      const opAgua = Math.max(0.08, 0.85 - p * 0.72);
      interior.appendChild(crearSvg('path', {
        d: t.d, fill: 'none', stroke: '#4DB8F2', 'stroke-width': Math.max(2, t.ancho * 0.28).toFixed(1),
        'stroke-linecap': 'round', 'stroke-dasharray': `${(18 - p * 10).toFixed(1)} ${(10 + p * 14).toFixed(1)}`,
        'stroke-dashoffset': (p * 120).toFixed(1), opacity: opAgua.toFixed(2),
      }));
    });

    // Cámaras de poros vacíos (bolsas de agua evaporada que debilitan como esponja)
    const camaras = [
      [-8, 2, 16, 12], [18, -52, 11, 9], [-18, 52, 12, 9],
      [-58, 2, 10, 8], [58, 4, 11, 8], [-4, -92, 9, 8],
    ];
    camaras.forEach(([ox, oy, rx, ry], i) => {
      const k = 0.88 + p * 0.22;
      const ex = cx + ox * zoom;
      const ey = cy + oy * zoom;
      interior.appendChild(crearSvg('ellipse', {
        cx: ex.toFixed(1), cy: ey.toFixed(1), rx: (rx * k).toFixed(1), ry: (ry * k).toFixed(1),
        fill: '#14181E', stroke: '#3B434D', 'stroke-width': 2.5,
      }));
      // Borde inferior húmedo / aire atrapado
      const burbY = ey + ry * 0.35 - ((p * 2.2 + i * 0.23) % 1) * (ry * 1.6);
      const rBurb = Math.max(2.2, (5.2 - p * 2.4) * (0.8 + (i % 2) * 0.25));
      interior.appendChild(crearSvg('circle', {
        cx: (ex + Math.sin(p * 10 + i) * 3).toFixed(1),
        cy: burbY.toFixed(1),
        r: rBurb.toFixed(1),
        fill: '#5AC8FF',
        opacity: (0.88 - p * 0.35).toFixed(2),
      }));
    });

    // Microfisuras secundarias agudas brotando desde las paredes de los túneles vacíos
    const fMicro = Math.max(0, Math.min(1, (p - 0.18) / 0.75));
    if (fMicro > 0.05) {
      const fisuras = [
        `M ${px(-20)} ${py(-4)} L ${px(-20 - 24 * fMicro)} ${py(-4 - 22 * fMicro)} L ${px(-20 - 38 * fMicro)} ${py(-4 - 16 * fMicro)}`,
        `M ${px(6)} ${py(14)} L ${px(6 + 26 * fMicro)} ${py(14 + 26 * fMicro)} L ${px(6 + 18 * fMicro)} ${py(14 + 44 * fMicro)}`,
        `M ${px(30)} ${py(-2)} L ${px(30 + 18 * fMicro)} ${py(-2 - 28 * fMicro)}`,
        `M ${px(-24)} ${py(44)} L ${px(-24 - 26 * fMicro)} ${py(44 - 12 * fMicro)}`,
      ];
      fisuras.forEach((d) => {
        interior.appendChild(crearSvg('path', {
          d, fill: 'none', stroke: '#E5392E', 'stroke-width': (4.2 * fMicro).toFixed(1),
          'stroke-linecap': 'round', opacity: (0.45 * fMicro).toFixed(2),
        }));
        interior.appendChild(crearSvg('path', {
          d, fill: 'none', stroke: '#14181E', 'stroke-width': (2.2 * fMicro).toFixed(1),
          'stroke-linecap': 'round',
        }));
      });
    }

    // Brillo especular diagonal de lente de vidrio
    interior.appendChild(crearSvg('path', {
      d: `M ${cx - 102} ${cy - 58} A 112 112 0 0 1 ${cx + 28} ${cy - 108}`,
      fill: 'none', stroke: 'rgba(255,255,255,0.65)', 'stroke-width': 9, 'stroke-linecap': 'round',
    }));

    // Etiqueta técnica limpia centrada arriba y leyenda inferior dentro de la lente
    interior.appendChild(crearSvg('rect', {
      x: cx - 86, y: cy - r + 24, width: 172, height: 24, rx: 12,
      fill: '#1C1F24', opacity: 0.90,
    }));
    const txtZoom = crearSvg('text', {
      x: cx, y: cy - r + 40, 'text-anchor': 'middle', fill: '#FFD15C',
      'font-size': 12.5, 'font-weight': 900, 'letter-spacing': 0.5,
    });
    txtZoom.textContent = '100× TÚNELES CAPILARES';
    interior.appendChild(txtZoom);

    interior.appendChild(crearSvg('rect', {
      x: cx - 78, y: cy + r - 44, width: 156, height: 22, rx: 11,
      fill: 'rgba(28,31,36,0.88)',
    }));
    const txtEstado = crearSvg('text', {
      x: cx, y: cy + r - 29, 'text-anchor': 'middle', fill: '#7CD3FF',
      'font-size': 11, 'font-weight': 800, 'letter-spacing': 0.4,
    });
    txtEstado.textContent = p < 0.45 ? 'AGUA EVAPORÁNDOSE' : 'HUECOS VACÍOS = ESPONJA';
    interior.appendChild(txtEstado);

    svgLupa.appendChild(interior);

    // Aro exterior metálico con contorno de tinta
    svgLupa.appendChild(crearSvg('circle', {
      cx, cy, r, fill: 'none', stroke: '#1C1F24', 'stroke-width': 18,
    }));
    svgLupa.appendChild(crearSvg('circle', {
      cx, cy, r, fill: 'none', stroke: '#5E6873', 'stroke-width': 10,
    }));
    svgLupa.appendChild(crearSvg('circle', {
      cx, cy, r: r - 7, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.5, opacity: 0.65,
    }));
  }

  function actualizarKaraoke(idBeat, tLocal) {
    const bloques = obtenerBloques(idBeat);
    if (!bloques.length) {
      cajaKaraoke.style.opacity = '0';
      return;
    }
    let bloque = bloques.find((b) => tLocal >= b.t0 - 0.06 && tLocal <= b.t1 + 0.16);
    if (!bloque) {
      if (tLocal < bloques[0].t0 && tLocal >= 0) bloque = bloques[0];
      else {
        cajaKaraoke.style.opacity = '0';
        return;
      }
    }
    const palabras = bloque.palabras || [];
    let idxActiva = 0;
    for (let i = 0; i < palabras.length; i++) {
      if (tLocal >= palabras[i].t0 - 0.03) idxActiva = i;
    }
    const firma = `${idBeat}:${bloque.t0.toFixed(2)}:${idxActiva}`;
    cajaKaraoke.style.opacity = '1';
    if (cacheFirmaKaraoke !== firma) {
      cacheFirmaKaraoke = firma;
      pildoraKaraoke.innerHTML = '';
      palabras.forEach((w, idx) => {
        const span = document.createElement('span');
        span.textContent = w.txt;
        const esActiva = idx === idxActiva;
        const esAcento = PALABRAS_ACENTO.has(limpiarPalabra(w.txt));
        const colorTexto = esActiva
          ? (esAcento ? '#FF6B5E' : '#FFD15C')
          : (idx < idxActiva ? '#FFFFFF' : 'rgba(255,255,255,0.74)');
        span.style.cssText = [
          'font-size:31px', 'font-weight:900', 'line-height:1.12',
          `color:${colorTexto}`,
          esActiva ? 'transform:scale(1.08)' : 'transform:scale(1)',
          'text-shadow:0 2px 0 rgba(0,0,0,0.45)',
        ].join(';');
        pildoraKaraoke.appendChild(span);
      });
    }
  }

  return {
    raiz,
    ocultarTodo,
    mostrarVeloSuperior,
    mostrarBadge,
    mostrarMedidorResistencia,
    mostrarResumenCierre,
    mostrarGuiasSvg,
    mostrarLupaMicro,
    actualizarKaraoke,
  };
}
