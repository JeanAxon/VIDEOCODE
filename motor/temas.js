/**
 * Catálogo unificado de Temas visuales para VIDEOCODE (`motor/temas.js`).
 *
 * Centraliza paletas, entorno 3D, tipografía y post-procesado sugerido para
 * cualquier modo (`papel2d`, `estudio3d`, `editorial2d`, `hibrido`).
 * 100 % determinista y autocontenido: no importa `libreria/` ni `proyectos/`.
 */

const FUENTE_TITULO_BASE = "'Montserrat', 'Futura Md BT', 'Bahnschrift', 'Segoe UI', system-ui, sans-serif";
const FUENTE_CUERPO_BASE = "'Montserrat', 'Segoe UI', system-ui, sans-serif";
const FUENTE_MONO_BASE = "'JetBrains Mono', 'Consolas', 'Courier New', monospace";

/**
 * Convierte un color hexadecimal (`"#RRGGBB"`, `"#RGB"`, `"0xRRGGBB"` o número)
 * a entero numérico de 24 bits compatible con `THREE.Color`.
 *
 * @param {string|number} hexStr Color de entrada.
 * @param {number} [respaldo=0x141414] Valor numérico si el formato es inválido.
 * @returns {number}
 */
export function colorAHexNumero(hexStr, respaldo = 0x141414) {
  if (typeof hexStr === 'number' && Number.isFinite(hexStr)) {
    return (hexStr >>> 0) & 0xffffff;
  }
  const limpio = String(hexStr || '').trim();
  const hex0x = /^0x([0-9a-f]{6})$/i.exec(limpio);
  if (hex0x) {
    return parseInt(hex0x[1], 16);
  }
  const hexCortoOLargo = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(limpio);
  if (hexCortoOLargo) {
    let digitos = hexCortoOLargo[1];
    if (digitos.length === 3) {
      digitos = `${digitos[0]}${digitos[0]}${digitos[1]}${digitos[1]}${digitos[2]}${digitos[2]}`;
    }
    return parseInt(digitos, 16);
  }
  return respaldo;
}

/**
 * Convierte las claves de color de `entorno3d` a enteros hexadecimales para Three.js.
 *
 * @param {object} entorno3d Bloque `entorno3d` de un tema.
 * @returns {object}
 */
export function entorno3dANumeros(entorno3d = {}) {
  return {
    presetBase: entorno3d.presetBase || 'estudio_claro',
    cieloAlto: colorAHexNumero(entorno3d.cieloAlto, 0x91aac0),
    cieloHorizonte: colorAHexNumero(entorno3d.cieloHorizonte, 0xc1c1bc),
    niebla: colorAHexNumero(entorno3d.niebla, 0xc1c1bc),
    suelo: colorAHexNumero(entorno3d.suelo, 0x97bc67),
    acento1: colorAHexNumero(entorno3d.acento1, 0xff6b4a),
    acento2: colorAHexNumero(entorno3d.acento2, 0xffcf40),
    contorno: colorAHexNumero(entorno3d.contorno, 0x141414),
  };
}

/**
 * Identificador del tema por defecto.
 */
export const TEMA_DEFECTO = 'editorial_crema';

/**
 * Catálogo inmutable de temas curados con estructura homogénea.
 */
