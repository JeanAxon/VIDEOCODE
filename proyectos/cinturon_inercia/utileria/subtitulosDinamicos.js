import guion from '../guion.json';
import { ANCLAS } from './anclasPalabras.js';

const PALABRAS_ALERTA = new Set([
  'PERO', 'NO', 'CLIC', '¡CLIC', 'INERCIA', 'CERO', 'TRABA', 'FRENA', 'FRENAS',
  'GOLPE', 'CHOQUE', 'CENTRÍFUGA', 'GRAVEDAD', 'FELICIDADES', 'ELECTRICIDAD',
  'BATERÍA', 'CHIP', 'CABLE', 'INSTANTÁNEO', 'FÍSICA', 'SUBIDA',
]);

function limpiarClave(p) {
  return String(p || '')
    .toUpperCase()
    .replace(/[.,;:!?¡¿"'()]/g, '')
    .trim();
}

/**
 * Divide el texto de un beat en grupos cortos de 3 palabras (estilo portada viral legible)
 * y calcula tiempos deterministas ponderados por longitud de sílabas dentro de la ventana útil del beat.
 */
function construirBloquesPorBeat(beatGuion, duracionBeat) {
  const texto = String(beatGuion?.texto || '').trim();
  if (!texto) return [];
  const palabras = texto.split(/\s+/).filter(Boolean);
  const pre = beatGuion.pausaPreSeg ?? 0.08;
  const post = beatGuion.pausaPostSeg ?? 0.30;
  const tIni = pre;
  const tUtil = Math.max(0.8, duracionBeat - pre - post);

  // Ponderación proporcional a caracteres (+2 por palabra para respiración)
  const pesos = palabras.map((w) => Math.max(2, w.length + 2));
  const suma = pesos.reduce((a, b) => a + b, 0);

  let cursor = tIni;
  const items = palabras.map((textoPalabra, idx) => {
    const dur = (pesos[idx] / suma) * tUtil;
    const item = {
      texto: textoPalabra,
      clave: limpiarClave(textoPalabra),
      inicio: cursor,
      fin: cursor + dur,
    };
    cursor += dur;
    return item;
  });

  // Agrupar en bloques de 3 palabras (o 2 al final para evitar huérfanas)
  const bloques = [];
  for (let i = 0; i < items.length; i += 3) {
    const grupo = items.slice(i, i + 3);
    bloques.push({
      inicio: grupo[0].inicio,
      fin: grupo[grupo.length - 1].fin,
      palabras: grupo,
    });
  }
  return bloques;
}

/**
 * Crea la capa DOM determinista de subtítulos karaoke dinámicos de estudio (720x1280).
 * Cada frame luce como una portada llamativa: tipografía Black 900, contorno tinta #141414,
 * sombra sólida editorial y pop elástico en la palabra activa.
 */
export function crearSubtitulosDinamicos(contenedor) {
  const capa = document.createElement('div');
  capa.id = 'subtitulos-dinamicos-videocode';
  Object.assign(capa.style, {
    position: 'absolute',
    left: '36px',
    right: '36px',
    bottom: '190px',
    zIndex: '45',
    pointerEvents: 'none',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px 14px',
    textAlign: 'center',
  });
  contenedor.appendChild(capa);

  // Mapa rápido idBeat -> datos de guion y tiempos acumulados exactos desde ANCLAS
  const mapaGuion = new Map();
  const mapaInicioBeat = new Map();
  let tAcum = 0;
  for (const b of guion.beats || []) {
    mapaGuion.set(b.id, b);
    mapaInicioBeat.set(b.id, tAcum);
    const durAncla = ANCLAS?.[b.id]?.duracion;
    tAcum += Number(durAncla || 6.0);
  }
  const cacheBloques = new Map();

  function obtenerBloques(idBeat, duracionBeat) {
    const claveCache = `${idBeat}_${duracionBeat.toFixed(3)}`;
    if (cacheBloques.has(claveCache)) return cacheBloques.get(claveCache);

    let bloques = [];
    const anclaBeat = ANCLAS && ANCLAS[idBeat];
    if (anclaBeat && Array.isArray(anclaBeat.palabras) && anclaBeat.palabras.length > 0) {
      const items = anclaBeat.palabras.map((w) => ({
        texto: w.txt || '',
        clave: limpiarClave(w.txt || ''),
        inicio: Number(w.t0 ?? 0),
        fin: Number(w.t1 ?? 0.3),
      }));
      for (let i = 0; i < items.length; i += 3) {
        const grupo = items.slice(i, i + 3);
        bloques.push({
          inicio: grupo[0].inicio,
          fin: grupo[grupo.length - 1].fin,
          palabras: grupo,
        });
      }
    } else {
      bloques = construirBloquesPorBeat(mapaGuion.get(idBeat), duracionBeat);
    }
    cacheBloques.set(claveCache, bloques);
    return bloques;
  }

  let ultimoHtml = '';

  function actualizar(idBeat, tLocal, duracionBeat) {
    if (!idBeat) return;
    const durReal = duracionBeat || Number(ANCLAS?.[idBeat]?.duracion || 6.0);
    const tLoc = typeof tLocal === 'number' && !Number.isNaN(tLocal)
      ? tLocal
      : 0;
    const bloques = obtenerBloques(idBeat, durReal);
    if (!bloques.length) {
      if (ultimoHtml !== '') {
        capa.innerHTML = '';
        ultimoHtml = '';
      }
      return;
    }

    // Buscar el bloque activo en tLoc
    let bloqueActivo = bloques.find((b) => tLoc >= b.inicio - 0.04 && tLoc <= b.fin + 0.08);
    if (!bloqueActivo) {
      bloqueActivo = tLoc < bloques[0].inicio ? bloques[0] : bloques[bloques.length - 1];
    }

    const dtBloque = Math.max(0, tLoc - bloqueActivo.inicio);
    const pEnt = Math.min(1, dtBloque / 0.10);
    const escBloque = 0.90 + 0.10 * (1 - Math.pow(1 - pEnt, 3));

    const spans = bloqueActivo.palabras.map((p) => {
      const activa = tLoc >= p.inicio - 0.02 && tLoc <= p.fin + 0.03;
      const esAlerta = PALABRAS_ALERTA.has(p.clave);
      const dtPal = Math.max(0, tLoc - p.inicio);
      const pop = activa ? 1.12 - 0.04 * Math.min(1, dtPal / 0.12) : 1.0;

      const color = activa
        ? (esAlerta ? '#FF473E' : '#FFE14D')
        : '#FFFFFF';

      const fondo = activa
        ? 'rgba(20, 20, 20, 0.90)'
        : 'rgba(20, 20, 20, 0.58)';

      return `<span style="
        display:inline-block;
        font-family:'Montserrat','Bahnschrift','Futura Md BT','Segoe UI',sans-serif;
        font-weight:900;
        font-size:38px;
        line-height:1.05;
        letter-spacing:0.02em;
        text-transform:uppercase;
        color:${color};
        background:${fondo};
        padding:6px 14px;
        border-radius:12px;
        border:2.5px solid #141414;
        box-shadow:0 5px 0 #141414;
        transform:scale(${pop.toFixed(3)});
        text-shadow:0 2px 0 #141414;
      ">${p.texto}</span>`;
    });

    const html = `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px 10px;transform:scale(${escBloque.toFixed(3)});">${spans.join('')}</div>`;
    if (html !== ultimoHtml) {
      capa.innerHTML = html;
      ultimoHtml = html;
    }
  }

  function actualizarPorTiempoGlobal(idBeat, tGlobal) {
    if (!idBeat) return;
    const tIni = mapaInicioBeat.get(idBeat) ?? 0;
    const dur = Number(ANCLAS?.[idBeat]?.duracion || 6.0);
    actualizar(idBeat, Math.max(0, tGlobal - tIni), dur);
  }

  return { capa, actualizar, actualizarPorTiempoGlobal };
}
