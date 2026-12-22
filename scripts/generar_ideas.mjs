// Generador local de ideas y ganchos para shorts de VIDEOCODE (0 tokens, sin IA).
// Propone 10 ángulos de duda genuina con filtro de retención, compartibilidad y comentario fijado.
//
// Uso CLI:
//   node scripts/generar_ideas.mjs --tema="banca"
//   node scripts/generar_ideas.mjs --tema="alquiler" --n=10 --semilla=7
//   node scripts/generar_ideas.mjs --tema="seguros" --json
//   node scripts/generar_ideas.mjs --tema="banca" --sin-archivo
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cargarLimitesDuros, resolverPerfilProyecto } from './limites_duros.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');
const CARPETA_IDEAS = path.join(RAIZ, 'salida', 'ideas');
// Fuente única: límites del perfil por defecto vía limites_duros.json (nada hardcodeado aquí).
const limitesIdeas = cargarLimitesDuros();
const limIdeas = resolverPerfilProyecto({ limites: limitesIdeas }).limitesEfectivos || {};
const vozIdeas = limIdeas.voz || {};
const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
const WPM = Math.round((num(vozIdeas.wpmMin, 150) + num(vozIdeas.wpmMax, 205)) / 2);
const GANCHO_DUR_MAX_SEG = num(limIdeas.gancho?.duracionMaxSeg, 7);
const GANCHO_PAL_MAX = num(limIdeas.gancho?.palabrasMax, 25);
const PAL_MIN = num(limIdeas.palabras_totales?.min, 200);
const PAL_MAX = num(limIdeas.palabras_totales?.max, 360);
const DUR_MIN = num(limIdeas.duracion_total?.min, 90);
const DUR_MAX = num(limIdeas.duracion_total?.max, 130);
const PAUSA_MEDIA_MIN = num(limIdeas.pausas?.mediaMin, 0.32);
const PAUSA_MEDIA_MAX = num(limIdeas.pausas?.mediaMax, 0.7);
const PAUSA_MAX_SEG = num(limIdeas.pausas?.beatMaxSeg, 1.2);
const PAUSAS_LARGAS_MIN = num(limIdeas.pausas?.pausasLargasMin, 1);
const PUNTAJE_MINIMO = 20;
const REGEX_NICHO_REY = /banca|banco|cuenta|herencia|sucesi[oó]n|testamento|seguro|cr[eé]dito|hipoteca|deuda|tarjeta|n[oó]mina|pensi[oó]n|ahorro|dinero|finanza/i;

/**
 * Arquetipos de gancho calibrados con los 32 Reels reales (modelo cuenta_congelada 97.6k y transferencia_equivocada 12.2k).
 * El título editorial usa `TEMA: frase` para compatibilidad y cada arquetipo entrega además:
 *   - tituloReel: 1 línea directa con duda genuina + promesa (sin párrafos de relleno),
 *   - disparadorComentarios: brecha por país / dilema A vs B para plantar en beats 7–11 (~40–55 s),
 *   - motivoCompartir: razón altruista para enviarlo a familia/pareja,
 *   - comentarioFijado: pregunta corta (1–3 palabras de respuesta) para fijar en el minuto 1.
 * Ninguno inventa cifras: el dato se marca como `[VERIFICAR]`.
 */