export const TEMAS = Object.freeze({
  editorial_crema: Object.freeze({
    id: 'editorial_crema',
    nombre: 'Editorial Crema',
    descripcion: 'Papel cálido neo-brutalista de alto contraste, alineado con la paleta ganadora de Papel 2D.',
    paleta: Object.freeze({
      fondo: '#FBF6EE',
      fondoSecundario: '#F3EDE2',
      superficie: '#FFFFFF',
      tinta: '#14121F',
      tintaSuave: '#475569',
      primario: '#5B2EFF',
      secundario: '#0F265C',
      acento: '#E85D04',
      peligro: '#FF3B30',
      exito: '#19D46B',
      borde: '#14121F',
      halftone: 'rgba(20,18,31,0.11)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'maqueta_diorama',
      cieloAlto: '#EBF3F9',
      cieloHorizonte: '#FBF6EE',
      niebla: '#F3EDE2',
      suelo: '#E5DCCB',
      acento1: '#5B2EFF',
      acento2: '#FFDD00',
      contorno: '#14121F',
    }),
    tipografia: Object.freeze({
      titulo: FUENTE_TITULO_BASE,
      cuerpo: FUENTE_CUERPO_BASE,
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 900,
      trazo: '4px',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'ninguno',
      intensidad: 0,
    }),
  }),

  editorial_oscuro: Object.freeze({
    id: 'editorial_oscuro',
    nombre: 'Editorial Oscuro',
    descripcion: 'Pizarra nocturna limpia con acentos eléctricos y alta legibilidad en pantallas móviles.',
    paleta: Object.freeze({
      fondo: '#0F172A',
      fondoSecundario: '#1E1B4B',
      superficie: '#1E293B',
      tinta: '#F8FAFC',
      tintaSuave: '#CBD5E1',
      primario: '#38BDF8',
      secundario: '#818CF8',
      acento: '#FACC15',
      peligro: '#FB7185',
      exito: '#34D399',
      borde: '#334155',
      halftone: 'rgba(248,250,252,0.10)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'estudio_oscuro',
      cieloAlto: '#0B132B',
      cieloHorizonte: '#1E293B',
      niebla: '#162038',
      suelo: '#1E2436',
      acento1: '#38BDF8',
      acento2: '#FACC15',
      contorno: '#090D16',
    }),
    tipografia: Object.freeze({
      titulo: FUENTE_TITULO_BASE,
      cuerpo: FUENTE_CUERPO_BASE,
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 900,
      trazo: '3px',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'ninguno',
      intensidad: 0,
    }),
  }),

  fintech_vivo: Object.freeze({
    id: 'fintech_vivo',
    nombre: 'Fintech Vivo',
    descripcion: 'Paleta vibrante de finanzas personales con lima, celeste y contraste de tinta dura.',
    paleta: Object.freeze({
      fondo: '#D9F99D',
      fondoSecundario: '#BAE6FD',
      superficie: '#FFFFFF',
      tinta: '#14121F',
      tintaSuave: '#334155',
      primario: '#0F766E',
      secundario: '#1D4ED8',
      acento: '#D97706',
      peligro: '#EF4444',
      exito: '#16A34A',
      borde: '#14121F',
      halftone: 'rgba(20,18,31,0.12)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'estudio_claro',
      cieloAlto: '#BAE6FD',
      cieloHorizonte: '#ECFCCB',
      niebla: '#E0F2FE',
      suelo: '#86EFAC',
      acento1: '#0F766E',
      acento2: '#FDE047',
      contorno: '#14121F',
    }),
    tipografia: Object.freeze({
      titulo: FUENTE_TITULO_BASE,
      cuerpo: FUENTE_CUERPO_BASE,
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 900,
      trazo: '4px',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'ninguno',
      intensidad: 0,
    }),
  }),

  comic_pop: Object.freeze({
    id: 'comic_pop',
    nombre: 'Cómic Pop',
    descripcion: 'Tinta negra gruesa, amarillos y primarios saturados con tramado Ben-Day clásico.',
    paleta: Object.freeze({
      fondo: '#FFF3B0',
      fondoSecundario: '#FFD23F',
      superficie: '#FFFDF7',
      tinta: '#111111',
      tintaSuave: '#3F3A2C',
      primario: '#E63946',
      secundario: '#0077B6',
      acento: '#FF5400',
      peligro: '#D90429',
      exito: '#2EC4B6',
      borde: '#111111',
      halftone: 'rgba(17,17,17,0.18)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'dibujado',
      cieloAlto: '#48CAE4',
      cieloHorizonte: '#FFF3B0',
      niebla: '#FFEFA8',
      suelo: '#FFD23F',
      acento1: '#E63946',
      acento2: '#0077B6',
      contorno: '#111111',
    }),
    tipografia: Object.freeze({
      titulo: "'Bangers', 'Impact', 'Montserrat', 'Arial Black', sans-serif",
      cuerpo: FUENTE_CUERPO_BASE,
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 900,
      trazo: '5px',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'comic',
      intensidad: 0.72,
    }),
  }),

  blueprint_tecnico: Object.freeze({
    id: 'blueprint_tecnico',
    nombre: 'Blueprint Técnico',
    descripcion: 'Plano de ingeniería en azul prusiano con líneas blancas, cotas cian y retícula milimétrica.',
    paleta: Object.freeze({
      fondo: '#0E2A4D',
      fondoSecundario: '#163A6B',
      superficie: '#13345E',
      tinta: '#F0F7FF',
      tintaSuave: '#93C5FD',
      primario: '#38BDF8',
      secundario: '#BAE6FD',
      acento: '#FDE047',
      peligro: '#FB7185',
      exito: '#4ADE80',
      borde: '#7DD3FC',
      halftone: 'rgba(186,230,253,0.14)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'blueprint_luminoso',
      cieloAlto: '#0A1F3A',
      cieloHorizonte: '#163A6B',
      niebla: '#12315C',
      suelo: '#0E2A4D',
      acento1: '#38BDF8',
      acento2: '#F0F7FF',
      contorno: '#E0F2FE',
    }),
    tipografia: Object.freeze({
      titulo: FUENTE_MONO_BASE,
      cuerpo: FUENTE_CUERPO_BASE,
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 800,
      trazo: '2px',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'blueprint',
      intensidad: 0.78,
    }),
  }),

  risografia_retro: Object.freeze({
    id: 'risografia_retro',
    nombre: 'Risografía Retro',
    descripcion: 'Impresión sobre papel poroso con tintas fluorescentes de doble registro y grano orgánico.',
    paleta: Object.freeze({
      fondo: '#F6EFE0',
      fondoSecundario: '#EADFC9',
      superficie: '#FBF7EE',
      tinta: '#1E255E',
      tintaSuave: '#4B527E',
      primario: '#FF4F79',
      secundario: '#009688',
      acento: '#D95D1E',
      peligro: '#E63946',
      exito: '#00A896',
      borde: '#1E255E',
      halftone: 'rgba(30,37,94,0.15)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'dibujado',
      cieloAlto: '#E5DEC9',
      cieloHorizonte: '#F6EFE0',
      niebla: '#EFE6D2',
      suelo: '#DED2B8',
      acento1: '#FF4F79',
      acento2: '#009688',
      contorno: '#1E255E',
    }),
    tipografia: Object.freeze({
      titulo: FUENTE_TITULO_BASE,
      cuerpo: FUENTE_CUERPO_BASE,
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 900,
      trazo: '3.5px',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'risografia',
      intensidad: 0.75,
    }),
  }),

  noir_documental: Object.freeze({
    id: 'noir_documental',
    nombre: 'Noir Documental',
    descripcion: 'Blanco y negro cinematográfico de alto contraste con acento carmesí editorial y grano 16mm.',
    paleta: Object.freeze({
      fondo: '#111215',
      fondoSecundario: '#1C1E24',
      superficie: '#1A1C21',
      tinta: '#EFECE6',
      tintaSuave: '#A1A1AA',
      primario: '#EFECE6',
      secundario: '#71717A',
      acento: '#D92626',
      peligro: '#EF4444',
      exito: '#A3E635',
      borde: '#3F3F46',
      halftone: 'rgba(239,236,230,0.12)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'estudio_oscuro',
      cieloAlto: '#090A0C',
      cieloHorizonte: '#1F2128',
      niebla: '#14161B',
      suelo: '#464B57',
      acento1: '#D92626',
      acento2: '#EFECE6',
      contorno: '#050506',
    }),
    tipografia: Object.freeze({
      titulo: "'Georgia', 'Times New Roman', serif",
      cuerpo: FUENTE_CUERPO_BASE,
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 800,
      trazo: '2px',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'noir',
      intensidad: 0.8,
    }),
  }),

  terminal_fosforo: Object.freeze({
    id: 'terminal_fosforo',
    nombre: 'Terminal Fósforo',
    descripcion: 'Monitor CRT retro en fósforo verde y ámbar sobre negro profundo con líneas de barrido.',
    paleta: Object.freeze({
      fondo: '#06110B',
      fondoSecundario: '#0A1E14',
      superficie: '#0C2418',
      tinta: '#39FF88',
      tintaSuave: '#1F9D55',
      primario: '#39FF88',
      secundario: '#00E5FF',
      acento: '#FFB000',
      peligro: '#FF3B5C',
      exito: '#39FF88',
      borde: '#1B6E40',
      halftone: 'rgba(57,255,136,0.14)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'estudio_oscuro',
      cieloAlto: '#040B07',
      cieloHorizonte: '#0B2418',
      niebla: '#071910',
      suelo: '#18472F',
      acento1: '#39FF88',
      acento2: '#FFB000',
      contorno: '#020704',
    }),
    tipografia: Object.freeze({
      titulo: FUENTE_MONO_BASE,
      cuerpo: FUENTE_MONO_BASE,
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 800,
      trazo: '2px',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'crt',
      intensidad: 0.78,
    }),
  }),

  fintech_vidrio: Object.freeze({
    id: 'fintech_vidrio',
    nombre: 'Fintech Vidrio Líquido',
    descripcion: 'Estética comercial moderna estilo banca/tech: azul profundo, reflejos metálicos, Liquid Glass y óptica cine.',
    paleta: Object.freeze({
      fondo: '#071022',
      fondoSecundario: '#0E1D3B',
      superficie: '#13264D',
      tinta: '#F8FAFC',
      tintaSuave: '#B8C9E8',
      primario: '#4FD1FF',
      secundario: '#2563EB',
      acento: '#FF613D',
      peligro: '#FF4D6D',
      exito: '#22D3A6',
      borde: 'rgba(255,255,255,0.28)',
      halftone: 'rgba(79,209,255,0.12)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'estudio_fintech',
      cieloAlto: '#050C1B',
      cieloHorizonte: '#102247',
      niebla: '#0A1630',
      suelo: '#0E1C38',
      acento1: '#4FD1FF',
      acento2: '#FF613D',
      contorno: '#040814',
    }),
    tipografia: Object.freeze({
      titulo: "'Inter', 'Montserrat', 'Segoe UI', system-ui, sans-serif",
      cuerpo: "'Inter', 'Segoe UI', system-ui, sans-serif",
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 800,
      trazo: '0px',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'optica_cine',
      intensidad: 0.68,
    }),
  }),

  ciencia_vibrante: Object.freeze({
    id: 'ciencia_vibrante',
    nombre: 'Ciencia Vibrante Editorial',
    descripcion: 'Estética anatómica y científica vibrante (azul cobalto, turquesa y dorado cálido) con Plus Jakarta Sans + Instrument Serif Itálica, subtítulos cristal S2 y óptica cine.',
    paleta: Object.freeze({
      fondo: '#0B1638',
      fondoSecundario: '#023E8A',
      superficie: '#0077B6',
      tinta: '#FFFFFF',
      tintaSuave: '#BAE6FD',
      primario: '#00F5D4',
      secundario: '#00BBF9',
      acento: '#FFD166',
      peligro: '#FF595E',
      exito: '#00F5D4',
      borde: 'rgba(114,239,221,0.28)',
      halftone: 'rgba(114,239,221,0.16)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'estudio_oscuro',
      cieloAlto: '#0B1638',
      cieloHorizonte: '#023E8A',
      niebla: '#081B4B',
      suelo: '#0E295E',
      acento1: '#00F5D4',
      acento2: '#FFD166',
      contorno: '#0B1F44',
    }),
    tipografia: Object.freeze({
      titulo: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
      acentoSerif: "'Instrument Serif', Georgia, serif",
      cuerpo: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 800,
      trazo: '0px',
      subtituloEstilo: 'cristal_editorial',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'optica_cine',
      intensidad: 0.65,
    }),
  }),

  expediente_prensa: Object.freeze({
    id: 'expediente_prensa',
    nombre: 'Expediente Prensa',
    descripcion: 'Papel periódico y dossier legal con tinta carbón, sello rojo editorial y textura de imprenta.',
    paleta: Object.freeze({
      fondo: '#EFE7D6',
      fondoSecundario: '#E3D7BF',
      superficie: '#FAF5E8',
      tinta: '#161412',
      tintaSuave: '#4B443B',
      primario: '#B91C1C',
      secundario: '#1E3A5F',
      acento: '#D97706',
      peligro: '#B91C1C',
      exito: '#1F6F4A',
      borde: '#161412',
      halftone: 'rgba(22,20,18,0.14)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'estudio_claro',
      cieloAlto: '#E3D7BF',
      cieloHorizonte: '#EFE7D6',
      niebla: '#EFE7D6',
      suelo: '#D8C9AC',
      acento1: '#B91C1C',
      acento2: '#1E3A5F',
      contorno: '#161412',
    }),
    tipografia: Object.freeze({
      titulo: "'Instrument Serif', 'Georgia', 'Times New Roman', serif",
      acentoSerif: "'Instrument Serif', Georgia, serif",
      cuerpo: "'Inter', 'Segoe UI', system-ui, sans-serif",
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 800,
      trazo: '1.5px',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'tinta_papel',
      intensidad: 0.65,
    }),
  }),

  briefing_mapa: Object.freeze({
    id: 'briefing_mapa',
    nombre: 'Briefing Satelital',
    descripcion: 'Informe cartográfico y de datos en pizarra marina oscura con acentos cian y ámbar de alta precisión.',
    paleta: Object.freeze({
      fondo: '#0C1821',
      fondoSecundario: '#132635',
      superficie: '#1B3447',
      tinta: '#F1F5F9',
      tintaSuave: '#94B0C2',
      primario: '#38BDF8',
      secundario: '#F59E0B',
      acento: '#22D3EE',
      peligro: '#EF4444',
      exito: '#10B981',
      borde: 'rgba(56,189,248,0.35)',
      halftone: 'rgba(56,189,248,0.14)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'estudio_oscuro',
      cieloAlto: '#0C1821',
      cieloHorizonte: '#132635',
      niebla: '#0C1821',
      suelo: '#162C3D',
      acento1: '#38BDF8',
      acento2: '#F59E0B',
      contorno: '#060D14',
    }),
    tipografia: Object.freeze({
      titulo: "'Space Grotesk', 'Inter', system-ui, sans-serif",
      cuerpo: "'Inter', 'Segoe UI', system-ui, sans-serif",
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 800,
      trazo: '0px',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'ninguno',
      intensidad: 0,
    }),
  }),

  pizarra_tiza: Object.freeze({
    id: 'pizarra_tiza',
    nombre: 'Pizarra de Tiza',
    descripcion: 'Pizarra verde grafito con trazo tiza blanco, amarillo cálido y coral para demostraciones visuales rápidas.',
    paleta: Object.freeze({
      fondo: '#172A24',
      fondoSecundario: '#1E3830',
      superficie: '#244239',
      tinta: '#F8F9F4',
      tintaSuave: '#C8D6CE',
      primario: '#FDE047',
      secundario: '#67E8F9',
      acento: '#FB7185',
      peligro: '#F87171',
      exito: '#4ADE80',
      borde: 'rgba(248,249,244,0.38)',
      halftone: 'rgba(248,249,244,0.12)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'estudio_oscuro',
      cieloAlto: '#172A24',
      cieloHorizonte: '#1E3830',
      niebla: '#172A24',
      suelo: '#13231E',
      acento1: '#FDE047',
      acento2: '#67E8F9',
      contorno: '#0B1512',
    }),
    tipografia: Object.freeze({
      titulo: "'Fredoka', 'Plus Jakarta Sans', system-ui, sans-serif",
      cuerpo: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 700,
      trazo: '1px',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'tinta_papel',
      intensidad: 0.35,
    }),
  }),

  archivo_noticiero: Object.freeze({
    id: 'archivo_noticiero',
    nombre: 'Archivo Noticiero',
    descripcion: 'Estética documental de archivo cálido con contraste editorial, grano fílmico 16mm y rojo teletipo.',
    paleta: Object.freeze({
      fondo: '#1C1917',
      fondoSecundario: '#292524',
      superficie: '#352F2B',
      tinta: '#FAF7F0',
      tintaSuave: '#D6CEC2',
      primario: '#E11D48',
      secundario: '#F59E0B',
      acento: '#FBBF24',
      peligro: '#EF4444',
      exito: '#22C55E',
      borde: '#D6CEC2',
      halftone: 'rgba(250,247,240,0.12)',
    }),
    entorno3d: Object.freeze({
      presetBase: 'estudio_oscuro',
      cieloAlto: '#1C1917',
      cieloHorizonte: '#292524',
      niebla: '#1C1917',
      suelo: '#241F1C',
      acento1: '#E11D48',
      acento2: '#F59E0B',
      contorno: '#0C0A09',
    }),
    tipografia: Object.freeze({
      titulo: "'Oswald', 'Montserrat', system-ui, sans-serif",
      cuerpo: "'Inter', 'Segoe UI', system-ui, sans-serif",
      mono: FUENTE_MONO_BASE,
      pesoTitulo: 800,
      trazo: '1px',
    }),
    postProcesoDefecto: Object.freeze({
      preset: 'cine16mm',
      intensidad: 0.68,
    }),
  }),
});

