// Contenido del modo de pocos mensajes (lo usa modo_chat.mjs): el texto que el dueño pega en el chat, la lectura de la
// respuesta, su revisión antes de gastar voz y lo que se escribe en el proyecto. No abre navegadores ni usa la red.
//
// El vocabulario visual sale de libreria/laboratorio2d/catalogo.js: una pieza nueva sin explicación aquí hace fallar
// probar_chat.mjs, así el texto nunca se queda atrás de la librería.
import {
  ACENTOS_NOMBRES_LAB, ACTORES_DIRECTOR, FORMAS_PUNTOS, OBJETOS_LAB, RELACIONES_DIRECTOR, TAMANOS_DIRECTOR, VALORES_BIBLIOTECA, VERBOS_DIRECTOR,
} from '../libreria/laboratorio2d/catalogo.js';
import { TIPOS_FILA } from '../libreria/laboratorio2d/escena.js';
import { auditarNarrativaBorrador, compilarBorradorAGuion, parsearBorradorMarkdown } from './compilar_guion.mjs';
import { validarEscenasDirector } from './esquema_laboratorio.mjs';
import { cifrasHabladas } from './juez_direccion.mjs';
import { SE_OYE } from './efectos_sonido.mjs';
import { cargarCatalogoSfx } from './limites_duros.mjs';
import { CAUSAS } from './lazo.mjs';
import { vozDeProyecto } from './nucleo_proyectos.mjs';
import { estimarAnclas } from './muestras_estilo.mjs';
import { hacerFuentes, revisarFuentes, revisarPlan } from './plan_flash.mjs';

export const ARQUETIPOS = ['emergencia_familiar', 'error_irreversible_24h', 'trampa_buena_fe', 'incentivos', 'cifra_oculta', 'error_comun', 'riesgo_evitable', 'documento', 'dos_personas', 'regla_pais'];
const TIPOS_PREDICCION = ['formula', 'cambio', 'exploratorio'];
/** Duración libre: solo lo justo para que haya gancho, desarrollo y cierre. Sin máximo. */
export const BEATS_MIN = 3;

/* ------------------------------------------------------------------ vocabulario explicado */

export const NOTA_ACTOR = {
  objeto: 'un dibujo del catálogo: {objeto, texto?, subtexto?, valor?, hasta?, app?, acento?, acento2?, mayor?}',
  cifra: 'un número grande: {valor, desde?, prefijo?, sufijo?, decimales?, etiqueta?}',
  etiqueta: 'un rótulo: {texto de 30 letras o menos}',
  titular: 'una frase grande: {texto de 40 letras o menos, resaltar?}',
  puntos: 'un grupo donde cada punto es una unidad (dólares, meses, personas): {cantidad, maximo?, forma?, columnas?, figura?:"billete"}',
  pantalla: 'un celular con una app: {app, filas}; caben unas 5 filas',
  cajero: 'un cajero automático: {app, filas}; caben 2 filas (1 dato y 1 boton); la fila "ranura" ya existe y se puede subrayar',
  documento: 'un papel: {titulo, subtitulo, filas de tipo linea}',
  linea_tiempo: 'una línea que se dibuja: {desde, hasta, paso?, unidad?}',
  barra: 'una barra que se llena: {valor, maximo, prefijo?, etiqueta?, figura?:"billetes"}',
  deslizador: 'un control entre dos extremos: {izquierda, derecha, etiqueta?, valor de 0 a 1}',
  personaje: `una persona o animal que actúa: {quien, hace?, gesto?, al_accionar?: gesto o postura por defecto al accionar, plano?: "cara" = retrato de cerca, mira?: frente|izquierda|derecha, peinado?, lentes?: true|false}. quien: ${VALORES_BIBLIOTECA.personaje.quien.join(' ')}. hace: ${VALORES_BIBLIOTECA.personaje.hace.join(' ')}. gesto: ${VALORES_BIBLIOTECA.personaje.gesto.join(' ')}`,
  lugar: `un sitio, siempre detrás; los personajes (hasta 3) aparecen con sobre=<lugar> y quedan de pie en su suelo: {lugar, hora?, clima?, marco?: "tarjeta"|"lleno" (lleno ocupa el cuadro amplio sin borde)}. lugar: ${VALORES_BIBLIOTECA.lugar.lugar.join(' ')}. hora: ${VALORES_BIBLIOTECA.lugar.hora.join(' ')}. clima: ${VALORES_BIBLIOTECA.lugar.clima.join(' ')}`,
  cosa: `una cosa cotidiana: {cosa}. cosa: ${VALORES_BIBLIOTECA.cosa.cosa.join(' ')}`,
};

export const NOTA_OBJETO = {
  celular: '', tarjeta: 'texto = número', billetes: '', moneda: '', contrato: '', caja_fuerte: '', candado: '', casa: '', banco: '', cronometro: '',
  calendario: 'valor, hasta y subtexto: "mes" o "día"; accionar pasa las hojas', reloj_arena: '', balanza: 'texto y subtexto = los dos platos', alcancia: '',
  persona: 'texto; mayor: true = una abuela, rotúlala como mujer; con valor y hasta envejece al accionar', cadena: 'texto', lupa: 'texto',
  cajero_corte: 'el cajero por dentro; subtexto = aviso de falla', tapa: 'accionar = la arrancan', ladron: '',
  tarjeta_reverso: 'texto = teléfono; accionar = gira', bandeja: 'texto; accionar = se llena', foto: 'texto y subtexto',
  contador: 'valor y hasta', engranajes: '', termometro: 'texto', bateria: '', cerebro: '', tuberia: '',
  auto: '', avion: '', cohete: '', barco: '', arbol: '', perro: '', gato: '', planeta: '', piramide: '', corazon: '', libro: '', trofeo: '',
};

