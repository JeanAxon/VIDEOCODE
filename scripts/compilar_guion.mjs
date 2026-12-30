#!/usr/bin/env node
/**
 * Compilador determinista de guion (0 tokens): Fase A (`borrador_guion.md`) → Fase B (`guion.json`).
 *
 * Separa la redacción narrativa natural de los parámetros técnicos de voz, pausas, música oficial y SFX.
 *
 * Uso CLI:
 *   node scripts/compilar_guion.mjs --proyecto=<id> [--entrada=<ruta>] [--solo-auditar] [--sobrescribir] [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import { ponerFotografia } from './foto_automatica.mjs';
import { fileURLToPath } from 'node:url';
import { cargarLimitesDuros, normalizarNombrePerfil, resolverPerfilProyecto } from './limites_duros.mjs';
import { DUCKING_MISTERIO, PISTA_MISTERIO } from './musica_misterio.mjs';
import { avisosPausas, leerPausas } from './pausas_voz.mjs';
import { leerJsonOpcional, vozDeProyecto } from './nucleo_proyectos.mjs';
import { PISTA_DEFECTO } from './limites_duros.mjs';
import { PERFILES_VOZ_RECOMENDADOS } from './proveedores_voz/registro.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RAIZ = path.resolve(__dirname, '..');

const WPM_ESTIMACION_REAL = 160; // objetivo del perfil estricto (150–180 WPM)
const PAUSA_MAX_BEAT_SEG = 1.2; // pausa total máxima por beat en perfil estricto
const MUSICA_VOLUMEN_DB_DEFECTO = -10;
const VOZ_PERFIL_DEFECTO = 'reel_qwen3_natural';

function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === __filename;
}

function parsearArgs(argv) {
  const args = {
    proyecto: null,
    entrada: null,
    soloAuditar: false,
    sobrescribir: false,
    json: false,
  };
  for (const a of argv) {
    if (a === '--solo-auditar') args.soloAuditar = true;
    else if (a === '--sobrescribir') args.sobrescribir = true;
    else if (a === '--json') args.json = true;
    else if (a.startsWith('--proyecto=')) args.proyecto = a.slice('--proyecto='.length).trim();
    else if (a.startsWith('--entrada=')) args.entrada = a.slice('--entrada='.length).trim();
    else if (!a.startsWith('--') && !args.proyecto) args.proyecto = a.trim();
  }
  return args;
}

function normalizarSinTildes(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function limpiarValorYaml(crudo) {
  let s = String(crudo || '').trim();
  if (!s) return '';
  // Quitar comentario inline `# ...` solo si no está entre comillas.
  let enComilla = null;
  let corte = -1;
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (enComilla) {
      if (c === enComilla) enComilla = null;
    } else if (c === '"' || c === "'") {
      enComilla = c;
    } else if (c === '#' && (i === 0 || /\s/.test(s[i - 1]))) {
      corte = i;
      break;
    }
  }
  if (corte >= 0) s = s.slice(0, corte).trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    s = s.slice(1, -1);
  }
  return s.trim();
}

/**
 * Parsea un bloque de frontmatter YAML simple (claves escalares y mapas de 1 nivel como `referencias_emocion`).
 */