function clonarTema(tema) {
  return {
    id: tema.id,
    nombre: tema.nombre,
    descripcion: tema.descripcion,
    paleta: { ...tema.paleta },
    entorno3d: { ...tema.entorno3d },
    entorno3dNumerico: entorno3dANumeros(tema.entorno3d),
    tipografia: { ...tema.tipografia },
    postProcesoDefecto: tema.postProcesoDefecto
      ? { ...tema.postProcesoDefecto }
      : { preset: 'ninguno', intensidad: 0 },
  };
}

/**
 * Devuelve un listado resumido de todos los temas disponibles sin exponer referencias mutables.
 *
 * @returns {Array<{ id: string, nombre: string, descripcion: string, postProcesoDefecto: { preset: string, intensidad: number } }>}
 */
export function listarTemas() {
  return Object.values(TEMAS).map((t) => ({
    id: t.id,
    nombre: t.nombre,
    descripcion: t.descripcion,
    postProcesoDefecto: t.postProcesoDefecto
      ? { ...t.postProcesoDefecto }
      : { preset: 'ninguno', intensidad: 0 },
  }));
}

/**
 * Resuelve un tema a partir de su ID (`"comic_pop"`) o un objeto parcial
 * (`{ base: "editorial_crema", paleta: { acento: "#FF3B30" } }`) haciendo mezcla
 * segura sin mutar el catálogo `TEMAS`.
 *
 * @param {string|object|null|undefined} idOConfig
 * @returns {object}
 */
