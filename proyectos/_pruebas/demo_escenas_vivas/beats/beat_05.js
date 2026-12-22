// Beat 05 — Papel 2D Cinético enriquecido (ciencia_vibrante + cine16mm + Plus Jakarta Sans / Fraunces italic).
// 3 pasos accionables en tarjetas Liquid Glass con iconos SVG + Flip Solari 3/3 + Escudo & Candado cerrando -> bomba LISTO HOY.
import {
  componerBeatPapel2D,
  crearFlipSolari,
  crearCandadoArticulado,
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
import { crearEscudo } from '@libreria/papel2d/plantillas/utilesPlantilla.js';
import {
  construirBaseEditorial,
  crearTarjetaVidrio,
} from '../utileria/esteticaDemo.js';

const PALETA = {
  tinta: '#0B1638',
  papel: '#FFFFFF',
  acento: '#00F5D4',
  acentoSecundario: '#00BBF9',
  alerta: '#FF595E',
  exito: '#00F5D4',
  borde: '#0B1638',
  esOscuro: false,
};

function iconoSvg(tipo, color) {
  if (tipo === 'borrar') {
    return `<svg width="42" height="42" viewBox="0 0 42 42"><rect x="4" y="4" width="34" height="34" rx="10" fill="${color}22" stroke="${color}" stroke-width="2.5"/><path d="M14 14 L28 28 M28 14 L14 28" stroke="${color}" stroke-width="3.6" stroke-linecap="round"/></svg>`;
  }
  if (tipo === 'llave') {
    return `<svg width="42" height="42" viewBox="0 0 42 42"><rect x="4" y="4" width="34" height="34" rx="10" fill="${color}22" stroke="${color}" stroke-width="2.5"/><circle cx="16" cy="21" r="6" fill="none" stroke="${color}" stroke-width="3"/><path d="M22 21 H31 M28 21 V26 M25 21 V24.5" stroke="${color}" stroke-width="3" stroke-linecap="round"/></svg>`;
  }
  return `<svg width="42" height="42" viewBox="0 0 42 42"><rect x="4" y="4" width="34" height="34" rx="10" fill="${color}22" stroke="${color}" stroke-width="2.5"/><path d="M21 10 L30 14 V21 C30 26.5 26 30.2 21 32 C16 30.2 12 26.5 12 21 V14 Z" fill="none" stroke="${color}" stroke-width="2.8" stroke-linejoin="round"/><path d="M17 21 L20 24 L25.5 18" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

export function crearBeat05(beatCfg = {}, { anclas } = {}) {
  return componerBeatPapel2D({
    numero: 5,
    id: 'beat_05',
    anclas,
    semilla: 555,
    fondo: '#0B1638',
    velos: { color: '#0B1638', opacidadSup: 0.72, altoSup: 215, yInf: 860, yInfPleno: 1020, opacidadInf: 0.80 },
    titular: {
      texto: 'PROTEGE TU familia',
      palabraAcento: 'familia',
      mayus: false,
      t0: 0.04,
      y: 122,
      fs: 54,
      fuente: "'Plus Jakarta Sans', 'Montserrat', sans-serif",
      peso: 800,
      fuenteAcento: "'Fraunces', Georgia, serif",
      estiloAcento: 'italic',
      pesoAcento: 700,
      escalaAcento: 1.24,
      colorAcento: '#00F5D4',
      relleno: '#FFFFFF',
      trazo: 0,
      sombra: { dx: 0, dy: 8, blur: 24, color: 'rgba(3,10,34,0.86)' },
    },
    bomba: {
      texto: 'LISTO HOY',
      fondo: '#00F5D4',
      color: '#0B1638',
      y: 268,
      fs: 54,
      rotFinal: 2,
      t: 3.90,
    },
    subtitulos: {
      estilo: 'cristal_editorial',
      colorActivo: '#FFD166',
      fondoCristal: 'rgba(7,18,46,0.88)',
    },
    camara: {
      zoom: [1.0, 1.06],
      pan: [[-8, 6], [8, -6]],
      rot: [-0.2, 0.2],
      punch: [{ t: 3.62, amp: 0.05 }, { t: 3.90, amp: 0.07 }],
    },
    transicion: {
      entra: { tipo: 'X4', color: '#0B1638', dir: 'der' },
      sale: null,
    },
    construir({ capas }) {
      const base = construirBaseEditorial(capas, {
        colorBase: '#0B1638',
        colorGradienteFin: '#052A5E',
        colorHaloA: '#00F5D4',
        colorHaloB: '#FFD166',
        modoTrama: 'rejilla',
        esOscuro: true,
        semilla: 555,
        etiquetaIndice: '05 · ACCIÓN',
      });

      const solari = crearFlipSolari(capas.heroe, {
        texto: '3/3',
        fs: 36,
        fondo: '#0B1638',
        color: '#00F5D4',
      });

      const pasos = [
        { num: '01', titulo: 'Borra tus claves de notas', sub: 'Elimínalas hoy mismo', color: '#FF613D', icono: 'borrar', tIni: 0.56 },
        { num: '02', titulo: 'Clave aparte en tu banco', sub: 'No repitas contraseñas', color: '#00BBF9', icono: 'llave', tIni: 2.08 },
        { num: '03', titulo: 'Protege a tu familia', sub: 'Doble candado activo', color: '#00F5D4', icono: 'escudo', tIni: 3.32 },
      ];

      const tarjetas = pasos.map((p) => {
        const card = crearTarjetaVidrio(capas.heroe, {
          ancho: 586,
          alto: 86,
          radio: 22,
          esOscuro: true,
          colorAcento: p.color,
          padding: '12px 22px',
          htmlInterior: `
            <div style="display:flex;align-items:center;gap:16px;height:100%">
              ${iconoSvg(p.icono, p.color)}
              <div style="flex:1;min-width:0">
                <div style="font-size:23px;font-weight:800;color:#FFFFFF;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.titulo}</div>
                <div style="font-size:15px;font-weight:600;color:#BAE6FD;margin-top:3px">${p.sub}</div>
              </div>
              <span style="font-family:${FUENTE_MONO};font-size:18px;font-weight:800;color:${p.color}">${p.num}</span>
            </div>
          `,
        });
        return { card, tIni: p.tIni };
      });

      const escudo = crearEscudo(capas.heroe, { color: '#00F5D4' });
      const candado = crearCandadoArticulado(capas.heroe, { paleta: PALETA, color: '#FFD166' });

      const anillo = crearAnillo(capas.frente, { color: '#00F5D4', grosor: 7 });
      const rayas = crearRayas(capas.frente, { cantidad: 10, color: '#FFD166', grosor: 5 });
      const particulas = crearParticulas(capas.frente, 14, 'chispa', { colores: ['#00F5D4', '#FFD166', '#FFFFFF', '#00BBF9'] });

      return { base, solari, tarjetas, escudo, candado, anillo, rayas, particulas };
    },
    render(o, t, { progreso }) {
      o.base.actualizar(t, progreso);

      const qSolari = tramo(t, 0.08, 0.36, ease.back);
      o.solari.poner(t, { t0: 0.14, x: 360, y: 348, s: mezcla(0.70, 0.80, qSolari), r: -2, op: lim(qSolari * 1.4) });

      // 3 tarjetas Liquid Glass escalonadas y compactas con amplio aire inferior para escudo + candado
      const ys = [440, 540, 640];
      const qBase = tramo(t, 0.08, 0.34, ease.out);
      o.tarjetas.forEach(({ card, tIni }, i) => {
        const q = tramo(t, tIni, tIni + 0.36, ease.back);
        const dx = mezcla(i % 2 === 0 ? -36 : 36, 0, q);
        const flote = respirarSutil(t + i * 0.6, 2.8, 2.5);
        card.ponerBarrido(tramo(t, tIni + 0.45, tIni + 1.35, ease.inOut));
        card.poner({
          x: 360 + dx,
          y: ys[i] + flote,
          s: mezcla(0.95, 1, q),
          op: mezcla(0.32 * qBase, 1.0, lim(q * 1.4)),
        });
      });

      // Sello final de protección (Escudo + Candado cerrándose en «protege» con >55px de aire bajo Card 03)
      const qProtege = tramo(t, 3.48, 3.86, ease.back);
      const qCierra = tramo(t, 3.62, 3.92, ease.out);
      o.escudo.poner({
        x: 312,
        y: 786,
        s: mezcla(0.24, 0.36, qProtege),
        r: -4,
        op: qProtege,
      });
      o.candado.ponerCierre(qCierra, '#00F5D4');
      o.candado.poner({
        x: 408,
        y: 786,
        s: mezcla(0.24, 0.35, qProtege),
        r: 4,
        op: qProtege,
      });

      // FX de celebración
      o.anillo.poner(t, 3.90, { x: 360, y: 786, r0: 44, r1: 215, dur: 0.42 });
      o.rayas.poner(t, 3.90, { x: 360, y: 786, r0: 72, r1: 205, largo: 30, dur: 0.30, modo: 'explosion' });
      o.particulas.poner(t, 3.90, { origen: { x: 360, y: 786 }, vel: [150, 360], vida: 0.72, g: 380, semilla: 555 });
    },
  });
}
