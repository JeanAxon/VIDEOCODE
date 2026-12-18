// Transiciones cinéticas X1–X6 entre beats (§5.8).
// Fase «sale» cubre la pantalla en los últimos 4 fotogramas del beat N;
// Fase «entra» descubre con su firma en los primeros 7 fotogramas (10 en X5) del beat N+1.
// 100% determinista; nunca cubre el fotograma 0 del video (iris abierto en beat 01).
import { C } from './papel2d.js';
import { lim, mezcla, ease, tramo, hash01 } from './fx2d.js';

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

  // X1: bloque de color inclinado con halftone + tira blanca
  const x1Panel = mk({
    width: '1100px',
    height: '1700px',
    border: `8px solid ${C.tinta}`,
    backgroundImage: 'radial-gradient(rgba(20,18,31,0.14) 2.5px, transparent 3px)',
    backgroundSize: '24px 24px',
    transformOrigin: '50% 50%',
  });
  const x1Tira = mk({ width: '64px', height: '1700px', background: '#FFFFFF', border: `5px solid ${C.tinta}`, transformOrigin: '50% 50%' });

  // X2: rasgado de ticket en dos mitades + 6 papelitos
  const svgMitad = (lado) => {
    let dientes = '';
    for (let y = 0; y < 1280; y += 28) {
      dientes += lado === 'izq' ? `L360 ${y} L344 ${y + 14} ` : `L0 ${y} L16 ${y + 14} `;
    }
    const path =
      lado === 'izq'
        ? `M0 0 L360 0 ${dientes} L360 1280 L0 1280 Z`
        : `M0 0 L360 0 L360 1280 L0 1280 ${dientes} Z`;
    return `<svg width="370" height="1280" viewBox="0 0 370 1280" style="display:block;overflow:visible"><path class="hoja" d="${path}" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/></svg>`;
  };
  const x2Izq = mk({ width: '370px', height: '1280px', transformOrigin: '50% 50%' }, svgMitad('izq'));
  const x2Der = mk({ width: '370px', height: '1280px', transformOrigin: '50% 50%' }, svgMitad('der'));
  const x2Papeles = [];
  for (let i = 0; i < 6; i += 1) {
    x2Papeles.push(mk({ width: '24px', height: '16px', background: '#FFFFFF', border: `3px solid ${C.tinta}`, borderRadius: '3px' }));
  }

  // X3: sello que cubre
  const x3Sello = mk(
    {
      width: '1000px',
      height: '1600px',
      borderRadius: '64px',
      border: `10px solid ${C.tinta}`,
      boxSizing: 'border-box',
      transformOrigin: '50% 50%',
      display: 'none',
    },
    `<div style="position:absolute;inset:24px;border-radius:46px;border:6px dashed rgba(20,18,31,0.45)"></div>`
  );

  // X4: pasar página con perspectiva + franja de sombra
  const x4Wrap = mk({ width: '720px', height: '1280px', perspective: '1600px' });
  const x4Hoja = document.createElement('div');
  Object.assign(x4Hoja.style, {
    position: 'absolute',
    inset: '0px',
    background: '#FFFFFF',
    border: `8px solid ${C.tinta}`,
    boxSizing: 'border-box',
    transformOrigin: '0% 50%',
  });
  x4Wrap.appendChild(x4Hoja);
  const x4Sombra = mk({ width: '80px', height: '1280px', background: 'rgba(20,18,31,0.22)' });

  // X5: cortinilla de bóveda (2 mitades + rueda central)
  const x5Izq = mk({ width: '380px', height: '1280px', background: C.violeta, borderRight: `8px solid ${C.tinta}`, boxSizing: 'border-box' });
  const x5Der = mk({ width: '380px', height: '1280px', background: C.violeta, borderLeft: `8px solid ${C.tinta}`, boxSizing: 'border-box' });
  const x5Rueda = mk(
    { width: '220px', height: '220px', transformOrigin: '50% 50%' },
    `<svg width="220" height="220" viewBox="0 0 220 220" style="display:block"><circle cx="110" cy="110" r="100" fill="#7C5CFF" stroke="${C.tinta}" stroke-width="10"/><circle cx="110" cy="110" r="64" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="8"/><line x1="110" y1="30" x2="110" y2="190" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round"/><line x1="30" y1="110" x2="190" y2="110" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round"/><circle cx="110" cy="110" r="18" fill="${C.tinta}"/></svg>`
  );

  // X6: iris (máscara inversa con SVG path evenodd para no recortar titulares)
  const x6Iris = mk(
    { width: '720px', height: '1280px' },
    `<svg width="720" height="1280" viewBox="0 0 720 1280" style="display:block"><path class="iris-path" fill="${C.tinta}" fill-rule="evenodd" d=""/></svg>`
  );

  papel._cortinilla = { x1Panel, x1Tira, x2Izq, x2Der, x2Papeles, x3Sello, x4Wrap, x4Hoja, x4Sombra, x5Izq, x5Der, x5Rueda, x6Iris };
  return papel._cortinilla;
}

