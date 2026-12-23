// =============================================================================
// Aprender de los jueces sin llenar el repo de basura (0 tokens).
//
//   1. Registro: lee el último informe de cada proyecto (juez_direccion, ritmo_visual,
//      auditoria_visual), traduce cada fallo a un CÓDIGO estable y cuenta en cuántos
//      proyectos distintos aparece → reglas/aprendizajes_direccion.json (autogenerado).
//   2. Solo se aprende lo que se repite: un código en ≥ 3 proyectos es "candidato".
//   3. Una regla va al lugar más fuerte posible: motor (el error se vuelve imposible) >
//      validador (se detecta antes del render) > una línea en una skill existente, con
//      tope de 8 por skill (para entrar una, sale otra). Nunca se crean skills.
//   4. Retiro: si el código de una regla no aparece en los 5 últimos proyectos evaluados
//      después de crearla, la regla se retira y su línea desaparece de la skill.
//   5. Los jueces y sus umbrales no se tocan desde aquí: son la vara (solo el dueño).
//
// Uso:
//   npm run aprender:direccion                       (registro + retiros + secciones de skills)
//   npm run aprender:direccion -- --promover=<codigo> --donde=motor|validador|skill \
//        [--skill=vc-laboratorio2d] [--archivo=ruta] --texto="regla en una línea" [--retirar=<id>]
// =============================================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAIZ_REPO as RAIZ } from './nucleo_proyectos.mjs';

const RUTA_REGISTRO = path.join(RAIZ, 'reglas', 'aprendizajes_direccion.json');
const RUTA_REGLAS = path.join(RAIZ, 'reglas', 'reglas_aprendidas.json');
const DIR_SKILLS = path.join(RAIZ, '.agents', 'skills');
const MARCA_INI = '<!-- aprendido:inicio (lo escribe npm run aprender:direccion; no editar a mano) -->';
const MARCA_FIN = '<!-- aprendido:fin -->';
const POLITICA = { umbralCandidato: 3, ventanaRetiro: 5, topePorSkill: 8, maxTexto: 160 };

/** Catálogo cerrado de códigos: qué significa cada uno y dónde conviene resolverlo. */
export const CODIGOS = {
  lectura_fuera_de_cuadro: { desc: 'Lo que la voz nombra no está en cuadro en ese momento', destino: 'motor', pista: 'la cámara debe encuadrar lo nombrado; no usar camara "fija" sobre lo que se está diciendo' },
  lectura_texto_chico: { desc: 'Lo nombrado se ve, pero sus textos no llegan a 28 px', destino: 'motor', pista: 'escala mínima para pantallas y documentos, o acercamiento automático a la fila nombrada' },
  lectura_texto_apagado: { desc: 'Los textos de lo nombrado están apagados (ilegibles por tamaño)', destino: 'motor', pista: 'no achicar ni apagar texto para pasar otra compuerta' },
  lectura_objeto_chico: { desc: 'El objeto nombrado ocupa menos del 2 % del cuadro', destino: 'motor', pista: 'tamaño mínimo de objeto al nombrarlo' },
  lectura_pieza_chica: { desc: 'Lo que viaja se ve, pero cada pieza mide menos de 60 px', destino: 'motor', pista: 'piezas que viajan más grandes o cámara que las acompaña de cerca' },
  cifra_ausente: { desc: 'Se dice una cifra (dinero o %) y no aparece en pantalla', destino: 'validador', pista: 'cada cifra dicha necesita un actor o fila con ese valor en escenas.json' },
  cero_solo: { desc: 'Una cifra en 0 queda sola en pantalla más de 1,5 s', destino: 'validador', pista: 'una barra o cifra debe aparecer en la palabra en que se cuenta, no antes' },
  camara_rapida: { desc: 'Paneo o zoom más rápido de lo que el ojo sigue', destino: 'motor', pista: 'la trayectoria de cámara del director ya tiene topes duros' },
  storyboard_falta: { desc: 'No hay storyboard aprobado', destino: 'skill', pista: 'aprobar storyboard.md antes de escribir escenas.json' },
  storyboard_sin_piezas: { desc: 'El storyboard no tiene columna Piezas', destino: 'skill', pista: 'cada fila del storyboard lista sus piezas' },
  storyboard_frase_no_encontrada: { desc: 'Una frase del storyboard no coincide con la voz', destino: 'skill', pista: 'copiar la frase tal como se dice (números en letra)' },
  storyboard_sin_accion: { desc: 'Una frase aprobada pasa sin ninguna acción', destino: 'validador', pista: 'cada frase del storyboard necesita al menos una acción' },
  storyboard_pieza_no_actua: { desc: 'Una pieza prometida no actúa en su frase', destino: 'validador', pista: 'la pieza prometida necesita una acción en esa frase' },
  storyboard_pieza_fuera_de_cuadro: { desc: 'Una pieza prometida no está en cuadro en su frase', destino: 'motor', pista: 'encuadrar la pieza prometida' },
  storyboard_pieza_texto_chico: { desc: 'Una pieza prometida no se lee en su frase', destino: 'motor', pista: 'acercar la cámara a la pieza prometida' },
  storyboard_pieza_texto_apagado: { desc: 'Una pieza prometida tiene sus textos apagados', destino: 'motor', pista: 'no apagar los textos de lo prometido' },
  storyboard_pieza_objeto_chico: { desc: 'Una pieza prometida se ve muy pequeña', destino: 'motor', pista: 'tamaño mínimo de lo prometido' },
  ritmo_sin_novedad: { desc: 'Más de lo permitido sin nada nuevo en pantalla', destino: 'validador', pista: 'la partitura debe rechazar el hueco antes del render' },
  ritmo_arranque: { desc: 'Menos de 2 cambios en los primeros 3 s', destino: 'validador', pista: 'dos acciones antes de los 3 s' },
  visual_rotulo_chico: { desc: 'Rótulo de menos de 28 px', destino: 'motor', pista: 'tamaño mínimo de rótulo en la librería' },
  visual_rotulo_borroso: { desc: 'Rótulo desenfocado', destino: 'motor', pista: 'sin desenfoque sobre texto' },
  visual_rotulo_cortado: { desc: 'Rótulo cortado por el borde del cuadro', destino: 'motor', pista: 'margen de encuadre para textos' },
  visual_rostro_tapado: { desc: 'Rostro tapado', destino: 'motor', pista: 'nada delante de los rostros' },
  visual_flota: { desc: 'Objeto flotando sin superficie', destino: 'motor', pista: 'apoyar objetos en mesa o pedestal' },
};