export const ARQUETIPOS = [
  {
    id: 'emergencia_familiar',
    titulo: '{TEMA}: QUÉ PASA EL DÍA QUE FALTAS',
    tituloReel: 'Qué pasa con tu {tema} cuando falta un familiar y cómo evitar que se trabe.',
    creencia: 'que tu familia podrá resolverlo rápido con tu clave o tus documentos.',
    gancho: 'Cuando pasa una emergencia con {tema}, el sistema se bloquea el mismo día y nadie te avisa.',
    giro: 'por qué bloquearlo es automático y qué 4 documentos destraban el proceso sin perder meses.',
    prueba: 'pantalla cotidiana bloqueada en beat 1–2 → reloj de meses congelado → lista de 4 pasos claros.',
    disparadorComentarios: 'Planta brecha de país en beat 9–11: menciona la regla en México y EE. UU. y pregunta cómo funciona en el país del espectador.',
    motivoCompartir: 'Protege a tus padres o pareja ahorrándoles meses de trámites en el peor momento.',
    comentarioFijado: '¿En tu país te dejan resolver {tema} directo con beneficiario o igual mandan todo a juicio? Comenta tu país 👇',
    cierre: 'El mejor regalo para tu familia no es confiar en la suerte: es dejarle esta lista por escrito. Compártelo con alguien que tenga {tema}.',
    riesgo: 'No uses jerga jurídica fría ni restrinjas a un solo país en los primeros 3 beats; deja los matices por país para el tramo final.',
    matrizViral: { universalidad: true, dudaGenuina: true, escenaFisica: true, compartible: true, comentariosTempranos: true },
  },
  {
    id: 'error_irreversible_24h',
    titulo: '{TEMA}: EL ERROR QUE SOLO TIENE 24 HORAS',
    tituloReel: 'Sí puedes revertir un error en {tema} (si activas esto en las primeras 24 horas).',
    creencia: 'que si te equivocas ya perdiste tu dinero y nadie puede hacer nada.',
    gancho: 'Si cometes este error en {tema}, tu dinero desaparece en segundos, pero sí existe una salida.',
    giro: 'por qué el sistema no revierte solo y los 3 pasos exactos que debes activar antes de que pase un día.',
    prueba: 'escena física del error en pantalla → metáfora cotidiana del bloqueo → reloj de 24 horas con 3 acciones.',
    disparadorComentarios: 'En beat 7–9 contrasta el mito ("el banco nunca devuelve nada") con el protocolo real para provocar testimonios reales.',
    motivoCompartir: 'Sirve como salvavidas para mandar a quien siempre hace trámites con prisa.',
    comentarioFijado: '¿Alguna vez te pasó este error con {tema}? ¿Te lo devolvieron o se hicieron los locos? 👇',
    cierre: 'Antes de confirmar la próxima vez, revisa dos veces y mándale este video a quien siempre lo hace a las carreras.',
    riesgo: 'Verifica el protocolo exacto y el plazo real; nunca prometas devolución garantizada si depende del receptor o entidad.',
    matrizViral: { universalidad: true, dudaGenuina: true, escenaFisica: true, compartible: true, comentariosTempranos: true },
  },
  {
    id: 'trampa_buena_fe',
    titulo: '{TEMA}: HACERLO DE BUENA FE TE METE EN PROBLEMAS',
    tituloReel: 'Por qué hacer esto de buena fe en {tema} puede convertirse en un problema legal.',
    creencia: 'que si tienes permiso verbal o buenas intenciones, no pasa nada.',
    gancho: 'Si haces esto en {tema} pensando que estás ayudando, pero sin papel firmado, activas una trampa.',
    giro: 'la regla exacta que invalida acuerdos de palabra y cómo hacerlo bien en 5 minutos.',
    prueba: 'dos caminos paralelos: buena fe sin respaldo vs mismo gesto con el papel correcto.',
    disparadorComentarios: 'En beat 8–10 lanza el dilema A vs B ("¿lo harías rápido para salir del apuro o esperarías el trámite?").',
    motivoCompartir: 'Evita peleas entre hermanos, pareja o familia por un error cometido sin malicia.',
    comentarioFijado: 'Si te urge resolver {tema} hoy: ¿actúas rápido por tu cuenta o esperas el trámite oficial? (A o B) 👇',
    cierre: 'Mándale esto al grupo de tu familia hoy, porque un impulso de buena fe puede costar años de pleitos.',
    riesgo: 'Evita tono de regaño ("ten cuidado"); cuenta la escena cotidiana y el dilema real sin juzgar.',
    matrizViral: { universalidad: true, dudaGenuina: true, escenaFisica: true, compartible: true, comentariosTempranos: true },
  },
  {
    id: 'incentivos',
    titulo: '{TEMA}: QUIÉN GANA CUANDO TE SALE MAL',
    tituloReel: 'Quién gana dinero cada vez que cometes este error en {tema}.',
    creencia: 'que el sistema está diseñado para ayudarte.',
    gancho: 'Te venden {tema} como un favor, pero la letra pequeña cuenta otra historia.',
    giro: 'quién cobra en cada paso de {tema} y cuánto se queda de tu dinero.',
    prueba: 'una barra que se parte en tres: lo que pones, lo que llega, lo que desaparece por el camino.',
    disparadorComentarios: 'En beat 8–10 compara dos cobros habituales y pregunta cuál le ha tocado pagar al espectador.',
    motivoCompartir: 'Ayuda a un familiar o amigo a detectar un cobro silencioso antes de firmar.',
    comentarioFijado: '¿Te han cobrado alguna comisión sorpresa en {tema}? Pon el monto aproximado 👇',
    cierre: 'Si alguien gana cuando tú te equivocas, revisa antes de aceptar y compártelo con quien esté por contratar {tema}.',
    riesgo: 'Necesita una comisión o tarifa real y citada; sin cifra se vuelve opinión.',
    matrizViral: { universalidad: true, dudaGenuina: true, escenaFisica: false, compartible: true, comentariosTempranos: true },
  },
  {
    id: 'cifra_oculta',
    titulo: '{TEMA}: EL NÚMERO QUE NADIE MUESTRA',
    tituloReel: 'Lo que realmente terminas pagando en {tema} después de un año.',
    creencia: 'que el costo real es el que aparece en la publicidad.',
    gancho: 'Cuando contratas {tema}, el precio real no está en el anuncio, pero aparece al mes doce.',
    giro: 'la diferencia entre el precio anunciado y el costo total a un año.',
    prueba: 'dos recibos del mismo servicio, uno al mes 1 y otro al mes 12, uno al lado del otro.',
    disparadorComentarios: 'En beat 7–9 muestra el recibo real y pregunta si en el país del espectador cobran ese cargo extra.',
    motivoCompartir: 'Ideal para enviar antes de que alguien de tu familia firme o renueve.',
    comentarioFijado: '¿En tu país te cobran ese cargo oculto en {tema} o está prohibido? 👇',
    cierre: 'Lo que no ves en el anuncio es lo que termina vaciando tu mes. Mándale esto a quien esté cotizando {tema}.',
    riesgo: 'Solo funciona con una cifra verificable; si el costo varía por caso, dilo en pantalla.',
    matrizViral: { universalidad: true, dudaGenuina: true, escenaFisica: true, compartible: true, comentariosTempranos: true },
  },
  {
    id: 'error_comun',
    titulo: '{TEMA}: EL CONSEJO POPULAR QUE TE SALE CARO',
    tituloReel: 'Por qué el consejo más repetido sobre {tema} te hace perder dinero.',
    creencia: 'que seguir el consejo más repetido es lo seguro.',
    gancho: 'Si sigues el consejo más repetido sobre {tema}, podrías estar perdiendo más de lo que crees.',
    giro: 'por qué el consejo popular funciona en un caso y falla en el tuyo.',
    prueba: 'el consejo aplicado a tres situaciones distintas: una gana, dos pierden.',
    disparadorComentarios: 'En beat 7–9 divide en dos bandos claros (opción segura tradicional vs alternativa) para abrir debate.',
    motivoCompartir: 'Corrige un hábito familiar arraigado sin humillar a quien lo sigue.',
    comentarioFijado: 'En {tema}, ¿tú sigues el método tradicional o ya cambiaste? Cuéntame por qué 👇',
    cierre: 'El consejo no era malo, solo estaba incompleto. Compártelo con quien todavía lo hace en automático.',
    riesgo: 'Debes mostrar al menos un caso donde el consejo sí funciona para no sonar a clickbait.',
    matrizViral: { universalidad: true, dudaGenuina: true, escenaFisica: true, compartible: true, comentariosTempranos: true },
  },
  {
    id: 'riesgo_evitable',
    titulo: '{TEMA}: EL ERROR QUE LO ARRUINA EN SEGUNDOS',
    tituloReel: 'El error cotidiano en {tema} que nadie nota hasta que ya costó el doble.',
    creencia: 'que mientras funcione hoy, no hay peligro detrás.',
    gancho: 'Cuando usas {tema} todos los días así, parece inofensivo, pero ese detalle arruina todo.',
    giro: 'el mecanismo físico o práctico detrás del fallo y la señal simple que lo evita.',
    prueba: 'escena cotidiana en corte transversal + momento exacto del fallo + ajuste preventivo en 1 paso.',
    disparadorComentarios: 'En beat 8–10 pregunta si en su casa/trabajo también lo hacen así (efecto espejo).',
    motivoCompartir: 'Convierte un tema explicativo/ingeniería en alerta práctica útil para la casa o familia.',
    comentarioFijado: 'Sé honesto: ¿tú también hacías eso con {tema} o ya conocías el truco? 👇',
    cierre: 'Un minuto de revisión evita un gasto enorme. Mándale esto a quien usa {tema} todos los días en casa.',
    riesgo: 'En temas técnicos/cotidianos no te quedes en "así funciona": ancla siempre el riesgo evitable o el ahorro real.',
    matrizViral: { universalidad: true, dudaGenuina: true, escenaFisica: true, compartible: true, comentariosTempranos: true },
  },
  {
    id: 'documento',
    titulo: '{TEMA}: LA LÍNEA DEL PAPEL QUE DECIDE TODO',
    tituloReel: 'La única línea que debes revisar en {tema} antes de firmar.',
    creencia: 'que se resuelve hablando o firmando rápido.',
    gancho: 'Cuando firmas {tema} sin leer esta línea, pero confías de palabra, pierdes tu respaldo.',
    giro: 'la cláusula o el campo del documento que define quién paga y quién cobra.',
    prueba: 'el documento proyectado con la línea exacta señalada y el contraste antes/después.',
    disparadorComentarios: 'En beat 8–10 pregunta si alguna vez firmaron algo sin leer esa casilla y qué pasó.',
    motivoCompartir: 'Lista rápida para guardar y enviar a cualquiera que esté por hacer ese trámite.',
    comentarioFijado: '¿Alguna vez te atoraron por una cláusula en {tema}? Cuenta qué decía 👇',
    cierre: 'La letra pequeña decide el final. Guarda este video y compártelo con quien esté por firmar {tema}.',
    riesgo: 'Cita el documento real o una versión pública; nunca inventes una cláusula.',
    matrizViral: { universalidad: true, dudaGenuina: true, escenaFisica: true, compartible: true, comentariosTempranos: true },
  },
  {
    id: 'dos_personas',
    titulo: '{TEMA}: DOS PERSONAS, RESULTADO OPUESTO',
    tituloReel: 'Dos personas con el mismo {tema}: por qué a una le sale gratis y a la otra le cuesta años.',
    creencia: 'que el resultado depende solo de tener suerte.',
    gancho: 'Dos familias empiezan con el mismo {tema}, pero una lo resuelve en días y la otra tarda años.',
    giro: 'la decisión pequeña que separa los dos resultados y que casi nadie nota.',
    prueba: 'dos avatares idénticos que avanzan en paralelo; en el segundo 30 uno se detiene.',
    disparadorComentarios: 'En beat 7–9 pregunta de qué lado está hoy el espectador (ya lo arregló vs lo viene posponiendo).',
    motivoCompartir: 'Invita a revisar el tema en pareja o familia hoy mismo sin drama.',
    comentarioFijado: 'En {tema}, ¿ya dejaste todo en orden o lo sigues dejando para después? 👇',
    cierre: 'La diferencia no fue tener más dinero, sino hacer el paso correcto a tiempo. Compártelo con tu familia.',
    riesgo: 'No moralices: explica el mecanismo, no culpes al que pierde.',
    matrizViral: { universalidad: true, dudaGenuina: true, escenaFisica: true, compartible: true, comentariosTempranos: true },
  },
  {
    id: 'regla_pais',
    titulo: '{TEMA}: LO QUE CAMBIA SEGÚN TU PAÍS',
    tituloReel: 'Qué pasa de verdad con {tema} y por qué la regla cambia según donde vives.',
    creencia: 'que los consejos virales de internet aplican igual en todos los países.',
    gancho: 'Si aplicas en tu país este consejo viral sobre {tema}, pero sin revisar la regla local, te sale al revés.',
    giro: 'el mecanismo común en toda Latinoamérica y el punto exacto donde cada país cambia las reglas.',
    prueba: 'mapa simple con 3 casos reales (México, EE. UU. y resto de LatAm) sin jerga pesada.',
    disparadorComentarios: 'En beat 9–12 deja abierta la comparación por país para que cada espectador reporte su país.',
    motivoCompartir: 'Evita que familiares en distintos países cometan errores con trámites o dinero.',
    comentarioFijado: '¿Desde qué país nos ves y cómo funciona {tema} allá? Te leo 👇',
    cierre: 'Antes de copiar un consejo de redes, busca la regla exacta en tu país y mándale esto a tu familia.',
    riesgo: 'No restrinjas el gancho (beats 1–3) a un solo país; abre universal y desglosa por país en el último tercio.',
    matrizViral: { universalidad: true, dudaGenuina: true, escenaFisica: false, compartible: true, comentariosTempranos: true },
  },
];

