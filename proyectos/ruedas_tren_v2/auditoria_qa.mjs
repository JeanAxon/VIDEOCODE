// Auditoría automática de las 15 puertas de QA de FORMULA_STUPY_DOO.md
// Compara ruedas_tren (v1) vs ruedas_tren_v2 (v2)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..', '..');

function leerJsonOpcional(ruta) {
  if (!fs.existsSync(ruta)) return null;
  return JSON.parse(fs.readFileSync(ruta, 'utf8').replace(/^\uFEFF/, ''));
}

function medirImagenPreview(rutaPng) {
  if (!fs.existsSync(rutaPng)) return null;
  const py =
    process.env.VIDEOCODE_PYTHON_TTS ||
    path.join(RAIZ, '.venv_qwen3', 'Scripts', 'python.exe');
  const script = `
import sys, json
from PIL import Image
import numpy as np
img = Image.open(sys.argv[1]).convert('RGB')
arr = np.asarray(img, dtype=np.float32) / 255.0
r, g, b = arr[:,:,0], arr[:,:,1], arr[:,:,2]
luma = 0.299 * r + 0.587 * g + 0.114 * b
cmax = np.max(arr, axis=2)
cmin = np.min(arr, axis=2)
sat = np.where(cmax > 1e-6, (cmax - cmin) / np.maximum(cmax, 1e-6), 0.0)
print(json.dumps({
  "brillo": round(float(np.mean(luma)), 4),
  "contraste": round(float(np.std(luma)), 4),
  "saturacion": round(float(np.mean(sat)), 4)
}))
`;
  const res = spawnSync(py, ['-c', script, rutaPng], { encoding: 'utf8', windowsHide: true });
  if (res.status !== 0) return null;
  try {
    return JSON.parse(res.stdout.trim().split(/\r?\n/).pop());
  } catch {
    return null;
  }
}