function leerJson(p, defecto = null) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return defecto; }
}

/** Códigos de los informes de ritmo y auditoría visual (texto libre → código). */
function codigosDeTexto(msg, fuente) {
  if (fuente === 'ritmo') return /primeros 3 s/.test(msg) ? 'ritmo_arranque' : /sin novedad/.test(msg) ? 'ritmo_sin_novedad' : null;
  if (/rótulo de .* px/.test(msg)) return 'visual_rotulo_chico';
  if (/desenfocado/.test(msg)) return 'visual_rotulo_borroso';
  if (/cortado por el borde/.test(msg)) return 'visual_rotulo_cortado';
  if (/rostro tapado/.test(msg)) return 'visual_rostro_tapado';
  if (/flota/.test(msg)) return 'visual_flota';
  return null;
}

/** Recorre salida/ y arma el registro: último informe por proyecto, códigos por proyecto. */
export function construirRegistro() {
  const salida = path.join(RAIZ, 'salida');
  const proyectos = [];
  const visitar = (dir, id) => {
    const archivos = ['juez_direccion.json', 'ritmo_visual.json', 'auditoria_visual.json'].map((f) => path.join(dir, f)).filter((f) => fs.existsSync(f));
    if (!archivos.length) return;
    const codigos = {};
    let fecha = 0;
    for (const a of archivos) {
      const rep = leerJson(a);
      if (!rep) continue;
      fecha = Math.max(fecha, fs.statSync(a).mtimeMs);
      if (a.endsWith('juez_direccion.json')) {
        for (const r of rep.registro || []) {
          if (r.severidad !== 'fallo' || !CODIGOS[r.codigo]) continue;
          (codigos[r.codigo] ||= []).push(r.mensaje);
        }
      } else {
        const fuente = a.endsWith('ritmo_visual.json') ? 'ritmo' : 'visual';
        for (const m of rep.fallos || []) {
          const c = codigosDeTexto(m, fuente);
          if (c) (codigos[c] ||= []).push(m);
        }
      }
    }
    proyectos.push({ id, fecha, prueba: id.startsWith('_pruebas'), codigos: Object.fromEntries(Object.entries(codigos).map(([k, v]) => [k, { n: v.length, ejemplo: v[0].slice(0, 160) }])) });
  };
  if (fs.existsSync(salida)) {
    for (const d of fs.readdirSync(salida, { withFileTypes: true })) {
      if (!d.isDirectory() || d.name.startsWith('.')) continue;
      if (d.name === '_pruebas') {
        for (const s of fs.readdirSync(path.join(salida, d.name), { withFileTypes: true })) if (s.isDirectory()) visitar(path.join(salida, d.name, s.name), `_pruebas/${s.name}`);
      } else visitar(path.join(salida, d.name), d.name);
    }
  }
  proyectos.sort((a, b) => a.fecha - b.fecha);
  const recientes = proyectos.slice(-POLITICA.ventanaRetiro).map((p) => p.id);
  const resumen = {};
  for (const [codigo, info] of Object.entries(CODIGOS)) {
    const con = proyectos.filter((p) => p.codigos[codigo]);
    if (!con.length) continue;
    const enRecientes = con.filter((p) => recientes.includes(p.id)).length;
    resumen[codigo] = {
      descripcion: info.desc,
      destinoSugerido: info.destino,
      pista: info.pista,
      proyectos: con.map((p) => p.id),
      enUltimos: `${enRecientes}/${recientes.length}`,
      candidato: con.length >= POLITICA.umbralCandidato,
      ejemplo: con[con.length - 1].codigos[codigo].ejemplo,
    };
  }
  return { version: 'aprendizajes_direccion/1', politica: POLITICA, proyectosEvaluados: proyectos.length, ultimos: recientes, codigos: resumen, proyectos };
}

