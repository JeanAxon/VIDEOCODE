// Al pedir un tema, en cualquier modo: lee los reportes de Facebook que el dueño haya dejado y avisa de lo que se puede actualizar. 0 tokens.
// Solo trabaja si hay un reporte nuevo. Las capturas las tiene que leer Claude (skill vc-aprender), así que aquí solo se cuentan.
// Un fallo se dice, pero nunca frena el video.
import fs from 'node:fs';
import path from 'node:path';
import { apartarQuietos } from './cola.mjs';
import { RAIZ, actualizarLazo, calcularLazo, escribir, leerJson } from './lazo.mjs';
import { listarRendimiento } from './aprendizajes.mjs';
import { preparar, refrescarCsv } from './rendimiento.mjs';

const DIA_MS = 86_400_000;
const nombres = (ids) => `${ids.slice(0, 3).join(', ')}${ids.length > 3 ? ` y ${ids.length - 3} más` : ''}`;

function reportes(raiz) {
  const dir = path.join(raiz, 'Reportes de rendimiento');
  if (!fs.existsSync(dir)) return [];
  const csv = fs.readdirSync(dir).filter((n) => /\.csv$/i.test(n)).sort().map((n) => path.join(dir, n));
  // Lo que el dueño confirma sobre un reel también obliga a releer.
  const enlaces = ['reglas/publicaciones_proyecto.json', 'salida/_rendimientos_enlaces.json'].map((f) => path.join(raiz, f)).filter((f) => fs.existsSync(f));
  return csv.length ? [...csv, ...enlaces].map((f) => {
    const e = fs.statSync(f);
    return `${path.basename(f)}|${e.size}|${Math.round(e.mtimeMs)}`;
  }) : [];
}

/** Devuelve las líneas para el dueño (vacío si no hay nada que decir) y la orden de mejora. */
export function ponerAlDia({ raiz = RAIZ, refrescar = refrescarCsv, ahora = Date.now() } = {}) {
  const lineas = [];
  try {
    const marca = path.join(raiz, 'salida', '_aprendizaje', 'reportes_leidos.json');
    const hay = reportes(raiz);
    let nuevos = leerJson(marca)?.sinReconocer || [];
    if (hay.length && JSON.stringify(leerJson(marca)?.reportes) !== JSON.stringify(hay)) {
      if (refrescar()) {
        actualizarLazo(raiz);
        nuevos = listarRendimiento(raiz).filas.filter((f) => f.porConfirmar).map((f) => ({ reel: f.idPublicacion, titulo: f.titulo.replace(/#\S+/g, '').replace(/\s+/g, ' ').trim().slice(0, 60), sugerido: f.sugerido }));
        escribir(marca, { reportes: hay, sinReconocer: nuevos });
        lineas.push('Leí lo nuevo de los reportes de Facebook.');
      } else lineas.push('No pude leer el reporte nuevo de Facebook: sigo con los datos anteriores.');
    }
    if (nuevos.length) lineas.push(`No reconozco ${nuevos.length} reel(s) y no los cuento hasta que me digas si los hiciste fuera o de qué video son: ${nuevos.slice(0, 5).map((n) => `«${n.titulo}» (${n.reel}${n.sugerido ? `, se parece a ${n.sugerido}` : ''})`).join('; ')}${nuevos.length > 5 ? `; y ${nuevos.length - 5} más` : ''}. Se anota con npm run rendimiento -- --reconocer=<reel>=fuera|<proyecto> --confirmado-en-chat.`);
    const quietos = apartarQuietos(raiz, ahora);
    if (quietos.length) {
      actualizarLazo(raiz);
      lineas.push(`Pasé a pruebas ${nombres(quietos)}: llevaban días sin publicarse ni cambiar.`);
    }
    const { videos, pid, config } = calcularLazo(raiz);
    const capturas = [...new Set(preparar(raiz).map((v) => v.proyecto))];
    if (capturas.length) lineas.push(`Hay capturas sin leer de ${nombres(capturas)}. Si quieres que cuenten, pide «lee las capturas».`);
    const faltan = videos.filter((v) => !v.medido && v.publicadoMs !== null && !capturas.includes(v.id)
      && ahora - v.publicadoMs >= config.diaEstable * DIA_MS && ahora - v.publicadoMs < 30 * DIA_MS).map((v) => v.id).reverse();
    // Tienen datos, pero de antes del Día 7: no es que falten, es que ya se pueden actualizar.
    if (faltan.length) lineas.push(`Hay datos de ${nombres(faltan)}, pero son de antes de cumplir ${config.diaEstable} días. Cuando descargues otro reporte de Facebook, se actualizan solos; no urge.`);
    return { lineas, orden: pid.orden };
  } catch (e) {
    return { lineas: [...lineas, `No pude revisar los datos de rendimiento (${e.message}).`], orden: '' };
  }
}

/** Lo que se imprime al pedir un tema. */
export function decirAlDia(opciones) {
  const { lineas, orden } = ponerAlDia(opciones);
  if (lineas.length) console.log(`[datos] Para el dueño: ${lineas.join(' ')}`);
  return orden;
}
