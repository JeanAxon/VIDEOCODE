// Lo que todo guion nuevo debe saber antes de escribirse, igual en todos los modos (0 tokens): las lecciones del canal
// (reglas/lecciones_guion.md) y el guion entero del video que manda copiar el lazo, para no tener que abrir otro proyecto.
import fs from 'node:fs';
import path from 'node:path';

const leer = (ruta) => { try { return fs.readFileSync(ruta, 'utf8'); } catch { return ''; } };

/** Las frases que se dijeron en un video, una por parte. Vacío si no se conserva su guion. */
export function guionDe(raiz, id) {
  for (const archivo of ['directo.json', 'guion.json']) {
    let d;
    try { d = JSON.parse(leer(path.join(raiz, 'proyectos', id, archivo))); } catch { continue; }
    const partes = (d.partes || d.beats || []).map((p) => String(p.texto || p.voz || '').replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
    if (partes.length) return partes;
  }
  return [];
}

export function textoLecciones(raiz, formula = null) {
  const lecciones = leer(path.join(raiz, 'reglas', 'lecciones_guion.md')).trim();
  const partes = formula ? guionDe(raiz, formula) : [];
  return [
    lecciones && `Lecciones del canal (valen en todos los modos):\n${lecciones}`,
    partes.length && `Guion del video a copiar, \`${formula}\`. Copia su estructura (cómo abre, cuándo gira, cómo cierra), no su tema ni sus frases:\n${partes.map((t, i) => `${i + 1}. ${t}`).join('\n')}`,
  ].filter(Boolean).join('\n\n');
}