const MECANICAS = [
  'una cifra que se completa en pantalla hasta escandalizar',
  'un objeto cotidiano que se transforma hasta representar el costo real',
  'un antes y un después en el mismo plano fijo',
  'dos columnas que se contradicen: mito frente a dato',
  'una cronología de tres actos con fechas visibles',
  'un personaje que pierde en cámara mientras el narrador explica por qué',
  'una regla explicada con fichas que cambian de dueño',
  'dos personas idénticas que avanzan en paralelo',
  'un documento que se lee en pantalla y se subraya',
  'una pregunta que el espectador responde antes de que el narrador la conteste',
];

const ESTRUCTURA = [
  { id: 'beat_01..03', nombre: 'Gancho + Escena + Duda real', palabras: 45, segundos: 17, nota: 'Hecho cotidiano universal (sin jerga legal ni país excluyente) + escena física + pregunta abierta.' },
  { id: 'beat_04..08', nombre: 'Mecanismo + Re-enganche', palabras: 80, segundos: 30, nota: 'Por qué pasa + escalera de preguntas cada ~20 s para sostener retención >25%.' },
  { id: 'beat_09..12', nombre: 'Giro + Disparador de comentarios', palabras: 60, segundos: 22, nota: '"Ahora viene lo que casi nadie conoce" + dilema A vs B o contraste que activa comentarios a mitad del video.' },
  { id: 'beat_13..18', nombre: 'Solución concreta + Brecha país', palabras: 70, segundos: 26, nota: '3–4 pasos concretos y accionables + breve contraste México / EE. UU. / resto de LatAm.' },
  { id: 'beat_19..21', nombre: 'Cierre emocional compartible', palabras: 30, segundos: 12, nota: 'Motivo altruista para compartir en familia (sin disclaimer legal hablado; el aviso va en la descripción).' },
];

