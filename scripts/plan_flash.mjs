// Planeación de los dos modos Flash, sin agentes ni aprobaciones: tres ganchos, mapa de retención, dirección creativa, fuentes,
// bocetos antes de animar y hojas para el revisor. El agente la escribe, el programa la revisa y dice qué corregir.
//   Flash 2D (modo_chat.mjs): va en "plan", dentro de respuesta.json.   Flash 3D (directo.mjs): proyectos/<id>/plan.json, con --paso=plan.
// Un video empezado antes de existir esto no lo tiene y sigue como estaba.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { auditarNarrativaBorrador, parsearBorradorMarkdown } from './compilar_guion.mjs';
import { RAIZ_REPO as RAIZ, leerJsonOpcional } from './nucleo_proyectos.mjs';

export const TIPOS_MAPA = ['gancho', 'mecanismo', 'prueba', 'giro', 'accion', 'cierre'];
export const MAX_BOCETOS = 8;
const ESPERA_ENLACE_MS = 8000;
const PARECIDO_MAX = 0.6; // dos ganchos o dos ideas con más palabras en común que esto son la misma
const SIN_DEFECTO = ['sin_jerga_fria_inicio', 'sin_pais_excluyente', 'sin_apertura_comodin'];
// El guion de Flash 3D lleva comas, diálogos y preguntas a propósito: estas reglas son de la voz por frases cortas y ahí no se aplican.
const NO_VALEN_EN_3D = new Set(['puntuacion_solo_puntos', 'frase_sin_separar_por_puntos', 'coma_pausa_tts', 'reenganches_arco', 'frase_corta_plana', 'pausas_con_intencion']);
const SOLO_AVISAN_EN_3D = new Set(['disparador_comentarios_medio', 'promedio_palabras_por_frase', 'beat_largo_riesgo_tts_y_ritmo']);

/** Lo que se pide al agente. La misma forma en 2D y 3D. */
export const EJEMPLO_PLAN = {
  puntos: [{ punto: 'algo que el público debe entender, con su causa y su consecuencia', partes: [1] }],
  ganchos: ['primera versión del arranque', 'otra escena u otra frase', 'una tercera, distinta de verdad'],
  elegido: 2,
  porque: 'por qué gana: qué se ve, qué error hay y qué se pierde',
  pregunta: 'la única pregunta grande que abre el arranque y contesta el final',
  mapa: [{ n: 1, tipo: 'gancho', entrega: 'el dato, hecho o acción nueva de esta parte', deja: 'la duda que hace seguir viendo', imagen: 'qué imagen lo explica sin sonido' }],
  direccion: {
    metafora: 'el mundo o la idea visual única que sostiene todo el video',
    distinto: 'en qué se diferencia de los últimos videos: punto de vista, plano o quién lleva la historia',
    siente: { gancho: 'emoción y plano que la cuenta', giro: 'emoción y plano', cierre: 'emoción y plano' },
    alternativas: [{ frase: 'palabras exactas del guion', ideas: ['idea A', 'idea B', 'idea C'], elegida: 2, porque: 'motivo concreto' }],
  },
};

export const reglasPlan = (parte = 'beat') => `Se escribe ANTES que el guion y las escenas, y después se corrige el guion con ella:
- Duración libre: el video dura lo que el tema necesite, sin mínimo ni máximo de palabras ni de ${parte}s. No recortes una explicación para que quede corto ni alargues para que parezca completo.
- "puntos": antes de escribir, todo lo que el público debe entender para que el video le sirva, uno por fila; "partes" son los números de ${parte} donde queda explicado. Cada punto se explica entero: qué pasa, por qué y qué consecuencia tiene. Si no cabe con claridad en un ${parte}, usa los que hagan falta. Lo que no ayuda a entender ninguno sobra.
- "ganchos": tres arranques distintos de verdad, con la misma receta. "elegido" (1 a 3) es el que se dice en ${parte} 1, casi con las mismas palabras. Gana el que alguien sin contexto entiende en 4 segundos: escena, error y lo que se pierde.
- "mapa": una fila por ${parte}, en orden. "tipo": ${TIPOS_MAPA.join(', ')}; empieza en gancho, acaba en cierre y lleva al menos un giro. Cada "entrega" es algo nuevo: si repite la anterior, une o quita ese ${parte}. "deja" es la duda que abre (vacía solo en la última fila).
- "direccion": una sola idea visual para todo el video. "alternativas": de 3 a 5 frases clave del guion (arranque, giro y cierre, siempre) con tres ideas distintas cada una; descarta la primera que se te ocurra salvo que gane por un motivo. Lo elegido es lo que se dibuja.
- Al terminar, lee el guion en voz alta como quien no sabe nada del tema y corrige lo que no se entienda, lo que se repita y lo que no diga exactamente la fuente. Lo que quedó apretado, desarróllalo; el ${parte} que no aporta nada nuevo, quítalo.`;