export const NOTA_VERBO = {
  aparecer: 'entra; lleva UNA relación con algo que ya está (el primero de todos va sin relación)', salir: 'se va', mover: 'cambia de sitio; lleva una relación',
  transformar: 'se convierte en otro actor en el mismo lugar: a=<actor>', contar: 'cifra o barra llega a valor=<n>', valor: 'deslizador o barra a valor=<n>',
  marcar: 'colorea cantidad=<n> puntos', sumar: 'entran cantidad=<n> puntos', restar: 'salen cantidad=<n> puntos', reorganizar: `los puntos forman forma=<${FORMAS_PUNTOS.join('/')}>`,
  viajar: 'cantidad=<n> puntos vuelan hasta a=<actor>', resaltar: 'pulso y anillo', tachar: 'raya encima; admite fila=', accionar: 'acción propia de un objeto, o cambio de gesto/postura en un personaje (admite gesto=<...> y hace=<...> en la misma acción)',
  dibujar: 'la linea_tiempo avanza hasta valor=<n>', conectar: 'flecha hasta a=<actor>, con texto=<18 letras o menos>', crecer: 'factor=1.4', encoger: 'factor=0.7', sacudir: 'temblor de alarma',
  tocar: 'la cámara va a una fila boton, que pasa a su confirmacion: fila=<id>', cambiar: 'una fila pasa a otro valor: fila=<id>, valor=<v>', subrayar: 'la cámara se acerca a leer una fila: fila=<id>', mostrar: 'aparece una fila con oculta:true: fila=<id>',
};

export const NOTA_FILA = {
  dato: '{etiqueta, valor, prefijo?, sufijo?}', texto: '{texto}', boton: '{texto, confirmacion?, estilo?:"secundario"}', mensaje: '{texto de 18 letras o menos, lado:"otro" o "yo"}', video: '{texto}', linea: '{etiqueta de 20 letras o menos, valor, prefijo?}',
};

/** Dos beats de muestra. probar_chat.mjs comprueba que pasan la misma revisión que un video real. */
export const EJEMPLO = {
  actores: {
    cajero: { tipo: 'cajero', app: 'Tu banco', acento: 'azul', filas: [{ id: 'saldo', tipo: 'dato', etiqueta: 'Saldo', valor: 480, prefijo: '$' }, { id: 'otro', tipo: 'boton', texto: 'Otro retiro' }] },
    tu: { tipo: 'objeto', objeto: 'persona', acento: 'azul', tamano: 'chico' },
    ladron: { tipo: 'objeto', objeto: 'ladron', acento: 'naranja', tamano: 'chico' },
    tapa: { tipo: 'objeto', objeto: 'tapa', acento: 'naranja' },
    billetes: { tipo: 'puntos', figura: 'billete', cantidad: 0, maximo: 5, forma: 'fila', acento: 'verde' },
  },
  beats: [
    {
      n: 1, titular: 'TE LO DESCONTÓ', enfasis: ['descontó'], texto: 'El cajero te descontó el dinero pero nunca te dio los billetes. Si te vas en ese momento otro puede llevárselos.',
      acciones: ['inicio | aparecer | cajero', 'descontó | cambiar | cajero | fila=saldo, valor=380', 'nunca | subrayar | cajero | fila=ranura', 'vas | aparecer | tu | a_la_izquierda_de=cajero', 'otro | aparecer | ladron | junto_a=cajero', 'llevárselos | accionar | ladron'],
    },
    {
      n: 2, titular: 'LA TAPA', enfasis: ['tapa'], texto: 'A veces alguien tapó la ranura con una pieza de plástico. Tus billetes sí salieron pero chocaron contra esa tapa.',
      acciones: ['inicio | salir | tu', 'alguien | resaltar | ladron', 'ranura | aparecer | tapa | sobre=cajero, fila=ranura', 'plástico | resaltar | tapa', 'billetes | aparecer | billetes | debajo_de=tapa', 'salieron | sumar | billetes | cantidad=5', 'chocaron | sacudir | billetes', 'tapa | accionar | tapa'],
    },
  ],
};

/* ------------------------------------------------------------------ texto para pegar */

const linea = (notas, nombres) => nombres.map((n) => (notas[n] ? `${n} (${notas[n]})` : n)).join(', ');

