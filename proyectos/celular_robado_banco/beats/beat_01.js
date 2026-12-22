// beat_01 — «CELULAR ROBADO» · Acto 1 Gancho (Frame 0 PORTADA scroll-stopper 100 %).
// Portada (0.0–0.95 s): smartphone desbloqueado con halo rojo/ámbar, candado abierto y cinta DESBLOQUEADO.
// Fase A/B/C: arrebato lateral, saldo cayendo de $4,850 a $0 en vivo, vibración y alerta CUENTA VACIADA.
import {
  ease,
  tramo,
  mezcla,
  llegadaConPeso,
  respirarSutil,
  crearAnillo,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CEL,
  PALETA_POR_BEAT,
  transicionBeatNumero,
  poblarFondoCelular,
  grupoPapel,
  ponerGrupo,
  sombraPapel,
  textoSvg,
  svgEl,
  dibujarSmartphone,
  dibujarCandadoEscudo,
  dibujarTarjetaAlerta,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarPortadaScrollStopper(padre) {
  const g = grupoPapel(padre, 360, 585);
  svgEl('circle', { cx: 0, cy: -12, r: 238, fill: '#351019', opacity: '0.92' }, g);
  svgEl('circle', { cx: 0, cy: -12, r: 214, fill: 'none', stroke: C_CEL.rojo, 'stroke-width': 6, 'stroke-dasharray': '18 12', opacity: '0.88' }, g);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.35;
    svgEl('line', {
      x1: (Math.cos(a) * 150).toFixed(1),
      y1: (-12 + Math.sin(a) * 150).toFixed(1),
      x2: (Math.cos(a) * 255).toFixed(1),
      y2: (-12 + Math.sin(a) * 255).toFixed(1),
      stroke: C_CEL.ambar,
      'stroke-width': 6.5,
      'stroke-linecap': 'round',
      opacity: '0.72',
    }, g);
  }
  const gTel = svgEl('g', { transform: 'translate(0, -18) rotate(-5) scale(0.95)' }, g);
  dibujarSmartphone(gTel, { estado: 'app', saldoTexto: '$4,850', colorAcento: C_CEL.rojo, bordeColor: C_CEL.ambar });

  const gCand = svgEl('g', { transform: 'translate(122, -135) rotate(12)' }, g);
  dibujarCandadoEscudo(gCand, { color: C_CEL.rojo, s: 0.92, abierto: true });

  sombraPapel(g, -236, 132, 472, 74, 16, 6, 8);
  svgEl('rect', { x: -236, y: 132, width: 472, height: 74, rx: 16, fill: C_CEL.ambar, stroke: C_CEL.tinta, 'stroke-width': 6 }, g);
  textoSvg(g, 'DESBLOQUEADO', { x: 0, y: 182, fs: 40, color: C_CEL.tinta });
  return g;
}

