// Resolución de paletas (con soporte para `ctx.tema`) y fondos ambientales de 4 capas (@libreria/papel2d/fondos2d.js).
// 100 % determinista: solo depende de `t`, `p` y `semilla` vía `hash01`.
import { C, PALETAS_ESTUDIO, esColorOscuro } from './papel2d.js';
import { PALETAS_EMOCION, EMOCION_POR_TRAMO } from './acabado2d.js';
import { hash01, respirarSutil } from './fx2d.js';
import { asegurarSVG, crearGrupoPapel, posicionarGrupo, svgEl } from './svgPapel.js';

const PALETA_RESPALDO_CLARA = Object.freeze({
  fondo: '#FBF6EE',
  fondoSecundario: '#F3EDE2',
  papel: '#FFFFFF',
  tinta: '#14121F',
  tintaSuave: '#475569',
  acento: '#E85D04',
  acentoSecundario: '#5B2EFF',
  alerta: '#FF3B30',
  exito: '#19D46B',
  borde: '#14121F',
  halftone: 'rgba(20,18,31,0.11)',
  esOscuro: false,
});

function luminanciaHex(hex) {
  const s = String(hex || '').replace('#', '').trim();
  if (!/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(s)) return 0.5;
  const full = s.length === 3 ? s.split('').map((c) => c + c).join('') : s;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function normalizarPaletaDesdeObjeto(obj, base = PALETA_RESPALDO_CLARA) {
  const fondo = obj.fondo || (Array.isArray(obj.fondos) && obj.fondos[0]) || base.fondo;
  const esOscuro = typeof obj.esOscuro === 'boolean' ? obj.esOscuro : esColorOscuro(fondo);
  const tintaDef = esOscuro ? '#F8FAFC' : '#14121F';
  const papelDef = esOscuro ? '#162033' : '#FFFFFF';
  const bordeDef = esOscuro ? '#94A3B8' : '#14121F';
  const acento = obj.acento || obj.primario || C.naranja;

  // En fondos claros, evitar acentos de texto demasiado luminosos (amarillo/naranja claro)
  let acentoTexto = obj.acentoTexto || acento;
  if (!esOscuro && !obj.acentoTexto && luminanciaHex(acento) > 0.48) {
    acentoTexto = '#C2410C';
  }

  return {
    fondo,
    fondoSecundario: obj.fondoSecundario || (Array.isArray(obj.fondos) && obj.fondos[1]) || fondo,
    papel: obj.papel || obj.superficie || papelDef,
    tinta: obj.tinta || tintaDef,
    tintaSuave: obj.tintaSuave || (esOscuro ? '#CBD5E1' : '#475569'),
    acento,
    acentoTexto,
    acentoSecundario: obj.acentoSecundario || obj.secundario || C.violeta,
    alerta: obj.alerta || obj.peligro || C.rojo,
    exito: obj.exito || C.verde,
    borde: obj.borde || bordeDef,
    halftone: obj.halftone || (esOscuro ? 'rgba(248,250,252,0.10)' : 'rgba(20,18,31,0.11)'),
    esOscuro,
  };
}

/**
 * Resuelve la paleta efectiva de una escena declarativa:
 * 1. Si `paletaDeclarada` es objeto explícito o clave de `PALETAS_ESTUDIO`, la aplica.
 * 2. Si se omite o es `'tema'`, deriva los tokens desde `temaCtx` (inyectado por `motor/timeline.js`).
 * 3. Fallback determinista a `PALETAS_ESTUDIO.editorial_crema`.
 */
export function resolverPaletaEscena(paletaDeclarada = null, temaCtx = null) {
  const desdeTema =
    temaCtx && temaCtx.paleta && typeof temaCtx.paleta === 'object'
      ? normalizarPaletaDesdeObjeto(temaCtx.paleta)
      : normalizarPaletaDesdeObjeto(PALETAS_ESTUDIO.editorial_crema);

  if (!paletaDeclarada || paletaDeclarada === 'tema') {
    return desdeTema;
  }

  if (typeof paletaDeclarada === 'string') {
    const clave = paletaDeclarada.trim();
    const preset =
      PALETAS_ESTUDIO[clave] ||
      PALETAS_EMOCION[clave] ||
      (EMOCION_POR_TRAMO[clave] ? PALETAS_EMOCION[EMOCION_POR_TRAMO[clave]] : null);
    if (preset) return normalizarPaletaDesdeObjeto(preset, desdeTema);
    // Si es un color hex directo, úsalo como fondo sobre la paleta base
    if (/^#[0-9a-f]{3,6}$/i.test(clave)) {
      return normalizarPaletaDesdeObjeto({ fondo: clave }, desdeTema);
    }
    return desdeTema;
  }

  if (typeof paletaDeclarada === 'object') {
    return normalizarPaletaDesdeObjeto(paletaDeclarada, desdeTema);
  }

  return desdeTema;
}

/**
 * Construye un fondo ambiental determinista de 4 capas (`fondo`, `medio`, `frente`)
 * para evitar escenas planas sin escribir `poblarFondo*` por proyecto.
 *
 * Presets: `'estudio_limpio' | 'rejilla_tecnica' | 'papel_editorial' | 'alerta_nocturna'`.
 */
export function crearFondoAmbiental(capas, preset = 'estudio_limpio', paleta = null, { semilla = 1 } = {}) {
  const pal = resolverPaletaEscena(paleta);
  const sem = Number.isFinite(Number(semilla)) ? Number(semilla) : 1;
  const svgFondo = asegurarSVG(capas?.fondo, 'vc-amb-fondo');
  const svgMedio = asegurarSVG(capas?.medio, 'vc-amb-medio');
  const svgFrente = asegurarSVG(capas?.frente, 'vc-amb-frente');

  const esNocturno = preset === 'alerta_nocturna' || pal.esOscuro;
  const colorLinea = esNocturno ? 'rgba(248,250,252,0.08)' : 'rgba(20,18,31,0.07)';
  const colorAcentoSuave = preset === 'alerta_nocturna' ? pal.alerta : pal.acento;

  // Capa fondo: gradiente sutil + formas geométricas suaves
  const gBase = crearGrupoPapel(svgFondo, 'vc-amb-base', { x: 0, y: 0 });
  if (preset === 'alerta_nocturna') {
    svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: pal.esOscuro ? pal.fondo : '#0F172A' }, gBase);
    svgEl('circle', { cx: 360, cy: 520, r: 420, fill: pal.alerta, opacity: 0.12 }, gBase);
    svgEl('circle', { cx: 120, cy: 220, r: 220, fill: pal.acentoSecundario, opacity: 0.10 }, gBase);
  } else if (preset === 'papel_editorial') {
    svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: pal.fondo }, gBase);
    svgEl('rect', { x: -80, y: 210, width: 880, height: 180, fill: pal.fondoSecundario, opacity: 0.72, transform: 'rotate(-6 360 300)' }, gBase);
    svgEl('rect', { x: -80, y: 820, width: 880, height: 220, fill: pal.acento, opacity: 0.08, transform: 'rotate(-4 360 930)' }, gBase);
  } else {
    svgEl('rect', { x: 0, y: 0, width: 720, height: 1280, fill: pal.fondo }, gBase);
    svgEl('circle', { cx: 560, cy: 240, r: 290, fill: pal.acento, opacity: esNocturno ? 0.11 : 0.10 }, gBase);
    svgEl('circle', { cx: 130, cy: 860, r: 250, fill: pal.acentoSecundario, opacity: esNocturno ? 0.10 : 0.08 }, gBase);
  }

  // Capa medio: rejilla técnica o líneas editoriales + formas flotantes con parallax
  const gTrama = crearGrupoPapel(svgMedio, 'vc-amb-trama', { x: 0, y: 0 });
  if (preset === 'rejilla_tecnica' || preset === 'alerta_nocturna') {
    const paso = preset === 'rejilla_tecnica' ? 48 : 64;
    for (let x = 0; x <= 720; x += paso) {
      svgEl('line', { x1: x, y1: 0, x2: x, y2: 1280, stroke: colorLinea, 'stroke-width': 1.5 }, gTrama);
    }
    for (let y = 0; y <= 1280; y += paso) {
      svgEl('line', { x1: 0, y1: y, x2: 720, y2: y, stroke: colorLinea, 'stroke-width': 1.5 }, gTrama);
    }
  } else if (preset === 'papel_editorial') {
    for (let y = 160; y <= 1120; y += 72) {
      svgEl('line', { x1: 36, y1: y, x2: 684, y2: y, stroke: colorLinea, 'stroke-width': 1.5, 'stroke-dasharray': '10 12' }, gTrama);
    }
  }

  // Partículas deterministas en capa medio (8) y frente (5)
  const motasMedio = [];
  for (let i = 0; i < 8; i += 1) {
    const x0 = 60 + hash01(sem * 31 + i * 17) * 600;
    const y0 = 260 + hash01(sem * 53 + i * 23) * 640;
    const rad = 8 + hash01(sem * 71 + i * 13) * 18;
    const vel = 12 + hash01(sem * 89 + i * 19) * 20;
    const fase = hash01(sem * 97 + i * 29) * Math.PI * 2;
    const col = i % 2 === 0 ? colorAcentoSuave : pal.acentoSecundario;
    const gMota = crearGrupoPapel(svgMedio, null, { x: x0, y: y0, opacidad: 0.16 });
    if (i % 3 === 0) {
      svgEl('rect', { x: -rad, y: -rad, width: rad * 2, height: rad * 2, rx: 4, fill: col }, gMota);
    } else {
      svgEl('circle', { cx: 0, cy: 0, r: rad, fill: col }, gMota);
    }
    motasMedio.push({ g: gMota, x0, y0, vel, fase, op: esNocturno ? 0.18 : 0.14 });
  }

  const motasFrente = [];
  for (let i = 0; i < 5; i += 1) {
    const ladoIzq = i % 2 === 0;
    const x0 = ladoIzq ? 48 + hash01(sem * 41 + i * 11) * 70 : 590 + hash01(sem * 43 + i * 11) * 70;
    const y0 = 310 + hash01(sem * 61 + i * 29) * 520;
    const rad = 5 + hash01(sem * 79 + i * 7) * 8;
    const fase = hash01(sem * 101 + i * 37) * Math.PI * 2;
    const gF = crearGrupoPapel(svgFrente, null, { x: x0, y: y0, opacidad: 0.24 });
    svgEl('circle', { cx: 0, cy: 0, r: rad, fill: i % 2 === 0 ? colorAcentoSuave : pal.borde }, gF);
    motasFrente.push({ g: gF, x0, y0, fase, op: esNocturno ? 0.26 : 0.18 });
  }

  return {
    paleta: pal,
    actualizar(t = 0, p = 0) {
      const ts = Number.isFinite(t) ? t : 0;
      const pr = Number.isFinite(p) ? p : 0;
      const derivaTrama = Math.sin(ts * 0.45 + sem) * 8;
      posicionarGrupo(gTrama, { x: derivaTrama, y: -pr * 18, opacidad: 1 });

      for (let i = 0; i < motasMedio.length; i += 1) {
        const m = motasMedio[i];
        const dx = Math.sin(ts * 0.8 + m.fase) * 18;
        const dy = Math.cos(ts * 0.65 + m.fase) * m.vel;
        posicionarGrupo(m.g, {
          x: m.x0 + dx,
          y: m.y0 + dy,
          rot: (ts * 12 + i * 25) * (i % 2 ? 1 : -1),
          opacidad: m.op,
        });
      }

      for (let i = 0; i < motasFrente.length; i += 1) {
        const m = motasFrente[i];
        const dy = respirarSutil(ts + m.fase, 3.2, 14);
        const dx = Math.cos(ts * 0.9 + m.fase) * 8;
        posicionarGrupo(m.g, { x: m.x0 + dx, y: m.y0 + dy, opacidad: m.op });
      }
    },
  };
}