/** El único texto que se pega para empezar el video. */
export function textoInicial({ tema, orden = '', datos = '', reparto = '', receta = '', lecciones = '' }) {
  return `Eres guionista y director de un canal de videos verticales en español sobre dinero, trámites y familia. La mayoría del público tiene más de 55 años y vive en varios países. Haz el video completo sobre este tema:

TEMA: ${tema}
${datos ? `\nDATOS QUE YA TENGO COMPROBADOS (úsalos tal cual):\n${datos.trim()}\n` : ''}
Responde con UN SOLO bloque JSON, sin explicaciones antes ni después. Un programa lo lee, lo revisa y lo convierte en video. Antes de escribirlo, busca en internet los datos que afirmes. Si no puedes buscar, o no encuentras una fuente, no uses ese dato: cuenta el mecanismo sin cifras. Nunca inventes una fuente ni una dirección.

# 1. El guion (campo "texto" de cada beat)

- Dura lo que el tema necesite, sin mínimo ni máximo de beats: explica entero cada punto (qué pasa, por qué y qué consecuencia tiene), sin relleno. Cada beat tiene 2 frases y de 14 a 24 palabras. Cada frase, de 7 a 14 palabras (promedio, 11 a 13); la voz dice planas las más cortas.
- En el texto hablado el ÚNICO signo permitido es el punto. Sin comas, dos puntos, guiones, comillas, interrogaciones ni exclamaciones. No juntes dos ideas para evitar la coma: sepáralas con un punto.
- Los números se escriben con letras (quinientos). En la pantalla van con cifras (500).
- Habla de tú, como quien le cuenta algo útil a un conocido. Nada de tono de manual.
- Beat 1: una escena que le puede pasar a cualquiera, el error y lo que se pierde. Primera frase de 16 palabras o menos. La pérdida se entiende antes de 3 segundos.
${receta ? `- ${receta}\n` : ''}- En el beat 2 (segundos 4 a 10) pasa algo nuevo a la vista, en el mismo lugar que el beat 1; la historia y las cifras, después del 3. En los beats 2 y 3, nada de palabras legales ni técnicas, y ningún país ni institución.
- No nombres países en la voz: las diferencias por país van en "descripcion".
- Un giro cada 3 o 4 beats. Usa "pero" o "entonces" cada 3 beats.
- Hacia la mitad del video, un beat que dé ganas de comentar y que diga literalmente alguna de estas expresiones: haz la prueba, hay dos tipos, en tu casa, tus padres, qué harías, te ha pasado, cambia por país. Nunca pidas comentarios.
- El último beat da un motivo concreto para enviárselo a alguien y usa la palabra "mándaselo", "familia", "pareja" o "padres". Sin despedida, sin "felicidades", sin "ya puedes" y sin avisos legales.
- "respiro" es el número del beat con la revelación más fuerte (ni el primero ni el último): después de él la voz hace una pausa.
- Las pausas se escriben dentro del texto, justo después de una palabra, y no se leen: [pausa larga] antes de la sorpresa o después de la revelación (una cada 5 beats, nunca en el 1), [pausa] para que se entienda un dato y [seguido] tras un punto, cuando hay prisa o discusión. Donde no marques nada, la voz respira normal.
- Prohibido: "casi nadie", "lo que nadie te dice", "pero ojo", "en este video", "se recomienda" y repetir el mismo molde en todos los beats.
${orden ? `- Lo que más necesita mejorar el canal ahora mismo: ${orden}\n` : ''}${lecciones ? `\n${lecciones}\n` : ''}
# 2. Lo que se ve (campos "actores" y "acciones")

El video es UN SOLO PLANO: un mundo donde los actores aparecen, cambian y se quedan, y la cámara viaja sola entre ellos. Tú decides qué pasa y en qué palabra; el programa decide dónde, el tamaño exacto y la cámara. No des coordenadas.

- Lo que se dice, pasa: si la voz dice "se llevan tu dinero", los billetes vuelan hacia el ladrón en esa palabra.
- Elige una idea visual central para este tema y mantenla. Un beat nace del anterior: transforma, mueve o coloca junto a lo que ya está.
- Cada beat lleva de 4 a 7 acciones repartidas por TODO el texto. Nunca dejes más de 6 palabras seguidas sin una acción, y cada frase lleva al menos una.
- Si la voz dice una cantidad de dinero o un porcentaje, ese número se ve en pantalla en ese momento.
- Haz salir lo que ya cumplió, en la misma palabra en que entra o actúa otra cosa: si sale en "inicio" o sola, el cuadro queda vacío mientras viaja la cámara. No uses un actor antes de que aparezca ni después de que salga.
- No pongas dos apariciones, movimientos o conexiones en la misma palabra. Si una acción secundaria no debe mover la cámara, añade camara=fija.
- Lo que se nombra tiene que estar en cuadro. La cámara tarda más de un segundo en cruzar de un actor a otro: en una misma frase actúa como mucho sobre dos actores, y que estén juntos. tachar una fila no mueve la cámara: antes acércate con subrayar en ese mismo actor. conectar y viajar, solo entre actores chicos y juntos: con pantallas o documentos la cámara se aleja y no se lee nada.
- Unos "puntos" con menos de seis piezas casi no se ven: para una sola cosa usa un objeto o una cifra. Con cantidad 0 no se ven hasta que se suman.
- Lo que aparece junto a una pantalla o documento lleva camara=fija y, en la misma palabra, resaltar sobre él: si la cámara encuadra a los dos, el texto se borra por lejano.

Cada acción es un texto con esta forma: "palabra | verbo | actor | opciones"
- "palabra": una palabra que se dice en ESE beat, escrita igual. "mil#2" es la segunda vez que se dice "mil". "inicio" es el arranque del beat.
- "opciones": clave=valor separadas por comas. Se omiten si no hacen falta.
- Relaciones (solo una, en aparecer y mover): ${RELACIONES_DIRECTOR.map((r) => `${r}=<actor>`).join(', ')}.

VERBOS
${VERBOS_DIRECTOR.map((v) => `- ${v}: ${NOTA_VERBO[v]}`).join('\n')}
Los verbos de puntos (marcar, sumar, restar, reorganizar, viajar) solo valen para "puntos". accionar solo vale para "objeto" y "personaje". tocar, cambiar, subrayar y mostrar solo valen para pantalla, cajero y documento.

ACTORES (nombre en minúsculas: {"tipo": ..., datos})
${Object.keys(ACTORES_DIRECTOR).map((t) => `- ${t}: ${NOTA_ACTOR[t]}`).join('\n')}
Todos admiten "acento": ${ACENTOS_NOMBRES_LAB.join(', ')} (naranja = pérdida o alerta, azul = institución o tú, ambar = dinero, verde = solución; tarjeta, calendario, persona y pantallas con botones, solo azul o naranja) y "tamano": ${Object.keys(TAMANOS_DIRECTOR).join(', ')}.
OBJETOS: ${linea(NOTA_OBJETO, OBJETOS_LAB)}.
FILAS de pantalla, cajero y documento: {"id", "tipo", datos, "oculta"?: true}. Tipos: ${linea(NOTA_FILA, TIPOS_FILA)}. Textos de 22 letras o menos.
No existe nada más: si algo no está en estas listas, cuéntalo con lo que sí está.

# 3. Forma exacta de la respuesta

{
  "titulo": "título del video",
  "descripcion": "qué enseña, con las diferencias por país si importan",
  "arquetipo": "uno de: ${ARQUETIPOS.join(', ')}",
  "ideaCentral": "la única idea que debe quedar clara",
  "operacionMental": ["lo que la persona tiene que entender", "como mucho dos"],
  "lecturaEnFrio": "qué pasa, qué error se comete y qué se pierde, en 40 palabras o menos",
  "disparadorComentarios": "en qué beat está y por qué da ganas de opinar",
  "razonCompartir": "a quién se lo enviaría alguien y por qué",
  "promesa": "descripción para publicar, 2 líneas",
  "avisoLegal": "aviso breve para la descripción",
  "comentarioFijado": "un dilema o pregunta concreta, 1 o 2 líneas",
  "prediccion": {"tipo": "${TIPOS_PREDICCION.join(', ')}", "retencionPct": 25, "causa": "${CAUSAS.join(', ')}", "cambio": "lo único que prueba este video"},
  "respiro": 9,
  "fuentes": [{"dato": "lo que afirma el guion", "url": "https://...", "beats": [4]}],
  "actores": ${JSON.stringify(EJEMPLO.actores)},
  "beats": [
${EJEMPLO.beats.map((b) => `    ${JSON.stringify(b)}`).join(',\n')}
  ]
}
${reparto ? `En "prediccion", ${reparto}\n` : ''}Los actores y los dos beats de arriba son un ejemplo de otro video: no los copies.

Antes de responder, revisa: solo puntos en el texto; cada palabra de una acción se dice en su beat; todo actor aparece antes de usarse; ninguna parte del texto queda sin acciones; el JSON es válido.`;
}

