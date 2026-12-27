#!/usr/bin/env node
// Genera el paquete de publicación multired (`proyectos/<id>/publicacion.md`)
// a partir de `proyecto.json`, `guion.json`, `audio_tiempos.json` y el calendario editorial.
//
// Uso:
//   npm run paquete:publicacion -- --proyecto=<id>
//   npm run paquete:publicacion -- --proyecto=<id> --fecha=YYYY-MM-DD --forzar
//   npm run paquete:publicacion -- --proyecto=<id> --stdout

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { exigirOficial } from './pruebas.mjs';
import { cargarLimitesDuros, evaluarQaPublicacion, registrarUsoForzar } from './limites_duros.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ_REPO = path.resolve(__dirname, '..');

function parsearArgs(argv) {
  const args = { proyecto: null, fecha: null, forzar: false, forzarQa: false, stdout: false, ayuda: false };
  for (const a of argv) {
    if (a === '--forzar') args.forzar = true;
    else if (a === '--forzar-qa') args.forzarQa = true;
    else if (a === '--stdout') args.stdout = true;
    else if (a === '--ayuda' || a === '-h' || a === '--help') args.ayuda = true;
    else if (a.startsWith('--proyecto=')) args.proyecto = a.slice('--proyecto='.length).trim();
    else if (a.startsWith('--fecha=')) args.fecha = a.slice('--fecha='.length).trim();
  }
  return args;
}

function leerJsonSeguro(ruta) {
  if (!fs.existsSync(ruta)) return null;
  try {
    return JSON.parse(fs.readFileSync(ruta, 'utf8'));
  } catch {
    return null;
  }
}

function contarPalabras(texto) {
  if (!texto || typeof texto !== 'string') return 0;
  return texto.trim().split(/\s+/).filter(Boolean).length;
}

function truncar(texto, max) {
  const limpio = String(texto || '').replace(/\s+/g, ' ').trim();
  if (limpio.length <= max) return limpio;
  return `${limpio.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

function extraerTitularBase(proyecto, guion, idProyecto) {
  if (proyecto?.titulo && String(proyecto.titulo).trim()) return String(proyecto.titulo).trim();
  const primerBeat = guion?.beats?.[0];
  if (primerBeat?.titularSugerido && String(primerBeat.titularSugerido).trim()) {
    return String(primerBeat.titularSugerido).trim();
  }
  return idProyecto.replace(/_/g, ' ');
}

function resumirBeatsClave(beats) {
  if (!Array.isArray(beats) || beats.length === 0) return [];
  const indices = new Set([0]);
  if (beats.length >= 3) indices.add(Math.floor(beats.length * 0.35));
  if (beats.length >= 4) indices.add(Math.floor(beats.length * 0.65));
  if (beats.length >= 2) indices.add(beats.length - 1);
  return [...indices]
    .sort((a, b) => a - b)
    .map((idx) => ({
      indice: idx + 1,
      id: beats[idx]?.id || `beat_${String(idx + 1).padStart(2, '0')}`,
      titular: String(beats[idx]?.titularSugerido || '').trim(),
      texto: String(beats[idx]?.texto || '').trim(),
    }));
}

function buscarInfoCalendario(idProyecto, fechaSolicitada) {
  const rutaCal = path.join(RAIZ_REPO, 'salida', '_calendario_publicacion.json');
  const cal = leerJsonSeguro(rutaCal);
  const publicaciones = Array.isArray(cal?.publicaciones) ? cal.publicaciones : [];
  const propia = publicaciones.find((p) => p?.proyecto === idProyecto) || null;
  const fechaObjetivo = fechaSolicitada || propia?.fecha || null;
  const mismoDia = fechaObjetivo
    ? publicaciones.filter((p) => p?.fecha === fechaObjetivo && p?.proyecto !== idProyecto)
    : [];
  return {
    fechaPlanificada: propia?.fecha || null,
    fechaObjetivo,
    conflictoMismoDia: mismoDia.map((p) => p.proyecto),
  };
}

function construirMarkdown({
  idProyecto,
  proyecto,
  guion,
  tiemposAudio,
  qaCompleto,
  qaGuionAudio,
  compuertaQa,
  mp4Existe,
  mezclaProExiste,
  frame0Existe,
  calendario,
}) {
  const beats = Array.isArray(guion?.beats) ? guion.beats : [];
  const palabrasTotales = beats.reduce((acc, b) => acc + contarPalabras(b?.texto), 0);
  const duracionSeg = Number(tiemposAudio?.duracionTotalSeg || tiemposAudio?.duracion_total_seg || 0);
  const titularBase = extraerTitularBase(proyecto, guion, idProyecto);
  const ganchoBeat01 = String(beats[0]?.texto || '').trim();
  const cierreUltimoBeat = String(beats[beats.length - 1]?.texto || '').trim();

  const ideaCentral = String(proyecto?.ideaCentral || '').trim()
    || '[COMPLETAR: 1 frase con la idea central del video]';
  const promesa = String(proyecto?.descripcionPublicacion?.promesa || '').trim()
    || ganchoBeat01
    || '[COMPLETAR: promesa concreta del video en 1 línea]';
  const avisoLegal = String(proyecto?.descripcionPublicacion?.avisoLegal || '').trim()
    || 'Contenido informativo y educativo. No constituye asesoría legal, financiera ni profesional; verifica la normativa vigente en tu país.';
  const disparadorComentarios = String(proyecto?.rubricaEngagement?.disparadorComentarios || '').trim()
    || '[COMPLETAR: brecha por país, dilema A vs B o experiencia cotidiana para activar respuestas reales]';
  const razonCompartir = String(proyecto?.rubricaEngagement?.razonCompartir || '').trim()
    || 'Envíaselo a alguien de tu familia o pareja antes de que le pase.';

  // `disparadorComentarios` y `razonCompartir` son notas internas («Beat 7: ...»). Si el video trae su comentario ya
  // escrito, se publica ese, y para invitar a compartir se usa la frase final de la voz.
  const comentario = String(proyecto?.comentarioFijado || '').trim() || disparadorComentarios;
  const invitacion = proyecto?.comentarioFijado && cierreUltimoBeat ? cierreUltimoBeat : razonCompartir;
  const escucha = proyecto?.lecturaEnFrioRevision?.metodo === 'delegado' ? 'nadie la ha escuchado ni ha leído el guion todavía' : 'escucha humana aprobada';

  const beatsClave = resumirBeatsClave(beats);
  const tituloShorts = truncar(titularBase, 70);
  const estadoQa1 = qaGuionAudio?.resumen?.estado_general || 'sin ejecutar';
  const estadoQa2 = qaCompleto?.resumen?.estado_general || 'sin ejecutar';

  const lineaCalendario = calendario.fechaPlanificada
    ? `Planificado para \`${calendario.fechaPlanificada}\``
    : calendario.fechaObjetivo
      ? `Sin planificar aún (fecha objetivo sugerida: \`${calendario.fechaObjetivo}\` — ejecuta \`npm run calendario -- --planificar=${idProyecto} --fecha=${calendario.fechaObjetivo}\`)`
      : `Sin fecha asignada (ejecuta \`npm run calendario -- --planificar=${idProyecto} --fecha=YYYY-MM-DD\`)`;

  const alertaCalendario = calendario.conflictoMismoDia.length > 0
    ? `\n> [!WARNING]\n> Conflicto de cadencia (máx. 1 Reel/día): la fecha \`${calendario.fechaObjetivo}\` ya tiene asignado(s): ${calendario.conflictoMismoDia.map((p) => `\`${p}\``).join(', ')}.\n`
    : '';

  const bulletsClave = beatsClave
    .map((b) => `- **${b.titular || b.id}:** ${truncar(b.texto, 160)}`)
    .join('\n');

  const laminasCarrusel = beatsClave
    .map((b, i) => `${i + 1}. **Lámina ${i + 1} (${b.titular || b.id}):** ${truncar(b.texto, 140)}`)
    .join('\n');

  return `# Paquete de publicación multired — \`${idProyecto}\`

