// Visor determinista de fotos reales, memes y tarjetas informativas para papeleta_cpccs_2026.
// Se renderiza sobre el canvas WebGL (zIndex 6000) y debajo del HUD superior (zIndex 9999).
// Sin timers, sin CSS transitions y 100% dependiente de los parámetros del frame actual.
import { easing, mezclar } from '@motor/escenaBase.js';

const FUENTE = '"Futura Md BT", "Bahnschrift", "Montserrat", "Segoe UI", system-ui, sans-serif';

export const CATALOGO_MEMES = {
  papeleta_real: {
    ruta: './memes/01_papeleta_naranja_real.jpg',
    etiquetaDefecto: 'PAPELETA REAL · CPCCS PUEBLOS',
  },
  meme_rifa: {
    ruta: './memes/02_meme_rifa_laposta.jpg',
    etiquetaDefecto: 'MEME VIRAL EN REDES',
  },
  meme_quien_es: {
    ruta: './memes/03_meme_quien_es_extra.png',
    etiquetaDefecto: 'REACCIÓN VIRAL · 29 NOV',
  },
  papeleta_anulada: {
    ruta: './memes/04_papeleta_anulada_x.jpg',
    etiquetaDefecto: 'VOTO NULO EN PAPELETA',
  },
  martha_cne: {
    ruta: './memes/05_martha_toapanta_cne.webp',
    etiquetaDefecto: 'INSCRIPCIÓN CNE · CANDIDATURA 56',
  },
  martha_retrato: {
    ruta: './memes/06_martha_toapanta_retrato.jpg',
    etiquetaDefecto: 'MARTHA SUSANA TOAPANTA CUASCOTA',
  },
};

function acotar01(v) {
  return Math.max(0, Math.min(1, Number(v) || 0));
}

/**
 * Precarga todas las imágenes de memes/ antes de inicializar el timeline
 * para garantizar 0 frames en blanco durante el render en Playwright.
 */
export async function precargarMemes() {
  const entradas = Object.entries(CATALOGO_MEMES);
  await Promise.all(
    entradas.map(
      ([, info]) =>
        new Promise((resolver) => {
          const img = new Image();
          img.decoding = 'sync';
          img.onload = () => {
            if (typeof img.decode === 'function') {
              img.decode().then(resolver).catch(resolver);
            } else {
              resolver();
            }
          };
          img.onerror = () => resolver();
          img.src = info.ruta;
        })
    )
  );
}

/**
 * Crea el gestor determinista de tarjetas de memes/fotos y fichas informativas 2D.
 */
