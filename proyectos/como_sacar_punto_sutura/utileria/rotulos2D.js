// Capa 2D clínica superpuesta (`rotulos_2d`):
// - Vignette superior sutil para garantizar contraste cinematográfico del titular sobre cualquier fondo
// - Insignia clínica superior (≥ 28 px) e inferior (≥ 28 px)
// - Subtítulos karaoke sincronizados por palabra (34 px)
import { ANCLAS } from './anclasPalabras.js';

const PALETAS_INSIGNIA = {
  error: { borde: '#ef4444', texto: '#fca5a5', fondo: 'rgba(15, 23, 42, 0.92)' },
  exito: { borde: '#10b981', texto: '#6ee7b7', fondo: 'rgba(10, 24, 22, 0.92)' },
  ambar: { borde: '#f59e0b', texto: '#fde68a', fondo: 'rgba(24, 18, 10, 0.92)' },
  cian: { borde: '#38bdf8', texto: '#bae6fd', fondo: 'rgba(10, 22, 36, 0.92)' },
  neutro: { borde: '#94a3b8', texto: '#f8fafc', fondo: 'rgba(15, 23, 42, 0.90)' },
};

export function crearCapaRotulos2D(contenedor) {
  const NS_SVG = 'http://www.w3.org/2000/svg';
  const crearSvgEl = (tag, attrs = {}) => {
    const el = document.createElementNS(NS_SVG, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  };

  // 0) Vignette superior cinematográfico sutil (mejora contraste de titular sin parecer parche)
  const vignetteSup = document.createElement('div');
  Object.assign(vignetteSup.style, {
    position: 'absolute',
    top: '0',
    left: '0',
    right: '0',
    height: '330px',
    background: 'linear-gradient(to bottom, rgba(7, 13, 22, 0.62) 0%, rgba(7, 13, 22, 0.28) 58%, rgba(7, 13, 22, 0) 100%)',
    zIndex: '5300',
    pointerEvents: 'none',
  });
  contenedor.appendChild(vignetteSup);

  // 1) Capa SVG de insignias clínicas (compatible con auditoría visual: svg text + data-vc-plano)
  const capaSvg = crearSvgEl('svg', {
    width: 720,
    height: 1280,
    viewBox: '0 0 720 1280',
  });
  capaSvg.dataset.vcPlano = 'plano_secuencia';
  Object.assign(capaSvg.style, {
    position: 'absolute',
    top: '0',
    left: '0',
    width: '720px',
    height: '1280px',
    zIndex: '5400',
    pointerEvents: 'none',
    overflow: 'visible',
  });

  const crearPildoraSvg = ({ yTop, alto, radio, grosorBorde, sombra }) => {
    const g = crearSvgEl('g', { opacity: 0 });
    g.style.opacity = '0';
    g.style.filter = sombra;
    const rect = crearSvgEl('rect', {
      x: 160,
      y: yTop,
      width: 400,
      height: alto,
      rx: radio,
      ry: radio,
      fill: PALETAS_INSIGNIA.neutro.fondo,
      stroke: '#94a3b8',
      'stroke-width': grosorBorde,
    });
    const txt = crearSvgEl('text', {
      x: 360,
      y: yTop + alto / 2 + 1,
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      fill: '#f8fafc',
      'font-family': '"Montserrat", "Segoe UI", system-ui, sans-serif',
      'font-weight': '800',
      'font-size': '28',
      'letter-spacing': '0.03em',
    });
    g.appendChild(rect);
    g.appendChild(txt);
    capaSvg.appendChild(g);
    return { g, rect, txt, yTop, alto };
  };

  // Insignia clínica superior (y = 224 px) e inferior (y = 812 px)
  const pildoraSup = crearPildoraSvg({
    yTop: 224,
    alto: 54,
    radio: 14,
    grosorBorde: 2.5,
    sombra: 'drop-shadow(0 8px 18px rgba(0, 0, 0, 0.45))',
  });
  const pildoraInf = crearPildoraSvg({
    yTop: 812,
    alto: 52,
    radio: 12,
    grosorBorde: 2,
    sombra: 'drop-shadow(0 6px 16px rgba(0, 0, 0, 0.42))',
  });
  contenedor.appendChild(capaSvg);

  const actualizarPildoraSvg = (pildora, texto, tipo, opacidad, padX = 24) => {
    if (!texto || opacidad <= 0.01) {
      pildora.g.style.opacity = '0';
      pildora.g.setAttribute('opacity', '0');
      pildora.txt.textContent = '';
      return;
    }
    const pal = PALETAS_INSIGNIA[tipo] || PALETAS_INSIGNIA.neutro;
    pildora.rect.setAttribute('fill', pal.fondo);
    pildora.rect.setAttribute('stroke', pal.borde);
    pildora.txt.setAttribute('fill', pal.texto);
    pildora.txt.textContent = texto;
    const op = Math.max(0, Math.min(1, opacidad));
    pildora.g.style.opacity = String(op);
    pildora.g.setAttribute('opacity', String(op));
    let anchoTexto = texto.length * 17.2;
    try {
      const m = pildora.txt.getComputedTextLength();
      if (m > 0) anchoTexto = m;
    } catch { /* fallback por longitud */ }
    const ancho = Math.min(664, Math.max(200, Math.ceil(anchoTexto + padX * 2)));
    pildora.rect.setAttribute('width', String(ancho));
    pildora.rect.setAttribute('x', String(Math.round((720 - ancho) / 2)));
  };

  // 2B) Medidor de fuerza clínica (Beat 09: barra 20% a las 2 semanas, zona libre bajo los puntos y encima del subtítulo)
  const barraWrap = document.createElement('div');
  Object.assign(barraWrap.style, {
    position: 'absolute',
    left: '50%',
    top: '804px',
    transform: 'translateX(-50%)',
    width: '540px',
    padding: '8px 18px',
    borderRadius: '14px',
    background: 'rgba(12, 20, 34, 0.92)',
    border: '2px solid #f59e0b',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
    zIndex: '5420',
    opacity: '0',
    pointerEvents: 'none',
    fontFamily: '"Montserrat", "Segoe UI", system-ui, sans-serif',
  });
  const barraLabel = document.createElement('div');
  Object.assign(barraLabel.style, {
    display: 'flex',
    justifyContent: 'space-between',
    color: '#fde68a',
    fontWeight: '800',
    fontSize: '28px',
    marginBottom: '8px',
  });
  const barraTrack = document.createElement('div');
  Object.assign(barraTrack.style, {
    width: '100%',
    height: '18px',
    borderRadius: '9px',
    background: 'rgba(148, 163, 184, 0.25)',
    overflow: 'hidden',
  });
  const barraFill = document.createElement('div');
  Object.assign(barraFill.style, {
    width: '0%',
    height: '100%',
    borderRadius: '9px',
    background: 'linear-gradient(90deg, #f59e0b, #ef4444)',
  });
  barraTrack.appendChild(barraFill);
  barraWrap.appendChild(barraLabel);
  barraWrap.appendChild(barraTrack);
  contenedor.appendChild(barraWrap);

  // 3) Subtítulos karaoke sincronizados por palabra (y = 896 px)
  const subWrap = document.createElement('div');
  Object.assign(subWrap.style, {
    position: 'absolute',
    left: '36px',
    right: '36px',
    top: '896px',
    display: 'flex',
    justifyContent: 'center',
    zIndex: '5500',
    pointerEvents: 'none',
  });
  const subEl = document.createElement('div');
  subEl.dataset.vcSubtitulo = '1';
  Object.assign(subEl.style, {
    padding: '12px 24px',
    borderRadius: '16px',
    background: 'rgba(10, 16, 28, 0.88)',
    border: '1.5px solid rgba(148, 163, 184, 0.24)',
    fontFamily: '"Montserrat", "Segoe UI", system-ui, sans-serif',
    fontWeight: '800',
    fontSize: '34px',
    lineHeight: '1.18',
    color: '#f8fafc',
    textAlign: 'center',
    maxWidth: '648px',
    boxShadow: '0 10px 28px rgba(0, 0, 0, 0.45)',
  });
  subWrap.appendChild(subEl);
  contenedor.appendChild(subWrap);

  function ocultarInsignias() {
    actualizarPildoraSvg(pildoraSup, '', 'neutro', 0);
    actualizarPildoraSvg(pildoraInf, '', 'cian', 0);
    barraWrap.style.opacity = '0';
  }

  function fijarBarraFuerza(pct = 20, etiqueta = '2 SEMANAS', opacidad = 1) {
    if (opacidad <= 0.01) {
      barraWrap.style.opacity = '0';
      return;
    }
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    barraLabel.innerHTML = `<span>${etiqueta}</span><span style="color:#fbbf24">${p}% FUERZA</span>`;
    barraFill.style.width = `${p}%`;
    barraWrap.style.opacity = String(Math.max(0, Math.min(1, opacidad)));
  }

  function fijarInsigniaSuperior(texto, tipo = 'neutro', opacidad = 1) {
    actualizarPildoraSvg(pildoraSup, texto, tipo, opacidad, 24);
  }

  function fijarInsigniaInferior(texto, tipo = 'cian', opacidad = 1) {
    actualizarPildoraSvg(pildoraInf, texto, tipo, opacidad, 22);
  }

  function actualizarSubtitulo(beatId, t) {
    capaSvg.dataset.vcPlano = beatId || 'plano_secuencia';
    const info = ANCLAS[beatId];
    const palabras = info?.palabras || [];
    if (!palabras.length) {
      subWrap.style.opacity = '0';
      return;
    }
    let idxActiva = palabras.findIndex((w) => t >= w.t0 - 0.04 && t <= w.t1 + 0.14);
    if (idxActiva === -1) {
      idxActiva = palabras.reduce((acc, w, i) => (t >= w.t0 - 0.04 ? i : acc), 0);
    }
    const bloque = Math.floor(idxActiva / 4);
    const inicio = bloque * 4;
    const grupoPals = palabras.slice(inicio, inicio + 4);
    subWrap.style.opacity = '1';
    subEl.innerHTML = grupoPals
      .map((w, i) => {
        const esActiva = inicio + i === idxActiva;
        const color = esActiva ? '#fde047' : '#f8fafc';
        return `<span style="color:${color}">${w.txt}</span>`;
      })
      .join(' ');
  }

  return {
    ocultarInsignias,
    fijarInsigniaSuperior,
    fijarInsigniaInferior,
    fijarBarraFuerza,
    actualizarSubtitulo,
  };
}