> Generado desde \`proyectos/${idProyecto}/guion.json\` y \`proyecto.json\`.
> Afina cada bloque siguiendo las skills \`voz-canal\` y \`distribucion-multired\` antes de subir.
${alertaCalendario}
## 1. Ficha y checklist pre-publicación

| Campo | Valor |
|---|---|
| Proyecto | \`${idProyecto}\` |
| Titular base | ${titularBase} |
| Beats / Palabras | ${beats.length} beats · ${palabrasTotales} palabras |
| Duración medida | ${duracionSeg > 0 ? `${duracionSeg.toFixed(1)} s` : 'Pendiente (`npm run audio`)'} |
| Calendario editorial (máx. 1/día) | ${lineaCalendario} |
| Compuerta 1 (guion/audio) | \`${estadoQa1}\` |
| QA completo | \`${estadoQa2}\` |
| Compuerta de publicación (\`qaPublicacion\`) | ${compuertaQa.ok ? '`superada`' : `\`forzada\`: ${truncar(compuertaQa.motivos.join(' · '), 160)}`} |

- [${mp4Existe ? 'x' : ' '}] Video final generado (\`salida/${idProyecto}/${idProyecto}.mp4\`)
- [${mezclaProExiste ? 'x' : ' '}] Mezcla masterizada (\`salida/${idProyecto}/mezcla_pro.wav\`) · ${escucha}
- [${frame0Existe ? 'x' : ' '}] Portada verificada (\`salida/${idProyecto}/frame_0.png\` sin iris negro ni texto cortado)
- [${calendario.fechaPlanificada ? 'x' : ' '}] Fecha reservada en calendario editorial (1 publicación/día)
- [ ] Comentario fijado copiado y listo para publicar en el **minuto 1**

**Idea central:** ${ideaCentral}
**Motivo para compartir:** ${razonCompartir}

---

## 2. Facebook Reels (prioridad principal)

### Descripción
${promesa}

${invitacion}

${avisoLegal}

#finanzaspersonales #datoutil #vidacotidiana

### Comentario fijado (publicar en el minuto 1)
> ${comentario}

---

## 3. TikTok

### Copy (SEO directo, 1–2 líneas)
${truncar(promesa, 150)}

#datoutil #finanzas #aprendeentiktok #sabiasque

### Comentario fijado
> ${comentario}

---

## 4. YouTube Shorts

### Título (≤ 70 caracteres recomendado)
${tituloShorts}

### Descripción
${promesa}

Puntos clave del video:
${bulletsClave}

${avisoLegal}

#shorts #datoutil

### Comentario fijado
> ${comentario}

---

## 5. Instagram Reels

### Copy
${promesa}

Lo que conviene recordar:
${bulletsClave}

${invitacion}

${avisoLegal}

#datoutil #finanzaspersonales #reelseducativos

---

## 6. Piezas derivadas (reutilización de texto y carrusel)

### Post corto (Facebook / Threads / X)
${ganchoBeat01}

${ideaCentral}

${cierreUltimoBeat || razonCompartir}

${comentario}

### Esqueleto de carrusel
${laminasCarrusel}
${beatsClave.length + 1}. **Lámina final (Cierre compartible):** ${invitacion}
`;
}