function ocultarTodo(c) {
  c.x1Panel.style.display = 'none';
  c.x1Tira.style.display = 'none';
  c.x2Izq.style.display = 'none';
  c.x2Der.style.display = 'none';
  c.x2Papeles.forEach((p) => { p.style.display = 'none'; });
  c.x3Sello.style.display = 'none';
  c.x4Wrap.style.display = 'none';
  c.x4Sombra.style.display = 'none';
  c.x5Izq.style.display = 'none';
  c.x5Der.style.display = 'none';
  c.x5Rueda.style.display = 'none';
  c.x6Iris.style.display = 'none';
}

function pintarIris(c, r, fx = 360, fy = 560, color = C.tinta) {
  c.x6Iris.style.display = 'block';
  const path = c.x6Iris.querySelector('.iris-path');
  path.setAttribute('fill', color);
  const rad = Math.max(0, r);
  const d =
    rad <= 1
      ? 'M0 0 H720 V1280 H0 Z'
      : `M0 0 H720 V1280 H0 Z M${fx} ${fy - rad} A${rad} ${rad} 0 1 0 ${fx} ${fy + rad} A${rad} ${rad} 0 1 0 ${fx} ${fy - rad} Z`;
  path.setAttribute('d', d);
}

function ejecutarFase(c, cfg, fase, q) {
  if (!cfg || !cfg.tipo) return;
  const { tipo, color = C.violeta, dir = 'der', foco = [360, 560] } = cfg;

  if (tipo === 'X1') {
    c.x1Panel.style.display = 'block';
    c.x1Panel.style.backgroundColor = color;
    const ang = dir === 'izq' || dir === 'abajo' ? 8 : -8;
    let x = -190;
    let y = -210;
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
      // Tira blanca 3 fotogramas atrás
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
    c.x2Izq.style.display = 'block';
    c.x2Der.style.display = 'block';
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
        const px = 360 + (hash01(i * 19) - 0.5) * 140 * q;
        const py = 180 + i * 150 + 220 * q * q;
        p.style.opacity = String(mezcla(1, 0, q));
        p.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) rotate(${(q * 260 * (i % 2 ? 1 : -1)).toFixed(1)}deg)`;
      });
    }
  } else if (tipo === 'X3') {
    c.x3Sello.style.display = 'block';
    c.x3Sello.style.background = color;
    if (fase === 'sale') {
      const sc = mezcla(2.6, 1.0, q);
      c.x3Sello.style.opacity = String(lim(q * 2.5));
      c.x3Sello.style.transform = `translate(-140px,-160px) rotate(-4deg) scale(${sc.toFixed(4)})`;
    } else {
      // Queda 2 fotogramas completo y luego sube a 1.45 desvaneciéndose
      const qSal = lim((q - 0.25) / 0.75);
      c.x3Sello.style.opacity = String(mezcla(1, 0, qSal));
      c.x3Sello.style.transform = `translate(-140px,-160px) rotate(-4deg) scale(${mezcla(1.0, 1.45, qSal).toFixed(4)})`;
    }
  } else if (tipo === 'X4') {
    c.x4Wrap.style.display = 'block';
    c.x4Hoja.style.background = color || '#FFFFFF';
    if (fase === 'sale') {
      const x = mezcla(740, 0, q);
      const ry = mezcla(25, 0, q);
      c.x4Hoja.style.transform = `translateX(${x.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
    } else {
      const qP = ease.inOut(q);
      const ry = mezcla(0, -100, qP);
      c.x4Hoja.style.transform = `rotateY(${ry.toFixed(2)}deg)`;
      c.x4Sombra.style.display = 'block';
      c.x4Sombra.style.opacity = String(mezcla(0.6, 0, qP));
      c.x4Sombra.style.transform = `translateX(${mezcla(660, -80, qP).toFixed(1)}px)`;
    }
  } else if (tipo === 'X5') {
    c.x5Izq.style.display = 'block';
    c.x5Der.style.display = 'block';
    c.x5Rueda.style.display = 'block';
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
    const r = fase === 'sale' ? mezcla(980, 0, q) : mezcla(0, 980, q);
    pintarIris(c, r, foco[0], foco[1], C.tinta);
  } else if (tipo === 'X6_INICIAL') {
    // Beat 01: nunca cubierto en fotograma 0 (arranca en radio 460 px)
    const r = mezcla(460, 980, q);
    pintarIris(c, r, foco[0], foco[1], C.tinta);
  }
}

/**
 * Orquesta las transiciones de entrada y salida del beat actual.
 */
export function transicionBeat(papel, p, durSeg, { entra = null, sale = null } = {}) {
  const c = asegurarCortinilla(papel);
  ocultarTodo(c);
  const tSeg = p * durSeg;

  // Fase ENTRA (primeros 7 fotogramas; 10 para X5)
  if (entra && entra.tipo) {
    const durEnt = entra.tipo === 'X5' ? 10 / 30 : 7 / 30;
    if (tSeg <= durEnt) {
      const q = ease.out(lim(tSeg / durEnt));
      ejecutarFase(c, entra, 'entra', q);
      return;
    }
  }

  // Fase SALE (últimos 4 fotogramas)
  if (sale && sale.tipo) {
    const durSal = 4 / 30;
    if (tSeg >= durSeg - durSal) {
      const q = ease.in(lim((tSeg - (durSeg - durSal)) / durSal));
      ejecutarFase(c, sale, 'sale', q);
    }
  }
}
