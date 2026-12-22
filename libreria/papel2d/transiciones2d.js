// Transiciones cinéticas X1–X8 sin corte visible (@libreria/papel2d/transiciones2d.js).
import { C } from './papel2d.js';
import { lim, mezcla, ease, hash01 } from './fx2d.js';

function asegurarCortinilla(papel) {
  if (papel._cortinilla) return papel._cortinilla;
  const cont = papel.capasUI.cortinilla;
  const mk = (estilo = {}, html = '') => {
    const d = document.createElement('div');
    Object.assign(d.style, { position: 'absolute', left: '0px', top: '0px', display: 'none', pointerEvents: 'none', ...estilo });
    if (html) d.innerHTML = html;
    cont.appendChild(d);
    return d;
  };
  const x1Panel = mk({ width: '1100px', height: '1700px', border: `8px solid ${C.tinta}`, backgroundImage: 'radial-gradient(rgba(20,18,31,0.14) 2.5px, transparent 3px)', backgroundSize: '24px 24px', transformOrigin: '50% 50%' });
  const x1Tira = mk({ width: '64px', height: '1700px', background: '#FFFFFF', border: `5px solid ${C.tinta}`, transformOrigin: '50% 50%' });

  const svgMitad = (lado) => {
    let dientes = '';
    for (let y = 0; y < 1280; y += 28) dientes += lado === 'izq' ? `L360 ${y} L344 ${y + 14} ` : `L0 ${y} L16 ${y + 14} `;
    const path = lado === 'izq' ? `M0 0 L360 0 ${dientes} L360 1280 L0 1280 Z` : `M0 0 L360 0 L360 1280 L0 1280 ${dientes} Z`;
    return `<svg width="370" height="1280" viewBox="0 0 370 1280" style="display:block;overflow:visible"><path class="hoja" d="${path}" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/></svg>`;
  };
  const x2Izq = mk({ width: '370px', height: '1280px', transformOrigin: '50% 50%' }, svgMitad('izq'));
  const x2Der = mk({ width: '370px', height: '1280px', transformOrigin: '50% 50%' }, svgMitad('der'));
  const x2Papeles = Array.from({ length: 6 }, () => mk({ width: '24px', height: '16px', background: '#FFFFFF', border: `3px solid ${C.tinta}`, borderRadius: '3px' }));

  const x3Sello = mk({ width: '1000px', height: '1600px', borderRadius: '64px', border: `10px solid ${C.tinta}`, boxSizing: 'border-box', transformOrigin: '50% 50%' }, `<div style="position:absolute;inset:24px;border-radius:46px;border:6px dashed rgba(20,18,31,0.45)"></div>`);
  const x4Wrap = mk({ width: '720px', height: '1280px', perspective: '1600px' });
  const x4Hoja = document.createElement('div');
  Object.assign(x4Hoja.style, { position: 'absolute', inset: '0px', background: '#FFFFFF', border: `8px solid ${C.tinta}`, boxSizing: 'border-box', transformOrigin: '0% 50%' });
  x4Wrap.appendChild(x4Hoja);
  const x4Sombra = mk({ width: '80px', height: '1280px', background: 'rgba(20,18,31,0.22)' });

  const x5Izq = mk({ width: '380px', height: '1280px', background: C.violeta, borderRight: `8px solid ${C.tinta}`, boxSizing: 'border-box' });
  const x5Der = mk({ width: '380px', height: '1280px', background: C.violeta, borderLeft: `8px solid ${C.tinta}`, boxSizing: 'border-box' });
  const x5Rueda = mk({ width: '220px', height: '220px', transformOrigin: '50% 50%' }, `<svg width="220" height="220" viewBox="0 0 220 220" style="display:block"><circle cx="110" cy="110" r="100" fill="#7C5CFF" stroke="${C.tinta}" stroke-width="10"/><circle cx="110" cy="110" r="64" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="8"/><line x1="110" y1="30" x2="110" y2="190" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round"/><line x1="30" y1="110" x2="190" y2="110" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round"/><circle cx="110" cy="110" r="18" fill="${C.tinta}"/></svg>`);
  const x6Iris = mk({ width: '720px', height: '1280px' }, `<svg width="720" height="1280" viewBox="0 0 720 1280" style="display:block"><path class="iris-path" fill="${C.tinta}" fill-rule="evenodd" d=""/></svg>`);
  const x7Luz = mk({ width: '720px', height: '1280px', mixBlendMode: 'screen' });
  const x8BandaA = mk({ width: '1150px', height: '1750px', transformOrigin: '50% 50%' });
  const x8BandaB = mk({ width: '1150px', height: '1750px', transformOrigin: '50% 50%' });

  papel._cortinilla = { x1Panel, x1Tira, x2Izq, x2Der, x2Papeles, x3Sello, x4Wrap, x4Hoja, x4Sombra, x5Izq, x5Der, x5Rueda, x6Iris, x7Luz, x8BandaA, x8BandaB };
  return papel._cortinilla;
}