/** Lo que se pega cuando algo falla: solo pide las partes con problemas. */
export function textoCorreccion(errores) {
  const porBeat = new Map();
  for (const e of errores) porBeat.set(e.beat || '', [...(porBeat.get(e.beat || '') || []), e.mensaje]);
  const beats = [...porBeat.keys()].filter(Boolean).sort();
  const grupos = [...porBeat].sort(([a], [b]) => a.localeCompare(b)).map(([b, ms]) => `${b ? `Beat ${Number(b.slice(5))}` : 'General'}\n${[...new Set(ms)].map((m) => `- ${m}`).join('\n')}`);
  return `El programa revisó tu respuesta y encontró esto:

${grupos.join('\n\n')}

Corrige solo eso y responde con UN SOLO bloque JSON con lo que cambia: ${beats.length ? `"beats" con los beats ${beats.map((b) => Number(b.slice(5))).join(', ')} completos (n, titular, texto, enfasis y acciones)` : 'los campos señalados'}, "actores" solo con los actores nuevos o cambiados, y cualquier otro campo señalado. No repitas lo demás. Las mismas reglas de antes siguen valiendo: revisa que cada palabra de una acción se diga en su beat y que ningún actor se use antes de aparecer. Si un texto no aparece señalado, déjalo exactamente igual.`;
}

/* ------------------------------------------------------------------ leer la respuesta */

/** Saca el JSON de lo que se pegó, aunque venga con texto alrededor, en varios bloques o con comas de más. */
export function leerRespuesta(crudo) {
  const texto = String(crudo || '').replace(/^\uFEFF/, '').replace(/^\s*```\w*\s*$/gm, '');
  const a = texto.indexOf('{');
  const b = texto.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('No encuentro la respuesta: debe empezar con { y terminar con }. Copia el bloque entero.');
  const cuerpo = texto.slice(a, b + 1);
  const intentos = [cuerpo, cuerpo.replace(/,(\s*[}\]])/g, '$1'), cuerpo.replace(/[“”]/g, '"').replace(/,(\s*[}\]])/g, '$1')];
  let fallo;
  for (const t of intentos) {
    try {
      const d = JSON.parse(t);
      if (d && typeof d === 'object' && !Array.isArray(d)) return d;
    } catch (e) { fallo = e; }
  }
  throw new Error(`La respuesta está cortada o mal escrita (${fallo?.message || 'no es un objeto'}). Si el chat se detuvo a la mitad, escribe «continúa» y pega las dos partes juntas.`);
}

const idBeat = (n) => `beat_${String(Number(n)).padStart(2, '0')}`;
const valorDe = (s) => (/^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s === 'true' ? true : s === 'false' ? false : s.replace(/^"(.*)"$/, '$1'));

/** «mil | contar | deuda | valor=1000» → { en, hacer, actor, valor }. Admite también el objeto ya hecho. */
export function leerAccion(a) {
  if (a && typeof a === 'object') return a;
  let [en = '', hacer = '', actor = '', ...resto] = String(a ?? '').split('|').map((x) => x.trim());
  // «sacudir | tarjeta, camara=fija»: opciones pegadas al actor.
  const pegadas = /^([^,=]+),\s*(\w+\s*=.*)$/.exec(actor);
  if (pegadas) { actor = pegadas[1].trim(); resto = [pegadas[2], ...resto]; }
  const accion = { en, hacer, actor };
  // Una coma solo separa opciones si detrás viene otra «clave=»: un texto puede llevar comas.
  for (const par of resto.join(', ').split(/,\s*(?=[a-z_]+\s*=)/).filter((x) => x.includes('='))) {
    const i = par.indexOf('=');
    accion[par.slice(0, i).trim()] = valorDe(par.slice(i + 1).replace(/,\s*$/, '').trim());
  }
  return accion;
}

/** Une una corrección parcial con lo que ya había. */
export function unir(antes, nuevo) {
  if (!antes) return nuevo;
  const salida = { ...antes, ...nuevo, actores: { ...antes.actores, ...nuevo.actores } };
  const beats = new Map((antes.beats || []).map((b) => [Number(b.n), b]));
  for (const b of nuevo.beats || []) beats.set(Number(b.n), { ...beats.get(Number(b.n)), ...b });
  salida.beats = [...beats.values()].sort((x, y) => x.n - y.n);
  return salida;
}

/* ------------------------------------------------------------------ armar los archivos */

const limpiarTexto = (t) => String(t || '').replace(/[«»"“”]/g, '').replace(/\s+/g, ' ').trim();
const enLinea = (t) => limpiarTexto(t).replace(/\|/g, '/');

export function hacerBorrador(datos) {
  const beats = (datos.beats || []).map((b) => `## Beat ${String(b.n).padStart(2, '0')} | ${enLinea(b.titular).toUpperCase()}\n${limpiarTexto(b.texto)}\n`);
  return `---\nperfil: stupy_doo\nestilo: laboratorio2d\nvoz_perfil: reel_qwen3_natural\nvoz_referencia: ${datos.voz || vozDeProyecto()}\nmusica_volumen_db: -10\n---\n\n${beats.join('\n')}`;
}

/** Compila el guion y deja respirar la revelación que marcó el chat: el control final exige al menos una pausa larga. */
export function hacerGuion(datos) {
  const guion = compilarBorradorAGuion(parsearBorradorMarkdown(hacerBorrador(datos)));
  const n = guion.beats.length;
  const elegido = Number(datos.respiro) - 1;
  const largo = guion.beats[elegido > 0 && elegido < n - 1 ? elegido : Math.round((n - 1) * 0.7)];
  if (n > 2 && !guion.beats.some((b) => b.pausas?.some((p) => p.tipo === 'larga'))) Object.assign(largo, { pausaPreSeg: 0.12, pausaPostSeg: 0.78 });
  return guion;
}

export function hacerEscenas(datos) {
  return {
    version: 'escenas/2', motor: 'laboratorio2d', fondo: 'rejilla', subtitulos: 'completos', portada: true, tamanoEstable: true,
    actores: datos.actores || {},
    beats: (datos.beats || []).map((b) => ({ id: idBeat(b.n), ...(Array.isArray(b.enfasis) && b.enfasis.length ? { enfasis: b.enfasis.map(String) } : {}), acciones: (b.acciones || []).map(leerAccion) })),
  };
}

export const anclasEstimadas = (guion) => Object.fromEntries(guion.beats.map((b) => [b.id, estimarAnclas(b)]));

const simple = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9$%]/g, '');

