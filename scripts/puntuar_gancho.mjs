// scripts/puntuar_gancho.mjs — Puntúa variantes de gancho (Beat 01) en 0 tokens.
//
// Uso:
//   node scripts/puntuar_gancho.mjs --texto="Tu cuenta se congela el mismo día que faltas. Nadie te avisa."
//   node scripts/puntuar_gancho.mjs --texto="Variante A..." --texto="Variante B..." [--proyecto=<id>] [--json]
//   node scripts/puntuar_gancho.mjs --archivo=variantes.txt [--proyecto=<id>] [--json]
//
// Solo puntúa lo comprobable por máquina (longitud, 2.ª persona, jerga, comodín,
// puntuación). Los criterios semánticos de la rúbrica (escena, error, consecuencia)
// quedan marcados como pendientes de lectura humana: ningún número aquí los sustituye.
// Los límites salen de reglas/limites_duros.json; este script no inventa rangos.

import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { cargarLimitesDuros, resolverPerfilProyecto } from './limites_duros.mjs';

const ARGV = process.argv.slice(2);
const textos = [];
let proyectoId = null;
let archivo = null;
let salidaJson = false;

for (let i = 0; i < ARGV.length; i++) {
  const a = ARGV[i];
  if (a.startsWith('--texto=')) textos.push(a.slice('--texto='.length));
  else if (a === '--texto' && ARGV[i + 1]) textos.push(ARGV[++i]);
  else if (a.startsWith('--proyecto=')) proyectoId = a.slice('--proyecto='.length);
  else if (a.startsWith('--archivo=')) archivo = a.slice('--archivo='.length);
  else if (a === '--json') salidaJson = true;
}