function leerReglas() {
  return leerJson(RUTA_REGLAS, { version: 'reglas_aprendidas/1', reglas: [] });
}

/** Retira reglas cuyo código no reaparece en los últimos proyectos evaluados tras crearlas. */
export function aplicarRetiros(registro, reglasDoc) {
  const retiradas = [];
  for (const r of reglasDoc.reglas) {
    if (r.estado !== 'activa') continue;
    const despues = registro.proyectos.filter((p) => p.fecha > Date.parse(r.desde));
    if (despues.length < POLITICA.ventanaRetiro) continue;
    const ventana = despues.slice(-POLITICA.ventanaRetiro);
    if (ventana.some((p) => p.codigos[r.codigo])) continue;
    r.estado = r.donde === 'skill' ? 'retirada' : 'confirmada';
    r.cerrada = new Date().toISOString().slice(0, 10);
    retiradas.push(r);
  }
  return retiradas;
}

/** Reescribe la sección aprendida de cada skill que tenga las marcas (nunca crea skills). */
function escribirSecciones(reglasDoc, registro) {
  const tocadas = [];
  if (!fs.existsSync(DIR_SKILLS)) return tocadas;
  for (const nombre of fs.readdirSync(DIR_SKILLS)) {
    const ruta = path.join(DIR_SKILLS, nombre, 'SKILL.md');
    if (!fs.existsSync(ruta)) continue;
    const txt = fs.readFileSync(ruta, 'utf8');
    const i = txt.indexOf(MARCA_INI);
    const j = txt.indexOf(MARCA_FIN);
    if (i < 0 || j < i) continue;
    const activas = reglasDoc.reglas.filter((r) => r.estado === 'activa' && r.donde === 'skill' && r.skill === nombre).slice(0, POLITICA.topePorSkill);
    const cuerpo = activas.length
      ? activas.map((r) => `- ${r.texto} *(\`${r.codigo}\`, ${registro.codigos[r.codigo]?.proyectos.length ?? r.evidencia.length} proyectos)*`).join('\n')
      : '_(ninguno todavía: aparecen aquí solo fallos repetidos en 3 o más proyectos)_';
    const nuevo = `${txt.slice(0, i + MARCA_INI.length)}\n${cuerpo}\n${txt.slice(j)}`;
    if (nuevo !== txt) { fs.writeFileSync(ruta, nuevo); tocadas.push(nombre); }
  }
  return tocadas;
}

export function promover({ codigo, donde, skill, archivo, texto, retirar }, registro, reglasDoc) {
  const err = (m) => { throw new Error(m); };
  if (!CODIGOS[codigo]) err(`Código "${codigo}" desconocido. Usa uno de: ${Object.keys(CODIGOS).join(', ')}.`);
  const info = registro.codigos[codigo];
  if (!info?.candidato) err(`"${codigo}" aparece en ${info?.proyectos.length || 0} proyecto(s); se necesitan ${POLITICA.umbralCandidato} para volverlo regla. Corrígelo en el video, no en el sistema.`);
  if (!['motor', 'validador', 'skill'].includes(donde)) err('--donde debe ser motor, validador o skill (en ese orden de preferencia).');
  if (reglasDoc.reglas.some((r) => r.codigo === codigo && r.estado === 'activa')) err(`Ya hay una regla activa para "${codigo}".`);
  const t = String(texto || '').trim();
  if (!t || t.includes('\n') || t.length > POLITICA.maxTexto) err(`--texto obligatorio, una sola línea, máximo ${POLITICA.maxTexto} caracteres.`);
  if (donde === 'skill') {
    const ruta = path.join(DIR_SKILLS, String(skill || ''), 'SKILL.md');
    if (!skill || !fs.existsSync(ruta)) err('--skill debe ser una skill existente (este proceso nunca crea skills).');
    if (!fs.readFileSync(ruta, 'utf8').includes(MARCA_INI)) err(`La skill ${skill} no tiene sección "Errores frecuentes (aprendidos)".`);
    if (info.destinoSugerido !== 'skill') console.warn(`[aprender] Aviso: "${codigo}" se resuelve mejor en ${info.destinoSugerido} (${info.pista}). Una línea en la skill es el último recurso.`);
    if (retirar) {
      const r = reglasDoc.reglas.find((x) => x.id === retirar && x.estado === 'activa');
      if (!r) err(`No hay regla activa "${retirar}" para retirar.`);
      r.estado = 'retirada';
      r.cerrada = new Date().toISOString().slice(0, 10);
    }
    const activas = reglasDoc.reglas.filter((r) => r.estado === 'activa' && r.donde === 'skill' && r.skill === skill);
    if (activas.length >= POLITICA.topePorSkill) err(`${skill} ya tiene ${POLITICA.topePorSkill} reglas aprendidas. Retira una con --retirar=<id>: ${activas.map((r) => r.id).join(', ')}.`);
  } else if (!archivo || !fs.existsSync(path.join(RAIZ, archivo))) {
    err('--archivo debe apuntar al código que hace imposible (motor) o detecta (validador) el fallo, ya cambiado.');
  }
  const id = `${codigo}-${reglasDoc.reglas.length + 1}`;
  const regla = { id, codigo, donde, skill: donde === 'skill' ? skill : undefined, archivo: donde === 'skill' ? undefined : archivo, texto: t, desde: new Date().toISOString(), evidencia: info.proyectos, estado: 'activa' };
  reglasDoc.reglas.push(regla);
  return regla;
}