function parsearFrontmatter(bloque) {
  const meta = {};
  const lineas = String(bloque || '').split(/\r?\n/);
  let mapaActual = null;

  for (const linea of lineas) {
    const sinEspacios = linea.trim();
    if (!sinEspacios || sinEspacios.startsWith('#')) continue;

    // Entrada anidada (ej. `  gancho: narrador_principal`)
    const mAnidada = linea.match(/^\s{2,}([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
    if (mAnidada && mapaActual) {
      const claveSub = mAnidada[1].trim();
      const valSub = limpiarValorYaml(mAnidada[2]);
      if (valSub !== '') mapaActual[claveSub] = valSub;
      continue;
    }

    mapaActual = null;
    const mClave = linea.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
    if (!mClave) continue;

    const clave = mClave[1].trim();
    const valLimpio = limpiarValorYaml(mClave[2]);
    if (valLimpio === '') {
      meta[clave] = {};
      mapaActual = meta[clave];
    } else if (/^-?\d+(?:\.\d+)?$/.test(valLimpio)) {
      meta[clave] = Number(valLimpio);
    } else if (valLimpio === 'true' || valLimpio === 'false') {
      meta[clave] = valLimpio === 'true';
    } else {
      meta[clave] = valLimpio;
    }
  }

  return meta;
}

function contarPalabras(texto) {
  const limpio = String(texto || '').trim();
  return limpio ? limpio.split(/\s+/).filter(Boolean).length : 0;
}

function extraerFrases(texto) {
  return String(texto || '')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((f) => f.trim())
    .filter(Boolean);
}

function generarTitularSugerido(texto, indice) {
  const palabras = String(texto || '')
    .replace(/[¿?¡!.,;:()«»"]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (palabras.length === 0) return `BEAT ${String(indice + 1).padStart(2, '0')}`;
  return palabras.slice(0, 4).join(' ').toUpperCase();
}

/**
 * Parsea el contenido Markdown de `borrador_guion.md` a metadatos + lista de beats limpios.
 */
export function parsearBorradorMarkdown(contenido) {
  const texto = String(contenido || '').replace(/^\uFEFF/, '');
  let meta = {};
  let cuerpo = texto;

  const mFm = texto.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (mFm) {
    meta = parsearFrontmatter(mFm[1]);
    cuerpo = texto.slice(mFm[0].length);
  }

  // Preservar marca opcional de disparador psicológico antes de quitar comentarios HTML.
  cuerpo = cuerpo.replace(/<!--\s*disparador\s*:\s*([a-zA-Z0-9_-]+)\s*-->/gi, ' __MARCA_DISPARADOR__ ');
  // Quitar comentarios HTML (simples o multilínea) antes de dividir beats.
  cuerpo = cuerpo.replace(/<!--[\s\S]*?-->/g, '');

  const lineas = cuerpo.split(/\r?\n/);
  const beats = [];
  let beatActual = null;

  const cerrarBeatActual = () => {
    if (!beatActual) return;
    const sfxManuales = [...beatActual.sfxManuales];
    const lineasLimpias = [];
    let tieneMarcaDisparador = false;

    for (const linea of beatActual.lineasTexto) {
      let rec = linea.trim();
      if (!rec) continue;
      if (rec.includes('__MARCA_DISPARADOR__')) {
        tieneMarcaDisparador = true;
        rec = rec.replace(/__MARCA_DISPARADOR__/g, '').trim();
        if (!rec) continue;
      }
      if (/^>\s*nota\s*:/i.test(rec)) continue;

      // Extraer marcas manuales `[sfx:nombre]` y removerlas del texto hablado.
      const sinMarcas = rec.replace(/\[\s*sfx\s*:\s*([^\]]+)\]/gi, (_, nombreRaw) => {
        const nombre = String(nombreRaw || '').trim();
        if (nombre) sfxManuales.push(nombre);
        return '';
      });
      const colapsado = sinMarcas.replace(/\s+/g, ' ').trim();
      if (colapsado) lineasLimpias.push(colapsado);
    }

    const { texto: textoHablado, pausas } = leerPausas(lineasLimpias.join(' '));
    beats.push({
      numero: beatActual.numero,
      id: `beat_${String(beatActual.numero).padStart(2, '0')}`,
      titularSugerido: beatActual.titular || null,
      emocion: beatActual.emocion || null,
      texto: textoHablado,
      ...(pausas ? { pausas } : {}),
      sfxManuales,
      tieneMarcaDisparador,
    });
    beatActual = null;
  };

  for (const linea of lineas) {
    const mHead = linea.match(/^##\s+(?:beat\s*)?(\d+)\b(.*)$/i);
    if (mHead) {
      cerrarBeatActual();
      const numero = Number.parseInt(mHead[1], 10);
      let resto = String(mHead[2] || '').trim();

      let emocion = null;
      resto = resto.replace(/\[\s*emoci[oó]n\s*:\s*([^\]]+)\]/gi, (_, val) => {
        emocion = String(val || '').trim() || null;
        return '';
      });

      const sfxManuales = [];
      resto = resto.replace(/\[\s*sfx\s*:\s*([^\]]+)\]/gi, (_, val) => {
        const nombre = String(val || '').trim();
        if (nombre) sfxManuales.push(nombre);
        return '';
      });

      // Quitar separador inicial `|`, `:`, `-`, `—`
      const titular = resto.replace(/^[|:\-–—]+\s*/, '').trim() || null;

      beatActual = {
        numero: Number.isFinite(numero) && numero > 0 ? numero : beats.length + 1,
        titular,
        emocion,
        sfxManuales,
        lineasTexto: [],
      };
      continue;
    }

    if (beatActual) {
      beatActual.lineasTexto.push(linea);
    }
  }

  cerrarBeatActual();

  return { meta, beats };
}

function esBeatDeGiro(texto) {
  const norm = normalizarSinTildes(texto).trim();
  return /^(pero\b|sin embargo\b|ahora viene\b|el problema\b|cuidado\b|ojo\b|la verdad\b|espera\b|aqui viene\b|y aqui\b)/.test(
    norm
  );
}

/**
 * Calcula pausas limpias por beat. En perfiles estrictos (pausas.mediaMin >= 0.5) apunta a
 * media 0.50–0.70 s, máximo 1.2 s y 3 pausas largas (0.8–1.2 s) en revelaciones;
 * en perfiles legados conserva el tope histórico de 0.62 s.
 */
function calcularPausasBeat(beat, indice, pausasLim = null, totalBeats = 0) {
  const palabras = contarPalabras(beat.texto);
  const textoTrim = String(beat.texto || '').trim();
  const mediaMin = Number(pausasLim?.mediaMin ?? 0.37);
  const beatMaxSeg = Number(pausasLim?.beatMaxSeg ?? PAUSA_MAX_BEAT_SEG);
  const esPerfilEstricto = Number.isFinite(mediaMin) && mediaMin >= 0.5;

  if (esPerfilEstricto) {
    const indiceLargo = totalBeats >= 5 && indice > 0 && indice < totalBeats - 1
      ? [Math.round((totalBeats - 1) * 0.3), Math.round((totalBeats - 1) * 0.55), Math.round((totalBeats - 1) * 0.8)].includes(indice)
      : false;
    let pausaPreSeg;
    let pausaPostSeg;
    if (indice === 0) {
      pausaPreSeg = 0.2;
      pausaPostSeg = /[?!]$/.test(textoTrim) ? 0.4 : 0.3;
    } else if (indiceLargo) {
      pausaPreSeg = 0.35;
      pausaPostSeg = 0.55;
    } else if (/[?!]$/.test(textoTrim) || /...$/.test(textoTrim) || esBeatDeGiro(textoTrim)) {
      pausaPreSeg = 0.25;
      pausaPostSeg = 0.35;
    } else {
      pausaPreSeg = 0.25;
      pausaPostSeg = 0.3;
    }
    if (pausaPreSeg + pausaPostSeg > beatMaxSeg) {
      pausaPostSeg = Math.max(0.2, Number((beatMaxSeg - pausaPreSeg).toFixed(2)));
    }
    return {
      pausaPreSeg: Number(pausaPreSeg.toFixed(2)),
      pausaPostSeg: Number(pausaPostSeg.toFixed(2)),
    };
  }

  let pausaPreSeg;
  if (indice === 0) {
    pausaPreSeg = 0;
  } else if (esBeatDeGiro(textoTrim)) {
    pausaPreSeg = 0.15;
  } else if (palabras <= 16) {
    pausaPreSeg = 0.08;
  } else if (palabras <= 28) {
    pausaPreSeg = 0.1;
  } else {
    pausaPreSeg = 0.12;
  }

  let pausaPostSeg;
  if (/[?!]$/.test(textoTrim) || /\.\.\.$/.test(textoTrim)) {
    pausaPostSeg = 0.26;
  } else if (palabras >= 26) {
    pausaPostSeg = 0.28;
  } else if (palabras <= 14) {
    pausaPostSeg = 0.18;
  } else {
    pausaPostSeg = 0.22;
  }

  if (pausaPreSeg + pausaPostSeg > 0.62) {
    pausaPostSeg = Number(Math.max(0.18, 0.62 - pausaPreSeg).toFixed(2));
  }

  return {
    pausaPreSeg: Number(pausaPreSeg.toFixed(2)),
    pausaPostSeg: Number(pausaPostSeg.toFixed(2)),
  };
}

function resolverPerfilExplicito(perfilRaw, limites) {
  const perfiles = limites?.perfiles || {};
  const defecto = limites?.perfilPorDefecto || 'stupy_doo';
  if (perfilRaw === undefined || perfilRaw === null || String(perfilRaw).trim() === '') {
    return { valido: true, nombrePerfil: defecto };
  }
  const clave = String(perfilRaw)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s-]+/g, '_');

  const normalizado = normalizarNombrePerfil(clave, limites);
  // Verificar si realmente coincide con un perfil o alias conocido (y no cayó por fallback).
  const aliasConocidos = new Set([
    ...Object.keys(perfiles),
    'stupydoo',
    'papel2d',
    '2d',
    'editorial_2d',
    '2d_editorial',
    '3d',
    'ingenieria3d',
    'tecnico_3d',
    'hybrid',
    'cortodinamico',
    'corto',
  ]);
  if (!aliasConocidos.has(clave)) {
    return { valido: false, nombrePerfil: defecto };
  }
  return { valido: true, nombrePerfil: normalizado };
}

/**
 * Ejecuta la auditoría narrativa instantánea (0 tokens) sobre un borrador parseado.
 */
export function auditarNarrativaBorrador(borrador, limites = null) {
  const lim = limites || cargarLimitesDuros();
  const meta = borrador?.meta || {};
  const beats = Array.isArray(borrador?.beats) ? borrador.beats : [];

  const errores = [];
  const avisosNarrativos = [];

  // 1) Validaciones estructurales (errores duros)
  const resPerfil = resolverPerfilExplicito(meta.perfil, lim);
  const nombrePerfil = resPerfil.nombrePerfil;
  const limitesEfectivos = resolverPerfilProyecto({ guion: { perfil: nombrePerfil }, limites: lim }).limitesEfectivos;
  const vozPerfil = limitesEfectivos?.voz || {};
  const wpmEstimacion = (Number(vozPerfil.wpmMin ?? 150) + Number(vozPerfil.wpmMax ?? 180)) / 2;
  const pausasLim = limitesEfectivos?.pausas || null;
  if (!resPerfil.valido) {
    errores.push(
      `Perfil inválido en frontmatter: "${meta.perfil}". Perfiles válidos: ${Object.keys(lim?.perfiles || {}).join(', ')}.`
    );
  }

  const vozPerfilNombre = String(meta.voz_perfil || VOZ_PERFIL_DEFECTO).trim();
  if (!PERFILES_VOZ_RECOMENDADOS[vozPerfilNombre]) {
    errores.push(
      `voz_perfil inválido: "${vozPerfilNombre}". Válidos: ${Object.keys(PERFILES_VOZ_RECOMENDADOS).join(', ')}.`
    );
  }

  const pistaMusica = pistaMusicaDe(borrador);
  const pistasPermitidas = new Set(lim?.musica?.pistasPermitidas || [pistaMusica]);
  if (!pistasPermitidas.has(pistaMusica)) {
    errores.push(
      `musica_pista "${pistaMusica}" no está permitida en reglas/limites_duros.json. Los videos nuevos usan "${PISTA_DEFECTO}".`
    );
  }

  const refsEmocion =
    meta.referencias_emocion && typeof meta.referencias_emocion === 'object' && !Array.isArray(meta.referencias_emocion)
      ? meta.referencias_emocion
      : null;

  if (beats.length === 0) {
    errores.push('El borrador no contiene ningún beat (usa encabezados como "## Beat 01 | Titular").');
  }

  for (const b of beats) {
    if (!b.texto || contarPalabras(b.texto) === 0) {
      errores.push(`El ${b.id} está vacío (sin texto hablado).`);
    }
    if (b.emocion) {
      if (!refsEmocion || !Object.prototype.hasOwnProperty.call(refsEmocion, b.emocion)) {
        const disponibles = refsEmocion ? Object.keys(refsEmocion).join(', ') : '(ninguna declarada)';
        errores.push(
          `${b.id} usa [emocion: ${b.emocion}], pero no está declarada en referencias_emocion del frontmatter. Disponibles: ${disponibles}.`
        );
      }
    }
  }

  // Métricas básicas + estimación a 188 WPM + pausas
  let palabrasTotales = 0;
  let pausasTotalSeg = 0;
  beats.forEach((b, idx) => {
    palabrasTotales += contarPalabras(b.texto);
    const p = calcularPausasBeat(b, idx, pausasLim, beats.length);
    pausasTotalSeg += p.pausaPreSeg + p.pausaPostSeg;
  });
  const duracionHablaSeg = (palabrasTotales / wpmEstimacion) * 60;
  const duracionEstimadaSeg = Number((duracionHablaSeg + pausasTotalSeg).toFixed(1));

  if (beats.length === 0) {
    return {
      ok: false,
      perfil: nombrePerfil,
      errores,
      avisos_narrativos: avisosNarrativos,
      metricas: {
        beats: 0,
        palabrasTotales: 0,
        pausasTotalSeg: 0,
        wpmBase: Number(wpmEstimacion.toFixed(1)),
        duracionEstimadaSeg: 0,
      },
    };
  }

  // 2) Auditoría narrativa (avisos_narrativos, no bloqueantes)
  const cfgRet = lim?.retencionEngagement || {};
  const beatsInicioSinJerga = Number.isFinite(Number(cfgRet.beatsInicioSinJerga))
    ? Number(cfgRet.beatsInicioSinJerga)
    : 3;
  const listaJerga = Array.isArray(cfgRet.jergaFriaInicio)
    ? cfgRet.jergaFriaInicio.map(normalizarSinTildes)
    : [];
  const minReenganchesBase = Number.isFinite(Number(cfgRet.minReenganchesArco))
    ? Number(cfgRet.minReenganchesArco)
    : 3;
  const desdeFrac = Number.isFinite(Number(cfgRet?.tramoDisparadorComentarios?.desdeFraccion))
    ? Number(cfgRet.tramoDisparadorComentarios.desdeFraccion)
    : 0.25;
  const hastaFrac = Number.isFinite(Number(cfgRet?.tramoDisparadorComentarios?.hastaFraccion))
    ? Number(cfgRet.tramoDisparadorComentarios.hastaFraccion)
    : 0.88;

  // 2a) Jerga fría en beats 1–3
  const textoInicioNorm = normalizarSinTildes(
    beats
      .slice(0, beatsInicioSinJerga)
      .map((b) => b.texto || '')
      .join(' ')
  );
  const jergaDetectada = listaJerga.filter(
    (termino) => termino && new RegExp(`\\b${termino.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(textoInicioNorm)
  );
  const paisRestringido =
    /\b(en estados unidos|en mexico|en ecuador|en colombia|en peru|en argentina|banco pichincha|infonavit|fdic|imss)\b/.exec(
      textoInicioNorm
    )?.[0] || null;
  if (jergaDetectada.length > 0 || paisRestringido) {
    const hallazgos = [...jergaDetectada, ...(paisRestringido ? [`país/entidad: ${paisRestringido}`] : [])];
    avisosNarrativos.push({
      regla: 'jerga_fria_inicio',
      mensaje: `Beats 1–${beatsInicioSinJerga} contienen jerga fría o filtro local (${hallazgos.join(', ')}). Abre con escena cotidiana universal.`,
    });
  }

  // 2b) Primera frase ágil (<= 16 palabras)
  const frasesBeat1 = extraerFrases(beats[0]?.texto || '');
  const primeraFrase = frasesBeat1[0] || '';
  const palPrimeraFrase = contarPalabras(primeraFrase);
  if (palPrimeraFrase > 16) {
    avisosNarrativos.push({
      regla: 'primera_frase_agil',
      mensaje: `La primera frase del ${beats[0].id} tiene ${palPrimeraFrase} palabras (recomendado <= 16 para enganchar rápido).`,
    });
  }

  // 2c) Re-enganches en el arco (proporcional si es corto_dinamico)
  const patronReenganche =
    /\b(existe una forma|en realidad|el problema es|el detalle es|el error es|lo curioso es|sin embargo|en cambio|al contrario|solo importa|hay una excepcion|hay dos tipos|haz la prueba|prueba esto|pero (?:el problema|peor|no es|si|cuando|eso|el banco|la ley|tu cuerpo))\b/;
  const beatsIntermedios = beats.length > 2 ? beats.slice(1, -1) : beats;
  const beatsConReenganche = beatsIntermedios
    .filter((b) => patronReenganche.test(normalizarSinTildes(b.texto || '')))
    .map((b) => b.id);
  const minReenganches =
    nombrePerfil === 'corto_dinamico'
      ? Math.max(1, Math.min(minReenganchesBase, Math.round((beats.length / 15) * minReenganchesBase)))
      : minReenganchesBase;
  if (beatsConReenganche.length < minReenganches) {
    avisosNarrativos.push({
      regla: 'reenganches_arco',
      mensaje: `Solo ${beatsConReenganche.length} re-enganche(s) en el arco (objetivo >= ${minReenganches} para perfil "${nombrePerfil}"). Añade giros declarativos con contenido, sin preguntas ni frases comodín.`,
    });
  }

  // 2d) CTAs obvios de comentarios (engagement bait que baja retención)
  const patronCtaObvio =
    /\b(cuentame en (los )?comentarios|dime en (los )?comentarios|dejame en (los )?comentarios|comenta abajo|escribe abajo|que opinas tu|deja tu comentario|cuentame abajo|dime abajo)\b/;
  for (const b of beats) {
    const norm = normalizarSinTildes(b.texto || '');
    const mCta = norm.match(patronCtaObvio);
    if (mCta) {
      avisosNarrativos.push({
        regla: 'cta_obvio_comentarios',
        mensaje: `${b.id} usa un CTA obvio ("${mCta[0]}") que rompe la historia. Cámbialo por un disparador psicológico sutil (prueba de 5 s, umbral concreto o fricción de hábito).`,
      });
    }
  }

  // 2e) Disparador de comentarios en tramo medio (25%–88% cuando hay >= 8 beats; sin exigir decir "comentarios")
  if (beats.length >= 8) {
    const patronBrechaPais =
      /\b(cambia por pais|en tu pais|resto de latinoamerica|segun tu pais|en mexico.*estados unidos|estados unidos.*mexico|en cada pais)\b/;
    const patronDisparadorSutil =
      /\b(haz la prueba|prueba esto|mide esto|mas de (?:\d+|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|quince|veinte) anos|lleva anos|hay dos tipos|en cada casa|en tu casa|tus papas|tus padres|la mayoria jura|casi seguro|todo el mundo jura|nadie revisa|que harias|sacarias|firmarias|eres equipo|tu prefieres|es fraude|es delito|te ha pasado|te congelaron)\b/;
    const tieneDisparadorMedio = beats.some((b, idx) => {
      const frac = (idx + 1) / beats.length;
      if (frac < desdeFrac || frac > hastaFrac) return false;
      if (b.tieneMarcaDisparador) return true;
      const norm = normalizarSinTildes(b.texto || '');
      return patronBrechaPais.test(norm) || patronDisparadorSutil.test(norm);
    });
    if (!tieneDisparadorMedio) {
      avisosNarrativos.push({
        regla: 'disparador_comentarios_medio',
        mensaje: `Sin disparador psicológico de comentarios (prueba rápida, umbral concreto, fricción de hábito o brecha de país) en el tramo ${Math.round(desdeFrac * 100)}%–${Math.round(hastaFrac * 100)}%.`,
      });
    }
  }

  // 2f) Cierre limpio (sin disclaimer legal hablado en el último beat)
  const ultimoBeat = beats[beats.length - 1];
  const ultimoNorm = normalizarSinTildes(ultimoBeat?.texto || '');
  if (
    cfgRet.evitarDisclaimerHabladoFinal !== false &&
    /\b(no constituye asesoria|no es asesoria|contenido educativo|contenido informativo|esto es informativo|informacion general)\b/.test(
      ultimoNorm
    )
  ) {
    avisosNarrativos.push({
      regla: 'cierre_disclaimer_hablado',
      mensaje: `El beat final (${ultimoBeat.id}) incluye disclaimer legal hablado; muévelo a la descripción del video.`,
    });
  }

  // 2h) Claridad para Todo Público en beat_01 (0–4 s): evitar términos técnicos sin pista situacional.
  const terminosTecnicosBeat01 = [
    'beneficiario', 'fideicomiso', 'poliza', 'aval', 'sucesion', 'intestado',
    'embargo', 'usufructo', 'gravamen', 'clausula', 'moratorio', 'cat',
    'buro', 'endoso', 'testamentario',
  ];
  const pistasSituacionales = [
    'si faltas', 'si falleces', 'cuando mueres', 'si mueres', 'llegas a faltar',
    'si te pasa algo', 'en tu cuenta', 'a nombre de', 'es decir', 'o sea',
    'en palabras simples', 'significa que',
  ];
  const beat01Norm = normalizarSinTildes(beats[0]?.texto || '');
  const halladosTecnicos = terminosTecnicosBeat01.filter((t) =>
    new RegExp(`\\b${t}\\b`).test(beat01Norm)
  );
  const tienePistaSituacional = pistasSituacionales.some((p) => beat01Norm.includes(p));
  if (halladosTecnicos.length > 0 && !tienePistaSituacional) {
    avisosNarrativos.push({
      regla: 'termino_tecnico_sin_traducir_beat01',
      mensaje: `${beats[0].id} usa término(s) técnico(s) (${halladosTecnicos.join(', ')}) sin pista cotidiana explícita (ej. "si faltas", "en tu cuenta", "es decir"). Tradúcelo en los primeros 4 s para todo público.`,
    });
  }

  // 2i) Beats ágiles (<= 26 palabras): evita planos largos y reduce riesgo de corte en Qwen3-TTS.
  for (const b of beats) {
    const nPal = contarPalabras(b.texto);
    if (nPal > 26) {
      avisosNarrativos.push({
        regla: 'beat_largo_riesgo_tts_y_ritmo',
        mensaje: `${b.id} tiene ${nPal} palabras (recomendado <= 26, ideal 14–24). Pártelo en 2 beats ágiles para evitar planos largos y cortes en Qwen3-TTS.`,
      });
    }
  }

  // 2g) Puntuación oral para Qwen3-TTS (comas tras incisos cortos iniciales o exceso de comas)
  const inicioExcluidoComa = /^(pero|entonces|si|cuando|aunque|mientras|donde|mira|escucha|oye)\b/;
  const despuesExcluidoComa = /^(pero|aunque|sino|y|ni|o)\b/;
  for (const b of beats) {
    const palBeat = contarPalabras(b.texto);
    const totalComas = (String(b.texto || '').match(/,/g) || []).length;
    if (totalComas >= 3 && palBeat < 22) {
      avisosNarrativos.push({
        regla: 'coma_pausa_tts',
        mensaje: `${b.id} tiene ${totalComas} comas en solo ${palBeat} palabras; Qwen3-TTS meterá pausas artificiales.`,
      });
      continue;
    }
    for (const frase of extraerFrases(b.texto)) {
      const idxComa = frase.indexOf(',');
      if (idxComa <= 0) continue;
      const antes = frase.slice(0, idxComa).trim();
      const despues = frase.slice(idxComa + 1).trim();
      const palAntes = contarPalabras(antes);
      if (palAntes >= 2 && palAntes <= 5) {
        const antesNorm = normalizarSinTildes(antes);
        const despuesNorm = normalizarSinTildes(despues);
        if (!inicioExcluidoComa.test(antesNorm) && !despuesExcluidoComa.test(despuesNorm)) {
          avisosNarrativos.push({
            regla: 'coma_pausa_tts',
            mensaje: `${b.id} tiene coma tras inciso corto inicial ("${antes}, ..."); Qwen3-TTS hará una pausa artificial ahí. Quítala si no quieres pausa audible.`,
          });
          break;
        }
      }
    }
  }

  avisosNarrativos.push(...avisosPausas(beats).map((mensaje) => ({ regla: 'pausas_con_intencion', mensaje })));

  // 2k) Puntuación hablada solo con puntos (regla editorial 2026-12-20): en el texto que se lee solo se permiten puntos.
  //     Además, como las comas están prohibidas, cada idea o explicación debe separarse en frases cortas con punto (<= 16 palabras).
  const signosProhibidos = /[,;:¿?¡!()[\]{}"'…—–\-]/g;
  for (const b of beats) {
    const textoBeat = String(b.texto || '');
    const encontrados = [...new Set(textoBeat.match(signosProhibidos) || [])];
    if (encontrados.length > 0) {
      avisosNarrativos.push({
        regla: 'puntuacion_solo_puntos',
        mensaje: `${b.id} tiene signos prohibidos en el texto hablado (${encontrados.join(' ')}). Solo se permiten puntos: separa cada idea en una frase corta cerrada con punto.`,
      });
    }
    const frasesBeat = textoBeat
      .split('.')
      .map((f) => f.trim())
      .filter(Boolean);
    const patronIncisoPegado = /\b(algo que|un paso que|ese que|esa que|lo que casi nadie|la parte que)\b/i;
    const patronSubordinadaLarga = /^(cuando|si|aunque|mientras)\b/i;
    for (const frase of frasesBeat) {
      const palabrasFrase = frase.split(/\s+/).filter(Boolean);
      const nPalFrase = palabrasFrase.length;
      const tieneIncisoPegado = nPalFrase >= 9 && patronIncisoPegado.test(frase);
      const tieneSubordinadaPegada = nPalFrase >= 12 && patronSubordinadaLarga.test(frase);
      if (nPalFrase > 14 || tieneIncisoPegado || tieneSubordinadaPegada) {
        avisosNarrativos.push({
          regla: 'frase_sin_separar_por_puntos',
          mensaje: `${b.id} junta ideas sin punto intermedio (${nPalFrase} palabras: «${frase.slice(0, 72)}${frase.length > 72 ? '…' : ''}»). Como las comas están prohibidas, separa cada idea, condición o explicación con puntos (frases cortas <= 14 palabras) para que la voz respire natural.`,
        });
      }
    }
  }

  // 2l) Linter de voz-canal: aperturas comodín, tono impersonal de manual y cierre ritual.
  const patronAperturaComodin =
    /^(ahora viene lo que|lo que nadie te dice|pero ojo\b|preparate para esto|en este video|aprende como|hoy te voy a explicar|hoy vamos a ver|atencion a esto)/;
  const patronTonoImpersonal =
    /\b(se recomienda|evitense|es recomendable|las familias deben|los usuarios deben|se sugiere que|conviene que las personas|es importante senalar)\b/;
  const patronCierreRitual = /\b(felicidades|ya puedes)\b/;

  for (const b of beats) {
    const norm = normalizarSinTildes(b.texto || '').trim();
    const mApertura = norm.match(patronAperturaComodin);
    if (mApertura) {
      avisosNarrativos.push({
        regla: 'voz_apertura_comodin',
        mensaje: `${b.id} abre con frase comodín ("${mApertura[0]}") que quema los primeros segundos sin dar información. Arranca directo con el hecho, consecuencia o acción.`,
      });
    }
    const mImpersonal = norm.match(patronTonoImpersonal);
    if (mImpersonal) {
      avisosNarrativos.push({
        regla: 'voz_tono_impersonal',
        mensaje: `${b.id} usa tono impersonal de manual ("${mImpersonal[0]}"). Cámbialo a segunda persona directa (voz-canal).`,
      });
    }
  }
  if (ultimoBeat && patronCierreRitual.test(ultimoNorm)) {
    avisosNarrativos.push({
      regla: 'voz_cierre_ritual',
      mensaje: `El beat final (${ultimoBeat.id}) usa cierre ritual ("felicidades"/"ya puedes"). Cierra con una razón concreta para compartirlo con familia o pareja.`,
    });
  }

  // 2m) Promedio de palabras por frase: la puerta QA `palabras_por_frase` exige un promedio
  //     dentro de limites.palabrasPorFrase. Cada frase puede ir ≤14 (2k) y aun así el promedio
  //     caer bajo el mínimo si todo son frases de 6-8 palabras: avisar aquí cuesta 0 tokens,
  //     descubrirlo tras TTS cuesta una ronda. Objetivo práctico: promedio 11-14.
  const ppfLim = lim?.palabrasPorFrase || {};
  const ppfMin = Number.isFinite(Number(ppfLim.min)) ? Number(ppfLim.min) : 10.7;
  const ppfMax = Number.isFinite(Number(ppfLim.max)) ? Number(ppfLim.max) : 15.9;
  const todasLasFrases = beats.flatMap((b) => extraerFrases(b.texto || '')).filter((f) => contarPalabras(f) > 0);
  const promedioPorFrase = todasLasFrases.length ? palabrasTotales / todasLasFrases.length : 0;
  if (promedioPorFrase > 0 && (promedioPorFrase < ppfMin || promedioPorFrase > ppfMax)) {
    avisosNarrativos.push({
      regla: 'promedio_palabras_por_frase',
      mensaje: `Promedio de ${promedioPorFrase.toFixed(1)} palabras/frase (puerta QA: ${ppfMin}–${ppfMax}). ${promedioPorFrase < ppfMin ? 'Frases demasiado cortas en promedio: completa sujeto+verbo+consecuencia en algunas frases sin pasar de 14 palabras.' : 'Frases largas en promedio: parte las frases más largas con punto.'}`,
    });
  }

  // 2n) Frases muy cortas: la voz clonada las dice planas, sin subir ni rematar (decisión del dueño, 2026-12-27).
  const minPorFrase = Number(lim?.palabrasPorFrase?.minPorFrase) || 7;
  for (const b of beats) {
    for (const frase of extraerFrases(b.texto || '')) {
      const n = contarPalabras(frase);
      if (n > 0 && n < minPorFrase) {
        avisosNarrativos.push({
          regla: 'frase_corta_plana',
          mensaje: `${b.id} tiene una frase de ${n} palabras («${frase.trim()}»). La voz las dice planas: complétala o únela a la de al lado (mínimo ${minPorFrase} palabras).`,
        });
      }
    }
  }

  // 2h) Lectura cómoda (beats > 40 palabras o frases > 26 palabras)
  for (const b of beats) {
    const palBeat = contarPalabras(b.texto);
    if (palBeat > 40) {
      avisosNarrativos.push({
        regla: 'beat_muy_largo',
        mensaje: `${b.id} tiene ${palBeat} palabras (recomendado <= 40 para mantener ritmo ágil).`,
      });
    }
    for (const frase of extraerFrases(b.texto)) {
      const palFrase = contarPalabras(frase);
      if (palFrase > 26) {
        avisosNarrativos.push({
          regla: 'frase_muy_larga',
          mensaje: `${b.id} tiene una frase de ${palFrase} palabras (recomendado <= 26 para lectura cómoda).`,
        });
      }
    }
  }

  return {
    ok: errores.length === 0,
    perfil: nombrePerfil,
    errores,
    avisos_narrativos: avisosNarrativos,
    metricas: {
      beats: beats.length,
      palabrasTotales,
      pausasTotalSeg: Number(pausasTotalSeg.toFixed(2)),
      wpmBase: Number(wpmEstimacion.toFixed(1)),
      duracionEstimadaSeg,
      reenganchesDetectados: beatsConReenganche,
      promedioPalabrasPorFrase: Number(promedioPorFrase.toFixed(2)),
    },
  };
}

/** La que nombra el borrador o, si no nombra ninguna, la música adaptable de los videos nuevos. */
function pistaMusicaDe(borrador) {
  return String(borrador?.meta?.musica_pista || '').trim() || PISTA_DEFECTO;
}

function resolverArchivoMusicaOficial(pista, limites) {
  const archivos = Array.isArray(limites?.musica?.archivosPermitidos) ? limites.musica.archivosPermitidos : [];
  const sufijo = `/${pista}.wav`.toLowerCase();
  const encontrada = archivos.find((a) => String(a).replace(/\\/g, '/').toLowerCase().endsWith(sufijo));
  return encontrada || `libreria/audio/musica/${pista}.wav`;
}

/**
 * Compila un borrador parseado al objeto `guion.json` 100 % compatible con el pipeline.
 */
export function compilarBorradorAGuion(borrador, limites = null) {
  const lim = limites || cargarLimitesDuros();
  const meta = borrador?.meta || {};
  const beats = Array.isArray(borrador?.beats) ? borrador.beats : [];

  const { nombrePerfil } = resolverPerfilExplicito(meta.perfil, lim);
  const limitesEfectivos = resolverPerfilProyecto({ guion: { perfil: nombrePerfil }, limites: lim }).limitesEfectivos;
  const pausasLim = limitesEfectivos?.pausas || null;
  const vozPerfilClave = String(meta.voz_perfil || VOZ_PERFIL_DEFECTO).trim();
  const perfilVozBase = PERFILES_VOZ_RECOMENDADOS[vozPerfilClave] || PERFILES_VOZ_RECOMENDADOS[VOZ_PERFIL_DEFECTO];
  const refVoz = String(meta.voz_referencia || vozDeProyecto()).trim();

  const refsEmocion =
    meta.referencias_emocion &&
    typeof meta.referencias_emocion === 'object' &&
    !Array.isArray(meta.referencias_emocion) &&
    Object.keys(meta.referencias_emocion).length > 0
      ? { ...meta.referencias_emocion }
      : null;

  const voz = { ...perfilVozBase };
  if (voz.motor === 'qwen3tts') {
    voz.modelo = 'Qwen/Qwen3-TTS-12Hz-0.6B-Base';
    voz.referenciaWav = `libreria/audio/voces/${refVoz}.wav`;
    voz.referenciaJson = `libreria/audio/voces/${refVoz}.json`;
    voz.textoReferencia = null;
    voz.idioma = 'es';
    voz.perfil = refVoz;
    voz.nivelarRitmoPorBeat = false;
  } else {
    voz.idioma = 'es';
    voz.perfil = vozPerfilClave;
  }
  if (refsEmocion) {
    voz.referenciasEmocion = refsEmocion;
  }

  const pistaMusica = pistaMusicaDe(borrador);
  const volMin = Number(lim?.musica?.volumenDbMin ?? -18);
  const volMax = Number(lim?.musica?.volumenDbMax ?? -6);
  const volRaw = Number(meta.musica_volumen_db);
  const volumenDb = Number.isFinite(volRaw)
    ? Math.max(volMin, Math.min(volMax, volRaw))
    : pistaMusica === PISTA_MISTERIO || pistaMusica === PISTA_DEFECTO ? MUSICA_VOLUMEN_DB_DEFECTO : Number(lim?.musica?.volumenDbObjetivo ?? MUSICA_VOLUMEN_DB_DEFECTO);

  const musica = {
    pista: pistaMusica,
    archivo: resolverArchivoMusicaOficial(pistaMusica, lim),
    loop: true,
    volumenDb,
    ducking: {
      threshold: 0.035,
      ratio: 4.5,
      attack: 15,
      release: 220,
    },
    fadeInSeg: 0.25,
    fadeOutSeg: 0.45,
    ...(pistaMusica === PISTA_MISTERIO || pistaMusica === PISTA_DEFECTO ? DUCKING_MISTERIO : {}),
    ...(pistaMusica === PISTA_DEFECTO ? { autorizadaPorDueno: true } : {}),
  };

  const beatsCompilados = beats.map((b, idx) => {
    const { pausaPreSeg, pausaPostSeg } = calcularPausasBeat(b, idx, pausasLim, beats.length);
    const sfx = (b.sfxManuales || []).map((nombre, sIdx) => ({
      nombre,
      volumenDb: -7,
      clase: 'manual',
      ...(sIdx === 0 ? { enSeg: 0.04 } : { enProgreso: Number(Math.min(0.85, 0.25 + sIdx * 0.25).toFixed(2)) }),
    }));

    const item = {
      id: b.id,
      titularSugerido: b.titularSugerido || generarTitularSugerido(b.texto, idx),
      texto: b.texto,
      ...(b.pausas ? { pausas: b.pausas } : {}),
      ...(b.emocion ? { emocion: b.emocion } : {}),
      pausaPreSeg,
      pausaPostSeg,
      sfx,
    };
    return item;
  });

  return {
    perfil: nombrePerfil,
    ...(meta.estilo ? { estilo: String(meta.estilo).trim() } : {}),
    voz,
    musica,
    beats: beatsCompilados,
  };
}

/**
 * Orquesta lectura, auditoría narrativa y compilación de `borrador_guion.md` → `guion.json`.
 */
export function compilarGuionProyecto({
  proyecto = null,
  entrada = null,
  soloAuditar = false,
  sobrescribir = false,
} = {}) {
  if (!proyecto && !entrada) {
    throw new Error('Debes indicar --proyecto=<id> o --entrada=<ruta>.');
  }

  const rutaEntrada = entrada
    ? path.isAbsolute(entrada)
      ? entrada
      : path.resolve(RAIZ, entrada)
    : path.join(RAIZ, 'proyectos', proyecto, 'borrador_guion.md');

  if (!fs.existsSync(rutaEntrada)) {
    throw new Error(`No se encontró el borrador de entrada: ${path.relative(RAIZ, rutaEntrada).split(path.sep).join('/')}`);
  }

  const limites = cargarLimitesDuros();
  const contenido = fs.readFileSync(rutaEntrada, 'utf8');
  const borrador = parsearBorradorMarkdown(contenido);
  const auditoria = auditarNarrativaBorrador(borrador, limites);

  let rutaSalida = null;
  let escrito = false;
  let guion = null;
  let foto = '';

  if (!soloAuditar) {
    if (!auditoria.ok) {
      return {
        ok: false,
        escrito: false,
        rutaEntrada: path.relative(RAIZ, rutaEntrada).split(path.sep).join('/'),
        rutaSalida: null,
        auditoria,
        guion: null,
      };
    }

    rutaSalida = proyecto
      ? path.join(RAIZ, 'proyectos', proyecto, 'guion.json')
      : path.join(path.dirname(rutaEntrada), 'guion.json');

    if (fs.existsSync(rutaSalida) && !sobrescribir) {
      throw new Error(
        `Ya existe ${path.relative(RAIZ, rutaSalida).split(path.sep).join('/')}. Usa --sobrescribir para reemplazarlo.`
      );
    }

    // Un video ya empezado conserva su música y su voz si el borrador no pide otras.
    const guionPrevio = fs.existsSync(rutaSalida) ? leerJsonOpcional(rutaSalida) : null;
    const pistaPrevia = guionPrevio?.musica?.pista;
    if (guionPrevio && !borrador.meta?.voz_referencia) borrador.meta = { ...borrador.meta, voz_referencia: vozDeProyecto(guionPrevio) };
    if (pistaPrevia && !borrador.meta?.musica_pista) borrador.meta = { ...borrador.meta, musica_pista: pistaPrevia };
    guion = compilarBorradorAGuion(borrador, limites);
    if (guionPrevio?.musica?.autorizadaPorDueno === true && guion.musica.pista === pistaPrevia) guion.musica.autorizadaPorDueno = true;
    fs.mkdirSync(path.dirname(rutaSalida), { recursive: true });
    fs.writeFileSync(rutaSalida, `${JSON.stringify(guion, null, 2)}\n`, 'utf8');
    escrito = true;
    foto = proyecto ? ponerFotografia(path.dirname(rutaSalida)) : '';
  }

  return {
    ok: auditoria.ok,
    escrito,
    rutaEntrada: path.relative(RAIZ, rutaEntrada).split(path.sep).join('/'),
    rutaSalida: rutaSalida ? path.relative(RAIZ, rutaSalida).split(path.sep).join('/') : null,
    auditoria,
    guion,
    foto,
  };
}

function ejecutarCLI() {
  const args = parsearArgs(process.argv.slice(2));
  if (!args.proyecto && !args.entrada) {
    console.error(
      'Uso: node scripts/compilar_guion.mjs --proyecto=<id> [--entrada=<ruta>] [--solo-auditar] [--sobrescribir] [--json]'
    );
    process.exitCode = 1;
    return;
  }

  try {
    const res = compilarGuionProyecto(args);
    if (args.json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      const m = res.auditoria.metricas;
      console.log(
        `[compilar_guion] perfil=${res.auditoria.perfil} · ${m.beats} beats · ${m.palabrasTotales} palabras · ` +
          `~${m.duracionEstimadaSeg} s (${m.wpmBase} WPM + ${m.pausasTotalSeg} s pausas)`
      );
      for (const err of res.auditoria.errores) {
        console.error(`  ✗ ${err}`);
      }
      for (const av of res.auditoria.avisos_narrativos) {
        console.log(`  ⚠ [${av.regla}] ${av.mensaje}`);
      }
      if (res.escrito) {
        console.log(`[compilar_guion] OK → ${res.rutaSalida}`);
        if (res.foto) console.log(res.foto);
      } else if (args.soloAuditar) {
        console.log(`[compilar_guion] Auditoría finalizada (${res.auditoria.errores.length} error(es), ${res.auditoria.avisos_narrativos.length} aviso(s)).`);
      }
    }
    if (!res.ok) process.exitCode = 1;
  } catch (error) {
    if (args.json) {
      console.log(JSON.stringify({ ok: false, error: error.message }, null, 2));
    } else {
      console.error(`[compilar_guion] Error: ${error.message}`);
    }
    process.exitCode = 1;
  }
}

if (esInvocacionDirecta()) {
  ejecutarCLI();
}
