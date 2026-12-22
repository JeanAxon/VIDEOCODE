// Beat 01 — Papel 2D Cinético enriquecido (fintech_vidrio + cine16mm + Plus Jakarta Sans / Instrument Serif italic).
// Documento «NOTAS · CLAVES» protegido por candado articulado -> se abre -> lupa + sello EXPUESTAS -> bomba 5 MINUTOS.
import {
  componerBeatPapel2D,
  crearDocumento,
  crearCandadoArticulado,
  crearLupa,
  crearSelloCircular,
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
} from '../utileria/esteticaDemo.js';

const PALETA = {
  tinta: '#0B1638',
  papel: '#FFFFFF',
  acento: '#FF613D',
  acentoSecundario: '#4FD1FF',
  alerta: '#FF4D6D',
  exito: '#22D3A6',
  borde: '#0B1638',
  esOscuro: false,
};

export function crearBeat01(beatCfg = {}, { anclas } = {}) {
  return componerBeatPapel2D({
    numero: 1,
    id: 'beat_01',
    anclas,
    semilla: 511,
    fondo: '#071022',
    velos: { color: '#071022', opacidadSup: 0.72, altoSup: 215, yInf: 860, yInfPleno: 1020, opacidadInf: 0.80 },
    titular: {
      texto: 'CLAVES EN notas',
      palabraAcento: 'notas',
      mayus: false,
      t0: -1.0,
      y: 122,
      fs: 56,
      fuente: "'Plus Jakarta Sans', 'Montserrat', sans-serif",
      peso: 800,
      fuenteAcento: "'Instrument Serif', Georgia, serif",
      estiloAcento: 'italic',
      pesoAcento: 400,
      escalaAcento: 1.32,
      colorAcento: '#FF613D',
      relleno: '#F8FAFC',
      trazo: 0,
      sombra: { dx: 0, dy: 8, blur: 22, color: 'rgba(2,8,24,0.85)' },
    },
    bomba: {
      texto: '5 MINUTOS',
      fondo: '#FF4D6D',
      color: '#FFFFFF',
      y: 268,
      fs: 54,
      rotFinal: -3,
      t: 2.78,
    },
    subtitulos: {
      estilo: 'cristal_editorial',
      colorActivo: '#FFD166',
      fondoCristal: 'rgba(7,18,46,0.88)',
    },
    camara: {
      zoom: [1.0, 1.08],
      pan: [[0, 8], [0, -10]],
      rot: [-0.3, 0.3],
      pullBack: false,
      punch: [{ t: 2.34, amp: 0.055 }, { t: 2.78, amp: 0.07 }],
      sacudidas: [[2.34, 0.24, 5.5]],
    },
    transicion: {
      entra: null,
      sale: { tipo: 'X1', color: '#E85D04', dir: 'der' },
    },
    construir({ capas }) {
      const base = construirBaseEditorial(capas, {
        colorBase: '#071022',
        colorGradienteFin: '#0F2248',
        colorHaloA: '#4FD1FF',
        colorHaloB: '#FF613D',
        modoTrama: 'rejilla',
        esOscuro: true,
        semilla: 511,
        etiquetaIndice: '01 · RIESGO REAL',
      });

      const doc = crearDocumento(capas.heroe, {
        titulo: 'NOTAS',
        sub: 'CLAVES DE ACCESO',
        acento: '#FF613D',
      });
      // Líneas redactadas con puntos estilo contraseña dentro del documento
      const overlayPuntos = document.createElement('div');
      Object.assign(overlayPuntos.style, {
        position: 'absolute',
        left: '34px',
        top: '112px',
        width: '188px',
        fontFamily: FUENTE_MONO,
        fontSize: '18px',
        fontWeight: '800',
        letterSpacing: '0.14em',
        lineHeight: '1.66',
        color: '#0F172A',
        background: 'rgba(255,255,255,0.92)',
        padding: '2px 0',
      });
      overlayPuntos.innerHTML = '<div>banco: <span style="color:#E11D48">•••••</span></div><div>email: <span style="color:#E11D48">•••••</span></div><div>pin:   <span style="color:#E11D48">••••</span></div>';
      doc.el.appendChild(overlayPuntos);

      const candado = crearCandadoArticulado(capas.heroe, { paleta: PALETA, color: '#22D3A6' });
      const lupa = crearLupa(capas.heroe, { etiqueta: 'CLAVES' });
      const sello = crearSelloCircular(capas.heroe, { texto: 'EXPUESTAS', color: '#FF4D6D', ancho: 326 });

      const tarjetaTiempo = crearTarjetaVidrio(capas.heroe, {
        ancho: 520,
        alto: 112,
        esOscuro: true,
        colorAcento: '#4FD1FF',
        padding: '16px 24px',
        htmlInterior: `
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
            <div style="display:flex;align-items:center;gap:12px">
              <div class="b1-dot" style="width:14px;height:14px;border-radius:50%;background:#22D3A6;box-shadow:0 0 12px #22D3A6"></div>
              <span class="b1-etq" style="font-size:21px;font-weight:800;letter-spacing:0.01em;color:#F8FAFC">Cuenta desprotegida</span>
            </div>
            <span class="b1-rel" style="font-family:${FUENTE_MONO};font-size:28px;font-weight:800;color:#4FD1FF">05:00</span>
          </div>
          <div class="b1-slot-barra" style="height:22px"></div>
        `,
      });
      const elDot = tarjetaTiempo.el.querySelector('.b1-dot');
      const elEtq = tarjetaTiempo.el.querySelector('.b1-etq');
      const elRel = tarjetaTiempo.el.querySelector('.b1-rel');
      const barra = crearBarraProgresoEditorial(tarjetaTiempo.el.querySelector('.b1-slot-barra'), {
        ancho: 472,
        alto: 16,
        fondoPista: 'rgba(255,255,255,0.12)',
        colorRelleno: '#22D3A6',
        borde: 'rgba(255,255,255,0.18)',
      });
      barra.el.style.position = 'relative';

      const anillo = crearAnillo(capas.frente, { color: '#FF4D6D', grosor: 7 });
      const rayas = crearRayas(capas.frente, { cantidad: 10, color: '#FFD166', grosor: 5 });
      const particulas = crearParticulas(capas.frente, 12, 'chispa', { colores: ['#FF4D6D', '#4FD1FF', '#FFD166', '#FFFFFF'] });

      return { base, doc, candado, lupa, sello, tarjetaTiempo, elDot, elEtq, elRel, barra, anillo, rayas, particulas };
    },
    render(o, t, { progreso }) {
      o.base.actualizar(t, progreso);

      const qAbrir = tramo(t, 1.56, 2.02, ease.back);
      const qLupa = tramo(t, 1.98, 2.40, ease.out);
      const qSello = tramo(t, 2.34, 2.58, ease.back);
      const qDrain = tramo(t, 2.78, 4.90, ease.inOut);
      const flote = respirarSutil(t, 2.6, 5);

      // Documento principal: visible desde el Frame 0 al 100 %
      o.doc.poner({
        x: mezcla(324, 304, qAbrir),
        y: 506 + flote,
        s: mezcla(1.08, 1.02, qSello),
        r: mezcla(-3.5, -2.0, qAbrir),
        op: 1,
      });

      // Candado articulado: cerrado en Fase A, salta abierto y se despeja a la derecha en Fase B
      const colCandado = mezclaColor('#22D3A6', '#FF4D6D', tramo(t, 1.56, 1.85, ease.out));
      o.candado.ponerCierre(1 - lim(qAbrir), colCandado);
      o.candado.poner({
        x: mezcla(462, 548, qAbrir),
        y: mezcla(512, 434, qAbrir) + respirarSutil(t + 0.4, 2.1, 4),
        s: mezcla(0.82, 0.66, qAbrir),
        r: mezcla(6, 16, qAbrir),
        op: 1,
      });

      // Lupa barriendo las líneas expuestas a la izquierda sin tapar el sello
      const angBarrido = Math.sin((t - 2.0) * 3.1) * 10;
      o.lupa.poner({
        x: mezcla(98, 198, qLupa) + (t > 2.4 ? angBarrido * 0.5 : 0),
        y: mezcla(580, 514, qLupa) + Math.cos(t * 2.4) * 4,
        s: mezcla(0.50, 0.72, qLupa),
        r: mezcla(-16, -6, qLupa),
        op: qLupa,
      });

      // Sello EXPUESTAS estampado con peso sobre la parte baja del documento
      const sSello = t < 2.34 ? 1.5 : mezcla(1.45, 1.0, qSello);
      o.sello.poner({
        x: 378,
        y: 626,
        s: sSello,
        r: -10,
        op: t >= 2.34 ? Math.min(1, (t - 2.34) * 20) : 0,
      });

      // Tarjeta inferior estilo Liquid Glass con barra de peligro y reloj 05:00 -> 00:00
      const segRest = Math.max(0, Math.round(mezcla(300, 0, qDrain)));
      const mm = String(Math.floor(segRest / 60)).padStart(2, '0');
      const ss = String(segRest % 60).padStart(2, '0');
      const colBarra = t >= 2.34 ? (t >= 2.78 ? '#FF4D6D' : '#FF9F1C') : '#22D3A6';
      o.tarjetaTiempo.ponerBorde(colBarra);
      o.tarjetaTiempo.ponerBarrido(tramo(t, 3.0, 4.4, ease.inOut));
      o.tarjetaTiempo.poner({
        x: 360,
        y: 774 + respirarSutil(t + 1.1, 3.0, 3),
        s: 1,
        op: 1,
      });
      o.elDot.style.background = colBarra;
      o.elDot.style.boxShadow = `0 0 12px ${colBarra}`;
      o.elRel.style.color = t >= 2.78 ? '#FF4D6D' : '#4FD1FF';
      o.elRel.textContent = `${mm}:${ss}`;
      o.elEtq.textContent = t >= 2.78 ? 'Tiempo para vaciar tu cuenta' : 'Claves listas para leer';
      o.barra.poner({ x: 236, y: 12, q: Math.max(0.04, 1 - qDrain), color: colBarra, op: 1 });
      o.barra.el.style.transform = 'none';

      // FX de impacto deterministas
      o.anillo.poner(t, 2.34, { x: 378, y: 626, r0: 48, r1: 245, dur: 0.38 });
      o.rayas.poner(t, 2.34, { x: 378, y: 626, r0: 95, r1: 255, largo: 38, dur: 0.30, modo: 'explosion' });
      o.particulas.poner(t, 2.34, { origen: { x: 378, y: 626 }, vel: [190, 410], vida: 0.55, g: 480, semilla: 511 });
    },
  });
}