export function ejecutarAprendizaje({ escribir = true } = {}) {
  const registro = construirRegistro();
  const reglasDoc = leerReglas();
  const retiradas = aplicarRetiros(registro, reglasDoc);
  let secciones = [];
  if (escribir) {
    fs.writeFileSync(RUTA_REGISTRO, `${JSON.stringify(registro, null, 2)}\n`);
    fs.writeFileSync(RUTA_REGLAS, `${JSON.stringify(reglasDoc, null, 2)}\n`);
    secciones = escribirSecciones(reglasDoc, registro);
  }
  return { registro, reglasDoc, retiradas, secciones };
}

/** Líneas cortas para APRENDIZAJES.md (solo candidatos sin regla activa). */
export function lineasParaAprendizajes() {
  const registro = leerJson(RUTA_REGISTRO);
  const reglasDoc = leerReglas();
  if (!registro) return [];
  return Object.entries(registro.codigos)
    .filter(([c, i]) => i.candidato && !reglasDoc.reglas.some((r) => r.codigo === c && r.estado === 'activa'))
    .map(([c, i]) => `Dirección: \`${c}\` (${i.descripcion.toLowerCase()}) falló en ${i.proyectos.length} proyectos. Resolverlo en ${i.destinoSugerido}: ${i.pista}. Luego \`npm run aprender:direccion -- --promover=${c}\`.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
  const codigo = arg('promover');
  try {
    if (codigo) {
      const registro = construirRegistro();
      const reglasDoc = leerReglas();
      const r = promover({ codigo, donde: arg('donde'), skill: arg('skill'), archivo: arg('archivo'), texto: arg('texto'), retirar: arg('retirar') }, registro, reglasDoc);
      fs.writeFileSync(RUTA_REGLAS, `${JSON.stringify(reglasDoc, null, 2)}\n`);
      escribirSecciones(reglasDoc, registro);
      console.log(`[aprender] Regla ${r.id} activa en ${r.donde}${r.skill ? ` (${r.skill})` : ''}. Se retira sola si "${r.codigo}" no reaparece en ${POLITICA.ventanaRetiro} proyectos.`);
    } else {
      const { registro, reglasDoc, retiradas, secciones } = ejecutarAprendizaje();
      console.log(`[aprender] ${registro.proyectosEvaluados} proyectos evaluados · ${Object.keys(registro.codigos).length} tipos de fallo vistos · ${reglasDoc.reglas.filter((r) => r.estado === 'activa').length} regla(s) activa(s)`);
      for (const [c, i] of Object.entries(registro.codigos).sort((a, b) => b[1].proyectos.length - a[1].proyectos.length)) {
        console.log(`  ${i.candidato ? '★' : '·'} ${c.padEnd(34)} ${String(i.proyectos.length).padStart(2)} proyecto(s) · en los últimos ${i.enUltimos}${i.candidato ? ` · candidato → ${i.destinoSugerido}` : ''}`);
      }
      for (const r of retiradas) console.log(`  ✓ ${r.id}: "${r.codigo}" no reapareció en ${POLITICA.ventanaRetiro} proyectos → ${r.estado}.`);
      if (secciones.length) console.log(`  Secciones aprendidas actualizadas: ${secciones.join(', ')}`);
    }
  } catch (e) {
    console.error(`[aprender] ${e.message}`);
    process.exit(1);
  }
}
