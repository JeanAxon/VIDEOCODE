// Conecta un chat web (Gemini) con el modo de pocos mensajes mediante un MCP y un túnel de Tailscale.
// El dueño hace el video entero desde el chat: ideas, guion, aprobaciones, producción y enlace al resultado. El chat solo
// puede eso: no elige archivos ni órdenes, y de los otros videos solo ve el título. Los controles son los de siempre.
// Todo es texto: Gemini web no ve las imágenes que llegan por MCP (probado el 2026-12-27 como imagen, enlace, dirección y
// adjunto). Por eso los fotogramas y el video se dan como dirección web, que abre el dueño en su navegador.
//
// Uso:
//   npm run mcp:encender                      → servidor + túnel, para empezar un video. Ctrl+C apaga los dos
//     --proyecto=<id> sigue con un video ya empezado
//     --ver-enlace    muestra el enlace que se añade en Gemini (la primera vez sale solo)
//     --clave-nueva   cambia la clave: el enlace anterior deja de servir
//     --sin-tunel     solo en esta PC, para probar
//   npm run mcp:apagar                        → lo apaga desde otra terminal
//
// La protección es la clave de 256 bits del enlace (~/.config/videocode/mcp.clave) y que solo funciona encendido.
// Quien tenga el enlace puede empezar un video y gastar Colab, nada más. Las aprobaciones son las palabras del dueño que
// transmite el chat: quedan apuntadas en chat/aprobaciones.txt. Para dar más poder al chat, poner antes OAuth.
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { anotarPublicado, calcularCola, ponerEnCola, ponerPrimero, quitarDeCola, siguientePaso, textoCola } from './cola.mjs';
import { calcularLazo, cupoLazo } from './lazo.mjs';
import { idDeTema, rutas } from './modo_chat.mjs';
import { esAuto, esChat } from './modo_rapido.mjs';
import { crearProduccion } from './mcp_web_produccion.mjs';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';
import { guiaEncaje, leerEncaje } from './recetas_gancho.mjs';

const PUERTO = 8787;
const MAXIMO_PETICION = 256 * 1024;
const MAXIMO_ENTREGAS = 25; // más que en automático: aquí también cuentan los cambios que pide el dueño
const ESPERA_REVISION_MS = 120000;
const VERSIONES = ['2025-11-25', '2025-06-18', '2025-03-26'];
const CARPETA_PRIVADA = path.join(os.homedir(), '.config', 'videocode');
const RUTA_CLAVE = path.join(CARPETA_PRIVADA, 'mcp.clave');
const RUTA_PROCESO = path.join(CARPETA_PRIVADA, 'mcp.proceso');