export function crearVisorMemes(contenedor = document.getElementById('app')) {
  const anterior = document.getElementById('visor-memes-cpccs');
  if (anterior) anterior.remove();

  const capa = document.createElement('div');
  capa.id = 'visor-memes-cpccs';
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

  // Crear un nodo reutilizable por cada imagen del catálogo
  const tarjetas = {};
  for (const [id, info] of Object.entries(CATALOGO_MEMES)) {
    const marco = document.createElement('div');
    Object.assign(marco.style, {
      position: 'absolute',
      left: '360px',
      top: '640px',
      width: '500px',
      height: '520px',
      background: '#ffffff',
      border: '5px solid #141414',
      borderRadius: '22px',
      boxShadow: '0 14px 0 rgba(20, 20, 20, 0.28)',
      overflow: 'hidden',
      transform: 'translate(-50%, -50%) scale(0.8)',
      opacity: '0',
      display: 'none',
    });

    const contenedorImg = document.createElement('div');
    Object.assign(contenedorImg.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      background: '#f5efe6',
    });

    const img = document.createElement('img');
    img.src = info.ruta;
    img.alt = info.etiquetaDefecto;
    Object.assign(img.style, {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      objectPosition: '50% 50%',
      transformOrigin: '50% 50%',
      display: 'block',
    });
    contenedorImg.appendChild(img);
    marco.appendChild(contenedorImg);

    const etiqueta = document.createElement('div');
    etiqueta.textContent = info.etiquetaDefecto;
    Object.assign(etiqueta.style, {
      position: 'absolute',
      left: '14px',
      bottom: '14px',
      padding: '10px 16px',
      borderRadius: '12px',
      background: '#141414',
      color: '#ffffff',
      fontSize: '24px',
      fontWeight: '900',
      letterSpacing: '0.03em',
      textTransform: 'uppercase',
      border: '2.5px solid rgba(255,255,255,0.28)',
      maxWidth: 'calc(100% - 28px)',
    });
    marco.appendChild(etiqueta);

    const sello = document.createElement('div');
    Object.assign(sello.style, {
      position: 'absolute',
      right: '16px',
      top: '16px',
      padding: '10px 18px',
      borderRadius: '12px',
      background: '#e5392e',
      color: '#ffffff',
      fontSize: '28px',
      fontWeight: '900',
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
      border: '3.5px solid #141414',
      transform: 'rotate(6deg)',
      display: 'none',
    });
    marco.appendChild(sello);

    capa.appendChild(marco);
    tarjetas[id] = { marco, img, etiqueta, sello };
  }

  // Tarjeta inferior de contexto / credencial / regla legal (tipografía grande accesible para adultos mayores)
  const ficha = document.createElement('div');
  Object.assign(ficha.style, {
    position: 'absolute',
    left: '360px',
    top: '1030px',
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
    width: '76px',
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

  ficha.appendChild(fichaAcento);
  ficha.appendChild(fichaTitulo);
  ficha.appendChild(fichaSub);
  capa.appendChild(ficha);

  function ocultarTodo() {
    for (const t of Object.values(tarjetas)) {
      t.marco.style.display = 'none';
      t.marco.style.opacity = '0';
      t.sello.style.display = 'none';
    }
    ficha.style.display = 'none';
    ficha.style.opacity = '0';
  }

  /**
   * Muestra una tarjeta de imagen real/meme en el frame actual.
   */
  function mostrarTarjeta(id, opciones = {}) {
    const t = tarjetas[id];
    if (!t) return;
    const {
      x = 360,
      y = 640,
      ancho = 520,
      alto = 520,
      rotacionDeg = 0,
      escala = 1,
      opacidad = 1,
      zoomImagen = 1,
      focoX = 50,
      focoY = 50,
      ajuste = 'cover',
      etiqueta = CATALOGO_MEMES[id].etiquetaDefecto,
      mostrarEtiqueta = true,
      colorBorde = '#141414',
      sello = '',
      colorSello = '#e5392e',
      zOrden = 1,
    } = opciones;

    const op = acotar01(opacidad);
    if (op <= 0.01 || escala <= 0.02) {
      t.marco.style.display = 'none';
      t.marco.style.opacity = '0';
      return;
    }

    t.marco.style.display = 'block';
    t.marco.style.zIndex = String(zOrden);
    t.marco.style.left = `${x}px`;
    t.marco.style.top = `${y}px`;
    t.marco.style.width = `${ancho}px`;
    t.marco.style.height = `${alto}px`;
    t.marco.style.borderColor = colorBorde;
    t.marco.style.opacity = String(op);
    t.marco.style.transform = `translate(-50%, -50%) rotate(${rotacionDeg.toFixed(2)}deg) scale(${escala.toFixed(4)})`;

    t.img.style.objectFit = ajuste;
    t.img.style.objectPosition = `${focoX}% ${focoY}%`;
    t.img.style.transform = `scale(${zoomImagen.toFixed(4)})`;

    if (mostrarEtiqueta && etiqueta) {
      t.etiqueta.style.display = 'block';
      t.etiqueta.textContent = etiqueta;
    } else {
      t.etiqueta.style.display = 'none';
    }

    if (sello) {
      t.sello.style.display = 'block';
      t.sello.textContent = sello;
      t.sello.style.background = colorSello;
    } else {
      t.sello.style.display = 'none';
    }
  }

  /**
   * Helper de entrada/salida suave en un tramo de progreso [inicio, fin].
   */
  function animarTarjetaEnTramo(id, progreso, inicio, fin, opciones = {}) {
    if (progreso < inicio || progreso > fin) return;
    const dur = Math.max(0.01, fin - inicio);
    const local = acotar01((progreso - inicio) / dur);
    const ent = acotar01(local / 0.18);
    const sal = local > 0.86 ? acotar01((1 - local) / 0.14) : 1;
    const factorEscala = mezclar(0.82, 1.0, easing.easeOutBack(ent)) * mezclar(0.92, 1.0, sal);
    const opacidad = Math.min(acotar01(ent * 1.4), sal);
    const dyEntrada = mezclar(46, 0, easing.easeOutCubic(ent));

    mostrarTarjeta(id, {
      ...opciones,
      y: (opciones.y ?? 640) + dyEntrada,
      escala: (opciones.escala ?? 1) * factorEscala,
      opacidad: (opciones.opacidad ?? 1) * opacidad,
    });
  }

  /**
   * Muestra una ficha informativa limpia en la zona inferior.
   */
  function mostrarFicha({
    titulo = '',
    subtitulo = '',
    colorAcento = '#f97316',
    y = 1040,
    progreso = 1,
    ancho = 656,
  } = {}) {
    const p = acotar01(progreso);
    if (p <= 0.01 || !titulo) {
      ficha.style.display = 'none';
      ficha.style.opacity = '0';
      return;
    }
    const e = easing.easeOutCubic(p);
    ficha.style.display = 'block';
    ficha.style.width = `${ancho}px`;
    ficha.style.top = `${y + mezclar(28, 0, e)}px`;
    ficha.style.opacity = String(e);
    fichaAcento.style.background = colorAcento;
    fichaTitulo.textContent = titulo;
    fichaSub.textContent = subtitulo;
    fichaSub.style.display = subtitulo ? 'block' : 'none';
  }

  return {
    capa,
    ocultarTodo,
    mostrarTarjeta,
    animarTarjetaEnTramo,
    mostrarFicha,
  };
}
