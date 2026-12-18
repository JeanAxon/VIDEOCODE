// utileria/ilustraciones.js — 20 props héroe de «Colcha de Parches» (SVG con sub-piezas animables).
import { objeto, hash01, ease, tramo, mezcla } from '@libreria/papel2d/index.js';
import { C, CELDAS, bordeDentado, crearParche, crearGrieta, crearAguja, crearInterrogante } from './colcha.js';
import { svgCiudadano } from './ciudadanos.js';

function svgPanel(x, y, w, h, fill, { rx = 14, stroke = C.tinta, sw = 5 } = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="rgba(28,27,37,0.16)" transform="translate(6,6)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}

function svgCorona(cx, cy, s = 1, id = '') {
  return `<g ${id ? `id="${id}"` : ''} transform="translate(${cx},${cy}) scale(${s})">
    <polygon points="-28,12 -22,-18 -8,-2 0,-24 8,-2 22,-18 28,12" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
    <rect x="-28" y="10" width="56" height="10" rx="3" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="4"/>
  </g>`;
}

function svgUrna(cx, cy, { w = 130, h = 110, fill = C.blanco, op = 0.92, id = '' } = {}) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  return `<g ${id ? `id="${id}"` : ''}>
    ${svgPanel(x, y, w, h, fill, { rx: 10 })}
    <rect x="${cx - 32}" y="${y + 10}" width="64" height="10" rx="4" fill="${C.tinta}"/>
    <rect x="${x + 14}" y="${y + 28}" width="${w - 28}" height="${h - 42}" rx="6" fill="${C.kraft}" opacity="${op === 1 ? 0.35 : 0.25}" stroke="${C.tinta}" stroke-width="3"/>
  </g>`;
}

function svgPapeleta(cx, cy, { rot = 0, color = C.blanco, check = true, id = '' } = {}) {
  return `<g ${id ? `id="${id}"` : ''} transform="translate(${cx},${cy}) rotate(${rot})">
    <rect x="-22" y="-28" width="44" height="56" rx="4" fill="${color}" stroke="${C.tinta}" stroke-width="4"/>
    <line x1="-12" y1="-10" x2="12" y2="-10" stroke="${C.tinta}" stroke-width="3" opacity="0.45"/>
    <line x1="-12" y1="2" x2="12" y2="2" stroke="${C.tinta}" stroke-width="3" opacity="0.45"/>
    ${check ? `<path d="M-8,14 L-1,21 L12,7" fill="none" stroke="${C.hiloVerde}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
  </g>`;
}

function setTransform(el, tx, ty, s = 1, rot = 0, op = 1) {
  if (!el) return;
  el.style.opacity = String(Math.max(0, Math.min(1, op)).toFixed(3));
  el.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`;
}

// 1. Beat 01: Colcha portada 600×480
export function crearColchaPortada(padre) {
  const w = 600, h = 480;
  const cw = 180, ch = 104, ox = 30, oy = 24;
  const parches = Array.from({ length: 9 }, (_, i) => {
    const col = i % 3, fila = Math.floor(i / 3);
    const px = ox + col * cw + 6, py = oy + fila * ch + 6;
    return `<g id="p1-parche-${i}" style="transform-origin:${px + 84}px ${py + 46}px">
      ${crearParche(px, py, cw - 12, ch - 12, CELDAS[i].colorParche, { semilla: i + 3, opacidad: 0.96 })}
      <text x="${px + 84}" y="${py + 52}" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="14" fill="${C.tinta}">${CELDAS[i].etiqueta}</text>
    </g>`;
  }).join('');
  const ints = Array.from({ length: 3 }, (_, i) => {
    const px = ox + i * cw + 6, py = oy + 3 * ch + 6;
    return `<g id="p1-int-${i}" style="transform-origin:${px + 84}px ${py + 46}px">
      <rect x="${px}" y="${py}" width="${cw - 12}" height="${ch - 12}" rx="10" fill="${C.papelCrema}" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="8 6"/>
      <text x="${px + 84}" y="${py + 62}" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="42" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="2">?</text>
    </g>`;
  }).join('');
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    ${svgPanel(16, 12, w - 32, h - 24, C.kraft, { rx: 18 })}
    <g id="p1-grieta" style="transform-origin:120px 76px">${crearGrieta(120, 76, { escala: 0.7, semilla: 5 })}</g>
    ${parches}${ints}
    ${crearAguja(510, 88, { escala: 1.5, id: 'p1-aguja' })}
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 8 });
  const pEls = Array.from({ length: 9 }, (_, i) => obj.el.querySelector(`#p1-parche-${i}`));
  const iEls = Array.from({ length: 3 }, (_, i) => obj.el.querySelector(`#p1-int-${i}`));
  const aguja = obj.el.querySelector('#p1-aguja');
  const grieta = obj.el.querySelector('#p1-grieta');
  return {
    obj,
    actualizar(t, { tBomba = 4.2 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      const res = Math.sin(t * 2.4) * 4;
      if (aguja) aguja.setAttribute('transform', `translate(${(510 + Math.sin(t * 2.5) * 14).toFixed(1)},${(88 + res).toFixed(1)}) rotate(${(12 + Math.sin(t * 3) * 14).toFixed(1)}) scale(1.5)`);
      pEls.forEach((el, i) => {
        const tIni = tBomba - 0.12 + i * 0.065;
        const q = tramo(t, tIni, tIni + 0.36, ease.in);
        const dx = (hash01(i * 17 + 2) - 0.5) * 420 * q;
        const dy = (-160 - 220 * hash01(i * 29 + 5)) * q;
        const rot = (hash01(i * 41 + 9) - 0.5) * 110 * q;
        setTransform(el, dx, dy, 1 - 0.25 * q, rot, 1 - q);
      });
      iEls.forEach((el, i) => {
        const q = tramo(t, tBomba, tBomba + 0.3, ease.in);
        setTransform(el, 0, 40 * q, 1 - 0.2 * q, 0, 1 - q);
      });
      const qG = tramo(t, tBomba + 0.1, tBomba + 0.45, ease.back);
      setTransform(grieta, 0, 0, 0.4 + 0.6 * qG, 0, qG);
    },
  };
}