export const beat01 = montarBeatPlanoSecuencia({
  numero: 1,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[1].fondo,
  velos: { color: C_CEL.nocheFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'CELULAR ROBADO',
    palabraAcento: 'ROBADO',
    colorAcento: C_CEL.rojo,
    relleno: C_CEL.blanco,
    trazoColor: '#05070C',
    t0: 0,
  },
  bomba: {
    texto: 'EN MINUTOS',
    fondo: C_CEL.rojo,
    color: C_CEL.blanco,
  },
  transicion: transicionBeatNumero(1),
  camara(t, { tBomba }) {
    const zPush = tramo(t, 3.6, 6.2, ease.out);
    return {
      zoom: [1.0, 1.0 + 0.08 * zPush],
      rot: [0.3, -0.6],
      punch: [
        { t: 0.95, amp: 0.06 },
        { t: tBomba, amp: 0.08 },
      ],
      sacudidas: [
        [3.02, 0.14, 7],
        [tBomba, 0.16, 9],
      ],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCelular(capas, 1, { semilla: 101 });

    // Estelas de arrebato en capa medio
    const gEstela = grupoPapel(capas.medio, 360, 585);
    for (let i = 0; i < 5; i += 1) {
      svgEl('rect', {
        x: -290 + i * 24,
        y: -140 + i * 66,
        width: 220 - i * 18,
        height: 12,
        rx: 6,
        fill: i % 2 === 0 ? C_CEL.rojo : C_CEL.ambar,
        opacity: '0.55',
      }, gEstela);
    }

    // Smartphone héroe con saldo vivo que se desploma
    const gTel = grupoPapel(capas.heroe, 360, 595);
    const tel = dibujarSmartphone(gTel, {
      estado: 'app',
      saldoTexto: '$4,850',
      etiquetaTop: 'BANCO MÓVIL',
      colorAcento: C_CEL.verde,
    });

    // Candado abierto flotando sobre la esquina del teléfono
    const gCand = grupoPapel(capas.frente, 505, 455);
    dibujarCandadoEscudo(gCand, { color: C_CEL.rojo, s: 0.88, abierto: true });

    // Tarjeta de alerta inferior
    const gAlerta = grupoPapel(capas.frente, 360, 760);
    dibujarTarjetaAlerta(gAlerta, { titulo: 'TRANSFERENCIA SALIENTE', valor: '-$4,850.00', color: C_CEL.rojo, ancho: 430 });

    // Portada visible en Frame 0
    const portada = armarPortadaScrollStopper(capas.frente);
    const anillo = crearAnillo(capas.heroe, { color: C_CEL.rojo, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, gEstela, gTel, tel, gCand, gAlerta, portada, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // Portada en Frame 0 -> sale en 0.85–1.15 s
    const qPortOut = tramo(t, 0.82, 1.15, ease.in);
    const pulsoPort = 1 + 0.028 * Math.sin(t * 9);
    ponerGrupo(o.portada, {
      x: 360,
      y: 585 - qPortOut * 45,
      s: pulsoPort * mezcla(1.0, 1.24, qPortOut),
      r: Math.sin(t * 5) * 1.4,
      op: 1 - qPortOut,
    });

    const qRelato = tramo(t, 0.90, 1.22, ease.out);
    const qArrebato = llegadaConPeso(tramo(t, 1.05, 1.65, ease.lineal), 0.14);
    const vib = t > 2.8 ? Math.sin(t * 28) * 3.5 * (1 - tramo(t, 4.4, 5.2, ease.out)) : 0;

    ponerGrupo(o.gEstela, {
      x: mezcla(210, 410, tramo(t, 1.0, 4.2, ease.out)) + Math.sin(t * 4) * 16,
      y: 590,
      op: qRelato * (0.75 - 0.3 * tramo(t, 4.5, 6.2, ease.out)),
    });

    const resp = respirarSutil(t, 2.2, 1);
    ponerGrupo(o.gTel, {
      x: mezcla(180, 345, qArrebato) + vib,
      y: 588 + resp * 7,
      s: mezcla(0.84, 0.98, qArrebato),
      r: mezcla(-14, -3, qArrebato) + Math.sin(t * 2.4) * 2.2,
      op: qRelato,
    });

    // Drenado real de saldo entre t = 2.4 s y 5.5 s
    const qVacio = tramo(t, 2.35, 5.55, ease.inOut);
    const monto = Math.max(0, Math.round(mezcla(4850, 0, qVacio)));
    if (o.tel.textoSaldo) {
      o.tel.textoSaldo.textContent = `$${monto.toLocaleString('en-US')}`;
      o.tel.textoSaldo.setAttribute('fill', qVacio > 0.55 ? C_CEL.rojo : C_CEL.blanco);
    }
    if (o.tel.barraSaldo) {
      const wBarra = Math.max(6, (236 - 84) * (1 - qVacio));
      o.tel.barraSaldo.setAttribute('width', wBarra.toFixed(1));
      o.tel.barraSaldo.setAttribute('fill', qVacio > 0.55 ? C_CEL.rojo : C_CEL.verde);
    }

    const qCand = llegadaConPeso(tramo(t, 2.1, 2.65, ease.lineal), 0.16);
    ponerGrupo(o.gCand, {
      x: 505 + Math.sin(t * 3.1) * 8,
      y: mezcla(320, 452, qCand) + Math.cos(t * 2.8) * 7,
      s: mezcla(0.4, 1.0, qCand),
      r: 10 + Math.sin(t * 4.2) * 5,
      op: qRelato * tramo(t, 2.0, 2.25, ease.out),
    });

    const qAl = llegadaConPeso(tramo(t, 4.15, 4.7, ease.lineal), 0.15);
    ponerGrupo(o.gAlerta, {
      x: 360 + Math.sin(t * 6.5) * 4,
      y: mezcla(865, 742, qAl),
      s: mezcla(0.65, 1.0, qAl),
      r: Math.sin(t * 3.6) * 1.4,
      op: tramo(t, 4.10, 4.30, ease.out),
    });

    o.anillo.poner(t, 3.05, { x: 345, y: 585, r0: 60, r1: 265, dur: 0.52, col: C_CEL.rojo });
    o.fx.flash(t / duracion, { inicio: 3.05 / duracion, duracion: 0.035, color: '#FFE4E0' });
  },
});
