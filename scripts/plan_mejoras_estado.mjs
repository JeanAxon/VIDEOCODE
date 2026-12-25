// Actualiza automáticamente el plan de mejoras de un proyecto (PLAN_MEJORAS.md).
//
// Uso:
//   node scripts/plan_mejoras_estado.mjs                       -> recalcula y muestra el resumen
//   node scripts/plan_mejoras_estado.mjs --siguiente           -> imprime solo la siguiente tarea disponible
//   node scripts/plan_mejoras_estado.mjs --tarea=B07 --estado=hecha --nota="Beat 7 rediseñado"
//
// Opciones:
//   --proyecto=<id>   (obligatorio)
//   --tarea=<ID>      id de la tarea (ej. G0.1, B07, Q1)
//   --estado=pendiente|en_progreso|hecha|bloqueada
//   --nota="texto"    se agrega a la bitácora (más reciente arriba)
//
// El script respeta las dependencias: la "siguiente tarea" es la primera pendiente/en progreso
// cuyas dependencias (etiqueta [dep: X, Y]) estén todas hechas.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');

const MARCAS = { pendiente: ' ', en_progreso: '~', hecha: 'x', bloqueada: '!' };
const NOMBRES = { ' ': 'pendiente', '~': 'en_progreso', x: 'hecha', '!': 'bloqueada' };
const RE_TAREA = /^- \[([ ~x!])\] \*\*([A-Z][A-Z0-9.]*)\*\*(.*)$/;
const RE_DEP = /\[dep:\s*([^\]]*)\]/;

const MARCA_ESTADO_INI = '<!-- ESTADO:INICIO -->';
const MARCA_ESTADO_FIN = '<!-- ESTADO:FIN -->';
const MARCA_BIT_INI = '<!-- BITACORA:INICIO -->';

function parsearArgs(argv) {
  const args = { proyecto: '', siguiente: false };
  for (const a of argv) {
    if (a === '--siguiente') {
      args.siguiente = true;
      continue;
    }
    if (!a.startsWith('--')) continue;
    const pos = a.indexOf('=');
    if (pos < 0) continue;
    const clave = a.slice(2, pos);
    const valor = a.slice(pos + 1).replace(/^"(.*)"$/, '$1');
    args[clave] = valor;
  }
  if (!args.proyecto) fallar('Falta --proyecto=<id>');
  return args;
}