// 2. Beat 02: Plaza del Jefe 560×430
export function crearPlazaJefe(padre) {
  const w = 560, h = 430;
  const gente = Array.from({ length: 6 }, (_, i) => {
    const gx = 90 + i * 76;
    const gy = 338 + (i % 2) * 14;
    return `<g id="p2-ciu-${i}" style="transform-origin:${gx}px ${gy}px">${svgCiudadano({ cx: gx, cy: gy, escala: 0.78, color: CELDAS[i].colorParche, accesorio: i % 2 ? 'sombrero' : 'ninguno' })}</g>`;
  }).join('');
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="280" cy="365" rx="250" ry="48" fill="${C.kraft}" stroke="${C.tinta}" stroke-width="5"/>
    <g id="p2-sombra" style="transform-origin:280px 330px"><ellipse cx="280" cy="340" rx="220" ry="38" fill="${C.tinta}" opacity="0.24"/></g>
    <rect x="210" y="210" width="140" height="100" rx="10" fill="${C.kraft}" stroke="${C.tinta}" stroke-width="5"/>
    <g id="p2-jefe" style="transform-origin:280px 180px">
      <polygon points="246,130 314,130 326,210 234,210" fill="${C.hiloRojo}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="280" cy="96" r="28" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="5"/>
      ${svgCorona(280, 56, 1.05, 'p2-corona')}
      <path d="M314,146 L390,175" stroke="${C.tinta}" stroke-width="8" stroke-linecap="round"/>
      <rect x="368" y="102" width="144" height="48" rx="12" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="440" y="133" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="20" fill="${C.hiloRojo}">YO DECIDO</text>
    </g>
    ${gente}
    <g id="p2-sello-ley" style="transform-origin:280px 260px">
      <rect x="224" y="232" width="112" height="52" rx="8" fill="${C.hiloRojo}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="280" y="266" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="26" fill="${C.blanco}">LEY</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const jefe = obj.el.querySelector('#p2-jefe');
  const sombra = obj.el.querySelector('#p2-sombra');
  const selloLey = obj.el.querySelector('#p2-sello-ley');
  const cius = Array.from({ length: 6 }, (_, i) => obj.el.querySelector(`#p2-ciu-${i}`));
  return {
    obj,
    actualizar(t, { tBomba = 2.0, tFrenar = 4.5, tLey = 6.2 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      const qJ = tramo(t, 0.2, Math.max(0.8, tBomba), ease.back);
      setTransform(jefe, 0, (1 - qJ) * 30, 0.72 + 0.28 * qJ, Math.sin(t * 2.2) * 1.2, 1);
      const qS = tramo(t, tBomba - 0.1, tBomba + 0.35, ease.out);
      setTransform(sombra, 0, 0, 0.4 + 0.75 * qS, 0, qS);
      const qL = tramo(t, tLey - 0.1, tLey + 0.2, ease.back);
      setTransform(selloLey, 0, (1 - qL) * -40, 1.4 - 0.4 * qL, -6, qL);
      cius.forEach((el, i) => {
        const qC = tramo(t, 0.1 + i * 0.08, 0.55 + i * 0.08, ease.out);
        const empujado = i === 3 ? tramo(t, tFrenar, tFrenar + 0.35, ease.out) * 14 : 0;
        const temblor = t > tBomba ? Math.sin(t * 14 + i) * 2.2 : Math.sin(t * 3 + i) * 2.5;
        setTransform(el, temblor, empujado + (1 - qC) * 25, 1, 0, qC);
      });
    },
  };
}

// 3. Beat 03: Asamblea 580×420
export function crearAsamblea(padre) {
  const w = 580, h = 420;
  const gente = Array.from({ length: 9 }, (_, i) => {
    const ang = Math.PI * (0.12 + (i / 8) * 0.76);
    const gx = 290 - Math.cos(ang) * 200;
    const gy = 250 + Math.sin(ang) * 95;
    const levanta = i < 6;
    return `<g id="p3-ciu-${i}" style="transform-origin:${gx}px ${gy}px">
      ${svgCiudadano({ cx: gx, cy: gy, escala: 0.76, color: CELDAS[i].colorParche, manoAlzada: levanta, accesorio: i % 3 === 0 ? 'panoleta' : 'ninguno' })}
    </g>`;
  }).join('');
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="290" cy="285" rx="260" ry="105" fill="${C.kraft}" stroke="${C.tinta}" stroke-width="5"/>
    <g id="p3-jefe-chico" style="transform-origin:290px 180px">
      <rect x="266" y="196" width="48" height="22" rx="4" fill="${C.papelCrema}" stroke="${C.tinta}" stroke-width="3.5"/>
      <polygon points="274,160 306,160 312,196 268,196" fill="${C.hiloRojo}" stroke="${C.tinta}" stroke-width="4"/>
      <circle cx="290" cy="142" r="14" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="4"/>
    </g>
    ${gente}
    <rect x="140" y="42" width="300" height="32" rx="16" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4"/>
    <rect id="p3-barra-verde" x="144" y="46" width="10" height="24" rx="12" fill="${C.hiloVerde}"/>
    <rect id="p3-barra-roja" x="372" y="46" width="64" height="24" rx="12" fill="${C.hiloRojo}" opacity="0.8"/>
    <text x="290" y="102" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="22" fill="${C.hiloVerde}">MAYORÍA</text>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const cius = Array.from({ length: 9 }, (_, i) => obj.el.querySelector(`#p3-ciu-${i}`));
  const jefe = obj.el.querySelector('#p3-jefe-chico');
  const bVerde = obj.el.querySelector('#p3-barra-verde');
  return {
    obj,
    actualizar(t, { tMano = 3.0, tBomba = 6.0 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      cius.forEach((el, i) => {
        const q = tramo(t, 0.1 + i * 0.07, 0.55 + i * 0.07, ease.back);
        const sube = i < 6 ? tramo(t, tMano + i * 0.1, tMano + 0.3 + i * 0.1, ease.back) : 0;
        const osc = Math.sin(t * 3.5 + i) * (t > tBomba ? 6 : 2.5);
        setTransform(el, 0, (1 - q) * 35 - sube * 10 + osc, 0.8 + 0.2 * q, 0, q);
      });
      const qJ = tramo(t, 0.3, 1.4, ease.out);
      setTransform(jefe, 0, 0, 1 - 0.25 * qJ, Math.sin(t * 2) * 2, 1);
      const qB = tramo(t, tMano, tBomba, ease.out);
      if (bVerde) bVerde.setAttribute('width', String((20 + 205 * qB).toFixed(1)));
    },
  };
}

// 4. Beat 04: Plaza Desbordada 580×420
export function crearPlazaDesbordada(padre) {
  const w = 580, h = 420;
  const gente = Array.from({ length: 14 }, (_, i) => {
    const ang = (i / 14) * Math.PI * 2;
    const rad = 55 + (i % 3) * 46;
    const gx = 290 + Math.cos(ang) * rad;
    const gy = 230 + Math.sin(ang) * (rad * 0.52);
    return `<g id="p4-ciu-${i}" style="transform-origin:${gx}px ${gy}px">${svgCiudadano({ cx: gx, cy: gy, escala: 0.65, color: CELDAS[i % 9].colorParche })}</g>`;
  }).join('');
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="290" cy="245" rx="200" ry="110" fill="${C.kraft}" stroke="${C.tinta}" stroke-width="5"/>
    ${gente}
    <g id="p4-reloj" style="transform-origin:105px 100px">
      <circle cx="105" cy="100" r="42" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
      <line x1="105" y1="100" x2="105" y2="74" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
      <line id="p4-aguja-reloj" x1="105" y1="100" x2="128" y2="100" stroke="${C.hiloRojo}" stroke-width="4" stroke-linecap="round"/>
    </g>
    <g id="p4-tachon" style="transform-origin:290px 230px">
      <line x1="150" y1="110" x2="430" y2="350" stroke="${C.hiloRojo}" stroke-width="18" stroke-linecap="round"/>
      <line x1="430" y1="110" x2="150" y2="350" stroke="${C.hiloRojo}" stroke-width="18" stroke-linecap="round"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const cius = Array.from({ length: 14 }, (_, i) => obj.el.querySelector(`#p4-ciu-${i}`));
  const tachon = obj.el.querySelector('#p4-tachon');
  const agujaReloj = obj.el.querySelector('#p4-aguja-reloj');
  return {
    obj,
    actualizar(t, { tBomba = 5.8 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      cius.forEach((el, i) => {
        const qIn = tramo(t, i * 0.14, 0.5 + i * 0.14, ease.back);
        const cae = i >= 9 ? tramo(t, tBomba - 1.2 + (i - 9) * 0.15, tBomba + 0.5, ease.in) : 0;
        const dx = (i % 2 === 0 ? 1 : -1) * cae * 75;
        const dy = cae * 95 + Math.sin(t * 4 + i) * 3;
        setTransform(el, dx, dy, qIn, cae * 25, qIn * (1 - cae * 0.6));
      });
      if (agujaReloj) {
        const ang = t * 4;
        agujaReloj.setAttribute('x2', String((105 + Math.cos(ang) * 24).toFixed(1)));
        agujaReloj.setAttribute('y2', String((100 + Math.sin(ang) * 24).toFixed(1)));
      }
      const qT = tramo(t, tBomba - 0.08, tBomba + 0.2, ease.back);
      setTransform(tachon, 0, 0, 1.35 - 0.35 * qT, 0, qT);
    },
  };
}

// 5. Beat 05: Hilos Representantes 580×430
export function crearHilosRepresentantes(padre) {
  const w = 580, h = 430;
  const reps = [130, 290, 450].map((rx, i) =>
    `<g id="p5-rep-${i}" style="transform-origin:${rx}px 100px">${svgCiudadano({ cx: rx, cy: 100, escala: 1.05, color: C.azulPueblo, accesorio: 'lentes' })}</g>`
  ).join('');
  const cius = [90, 175, 290, 405, 490].map((cx, i) =>
    `<g id="p5-ciu-${i}" style="transform-origin:${cx}px 330px">${svgCiudadano({ cx, cy: 330, escala: 0.78, color: CELDAS[i].colorParche, esTu: i === 2 })}</g>`
  ).join('');
  const hilos = [0, 1, 2, 3, 4].map((i) => {
    const x1 = [90, 175, 290, 405, 490][i];
    const x2 = [130, 130, 290, 450, 450][i];
    return `<path id="p5-hilo-${i}" d="M${x1},295 Q${(x1 + x2) / 2},205 ${x2},140" fill="none" stroke="${i === 2 ? C.dorado : C.azulPueblo}" stroke-width="${i === 2 ? 5.5 : 4}" stroke-dasharray="10 6"/>`;
  }).join('');
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    ${svgPanel(70, 128, 440, 28, C.kraft, { rx: 8 })}
    ${hilos}${reps}${cius}
    ${svgUrna(290, 240, { w: 80, h: 66, id: 'p5-urna' })}
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const hEls = [0, 1, 2, 3, 4].map((i) => obj.el.querySelector(`#p5-hilo-${i}`));
  const rEls = [0, 1, 2].map((i) => obj.el.querySelector(`#p5-rep-${i}`));
  return {
    obj,
    actualizar(t, { tBomba = 2.1 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      hEls.forEach((el, i) => {
        if (!el) return;
        const q = tramo(t, 0.3, Math.max(1.0, tBomba), ease.out);
        el.style.opacity = String(q.toFixed(3));
        el.style.strokeDashoffset = String((-t * 48 - i * 12).toFixed(1));
      });
      rEls.forEach((el, i) => {
        const s = 1 + 0.06 * Math.sin(t * 3 + i);
        setTransform(el, 0, Math.sin(t * 2.5 + i) * 4, s, 0, 1);
      });
    },
  };
}

// 6. Beat 06: Silla Trono 520×440
export function crearSillaTrono(padre) {
  const w = 520, h = 440;
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <g id="p6-cal" style="transform-origin:105px 150px">
      ${svgPanel(55, 85, 100, 120, C.blanco, { rx: 10 })}
      <rect x="55" y="85" width="100" height="30" rx="8" fill="${C.hiloRojo}" stroke="${C.tinta}" stroke-width="4.5"/>
      <line x1="75" y1="142" x2="135" y2="142" stroke="${C.tinta}" stroke-width="4" opacity="0.4"/>
      <line x1="75" y1="164" x2="125" y2="164" stroke="${C.tinta}" stroke-width="4" opacity="0.4"/>
    </g>
    <g id="p6-hoja" style="transform-origin:110px 90px">
      <rect x="70" y="100" width="76" height="86" rx="6" fill="${C.papelCrema}" stroke="${C.tinta}" stroke-width="3.5"/>
    </g>
    <g id="p6-trono" style="transform-origin:310px 330px">
      <path d="M235,120 L260,80 L310,60 L360,80 L385,120 L385,295 L235,295 Z" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="215" y="265" width="190" height="40" rx="8" fill="${C.hiloRojo}" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="235" y="305" width="24" height="75" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect x="361" y="305" width="24" height="75" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="4.5"/>
    </g>
    ${svgCiudadano({ cx: 310, cy: 230, escala: 1.25, color: C.azulPueblo, id: 'p6-rep' })}
    ${svgCorona(310, 136, 1.0, 'p6-corona')}
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const trono = obj.el.querySelector('#p6-trono');
  const corona = obj.el.querySelector('#p6-corona');
  const hoja = obj.el.querySelector('#p6-hoja');
  return {
    obj,
    actualizar(t, { tBomba = 5.5 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      const qT = tramo(t, 1.0, tBomba, ease.out);
      setTransform(trono, 0, 0, 0.72 + 0.34 * qT, 0, 1);
      const qC = tramo(t, tBomba - 0.15, tBomba + 0.25, ease.back);
      setTransform(corona, 0, (1 - qC) * -75, qC, Math.sin(t * 3) * 3, qC);
      const cicloH = (t * 0.9) % 1;
      setTransform(hoja, -cicloH * 65, -cicloH * 80 + Math.sin(t * 6) * 8, 1 - cicloH * 0.3, -cicloH * 45, 1 - cicloH);
    },
  };
}

// 7. Beat 07: Urna Calendario 560×430
export function crearUrnaCalendario(padre) {
  const w = 560, h = 430;
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <g id="p7-cal">
      ${svgPanel(60, 80, 145, 165, C.blanco, { rx: 12 })}
      <rect x="60" y="80" width="145" height="38" rx="10" fill="${C.hiloVerde}" stroke="${C.tinta}" stroke-width="4.5"/>
      <circle id="p7-circ" cx="145" cy="182" r="24" fill="none" stroke="${C.hiloVerde}" stroke-width="6" stroke-dasharray="155"/>
    </g>
    <g id="p7-papeleta" style="transform-origin:330px 115px">${svgPapeleta(330, 115)}</g>
    ${svgUrna(330, 255, { w: 150, h: 125 })}
    <g id="p7-relevo" style="transform-origin:475px 280px">
      ${svgCiudadano({ cx: 475, cy: 280, escala: 0.95, color: C.p3 })}
      ${svgCorona(475, 200, 0.72, 'p7-cor-relevo')}
    </g>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const pap = obj.el.querySelector('#p7-papeleta');
  const circ = obj.el.querySelector('#p7-circ');
  const rel = obj.el.querySelector('#p7-relevo');
  return {
    obj,
    actualizar(t, { tBomba = 1.6 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      const qC = tramo(t, Math.max(0.1, tBomba - 0.3), tBomba + 0.3, ease.out);
      if (circ) circ.style.strokeDashoffset = String((155 * (1 - qC)).toFixed(1));
      const cicloP = (t * 0.75) % 1;
      setTransform(pap, 0, cicloP * 88, 1 - cicloP * 0.15, Math.sin(t * 4) * 5, 1 - Math.max(0, (cicloP - 0.7) * 3.3));
      const qR = tramo(t, tBomba + 0.5, tBomba + 2.2, ease.out);
      setTransform(rel, (1 - qR) * 40, Math.sin(t * 3) * 4, 1, 0, 1);
    },
  };
}

// 8. Beat 08: Mano Única 540×440
export function crearManoUnica(padre) {
  const w = 540, h = 440;
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <g id="p8-mano" style="transform-origin:270px 210px">
      <rect x="170" y="135" width="200" height="145" rx="45" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="5.5"/>
      <rect x="242" y="275" width="56" height="90" rx="14" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="5"/>
    </g>
    <g id="p8-obj-1" style="transform-origin:150px 100px">
      ${svgPanel(105, 58, 90, 82, C.p4, { rx: 8 })}
      <text x="150" y="106" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="16" fill="${C.tinta}">LEYES</text>
    </g>
    <g id="p8-obj-2" style="transform-origin:270px 88px">
      <polygon points="240,115 300,72 300,132 240,95" fill="${C.hiloRojo}" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
    </g>
    <g id="p8-obj-3" style="transform-origin:390px 105px">
      <rect x="355" y="70" width="66" height="36" rx="6" fill="${C.kraft}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect x="382" y="106" width="12" height="44" fill="${C.tinta}"/>
    </g>
    <g id="p8-critico" style="transform-origin:445px 340px">
      ${svgCiudadano({ cx: 445, cy: 350, escala: 0.68, color: C.p6 })}
      <path id="p8-campana" d="M405,372 L405,320 A40,40 0 0,1 485,320 L485,372 Z" fill="rgba(214,59,47,0.22)" stroke="${C.hiloRojo}" stroke-width="4.5"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const o1 = obj.el.querySelector('#p8-obj-1');
  const o2 = obj.el.querySelector('#p8-obj-2');
  const o3 = obj.el.querySelector('#p8-obj-3');
  const mano = obj.el.querySelector('#p8-mano');
  const camp = obj.el.querySelector('#p8-campana');
  return {
    obj,
    actualizar(t, { tBomba = 4.5 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      const q1 = tramo(t, 0.5, 1.1, ease.back);
      const q2 = tramo(t, 1.3, 1.9, ease.back);
      const q3 = tramo(t, 2.1, 2.7, ease.back);
      const cierre = tramo(t, tBomba - 0.1, tBomba + 0.25, ease.back);
      setTransform(o1, cierre * 28, cierre * 22, q1, 0, q1);
      setTransform(o2, 0, cierre * 24, q2, 0, q2);
      setTransform(o3, -cierre * 28, cierre * 22, q3, 0, q3);
      setTransform(mano, 0, Math.sin(t * 3) * 4, 1 - cierre * 0.08, 0, 1);
      const qCamp = tramo(t, 2.9, 3.6, ease.back);
      if (camp) camp.style.opacity = String(qCamp.toFixed(3));
    },
  };
}

// 9. Beat 09: Tres Poderes 580×440
export function crearTresPoderes(padre) {
  const w = 580, h = 440;
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <path id="p9-tri" d="M290,95 L135,315 L445,315 Z" fill="none" stroke="${C.hiloVerde}" stroke-width="5" stroke-dasharray="12 7"/>
    <g id="p9-ley" style="transform-origin:290px 95px">
      ${svgPanel(215, 48, 150, 82, C.p4, { rx: 12 })}
      <text x="290" y="96" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="22" fill="${C.tinta}">LEYES</text>
    </g>
    <g id="p9-eje" style="transform-origin:135px 315px">
      ${svgPanel(55, 274, 160, 82, C.p2, { rx: 12 })}
      <text x="135" y="322" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="20" fill="${C.tinta}">EJECUTAR</text>
    </g>
    <g id="p9-juz" style="transform-origin:445px 315px">
      ${svgPanel(365, 274, 160, 82, C.p3, { rx: 12 })}
      <text x="445" y="322" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="22" fill="${C.tinta}">JUZGAR</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const tri = obj.el.querySelector('#p9-tri');
  const ley = obj.el.querySelector('#p9-ley');
  const eje = obj.el.querySelector('#p9-eje');
  const juz = obj.el.querySelector('#p9-juz');
  return {
    obj,
    actualizar(t, { tBomba = 1.9 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      const sep = tramo(t, Math.max(0.2, tBomba - 0.15), tBomba + 0.45, ease.back);
      setTransform(ley, 0, (1 - sep) * 70 + Math.sin(t * 2.5) * 4, 0.8 + 0.2 * sep, 0, 1);
      setTransform(eje, (1 - sep) * 80, (1 - sep) * -45 + Math.sin(t * 2.5 + 1) * 4, 0.8 + 0.2 * sep, 0, 1);
      setTransform(juz, (1 - sep) * -80, (1 - sep) * -45 + Math.sin(t * 2.5 + 2) * 4, 0.8 + 0.2 * sep, 0, 1);
      if (tri) {
        tri.style.opacity = String(sep.toFixed(3));
        tri.style.strokeDashoffset = String((-t * 44).toFixed(1));
      }
    },
  };
}

// 10. Beat 10: Mayoría Aplasta 580×420
export function crearMayoriaAplasta(padre) {
  const w = 580, h = 420;
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <g id="p10-may" style="transform-origin:165px 250px">
      ${svgPanel(45, 110, 230, 210, C.p2, { rx: 16 })}
      <text x="160" y="155" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="24" fill="${C.tinta}">GANAMOS</text>
      ${svgCiudadano({ cx: 110, cy: 255, escala: 0.85, color: C.azulPueblo })}
      ${svgCiudadano({ cx: 165, cy: 250, escala: 0.92, color: C.azulPueblo })}
      ${svgCiudadano({ cx: 220, cy: 255, escala: 0.85, color: C.azulPueblo })}
    </g>
    <g id="p10-min" style="transform-origin:435px 305px">
      ${svgCiudadano({ cx: 410, cy: 315, escala: 0.72, color: C.p6 })}
      ${svgCiudadano({ cx: 465, cy: 315, escala: 0.72, color: C.p6 })}
    </g>
    <g id="p10-pap" style="transform-origin:435px 150px">${svgPapeleta(435, 150, { color: C.p2 })}</g>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const may = obj.el.querySelector('#p10-may');
  const min = obj.el.querySelector('#p10-min');
  const pap = obj.el.querySelector('#p10-pap');
  return {
    obj,
    actualizar(t, { tBomba = 2.3 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      const qB = tramo(t, tBomba - 0.1, tBomba + 0.35, ease.back);
      setTransform(may, qB * 24, 0, 1 + 0.1 * qB, 0, 1);
      const qP = tramo(t, tBomba + 0.3, tBomba + 1.0, ease.back);
      setTransform(pap, 0, qP * 85, 1.5 - 0.15 * qP, Math.sin(t * 2) * 3, 1);
      setTransform(min, 0, qP * 18, 1 - qP * 0.22, 0, 1);
    },
  };
}

// 11. Beat 11: Libro Derechos 540×440
export function crearLibroDerechos(padre) {
  const w = 540, h = 440;
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <g id="p11-libro" style="transform-origin:270px 150px">
      ${svgPanel(135, 68, 270, 156, C.p5, { rx: 14 })}
      <line x1="270" y1="68" x2="270" y2="224" stroke="${C.tinta}" stroke-width="5"/>
      <text x="202" y="150" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="18" fill="${C.tinta}">DERECHOS</text>
    </g>
    <g id="p11-esc-1" style="transform-origin:115px 315px">
      ${svgPanel(45, 274, 140, 74, C.p3, { rx: 14 })}
      <text x="115" y="318" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="16" fill="${C.tinta}">EXPRESAR</text>
    </g>
    <g id="p11-esc-2" style="transform-origin:270px 315px">
      ${svgPanel(200, 274, 140, 74, C.p2, { rx: 14 })}
      <text x="270" y="318" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="16" fill="${C.tinta}">PENSAR</text>
    </g>
    <g id="p11-esc-3" style="transform-origin:425px 315px">
      ${svgPanel(355, 274, 140, 74, C.p4, { rx: 14 })}
      <text x="425" y="318" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="16" fill="${C.tinta}">JUICIO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const libro = obj.el.querySelector('#p11-libro');
  const escs = [1, 2, 3].map((i) => obj.el.querySelector(`#p11-esc-${i}`));
  return {
    obj,
    actualizar(t, { tBomba = 1.5 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      const qL = tramo(t, 0.1, Math.max(0.9, tBomba), ease.back);
      setTransform(libro, 0, Math.sin(t * 2.2) * 4, 0.8 + 0.2 * qL, 0, 1);
      escs.forEach((el, i) => {
        const q = tramo(t, tBomba + 0.6 + i * 0.65, tBomba + 1.1 + i * 0.65, ease.back);
        setTransform(el, 0, (1 - q) * -55 + Math.sin(t * 3 + i) * 3, q, 0, q);
      });
    },
  };
}

// 12. Beat 12: Puerta con Cuerda 580×420
export function crearPuertaCuerda(padre) {
  const w = 580, h = 420;
  const fuera = [0, 1, 2, 3, 4].map((i) =>
    `<g id="p12-fuera-${i}" style="transform-origin:${100 + i * 48}px 305px">${svgCiudadano({ cx: 100 + i * 48, cy: 305, escala: 0.76, color: CELDAS[i + 3].colorParche, accesorio: i % 2 ? 'delantal' : 'panoleta' })}</g>`
  ).join('');
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    ${svgUrna(465, 225, { w: 120, h: 105 })}
    <line x1="340" y1="80" x2="340" y2="365" stroke="${C.tinta}" stroke-width="8"/>
    <path id="p12-cuerda" d="M340,210 Q210,235 60,210" fill="none" stroke="${C.hiloRojo}" stroke-width="8" stroke-linecap="round"/>
    ${svgCiudadano({ cx: 400, cy: 300, escala: 0.85, color: C.p2, accesorio: 'sombrero' })}
    ${fuera}
    <g id="p12-x" style="transform-origin:195px 255px">
      <line x1="145" y1="205" x2="245" y2="305" stroke="${C.hiloRojo}" stroke-width="14" stroke-linecap="round"/>
      <line x1="245" y1="205" x2="145" y2="305" stroke="${C.hiloRojo}" stroke-width="14" stroke-linecap="round"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const xEl = obj.el.querySelector('#p12-x');
  const fueras = [0, 1, 2, 3, 4].map((i) => obj.el.querySelector(`#p12-fuera-${i}`));
  return {
    obj,
    actualizar(t, { tBomba = 5.0 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      fueras.forEach((el, i) => {
        const empuje = Math.sin(t * 4 + i) * 7;
        setTransform(el, empuje, 0, 1, 0, 1);
      });
      const qX = tramo(t, tBomba - 0.1, tBomba + 0.2, ease.back);
      setTransform(xEl, 0, 0, 1.3 - 0.3 * qX, 0, qX);
    },
  };
}

// 13. Beat 13: Fila Urna (Un Voto) 580×420
export function crearFilaUrna(padre) {
  const w = 580, h = 420;
  const fila = [0, 1, 2, 3, 4].map((i) =>
    `<g id="p13-ciu-${i}" style="transform-origin:${90 + i * 74}px 290px">${svgCiudadano({ cx: 90 + i * 74, cy: 290, escala: 0.82, color: CELDAS[i].colorParche, accesorio: i % 2 ? 'casco' : 'panoleta' })}</g>`
  ).join('');
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    ${svgUrna(475, 260, { w: 120, h: 105 })}
    ${fila}
    <g id="p13-igual" style="transform-origin:290px 108px">
      ${svgPanel(220, 62, 140, 84, C.p6, { rx: 14 })}
      <text x="290" y="122" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="52" fill="${C.tinta}">=</text>
    </g>
    <g id="p13-pap" style="transform-origin:475px 140px">${svgPapeleta(475, 140)}</g>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const cius = [0, 1, 2, 3, 4].map((i) => obj.el.querySelector(`#p13-ciu-${i}`));
  const igual = obj.el.querySelector('#p13-igual');
  const pap = obj.el.querySelector('#p13-pap');
  return {
    obj,
    actualizar(t, { tBomba = 3.2 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      const qAv = tramo(t, 0.3, tBomba, ease.out);
      cius.forEach((el, i) => {
        setTransform(el, qAv * 35, Math.sin(t * 4 + i) * 4, 1, 0, 1);
      });
      const qIg = tramo(t, tBomba - 0.1, tBomba + 0.3, ease.back);
      setTransform(igual, 0, Math.sin(t * 2.5) * 4, 0.7 + 0.3 * qIg, 0, qIg);
      const cic = (t * 0.85) % 1;
      setTransform(pap, 0, cic * 80, 1, 0, 1 - Math.max(0, (cic - 0.7) * 3.3));
    },
  };
}

// 14. Beat 14: Urna Trampa 560×430
export function crearUrnaTrampa(padre) {
  const w = 560, h = 430;
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    ${svgUrna(280, 245, { w: 150, h: 125, fill: C.kraft, op: 1 })}
    <g id="p14-grieta" style="transform-origin:280px 245px">${crearGrieta(280, 245, { escala: 0.75, semilla: 14 })}</g>
    <g id="p14-sobre" style="transform-origin:115px 255px">
      ${svgPanel(60, 222, 110, 66, C.p5, { rx: 8 })}
      <text x="115" y="264" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="28" fill="${C.hiloVerde}">$</text>
    </g>
    <g id="p14-presion" style="transform-origin:435px 220px">
      ${svgCiudadano({ cx: 455, cy: 205, escala: 1.25, color: C.hiloRojo })}
      ${svgCiudadano({ cx: 395, cy: 270, escala: 0.78, color: C.p2 })}
    </g>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const grieta = obj.el.querySelector('#p14-grieta');
  const sobre = obj.el.querySelector('#p14-sobre');
  const presion = obj.el.querySelector('#p14-presion');
  return {
    obj,
    actualizar(t, { tBomba = 2.0 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      const qG = tramo(t, tBomba - 0.1, tBomba + 0.25, ease.back);
      setTransform(grieta, 0, 0, qG, 0, qG);
      const qS = tramo(t, 1.0, 2.4, ease.out);
      setTransform(sobre, qS * 65, Math.sin(t * 3) * 3, 1, -6, 1);
      setTransform(presion, Math.sin(t * 2.4) * 5, 0, 1, 0, 1);
    },
  };
}

// 15. Beat 15: Cabina Secreta 540×440
export function crearCabinaSecreta(padre) {
  const w = 540, h = 440;
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <g id="p15-cabina" style="transform-origin:165px 220px">
      ${svgPanel(85, 85, 160, 240, C.p7, { rx: 12 })}
      <rect id="p15-cortina" x="95" y="95" width="140" height="180" rx="8" fill="${C.azulPueblo}" stroke="${C.tinta}" stroke-width="4"/>
      <ellipse cx="145" cy="340" rx="14" ry="8" fill="${C.tinta}"/>
      <ellipse cx="185" cy="340" rx="14" ry="8" fill="${C.tinta}"/>
    </g>
    ${svgUrna(385, 250, { w: 125, h: 110, fill: C.blanco, op: 0.2 })}
    <g id="p15-arbitro" style="transform-origin:385px 125px">
      ${svgCiudadano({ cx: 385, cy: 130, escala: 0.9, color: '#CFD8DC', accesorio: 'gorra' })}
    </g>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const cort = obj.el.querySelector('#p15-cortina');
  const arb = obj.el.querySelector('#p15-arbitro');
  return {
    obj,
    actualizar(t, { tBomba = 1.6 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      const qC = tramo(t, 0.2, Math.max(1.0, tBomba), ease.out);
      if (cort) cort.setAttribute('width', String((35 + 105 * qC).toFixed(1)));
      setTransform(arb, 0, Math.sin(t * 3) * 5, 1, 0, 1);
    },
  };
}

// 16. Beat 16: Maletín Bajo Mesa 560×420
export function crearMaletinBajoMesa(padre) {
  const w = 560, h = 420;
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <rect x="65" y="185" width="430" height="26" rx="6" fill="${C.kraft}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="95" y="211" width="22" height="145" fill="${C.kraft}" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect x="443" y="211" width="22" height="145" fill="${C.kraft}" stroke="${C.tinta}" stroke-width="4.5"/>
    <g id="p16-maletin" style="transform-origin:280px 285px">
      ${svgPanel(225, 250, 110, 74, C.hiloRojo, { rx: 10 })}
      <text x="280" y="296" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="24" fill="${C.blanco}">$</text>
    </g>
    <g id="p16-docs" style="transform-origin:370px 140px">
      ${svgPanel(315, 108, 120, 72, C.blanco, { rx: 6 })}
      <text x="375" y="152" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="16" fill="${C.hiloRojo}">SECRETO</text>
    </g>
    <rect x="72" y="75" width="32" height="100" rx="16" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4"/>
    <rect id="p16-medidor" x="78" y="82" width="20" height="86" rx="10" fill="${C.hiloRojo}"/>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const mal = obj.el.querySelector('#p16-maletin');
  const med = obj.el.querySelector('#p16-medidor');
  return {
    obj,
    actualizar(t, { tBomba = 6.0 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      setTransform(mal, Math.sin(t * 2.6) * 55, Math.cos(t * 2.6) * 6, 1, Math.sin(t * 2.6) * 4, 1);
      const qM = tramo(t, 0.5, tBomba, ease.out);
      if (med) {
        const hh = 86 * (1 - 0.85 * qM);
        med.setAttribute('height', String(Math.max(8, hh).toFixed(1)));
        med.setAttribute('y', String((168 - Math.max(8, hh)).toFixed(1)));
      }
    },
  };
}

// 17. Beat 17: Cortina Luz 580×440
export function crearCortinaLuz(padre) {
  const w = 580, h = 440;
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <polygon id="p17-foco" points="290,45 100,360 480,360" fill="${C.p5}" opacity="0.58"/>
    <g id="p17-lupa" style="transform-origin:290px 235px">
      <circle cx="275" cy="220" r="64" fill="rgba(255,255,255,0.65)" stroke="${C.tinta}" stroke-width="7"/>
      <line x1="322" y1="267" x2="385" y2="330" stroke="${C.tinta}" stroke-width="12" stroke-linecap="round"/>
      <text x="275" y="230" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="22" fill="${C.hiloVerde}">LUZ</text>
    </g>
    <g id="p17-news" style="transform-origin:130px 280px">
      ${svgPanel(70, 235, 120, 92, C.blanco, { rx: 8 })}
      <text x="130" y="274" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="16" fill="${C.tinta}">NOTICIA</text>
    </g>
    <g id="p17-libro" style="transform-origin:450px 280px">
      ${svgPanel(390, 235, 120, 92, C.p8, { rx: 8 })}
      <text x="450" y="274" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="16" fill="${C.tinta}">CUENTAS</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const foco = obj.el.querySelector('#p17-foco');
  const lupa = obj.el.querySelector('#p17-lupa');
  return {
    obj,
    actualizar(t, { tBomba = 3.5 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      const qF = tramo(t, tBomba - 0.2, tBomba + 0.35, ease.out);
      if (foco) foco.setAttribute('opacity', String((0.25 + 0.48 * qF).toFixed(2)));
      setTransform(lupa, Math.sin(t * 2.4) * 20, Math.cos(t * 2.0) * 10, 0.95 + 0.08 * qF, 0, 1);
    },
  };
}

// 18. Beat 18: Pantallas Falsas 560×440
export function crearPantallasFalsas(padre) {
  const w = 560, h = 440;
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    ${svgUrna(280, 290, { w: 120, h: 100, fill: C.kraft })}
    <g id="p18-tel-1" style="transform-origin:125px 150px">
      ${svgPanel(75, 80, 100, 145, C.tinta, { rx: 14 })}
      <rect x="85" y="96" width="80" height="108" rx="8" fill="${C.hiloRojo}"/>
      <text x="125" y="156" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="18" fill="${C.blanco}">FALSO</text>
    </g>
    <g id="p18-tel-2" style="transform-origin:435px 150px">
      ${svgPanel(385, 80, 100, 145, C.tinta, { rx: 14 })}
      <rect x="395" y="96" width="80" height="108" rx="8" fill="${C.hiloRojo}"/>
      <text x="435" y="156" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="18" fill="${C.blanco}">FALSO</text>
    </g>
    <g id="p18-ciu-1" style="transform-origin:135px 330px">${svgCiudadano({ cx: 135, cy: 330, escala: 0.85, color: C.p2 })}</g>
    <g id="p18-ciu-2" style="transform-origin:425px 330px">${svgCiudadano({ cx: 425, cy: 330, escala: 0.85, color: C.p6 })}</g>
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const t1 = obj.el.querySelector('#p18-tel-1');
  const t2 = obj.el.querySelector('#p18-tel-2');
  const c1 = obj.el.querySelector('#p18-ciu-1');
  const c2 = obj.el.querySelector('#p18-ciu-2');
  return {
    obj,
    actualizar(t, { tBomba = 2.6, tVacio = 6.5 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      setTransform(t1, 0, Math.sin(t * 3.5) * 8, 1, -5, 1);
      setTransform(t2, 0, Math.cos(t * 3.5) * 8, 1, 5, 1);
      const qV = tramo(t, tVacio - 0.5, tVacio + 1.2, ease.out);
      setTransform(c1, -qV * 70, 0, 1, 0, 1 - qV * 0.85);
      setTransform(c2, qV * 70, 0, 1, 0, 1 - qV * 0.85);
    },
  };
}

// 19. Beat 19: Aguja Ciudadana 580×440
export function crearAgujaCiudadana(padre) {
  const w = 580, h = 440;
  const etiquetas = ['INFORMARTE', 'VOTAR', 'VIGILAR', 'EXIGIR'];
  const coords = [[115, 110], [465, 110], [115, 320], [465, 320]];
  const nodos = etiquetas.map((txt, i) => {
    const [nx, ny] = coords[i];
    return `<g id="p19-nodo-${i}" style="transform-origin:${nx}px ${ny}px">
      ${svgPanel(nx - 78, ny - 32, 156, 64, CELDAS[i].colorParche, { rx: 12 })}
      <text x="${nx}" y="${ny + 7}" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="18" fill="${C.tinta}">${txt}</text>
    </g>`;
  }).join('');
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <circle id="p19-halo" cx="290" cy="215" r="95" fill="${C.dorado}" opacity="0.28"/>
    ${nodos}
    ${svgCiudadano({ cx: 290, cy: 225, escala: 1.35, color: C.azulPueblo, esTu: true, manoAlzada: true })}
    ${crearAguja(340, 170, { escala: 1.4, id: 'p19-aguja' })}
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 6 });
  const nodosEls = [0, 1, 2, 3].map((i) => obj.el.querySelector(`#p19-nodo-${i}`));
  const aguja = obj.el.querySelector('#p19-aguja');
  return {
    obj,
    actualizar(t, { tBomba = 6.2 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      nodosEls.forEach((el, i) => {
        const q = tramo(t, 2.2 + i * 0.6, 2.7 + i * 0.6, ease.back);
        setTransform(el, 0, Math.sin(t * 3 + i) * 4, 0.75 + 0.25 * q, 0, 0.4 + 0.6 * q);
      });
      if (aguja) aguja.setAttribute('transform', `translate(340,${(170 + Math.sin(t * 3.5) * 10).toFixed(1)}) rotate(${(Math.sin(t * 3) * 14).toFixed(1)}) scale(1.4)`);
    },
  };
}

// 20. Beat 20: Colcha Completa 620×500
export function crearColchaCompleta(padre) {
  const w = 620, h = 500;
  const cw = 186, ch = 108, ox = 31, oy = 24;
  const parches = Array.from({ length: 9 }, (_, i) => {
    const col = i % 3, fila = Math.floor(i / 3);
    const px = ox + col * cw + 6, py = oy + fila * ch + 6;
    return `<g id="p20-parche-${i}" style="transform-origin:${px + 87}px ${py + 48}px">
      ${crearParche(px, py, cw - 12, ch - 12, CELDAS[i].colorParche, { semilla: i + 3, opacidad: 0.96 })}
      <text x="${px + 87}" y="${py + 54}" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="14" fill="${C.tinta}">${CELDAS[i].etiqueta}</text>
    </g>`;
  }).join('');
  const ints = Array.from({ length: 3 }, (_, i) => {
    const px = ox + i * cw + 6, py = oy + 3 * ch + 6;
    return `<g id="p20-int-${i}" style="transform-origin:${px + 87}px ${py + 48}px">
      <rect x="${px}" y="${py}" width="${cw - 12}" height="${ch - 12}" rx="10" fill="${C.papelCrema}" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="8 6"/>
      <text x="${px + 87}" y="${py + 64}" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="42" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="2">?</text>
    </g>`;
  }).join('');
  const html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    ${svgPanel(16, 12, w - 32, h - 24, C.kraft, { rx: 18 })}
    ${parches}${ints}
    ${crearAguja(520, 92, { escala: 1.5, id: 'p20-aguja' })}
  </svg>`;
  const obj = objeto(padre, html, w, h, { sombra: 8 });
  const pEls = Array.from({ length: 9 }, (_, i) => obj.el.querySelector(`#p20-parche-${i}`));
  const iEls = Array.from({ length: 3 }, (_, i) => obj.el.querySelector(`#p20-int-${i}`));
  const aguja = obj.el.querySelector('#p20-aguja');
  return {
    obj,
    actualizar(t, { tBomba = 6.5 } = {}) {
      obj.poner({ x: 360, y: 600, s: 1, op: 1 });
      pEls.forEach((el, i) => {
        const pul = 1 + 0.03 * Math.sin(t * 2.8 + i * 0.45);
        setTransform(el, 0, 0, pul, 0, 1);
      });
      iEls.forEach((el, i) => {
        const pul = t > tBomba ? 1 + 0.08 * Math.sin(t * 6 + i * 0.9) : 1 + 0.02 * Math.sin(t * 2 + i);
        setTransform(el, 0, 0, pul, 0, 1);
      });
      if (aguja) {
        const qA = tramo(t, tBomba - 0.5, tBomba + 0.5, ease.out);
        const ax = mezcla(520, 125, qA) + Math.sin(t * 2.6) * 8;
        const ay = mezcla(92, 410, qA) + Math.cos(t * 2.6) * 6;
        aguja.setAttribute('transform', `translate(${ax.toFixed(1)},${ay.toFixed(1)}) rotate(${(12 + Math.sin(t * 3) * 12).toFixed(1)}) scale(1.5)`);
      }
    },
  };
}