/** Segundo del beat en que se dice `en`; null si no se dice. */
export function momento(ancla, en) {
  if (en === 'inicio') return 0.05;
  const [w, n] = String(en || '').split('#');
  const veces = (ancla?.palabras || []).filter((p) => simple(p.txt) === simple(w));
  return veces[(Number(n) || 1) - 1]?.t0 ?? null;
}

/** Cada frase del beat con las acciones que caen en ella. */
export function frasesConAcciones(beat, acciones, ancla) {
  const frases = String(beat.texto).split(/(?<=[.!?])\s+/).filter(Boolean);
  let i = 0;
  return frases.map((frase, k) => {
    const n = frase.split(/\s+/).length;
    const desde = k === 0 ? 0 : Number(ancla.palabras[i]?.t0);
    i += n;
    const hasta = k === frases.length - 1 ? Infinity : Number(ancla.palabras[i]?.t0);
    return { frase, palabras: n, acciones: acciones.filter((a) => { const t = momento(ancla, a.en); return t !== null && t >= desde && t < hasta; }) };
  });
}

/* ------------------------------------------------------------------ revisión */

const CAMPOS = ['titulo', 'descripcion', 'ideaCentral', 'lecturaEnFrio', 'disparadorComentarios', 'razonCompartir', 'promesa', 'avisoLegal', 'comentarioFijado'];
// Avisos del compilador que aquí no gastan un mensaje: el control final no frena por ellos, o ya los mide con otra regla.
const NO_FRENAN = new Set(['reenganches_arco', 'disparador_comentarios_medio', 'promedio_palabras_por_frase', 'frase_corta_plana']);

export function numerosEnPantalla(escenas) {
  const vistos = new Set();
  const mirar = (v) => {
    if (typeof v === 'number') vistos.add(v);
    else if (typeof v === 'string') for (const m of v.match(/\d[\d.,]*/g) || []) vistos.add(Number(m.replace(/[.,](?=\d{3}(?:\D|$))/g, '').replace(',', '.').replace(/\.$/, '')));
    else if (v && typeof v === 'object') Object.values(v).forEach(mirar);
  };
  mirar(escenas.actores);
  escenas.beats.forEach((b) => b.acciones.forEach((a) => mirar([a.valor, a.texto])));
  return vistos;
}