function evaluarProyecto(id) {
  const guion = leerJsonOpcional(path.join(RAIZ, 'proyectos', id, 'guion.json'));
  const proyecto = leerJsonOpcional(path.join(RAIZ, 'proyectos', id, 'proyecto.json'));
  const tiempos = leerJsonOpcional(path.join(RAIZ, 'salida', id, 'audio_tiempos.json'));
  const visual = medirImagenPreview(path.join(RAIZ, 'salida', id, 'preview.png'));

  const beats = guion?.beats || [];
  const textoCompleto = beats.map((b) => b.texto || '').join(' ');
  const palabrasArr = textoCompleto.trim().split(/\s+/).filter(Boolean);
  const frasesArr = textoCompleto.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
  const palabras = palabrasArr.length;
  const frases = Math.max(1, frasesArr.length);
  const palabrasPorFrase = palabras / frases;

  const duracionSeg = tiempos?.duracionTotalSeg ?? proyecto?.duracionSeg ?? 0;
  const minutos = duracionSeg > 0 ? duracionSeg / 60 : 1;
  const wpm = palabras / minutos;

  const pausas = beats.map((b) => (Number(b.pausaPreSeg) || 0) + (Number(b.pausaPostSeg) || 0));
  const pausaMedia = pausas.reduce((a, b) => a + b, 0) / Math.max(1, pausas.length);
  const pausaMax = Math.max(0, ...pausas);

  const ganchoSeg =
    tiempos?.beats?.[0]?.duracionSeg ??
    proyecto?.beats?.[0]?.duracionSeg ??
    0;

  const sfxLista = tiempos?.sfx || beats.flatMap((b) => b.sfx || []);
  const sfxTotal = sfxLista.length;
  const sfxPorMin = sfxTotal / minutos;
  const sfxPorBeat = sfxTotal / Math.max(1, beats.length);

  // Cortes con SFX: % de beats que tienen algún SFX en los primeros 0.25 s del beat
  let cortesConSfx = 0;
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    const tieneInicio = (b.sfx || []).some((s) => {
      if (s.enSeg !== undefined && s.enSeg !== null) return Number(s.enSeg) <= 0.25;
      if (s.enProgreso !== undefined && s.enProgreso !== null) return Number(s.enProgreso) <= 0.05;
      return true;
    });
    if (tieneInicio) cortesConSfx += 1;
  }
  const cortesConSfxPct = (cortesConSfx / Math.max(1, beats.length)) * 100;

  const lower = palabrasArr.map((w) => w.toLowerCase().replace(/[^a-záéíóúñü]/g, ''));
  const conectores = lower.filter((w) => w === 'pero' || w === 'entonces').length;
  const conectoresPct = (conectores / Math.max(1, palabras)) * 100;

  const ultimoTexto = (beats[beats.length - 1]?.texto || '').toLowerCase();
  const cierreRitual = /felicidades|ya puedes/.test(ultimoTexto);

  const puertas = [
    { id: 1, nombre: 'Duración (s)', valor: +duracionSeg.toFixed(2), umbral: '136–177 s', ok: duracionSeg >= 136 && duracionSeg <= 177 },
    { id: 2, nombre: 'WPM', valor: +wpm.toFixed(1), umbral: '175–208', ok: wpm >= 175 && wpm <= 208 },
    { id: 3, nombre: 'Palabras totales', valor: palabras, umbral: '436–559', ok: palabras >= 436 && palabras <= 559 },
    { id: 4, nombre: 'Palabras por frase', valor: +palabrasPorFrase.toFixed(2), umbral: '10.7–15.9', ok: palabrasPorFrase >= 10.7 && palabrasPorFrase <= 15.9 },
    { id: 5, nombre: 'Pausa máxima (s)', valor: +pausaMax.toFixed(3), umbral: '≤ 0.62 s', ok: pausaMax <= 0.62 },
    { id: 6, nombre: 'Pausa media (s)', valor: +pausaMedia.toFixed(3), umbral: '0.37–0.47 s', ok: pausaMedia >= 0.37 && pausaMedia <= 0.47 },
    { id: 7, nombre: 'Gancho beat 1 (s)', valor: +ganchoSeg.toFixed(2), umbral: '3.2–6.9 s', ok: ganchoSeg >= 3.2 && ganchoSeg <= 6.9 },
    { id: 8, nombre: 'SFX/min', valor: +sfxPorMin.toFixed(1), umbral: '36.8–66.4', ok: sfxPorMin >= 36.8 && sfxPorMin <= 66.4 },
    { id: 9, nombre: 'SFX por beat', valor: +sfxPorBeat.toFixed(2), umbral: '3.5–6.5', ok: sfxPorBeat >= 3.5 && sfxPorBeat <= 6.5 },
    { id: 10, nombre: 'Cortes con SFX (%)', valor: +cortesConSfxPct.toFixed(1), umbral: '≥ 50 %', ok: cortesConSfxPct >= 50 },
    { id: 11, nombre: 'Brillo (0–1)', valor: visual ? visual.brillo : 'N/A', umbral: '< 0.20 o > 0.55', ok: visual ? (visual.brillo < 0.2 || visual.brillo > 0.55) : false },
    { id: 12, nombre: 'Contraste (0–1)', valor: visual ? visual.contraste : 'N/A', umbral: '≤ 0.25', ok: visual ? visual.contraste <= 0.25 : false },
    { id: 13, nombre: 'Saturación (0–1)', valor: visual ? visual.saturacion : 'N/A', umbral: '0.17–0.42', ok: visual ? (visual.saturacion >= 0.17 && visual.saturacion <= 0.42) : false },
    { id: 14, nombre: 'Conectores giro (%)', valor: +conectoresPct.toFixed(2), umbral: '≥ 1.2 %', ok: conectoresPct >= 1.2 },
    { id: 15, nombre: 'Cierre ritual', valor: cierreRitual ? 'Sí' : 'No', umbral: 'Felicidades / ya puedes', ok: cierreRitual },
  ];

  return {
    id,
    aprobadas: puertas.filter((p) => p.ok).length,
    total: puertas.length,
    puertas,
  };
}

const v1 = evaluarProyecto('ruedas_tren');
const v2 = evaluarProyecto('ruedas_tren_v2');

console.log(JSON.stringify({ v1, v2 }, null, 2));
