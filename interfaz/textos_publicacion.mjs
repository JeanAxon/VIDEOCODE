// Saca de publicacion.md lo único que el dueño necesita al publicar: título, texto y primer comentario de cada red.

const RED = /^(?:\d+\.\s*)?(Facebook|TikTok|YouTube|Instagram)/i;
const NOMBRES = { facebook: 'Facebook', tiktok: 'TikTok', youtube: 'YouTube', instagram: 'Instagram' };

function tipoDe(encabezado) {
  if (/^comentario/i.test(encabezado)) return 'Primer comentario';
  if (/^t[ií]tulo/i.test(encabezado)) return 'Título';
  if (/^(descripci[oó]n|texto|copy)/i.test(encabezado)) return 'Texto';
  return null;
}

/** Si el autor puso recuadros ```text, vale solo lo de dentro; si no, el texto tal cual sin marcas de cita. */
function limpiar(lineas) {
  const crudo = lineas.join('\n');
  const recuadro = /```\w*\n([\s\S]*?)```/.exec(crudo);
  if (recuadro) return recuadro[1].trim();
  const cita = lineas.filter((l) => /^\s*>/.test(l));
  // Con una cita, el texto es la primera; lo que la rodea son notas de producción.
  const primera = lineas.find((l) => l.trim()) || '';
  if (cita.length && (/^\s*>/.test(primera) || /:\**\s*$/.test(primera))) {
    const inicio = lineas.findIndex((l) => /^\s*>/.test(l));
    const fin = lineas.findIndex((l, i) => i > inicio && !/^\s*>/.test(l));
    return lineas.slice(inicio, fin < 0 ? undefined : fin).map((l) => l.replace(/^\s*>\s?/, '')).join('\n').trim();
  }
  return crudo.replace(/\*\*|`/g, '').trim();
}

/** Notas internas («Beat 07») y títulos recortados («…»): publicarlos tal cual sería un error, así que no se ofrecen. */
const sirve = ({ tipo, texto }) => texto && !/\bbeats?\s*\d/i.test(texto) && !(tipo === 'Título' && /…$/.test(texto));

/** @returns {{red:string, partes:{tipo:string, texto:string}[]}[]} */
export function leerTextos(md) {
  const redes = [];
  let red = null, parte = null, enRecuadro = false;
  const abrir = (tipo) => { parte = tipo && red ? { tipo, lineas: [] } : null; if (parte) red.partes.push(parte); };
  for (const linea of md.replace(/\r/g, '').split('\n')) {
    if (/^\s*```/.test(linea)) enRecuadro = !enRecuadro;
    const titulo = !enRecuadro && /^(#{2,3})\s+(.*)$/.exec(linea);
    if (titulo) {
      const [, nivel, texto] = titulo;
      const nombre = nivel === '##' && RED.exec(texto);
      if (nombre) { red = { red: NOMBRES[nombre[1].toLowerCase()], partes: [] }; redes.push(red); parte = null; continue; }
      // Paquete corto: los mismos textos para todas las redes, sin apartado propio.
      if (nivel === '##' && tipoDe(texto)) { red = redes.find((r) => r.red === 'Todas las redes') || red; if (red?.red !== 'Todas las redes') { red = { red: 'Todas las redes', partes: [] }; redes.push(red); } } else if (nivel === '##') red = null;
      abrir(tipoDe(texto));
    } else if (!enRecuadro && /^-{3,}\s*$/.test(linea)) parte = null;
    else parte?.lineas.push(linea);
  }
  return redes.map((r) => ({ red: r.red, partes: r.partes.map((p) => ({ tipo: p.tipo, texto: limpiar(p.lineas) })).filter(sirve) })).filter((r) => r.partes.length);
}
