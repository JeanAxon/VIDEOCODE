// Beat 04 — Papel 2D Cinético enriquecido (noir_documental + cine16mm + Bricolage Grotesque / DM Serif Display italic).
// Monumento BANCO -> sube documento RECLAMO con firma -> sello carmesí RECHAZADO -> bomba SIN REEMBOLSO.
import {
  componerBeatPapel2D,
  crearBancoEdificio,
  crearDocumento,
  crearSelloCircular,
  crearAnillo,
  crearRayas,
  crearParticulas,
  FUENTE_MONO,
  ease,
  lim,
  mezcla,
  tramo,
  respirarSutil,
} from '@libreria/papel2d/index.js';
import {
  construirBaseEditorial,
  crearEtiquetaEstado,
} from '../utileria/esteticaDemo.js';

const PALETA_NOIR = {
  tinta: '#111215',
  papel: '#EFECE6',
  acento: '#D92626',
  acentoSecundario: '#71717A',
  alerta: '#EF4444',
  exito: '#A3E635',
  borde: '#111215',
  esOscuro: false,
};

export function crearBeat04(beatCfg = {}, { anclas } = {}) {
  return componerBeatPapel2D({
    numero: 4,
    id: 'beat_04',
    anclas,
    semilla: 544,
    fondo: '#111215',
    velos: { color: '#111215', opacidadSup: 0.74, altoSup: 215, yInf: 860, yInfPleno: 1020, opacidadInf: 0.84 },
    titular: {
      texto: 'EN EL banco',
      palabraAcento: 'banco',
      mayus: false,
      t0: 0.04,
      y: 122,
      fs: 56,
      fuente: "'Bricolage Grotesque', 'Montserrat', sans-serif",
      peso: 800,
      fuenteAcento: "'DM Serif Display', Georgia, serif",
      estiloAcento: 'italic',
      pesoAcento: 400,
      escalaAcento: 1.28,
      colorAcento: '#EF4444',
      relleno: '#EFECE6',
      trazo: 0,
      sombra: { dx: 0, dy: 8, blur: 24, color: 'rgba(0,0,0,0.9)' },
    },
    bomba: {
      texto: 'SIN REEMBOLSO',
      fondo: '#EF4444',
      color: '#FFFFFF',
      y: 268,
      fs: 48,
      rotFinal: -2,
      t: 3.10,
    },
    subtitulos: {
      estilo: 'cristal_editorial',
      colorActivo: '#FFD166',
      fondoCristal: 'rgba(17,18,21,0.90)',
    },
    camara: {
      zoom: [1.0, 1.07],
      pan: [[0, 6], [0, -10]],
      rot: [0.25, -0.25],
      punch: [{ t: 2.56, amp: 0.07 }, { t: 3.10, amp: 0.055 }],
      sacudidas: [[2.56, 0.28, 7.0]],
    },
    transicion: {
      entra: { tipo: 'X6', color: '#111215', foco: [360, 560] },
      sale: { tipo: 'X4', color: '#0B1638', dir: 'der' },
    },
    construir({ capas }) {
      const base = construirBaseEditorial(capas, {
        colorBase: '#111215',
        colorGradienteFin: '#1C1F26',
        colorHaloA: '#EFECE6',
        colorHaloB: '#EF4444',
        colorLinea: 'rgba(239,236,230,0.06)',
        modoTrama: 'foco_noir',
        esOscuro: true,
        semilla: 544,
        etiquetaIndice: '04 · RESPUESTA',
      });

      const banco = crearBancoEdificio(capas.heroe, {
        paleta: PALETA_NOIR,
        color: '#EFECE6',
        etiqueta: 'BANCO',
      });
      const reclamo = crearDocumento(capas.heroe, {
        titulo: 'RECLAMO',
        sub: 'SOLICITUD DE PAGO',
        acento: '#D92626',
        conFirmas: 2,
      });
      const sello = crearSelloCircular(capas.heroe, {
        texto: 'RECHAZADO',
        color: '#EF4444',
        ancho: 376,
      });
      const pie = crearEtiquetaEstado(capas.heroe, 'AUTORIZADO DESDE TU EQUIPO', {
        fondo: 'rgba(239,68,68,0.18)',
        color: '#FECACA',
        borde: '#EF4444',
        fs: 19,
        padding: '10px 22px',
      });
      pie.el.style.fontFamily = FUENTE_MONO;

      const anillo = crearAnillo(capas.frente, { color: '#EF4444', grosor: 8 });
      const rayas = crearRayas(capas.frente, { cantidad: 10, color: '#EFECE6', grosor: 4 });
      const particulas = crearParticulas(capas.frente, 10, 'papel', { colores: ['#EF4444', '#EFECE6', '#52525B'] });

      return { base, banco, reclamo, sello, pie, anillo, rayas, particulas };
    },
    render(o, t, { progreso }) {
      o.base.actualizar(t, progreso);

      const qBanco = tramo(t, 0.04, 0.42, ease.out);
      const qDoc = tramo(t, 1.0, 1.48, ease.back);
      const qFirma0 = tramo(t, 1.45, 2.05, ease.out);
      const qFirma1 = tramo(t, 1.95, 2.38, ease.out);
      const qSello = tramo(t, 2.56, 2.76, ease.back);
      const qPie = tramo(t, 3.34, 3.74, ease.out);
      const flote = respirarSutil(t, 3.0, 4);

      // Edificio bancario monumental
      o.banco.poner({
        x: 360,
        y: 438 + flote * 0.4,
        s: mezcla(0.84, 0.96, qBanco),
        r: 0,
        op: qBanco,
      });

      // Documento RECLAMO subiendo y firmándose
      const sacDoc = t >= 2.56 && t < 2.86 ? Math.sin((t - 2.56) * 48) * 6 * (1 - (t - 2.56) / 0.30) : 0;
      o.reclamo.ponerFirma(0, qFirma0);
      o.reclamo.ponerFirma(1, qFirma1);
      o.reclamo.poner({
        x: mezcla(150, 360, qDoc) + sacDoc,
        y: mezcla(850, 646, qDoc) + flote * 0.6,
        s: mezcla(0.70, 0.84, qDoc),
        r: mezcla(-14, -3, qDoc),
        op: qDoc,
      });

      // Sello carmesí RECHAZADO cayendo con golpe seco sobre el reclamo
      const sSello = t < 2.56 ? 1.55 : mezcla(1.48, 1.0, qSello);
      o.sello.poner({
        x: 362,
        y: 644,
        s: sSello,
        r: -12,
        op: t >= 2.56 ? lim((t - 2.56) * 24) : 0,
      });

      // Pie editorial aclarando el motivo del rechazo
      o.pie.poner({
        x: 360,
        y: 822,
        s: mezcla(0.9, 1, qPie),
        op: qPie,
      });

      // FX de impacto
      o.anillo.poner(t, 2.56, { x: 362, y: 644, r0: 50, r1: 255, dur: 0.38 });
      o.rayas.poner(t, 2.56, { x: 362, y: 644, r0: 90, r1: 245, largo: 34, dur: 0.28, modo: 'explosion' });
      o.particulas.poner(t, 2.56, { origen: { x: 362, y: 644 }, vel: [160, 360], vida: 0.60, g: 480, semilla: 544 });
    },
  });
}