function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(__dirname, 'generar_ideas.mjs');
}

function parsearArgs(argv) {
  const args = { tema: '', n: 10, semilla: null, json: false, sinArchivo: false, salida: null, guion: false };
  for (const a of argv) {
    if (a === '--json') args.json = true;
    else if (a === '--sin-archivo' || a === '--no-guardar') args.sinArchivo = true;
    else if (a === '--guion') args.guion = true;
    else if (a.startsWith('--tema=')) args.tema = a.slice('--tema='.length).trim();
    else if (a.startsWith('--n=')) args.n = Math.max(1, Math.min(30, Number.parseInt(a.slice('--n='.length), 10) || 10));
    else if (a.startsWith('--semilla=')) args.semilla = Number.parseInt(a.slice('--semilla='.length), 10) || 0;
    else if (a.startsWith('--salida=')) args.salida = a.slice('--salida='.length).trim();
  }
  return args;
}

function mulberry32(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function semillaDe(texto) {
  let hash = 2166136261;
  for (const c of texto) {
    hash ^= c.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mezclar(lista, rnd) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function rellenar(texto, tema) {
  return String(texto)
    .replaceAll('{TEMA}', tema.toUpperCase())
    .replaceAll('{Tema}', tema.charAt(0).toUpperCase() + tema.slice(1))
    .replaceAll('{tema}', tema);
}

function contarPalabras(texto) {
  return String(texto).trim().split(/\s+/).filter(Boolean).length;
}

function segundosDe(texto) {
  return (contarPalabras(texto) / WPM) * 60;
}

function calcularPuntajeViral(matriz = {}) {
  const claves = ['universalidad', 'dudaGenuina', 'escenaFisica', 'compartible', 'comentariosTempranos'];
  const cumplidos = claves.filter((k) => matriz[k] === true).length;
  return { cumplidos, total: claves.length, puntaje100: Math.round((cumplidos / claves.length) * 100) };
}

function calcularPuntajeIdea(arquetipo, tema) {
  const matriz = arquetipo.matrizViral || {};
  const dolorUniversal = matriz.universalidad ? 5 : 3;
  const nichoRey = REGEX_NICHO_REY.test(String(tema || '')) ? 5 : 3;
  const unaOperacion = ['incentivos', 'cifra_oculta', 'error_irreversible_24h'].includes(arquetipo.id) ? 5 : 4;
  const compartirFamilia = matriz.compartible ? 5 : 3;
  const verificabilidad = ['incentivos', 'cifra_oculta', 'error_irreversible_24h'].includes(arquetipo.id) ? 3 : 4;
  const rpmEsperado = nichoRey >= 5 ? 4 : 3;
  const detalle = { dolorUniversal, nichoRey, unaOperacion, compartirFamilia, verificabilidad, rpmEsperado };
  const total = Object.values(detalle).reduce((a, b) => a + b, 0);
  return { detalle, total, max: 30, minimo: PUNTAJE_MINIMO, apta: total >= PUNTAJE_MINIMO };
}

function construirIdeas(tema, n, semilla) {
  const rnd = mulberry32(semilla);
  const ordenArquetipos = mezclar(ARQUETIPOS.map((_, i) => i), rnd);
  const ideas = [];
  for (let i = 0; i < n; i += 1) {
    const arquetipo = ARQUETIPOS[ordenArquetipos[i % ordenArquetipos.length]];
    const mecanica = MECANICAS[(i * 3 + (semilla % MECANICAS.length)) % MECANICAS.length];
    const gancho = rellenar(arquetipo.gancho, tema);
    const segundos = segundosDe(gancho);
    const viral = calcularPuntajeViral(arquetipo.matrizViral);
    const filtro = calcularPuntajeIdea(arquetipo, tema);
    ideas.push({
      numero: i + 1,
      arquetipo: arquetipo.id,
      titulo: rellenar(arquetipo.titulo, tema),
      tituloReel: rellenar(arquetipo.tituloReel, tema),
      creencia: rellenar(arquetipo.creencia, tema),
      gancho,
      palabrasGancho: contarPalabras(gancho),
      segundosGancho: Number(segundos.toFixed(2)),
      excedeGancho: segundos > GANCHO_DUR_MAX_SEG,
      giro: rellenar(arquetipo.giro, tema),
      prueba: rellenar(arquetipo.prueba, tema),
      disparadorComentarios: rellenar(arquetipo.disparadorComentarios, tema),
      motivoCompartir: rellenar(arquetipo.motivoCompartir, tema),
      comentarioFijado: rellenar(arquetipo.comentarioFijado, tema),
      cierre: rellenar(arquetipo.cierre, tema),
      puntajeViral: viral.puntaje100,
      puntaje: filtro,
      apta: filtro.apta,
      matrizViral: { ...arquetipo.matrizViral, cumplidos: `${viral.cumplidos}/${viral.total}` },
      mecanica,
      riesgo: arquetipo.riesgo,
      dato: '[VERIFICAR] Sustituye este marcador por la cifra, norma o caso real con su fuente.',
    });
  }
  return ideas.filter((i) => i.apta).slice(0, n);
}

function construirMarkdown({ tema, semilla, ideas, guion }) {
  const hoy = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const lineas = [
    `# Ideas para un short sobre «${tema}»`,
    '',
    `> Generado sin IA por \`scripts/generar_ideas.mjs\` · ${hoy} · semilla \`${semilla}\`.`,
    '> Regla dura: ninguna cifra se inventa. Todo dato va marcado `[VERIFICAR]` hasta tener fuente.',
    '',
    '## Matriz de filtro (calibrada con 32 Reels reales — exige 4/5 antes de escribir)',
    '',
    'Puntaje mínimo para producir: **20/30** (dolor universal, encaje con nicho rey, una sola operación mental, potencial de compartir en familia, verificabilidad y RPM esperado).',
    '',
    '1. **Universalidad ≥ 80 %:** afecta hoy a casi cualquier adulto o a sus padres (sin restringir país en beats 1–3).',
    '2. **Duda genuina ya existente:** pregunta real que el público ya se hace, no un dato curioso lejano.',
    '3. **Escena física cotidiana (beats 1–2):** cajero, pantalla, sobre, recibo; cero jerga jurídica fría al inicio.',
    '4. **Motivo altruista para compartir:** protege a padres, pareja o familia (evita tono de sermón).',
    '5. **Disparador de comentarios temprano (beats 7–11):** brecha por país o dilema A vs B + comentario fijado en el minuto 1.',
    '',
    '---',
    '',
  ];

  for (const idea of ideas) {
    const aviso = idea.excedeGancho ? ` ⚠ supera ${GANCHO_DUR_MAX_SEG} s` : ' ✓ dentro del gancho';
    lineas.push(`### ${idea.numero}. ${idea.titulo} _(Filtro viral: ${idea.matrizViral.cumplidos} · ${idea.puntajeViral}/100 · Puntaje tema: ${idea.puntaje.total}/30)_`);
    lineas.push('');
    lineas.push(`- **Título de Reel (1 línea):** «${idea.tituloReel}»`);
    lineas.push(`- **Creencia que rompe:** ${idea.creencia}`);
    lineas.push(
      `- **Gancho (${idea.palabrasGancho} palabras · ${idea.segundosGancho} s a ${WPM} WPM):** «${idea.gancho}»${aviso}`
    );
    lineas.push(`- **Giro:** ${idea.giro}`);
    lineas.push(`- **Prueba visual:** ${idea.prueba}`);
    lineas.push(`- **Disparador de comentarios (beats 7–11):** ${idea.disparadorComentarios}`);
    lineas.push(`- **Motivo para compartir:** ${idea.motivoCompartir}`);
    lineas.push(`- **Cierre emocional (sin disclaimer hablado):** ${idea.cierre}`);
    lineas.push(`- **Comentario fijado (minuto 1):** «${idea.comentarioFijado}»`);
    lineas.push(`- **Mecánica visual:** ${idea.mecanica}`);
    lineas.push(`- **Dato a confirmar:** ${idea.dato}`);
    lineas.push(`- **Puntaje de tema (${idea.puntaje.total}/30, mínimo ${PUNTAJE_MINIMO}):** dolor ${idea.puntaje.detalle.dolorUniversal}/5 · nicho ${idea.puntaje.detalle.nichoRey}/5 · una operación ${idea.puntaje.detalle.unaOperacion}/5 · compartir ${idea.puntaje.detalle.compartirFamilia}/5 · verificable ${idea.puntaje.detalle.verificabilidad}/5 · RPM ${idea.puntaje.detalle.rpmEsperado}/5`);
    lineas.push(`- **Riesgo editorial:** ${idea.riesgo}`);
    lineas.push('');
  }

  lineas.push('---');
  lineas.push('');
  lineas.push('## Chequeo de fórmula y publicación');
  lineas.push('');
  lineas.push(`- **Duración objetivo:** ${PAL_MIN}–${PAL_MAX} palabras (${DUR_MIN}–${DUR_MAX} s a ${WPM} WPM) con re-enganches declarativos repartidos en el arco (sin preguntas en el texto hablado).`);
  lineas.push(`- **Gancho:** ≤ ${GANCHO_DUR_MAX_SEG} s y ≤ ${GANCHO_PAL_MAX} palabras, frame 0 limpio (\`entra: null\`), sin jerga legal ni filtro de país.`);
  lineas.push(`- **Pausas:** media ${PAUSA_MEDIA_MIN}–${PAUSA_MEDIA_MAX} s; máximo ${PAUSA_MAX_SEG} s por beat (\`pausaPreSeg + pausaPostSeg\`); ≥ ${PAUSAS_LARGAS_MIN} pausa(s) larga(s) de 0.8–1.2 s en revelaciones.`);
  lineas.push('- **SFX:** 20–30 SFX/min, 1–3 por beat, curva decreciente; LRA de mezcla ≥ 3 LU.');
  lineas.push('- **Cierre:** frase útil y emocional para compartir; el aviso legal va corto en la descripción, **nunca hablado en el último beat**.');
  lineas.push('- **Publicación:** máximo 1 Reel al día (si uno entra en distribución > +1x, dale 24–48 h de aire) y fija el comentario en el minuto 1.');
  lineas.push('- **Nada de datos inventados:** cada cifra necesita fuente; si no la tienes, el ángulo no sirve.');
  lineas.push('');

  if (guion) {
    lineas.push('## Esqueleto de guion para la idea 1');
    lineas.push('');
    lineas.push('| Beat | Función | Palabras | Segundos | Qué debe decir |');
    lineas.push('|---|---|---:|---:|---|');
    for (const e of ESTRUCTURA) {
      lineas.push(`| \`${e.id}\` | ${e.nombre} | ${e.palabras} | ${e.segundos} | ${e.nota} |`);
    }
    lineas.push('');
    lineas.push('```bash');
    lineas.push('# 1) crea el proyecto y sus esqueletos de beat');
    lineas.push('node scripts/generar_esqueleto_beat.mjs --proyecto=<id> --todos');
    lineas.push('# 2) genera audio y fija duraciones reales');
    lineas.push('node scripts/generar_audio.mjs --proyecto=<id>');
    lineas.push('```');
    lineas.push('');
    lineas.push(
      `**Titular sugerido:** «${ideas[0]?.titulo || 'TITULAR'}» · **Gancho:** «${ideas[0]?.gancho || ''}»`
    );
    lineas.push('');
  }

  lineas.push('## Siguiente paso');
  lineas.push('');
  lineas.push('```bash');
  lineas.push('npm run pre:vuelo');
  lineas.push('npm run esqueleto:beat -- --proyecto=<id> --todos');
  lineas.push('```');
  lineas.push('');
  return lineas.join('\n');
}

function slugificar(texto) {
  return (
    String(texto)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'ideas'
  );
}

function ejecutarCLI() {
  const args = parsearArgs(process.argv.slice(2));
  if (!args.tema) {
    console.error(
      [
        '[ideas] Falta el tema.',
        '  Uso: node scripts/generar_ideas.mjs --tema="banca"',
        '       node scripts/generar_ideas.mjs --tema="alquiler" --n=10 --semilla=7',
        '',
        '  Consejo: usa un sustantivo en singular ("banca", "alquiler", "seguros").',
        '  El título se arma como "TEMA: frase" para que la gramática no falle.',
      ].join('\n')
    );
    process.exitCode = 1;
    return;
  }
  if (args.tema.length > 80) {
    console.error('[ideas] El tema es demasiado largo (máx. 80 caracteres). Resume la idea en pocas palabras.');
    process.exitCode = 1;
    return;
  }

  const semilla = args.semilla ?? semillaDe(args.tema);
  const ideas = construirIdeas(args.tema, args.n, semilla);

  if (args.json) {
    console.log(JSON.stringify({ version: 'ideas/2', tema: args.tema, semilla, ideas }, null, 2));
    return;
  }

  const markdown = construirMarkdown({ tema: args.tema, semilla, ideas, guion: args.guion });
  console.log(`[ideas] ${ideas.length} ángulos para «${args.tema}» (semilla ${semilla}):`);
  for (const idea of ideas.slice(0, 3)) {
    console.log(`  ${idea.numero}. ${idea.titulo} [Viral ${idea.matrizViral.cumplidos} · Tema ${idea.puntaje.total}/30]`);
    console.log(`     Reel: «${idea.tituloReel}»`);
    console.log(`     Gancho: «${idea.gancho}» (${idea.segundosGancho} s)`);
    console.log(`     Pin min 1: «${idea.comentarioFijado}»`);
  }
  if (ideas.length > 3) console.log(`  … y ${ideas.length - 3} más.`);

  if (args.sinArchivo) {
    console.log('\n[ideas] Modo --sin-archivo: no se escribió ningún archivo.');
    return;
  }

  const rutaSalida = args.salida
    ? path.resolve(RAIZ, args.salida)
    : path.join(
        CARPETA_IDEAS,
        `${slugificar(args.tema)}_${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.md`
      );

  fs.mkdirSync(path.dirname(rutaSalida), { recursive: true });
  fs.writeFileSync(rutaSalida, `${markdown}\n`, 'utf8');
  console.log(`[ideas] Guardado en ${path.relative(RAIZ, rutaSalida).split(path.sep).join('/')}`);
  const exceden = ideas.filter((i) => i.excedeGancho).length;
  if (exceden > 0) {
    console.log(`[ideas] ${exceden} gancho(s) superan ${GANCHO_DUR_MAX_SEG} s: recórtalos antes de grabar.`);
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
