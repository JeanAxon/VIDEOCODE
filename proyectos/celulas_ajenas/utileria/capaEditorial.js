// Capa editorial 2D compartida para celulas_ajenas (velos protectores zIndex:15, bomba segura, subtítulos karaoke y tarjetas SVG)
// 100% determinista, respeta reglas/limites_duros.json (720x1280)

export const PALETA = {
  fondoMacro: '#0B1020',
  fondoMicro: '#240A14',
  fondoMicroOscuro: '#120612',
  cian: '#00E5FF',
  dorado: '#FFD166',
  coral: '#FF3B5C',
  blanco: '#F8FAFC',
};

function limitar(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function easeOutBack(x) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const t = limitar(x, 0, 1);
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/**
 * Crea o recupera la capa editorial 2D (velos protectores + bomba + karaoke + tarjeta especial).
 * @param {object} ctx Contexto del motor VIDEOCODE
 */
export function obtenerCapaEditorial(ctx) {
  if (ctx?.objetos?.capaEditorialCelulas) return ctx.objetos.capaEditorialCelulas;

  const app = document.getElementById('app') || document.body;
  let raiz = document.getElementById('capa-editorial-celulas');
  if (raiz) raiz.remove();

  raiz = document.createElement('div');
  raiz.id = 'capa-editorial-celulas';
  Object.assign(raiz.style, {
    position: 'absolute',
    inset: '0',
    width: '720px',
    height: '1280px',
    pointerEvents: 'none',
    zIndex: '5100',
    overflow: 'hidden',
  });

  // Velos protectores superior e inferior (garantizan lectura del titular y subtítulos sobre 3D)
  const veloSup = document.createElement('div');
  Object.assign(veloSup.style, {
    position: 'absolute',
    left: '0',
    top: '0',
    width: '720px',
    height: '250px',
    zIndex: '15',
    background: 'linear-gradient(180deg, rgba(11,16,32,0.92) 0%, rgba(11,16,32,0.62) 62%, rgba(11,16,32,0) 100%)',
  });

  const veloInf = document.createElement('div');
  Object.assign(veloInf.style, {
    position: 'absolute',
    left: '0',
    top: '852px',
    width: '720px',
    height: '428px',
    zIndex: '15',
    background: 'linear-gradient(0deg, rgba(11,16,32,0.96) 0%, rgba(11,16,32,0.84) 68%, rgba(11,16,32,0) 100%)',
  });

  // Sello Bomba en banda segura y: 240..340
  const bombaWrap = document.createElement('div');
  Object.assign(bombaWrap.style, {
    position: 'absolute',
    left: '48px',
    top: '246px',
    width: '624px',
    height: '88px',
    zIndex: '25',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: '0',
    transformOrigin: 'center center',
  });

  const bombaPill = document.createElement('div');
  Object.assign(bombaPill.style, {
    padding: '10px 26px',
    borderRadius: '14px',
    fontWeight: '900',
    fontSize: '34px',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
    color: '#0B1020',
    background: PALETA.dorado,
    border: '3px solid rgba(255,255,255,0.9)',
    boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
    whiteSpace: 'nowrap',
  });
  bombaWrap.appendChild(bombaPill);

  // Contenedor de subtítulos karaoke en banda segura y: 872..960
  const subWrap = document.createElement('div');
  Object.assign(subWrap.style, {
    position: 'absolute',
    left: '50px',
    top: '874px',
    width: '620px',
    minHeight: '84px',
    zIndex: '30',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    alignContent: 'center',
    gap: '6px 10px',
    textAlign: 'center',
    lineHeight: '1.18',
  });

  // Destello policial/alerta en bordes laterales (respetando zona segura)
  const bordeAlerta = document.createElement('div');
  Object.assign(bordeAlerta.style, {
    position: 'absolute',
    inset: '0',
    zIndex: '20',
    opacity: '0',
    pointerEvents: 'none',
    boxShadow: 'inset 0 0 90px rgba(255, 59, 92, 0.75)',
  });

  // Contenedor para overlays especiales (tarjetas finales / etiquetas anatómicas)
  const extraWrap = document.createElement('div');
  Object.assign(extraWrap.style, {
    position: 'absolute',
    left: '36px',
    top: '340px',
    width: '638px',
    height: '516px',
    zIndex: '28',
    pointerEvents: 'none',
  });

  raiz.appendChild(veloSup);
  raiz.appendChild(veloInf);
  raiz.appendChild(bordeAlerta);
  raiz.appendChild(bombaWrap);
  raiz.appendChild(extraWrap);
  raiz.appendChild(subWrap);
  app.appendChild(raiz);

  let ultimoGrupoKey = '';

  const api = {
    raiz,
    extraWrap,
    fijarTemaVelo(modo = 'macro') {
      const rgb = modo === 'micro' ? '36,10,20' : modo === 'alerta' ? '32,8,18' : '11,16,32';
      veloSup.style.background = `linear-gradient(180deg, rgba(${rgb},0.94) 0%, rgba(${rgb},0.62) 64%, rgba(${rgb},0) 100%)`;
      veloInf.style.background = `linear-gradient(0deg, rgba(${rgb},0.96) 0%, rgba(${rgb},0.84) 70%, rgba(${rgb},0) 100%)`;
    },
    ocultarTodo() {
      bombaWrap.style.opacity = '0';
      bordeAlerta.style.opacity = '0';
      extraWrap.innerHTML = '';
      subWrap.innerHTML = '';
      ultimoGrupoKey = '';
    },
    mostrarBomba(texto, tLocal, tInicio, { fondo = PALETA.dorado, color = '#0B1020', duracion = 2.2 } = {}) {
      if (!texto || tLocal < tInicio || tLocal > tInicio + duracion) {
        bombaWrap.style.opacity = '0';
        return;
      }
      const pIn = limitar((tLocal - tInicio) / 0.18, 0, 1);
      const pOut = limitar((tInicio + duracion - tLocal) / 0.22, 0, 1);
      const esc = 0.72 + 0.28 * easeOutBack(pIn);
      bombaPill.textContent = texto;
      bombaPill.style.background = fondo;
      bombaPill.style.color = color;
      bombaWrap.style.opacity = String(limitar(Math.min(pIn * 2, pOut), 0, 1));
      bombaWrap.style.transform = `scale(${esc.toFixed(4)})`;
    },
    mostrarBordeForense(intensidad, tLocal) {
      if (intensidad <= 0.01) {
        bordeAlerta.style.opacity = '0';
        return;
      }
      const pulso = Math.sin(tLocal * 16) > 0;
      const color = pulso ? 'rgba(255, 59, 92, 0.78)' : 'rgba(0, 229, 255, 0.72)';
      bordeAlerta.style.boxShadow = `inset 0 0 84px ${color}`;
      bordeAlerta.style.opacity = String(limitar(intensidad, 0, 1));
    },
    mostrarBordeRojo(intensidad) {
      if (intensidad <= 0.01) {
        bordeAlerta.style.opacity = '0';
        return;
      }
      bordeAlerta.style.boxShadow = 'inset 0 0 96px rgba(255, 59, 92, 0.85)';
      bordeAlerta.style.opacity = String(limitar(intensidad, 0, 1));
    },
    mostrarKaraoke(anclaBeat, tLocal) {
      const palabras = anclaBeat?.palabras || [];
      if (!palabras.length) {
        subWrap.innerHTML = '';
        return;
      }
      // Agrupar en bloques de 4 palabras para lectura ultrarrápida (<= 2 líneas en 620 px)
      const TAM = 4;
      let idxActivo = 0;
      for (let i = 0; i < palabras.length; i++) {
        if (tLocal >= palabras[i].t0) idxActivo = i;
      }
      const bloqueIdx = Math.floor(idxActivo / TAM);
      const ini = bloqueIdx * TAM;
      const fin = Math.min(palabras.length, ini + TAM);
      const grupoKey = `${anclaBeat.titular || ''}:${ini}-${fin}:${idxActivo}`;
      if (grupoKey === ultimoGrupoKey) return;
      ultimoGrupoKey = grupoKey;

      const frag = document.createDocumentFragment();
      for (let i = ini; i < fin; i++) {
        const p = palabras[i];
        const activa = i === idxActivo;
        const pasada = i < idxActivo;
        const span = document.createElement('span');
        span.textContent = p.txt;
        Object.assign(span.style, {
          fontSize: activa ? '40px' : '36px',
          fontWeight: '900',
          padding: activa ? '4px 12px' : '2px 6px',
          borderRadius: '10px',
          color: activa ? '#0B1020' : pasada ? '#E2E8F0' : 'rgba(248,250,252,0.72)',
          background: activa ? PALETA.dorado : 'rgba(11,16,32,0.52)',
          textShadow: activa ? 'none' : '0 3px 10px rgba(0,0,0,0.9)',
        });
        frag.appendChild(span);
      }
      subWrap.innerHTML = '';
      subWrap.appendChild(frag);
    },
    fijarHtmlExtra(html) {
      extraWrap.innerHTML = html || '';
    },
  };

  if (ctx?.objetos) ctx.objetos.capaEditorialCelulas = api;
  return api;
}