function ocultarTodo(c) {
  c.x1Panel.style.display = 'none'; c.x1Tira.style.display = 'none';
  c.x2Izq.style.display = 'none'; c.x2Der.style.display = 'none';
  c.x2Papeles.forEach((p) => { p.style.display = 'none'; });
  c.x3Sello.style.display = 'none'; c.x4Wrap.style.display = 'none'; c.x4Sombra.style.display = 'none';
  c.x5Izq.style.display = 'none'; c.x5Der.style.display = 'none'; c.x5Rueda.style.display = 'none';
  c.x6Iris.style.display = 'none';
  c.x7Luz.style.display = 'none';
  c.x8BandaA.style.display = 'none';
  c.x8BandaB.style.display = 'none';
}

function pintarIris(c, r, fx = 360, fy = 560, color = C.tinta) {
  c.x6Iris.style.display = 'block';
  const path = c.x6Iris.querySelector('.iris-path');
  path.setAttribute('fill', color);
  const rad = Math.max(0, r);
  path.setAttribute('d', rad <= 1 ? 'M0 0 H720 V1280 H0 Z' : `M0 0 H720 V1280 H0 Z M${fx} ${fy - rad} A${rad} ${rad} 0 1 0 ${fx} ${fy + rad} A${rad} ${rad} 0 1 0 ${fx} ${fy - rad} Z`);
}

