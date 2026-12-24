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

  // 1) Insignia clínica superior (y = 224 px)
  const insigniaSup = document.createElement('div');
  Object.assign(insigniaSup.style, {
    position: 'absolute',
    left: '50%',
    top: '224px',
    transform: 'translateX(-50%)',
    padding: '10px 24px',
    borderRadius: '14px',
    background: PALETAS_INSIGNIA.neutro.fondo,
    border: '2.5px solid #94a3b8',
    color: '#f8fafc',
    fontFamily: '"Montserrat", "Segoe UI", system-ui, sans-serif',
    fontWeight: '800',
    fontSize: '28px',
    lineHeight: '1.15',
    letterSpacing: '0.03em',
    whiteSpace: 'nowrap',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
    zIndex: '5400',
    opacity: '0',
    pointerEvents: 'none',
  });
  contenedor.appendChild(insigniaSup);

  // 2) Etiqueta clínica inferior (y = 812 px)
  const insigniaInf = document.createElement('div');
  Object.assign(insigniaInf.style, {
    position: 'absolute',
    left: '50%',
    top: '812px',
    transform: 'translateX(-50%)',
    padding: '9px 22px',
    borderRadius: '12px',
    background: PALETAS_INSIGNIA.neutro.fondo,
    border: '2px solid #38bdf8',
    color: '#f8fafc',
    fontFamily: '"Montserrat", "Segoe UI", system-ui, sans-serif',
    fontWeight: '800',
    fontSize: '28px',
    lineHeight: '1.15',
    letterSpacing: '0.02em',
    whiteSpace: 'nowrap',
    boxShadow: '0 6px 20px rgba(0, 0, 0, 0.42)',
    zIndex: '5400',
    opacity: '0',
    pointerEvents: 'none',
  });
  contenedor.appendChild(insigniaInf);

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
    insigniaSup.style.opacity = '0';
    insigniaInf.style.opacity = '0';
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
    if (!texto || opacidad <= 0.01) {
      insigniaSup.style.opacity = '0';
      return;
    }
    const pal = PALETAS_INSIGNIA[tipo] || PALETAS_INSIGNIA.neutro;
    insigniaSup.style.background = pal.fondo;
    insigniaSup.style.borderColor = pal.borde;
    insigniaSup.style.color = pal.texto;
    insigniaSup.textContent = texto;
    insigniaSup.style.opacity = String(Math.max(0, Math.min(1, opacidad)));
  }

  function fijarInsigniaInferior(texto, tipo = 'cian', opacidad = 1) {
    if (!texto || opacidad <= 0.01) {
      insigniaInf.style.opacity = '0';
      return;
    }
    const pal = PALETAS_INSIGNIA[tipo] || PALETAS_INSIGNIA.neutro;
    insigniaInf.style.background = pal.fondo;
    insigniaInf.style.borderColor = pal.borde;
    insigniaInf.style.color = pal.texto;
    insigniaInf.textContent = texto;
    insigniaInf.style.opacity = String(Math.max(0, Math.min(1, opacidad)));
  }

  function actualizarSubtitulo(beatId, t) {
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
