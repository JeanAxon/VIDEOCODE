// Beat 02 — "LA PUERTA GRIS" · Acto 1 Gancho (bucle abierto).
// Secuencia cinematográfica multi-fase:
// Fase A: Skyline animado de Silicon Valley (3 torres de cristal subiendo escalonadamente con
//         reflejos diagonales en los vidrios) + marcador rojo dibujando X gigante que rompe
//         las torres en 6 fragmentos cayendo con gravedad.
// Fase B/C: Puerta metálica gris con haz de linterna cónico barriendo la superficie, cerradura
//           SVG dorada haciendo zoom y 3 signos "?" naciendo desde la cerradura en espiral.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearRecorteImagen, objeto, ease, tramo, mezcla, lim, FUENTE,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

function crearTorreCristal(padre, { w, h, color, idClip }) {
  const filas = Math.floor((h - 36) / 28);
  const cols = Math.max(2, Math.floor((w - 22) / 26));
  let ventanas = '';
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < cols; c++) {
      ventanas += `<rect x="${12 + c * 26}" y="${18 + f * 28}" width="18" height="18" rx="3" fill="rgba(255,255,255,0.42)"/>`;
    }
  }
  const html = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:hidden">
    <defs>
      <clipPath id="${idClip}">
        <rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="10"/>
      </clipPath>
    </defs>
    <rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="10" fill="${color}" stroke="${C.tinta}" stroke-width="5"/>
    <g clip-path="url(#${idClip})">
      ${ventanas}
      <polygon class="reflejo" points="-40,0 -10,0 -60,${h} -90,${h}" fill="rgba(255,255,255,0.58)"/>
    </g>
    <rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="10" fill="none" stroke="${C.tinta}" stroke-width="5"/>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 8 });
  const ref = obj.el.querySelector('.reflejo');
  obj.barrerReflejo = (p) => {
    if (!ref) return;
    const dx = mezcla(0, w + 140, lim(p));
    ref.setAttribute('transform', `translate(${dx.toFixed(1)} 0)`);
  };
  return obj;
}

