// Tarjetas 2D accesibles de tipografía grande (33px / 25px) para todo público incluyendo adultos mayores.
// 100% determinista, sobre el canvas WebGL (zIndex 6000) y debajo del titular HUD (zIndex 9999).
import { easing, mezclar } from '@motor/escenaBase.js';

const FUENTE = '"Futura Md BT", "Bahnschrift", "Montserrat", "Segoe UI", system-ui, sans-serif';

function acotar01(v) {
  return Math.max(0, Math.min(1, Number(v) || 0));
}

export function crearTarjetas2D(contenedor = document.getElementById('app')) {
  const prev = document.getElementById('tarjetas-2d-cpccs');
  if (prev) prev.remove();

  const capa = document.createElement('div');
  capa.id = 'tarjetas-2d-cpccs';
  Object.assign(capa.style, {
    position: 'absolute',
    inset: '0',
    width: '720px',
    height: '1280px',
    pointerEvents: 'none',
    overflow: 'hidden',
    zIndex: '6000',
    fontFamily: FUENTE,
  });
  contenedor.appendChild(capa);

  // 1) Ficha inferior grande (zona segura y = 1045)
  const ficha = document.createElement('div');
  Object.assign(ficha.style, {
    position: 'absolute',
    left: '360px',
    top: '1045px',
    width: '656px',
    padding: '20px 24px',
    borderRadius: '22px',
    background: 'rgba(255, 255, 255, 0.98)',
    border: '4.5px solid #141414',
    boxShadow: '0 10px 0 rgba(20, 20, 20, 0.24)',
    color: '#111111',
    transform: 'translate(-50%, -50%)',
    opacity: '0',
    display: 'none',
    textAlign: 'center',
  });

  const fichaAcento = document.createElement('div');
  Object.assign(fichaAcento.style, {
    width: '78px',
    height: '8px',
    borderRadius: '999px',
    background: '#f97316',
    margin: '0 auto 10px auto',
  });

  const fichaTitulo = document.createElement('div');
  Object.assign(fichaTitulo.style, {
    fontSize: '33px',
    fontWeight: '900',
    letterSpacing: '0.02em',
    textTransform: 'uppercase',
    lineHeight: '1.14',
    color: '#111111',
  });

  const fichaSub = document.createElement('div');
  Object.assign(fichaSub.style, {
    marginTop: '8px',
    fontSize: '25px',
    fontWeight: '800',
    color: '#1f2937',
    lineHeight: '1.22',
  });

  ficha.append(fichaAcento, fichaTitulo, fichaSub);
  capa.appendChild(ficha);

  // 2) Tarjeta comparativa de 2 columnas grandes para debates (ej. beat_22)
  const comparativa = document.createElement('div');
  Object.assign(comparativa.style, {
    position: 'absolute',
    left: '360px',
    top: '615px',
    width: '656px',
    display: 'none',
    gap: '16px',
    transform: 'translate(-50%, -50%)',
    opacity: '0',
  });

  function crearColumna(colorCab) {
    const col = document.createElement('div');
    Object.assign(col.style, {
      flex: '1',
      background: 'rgba(255,255,255,0.98)',
      border: '4.5px solid #141414',
      borderRadius: '20px',
      boxShadow: '0 10px 0 rgba(20,20,20,0.22)',
      overflow: 'hidden',
    });
    const cab = document.createElement('div');
    Object.assign(cab.style, {
      background: colorCab,
      color: '#ffffff',
      fontSize: '24px',
      fontWeight: '900',
      padding: '14px 12px',
      textAlign: 'center',
      textTransform: 'uppercase',
      borderBottom: '4px solid #141414',
    });
    const cuerpo = document.createElement('div');
    Object.assign(cuerpo.style, {
      padding: '18px 16px',
      fontSize: '24px',
      fontWeight: '800',
      color: '#111111',
      lineHeight: '1.26',
      textAlign: 'center',
    });
    col.append(cab, cuerpo);
    return { col, cab, cuerpo };
  }

  const colIzq = crearColumna('#e5392e');
  const colDer = crearColumna('#1d4ed8');
  comparativa.append(colIzq.col, colDer.col);
  capa.appendChild(comparativa);

  function ocultarTodo() {
    ficha.style.display = 'none';
    ficha.style.opacity = '0';
    comparativa.style.display = 'none';
    comparativa.style.opacity = '0';
  }

  function mostrarFicha({ titulo = '', subtitulo = '', colorAcento = '#ea580c', y = 1045, progreso = 1 } = {}) {
    const p = acotar01(progreso);
    if (p <= 0.01 || !titulo) {
      ficha.style.display = 'none';
      ficha.style.opacity = '0';
      return;
    }
    const e = easing.easeOutCubic(p);
    ficha.style.display = 'block';
    ficha.style.top = `${y + mezclar(28, 0, e)}px`;
    ficha.style.opacity = String(e);
    fichaAcento.style.background = colorAcento;
    fichaTitulo.textContent = titulo;
    fichaSub.textContent = subtitulo;
    fichaSub.style.display = subtitulo ? 'block' : 'none';
  }

  function mostrarComparativa({
    tituloIzq = '',
    textoIzq = '',
    tituloDer = '',
    textoDer = '',
    progreso = 1,
    y = 610,
  } = {}) {
    const p = acotar01(progreso);
    if (p <= 0.01) {
      comparativa.style.display = 'none';
      comparativa.style.opacity = '0';
      return;
    }
    const e = easing.easeOutBack(p);
    comparativa.style.display = 'flex';
    comparativa.style.top = `${y + mezclar(34, 0, easing.easeOutCubic(p))}px`;
    comparativa.style.opacity = String(Math.min(1, p * 1.4));
    comparativa.style.transform = `translate(-50%, -50%) scale(${mezclar(0.88, 1.0, e).toFixed(4)})`;
    colIzq.cab.textContent = tituloIzq;
    colIzq.cuerpo.textContent = textoIzq;
    colDer.cab.textContent = tituloDer;
    colDer.cuerpo.textContent = textoDer;
  }

  return { capa, ocultarTodo, mostrarFicha, mostrarComparativa };
}