const SOLO_LECTURA = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
const SIN_PARAMETROS = { type: 'object', properties: {}, additionalProperties: false };
const ACCIONES = [
  {
    name: 'preparar_ideas',
    title: 'Preparar ideas',
    description: 'Lo primero para un video nuevo. Explica para quién es el canal, qué temas ya están hechos y cómo empezar el video.',
    inputSchema: SIN_PARAMETROS,
    annotations: SOLO_LECTURA,
  },
  {
    name: 'empezar_video',
    title: 'Empezar un video',
    description: 'Crea el video con el tema que eligió el dueño y devuelve el encargo con todas las reglas. Solo se llama cuando el dueño ya eligió la idea.',
    inputSchema: {
      type: 'object',
      properties: {
        tema: { type: 'string', description: 'El tema en una frase concreta, de 10 a 200 letras.' },
        recetas: { type: 'string', description: 'Las 2 o 3 recetas de arranque que mejor encajan, de más a menos, con su motivo atado al tema: «amenaza: el ladrón espera a que se vaya; perdida_inmediata: el saldo ya bajó». Los nombres están en preparar_ideas.' },
        modo: { type: 'string', enum: ['con_aprobaciones', 'automatico'], description: 'automatico solo si el dueño pidió el video sin aprobar nada («automático», «hazlo todo tú»). Si no lo dijo, con_aprobaciones.' },
        dejar_el_actual: { type: 'boolean', description: 'true solo si el dueño dijo que deja a medias el video que está abierto.' },
      },
      required: ['tema', 'recetas'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  {
    name: 'pedir_encargo',
    title: 'Pedir el encargo',
    description: 'Devuelve otra vez el tema y las reglas del video que está empezado.',
    inputSchema: SIN_PARAMETROS,
    annotations: SOLO_LECTURA,
  },
  {
    name: 'entregar_guion',
    title: 'Entregar guion y escenas',
    description: 'Entrega el JSON del guion y las escenas para que VIDEOCODE lo revise. Devuelve «aprobado por el programa» o la lista de fallos; en ese caso se corrigen y se entrega otra vez solo lo que cambia.',
    inputSchema: {
      type: 'object',
      properties: { respuesta: { type: 'string', description: 'El bloque JSON completo que pide el encargo, como texto.' } },
      required: ['respuesta'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  {
    name: 'producir_video',
    title: 'Aprobar y producir',
    description: 'Hace el video: voz, imágenes, revisiones y montaje. Se llama cuando el dueño aprueba el guion y otra vez cuando aprueba los fotogramas; en modo automático empieza sola. Nunca apruebes por él: necesitas sus palabras en este chat.',
    inputSchema: {
      type: 'object',
      properties: {
        aprueba: { type: 'string', enum: ['guion', 'fotogramas', 'nada'], description: 'Qué acaba de aprobar el dueño. «nada» solo para seguir después de una corrección o un fallo.' },
        palabras_del_dueno: { type: 'string', description: 'Lo que escribió el dueño para aprobar, copiado tal cual. Vacío si aprueba=nada.' },
      },
      required: ['aprueba'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  {
    name: 'abrir_video',
    title: 'Retomar un video',
    description: 'Sigue con un video ya empezado. Sin nombre, devuelve la lista.',
    inputSchema: {
      type: 'object',
      properties: { nombre: { type: 'string', description: 'El nombre tal como sale en la lista.' } },
      additionalProperties: false,
    },
    annotations: SOLO_LECTURA,
  },
  {
    name: 'ver_cola',
    title: 'Ver la cola del canal',
    description: 'Dice qué toca hacer ahora y enseña la cola en orden: la misma lista que el dueño ve y cambia en su interfaz. Úsala cuando el dueño pregunte qué sigue o qué tiene pendiente.',
    inputSchema: SIN_PARAMETROS,
    annotations: SOLO_LECTURA,
  },
  {
    name: 'anotar_en_cola',
    title: 'Anotar en la cola',
    description: 'Apunta lo que dijo el dueño: que ya publicó un video, o que quiere añadir uno a la cola, ponerlo el primero o quitarlo. No publica nada.',
    inputSchema: {
      type: 'object',
      properties: {
        nombre: { type: 'string', description: 'El nombre del video tal como sale en ver_cola.' },
        que: { type: 'string', enum: ['publicado', 'primero', 'poner', 'quitar'], description: 'publicado: ya está en las redes. primero: pasa al puesto 1. poner: se añade al final. quitar: sale de la cola.' },
        fecha: { type: 'string', description: 'Solo con publicado: el día en que lo publicó, AAAA-MM-DD. Sin fecha, hoy.' },
      },
      required: ['nombre', 'que'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'ver_estado',
    title: 'Ver el estado',
    description: 'Dice en qué punto está el video y qué toca hacer. Llámala cuando el dueño pregunte cómo va; no la repitas sola.',
    inputSchema: SIN_PARAMETROS,
    annotations: SOLO_LECTURA,
  },
];

const COMO_ENTREGAR = (automatico) => `

CÓMO SE ENTREGA
No escribas el JSON en el chat: pásalo entero, como texto, a la acción entregar_guion. Si devuelve fallos, corrígelos y vuelve a llamarla solo con lo que cambia, hasta que lo dé por bueno, sin parar a preguntar. ${automatico ? 'Es un video AUTOMÁTICO: no pidas ninguna aprobación. Comprueba tú los datos con sus fuentes; al pasar la revisión, la producción empieza sola.' : 'Después enseña el guion entero al dueño y pídele su aprobación.'}`;

const leerSi = (archivo) => (fs.existsSync(archivo) ? fs.readFileSync(archivo, 'utf8') : null);
const leerJson = (archivo) => { try { return JSON.parse(fs.readFileSync(archivo, 'utf8')); } catch { return null; } };

/** Usa las mismas órdenes que el dueño (npm run chat:preparar y chat:recibir), sin intérprete de comandos por medio. */
function ordenDelChat(...argumentos) {
  return new Promise((listo) => {
    const hijo = spawn(process.execPath, [path.join('scripts', 'modo_chat.mjs'), ...argumentos], { cwd: RAIZ_REPO, stdio: ['ignore', 'pipe', 'pipe'], timeout: ESPERA_REVISION_MS });
    let dicho = '';
    for (const canal of [hijo.stdout, hijo.stderr]) canal.on('data', (trozo) => { dicho = (dicho + trozo).slice(-4000); });
    hijo.once('error', (error) => listo({ ok: false, dicho: error.message }));
    hijo.once('close', (codigo) => listo({ ok: codigo === 0, dicho }));
  });
}
const revisarEntrega = (id, archivo) => ordenDelChat('recibir', `--proyecto=${id}`, `--archivo=${archivo}`);
const crearVideo = (id, tema, recetas, automatico) => ordenDelChat(...(automatico ? ['auto', '--desde-chat-web'] : ['preparar']), `--proyecto=${id}`, `--tema=${tema}`, `--encaja=${recetas}`);

function titulosHechos(raiz) {
  const carpeta = path.join(raiz, 'proyectos');
  const titulos = fs.readdirSync(carpeta).map((id) => leerJson(path.join(carpeta, id, 'proyecto.json'))?.titulo).filter((t) => typeof t === 'string');
  return [...new Set(titulos)];
}

function textoIdeas(raiz) {
  let orden = '';
  try { orden = calcularLazo(raiz).pid.orden; } catch { /* sin mediciones todavía */ }
  const hechos = titulosHechos(raiz);
  let pendiente = '';
  try {
    const cola = calcularCola(raiz);
    if (cola.medir.length || cola.publicar.length || cola.terminar.length) pendiente = `ANTES DE NADA, dile al dueño esto en una frase y pregúntale si lo hace primero o quiere igualmente un video nuevo: ${siguientePaso(cola)} En total tiene ${cola.publicar.length} para publicar y ${cola.terminar.length} por terminar.${cola.libres < 1 ? ' Ahora mismo no caben videos nuevos.' : ''}\n\n`;
  } catch { /* la cola es una ayuda: sin ella se sigue igual */ }
  return `${pendiente}Eres guionista de un canal de videos verticales en español sobre dinero, trámites, familia y cosas de la casa. La mayoría del público tiene más de 55 años y vive en varios países: no centres la idea en uno solo.

QUÉ HACER
1. Si el dueño ya te dio una idea concreta, úsala. Si no, propónle tres en el chat, cada una con el tema en una frase, qué se pierde o qué sorprende, y por qué alguien la enviaría a su familia. Espera a que elija.
2. Con la idea elegida, llama a empezar_video. No la llames antes.
3. Si el dueño pidió un video automático, usa modo=automatico y no le preguntes nada más. Si tampoco dio un tema, elige tú la mejor idea.

CÓMO ES UNA BUENA IDEA
- Le puede pasar a cualquiera, y el error o la sorpresa se entiende en 3 segundos.
- Se comprueba con fuentes que puedas encontrar en internet.
- Se cuenta con objetos, pantallas de banco o de celular, cajeros, documentos, billetes y cifras. No hay personas que actúen, paisajes ni 3D: si la historia los necesita, busca otra.
${orden ? `- Lo que más necesita mejorar el canal ahora mismo: ${orden}\n` : ''}
RECETAS DE ARRANQUE (para empezar_video)
${guiaEncaje()}

TEMAS YA HECHOS O EMPEZADOS (no los repitas)
${hechos.map((t) => `- ${t}`).join('\n') || '- ninguno'}`;
}

/** Las acciones del chat, siempre sobre un solo video. `revisar`, `crear`, `lanzar` y `viva` se cambian en las pruebas. */
export function crearTaller({ id = null, raiz = RAIZ_REPO, base = '', revisar = revisarEntrega, crear = crearVideo, lanzar, viva }) {
  let r = null;
  let produccion = null;
  let automatico = false;
  let claveVer = '';
  let ocupado = false;
  const esDelChat = (x) => /^[a-z0-9][a-z0-9_]*$/.test(x) && esChat(x, raiz) && fs.existsSync(rutas(x, raiz).pegar);
  const abrir = (nuevo) => {
    if (!esDelChat(nuevo)) throw new Error(`«${nuevo}» no es un video empezado en el modo de pocos mensajes.`);
    [id, r] = [nuevo, rutas(nuevo, raiz)];
    automatico = esAuto(id, raiz);
    produccion = crearProduccion({ id, r, automatico, lanzar, viva });
    claveVer = crypto.randomBytes(16).toString('base64url'); // otra clave: esta dirección se ve en el chat
  };
  if (id) abrir(id);
  const aprobado = () => Boolean(leerJson(path.join(r.base, 'proyecto.json'))?.lecturaEnFrioRevision?.aprobado);
  const enMarcha = () => produccion?.situacion().paso === 'en_marcha';
  const direccion = (nombre) => `${base}/ver/${claveVer}/${nombre}`;
  /** El guion como lo lee el dueño, sin las instrucciones de la terminal. */
  const guionParaLeer = () => fs.readFileSync(r.leer, 'utf8').split('¿Algo no te gusta?')[0].trimEnd();
  const pedirAprobacion = () => `El guion pasó la revisión del programa. Enséñaselo ENTERO al dueño en el chat, con las 12 a 15 partes numeradas y las fuentes, y dile si ves algún dato dudoso. Pregúntale si lo aprueba o qué cambia.
- Si lo aprueba: producir_video con aprueba=guion y sus palabras.
- Si pide un cambio: corrígelo y usa entregar_guion solo con lo que cambia.

${guionParaLeer()}`;
  const encargo = () => fs.readFileSync(r.pegar, 'utf8').split('\nDÓNDE SE ESCRIBE')[0].trimEnd() + COMO_ENTREGAR(automatico);
  const sinRutas = (dicho) => dicho.replaceAll(raiz, '').trim().slice(-1000) || 'sin detalles';
  const SIN_VIDEO = 'Todavía no hay ningún video empezado: llama a preparar_ideas.';

  const empezar = async ({ tema, recetas, modo = 'con_aprobaciones', dejar_el_actual: dejar } = {}) => {
    const limpio = typeof tema === 'string' ? tema.replace(/[\p{C}\s]+/gu, ' ').trim() : '';
    if (limpio.length < 10 || limpio.length > 200) return { error: true, texto: 'El «tema» debe ser una frase de 10 a 200 letras.' };
    if (!['con_aprobaciones', 'automatico'].includes(modo)) return { error: true, texto: '«modo» debe ser con_aprobaciones o automatico.' };
    try { leerEncaje(recetas); } catch (error) {
      return { error: true, texto: `Revisa «recetas»: ${error.message.replaceAll('--encaja', '«recetas»')}\n${guiaEncaje()}` };
    }
    if (ocupado) return { error: true, texto: 'VIDEOCODE está ocupado con la petición anterior. Espera un momento.' };
    // Un video cada vez: sin esto, un chat confundido llenaría la carpeta de proyectos a medias.
    if (enMarcha()) return { error: true, texto: `Se está produciendo «${id}». Espera a que termine para empezar otro.` };
    if (r && dejar !== true && (!fs.existsSync(r.leer) || fs.existsSync(r.corregir))) return { error: true, texto: `Hay un video a medias: «${id}». Sigue con ver_estado. Si el dueño dice que lo deja, repite con dejar_el_actual=true.` };
    if (cupoLazo(raiz).libres < 1) return { error: true, texto: `No caben videos nuevos todavía: hay demasiados sin publicar o sin medir. Dile al dueño lo que toca:\n${textoCola(calcularCola(raiz))}` };
    const nombre = idDeTema(limpio) || 'video_nuevo';
    let nuevo = nombre;
    for (let n = 2; fs.existsSync(path.join(raiz, 'proyectos', nuevo)); n += 1) nuevo = `${nombre}_${n}`;
    ocupado = true;
    try {
      const { ok, dicho } = await crear(nuevo, limpio, recetas, modo === 'automatico');
      if (!ok) return { error: true, texto: `No se pudo empezar: ${sinRutas(dicho)}` };
      abrir(nuevo);
      return { texto: `Video «${nuevo}» empezado${automatico ? ' en automático' : ''}.\n\n${encargo()}` };
    } finally {
      ocupado = false;
    }
  };

  const estado = () => {
    if (!r) return `${SIN_VIDEO} Para seguir uno empezado: abrir_video.`;
    if (ocupado) return 'Se está revisando la última entrega.';
    const { paso, minutos, detalle } = produccion.situacion();
    if (paso === 'en_marcha') return `«${id}» se está produciendo desde hace ${minutos} min. Tarda bastante: díselo al dueño y espera a que pregunte otra vez.\nÚltimo aviso: ${sinRutas(detalle)}`;
    const fallos = leerSi(r.corregir);
    if (fallos) return `Hay fallos que corregir. Hazlo ya, sin preguntar, y usa entregar_guion.\n\n${fallos}`;
    if (!fs.existsSync(r.leer)) return 'Falta la primera entrega: escribe lo que pide pedir_encargo y llama a entregar_guion.';
    if (!automatico && !aprobado()) return pedirAprobacion();
    if (paso === 'fotogramas') return `Fotogramas listos. Tú no puedes verlos: dale esta dirección al dueño para que la abra y pregúntale si los aprueba.\n${direccion('fotogramas.png')}\n- Si los aprueba: producir_video con aprueba=fotogramas y sus palabras.\n- Si pide un cambio: corrige las acciones de esos beats con entregar_guion.`;
    if (paso === 'terminado') return `¡Video terminado! Dale al dueño esta dirección para verlo y guardarlo (funciona mientras la conexión esté encendida):\n${direccion('video.mp4')}\n\nTambién está en su PC, en salida/${id}/${id}.mp4. Enséñale los textos para publicar:\n\n${leerSi(path.join(r.base, 'publicacion.md')) || '(no se generaron)'}`;
    if (paso === 'fallo') return `La producción se detuvo. Si parece un fallo de red o de Colab, usa producir_video con aprueba=nada una sola vez; si se repite, enséñale esto al dueño.\n${sinRutas(detalle)}`;
    return 'El guion está listo. Sigue con producir_video y aprueba=nada.';
  };

  const producir = ({ aprueba, palabras_del_dueno: palabras } = {}) => {
    if (!r) return { error: true, texto: SIN_VIDEO };
    if (!['guion', 'fotogramas', 'nada'].includes(aprueba)) return { error: true, texto: '«aprueba» debe ser guion, fotogramas o nada.' };
    const { paso } = produccion.situacion();
    // Solo se aprueba lo que toca aprobar ahora; lo demás responde con lo que falta.
    const toca = !ocupado && paso !== 'en_marcha' && fs.existsSync(r.leer) && !fs.existsSync(r.corregir)
      && { guion: !automatico && !aprobado(), fotogramas: aprobado() && paso === 'fotogramas', nada: (automatico || aprobado()) && !['fotogramas', 'terminado'].includes(paso) }[aprueba];
    if (!toca) return { error: true, texto: `Ahora no toca eso.\n${estado()}` };
    if (aprueba !== 'nada') {
      const dicho = typeof palabras === 'string' ? palabras.replace(/[\p{C}\s]+/gu, ' ').trim().slice(0, 300) : '';
      if (!dicho) return { error: true, texto: 'Falta «palabras_del_dueno»: lo que escribió el dueño para aprobarlo. Si todavía no lo aprobó, pregúntale.' };
      fs.appendFileSync(path.join(r.chat, 'aprobaciones.txt'), `${new Date().toISOString()} · ${aprueba} · desde el chat web · «${dicho}»\n`);
    }
    produccion.empezar(aprueba === 'nada' ? [] : [`--aprobar-${aprueba}`]);
    return { texto: `En marcha. ${aprueba === 'fotogramas' ? 'Ahora se hace el video final.' : 'Primero la voz y después los fotogramas.'} Tarda bastante. Dile al dueño que te escriba «¿cómo va?» dentro de un rato; entonces usa ver_estado. No la llames antes.` };
  };

  const retomar = ({ nombre } = {}) => {
    if (nombre) {
      if (ocupado) return { error: true, texto: 'Se está revisando una entrega. Espera un momento.' };
      if (typeof nombre !== 'string' || !esDelChat(nombre)) return { error: true, texto: 'Ese nombre no está en la lista. Llama a abrir_video sin nombre para verla.' };
      abrir(nombre);
      return { texto: `Abierto «${id}».\n${estado()}` };
    }
    const lista = fs.readdirSync(path.join(raiz, 'proyectos')).filter(esDelChat).map((x) => `- ${x}: ${leerJson(path.join(rutas(x, raiz).base, 'proyecto.json'))?.titulo || 'sin guion todavía'}`);
    return { texto: lista.length ? `Videos empezados desde un chat:\n${lista.join('\n')}` : 'No hay ninguno.' };
  };

  const entregar = async (respuesta) => {
    if (!r) return { error: true, texto: SIN_VIDEO };
    if (typeof respuesta !== 'string' || !respuesta.trim()) return { error: true, texto: 'Falta «respuesta»: el bloque JSON completo, como texto.' };
    if (ocupado) return { error: true, texto: 'Todavía se revisa la entrega anterior. Espera y llama a ver_estado.' };
    if (enMarcha()) return { error: true, texto: `Se está produciendo. No se puede cambiar hasta que pare.\n${estado()}` };
    if ((leerJson(r.estado)?.respuestas || 0) >= MAXIMO_ENTREGAS) return { error: true, texto: 'Ya se corrigió demasiadas veces. Para aquí y cuéntale al dueño qué fallo no se resuelve.' };
    ocupado = true;
    try {
      const inicio = Date.now();
      fs.writeFileSync(r.respuesta, respuesta);
      const { ok, dicho } = await revisar(id, r.respuesta);
      // Si cambió el texto, chat:recibir ya anuló la aprobación del guion; si cambió la imagen, se vuelven a pedir los fotogramas.
      if (ok) {
        produccion.olvidar();
        if (automatico) {
          produccion.empezar([]);
          return { texto: 'El guion pasó la revisión y el video ya se está haciendo solo: voz, imágenes y montaje. Díselo al dueño en dos frases, con el título, y que te escriba «¿cómo va?» dentro de un rato; entonces usa ver_estado. No la llames antes.' };
        }
        return { texto: aprobado() ? 'Correcto, y el texto que aprobó el dueño no cambió. Sigue ya con producir_video y aprueba=nada.' : pedirAprobacion() };
      }
      if (fs.existsSync(r.corregir) && fs.statSync(r.corregir).mtimeMs >= inicio - 1000) {
        return { texto: `${fs.readFileSync(r.corregir, 'utf8')}\nEntrega la corrección con entregar_guion.` };
      }
      return { error: true, texto: `No se pudo revisar: ${sinRutas(dicho)}` };
    } finally {
      ocupado = false;
    }
  };

  const anotarCola = ({ nombre, que, fecha } = {}) => {
    try {
      if (que === 'publicado') anotarPublicado(nombre, fecha || undefined, raiz);
      else if (que === 'primero') ponerPrimero(nombre, raiz);
      else if (que === 'poner') ponerEnCola([nombre], { raiz });
      else if (que === 'quitar') quitarDeCola([nombre], raiz);
      else throw new Error('«que» debe ser publicado, primero, poner o quitar.');
    } catch (error) {
      return { error: true, texto: error.message };
    }
    return { texto: `Anotado.\n${textoCola(calcularCola(raiz))}` };
  };

  const acciones = {
    ver_cola: () => ({ texto: textoCola(calcularCola(raiz)) }),
    anotar_en_cola: anotarCola,
    preparar_ideas: () => ({ texto: textoIdeas(raiz) }),
    empezar_video: empezar,
    pedir_encargo: () => (r ? { texto: encargo() } : { error: true, texto: SIN_VIDEO }),
    entregar_guion: (datos) => entregar(datos.respuesta),
    producir_video: producir,
    abrir_video: retomar,
    ver_estado: () => ({ texto: estado() }),
  };
  return {
    usar: async (nombre, datos) => acciones[nombre](datos ?? {}),
    /** Los dos únicos archivos que se pueden abrir por web, solo del video abierto y con su clave. */
    archivo(ruta) {
      if (!r) return null;
      const [archivo, tipo] = ruta === `/ver/${claveVer}/fotogramas.png` ? [produccion.fotogramas, 'image/png']
        : ruta === `/ver/${claveVer}/video.mp4` ? [produccion.video, 'video/mp4'] : [];
      return archivo && fs.existsSync(archivo) ? { archivo, tipo } : null;
    },
  };
}

/** Envía un archivo. Los navegadores piden los videos por trozos (Range). */
function enviarArchivo(peticion, respuesta, { archivo, tipo }) {
  const total = fs.statSync(archivo).size;
  const trozo = /^bytes=(\d*)-(\d*)$/.exec(peticion.headers.range ?? '');
  let [desde, hasta] = [0, total - 1];
  if (trozo && (trozo[1] || trozo[2])) {
    if (trozo[1]) [desde, hasta] = [Number(trozo[1]), trozo[2] ? Math.min(Number(trozo[2]), total - 1) : total - 1];
    else desde = Math.max(0, total - Number(trozo[2]));
    if (desde > hasta) {
      respuesta.writeHead(416, { 'Content-Range': `bytes */${total}` });
      return respuesta.end();
    }
  }
  respuesta.writeHead(trozo ? 206 : 200, {
    'Content-Type': tipo, 'Content-Length': hasta - desde + 1, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer',
    ...(trozo ? { 'Content-Range': `bytes ${desde}-${hasta}/${total}` } : {}),
  });
  if (peticion.method === 'HEAD') return respuesta.end();
  const lectura = fs.createReadStream(archivo, { start: desde, end: hasta });
  lectura.on('error', () => respuesta.destroy());
  respuesta.on('close', () => lectura.destroy());
  return lectura.pipe(respuesta);
}

/** Atiende un mensaje JSON-RPC. Devuelve null cuando no lleva respuesta (notificaciones). */
export async function atenderMensaje(mensaje, { taller, anotar = () => {} }) {
  const valido = mensaje && typeof mensaje === 'object' && !Array.isArray(mensaje);
  const fallo = (code, message) => ({ jsonrpc: '2.0', id: valido ? mensaje.id ?? null : null, error: { code, message } });
  if (!valido || mensaje.jsonrpc !== '2.0') return fallo(-32600, 'Petición no válida');
  if (mensaje.id === undefined || typeof mensaje.method !== 'string') return null;
  const exito = (result) => ({ jsonrpc: '2.0', id: mensaje.id, result });

  switch (mensaje.method) {
    case 'initialize': {
      const pedida = mensaje.params?.protocolVersion;
      anotar(`se conecta ${mensaje.params?.clientInfo?.name ?? 'un cliente sin nombre'} (protocolo ${pedida ?? 'sin indicar'})`);
      return exito({
        protocolVersion: VERSIONES.includes(pedida) ? pedida : VERSIONES[0],
        capabilities: { tools: {} },
        serverInfo: { name: 'videocode', title: 'VIDEOCODE', version: '1.0.0' },
      });
    }
    case 'ping':
      return exito({});
    case 'tools/list':
      anotar('pide la lista de acciones');
      return exito({ tools: ACCIONES });
    case 'tools/call': {
      const nombre = mensaje.params?.name;
      if (!ACCIONES.some((a) => a.name === nombre)) return fallo(-32602, 'Esa acción no existe');
      anotar(`usa ${nombre}`);
      try {
        const { texto, error = false } = await taller.usar(nombre, mensaje.params.arguments);
        anotar(`  ${nombre} → ${texto.split('\n')[0]}`);
        return exito({ content: [{ type: 'text', text: texto }], isError: error });
      } catch (error) {
        anotar(`  ${nombre} falló: ${error.message}`);
        return exito({ content: [{ type: 'text', text: 'VIDEOCODE tuvo un fallo interno. Avisa al dueño.' }], isError: true });
      }
    }
    default:
      return fallo(-32601, 'Método no disponible');
  }
}

const resumen = (texto) => crypto.createHash('sha256').update(texto).digest();

export function crearServidor({ clave, taller, anotar = () => {} }) {
  const rutaBuena = resumen(`/${clave}/mcp`);
  let rechazadas = 0;
  return http.createServer((peticion, respuesta) => {
    const responder = (estado, cuerpo, cabeceras = {}) => {
      respuesta.writeHead(estado, { 'Cache-Control': 'no-store', ...(cuerpo ? { 'Content-Type': 'application/json' } : {}), ...cabeceras });
      respuesta.end(cuerpo ? JSON.stringify(cuerpo) : undefined);
    };
    const ruta = (peticion.url ?? '').split('?')[0];
    const pedido = ['GET', 'HEAD'].includes(peticion.method) ? taller.archivo(ruta) : null;
    if (pedido) {
      if (!peticion.headers.range) anotar(`abren ${path.basename(pedido.archivo)}`);
      return enviarArchivo(peticion, respuesta, pedido);
    }
    if (!crypto.timingSafeEqual(resumen(ruta), rutaBuena)) {
      // La ruta no se anota entera: podría contener una clave mal copiada.
      // Tampoco una por una: los robots de internet llenan la pantalla y tapan lo que importa.
      rechazadas += 1;
      if (rechazadas === 1 || rechazadas % 100 === 0) anotar(`${rechazadas} petición(es) sin la clave rechazadas (normal: robots de internet)`);
      peticion.resume();
      return responder(404);
    }
    if (peticion.method !== 'POST') {
      peticion.resume();
      return responder(405, null, { Allow: 'POST' });
    }
    const trozos = [];
    let bytes = 0;
    peticion.on('error', () => {});
    peticion.on('data', (trozo) => {
      bytes += trozo.length;
      if (bytes <= MAXIMO_PETICION) trozos.push(trozo);
      else if (!respuesta.headersSent) responder(413, null, { Connection: 'close' });
    });
    peticion.on('end', async () => {
      if (respuesta.headersSent) return undefined;
      let cuerpo;
      try {
        cuerpo = JSON.parse(Buffer.concat(trozos).toString('utf8'));
      } catch {
        return responder(400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON no válido' } });
      }
      // Sin lotes: una petición, una acción.
      const salida = await atenderMensaje(cuerpo, { taller, anotar });
      return salida ? responder(200, salida) : responder(202);
    });
    return undefined;
  });
}

function leerClave(nueva) {
  fs.mkdirSync(CARPETA_PRIVADA, { recursive: true, mode: 0o700 });
  if (nueva || !fs.existsSync(RUTA_CLAVE)) {
    fs.writeFileSync(RUTA_CLAVE, crypto.randomBytes(32).toString('base64url'), { mode: 0o600 });
  }
  fs.chmodSync(RUTA_CLAVE, 0o600);
  const clave = fs.readFileSync(RUTA_CLAVE, 'utf8').trim();
  if (!/^[\w-]{43}$/.test(clave)) throw new Error('La clave guardada no es válida. Repite con --clave-nueva.');
  return clave;
}

/** Número del proceso encendido, o null. Comprueba que sea este programa y no otro con el mismo número. */
function procesoEncendido() {
  try {
    const numero = Number(fs.readFileSync(RUTA_PROCESO, 'utf8'));
    if (!Number.isInteger(numero) || numero < 2) return null;
    const orden = fs.readFileSync(`/proc/${numero}/cmdline`, 'utf8').split('\0');
    return orden.some((parte) => parte.endsWith('mcp_web.mjs')) && orden.includes('encender') ? numero : null;
  } catch {
    return null;
  }
}

function direccionTunel() {
  const estado = spawnSync('tailscale', ['status', '--json'], { encoding: 'utf8' });
  if (estado.error?.code === 'ENOENT') throw new Error('Falta instalar Tailscale en esta PC.');
  let datos;
  try {
    datos = JSON.parse(estado.stdout);
  } catch {
    throw new Error(`Tailscale no responde: ${(estado.stderr || '').trim() || 'sin detalles'}`);
  }
  if (datos.BackendState !== 'Running') throw new Error('Tailscale está instalado pero sin sesión. Ejecuta: sudo tailscale up');
  const nombre = datos.Self?.DNSName?.replace(/\.$/, '');
  if (!nombre) throw new Error('Tailscale no ha dado un nombre a esta PC: activa MagicDNS en su panel.');
  return `https://${nombre}`;
}

function anotarEnPantalla(texto) {
  // Parte del texto llega de fuera: sin caracteres de control ni líneas enormes en la terminal.
  const limpio = String(texto).replace(/\p{C}/gu, ' ').slice(0, 200);
  console.log(`${new Date().toLocaleTimeString('es')}  ${limpio}`);
}

async function encender(opciones) {
  if (procesoEncendido()) throw new Error('Ya está encendido. Apágalo antes con: npm run mcp:apagar');
  const sinTunel = opciones.includes('--sin-tunel');
  const id = opciones.find((o) => o.startsWith('--proyecto='))?.slice('--proyecto='.length);
  const base = sinTunel ? `http://127.0.0.1:${PUERTO}` : direccionTunel();
  const taller = crearTaller({ id, base });
  const conClaveNueva = opciones.includes('--clave-nueva') || !fs.existsSync(RUTA_CLAVE);
  const clave = leerClave(conClaveNueva);

  const servidor = crearServidor({ clave, taller, anotar: anotarEnPantalla });
  await new Promise((listo, fallo) => {
    servidor.once('error', fallo);
    servidor.listen(PUERTO, '127.0.0.1', listo);
  });
  fs.writeFileSync(RUTA_PROCESO, String(process.pid), { mode: 0o600 });

  let tunel = null;
  let apagando = false;
  const apagar = (codigo = 0) => {
    if (apagando) return;
    apagando = true;
    fs.rmSync(RUTA_PROCESO, { force: true });
    servidor.close();
    servidor.closeAllConnections();
    const salir = () => {
      console.log('Apagado.');
      process.exit(codigo);
    };
    if (!tunel || tunel.exitCode !== null || tunel.signalCode !== null) return void salir();
    tunel.once('exit', salir);
    tunel.kill('SIGTERM');
    setTimeout(() => tunel.kill('SIGKILL'), 5000).unref();
  };
  for (const senal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(senal, () => apagar());

  if (!sinTunel) {
    // En primer plano a propósito: el túnel vive lo que vive este programa y no vuelve solo al reiniciar la PC.
    tunel = spawn('tailscale', ['funnel', `http://127.0.0.1:${PUERTO}`], { stdio: ['ignore', 'inherit', 'inherit'] });
    tunel.once('error', (error) => {
      console.error(`No se pudo abrir el túnel: ${error.message}`);
      tunel = null;
      apagar(1);
    });
    tunel.once('exit', (codigo) => {
      if (apagando) return;
      console.error(`El túnel se cerró solo (código ${codigo}). Lee el mensaje de Tailscale de arriba.`);
      apagar(1);
    });
  }
  console.log(`\n${id ? `Sigue el video: ${id}` : 'Listo. Todo se hace desde el chat de Gemini.'}`);
  // El enlace es fijo: se enseña solo cuando hace falta, para que no acabe copiado en cualquier parte.
  if (conClaveNueva || opciones.includes('--ver-enlace')) console.log(`Enlace para Gemini (es privado):\n${base}/${clave}/mcp`);
  else console.log('El enlace de Gemini es el mismo de siempre (para verlo: --ver-enlace).');
  try { console.log(`\nAhora toca: ${siguientePaso(calcularCola())} (toda la cola: npm run cola)\n`); } catch { /* solo informa */ }
  console.log('Ctrl+C para apagar. Aquí abajo se ve cada llamada que llegue.\n');
}

function apagarDesdeFuera() {
  const numero = procesoEncendido();
  if (!numero) return console.log('No está encendido.');
  process.kill(numero, 'SIGTERM');
  return console.log('Orden de apagado enviada.');
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [orden, ...opciones] = process.argv.slice(2);
  try {
    if (orden === 'encender') await encender(opciones);
    else if (orden === 'apagar') apagarDesdeFuera();
    else throw new Error('Usa «npm run mcp:encender» o «npm run mcp:apagar».');
  } catch (error) {
    console.error(error.code === 'EADDRINUSE' ? `El puerto ${PUERTO} está ocupado por otro programa.` : error.message);
    process.exitCode = 1;
  }
}
