// Beat 03 — Papel 2D Cinético enriquecido (fintech_vidrio + cine16mm + espejo_serif S3).
// Tarjeta bancaria + contador regresivo de saldo ($12,480 -> $0) + cronómetro compacto + bomba CUENTA EN CERO.
import {
  componerBeatPapel2D,
  crearTarjetaBanco,
  crearCronometro,
  crearAnillo,
  crearRayas,
  crearParticulas,
  FUENTE_MONO,
  ease,
  lim,
  mezcla,
  mezclaColor,
  tramo,
  respirarSutil,
} from '@libreria/papel2d/index.js';
import {
  construirBaseEditorial,
  crearTarjetaVidrio,
  crearBarraProgresoEditorial,
  crearEtiquetaEstado,
} from '../utileria/esteticaDemo.js';

const PALETA = {
  tinta: '#0B1638',
  papel: '#FFFFFF',
  acento: '#4FD1FF',
  acentoSecundario: '#2563EB',
  alerta: '#FF4D6D',
  exito: '#22D3A6',
  borde: '#0B1638',
  esOscuro: false,
};

function formatearUsd(n) {
  return '$' + Math.max(0, Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function crearBeat03(beatCfg = {}, { anclas } = {}) {
  return componerBeatPapel2D({
    numero: 3,
    id: 'beat_03',
    anclas,
    semilla: 533,
    fondo: '#071022',
    velos: { color: '#071022', opacidadSup: 0.72, altoSup: 215, yInf: 860, yInfPleno: 1020, opacidadInf: 0.80 },
    titular: {
      texto: 'EN TUS notas',
      palabraAcento: 'notas',
      mayus: false,
      t0: 0.04,
      y: 122,
      fs: 56,
      fuente: "'Plus Jakarta Sans', 'Montserrat', sans-serif",
      peso: 800,
      fuenteAcento: "'Instrument Serif', Georgia, serif",
      estiloAcento: 'italic',
      pesoAcento: 400,
      escalaAcento: 1.32,
      colorAcento: '#4FD1FF',
      relleno: '#F8FAFC',
      trazo: 0,
      sombra: { dx: 0, dy: 8, blur: 24, color: 'rgba(2,8,24,0.86)' },
    },
    bomba: {
      texto: 'CUENTA EN CERO',
      fondo: '#FF4D6D',
      color: '#FFFFFF',
      y: 262,
      fs: 46,
      rotFinal: -2.5,
      t: 2.34,
    },
    subtitulos: {
      estilo: 'espejo_serif',
      colorActivo: '#FFD166',
      colorBase: 'rgba(241,247,255,0.88)',
    },
    camara: {
      zoom: [1.08, 1.0],
      pan: [[12, -6], [-10, 6]],
      rot: [-0.25, 0.25],
      pullBack: false,
      punch: [{ t: 2.34, amp: 0.075 }, { t: 2.92, amp: 0.05 }],
      sacudidas: [[2.34, 0.28, 6.0]],
    },
    transicion: {
      entra: { tipo: 'X2', color: '#071022', dir: 'izq' },
      sale: { tipo: 'X6', color: '#111215', foco: [360, 560] },
    },
    construir({ capas }) {
      const base = construirBaseEditorial(capas, {
        colorBase: '#071022',
        colorGradienteFin: '#0C1A3B',
        colorHaloA: '#4FD1FF',
        colorHaloB: '#FF4D6D',
        modoTrama: 'puntos',
        esOscuro: true,
        semilla: 533,
        etiquetaIndice: '03 · DRENAJE',
      });

      const panel = crearTarjetaVidrio(capas.heroe, {
        ancho: 584,
        alto: 424,
        radio: 32,
        esOscuro: true,
        colorAcento: '#4FD1FF',
        padding: '20px 28px',
        htmlInterior: `
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
            <span style="font-family:${FUENTE_MONO};font-size:15px;font-weight:800;letter-spacing:0.14em;color:#BAE6FD">SALDO DISPONIBLE</span>
            <span class="b3-est" style="font-family:${FUENTE_MONO};font-size:14px;font-weight:800;letter-spacing:0.08em;padding:5px 12px;border-radius:999px;background:rgba(34,211,166,0.22);color:#22D3A6;border:1.5px solid #22D3A6">NORMAL</span>
          </div>
          <div class="b3-monto" style="font-family:${FUENTE_MONO};font-size:74px;font-weight:800;line-height:1.0;letter-spacing:-0.03em;color:#F8FAFC;margin:4px 0 12px">$12,480</div>
          <div class="b3-slot-barra"></div>
          <div style="position:absolute;left:28px;right:28px;bottom:18px;text-align:center">
            <span class="b3-alerta" style="font-size:19px;font-weight:700;color:#CBD5E1">Sin tiempo de cancelar</span>
          </div>
        `,
      });
      const elEst = panel.el.querySelector('.b3-est');
      const elMonto = panel.el.querySelector('.b3-monto');
      const elAlerta = panel.el.querySelector('.b3-alerta');
      const barra = crearBarraProgresoEditorial(panel.el.querySelector('.b3-slot-barra'), {
        ancho: 526,
        alto: 20,
        fondoPista: 'rgba(255,255,255,0.12)',
        colorRelleno: '#4FD1FF',
        borde: 'rgba(255,255,255,0.22)',
      });
      barra.el.style.position = 'relative';

      const tarjeta = crearTarjetaBanco(capas.heroe, { paleta: PALETA, color: '#0F265C', etiqueta: 'CUENTA' });
      const reloj = crearCronometro(capas.heroe, { paleta: PALETA, color: '#4FD1FF', textoInicial: '00:01' });

      const chipCorreo = crearEtiquetaEstado(capas.heroe, 'CORREO', { fondo: '#1E3A8A', color: '#FFFFFF', borde: '#4FD1FF', fs: 18 });
      const chipClaves = crearEtiquetaEstado(capas.heroe, 'CLAVES', { fondo: '#7F1D1D', color: '#FFFFFF', borde: '#FF4D6D', fs: 18 });

      const anillo = crearAnillo(capas.frente, { color: '#FF4D6D', grosor: 7 });
      const rayas = crearRayas(capas.frente, { cantidad: 10, color: '#FF4D6D', grosor: 5 });
      const monedas = crearParticulas(capas.frente, 14, 'moneda');

      return { base, panel, elEst, elMonto, elAlerta, barra, tarjeta, reloj, chipCorreo, chipClaves, anillo, rayas, monedas };
    },
    render(o, t, { progreso }) {
      o.base.actualizar(t, progreso);

      const qEntra = tramo(t, 0.04, 0.34, ease.back);
      const qDrenaje = tramo(t, 1.84, 2.92, ease.inOut);
      const qChip1 = tramo(t, 1.04, 1.32, ease.back);
      const qChip2 = tramo(t, 1.72, 1.98, ease.back);
      const qCero = tramo(t, 2.34, 2.92, ease.out);
      const flote = respirarSutil(t, 2.7, 4);

      const colAcento = mezclaColor('#4FD1FF', '#FF4D6D', qCero);
      o.panel.ponerBorde(colAcento);
      o.panel.ponerBarrido(tramo(t, 2.9, 4.3, ease.inOut));
      o.panel.poner({ x: 360, y: 614 + flote * 0.6, s: mezcla(0.92, 1, qEntra), op: lim(qEntra * 1.4) });

      const saldo = mezcla(12480, 0, qDrenaje);
      o.elMonto.textContent = formatearUsd(saldo);
      o.elMonto.style.color = qDrenaje > 0.45 ? '#FF4D6D' : '#F8FAFC';
      o.barra.poner({ x: 0, y: 0, q: Math.max(0.02, 1 - qDrenaje), color: qDrenaje > 0.25 ? '#FF4D6D' : '#4FD1FF', op: 1 });
      o.barra.el.style.transform = 'none';

      if (t >= 2.92) {
        o.elEst.textContent = 'VACIADA';
        o.elEst.style.background = 'rgba(255,77,109,0.28)';
        o.elEst.style.borderColor = '#FF4D6D';
        o.elEst.style.color = '#FF4D6D';
        o.elAlerta.textContent = 'Transferencia completada';
        o.elAlerta.style.color = '#FF8FA3';
      } else {
        o.elEst.textContent = t >= 1.84 ? 'DRENANDO' : 'NORMAL';
        o.elEst.style.background = t >= 1.84 ? 'rgba(255,159,28,0.25)' : 'rgba(34,211,166,0.22)';
        o.elEst.style.borderColor = t >= 1.84 ? '#FF9F1C' : '#22D3A6';
        o.elEst.style.color = t >= 1.84 ? '#FFD166' : '#22D3A6';
        o.elAlerta.textContent = t >= 1.84 ? 'Saliendo hacia otra cuenta' : 'Hallan tus datos en notas';
        o.elAlerta.style.color = '#CBD5E1';
      }

      // Tarjeta bancaria dentro del centro inferior del panel (sin tocar barra ni texto inferior)
      o.tarjeta.poner({
        x: 256,
        y: 668 + flote,
        s: mezcla(0.64, 0.74, qEntra),
        r: mezcla(-5, -2.5, qCero),
        op: lim(qEntra * 1.4),
      });

      // Cronómetro compacto a la derecha con tinta oscura sobre esfera blanca
      const segRel = Math.min(5, Math.max(1, 1 + Math.floor(tramo(t, 0.4, 4.9, ease.lineal) * 4.9)));
      o.reloj.actualizarEstado(
        tramo(t, 0.2, 5.2, ease.lineal),
        `00:0${segRel}`,
        qCero > 0.3 ? '#FF4D6D' : '#4FD1FF'
      );
      o.reloj.poner({
        x: 520,
        y: 666 - flote,
        s: mezcla(0.46, 0.54, qEntra),
        r: t >= 2.34 ? Math.sin(t * 22) * 3 * (1 - tramo(t, 2.34, 3.2, ease.out)) : 4,
        op: lim(qEntra * 1.4),
      });

      // Chips flotando con aire limpio entre la bomba (y~308) y el borde del panel (y=402)
      o.chipCorreo.poner({ x: 250, y: 364, s: mezcla(0.6, 1, qChip1), r: -3, op: qChip1 });
      o.chipClaves.poner({ x: 468, y: 364, s: mezcla(0.6, 1, qChip2), r: 3, op: qChip2 });

      // FX de impacto y monedas saliendo volando hacia afuera
      o.anillo.poner(t, 2.34, { x: 360, y: 540, r0: 60, r1: 270, dur: 0.42 });
      o.rayas.poner(t, 2.34, { x: 360, y: 540, r0: 110, r1: 275, largo: 36, dur: 0.30, modo: 'explosion' });
      o.monedas.poner(t, 1.88, { origen: { x: 260, y: 650 }, vel: [220, 440], ang: [-1.1, 0.4], vida: 1.05, g: 520, semilla: 533 });
    },
  });
}
