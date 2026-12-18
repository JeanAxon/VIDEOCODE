// Beat 04 — "SOBREVIVIR" · Acto 2 Origen.
// Secuencia cinematográfica multi-fase:
// Fase A: Apartamento subsidiado con 6 ventanas encendiéndose/apagándose y tarjeta de reloj
//         marcando la tarde (5:00 PM → 8:00 PM) con manecillas girando en vivo.
// Fase B/C: Escena real de supermercado con estanterías de fondo, cubo de agua, piso con
//           5 manchas de polvo + 5 nubes de polvo que se levantan al pasar la escoba articulada
//           barriendo ida y vuelta, y 5 brillos apareciendo donde ya limpió.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearRecorteImagen, objeto, ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

export const beat04 = crearBeat(4, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.oro });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.oro, n: 7 });

    // Fase A (capa medio): Apartamento subsidiado con 6 ventanas dinámicas + Tarjeta reloj 5PM→8PM
    const vCoords = [
      [34, 46], [102, 46], [170, 46],
      [34, 114], [102, 114], [170, 114],
    ];
    const vSvg = vCoords.map(([x, y], i) =>
      `<rect class="ven-ap" data-i="${i}" x="${x}" y="${y}" width="46" height="48" rx="6" fill="#475569" stroke="${C.tinta}" stroke-width="4"/>`
    ).join('');
    const apto = objeto(capas.medio, `<svg width="250" height="278" viewBox="0 0 250 278" style="display:block">
      <rect x="12" y="16" width="226" height="248" rx="16" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="4" y="8" width="242" height="22" rx="8" fill="#8C6D4F" stroke="${C.tinta}" stroke-width="5"/>
      ${vSvg}
      <rect x="94" y="188" width="62" height="76" rx="6" fill="#6F533B" stroke="${C.tinta}" stroke-width="4"/>
      <circle cx="144" cy="228" r="4" fill="${C.oro}"/>
      <text x="125" y="180" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="14" letter-spacing="1.2" fill="${C.gris}">SUBSIDIO ESTATAL</text>
    </svg>`, 250, 278, { sombra: 8 });
    const ventanasAp = Array.from(apto.el.querySelectorAll('.ven-ap'));
    apto.actualizarVentanas = (t) => {
      ventanasAp.forEach((v, i) => {
        const fase = Math.floor(t * 2.2 + i * 0.7) % 3;
        const enc = fase !== 0;
        v.setAttribute('fill', enc ? '#FFE17D' : '#475569');
      });
    };

    const reloj = objeto(capas.medio, `<svg width="224" height="252" viewBox="0 0 224 252" style="display:block">
      <rect x="8" y="8" width="208" height="236" rx="20" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6"/>
      <text x="112" y="38" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="16" letter-spacing="1.4" fill="${C.gris}">CADA TARDE</text>
      <circle cx="112" cy="116" r="64" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
      <line x1="112" y1="60" x2="112" y2="70" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round"/>
      <line x1="168" y1="116" x2="158" y2="116" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round"/>
      <line x1="112" y1="172" x2="112" y2="162" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round"/>
      <line x1="56" y1="116" x2="66" y2="116" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round"/>
      <line class="man-hora" x1="112" y1="116" x2="112" y2="82" stroke="${C.tinta}" stroke-width="7" stroke-linecap="round"/>
      <line class="man-min" x1="112" y1="116" x2="112" y2="66" stroke="${C.rojo}" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="112" cy="116" r="6" fill="${C.tinta}"/>
      <rect x="34" y="194" width="156" height="34" rx="10" fill="${C.tinta}"/>
      <text class="hora-dig" x="112" y="218" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="20" fill="${C.amarillo}">5:00 PM</text>
    </svg>`, 224, 252, { sombra: 8 });
    const manHora = reloj.el.querySelector('.man-hora');
    const manMin = reloj.el.querySelector('.man-min');
    const horaDig = reloj.el.querySelector('.hora-dig');
    reloj.marcarTarde = (p) => {
      const q = lim(p);
      const minsTotales = Math.round(q * 180); // 5:00 PM → 8:00 PM
      const h = 5 + Math.floor(minsTotales / 60);
      const m = minsTotales % 60;
      const angH = (5 + q * 3) * 30;
      const angM = q * 3 * 360;
      if (manHora) manHora.setAttribute('transform', `rotate(${angH.toFixed(1)} 112 116)`);
      if (manMin) manMin.setAttribute('transform', `rotate(${angM.toFixed(1)} 112 116)`);
      if (horaDig) horaDig.textContent = `${h}:${String(m).padStart(2, '0')} PM`;
    };

    // Fase B/C (capa medio): Estanterías de supermercado + piso de baldosas
    const colsProd = [C.rojo, C.oro, C.verdeOsc, C.azulFb, '#D97706', '#64748B'];
    let filasEst = '';
    for (let f = 0; f < 3; f++) {
      const yB = 58 + f * 64;
      filasEst += `<rect x="18" y="${yB}" width="524" height="10" rx="4" fill="#64748B" stroke="${C.tinta}" stroke-width="3"/>`;
      for (let c = 0; c < 11; c++) {
        const wP = 28 + ((c + f) % 3) * 6;
        const hP = 32 + ((c * 2 + f) % 3) * 6;
        const col = colsProd[(c + f * 2) % colsProd.length];
        filasEst += `<rect x="${30 + c * 46}" y="${yB - hP}" width="${wP}" height="${hP}" rx="5" fill="${col}" stroke="${C.tinta}" stroke-width="3"/>`;
      }
    }
    const estanterias = objeto(capas.medio, `<svg width="560" height="236" viewBox="0 0 560 236" style="display:block">
      <rect x="6" y="6" width="548" height="224" rx="18" fill="#F2ECE1" stroke="${C.tinta}" stroke-width="6"/>
      ${filasEst}
      <rect x="170" y="198" width="220" height="26" rx="8" fill="${C.tinta}"/>
      <text x="280" y="216" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="14" letter-spacing="1.5" fill="${C.blanco}">PASILLO SUPERMERCADO</text>
    </svg>`, 560, 236, { sombra: 8 });

    const piso = objeto(capas.medio, `<svg width="564" height="68" viewBox="0 0 564 68" style="display:block">
      <rect x="6" y="12" width="552" height="44" rx="12" fill="#E6DAC4" stroke="${C.tinta}" stroke-width="5"/>
      <line x1="116" y1="14" x2="116" y2="54" stroke="rgba(26,26,26,0.22)" stroke-width="3"/>
      <line x1="228" y1="14" x2="228" y2="54" stroke="rgba(26,26,26,0.22)" stroke-width="3"/>
      <line x1="340" y1="14" x2="340" y2="54" stroke="rgba(26,26,26,0.22)" stroke-width="3"/>
      <line x1="452" y1="14" x2="452" y2="54" stroke="rgba(26,26,26,0.22)" stroke-width="3"/>
    </svg>`, 564, 68, { sombra: 6 });

    // Capa héroe: Retrato Jan compacto + Cubo de agua + 5 manchas de polvo
    const jan = crearRecorteImagen(capas.heroe, {
      archivo: 'jan_koum_joven.jpg',
      w: 158,
      h: 170,
      etiqueta: 'TURNO TARDE',
    });

    const cubo = objeto(capas.heroe, `<svg width="96" height="106" viewBox="0 0 96 106" style="display:block">
      <path d="M22 30 C22 10 74 10 74 30" fill="none" stroke="${C.tinta}" stroke-width="4.5"/>
      <ellipse cx="48" cy="34" rx="34" ry="10" fill="#7DD3FC" stroke="${C.tinta}" stroke-width="4"/>
      <path d="M14 34 L24 94 C25 99 71 99 72 94 L82 34 Z" fill="#2563EB" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="34" cy="30" r="8" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2.5"/>
      <circle cx="50" cy="26" r="10" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2.5"/>
      <circle cx="64" cy="31" r="7" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2.5"/>
    </svg>`, 96, 106, { sombra: 6 });

    const manchas = Array.from({ length: 5 }, () =>
      objeto(capas.heroe, `<svg width="54" height="26" viewBox="0 0 54 26">
        <ellipse cx="27" cy="14" rx="23" ry="9" fill="#7C6B59" opacity="0.88"/>
        <circle cx="15" cy="10" r="5" fill="#9A8875"/>
        <circle cx="38" cy="12" r="4" fill="#9A8875"/>
      </svg>`, 54, 26, { sombra: 0 })
    );

    // Capa frente: Escoba articulada (con cerdas flexibles) + 5 nubes de polvo + 5 brillos
    const escoba = objeto(capas.frente, `<svg width="144" height="256" viewBox="0 0 144 256" style="display:block;overflow:visible">
      <line x1="72" y1="10" x2="72" y2="174" stroke="#8A5A2B" stroke-width="13" stroke-linecap="round"/>
      <rect x="46" y="162" width="52" height="18" rx="6" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
      <g class="cerdas-esc">
        <path d="M36 178 L108 178 L128 244 L16 244 Z" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
        <line x1="52" y1="188" x2="44" y2="238" stroke="${C.tinta}" stroke-width="3.5"/>
        <line x1="72" y1="188" x2="72" y2="238" stroke="${C.tinta}" stroke-width="3.5"/>
        <line x1="92" y1="188" x2="100" y2="238" stroke="${C.tinta}" stroke-width="3.5"/>
      </g>
    </svg>`, 144, 256, { sombra: 6 });
    const gCerdas = escoba.el.querySelector('.cerdas-esc');
    escoba.flexionar = (skewDeg) => {
      if (gCerdas) gCerdas.setAttribute('transform', `translate(72 178) skewX(${skewDeg.toFixed(1)}) translate(-72 -178)`);
    };

    const nubesPolvo = Array.from({ length: 5 }, () =>
      objeto(capas.frente, `<svg width="56" height="42" viewBox="0 0 56 42">
        <circle cx="18" cy="24" r="11" fill="#C7B9A5" stroke="${C.tinta}" stroke-width="2.5"/>
        <circle cx="31" cy="18" r="13" fill="#DDD2C0" stroke="${C.tinta}" stroke-width="2.5"/>
        <circle cx="42" cy="25" r="9" fill="#C7B9A5" stroke="${C.tinta}" stroke-width="2.5"/>
      </svg>`, 56, 42, { sombra: 0 })
    );

    const brillos = Array.from({ length: 5 }, () =>
      objeto(capas.frente, `<svg width="34" height="34" viewBox="0 0 34 34">
        <path d="M17 2 L20.5 13.5 L32 17 L20.5 20.5 L17 32 L13.5 20.5 L2 17 L13.5 13.5 Z" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="2.5" stroke-linejoin="round"/>
      </svg>`, 34, 34, { sombra: 0 })
    );

    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 7 });
    return {
      particulas, apto, reloj, estanterias, piso, jan, cubo,
      manchas, escoba, nubesPolvo, brillos, anillo,
    };
  },
  render(o, t, { tBomba, palabra, duracion }) {
    animarParticulas(o.particulas, t);
    const tJan = palabra('jan', tBomba - 1.35);
    const tBarria = palabra('barria', tBomba - 0.85);

    // Fase A: Apartamento con ventanas vivas + reloj 5:00 PM → 8:00 PM
    const qEntA = tramo(t, 0.06, 0.44, ease.back);
    const qSaleA = tramo(t, tJan - 0.35, tJan + 0.08, ease.in);
    const opA = qEntA * (1 - qSaleA);
    o.apto.actualizarVentanas(t);
    o.apto.poner({
      x: mezcla(225, -180, qSaleA),
      y: 565,
      s: 0.96,
      r: mezcla(-2, -14, qSaleA),
      op: opA,
    });

    const pReloj = tramo(t, 0.35, Math.max(2.0, tJan - 0.15), ease.inOut);
    o.reloj.marcarTarde(pReloj);
    o.reloj.poner({
      x: mezcla(505, 860, qSaleA),
      y: 565,
      s: 0.96,
      r: mezcla(2, 16, qSaleA),
      op: tramo(t, 0.2, 0.56, ease.back) * (1 - qSaleA),
    });

    // Fase B/C: Escena de supermercado (estanterías + piso + cubo + Jan + escoba ida y vuelta)
    const qSuper = tramo(t, tJan - 0.05, tJan + 0.36, ease.back);
    o.estanterias.poner({ x: 360, y: mezcla(380, 524, qSuper), s: 0.98, op: qSuper });
    o.piso.poner({ x: 360, y: mezcla(830, 748, qSuper), s: 0.98, op: qSuper });
    o.jan.poner({ x: 158, y: 472, s: mezcla(0.5, 0.92, qSuper), r: -3.5, op: qSuper });
    o.cubo.poner({ x: 590, y: mezcla(835, 686, qSuper), s: 0.94, r: 2, op: qSuper });

    // Escoba barre ida y vuelta (izq → der → izq → der) limpiando las 5 manchas
    const tBarrIni = tBarria - 0.2;
    const tBarrDur = Math.max(2.0, duracion - tBarrIni - 0.12);
    const pBarr = tramo(t, tBarrIni, tBarrIni + tBarrDur, ease.linear);
    const qEsc = tramo(t, tBarrIni - 0.15, tBarrIni + 0.18, ease.back);

    // Trayectoria ida y vuelta de barrido real (cubre x 145..520)
    const ciclos = pBarr * 2.5; // 1.25 idas y vueltas
    const onda = -Math.cos(ciclos * Math.PI); // -1 → 1 → -1 → 1
    const velOnda = Math.sin(ciclos * Math.PI); // derivada para flexión de cerdas
    const xEsc = mezcla(145, 518, (onda + 1) * 0.5);
    o.escoba.flexionar(-velOnda * 18);
    o.escoba.poner({
      x: xEsc,
      y: 636 + Math.abs(velOnda) * 6,
      s: 0.92,
      r: velOnda * 16,
      op: qEsc,
    });

    // 5 manchas desaparecen en el instante exacto de la primera pasada de la escoba
    const xsMancha = [156, 240, 326, 412, 496];
    const tLimpieza = xsMancha.map((xm) => {
      const frac = lim((xm - 145) / (518 - 145));
      const ang = Math.acos(1 - 2 * frac); // primera ida: -cos(ciclos*PI) = 2*frac - 1
      const pNecesario = ang / (Math.PI * 2.5);
      return tBarrIni + pNecesario * tBarrDur;
    });

    o.manchas.forEach((m, i) => {
      const dtL = t - tLimpieza[i];
      const limpia = dtL > 0 ? lim(dtL / 0.14) : 0;
      m.poner({ x: xsMancha[i], y: 744, s: 1 - limpia * 0.85, op: qSuper * (1 - limpia) });
    });

    // Nubes de polvo se levantan en arco parabólico al barrerse cada mancha
    o.nubesPolvo.forEach((nube, i) => {
      const dt = t - tLimpieza[i];
      if (dt <= 0 || dt > 0.65) {
        nube.poner({ x: -100, y: -100, op: 0 });
        return;
      }
      const x = xsMancha[i] + 55 * dt;
      const y = 738 - 175 * dt + 210 * dt * dt;
      nube.poner({
        x,
        y,
        s: 0.55 + (dt / 0.65) * 0.85,
        r: dt * 110,
        op: (1 - dt / 0.65) * 0.9,
      });
    });

    // Brillos aparecen y rotan suavemente donde ya quedó limpio
    o.brillos.forEach((br, i) => {
      const dt = t - (tLimpieza[i] + 0.08);
      if (dt <= 0) {
        br.poner({ x: -100, y: -100, op: 0 });
        return;
      }
      const qB = lim(dt / 0.22);
      const pulso = 0.78 + 0.28 * Math.abs(Math.sin(dt * 4.5 + i));
      br.poner({
        x: xsMancha[i],
        y: 740 - (i % 2) * 10,
        s: ease.back(qB) * pulso,
        r: dt * 65 + i * 25,
        op: qB,
      });
    });

    o.anillo.poner(t, tBomba, { x: xEsc, y: 735, r0: 42, r1: 185, dur: 0.36, col: C.oro });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.05],
    rot: [-0.25, 0.3],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
});