export const beat02 = crearBeat(2, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.tinta });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.gris, n: 7 });

    // Capa medio: Base + 3 torres de cristal de Silicon Valley + 6 fragmentos de ruptura
    const baseSkyline = objeto(capas.medio, `<svg width="450" height="58" viewBox="0 0 450 58" style="display:block">
      <rect x="6" y="6" width="438" height="46" rx="14" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="225" y="36" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" letter-spacing="2" fill="${C.tinta}">SILICON VALLEY</text>
    </svg>`, 450, 58, { sombra: 6 });

    const torreIzq = crearTorreCristal(capas.medio, { w: 102, h: 205, color: '#9FC5E8', idClip: 'b2t1' });
    const torreCen = crearTorreCristal(capas.medio, { w: 122, h: 270, color: '#6FA8DC', idClip: 'b2t2' });
    const torreDer = crearTorreCristal(capas.medio, { w: 98, h: 185, color: '#B4D3EE', idClip: 'b2t3' });

    const fragmentos = Array.from({ length: 6 }, (_, i) => {
      const col = i % 3 === 0 ? '#6FA8DC' : i % 3 === 1 ? '#9FC5E8' : '#E2EEF8';
      const pts = i % 2 === 0 ? '4,6 54,14 44,54 8,44' : '12,4 58,20 38,56 4,38';
      return objeto(capas.medio, `<svg width="62" height="62" viewBox="0 0 62 62" style="display:block">
        <polygon points="${pts}" fill="${col}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
      </svg>`, 62, 62, { sombra: 4 });
    });

    // Capa héroe: Puerta gris + haz de linterna cónico barriendo la puerta
    const puerta = crearRecorteImagen(capas.heroe, {
      archivo: 'puerta_servicios_sociales.jpg',
      w: 306,
      h: 376,
      etiqueta: 'MOUNTAIN VIEW',
      filtro: 'saturate(0.28) contrast(1.16) brightness(0.9)',
    });

    const hazLinterna = objeto(capas.heroe, `<svg width="420" height="390" viewBox="0 0 420 390" style="display:block;overflow:visible">
      <defs>
        <linearGradient id="b2Haz" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="${C.amarillo}" stop-opacity="0.58"/>
          <stop offset="75%" stop-color="${C.amarillo}" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="${C.amarillo}" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <g class="cono-luz">
        <polygon points="210,16 365,375 55,375" fill="url(#b2Haz)"/>
        <circle cx="210" cy="18" r="14" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="4"/>
      </g>
    </svg>`, 420, 390, { sombra: 0 });
    const gCono = hazLinterna.el.querySelector('.cono-luz');
    hazLinterna.apuntar = (angDeg) => {
      if (gCono) gCono.setAttribute('transform', `rotate(${angDeg.toFixed(1)} 210 18)`);
    };

    // Capa frente: X gigante + marcador rojo + cerradura dorada + 3 signos "?" en espiral
    const equis = objeto(capas.frente, `<svg width="390" height="310" viewBox="0 0 390 310" style="display:block;overflow:visible">
      <line class="x1" x1="36" y1="28" x2="354" y2="282" stroke="${C.rojo}" stroke-width="24" stroke-linecap="round" stroke-dasharray="420" stroke-dashoffset="420"/>
      <line class="x2" x1="354" y1="28" x2="36" y2="282" stroke="${C.rojo}" stroke-width="24" stroke-linecap="round" stroke-dasharray="420" stroke-dashoffset="420"/>
    </svg>`, 390, 310, { sombra: 0 });
    const l1 = equis.el.querySelector('.x1');
    const l2 = equis.el.querySelector('.x2');
    equis.trazar = (p1, p2) => {
      if (l1) l1.style.strokeDashoffset = String(420 * (1 - lim(p1)));
      if (l2) l2.style.strokeDashoffset = String(420 * (1 - lim(p2)));
    };

    const marcador = objeto(capas.frente, `<svg width="86" height="140" viewBox="0 0 86 140" style="display:block">
      <g transform="rotate(28 43 70)">
        <rect x="28" y="10" width="30" height="86" rx="8" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5"/>
        <rect x="33" y="96" width="20" height="16" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5"/>
        <polygon points="36,112 50,112 43,134" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="3.5"/>
      </g>
    </svg>`, 86, 140, { sombra: 5 });

    const cerradura = objeto(capas.frente, `<svg width="110" height="144" viewBox="0 0 110 144" style="display:block">
      <rect x="14" y="10" width="82" height="124" rx="22" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="24" y="20" width="62" height="104" rx="14" fill="#F4CF5B" stroke="${C.tinta}" stroke-width="3"/>
      <circle cx="55" cy="56" r="16" fill="${C.tinta}"/>
      <polygon points="46,66 64,66 70,108 40,108" fill="${C.tinta}"/>
      <circle cx="55" cy="56" r="6" fill="${C.amarillo}" class="brillo-llave"/>
    </svg>`, 110, 144, { sombra: 8 });

    const signos = [0, 1, 2].map(() =>
      objeto(capas.frente, `<div style="width:66px;height:66px;border-radius:50%;background:${C.tinta};border:4px solid ${C.blanco};color:${C.amarillo};font-family:${FUENTE};font-weight:900;font-size:38px;display:flex;align-items:center;justify-content:center">?</div>`, 66, 66, { sombra: 6 })
    );

    const anillo = crearAnillo(capas.frente, { color: C.tinta, grosor: 7 });
    return {
      particulas, baseSkyline, torreIzq, torreCen, torreDer, fragmentos,
      puerta, hazLinterna, equis, marcador, cerradura, signos, anillo,
    };
  },
  render(o, t, { tBomba, palabra, duracion }) {
    animarParticulas(o.particulas, t);
    const tNego = palabra('nego', 0.85);
    const tPuerta = palabra('puerta', 3.2);

    // Fase A: 3 torres de cristal suben escalonadamente con reflejos diagonales corriendo
    const qT1 = tramo(t, 0.06, 0.42, ease.back);
    const qT2 = tramo(t, 0.16, 0.54, ease.back);
    const qT3 = tramo(t, 0.26, 0.62, ease.back);
    const tQuiebre = Math.min(tPuerta - 0.55, tNego + 0.68);
    const dtQ = Math.max(0, t - tQuiebre);
    const opTorres = 1 - tramo(t, tQuiebre, tQuiebre + 0.24, ease.in);

    o.torreIzq.barrerReflejo(tramo(t, 0.35, 1.35, ease.inOut));
    o.torreCen.barrerReflejo(tramo(t, 0.45, 1.55, ease.inOut));
    o.torreDer.barrerReflejo(tramo(t, 0.55, 1.65, ease.inOut));

    o.baseSkyline.poner({ x: 360, y: 716 + dtQ * 220, s: 0.98, op: qT1 * opTorres });
    o.torreIzq.poner({ x: 222 - dtQ * 140, y: mezcla(760, 588, qT1) + dtQ * 260, s: 1, r: -dtQ * 35, op: qT1 * opTorres });
    o.torreCen.poner({ x: 360, y: mezcla(775, 555, qT2) + dtQ * 340, s: 1, r: dtQ * 18, op: qT2 * opTorres });
    o.torreDer.poner({ x: 496 + dtQ * 140, y: mezcla(760, 598, qT3) + dtQ * 280, s: 1, r: dtQ * 38, op: qT3 * opTorres });

    // Marcador rojo dibuja en vivo la X gigante sobre Silicon Valley
    const pX1 = tramo(t, tNego, tNego + 0.32, ease.out);
    const pX2 = tramo(t, tNego + 0.34, tNego + 0.66, ease.out);
    o.equis.trazar(pX1, pX2);
    const opX = 1 - tramo(t, tQuiebre + 0.12, tQuiebre + 0.38, ease.out);
    o.equis.poner({ x: 360, y: 565, s: 0.98 + tramo(t, tQuiebre - 0.05, tQuiebre + 0.1, ease.out) * 0.08, op: opX });

    // Posición de la punta del marcador siguiendo el trazo 1 y luego trazo 2
    let xMarc = 200;
    let yMarc = 435;
    let opMarc = 0;
    if (pX1 > 0 && pX1 < 1) {
      xMarc = mezcla(201, 519, pX1);
      yMarc = mezcla(438, 692, pX1);
      opMarc = 1;
    } else if (pX2 > 0 && pX2 < 1) {
      xMarc = mezcla(519, 201, pX2);
      yMarc = mezcla(438, 692, pX2);
      opMarc = 1;
    }
    o.marcador.poner({ x: xMarc + 26, y: yMarc - 48, s: 0.95, r: -10, op: opMarc });

    // 6 fragmentos de vidrio estallando en arcos parabólicos al romperse las torres
    const vFrags = [
      [-190, -240], [-95, -290], [15, -310], [120, -270], [205, -220], [-145, -180],
    ];
    o.fragmentos.forEach((fr, i) => {
      if (dtQ <= 0 || dtQ > 0.95) {
        fr.poner({ x: -100, y: -100, op: 0 });
        return;
      }
      const x0 = 240 + (i % 3) * 120;
      const y0 = 515 + Math.floor(i / 3) * 75;
      const [vx, vy] = vFrags[i];
      const x = x0 + vx * dtQ;
      const y = y0 + vy * dtQ + 920 * dtQ * dtQ;
      fr.poner({ x, y, s: 1 - dtQ * 0.35, r: (i % 2 ? 1 : -1) * dtQ * 340, op: 1 - tramo(dtQ, 0.55, 0.92, ease.out) });
    });

    // Fase B/C: Entra la puerta gris + haz de linterna cónico barriendo de lado a lado
    const qPuerta = tramo(t, tPuerta - 0.18, tPuerta + 0.34, ease.back);
    const zoomP = 0.93 + tramo(t, tPuerta, duracion, ease.out) * 0.08;
    o.puerta.poner({
      x: 360,
      y: mezcla(835, 580, qPuerta),
      s: zoomP,
      r: mezcla(5, -1.2, qPuerta),
      op: qPuerta,
    });

    const pBarrido = tramo(t, tPuerta + 0.1, duracion, ease.linear);
    const angHaz = Math.sin(pBarrido * Math.PI * 2.4) * 28;
    o.hazLinterna.apuntar(angHaz);
    o.hazLinterna.poner({ x: 360, y: 575, s: 1, op: qPuerta * 0.9 });

    // Cerradura dorada hace zoom desde el lateral de la puerta hacia protagonismo en tBomba
    const qCerr = tramo(t, tPuerta + 0.35, tBomba + 0.18, ease.back);
    const pZoomC = tramo(t, tBomba - 0.35, tBomba + 0.28, ease.back);
    const xCerr = mezcla(462, 360, pZoomC);
    const yCerr = mezcla(602, 588, pZoomC);
    const sCerr = mezcla(0.42, 1.08, pZoomC) * qCerr;
    o.cerradura.poner({ x: xCerr, y: yCerr, s: Math.max(0.01, sCerr), r: mezcla(8, 0, pZoomC), op: qCerr });

    // 3 signos "?" nacen desde la cerradura en espiral logarítmica
    o.signos.forEach((sg, i) => {
      const tIni = tBomba - 0.22 + i * 0.16;
      const pEsp = tramo(t, tIni, duracion - 0.05, ease.out);
      if (pEsp <= 0.01) {
        sg.poner({ x: -100, y: -100, op: 0 });
        return;
      }
      const ang0 = (i * Math.PI * 2) / 3 - Math.PI / 2;
      const ang = ang0 + pEsp * Math.PI * 1.45;
      const radio = mezcla(12, 172 + (i % 2) * 26, ease.out(pEsp));
      const x = lim((xCerr + Math.cos(ang) * radio) / 720) * 720;
      const y = Math.max(395, Math.min(765, yCerr + Math.sin(ang) * radio * 0.85));
      sg.poner({
        x,
        y,
        s: mezcla(0.25, 0.96, ease.back(lim(pEsp * 2.4))),
        r: (i % 2 ? 1 : -1) * (1 - pEsp) * 35,
        op: lim(pEsp * 4),
      });
    });

    o.anillo.poner(t, tBomba, { x: xCerr, y: yCerr, r0: 45, r1: 240, dur: 0.38, col: C.oro });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.06],
    rot: [-0.3, 0.35],
    punch: [{ t: tBomba, amp: 0.075 }],
    sacudidas: [[tBomba, 0.14, 7]],
  }),
});
