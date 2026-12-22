// Beat 02 — Papel 2D Cinético enriquecido (editorial_crema + cine16mm + Bricolage Grotesque / DM Serif Display italic).
// Escudo + interruptor BLOQUEO ON -> se apaga en «pero» -> cruz roja X + rayo + flechas -> banco + bomba ACCESO DIRECTO.
import {
  componerBeatPapel2D,
  crearInterruptor,
  crearBancoEdificio,
  crearRayoEnergia,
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
  crearCruzTachon,
  crearFlujoFlechas,
} from '../utileria/esteticaDemo.js';

const PALETA = {
  tinta: '#14121F',
  papel: '#FFFFFF',
  acento: '#E85D04',
  acentoSecundario: '#5B2EFF',
  alerta: '#E11D48',
  exito: '#19D46B',
  borde: '#14121F',
  esOscuro: false,
};

export function crearBeat02(beatCfg = {}, { anclas } = {}) {
  return componerBeatPapel2D({
    numero: 2,
    id: 'beat_02',
    anclas,
    semilla: 522,
    fondo: '#FBF6EE',
    velos: { color: '#FBF6EE', opacidadSup: 0.72, altoSup: 215, yInf: 860, yInfPleno: 1020, opacidadInf: 0.72 },
    titular: {
      texto: 'CREES QUE alcanza',
      palabraAcento: 'alcanza',
      mayus: false,
      t0: 0.04,
      y: 122,
      fs: 54,
      fuente: "'Bricolage Grotesque', 'Montserrat', sans-serif",
      peso: 800,
      fuenteAcento: "'DM Serif Display', Georgia, serif",
      estiloAcento: 'italic',
      pesoAcento: 400,
      escalaAcento: 1.28,
      colorAcento: '#E11D48',
      relleno: '#14121F',
      trazo: 5,
      trazoColor: '#FFFFFF',
      sombra: { dx: 0, dy: 5, blur: 10, color: 'rgba(20,18,31,0.12)' },
    },
    bomba: {
      texto: 'ACCESO DIRECTO',
      fondo: '#E11D48',
      color: '#FFFFFF',
      y: 268,
      fs: 46,
      rotFinal: 2.5,
      t: 2.94,
    },
    subtitulos: {
      estilo: 'cristal_editorial',
      colorActivo: '#FFD166',
      fondoCristal: 'rgba(20,18,31,0.90)',
    },
    camara: {
      zoom: [1.0, 1.07],
      pan: [[-12, 6], [12, -6]],
      rot: [0.3, -0.3],
      punch: [{ t: 2.44, amp: 0.05 }, { t: 2.94, amp: 0.07 }],
      sacudidas: [[2.44, 0.22, 5.0]],
    },
    transicion: {
      entra: { tipo: 'X1', color: '#E85D04', dir: 'der' },
      sale: { tipo: 'X2', color: '#071022', dir: 'izq' },
    },
    construir({ capas }) {
      const base = construirBaseEditorial(capas, {
        colorBase: '#FBF6EE',
        colorGradienteFin: '#F1E8DA',
        colorHaloA: '#5B2EFF',
        colorHaloB: '#E11D48',
        colorLinea: 'rgba(20,18,31,0.08)',
        modoTrama: 'editorial',
        esOscuro: false,
        semilla: 522,
        etiquetaIndice: '02 · FALSO ESCUDO',
      });

      const escudo = crearEscudo(capas.heroe, { color: '#19D46B' });
      const interruptor = crearInterruptor(capas.heroe, { paleta: PALETA, etiqueta: 'ON' });
      const cruz = crearCruzTachon(capas.heroe, { tam: 210, color: '#E11D48', grosor: 22 });
      const flujo = crearFlujoFlechas(capas.heroe, { ancho: 210, alto: 150, color: '#E11D48' });
      const banco = crearBancoEdificio(capas.heroe, { paleta: PALETA, etiqueta: 'BANCO' });
      const rayo = crearRayoEnergia(capas.heroe, { paleta: PALETA, color: '#FFD166' });

      const tarjetaNota = crearTarjetaVidrio(capas.heroe, {
        ancho: 556,
        alto: 96,
        esOscuro: false,
        colorAcento: '#E11D48',
        padding: '14px 24px',
        htmlInterior: `
          <div style="display:flex;align-items:center;justify-content:space-between;height:100%">
            <div>
              <div class="b2-tag" style="font-family:${FUENTE_MONO};font-size:14px;font-weight:800;letter-spacing:0.1em;color:#19D46B">BLOQUEO DE PANTALLA</div>
              <div class="b2-sub" style="font-size:23px;font-weight:800;color:#14121F;margin-top:2px">Si está encendido no te salva</div>
            </div>
            <div class="b2-badge" style="padding:8px 14px;border-radius:12px;background:#19D46B;color:#14121F;font-family:${FUENTE_MONO};font-size:18px;font-weight:800;border:3px solid #14121F">ACTIVO</div>
          </div>
        `,
      });
      const elTag = tarjetaNota.el.querySelector('.b2-tag');
      const elSub = tarjetaNota.el.querySelector('.b2-sub');
      const elBadge = tarjetaNota.el.querySelector('.b2-badge');

      const anillo = crearAnillo(capas.frente, { color: '#E11D48', grosor: 7 });
      const rayas = crearRayas(capas.frente, { cantidad: 8, color: '#E11D48', grosor: 5 });
      const particulas = crearParticulas(capas.frente, 10, 'triangulo', { colores: ['#E11D48', '#FFD166', '#14121F'] });

      return { base, escudo, interruptor, cruz, flujo, banco, rayo, tarjetaNota, elTag, elSub, elBadge, anillo, rayas, particulas };
    },
    render(o, t, { progreso }) {
      o.base.actualizar(t, progreso);

      const qEntra = tramo(t, 0.04, 0.36, ease.back);
      const qOff = tramo(t, 1.68, 2.02, ease.inOut);
      const qCruz = tramo(t, 2.44, 2.74, ease.out);
      const qFlujo = tramo(t, 2.52, 2.94, ease.out);
      const qBanco = tramo(t, 2.30, 2.86, ease.back);
      const qRayo = tramo(t, 2.40, 2.66, ease.back);
      const flote = respirarSutil(t, 2.4, 4);

      // Escudo a la izquierda (enérgico en Fase A, atenuado al caer bloqueo)
      const sacudidaEsc = t >= 1.68 && t < 2.05 ? Math.sin((t - 1.68) * 52) * 7 * (1 - (t - 1.68) / 0.37) : 0;
      o.escudo.poner({
        x: 192 + sacudidaEsc,
        y: 506 + flote,
        s: mezcla(0.86, 0.96, qEntra) * mezcla(1, 0.88, qCruz),
        r: mezcla(-3, -7, qCruz),
        op: mezcla(1, 0.56, qCruz),
      });

      // Interruptor justo bajo el escudo (ON -> OFF en «pero» @1.68)
      o.interruptor.ponerEstado(1 - qOff);
      o.interruptor.poner({
        x: 192,
        y: 668,
        s: 0.78 * mezcla(0.7, 1.0, qEntra),
        r: 0,
        op: qEntra,
      });

      // Cruz roja X trazándose encima del escudo
      o.cruz.progreso(qCruz);
      o.cruz.poner({ x: 192, y: 506, s: 0.96, r: 0, op: qCruz > 0.01 ? 1 : 0 });

      // Flujo de flechas animadas hacia el banco
      o.flujo.fluir(t);
      o.flujo.poner({
        x: 344,
        y: 526,
        s: mezcla(0.58, 0.84, qFlujo),
        r: 0,
        op: qFlujo,
      });

      // Rayo de intrusión arriba de las flechas
      o.rayo.poner({
        x: 356,
        y: 392 + Math.sin(t * 14) * (t > 2.4 ? 4 : 0),
        s: mezcla(0.1, 0.38, qRayo),
        r: 12,
        op: qRayo,
      });

      // Edificio bancario a la derecha (fantasma al inicio, protagonista cuando atacan)
      o.banco.poner({
        x: 548,
        y: 536 - flote * 0.7,
        s: mezcla(0.70, 0.84, qBanco),
        r: mezcla(3, 0, qBanco),
        op: mezcla(0.28, 1, qBanco),
      });

      // Tarjeta editorial inferior
      const vencido = t >= 1.68;
      o.tarjetaNota.poner({
        x: 360,
        y: 778,
        s: mezcla(0.92, 1.0, qEntra),
        op: lim(qEntra * 1.3),
      });
      o.tarjetaNota.ponerBarrido(tramo(t, 2.95, 4.1, ease.inOut));
      o.elTag.style.color = vencido ? '#E11D48' : '#15803D';
      o.elTag.textContent = vencido ? 'SIN SEGUNDA BARRERA' : 'BLOQUEO DE PANTALLA';
      o.elSub.textContent = vencido ? 'Entran directo a tus apps' : 'Crees que eso te protege';
      o.elBadge.style.background = vencido ? '#E11D48' : '#19D46B';
      o.elBadge.style.color = vencido ? '#FFFFFF' : '#14121F';
      o.elBadge.textContent = vencido ? 'ABIERTO' : 'ACTIVO';

      // Pulsos de alerta en Fase B y C
      o.anillo.poner(t, 2.44, { x: 192, y: 506, r0: 45, r1: 210, dur: 0.36 });
      if (t >= 3.4) {
        const tPulso = 3.4 + Math.floor((t - 3.4) / 0.85) * 0.85;
        o.anillo.poner(t, tPulso, { x: 536, y: 536, r0: 80, r1: 220, dur: 0.55, col: '#E11D48' });
      }
      o.rayas.poner(t, 2.94, { x: 536, y: 526, r0: 90, r1: 230, largo: 32, dur: 0.28, modo: 'explosion' });
      o.particulas.poner(t, 2.44, { origen: { x: 192, y: 506 }, vel: [160, 340], vida: 0.50, g: 520, semilla: 522 });
    },
  });
}