export function obtenerTema(idOConfig = TEMA_DEFECTO) {
  if (!idOConfig) {
    return clonarTema(TEMAS[TEMA_DEFECTO]);
  }

  if (typeof idOConfig === 'string') {
    const clave = idOConfig.trim();
    return clonarTema(TEMAS[clave] || TEMAS[TEMA_DEFECTO]);
  }

  if (typeof idOConfig !== 'object') {
    return clonarTema(TEMAS[TEMA_DEFECTO]);
  }

  const claveBase = String(idOConfig.base || idOConfig.id || TEMA_DEFECTO).trim();
  const base = TEMAS[claveBase] || TEMAS[TEMA_DEFECTO];

  const paleta = {
    ...base.paleta,
    ...(idOConfig.paleta && typeof idOConfig.paleta === 'object' ? idOConfig.paleta : {}),
  };
  const entorno3d = {
    ...base.entorno3d,
    ...(idOConfig.entorno3d && typeof idOConfig.entorno3d === 'object' ? idOConfig.entorno3d : {}),
  };
  const tipografia = {
    ...base.tipografia,
    ...(idOConfig.tipografia && typeof idOConfig.tipografia === 'object' ? idOConfig.tipografia : {}),
  };
  const postProcesoDefecto = {
    ...(base.postProcesoDefecto || { preset: 'ninguno', intensidad: 0 }),
    ...(idOConfig.postProcesoDefecto && typeof idOConfig.postProcesoDefecto === 'object'
      ? idOConfig.postProcesoDefecto
      : {}),
  };

  return {
    id: String(idOConfig.id || base.id),
    nombre: String(idOConfig.nombre || base.nombre),
    descripcion: String(idOConfig.descripcion || base.descripcion),
    paleta,
    entorno3d,
    entorno3dNumerico: entorno3dANumeros(entorno3d),
    tipografia,
    postProcesoDefecto,
  };
}

