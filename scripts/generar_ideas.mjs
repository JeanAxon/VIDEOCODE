// Generador local de ideas y ganchos para shorts de VIDEOCODE (0 tokens, sin IA).
// Propone 10 ángulos que contradicen una creencia y los entrega en formato de guion.
//
// Uso CLI:
//   node scripts/generar_ideas.mjs --tema="banca"
//   node scripts/generar_ideas.mjs --tema="alquiler" --n=10 --semilla=7
//   node scripts/generar_ideas.mjs --tema="seguros" --json
//   node scripts/generar_ideas.mjs --tema="banca" --sin-archivo
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');
const CARPETA_IDEAS = path.join(RAIZ, 'salida', 'ideas');
const WPM = 195;
const DURACION_GANCHO = 4.7;

/**
 * Arquetipos de gancho. El título usa el patrón `TEMA: frase` para que funcione
 * con cualquier sustantivo sin pelearse con artículos ni género.
 * Ninguno inventa cifras: el dato se marca como `[VERIFICAR]`.
 */
const ARQUETIPOS = [
  {
    id: 'incentivos',
    titulo: '{TEMA}: QUIÉN GANA CUANDO TE SALE MAL',
    creencia: 'que el sistema está diseñado para ayudarte.',
    gancho: 'Te lo venden como un favor. La comisión cuenta otra historia.',
    giro: 'quién cobra en cada paso de {tema} y cuánto se queda de tu dinero.',
    prueba: 'una barra que se parte en tres: lo que pones, lo que llega, lo que desaparece por el camino.',
    cierre: 'Si alguien gana cuando tú pierdes, no es un aliado: es un modelo de negocio.',
    riesgo: 'Necesita una comisión o tarifa real y citada; sin cifra se vuelve opinión.',
  },
  {
    id: 'cifra_oculta',
    titulo: '{TEMA}: EL NÚMERO QUE NADIE MUESTRA',
    creencia: 'que el costo real es el que aparece en la publicidad.',
    gancho: 'El precio no está en la letra grande. Está en la que nadie lee.',
    giro: 'la diferencia entre el precio anunciado y el costo total a un año.',
    prueba: 'dos recibos del mismo servicio, uno al mes 1 y otro al mes 12, uno al lado del otro.',
    cierre: 'Lo que no ves en la publicidad es exactamente lo que terminas pagando.',
    riesgo: 'Solo funciona con una cifra verificable; si el costo varía por caso, dilo en pantalla.',
  },
  {
    id: 'cronologia',
    titulo: '{TEMA}: LA SEÑAL QUE APARECE 3 DÍAS ANTES',
    creencia: 'que los problemas aparecen sin aviso.',
    gancho: 'Nadie despierta un día con el problema. Hay una señal tres días antes.',
    giro: 'las señales tempranas que casi todos ignoran hasta que ya es tarde.',
    prueba: 'una línea de tiempo de 3 días con la señal, la reacción y el resultado final.',
    cierre: 'Cuando la señal llega tarde, ya no es aviso: es diagnóstico.',
    riesgo: 'La cronología debe venir de un caso real; no inventes plazos para dramatizar.',
  },
  {
    id: 'regla_justa',
    titulo: '{TEMA}: LA REGLA QUE PARECE JUSTA',
    creencia: 'que las reglas están hechas para protegerte.',
    gancho: 'La regla suena justa. Hasta que lees a quién protege de verdad.',
    giro: 'el detalle técnico de la regla que cambia el resultado para el que menos tiene.',
    prueba: 'dos casos idénticos: el mismo trámite con dinero y sin dinero, con resultados opuestos.',
    cierre: 'Una regla que se aplica igual a todos no siempre produce el mismo resultado.',
    riesgo: 'Evita generalizar: cita una norma concreta y su texto, no una impresión.',
  },
  {
    id: 'error_comun',
    titulo: '{TEMA}: EL ERROR QUE COMETEN TODOS',
    creencia: 'que seguir el consejo más repetido es lo seguro.',
    gancho: 'Todos repiten el mismo consejo. Y todos cometen el mismo error.',
    giro: 'por qué el consejo popular funciona en un caso y falla en el tuyo.',
    prueba: 'el consejo aplicado a tres situaciones distintas: una gana, dos pierden.',
    cierre: 'El consejo no está mal. Está incompleto.',
    riesgo: 'Debes mostrar al menos un caso donde el consejo sí funciona para no sonar a venta.',
  },
  {
    id: 'cuenta',
    titulo: '{TEMA}: LA CUENTA QUE NO CUADRA',
    creencia: 'que los números son simples y no necesitan revisión.',
    gancho: 'Suma lo que pagas. Resta lo que recibes. El resultado no cuadra.',
    giro: 'la partida que falta en la cuenta y que nadie incluye cuando compara.',
    prueba: 'una suma en pantalla que se completa en vivo y termina en negativo.',
    cierre: 'Si la cuenta no cuadra, alguien se está quedando con la diferencia.',
    riesgo: 'El ejercicio aritmético debe ser reproducible por el espectador con datos públicos.',
  },
  {
    id: 'barato_caro',
    titulo: '{TEMA}: LO BARATO SALE CARO',
    creencia: 'que la opción más barata siempre ahorra.',
    gancho: 'Elegiste lo más barato. Y terminaste pagando el doble.',
    giro: 'los costos que aparecen después de la compra: mantenimiento, multas, tiempo perdido.',
    prueba: 'dos columnas: precio de entrada y costo real a dos años.',
    cierre: 'El precio se paga una vez. El costo se paga todos los meses.',
    riesgo: 'Necesita una comparación justa; no mezcles calidades distintas para forzar el resultado.',
  },
  {
    id: 'dos_personas',
    titulo: '{TEMA}: DOS PERSONAS, RESULTADO OPUESTO',
    creencia: 'que el resultado depende solo del esfuerzo.',
    gancho: 'Mismo sueldo y mismo punto de partida. Uno termina libre; el otro, atado.',
    giro: 'la decisión pequeña que separa los dos resultados y que casi nadie nota.',
    prueba: 'dos avatares idénticos que avanzan en paralelo; en el segundo 30 uno se detiene.',
    cierre: 'La diferencia no fue el esfuerzo. Fue el orden en que se hicieron las cosas.',
    riesgo: 'No moralices: el video debe explicar el mecanismo, no culpar al que pierde.',
  },
  {
    id: 'documento',
    titulo: '{TEMA}: EL PAPEL QUE CAMBIA TODO',
    creencia: 'que se resuelve hablando o firmando rápido.',
    gancho: 'Todo el mundo discute el tema. Nadie lee la hoja que decide el final.',
    giro: 'la cláusula o el campo del documento que define quién paga y quién cobra.',
    prueba: 'el documento proyectado con la línea exacta señalada, sin tapar el texto.',
    cierre: 'La letra pequeña no es un detalle. Es donde se decide el resultado.',
    riesgo: 'Cita el documento real o una versión pública; nunca inventes una cláusula.',
  },
  {
    id: 'pregunta',
    titulo: '{TEMA}: LA PREGUNTA QUE NADIE HACE',
    creencia: 'que ya sabes lo suficiente para decidir.',
    gancho: 'Todos preguntan cuánto cuesta. Casi nadie pregunta quién lo controla.',
    giro: 'la pregunta incómoda que cambia por completo la decisión.',
    prueba: 'tres preguntas en pantalla; las dos primeras tienen respuesta y la tercera, no.',
    cierre: 'La pregunta que no te dejan hacer suele ser la más importante.',
    riesgo: 'La pregunta debe tener una respuesta verificable, no solo generar suspicacia.',
  },
  {
    id: 'advirtio',
    titulo: '{TEMA}: EL QUE ADVIRTIÓ PERDIÓ EL TRABAJO',
    creencia: 'que quien advierte un riesgo es un exagerado.',
    gancho: 'Advirtió lo que iba a pasar. Lo echaron por decirlo.',
    giro: 'el incentivo que premia callar y castiga avisar a tiempo.',
    prueba: 'el mismo aviso en dos momentos: antes y después del problema.',
    cierre: 'El problema no fue el aviso. Fue que nadie quería escucharlo.',
    riesgo: 'Necesita un caso documentado; sin nombre ni fuente es una fábula.',
  },
  {
    id: 'invisible',
    titulo: '{TEMA}: EL COSTO QUE NO APARECE EN EL RECIBO',
    creencia: 'que el costo es solo el dinero que sale de tu cuenta.',
    gancho: 'No es solo el dinero que sale de tu cuenta. Hay algo que no aparece en el recibo.',
    giro: 'el costo invisible: tiempo, opciones, salud o libertad de decidir.',
    prueba: 'un recibo normal y, al lado, una lista de lo que no se puede comprar con él.',
    cierre: 'Lo más caro nunca aparece en el estado de cuenta.',
    riesgo: 'Debe apoyarse en algo medible; si es interpretación, dilo como interpretación.',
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
  { id: 'beat_01', nombre: 'Gancho', palabras: 15, segundos: 4.7, nota: 'Una sola idea que contradice lo que el espectador cree.' },
  { id: 'beat_02', nombre: 'Creencia', palabras: 40, segundos: 12.3, nota: 'Formula la creencia con la que llega el espectador, sin burla.' },
  { id: 'beat_03', nombre: 'Giro', palabras: 95, segundos: 29.2, nota: 'Muestra el mecanismo: quién gana, quién paga y por qué.' },
  { id: 'beat_04', nombre: 'Prueba', palabras: 250, segundos: 76.9, nota: 'El dato, el caso o la demostración visual que sostiene el giro.' },
  { id: 'beat_05', nombre: 'Cierre', palabras: 78, segundos: 24, nota: 'Una frase que se pueda repetir sin contexto.' },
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

function construirIdeas(tema, n, semilla) {
  const rnd = mulberry32(semilla);
  const ordenArquetipos = mezclar(ARQUETIPOS.map((_, i) => i), rnd);
  const ideas = [];
  for (let i = 0; i < n; i += 1) {
    const arquetipo = ARQUETIPOS[ordenArquetipos[i % ordenArquetipos.length]];
    const mecanica = MECANICAS[(i * 3 + (semilla % MECANICAS.length)) % MECANICAS.length];
    const gancho = rellenar(arquetipo.gancho, tema);
    const segundos = segundosDe(gancho);
    ideas.push({
      numero: i + 1,
      arquetipo: arquetipo.id,
      titulo: rellenar(arquetipo.titulo, tema),
      creencia: rellenar(arquetipo.creencia, tema),
      gancho,
      palabrasGancho: contarPalabras(gancho),
      segundosGancho: Number(segundos.toFixed(2)),
      excedeGancho: segundos > DURACION_GANCHO,
      giro: rellenar(arquetipo.giro, tema),
      prueba: rellenar(arquetipo.prueba, tema),
      cierre: rellenar(arquetipo.cierre, tema),
      mecanica,
      riesgo: arquetipo.riesgo,
      dato: '[VERIFICAR] Sustituye este marcador por la cifra, norma o caso real con su fuente.',
    });
  }
  return ideas;
}

function construirMarkdown({ tema, semilla, ideas, guion }) {
  const hoy = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const lineas = [
    `# Ideas para un short sobre «${tema}»`,
    '',
    `> Generado sin IA por \`scripts/generar_ideas.mjs\` · ${hoy} · semilla \`${semilla}\`.`,
    '> Regla dura: ninguna cifra se inventa. Todo dato va marcado `[VERIFICAR]` hasta tener fuente.',
    '',
    '## Cómo usar esta lista',
    '',
    '1. Elige un ángulo que puedas sostener con un dato, norma o caso real.',
    '2. Confirma el dato y cítalo; si no aparece, cambia de idea.',
    '3. Pasa el gancho a `guion.json` respetando la Fórmula Stupy Doo.',
    '',
    '---',
    '',
  ];

  for (const idea of ideas) {
    const aviso = idea.excedeGancho ? ` ⚠ supera ${DURACION_GANCHO} s` : ' ✓ dentro del gancho';
    lineas.push(`### ${idea.numero}. ${idea.titulo}`);
    lineas.push('');
    lineas.push(`- **Creencia que rompe:** ${idea.creencia}`);
    lineas.push(
      `- **Gancho (${idea.palabrasGancho} palabras · ${idea.segundosGancho} s a ${WPM} WPM):** «${idea.gancho}»${aviso}`
    );
    lineas.push(`- **Giro:** ${idea.giro}`);
    lineas.push(`- **Prueba visual:** ${idea.prueba}`);
    lineas.push(`- **Cierre:** ${idea.cierre}`);
    lineas.push(`- **Mecánica visual:** ${idea.mecanica}`);
    lineas.push(`- **Dato a confirmar:** ${idea.dato}`);
    lineas.push(`- **Riesgo editorial:** ${idea.riesgo}`);
    lineas.push('');
  }

  lineas.push('---');
  lineas.push('');
  lineas.push('## Chequeo de fórmula (Stupy Doo)');
  lineas.push('');
  lineas.push(`- **Duración objetivo:** ~478 palabras ≈ 147 s a ${WPM} WPM.`);
  lineas.push(`- **Gancho:** ≤ ${DURACION_GANCHO} s (≈15 palabras). Los marcados con ⚠ hay que recortarlos.`);
  lineas.push('- **Pausas:** máximo 0.62 s entre frases.');
  lineas.push('- **SFX:** ~48 por minuto, con crescendo entre el 60 % y el 90 % y aterrizaje en el 90–100 %.');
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
    console.log(JSON.stringify({ version: 'ideas/1', tema: args.tema, semilla, ideas }, null, 2));
    return;
  }

  const markdown = construirMarkdown({ tema: args.tema, semilla, ideas, guion: args.guion });
  console.log(`[ideas] ${ideas.length} ángulos para «${args.tema}» (semilla ${semilla}):`);
  for (const idea of ideas.slice(0, 3)) {
    console.log(`  ${idea.numero}. ${idea.titulo}`);
    console.log(`     «${idea.gancho}» (${idea.segundosGancho} s)`);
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
    console.log(`[ideas] ${exceden} gancho(s) superan ${DURACION_GANCHO} s: recórtalos antes de grabar.`);
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