function main() {
  const args = parsearArgs(process.argv.slice(2));
  if (args.ayuda || !args.proyecto) {
    console.log('Uso: npm run paquete:publicacion -- --proyecto=<id> [--fecha=YYYY-MM-DD] [--forzar] [--forzar-qa] [--stdout]');
    process.exit(args.ayuda ? 0 : 1);
  }

  const idProyecto = args.proyecto;
  exigirOficial(idProyecto);
  const dirProyecto = path.join(RAIZ_REPO, 'proyectos', idProyecto);
  const rutaGuion = path.join(dirProyecto, 'guion.json');
  const rutaProyecto = path.join(dirProyecto, 'proyecto.json');
  const rutaSalida = path.join(dirProyecto, 'publicacion.md');

  if (!fs.existsSync(dirProyecto)) {
    console.error(`Error: no existe el proyecto "${idProyecto}" en ${dirProyecto}`);
    process.exit(1);
  }

  const guion = leerJsonSeguro(rutaGuion);
  if (!guion) {
    console.error(`Error: no se pudo leer ${rutaGuion}. Compila o crea guion.json primero.`);
    process.exit(1);
  }

  const proyecto = leerJsonSeguro(rutaProyecto) || {};
  const dirSalida = path.join(RAIZ_REPO, 'salida', idProyecto);
  const tiemposAudio = leerJsonSeguro(path.join(dirSalida, 'audio_tiempos.json'));
  const qaCompleto = leerJsonSeguro(path.join(dirSalida, 'qa_resultados.json'));
  const qaGuionAudio = leerJsonSeguro(path.join(dirSalida, 'qa_guion_audio.json'));

  const compuertaQa = evaluarQaPublicacion({ qa: qaCompleto, limites: cargarLimitesDuros(), proyecto: idProyecto });
  if (!compuertaQa.ok) {
    if (!args.forzarQa) {
      console.error(`Compuerta de publicación NO superada (qaPublicacion) para "${idProyecto}":`);
      for (const motivo of compuertaQa.motivos) console.error(`  - ${motivo}`);
      console.error('Corrige el QA o usa --forzar-qa (queda registrado en salida/_agente/forzados.jsonl).');
      process.exit(1);
    }
    registrarUsoForzar({
      comando: 'paquete:publicacion --forzar-qa',
      proyecto: idProyecto,
      motivos: compuertaQa.motivos,
    });
    console.warn(`Aviso: compuerta qaPublicacion forzada (${compuertaQa.motivos.length} motivo(s)); registrada para auditoría.`);
  }

  const mp4Existe = fs.existsSync(path.join(dirSalida, `${idProyecto}.mp4`));
  const mezclaProExiste = fs.existsSync(path.join(dirSalida, 'mezcla_pro.wav'));
  const frame0Existe = fs.existsSync(path.join(dirSalida, 'frame_0.png'));
  const calendario = buscarInfoCalendario(idProyecto, args.fecha);

  const contenido = construirMarkdown({
    idProyecto,
    proyecto,
    guion,
    tiemposAudio,
    qaCompleto,
    qaGuionAudio,
    compuertaQa,
    mp4Existe,
    mezclaProExiste,
    frame0Existe,
    calendario,
  });

  if (args.stdout) {
    process.stdout.write(contenido);
    return;
  }

  if (fs.existsSync(rutaSalida) && !args.forzar) {
    console.error(`Ya existe ${rutaSalida}. Usa --forzar para sobrescribir o --stdout para previsualizar.`);
    process.exit(1);
  }

  fs.writeFileSync(rutaSalida, contenido, 'utf8');
  console.log(`Paquete de publicación generado en: proyectos/${idProyecto}/publicacion.md`);
  if (calendario.conflictoMismoDia.length > 0) {
    console.warn(`Aviso: la fecha ${calendario.fechaObjetivo} ya tiene publicación (${calendario.conflictoMismoDia.join(', ')}).`);
  }
}

main();