/**
 * Inyecta las variables CSS del tema (`--vc-*`) y el atributo `data-vc-tema`
 * sobre el contenedor indicado (`#app` por defecto), sin alterar estilos existentes
 * si no se invoca explícitamente.
 *
 * @param {HTMLElement|null} [contenedor=null]
 * @param {string|object} [idOConfig=TEMA_DEFECTO]
 * @returns {object} Tema resuelto aplicado.
 */
export function aplicarTemaDOM(contenedor = null, idOConfig = TEMA_DEFECTO) {
  const tema = obtenerTema(idOConfig);
  const nodo =
    contenedor ||
    (typeof document !== 'undefined' ? document.getElementById('app') || document.body : null);

  if (!nodo || !nodo.style) {
    return tema;
  }

  const { paleta, tipografia } = tema;
  const variables = {
    '--vc-fondo': paleta.fondo,
    '--vc-fondo-secundario': paleta.fondoSecundario,
    '--vc-superficie': paleta.superficie,
    '--vc-tinta': paleta.tinta,
    '--vc-tinta-suave': paleta.tintaSuave,
    '--vc-primario': paleta.primario,
    '--vc-secundario': paleta.secundario,
    '--vc-acento': paleta.acento,
    '--vc-peligro': paleta.peligro,
    '--vc-exito': paleta.exito,
    '--vc-borde': paleta.borde,
    '--vc-halftone': paleta.halftone,
    '--vc-fuente-titulo': tipografia.titulo,
    '--vc-fuente-cuerpo': tipografia.cuerpo,
    '--vc-fuente-mono': tipografia.mono,
    '--vc-peso-titulo': String(tipografia.pesoTitulo),
    '--vc-trazo': tipografia.trazo,
  };

  for (const [propiedad, valor] of Object.entries(variables)) {
    if (valor !== undefined && valor !== null) {
      nodo.style.setProperty(propiedad, String(valor));
    }
  }

  nodo.setAttribute('data-vc-tema', tema.id);
  if (typeof document !== 'undefined' && document.documentElement) {
    if (tipografia.subtituloEstilo) {
      document.documentElement.dataset.vcSubtituloEstilo = String(tipografia.subtituloEstilo);
    } else {
      delete document.documentElement.dataset.vcSubtituloEstilo;
    }
    if (tipografia.acentoSerif) {
      nodo.style.setProperty('--vc-fuente-acento-serif', String(tipografia.acentoSerif));
    }
  }
  return tema;
}