/** Todo lo que se puede saber sin voz ni imagen. Con `anclas` reales, repite la revisión con los tiempos de la voz. */
export function revisar(datos, { anclas = null, conPlan = false } = {}) {
  const errores = [];
  const falla = (mensaje, beat = null) => errores.push({ beat, mensaje });
  for (const c of CAMPOS) if (typeof datos[c] !== 'string' || !datos[c].trim()) falla(`Falta "${c}".`);
  if (String(datos.lecturaEnFrio || '').split(/\s+/).length > 40) falla('"lecturaEnFrio" pasa de 40 palabras.');
  if (!ARQUETIPOS.includes(datos.arquetipo)) falla(`"arquetipo" debe ser uno de: ${ARQUETIPOS.join(', ')}.`);
  if (!Array.isArray(datos.operacionMental) || !datos.operacionMental.length || datos.operacionMental.length > 2) falla('"operacionMental" debe ser una lista de 1 o 2 textos.');
  const p = datos.prediccion || {};
  if (!TIPOS_PREDICCION.includes(p.tipo) || !CAUSAS.includes(p.causa) || !(Number(p.retencionPct) > 0 && Number(p.retencionPct) <= 100) || !String(p.cambio || '').trim()) falla(`"prediccion" necesita tipo (${TIPOS_PREDICCION.join(', ')}), retencionPct, causa (${CAUSAS.join(', ')}) y cambio.`);
  revisarFuentes(datos.fuentes).forEach((m) => falla(m));

  const beats = Array.isArray(datos.beats) ? datos.beats : [];
  if (beats.length < BEATS_MIN) falla(`Hay ${beats.length} beats; hacen falta al menos gancho, desarrollo y cierre.`);
  if (beats.some((b, i) => Number(b?.n) !== i + 1)) { falla('Los beats deben ir numerados 1, 2, 3... en "n", sin saltos.'); return { errores, avisos: [] }; }
  for (const b of beats) if (!String(b.titular || '').trim() || !String(b.texto || '').trim()) falla('Falta "titular" o "texto".', idBeat(b.n));
  if (!beats.length || errores.some((e) => e.beat)) return { errores, avisos: [] };

  const avisos = [];
  const auditoria = auditarNarrativaBorrador(parsearBorradorMarkdown(hacerBorrador(datos)));
  auditoria.errores.forEach((m) => falla(m));
  for (const a of auditoria.avisos_narrativos) {
    if (a.regla === 'pausas_con_intencion') continue; // un consejo no vale otro mensaje; sin señas, "respiro" da la pausa larga
    if (NO_FRENAN.has(a.regla)) { avisos.push(a.mensaje); continue; }
    falla(a.mensaje.replace(/^beat_\d+\s+/, ''), /beat_\d+/.exec(a.mensaje)?.[0] || null);
  }
  const guion = hacerGuion(datos);
  if (conPlan) errores.push(...revisarPlan(datos.plan, guion.beats.map((b) => b.texto)));
  for (const b of guion.beats) if (/\bcasi nadie\b/i.test(b.texto)) falla('El texto dice «casi nadie»: quítalo y da el dato directamente.', b.id);

  const escenas = hacerEscenas(datos);
  const tiempos = anclas || anclasEstimadas(guion);
  const v = validarEscenasDirector(structuredClone(escenas), { guionJson: guion, anclas: tiempos });
  v.errores.forEach((e) => falla(e.mensaje, e.beat));
  for (const a of v.avisos) {
    // Una palabra que no se dice dejaría la acción sin momento: aquí sí frena.
    if (['palabra_no_dicha', 'texto_largo', 'fila_texto_largo', 'atasco_direccion'].includes(a.regla)) falla(a.mensaje, a.beat);
    else avisos.push(a.mensaje);
  }
  const enPantalla = numerosEnPantalla(escenas);
  guion.beats.forEach((b, i) => {
    const ancla = tiempos[b.id];
    if (!ancla) return;
    for (const f of frasesConAcciones(b, escenas.beats[i].acciones, ancla)) if (!f.acciones.length && f.palabras >= 5) falla(`Mientras se dice «${f.frase}» no pasa nada: añade una acción en una palabra de esa frase.`, b.id);
    for (const c of cifrasHabladas(ancla.palabras)) {
      if ((c.dinero || c.porcentaje) && !enPantalla.has(c.valor)) falla(`La voz dice «${c.dicho}» y ningún actor muestra ${c.valor}${c.porcentaje ? ' %' : ''}: ponlo en pantalla en esa palabra.`, b.id);
    }
  });
  return { errores, avisos };
}

/* ------------------------------------------------------------------ documentos del proyecto */

const DICE = {
  aparecer: 'aparece', salir: 'se va', mover: 'se mueve', transformar: 'se convierte en', contar: 'cuenta hasta', valor: 'llega a', marcar: 'se marca', sumar: 'suma', restar: 'pierde', reorganizar: 'se reordena', viajar: 'vuela hasta',
  resaltar: 'se resalta', tachar: 'se tacha', accionar: 'actúa', dibujar: 'se dibuja', conectar: 'se une a', crecer: 'crece', encoger: 'se achica', sacudir: 'tiembla', tocar: 'recibe un toque en', cambiar: 'cambia', subrayar: 'subraya', mostrar: 'muestra',
};
const contar = (a) => `${a.actor.replace(/_/g, ' ')} ${DICE[a.hacer] || a.hacer}${a.a ? ` ${String(a.a).replace(/_/g, ' ')}` : ''}${a.fila ? ` «${String(a.fila).replace(/_/g, ' ')}»` : ''}${a.valor !== undefined ? ` ${a.hacer === 'cambiar' ? 'a ' : ''}${a.valor}` : a.cantidad !== undefined ? ` ${a.cantidad}` : ''}`;