function fallar(mensaje) {
  console.error('[plan_mejoras_estado] ' + mensaje);
  process.exit(1);
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function marcaDeTiempo() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function analizarTareas(lineas) {
  const tareas = [];
  lineas.forEach((linea, idx) => {
    const m = RE_TAREA.exec(linea);
    if (!m) return;
    const resto = m[3];
    const dep = RE_DEP.exec(resto);
    const deps = dep ? dep[1].split(/[,\s]+/).filter(Boolean) : [];
    const titulo = resto
      .replace(RE_DEP, '')
      .replace(/^\s*—\s*/, '')
      .replace(/\s*·\s*$/, '')
      .trim();
    tareas.push({ idx, marca: m[1], id: m[2], titulo, deps });
  });
  return tareas;
}

function calcularResumen(tareas) {
  const total = tareas.length;
  const hechas = tareas.filter((t) => t.marca === 'x');
  const enProgreso = tareas.filter((t) => t.marca === '~');
  const bloqueadas = tareas.filter((t) => t.marca === '!');
  const pendientes = tareas.filter((t) => t.marca === ' ');
  const idsHechas = new Set(hechas.map((t) => t.id));

  const disponibles = tareas.filter(
    (t) => (t.marca === ' ' || t.marca === '~') && t.deps.every((d) => idsHechas.has(d))
  );
  const siguiente = disponibles.find((t) => t.marca === '~') || disponibles[0] || null;

  const porcentaje = total > 0 ? Math.round((hechas.length / total) * 100) : 0;
  const llenos = total > 0 ? Math.round((hechas.length / total) * 20) : 0;
  const barra = '#'.repeat(llenos) + '-'.repeat(20 - llenos);

  const lineasResumen = [
    `Progreso: [${barra}] ${hechas.length}/${total} tareas (${porcentaje}%)`,
    siguiente
      ? `Siguiente tarea disponible: **${siguiente.id}** — ${siguiente.titulo}`
      : total > 0 && hechas.length === total
        ? 'Siguiente tarea disponible: ninguna (¡plan completado!)'
        : 'Siguiente tarea disponible: ninguna (revisa tareas bloqueadas o dependencias)',
    `Pendientes: ${pendientes.length} · En progreso: ${enProgreso.length} · Hechas: ${hechas.length} · Bloqueadas: ${bloqueadas.length}`,
  ];
  if (enProgreso.length > 0) {
    lineasResumen.push('En progreso: ' + enProgreso.map((t) => t.id).join(', '));
  }
  if (bloqueadas.length > 0) {
    lineasResumen.push('Bloqueadas: ' + bloqueadas.map((t) => t.id).join(', '));
  }
  return { texto: lineasResumen.join('\n'), siguiente, total };
}

function reemplazarBloque(texto, inicio, fin, contenido) {
  const a = texto.indexOf(inicio);
  const b = texto.indexOf(fin);
  if (a < 0 || b < 0 || b < a) {
    fallar(`Faltan los marcadores ${inicio} / ${fin} en el plan.`);
  }
  return texto.slice(0, a + inicio.length) + '\n' + contenido + '\n' + texto.slice(b);
}

function principal() {
  const args = parsearArgs(process.argv.slice(2));
  const rutaPlan = path.join(RAIZ, 'proyectos', args.proyecto, 'PLAN_MEJORAS.md');
  if (!fs.existsSync(rutaPlan)) fallar(`No existe el plan: ${rutaPlan}`);

  let texto = fs.readFileSync(rutaPlan, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  let lineas = texto.split('\n');
  let tareas = analizarTareas(lineas);
  if (tareas.length === 0) fallar('No se encontraron tareas con el formato "- [ ] **ID** — ...".');

  if (args.tarea) {
    const id = args.tarea.trim();
    const estado = (args.estado || '').trim();
    if (!Object.prototype.hasOwnProperty.call(MARCAS, estado)) {
      fallar('Estado inválido. Usa: pendiente | en_progreso | hecha | bloqueada');
    }
    const tarea = tareas.find((t) => t.id === id);
    if (!tarea) fallar(`No existe la tarea "${id}" en el plan.`);

    // Aviso (no bloquea) si se marca hecha con dependencias incompletas.
    if (estado === 'hecha' || estado === 'en_progreso') {
      const idsHechas = new Set(tareas.filter((t) => t.marca === 'x').map((t) => t.id));
      const faltan = tarea.deps.filter((d) => !idsHechas.has(d));
      if (faltan.length > 0) {
        console.warn(`[plan_mejoras_estado] Aviso: ${id} depende de tareas sin terminar: ${faltan.join(', ')}`);
      }
    }

    lineas[tarea.idx] = lineas[tarea.idx].replace(/^- \[[ ~x!]\]/, `- [${MARCAS[estado]}]`);
    texto = lineas.join('\n');

    const nota = (args.nota || '').trim() || '(sin nota)';
    const entrada = `- ${marcaDeTiempo()} · **${id}** · ${estado} · ${nota}`;
    if (!texto.includes(MARCA_BIT_INI)) fallar(`Falta el marcador ${MARCA_BIT_INI} en el plan.`);
    texto = texto.replace(MARCA_BIT_INI, MARCA_BIT_INI + '\n' + entrada);

    lineas = texto.split('\n');
    tareas = analizarTareas(lineas);
  }

  const resumen = calcularResumen(tareas);
  texto = reemplazarBloque(texto, MARCA_ESTADO_INI, MARCA_ESTADO_FIN, resumen.texto);
  fs.writeFileSync(rutaPlan, texto, 'utf8');

  if (args.siguiente) {
    console.log(resumen.siguiente ? `${resumen.siguiente.id} — ${resumen.siguiente.titulo}` : 'ninguna');
  } else {
    console.log(resumen.texto.replace(/\*\*/g, ''));
  }
}

principal();