const palabras = (t) => String(t || '').replace(/\[[^\]]*\]/g, ' ').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[a-z0-9]+/g) || [];
const vacio = (t) => typeof t !== 'string' || !t.trim();
/** Qué parte de las palabras de `a` están en `b`. */
function contenido(a, b) {
  const A = new Set(palabras(a)); const B = new Set(palabras(b));
  return A.size ? [...A].filter((x) => B.has(x)).length / A.size : 0;
}
const iguales = (a, b) => Math.min(contenido(a, b), contenido(b, a)) > PARECIDO_MAX;
const repetidas = (l) => l.some((a, i) => l.slice(i + 1).some((b) => iguales(a, b)));

/** Lo que puede medir una máquina de cada gancho (scripts/puntuar_gancho.mjs). */
export function puntuarGanchos(ganchos) {
  const r = spawnSync(process.execPath, [path.join('scripts', 'puntuar_gancho.mjs'), '--json', ...ganchos.map((g) => `--texto=${g}`)], { cwd: RAIZ, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`No se pudieron puntuar los ganchos: ${r.stderr.trim()}`);
  return JSON.parse(r.stdout).variantes;
}

/** Fallos del plan contra el guion: [{ beat: 'beat_03' | null, mensaje }]. `textos`: lo que se dice en cada parte, en orden. */
/** `imagen: false`: el video lleva storyboard, que ya dice qué se ve en cada plano. */
export function revisarPlan(plan, textos, { parte = 'beat', imagen = true, puntuar = puntuarGanchos } = {}) {
  const errores = [];
  const falla = (mensaje, n = null) => errores.push({ beat: n && `beat_${String(n).padStart(2, '0')}`, mensaje });
  if (!plan || typeof plan !== 'object') return [{ beat: null, mensaje: 'Falta "plan": ganchos, mapa y dirección.' }];

  const ganchos = Array.isArray(plan.ganchos) ? plan.ganchos : [];
  if (ganchos.length !== 3 || ganchos.some(vacio)) falla('"plan.ganchos" necesita tres arranques escritos.');
  else if (![1, 2, 3].includes(plan.elegido) || vacio(plan.porque)) falla('"plan" necesita "elegido" (1, 2 o 3) y "porque".');
  else {
    if (repetidas(ganchos)) falla('Dos de los tres ganchos son casi iguales: cambia la escena o la frase, no una palabra.');
    const elegido = ganchos[plan.elegido - 1];
    if (contenido(elegido, textos.slice(0, 2).join(' ')) < PARECIDO_MAX) falla(`El guion no empieza con el gancho elegido («${elegido}»): usa ese o cambia "elegido".`, 1);
    for (const d of puntuar(ganchos)[plan.elegido - 1].detalles) if (!d.puntos && SIN_DEFECTO.includes(d.criterio)) falla(`Gancho elegido: ${d.nota}. Corrígelo o elige otro.`, 1);
  }

  if (plan.puntos !== undefined) { // los videos empezados antes de la duración libre no lo llevan
    const puntos = Array.isArray(plan.puntos) ? plan.puntos : [];
    if (!puntos.length) falla('"plan.puntos" necesita lo que el público debe entender.');
    for (const x of puntos) {
      const partes = Array.isArray(x?.partes) ? x.partes : [];
      if (vacio(x?.punto) || !partes.length || partes.some((n) => !Number.isInteger(n) || n < 1 || n > textos.length)) falla(`"plan.puntos", «${x?.punto || ''}»: escribe el punto y en "partes" los números de ${parte} (1 a ${textos.length}) donde se explica.`);
    }
  }

  if (vacio(plan.pregunta)) falla('Falta "plan.pregunta": lo que abre el arranque y contesta el final.');
  const mapa = Array.isArray(plan.mapa) ? plan.mapa : [];
  if (mapa.length !== textos.length || mapa.some((m, i) => m?.n !== i + 1)) falla(`"plan.mapa" necesita una fila por ${parte}, con "n" de 1 a ${textos.length}.`);
  else {
    mapa.forEach((m, i) => {
      if (!TIPOS_MAPA.includes(m.tipo)) falla(`En el mapa, "tipo" debe ser: ${TIPOS_MAPA.join(', ')}.`, m.n);
      if (vacio(m.entrega) || (imagen && vacio(m.imagen))) falla(`En el mapa falta "entrega"${imagen ? ' o "imagen"' : ''}.`, m.n);
      if (i < mapa.length - 1 && vacio(m.deja)) falla('En el mapa falta "deja": la duda que hace seguir viendo.', m.n);
      if (i && iguales(m.entrega, mapa[i - 1].entrega)) falla(`Entrega lo mismo que la parte anterior: une las dos o da algo nuevo.`, m.n);
    });
    if (mapa[0].tipo !== 'gancho' || mapa.at(-1).tipo !== 'cierre') falla('El mapa empieza en "gancho" y termina en "cierre".');
    if (!mapa.some((m) => m.tipo === 'giro')) falla('El mapa no tiene ningún "giro".');
  }

  const d = plan.direccion || {};
  for (const k of ['metafora', 'distinto']) if (vacio(d[k])) falla(`Falta "plan.direccion.${k}".`);
  for (const k of ['gancho', 'giro', 'cierre']) if (vacio(d.siente?.[k])) falla(`Falta "plan.direccion.siente.${k}": qué se siente y qué plano lo cuenta.`);
  const alt = Array.isArray(d.alternativas) ? d.alternativas : [];
  if (alt.length < 3 || alt.length > 5) falla('"plan.direccion.alternativas" lleva de 3 a 5 frases clave.');
  const dicho = ` ${palabras(textos.join(' ')).join(' ')} `;
  for (const a of alt) {
    if (vacio(a?.frase) || !dicho.includes(` ${palabras(a.frase).join(' ')} `)) falla(`Alternativas: «${a?.frase || ''}» no se dice así en el guion.`);
    if (!Array.isArray(a?.ideas) || a.ideas.length !== 3 || a.ideas.some(vacio) || ![1, 2, 3].includes(a.elegida) || vacio(a.porque)) falla(`Alternativas de «${a?.frase || ''}»: tres "ideas", "elegida" (1, 2 o 3) y "porque".`);
    else if (repetidas(a.ideas)) falla(`Alternativas de «${a.frase}»: dos ideas son casi la misma.`);
  }
  return errores;
}

/** Auditoría del guion de Flash 3D con las reglas del modo Pesado que valen para su forma de hablar. */
export function auditarGuion3d(textos) {
  const md = `---\nperfil: stupy_doo\nestilo: estudio3d\nvoz_perfil: reel_qwen3_natural\n---\n\n${textos.map((t, i) => `## Beat ${String(i + 1).padStart(2, '0')} | PARTE\n${t}\n`).join('\n')}`;
  const r = auditarNarrativaBorrador(parsearBorradorMarkdown(md));
  const di = (a) => ({ beat: /beat_\d+/.exec(a.mensaje)?.[0] || null, mensaje: a.mensaje.replace(/^beat_\d+\s+/, '') });
  const valen = r.avisos_narrativos.filter((a) => !NO_VALEN_EN_3D.has(a.regla));
  const errores = [...r.errores.map((m) => di({ mensaje: m })), ...valen.filter((a) => !SOLO_AVISAN_EN_3D.has(a.regla)).map(di)];
  textos.forEach((t, i) => { if (/\bcasi nadie\b/i.test(t)) errores.push({ beat: `beat_${String(i + 1).padStart(2, '0')}`, mensaje: 'Dice «casi nadie»: quítalo y da el dato directamente.' }); });
  return { errores, avisos: valen.filter((a) => SOLO_AVISAN_EN_3D.has(a.regla)).map(di) };
}

export function revisarFuentes(fuentes) {
  if (!Array.isArray(fuentes) || !fuentes.length) return ['Falta "fuentes": al menos un dato con la dirección donde se comprueba.'];
  return fuentes.filter((f) => !f?.dato || !/^https?:\/\/[^\s/]+\.[^\s]+$/.test(f?.url || '')).map((f) => `Fuente incompleta: «${f?.dato || f?.url || '?'}». Cada una lleva "dato" y una "url" real.`);
}

/** Direcciones que no existen. Un sitio que solo rechaza programas no se da por falso. */
export async function comprobarEnlaces(fuentes, pedir = fetch) {
  const rotos = {};
  const avisos = {};
  await Promise.all([...new Set(fuentes.map((f) => f.url))].map(async (url) => {
    try {
      const { status } = await pedir(url, { redirect: 'follow', signal: AbortSignal.timeout(ESPERA_ENLACE_MS), headers: { 'user-agent': 'Mozilla/5.0' } });
      if (status === 404 || status === 410) rotos[url] = `esa página no existe (${status})`;
      else if (status >= 400) avisos[url] = 'no pude abrirla desde el programa; ábrela tú';
    } catch (e) {
      if (e?.cause?.code === 'ENOTFOUND') rotos[url] = 'ese sitio no existe';
      else avisos[url] = 'no pude abrirla desde el programa; ábrela tú';
    }
  }));
  return { rotos, avisos };
}

/* ------------------------------------------------------------------ documentos */

const celda = (t) => String(t ?? '').replace(/\s+/g, ' ').replace(/\|/g, '/').trim();

export function hacerFuentes(fuentes, quien = 'Los aportó el agente; nadie más los comprobó.') {
  return `# Datos y fuentes\n\n> ${quien}\n\n${fuentes.map((f) => `- ${f.dato} (partes ${[].concat(f.beats || f.partes || '?').join(', ')})\n  ${f.url}`).join('\n')}\n`;
}

export function hacerDireccion(plan) {
  const d = plan.direccion;
  return `# Dirección creativa

> La escribe el programa con el plan del agente. No se edita a mano.

${plan.puntos ? `## Lo que debe entenderse

${plan.puntos.map((x) => `- ${celda(x.punto)} (partes ${x.partes.join(', ')})`).join('\n')}

` : ''}## Arranque

${plan.ganchos.map((g, i) => `${i + 1}. ${celda(g)}${plan.elegido === i + 1 ? ' **← elegido**' : ''}`).join('\n')}

Por qué: ${celda(plan.porque)}

## Mapa de retención

Pregunta grande: ${celda(plan.pregunta)}

| Parte | Tipo | Entrega | Deja abierto | Imagen |
|---|---|---|---|---|
${plan.mapa.map((m) => `| ${m.n} | ${m.tipo} | ${celda(m.entrega)} | ${celda(m.deja)} | ${celda(m.imagen)} |`).join('\n')}

## Enfoque propio

- Idea visual: ${celda(d.metafora)}
- Distinto a los últimos: ${celda(d.distinto)}
- Se siente en el gancho: ${celda(d.siente.gancho)}
- Se siente en el giro: ${celda(d.siente.giro)}
- Se siente en el cierre: ${celda(d.siente.cierre)}

## Alternativas

| Frase | Idea A | Idea B | Idea C | Elegida y por qué |
|---|---|---|---|---|
${d.alternativas.map((a) => `| "${celda(a.frase)}" | ${a.ideas.map(celda).join(' | ')} | ${'ABC'[a.elegida - 1]}: ${celda(a.porque)} |`).join('\n')}
`;
}

/** Un plan válido para esos textos, solo para las pruebas. */
export function planDePrueba(textos) {
  const n = textos.length;
  const inicio = (t) => palabras(t).slice(0, 3).join(' ');
  return {
    puntos: [{ punto: 'qué pasa y por qué', partes: [1, n] }],
    ganchos: ['La lavadora termina y tu camisa sale rosada', textos[0], 'Ese vecino te pide la escalera otra vez'], elegido: 2, porque: 'se entiende sola', pregunta: '¿qué pasó?',
    mapa: textos.map((_, i) => ({ n: i + 1, tipo: i === 0 ? 'gancho' : i === n - 1 ? 'cierre' : i === 1 ? 'giro' : 'prueba', entrega: `novedad${i}`, deja: i === n - 1 ? '' : 'algo falta', imagen: 'se ve' })),
    direccion: { metafora: 'una idea', distinto: 'otro lugar', siente: { gancho: 'a', giro: 'b', cierre: 'c' }, alternativas: [0, 1, n - 1].map((i) => ({ frase: inicio(textos[i]), ideas: ['un vaso roto', 'la cara asustada', 'monedas que caen'], elegida: 2, porque: 'se siente' })) },
  };
}

/** Las ideas visuales de los últimos videos Flash, para no repetirlas. */
export function ultimasIdeas(raiz = RAIZ, menos = [], cuantas = 3) {
  const base = path.join(raiz, 'proyectos');
  return (fs.existsSync(base) ? fs.readdirSync(base) : []).filter((id) => !menos.includes(id)).flatMap((id) => [['plan.json'], ['chat', 'datos.json']].map((f) => path.join(base, id, ...f)).filter((f) => fs.existsSync(f)).map((f) => {
    const x = leerJsonOpcional(f);
    return { id, cuando: fs.statSync(f).mtimeMs, idea: (x?.plan || x)?.direccion?.metafora };
  })).filter((x) => x.idea).sort((a, b) => b.cuando - a.cuando).slice(0, cuantas).map((x) => `${x.id}: ${celda(x.idea)}`);
}

/* ------------------------------------------------------------------ bocetos y hojas */

/** Hasta MAX_BOCETOS momentos: el primero, el último y los importantes siempre; el resto, repartidos. */
export function elegirMomentos(momentos, max = MAX_BOCETOS) {
  if (momentos.length <= max) return momentos;
  const n = momentos.length;
  const van = new Set([0, n - 1]);
  for (let i = 0; i < n && van.size < max; i += 1) if (momentos[i].importa) van.add(i);
  while (van.size < max) { // el que queda más lejos de los ya elegidos
    let mejor = -1; let lejos = 0;
    for (let i = 0; i < n; i += 1) { const d = Math.min(...[...van].map((v) => Math.abs(v - i))); if (d > lejos) { lejos = d; mejor = i; } }
    van.add(mejor);
  }
  return [...van].sort((a, b) => a - b).map((i) => momentos[i]);
}

/** Lo que abre el revisor cuando el video no lo hizo dibujar.mjs: un fotograma por segundo con su hora, y el guion. */
export function hacerHojas(id, lineas, raiz = RAIZ) {
  const salida = path.join(raiz, 'salida', id);
  const hojas = path.join(salida, 'hojas');
  fs.rmSync(hojas, { recursive: true, force: true });
  fs.mkdirSync(hojas, { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(salida, `${id}.mp4`), '-vf', "select='not(mod(n-15,30))',scale=400:-1,drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=26:fontcolor=yellow:box=1:boxcolor=black,tile=4x2", '-fps_mode', 'vfr', '-q:v', '3', path.join(hojas, 'h_%d.jpg')], { stdio: 'inherit' });
  fs.writeFileSync(path.join(hojas, 'guion.txt'), `${lineas.map(({ seg, texto }) => `${seg.toFixed(1)} s · ${texto}`).join('\n')}\n`);
  return hojas;
}