export function hacerStoryboard(datos, anclas = null) {
  const guion = hacerGuion(datos);
  const escenas = hacerEscenas(datos);
  const tiempos = anclas || anclasEstimadas(guion);
  const filas = guion.beats.flatMap((b, i) => frasesConAcciones(b, escenas.beats[i].acciones, tiempos[b.id]).filter((f) => f.acciones.length).map((f) => {
    const actuan = f.acciones.filter((a) => a.hacer !== 'salir');
    const piezas = [...new Set(actuan.map((a) => (a.hacer === 'transformar' ? a.a : a.fila && a.hacer !== 'aparecer' ? `${a.actor}.${a.fila}` : a.actor)))];
    return `| ${i + 1} | "${f.frase}" | ${enLinea(f.acciones.map(contar).join('; '))} | ${enLinea(datos.plan?.mapa?.[i]?.imagen) || 'Ocurre en la palabra que lo nombra.'} | ${piezas.map((x) => `\`${x}\``).join(' ')} |`;
  }));
  return `# Storyboard\n\n> Lo escribe npm run chat:recibir a partir de escenas.json.\n\n| Beat | Frase | Qué se ve | Por qué explica | Piezas |\n|---|---|---|---|---|\n${filas.join('\n')}\n`;
}

export function hacerInvestigacion(datos) {
  return hacerFuentes(datos.fuentes, datos.plan ? undefined : 'Los aportó el chat. El dueño los comprueba al aprobar el guion.');
}

export function hacerProyecto(id, datos) {
  return {
    id, titulo: datos.titulo, descripcion: datos.descripcion, perfil: 'stupy_doo', modoCine: true, capturaSegura: true,
    resolucion: { ancho: 720, alto: 1280 }, fps: 30, estado: 'en_guion', arquetipo: datos.arquetipo,
    ideaCentral: datos.ideaCentral, operacionMental: datos.operacionMental, lecturaEnFrio: datos.lecturaEnFrio,
    descripcionPublicacion: { promesa: datos.promesa, avisoLegal: datos.avisoLegal }, comentarioFijado: datos.comentarioFijado,
    beats: datos.beats.map((b) => ({ id: idBeat(b.n), titulo: enLinea(b.titular).toUpperCase() })),
  };
}

/** Lo que lee el dueño antes de aprobar. Sin nada técnico. */
export function hojaParaRevisar(datos, enlaces = {}, arreglos = []) {
  const guion = hacerGuion(datos);
  const segundos = guion.beats.reduce((s, b) => s + estimarAnclas(b).duracion, 0) * 0.88; // la voz real tarda algo menos que la estimada
  return `${datos.titulo}
Dura alrededor de ${Math.round(segundos / 5) * 5} segundos.

LO QUE DICE LA VOZ

${guion.beats.map((b, i) => `${i + 1}. ${b.texto}`).join('\n\n')}

DATOS QUE HAY QUE COMPROBAR
Abre cada dirección y mira si dice lo mismo.

${datos.fuentes.map((f) => `- ${f.dato}\n  ${f.url}${enlaces[f.url] ? `\n  Aviso: ${enlaces[f.url]}` : ''}`).join('\n')}

EN UNA LECTURA RÁPIDA, EL VIDEO CUENTA ESTO
${datos.lecturaEnFrio}

POR QUÉ COMENTARÍAN
${datos.disparadorComentarios}

POR QUÉ LO COMPARTIRÍAN
${datos.razonCompartir}

COMENTARIO FIJADO
${datos.comentarioFijado}
${arreglos.length ? `\nLO QUE ARREGLÓ EL PROGRAMA\n${arreglos.map((a) => `- ${a.beat ? `Parte ${a.beat}: ` : ''}${a.texto}`).join('\n')}\n` : ''}
¿Algo no te gusta? Escríbeselo al chat con tus palabras, pídele el JSON con lo que cambia y vuelve a usar npm run chat:recibir.
¿Está bien? Usa npm run chat:producir: te pedirá tu aprobación y hará el video.
`;
}

/* ------------------------------------------------------------------ efectos de sonido */

const A = 'banco_ampliado/';
const C = 'banco_cc0/';
/** Sonido de lo que se ve. Solo propios, CC0 o de dominio público: nada que obligue a dar créditos (lo comprueba probar_chat.mjs). */
export const SONIDO_OBJETO = {
  celular: ['vidrio_notificacion', 'telefono_vibra', `${C}ui_activar_01`], tarjeta: [`${C}ui_confirmar_01`, 'metal_abanico'], billetes: ['barrido_papel', `${C}papel_01`, `${A}caja_registradora_01`],
  moneda: ['moneda_cae', `${A}monedas_caer_01`, `${A}moneda_girar`], contrato: ['pluma_firma', 'pagina_voltea', 'sello_goma'], caja_fuerte: [`${A}caja_fuerte_01`, `${A}caja_fuerte_02`, 'puerta_boveda'],
  candado: [`${A}candado_cerrar_01`, `${A}candado_cerrar_02`], casa: [`${A}puerta_entrada_abrir`, 'llave_abrir'], banco: [`${A}caja_registradora_01`, `${A}caja_registradora_02`], cronometro: ['tictac_reloj', `${C}tick_01`],
  calendario: ['solari_flip', `${C}pagina_pasar_01`], reloj_arena: ['tictac_reloj', `${C}tick_cuenta_01`], balanza: ['clank_metal', `${A}metal_golpe_01`], alcancia: [`${A}monedas_caer_02`, `${A}monedas_caer_03`],
  persona: ['impacto_suave', `${C}whoosh_corto_01`], cadena: ['clank_metal', `${A}metal_golpe_02`], lupa: [`${C}brillo_cristal_01`, `${C}whoosh_aire_01`], cajero_corte: ['odometro_rodar', `${A}caja_registradora_02`],
  tapa: ['encaje_pvc', `${C}impacto_madera_01`], ladron: ['latido_grave', `${A}corazon_latir_02`], tarjeta_reverso: ['metal_abanico', 'whoosh_corto'], bandeja: [`${A}cajon_metal_01`, 'sello_llenado'], foto: [`${C}obturador_01`],
  contador: ['odometro_rodar', `${C}tick_cuenta_01`], engranajes: ['clank_metal', `${A}metal_golpe_01`], termometro: [`${C}ui_activar_01`, 'brillo_cristal_01'], bateria: [`${C}ui_confirmar_01`, `${C}ui_activar_01`], cerebro: [`${C}brillo_cristal_01`, 'pop_titulo'], tuberia: ['encaje_pvc', 'succion_vacio'],
  auto: ['whoosh_entrada', `${C}whoosh_rapido_01`], avion: [`${C}whoosh_aire_01`, `${C}whoosh_aire_02`], cohete: ['whoosh_entrada', 'succion_vacio'], barco: [`${C}whoosh_aire_02`, 'impacto_suave'], arbol: [`${C}whoosh_corto_01`, 'pagina_voltea'], perro: ['pop_titulo', `${C}pop_entrada_01`], gato: ['pop_titulo', `${C}brillo_cristal_01`], planeta: [`${C}brillo_cristal_01`, 'whoosh_corto'], piramide: ['impacto_suave', `${C}brillo_cristal_01`], corazon: [`${A}corazon_latir_02`, 'latido_grave'], libro: ['pagina_voltea', `${C}pagina_pasar_01`], trofeo: [`${C}brillo_cristal_01`, `${C}ui_confirmar_01`],
};
const PAPEL = ['pagina_voltea', `${C}papel_01`, 'barrido_papel', 'pluma_firma'];
const DINERO = ['barrido_papel', `${A}monedas_caer_01`, 'moneda_cae', `${A}caja_registradora_02`];
const ARRANQUE = [`${C}whoosh_aire_02`, 'whoosh_entrada', `${C}whoosh_rapido_01`, 'escoba_barrido', `${C}ui_cerrar_01`, 'whoosh_corto'];
export const SONIDO_VERBO = {
  aparecer: ['pop_titulo', `${C}pop_entrada_01`, 'whoosh_entrada', `${C}ui_abrir_01`, `${C}whoosh_corto_01`, `${C}pop_01`], mover: ['whoosh_corto', `${C}whoosh_rapido_01`], transformar: [`${C}whoosh_aire_01`, 'succion_vacio'], contar: ['odometro_rodar', `${C}tick_cuenta_01`],
  valor: [`${C}interruptor_01`, 'odometro_rodar'], marcar: ['tachon_marcador', `${C}click_suave_01`], sumar: DINERO, restar: DINERO, reorganizar: ['barrido_papel', `${C}whoosh_aire_02`], viajar: ['vuelo_whoosh_fintech', 'barrido_papel'],
  resaltar: ['alerta_ping', `${C}brillo_cristal_01`, 'vidrio_toque'], tachar: ['tachon_marcador', 'glitch_error'], accionar: [`${C}interruptor_01`, `${C}ui_activar_01`], dibujar: ['pluma_firma', 'tachon_marcador'], conectar: [`${C}ui_activar_01`, 'whoosh_corto'],
  crecer: ['holograma_impacto', `${C}whoosh_aire_01`], encoger: ['succion_vacio', 'succion_boveda'], sacudir: ['impacto_suave', `${A}golpe_seco_01`, `${C}impacto_madera_01`], tocar: ['click_ui', 'vidrio_toque', `${C}click_suave_01`], cambiar: ['odometro_rodar', 'glitch_error', `${C}tick_cuenta_01`],
  subrayar: ['tachon_marcador', 'pluma_firma'], mostrar: ['vidrio_notificacion', `${C}ui_abrir_01`],
};
const PESO = { sacudir: 5, accionar: 5, viajar: 5, tachar: 4, tocar: 4, cambiar: 4, contar: 4, transformar: 4, sumar: 3, restar: 3, mostrar: 3, crecer: 3, encoger: 3, conectar: 2, resaltar: 2, subrayar: 2, aparecer: 2 };
const POR_MINUTO = 24;
const SEPARACION_SEG = 0.7;

/** Efectos por beat, en el instante real de cada acción y sin repetir uno de más. Cambia `guion` y devuelve cuántos puso. */
export function ponerEfectos(guion, escenas, anclas) {
  const { indiceCatalogo } = cargarCatalogoSfx();
  const n = guion.beats.length;
  const usos = new Map(); // nombre → { veces, beats }
  const maxBeats = Math.max(1, Math.floor(n * 0.25));
  const sonidosDe = (a) => {
    const def = escenas.actores[a.hacer === 'transformar' ? a.a : a.actor] || {};
    const verbo = SONIDO_VERBO[a.hacer] || [];
    const objeto = def.tipo === 'objeto' ? SONIDO_OBJETO[def.objeto] || [] : def.tipo === 'documento' ? PAPEL : def.figura ? DINERO : [];
    return ['accionar', 'aparecer'].includes(a.hacer) ? [...objeto, ...verbo] : [...verbo, ...objeto];
  };
  const elegir = (propios, id) => {
    const libre = (x) => { const u = usos.get(x); return !u || (u.veces < 4 && (u.beats.has(id) ? false : u.beats.size < maxBeats)); };
    const nombre = propios.find((x) => libre(x) && !usos.has(x)) || propios.find(libre);
    if (!nombre) return null;
    const u = usos.get(nombre) || { veces: 0, beats: new Set() };
    u.veces += 1; u.beats.add(id);
    usos.set(nombre, u);
    return nombre;
  };
  const porBeat = guion.beats.map((b, i) => ({
    b, puestos: [],
    candidatas: (escenas.beats[i]?.acciones || []).filter((a) => a.hacer !== 'salir').map((a) => ({ a, t: momento(anclas[b.id], a.en) })).filter((x) => x.t !== null),
  }));
  const poner = (x, t, sonidos) => {
    if (x.puestos.some((q) => Math.abs(q.enSeg - t) < SEPARACION_SEG)) return false;
    const nombre = elegir(sonidos, x.b.id);
    if (!nombre) return false;
    const categoria = indiceCatalogo.get(nombre)?.categoria;
    const clase = ['ui', 'impacto', 'movimiento'].includes(categoria) ? categoria : 'ui';
    // Sin rotar: la mezcla alternaría con otra toma del mismo sonido, que puede pedir créditos.
    x.puestos.push({ nombre, enSeg: Number(t.toFixed(2)), volumenDb: clase === 'impacto' ? -9 : -12, clase, sinRotar: true });
    return true;
  };
  // Primero lo que abre cada beat (o el cambio de escena, si solo se va algo); después, lo más importante de cada uno hasta llegar a la densidad del canal.
  for (const x of porBeat) { const c = x.candidatas.find((q) => q.t <= 0.25); poner(x, c?.t ?? 0.05, c ? sonidosDe(c.a) : ARRANQUE); x.candidatas = x.candidatas.filter((q) => q !== c).sort((p, q) => (PESO[q.a.hacer] || 1) - (PESO[p.a.hacer] || 1)); }
  // Un animal o un chorro de vapor que se nombra se oye justo después de su palabra: nadie tiene que pedirlo.
  for (const x of porBeat) {
    const ancla = (anclas[x.b.id]?.palabras || []).map((p) => ({ p, suena: SE_OYE.find(([, dicho, , pone]) => pone && dicho.test(String(p.txt).toLowerCase()))?.[3] })).find((q) => q.suena && indiceCatalogo.has(`${A}${q.suena}`));
    if (ancla) poner(x, ancla.p.t1 ?? ancla.p.t0 + 0.3, [`${A}${ancla.suena}`]);
  }
  const segundos = guion.beats.reduce((s, b) => s + (Number(anclas[b.id]?.duracion) || 0), 0);
  const meta = Math.min(n * 3, Math.max(n, Math.round((segundos / 60) * POR_MINUTO)));
  let total = porBeat.reduce((s, x) => s + x.puestos.length, 0);
  for (let vuelta = 0; vuelta < 8 && total < meta; vuelta += 1) {
    for (const x of [...porBeat].sort((p, q) => p.puestos.length - q.puestos.length)) {
      if (total >= meta) break;
      while (x.candidatas.length) { const c = x.candidatas.shift(); if (poner(x, c.t, sonidosDe(c.a))) { total += 1; break; } }
    }
  }
  for (const x of porBeat) x.b.sfx = x.puestos.sort((p, q) => p.enSeg - q.enSeg);
  return total;
}