function ejecutarFase(c, cfg, fase, q) {
  if (!cfg || !cfg.tipo) return;
  const { tipo, color = C.violeta, dir = 'der', foco = [360, 560] } = cfg;
  if (tipo === 'X1') {
    c.x1Panel.style.display = 'block';
    c.x1Panel.style.backgroundColor = color;
    const ang = dir === 'izq' || dir === 'abajo' ? 8 : -8;
    let x = -190, y = -210;
    if (fase === 'sale') {
      if (dir === 'der') x = mezcla(-1260, -190, q);
      else if (dir === 'izq') x = mezcla(900, -190, q);
      else if (dir === 'arriba') y = mezcla(1400, -210, q);
      else y = mezcla(-1820, -210, q);
    } else {
      if (dir === 'der') x = mezcla(-190, 960, q);
      else if (dir === 'izq') x = mezcla(-190, -1320, q);
      else if (dir === 'arriba') y = mezcla(-210, -1840, q);
      else y = mezcla(-210, 1460, q);
      const qT = lim((q - 0.18) / 0.82);
      if (qT > 0 && qT < 1) {
        c.x1Tira.style.display = 'block';
        const xt = dir === 'der' ? mezcla(-120, 860, qT) : dir === 'izq' ? mezcla(780, -200, qT) : 330;
        const yt = dir === 'arriba' ? mezcla(1280, -1700, qT) : dir === 'abajo' ? mezcla(-1700, 1280, qT) : -210;
        c.x1Tira.style.transform = `translate(${xt.toFixed(1)}px,${yt.toFixed(1)}px) rotate(${ang}deg)`;
      }
    }
    c.x1Panel.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${ang}deg)`;
  } else if (tipo === 'X2') {
    c.x2Izq.style.display = 'block'; c.x2Der.style.display = 'block';
    c.x2Izq.querySelector('.hoja').setAttribute('fill', color || '#FFFFFF');
    c.x2Der.querySelector('.hoja').setAttribute('fill', color || '#FFFFFF');
    if (fase === 'sale') {
      const y = mezcla(-1320, 0, q);
      c.x2Izq.style.transform = `translate(0px,${y.toFixed(1)}px)`;
      c.x2Der.style.transform = `translate(360px,${y.toFixed(1)}px)`;
    } else {
      const qR = ease.in(q);
      c.x2Izq.style.transform = `translate(${mezcla(0, -440, qR).toFixed(1)}px,0px) rotate(${mezcla(0, -7, qR).toFixed(2)}deg)`;
      c.x2Der.style.transform = `translate(${mezcla(360, 800, qR).toFixed(1)}px,0px) rotate(${mezcla(0, 7, qR).toFixed(2)}deg)`;
      c.x2Papeles.forEach((p, i) => {
        p.style.display = 'block';
        p.style.opacity = String(mezcla(1, 0, q));
        p.style.transform = `translate(${(360 + (hash01(i * 19) - 0.5) * 140 * q).toFixed(1)}px,${(180 + i * 150 + 220 * q * q).toFixed(1)}px) rotate(${(q * 260 * (i % 2 ? 1 : -1)).toFixed(1)}deg)`;
      });
    }
  } else if (tipo === 'X3') {
    c.x3Sello.style.display = 'block';
    c.x3Sello.style.background = color;
    if (fase === 'sale') {
      c.x3Sello.style.opacity = String(lim(q * 2.5));
      c.x3Sello.style.transform = `translate(-140px,-160px) rotate(-4deg) scale(${mezcla(2.6, 1.0, q).toFixed(4)})`;
    } else {
      const qSal = lim((q - 0.25) / 0.75);
      c.x3Sello.style.opacity = String(mezcla(1, 0, qSal));
      c.x3Sello.style.transform = `translate(-140px,-160px) rotate(-4deg) scale(${mezcla(1.0, 1.45, qSal).toFixed(4)})`;
    }
  } else if (tipo === 'X4') {
    c.x4Wrap.style.display = 'block';
    c.x4Hoja.style.background = color || '#FFFFFF';
    if (fase === 'sale') {
      c.x4Hoja.style.transform = `translateX(${mezcla(740, 0, q).toFixed(1)}px) rotateY(${mezcla(25, 0, q).toFixed(2)}deg)`;
    } else {
      const qP = ease.inOut(q);
      c.x4Hoja.style.transform = `rotateY(${mezcla(0, -100, qP).toFixed(2)}deg)`;
      c.x4Sombra.style.display = 'block';
      c.x4Sombra.style.opacity = String(mezcla(0.6, 0, qP));
      c.x4Sombra.style.transform = `translateX(${mezcla(660, -80, qP).toFixed(1)}px)`;
    }
  } else if (tipo === 'X5') {
    c.x5Izq.style.display = 'block'; c.x5Der.style.display = 'block'; c.x5Rueda.style.display = 'block';
    if (fase === 'sale') {
      c.x5Izq.style.transform = `translateX(${mezcla(-390, 0, q).toFixed(1)}px)`;
      c.x5Der.style.transform = `translateX(${mezcla(730, 340, q).toFixed(1)}px)`;
      c.x5Rueda.style.opacity = String(q);
      c.x5Rueda.style.transform = `translate(250px,530px) scale(${mezcla(0.5, 1, q).toFixed(3)})`;
    } else {
      const qGiro = lim(q / 0.4);
      const qAbre = ease.inOut(lim((q - 0.4) / 0.6));
      c.x5Izq.style.transform = `translateX(${mezcla(0, -390, qAbre).toFixed(1)}px)`;
      c.x5Der.style.transform = `translateX(${mezcla(340, 730, qAbre).toFixed(1)}px)`;
      c.x5Rueda.style.opacity = String(mezcla(1, 0, qAbre));
      c.x5Rueda.style.transform = `translate(250px,530px) rotate(${(qGiro * 120).toFixed(1)}deg)`;
    }
  } else if (tipo === 'X6') {
    pintarIris(c, fase === 'sale' ? mezcla(980, 0, q) : mezcla(0, 980, q), foco[0], foco[1], C.tinta);
  } else if (tipo === 'X6_INICIAL') {
    pintarIris(c, mezcla(460, 980, q), foco[0], foco[1], C.tinta);
  } else if (tipo === 'X7') {
    // Light Leak cinematográfico suave
    c.x7Luz.style.display = 'block';
    const col = color || '#FFE2A8';
    const op = fase === 'sale' ? ease.in(q) * 0.92 : (1 - ease.out(q)) * 0.92;
    c.x7Luz.style.opacity = op.toFixed(3);
    c.x7Luz.style.background = `radial-gradient(circle at ${foco[0]}px ${foco[1]}px, #FFFDF5 0%, ${col} 48%, rgba(255,226,168,0) 85%)`;
  } else if (tipo === 'X8') {
    // Doble banda diagonal editorial con follow-through
    c.x8BandaA.style.display = 'block';
    c.x8BandaB.style.display = 'block';
    c.x8BandaA.style.background = color || C.naranja;
    c.x8BandaB.style.background = cfg.colorSecundario || C.tinta;
    const ang = dir === 'izq' ? 12 : -12;
    const qA = fase === 'sale' ? ease.in(q) : ease.out(q);
    const qB = fase === 'sale' ? ease.in(lim(q * 1.18 - 0.12)) : ease.out(lim(q * 1.15));
    const xA = fase === 'sale' ? (dir === 'izq' ? mezcla(920, -210, qA) : mezcla(-1300, -210, qA)) : (dir === 'izq' ? mezcla(-210, -1320, qA) : mezcla(-210, 940, qA));
    const xB = fase === 'sale' ? (dir === 'izq' ? mezcla(980, -210, qB) : mezcla(-1360, -210, qB)) : (dir === 'izq' ? mezcla(-210, -1380, qB) : mezcla(-210, 1000, qB));
    c.x8BandaA.style.transform = `translate(${xA.toFixed(1)}px,-220px) rotate(${ang}deg)`;
    c.x8BandaB.style.transform = `translate(${xB.toFixed(1)}px,-220px) rotate(${ang}deg)`;
  }
}

export function transicionBeat(papel, p, durSeg, { entra = null, sale = null } = {}) {
  const c = asegurarCortinilla(papel);
  ocultarTodo(c);
  const tSeg = p * durSeg;
  if (entra && entra.tipo) {
    const durEnt = entra.tipo === 'X5' ? 10 / 30 : 7 / 30;
    if (tSeg <= durEnt) {
      ejecutarFase(c, entra, 'entra', ease.out(lim(tSeg / durEnt)));
      return;
    }
  }
  if (sale && sale.tipo) {
    const durSal = 4 / 30;
    if (tSeg >= durSeg - durSal) {
      ejecutarFase(c, sale, 'sale', ease.in(lim((tSeg - (durSeg - durSal)) / durSal)));
    }
  }
}