if (archivo) {
  if (!existsSync(archivo)) { console.error(`No existe el archivo: ${archivo}`); process.exit(1); }
  const contenido = readFileSync(archivo, 'utf8');
  // Variantes separadas por una línea "---" o por línea en blanco doble.
  const bloques = contenido.split(/\n\s*---\s*\n|\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  textos.push(...bloques);
}

if (textos.length === 0) {
  console.error('Uso: node scripts/puntuar_gancho.mjs --texto="..." [--texto="..."] [--proyecto=<id>] [--archivo=ruta] [--json]');
  process.exit(1);
}

const limites = cargarLimitesDuros();

// Perfil efectivo del proyecto (para palabrasMax del gancho); defecto: perfilPorDefecto.
let palabrasMaxGancho = 25;
let nombrePerfil = limites.perfilPorDefecto || 'stupy_doo';
if (proyectoId) {
  const leerJson = (ruta) => { try { return JSON.parse(readFileSync(ruta, 'utf8')); } catch { return null; } };
  const guion = leerJson(path.join('proyectos', proyectoId, 'guion.json'));
  const manifiesto = leerJson(path.join('proyectos', proyectoId, 'proyecto.json'));
  const res = resolverPerfilProyecto({ guion, proyectoJson: manifiesto, proyectoId, limites });
  nombrePerfil = res.nombrePerfil || nombrePerfil;
  const gm = res.limitesEfectivos?.gancho?.palabrasMax;
  if (Number.isFinite(Number(gm))) palabrasMaxGancho = Number(gm);
}

const normalizar = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const contarPalabras = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;
const primeraFrase = (t) => String(t || '').split('.')[0] || '';

const jergaInicio = (limites.retencionEngagement?.jergaFriaInicio || []).map(normalizar);
const patronPais = /\b(en estados unidos|en mexico|en ecuador|en colombia|en peru|en argentina|banco pichincha|infonavit|fdic|imss)\b/;
const patronComodin = /^(ahora viene lo que|lo que nadie te dice|pero ojo\b|preparate para esto|en este video|aprende como|hoy te voy a explicar|hoy vamos a ver|atencion a esto)/;
const patronSignos = /[,;:¿?¡!()[\]{}"'…—–-]/;
const patronSegundaPersona = /\b(tu|tus|te|ti|contigo)\b/;
const patronImperativo = /\b(hazme|mira|revisa|deja|mánda|mandaselo|cuenta|fijate|olvidate)\b/;
const patronCifra = /\b\d+(?:[.,]\d+)?\b|\b(uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|quince|veinte|primer|mismo dia|misma noche|24 horas)\b/;

function puntuar(texto) {
  const limpio = String(texto).replace(/\s+/g, ' ').trim();
  const frase1 = primeraFrase(limpio);
  const palFrase1 = contarPalabras(frase1);
  const palBeat = contarPalabras(limpio);
  const normBeat = normalizar(limpio);
  const normFrase1 = normalizar(frase1);
  const detalles = [];

  // 1) Primera frase ágil (≤16 palabras: recomendado de GUIA_BORRADOR_GUION)
  const p1 = palFrase1 <= 16 ? 2 : palFrase1 <= palabrasMaxGancho ? 1 : 0;
  detalles.push({ criterio: 'primera_frase_agil', puntos: p1, max: 2, nota: `${palFrase1} palabras en la 1.ª frase (objetivo ≤16)` });

  // 2) Beat completo dentro del máximo del gancho del perfil
  const p2 = palBeat <= palabrasMaxGancho ? 2 : palBeat <= palabrasMaxGancho + 5 ? 1 : 0;
  detalles.push({ criterio: 'beat_dentro_de_limite', puntos: p2, max: 2, nota: `${palBeat} palabras (máx. perfil ${nombrePerfil}: ${palabrasMaxGancho})` });

  // 3) Segunda persona (en la primera frase vale doble que solo en el beat)
  const enPrimera = patronSegundaPersona.test(normFrase1) || patronImperativo.test(normFrase1);
  const enBeat = patronSegundaPersona.test(normBeat) || patronImperativo.test(normBeat);
  const p3 = enPrimera ? 2 : enBeat ? 1 : 0;
  detalles.push({ criterio: 'segunda_persona', puntos: p3, max: 2, nota: enPrimera ? '2.ª persona en la primera frase' : enBeat ? '2.ª persona solo tras la primera frase' : 'sin segunda persona detectable' });

  // 4) Jerga fría de inicio (lista de limites_duros.json)
  const jerga = jergaInicio.filter((j) => j && new RegExp(`\\b${j.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(normBeat));
  const p4 = jerga.length ? 0 : 2;
  detalles.push({ criterio: 'sin_jerga_fria_inicio', puntos: p4, max: 2, nota: jerga.length ? `jerga detectada: ${jerga.join(', ')}` : 'sin jerga fría de la lista del perfil' });

  // 5) País/entidad restrictiva en crudo
  const pais = patronPais.exec(normBeat)?.[0] || null;
  const p5 = pais ? 0 : 2;
  detalles.push({ criterio: 'sin_pais_excluyente', puntos: p5, max: 2, nota: pais ? `filtro local detectado: ${pais}` : 'sin filtro de país detectado' });

  // 6) Sin apertura comodín
  const comodin = patronComodin.test(normBeat.trim());
  const p6 = comodin ? 0 : 2;
  detalles.push({ criterio: 'sin_apertura_comodin', puntos: p6, max: 2, nota: comodin ? 'abre con frase comodín (quema el arranque)' : 'abre con contenido, sin comodín' });

  // 7) Cifra o umbral concreto (señal de curiosidad verificable; ausencia no penaliza fuerte)
  const tieneCifra = patronCifra.test(normBeat);
  detalles.push({ criterio: 'cifra_o_umbral', puntos: tieneCifra ? 1 : 0, max: 1, nota: tieneCifra ? 'cifra/umbral concreto presente' : 'sin cifra ni umbral (ok si el contraste sostiene la curiosidad)' });

  // 8) Solo puntos en el texto hablado
  const signo = patronSignos.test(limpio);
  const p8 = signo ? 0 : 2;
  detalles.push({ criterio: 'solo_puntos', puntos: p8, max: 2, nota: signo ? 'contiene signos prohibidos en texto hablado' : 'solo puntos: correcto para TTS' });

  const puntos = detalles.reduce((a, d) => a + d.puntos, 0);
  const maximo = detalles.reduce((a, d) => a + d.max, 0);
  return {
    texto: limpio,
    palabrasPrimeraFrase: palFrase1,
    palabrasBeat: palBeat,
    puntajeMaquina: puntos,
    puntajeMaximoMaquina: maximo,
    detalles,
    pendientesHumanos: ['escena cotidiana con sujeto+verbo', 'error atribuible al espectador', 'consecuencia inmediata y personal', 'se entiende en silencio (titular en pantalla)'],
  };
}

const resultados = textos.map((t, i) => ({ variante: i + 1, ...puntuar(t) }));
// Ordenar de mayor a menor puntaje de máquina para elegir más rápido (conserva n.º de variante).
const ordenadas = [...resultados].sort((a, b) => b.puntajeMaquina - a.puntajeMaquina);

if (salidaJson) {
  console.log(JSON.stringify({ perfil: nombrePerfil, palabrasMaxGancho, variantes: resultados, ordenPorPuntaje: ordenadas.map((r) => r.variante) }, null, 2));
} else {
  console.log(`[puntuar_gancho] perfil=${nombrePerfil} · palabrasMaxGancho=${palabrasMaxGancho} · ${resultados.length} variante(s)`);
  for (const r of resultados) {
    console.log(`\nVariante ${r.variante} — ${r.puntajeMaquina}/${r.puntajeMaximoMaquina} (máquina)`);
    console.log(`  «${r.texto.slice(0, 140)}${r.texto.length > 140 ? '…' : ''}»`);
    for (const d of r.detalles) console.log(`  ${d.puntos}/${d.max} ${d.criterio}: ${d.nota}`);
  }
  console.log(`\nOrden sugerido por puntaje de máquina: ${ordenadas.map((r) => `V${r.variante}(${r.puntajeMaquina})`).join(' > ')}`);
  console.log('Pendiente humano en todas: escena, error, consecuencia y titular-en-silencio (rúbrica de vc-guion).');
}
