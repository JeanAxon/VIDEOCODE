// Objetos héroe del Laboratorio 2D (@libreria/laboratorio2d/objetos.js).
// Acabado común (medido en las referencias): relleno plano + media luna de sombra con trama de
// puntos + brillo especular pequeño + contorno fino oscuro + sombra de contacto.
// Cada objeto se dibuja centrado en (0, 0) con ~420 px de alto a escala 1 y expone:
//   g          grupo SVG raíz
//   puntos     anclas con nombre (coordenadas locales) para etiquetas/llamadas
//   actualizar(p, t)  p = progreso [0..1] de su acción propia, t = segundos del beat
import { LAB, acento, svgEl, nuevoId, texto, lim, ease, mezcla, formatearNumero } from './estilo.js';

import { OBJETOS_LAB } from './catalogo.js';
import { OBJETOS_EDITORIAL } from './objetos_editorial.js';

export { OBJETOS_LAB };

/* ------------------------------------------------------------------ acabado */

function forma(padre, f, attrs = {}) {
  if (f.tipo === 'rect') return svgEl('rect', { x: f.x, y: f.y, width: f.w, height: f.h, rx: f.r || 0, ...attrs }, padre);
  if (f.tipo === 'circle') return svgEl('circle', { cx: f.cx, cy: f.cy, r: f.r, ...attrs }, padre);
  if (f.tipo === 'ellipse') return svgEl('ellipse', { cx: f.cx, cy: f.cy, rx: f.rx, ry: f.ry, ...attrs }, padre);
  return svgEl('path', { d: f.d, ...attrs }, padre);
}

/**
 * Pieza con volumen: base + media luna de sombra tramada (abajo-derecha) + brillo + contorno.
 * `luz` desplaza la media luna (px). `brillo` false lo omite.
 */
function pieza(padre, kit, f, { base, oscuro, contorno = LAB.tinta, grosor = 3, luz = 14, brillo = true } = {}) {
  const g = svgEl('g', {}, padre);
  const idClip = nuevoId('clip');
  const clip = svgEl('clipPath', { id: idClip }, kit.defs);
  forma(clip, f);
  forma(g, f, { fill: base });
  const dentro = svgEl('g', { 'clip-path': `url(#${idClip})` }, g);
  // Sombra: todo oscuro y encima la misma forma desplazada hacia la luz → media luna abajo-derecha.
  svgEl('rect', { x: -2000, y: -2000, width: 4000, height: 4000, fill: oscuro }, dentro);
  svgEl('rect', { x: -2000, y: -2000, width: 4000, height: 4000, fill: kit.trama }, dentro);
  forma(dentro, f, { fill: base, transform: `translate(${-luz} ${-luz})` });
  if (brillo) {
    const caja = cajaDe(f);
    svgEl(
      'ellipse',
      {
        cx: caja.x + caja.w * 0.22,
        cy: caja.y + caja.h * 0.14,
        rx: Math.max(6, caja.w * 0.09),
        ry: Math.max(4, caja.h * 0.035),
        fill: '#FFFFFF',
        'fill-opacity': 0.45,
        transform: `rotate(-24 ${caja.x + caja.w * 0.22} ${caja.y + caja.h * 0.14})`,
      },
      dentro
    );
  }
  if (grosor > 0) forma(g, f, { fill: 'none', stroke: contorno, 'stroke-width': grosor, 'stroke-linejoin': 'round' });
  return g;
}

function cajaDe(f) {
  if (f.tipo === 'rect') return { x: f.x, y: f.y, w: f.w, h: f.h };
  if (f.tipo === 'circle') return { x: f.cx - f.r, y: f.cy - f.r, w: f.r * 2, h: f.r * 2 };
  if (f.tipo === 'ellipse') return { x: f.cx - f.rx, y: f.cy - f.ry, w: f.rx * 2, h: f.ry * 2 };
  return f.caja || { x: -100, y: -100, w: 200, h: 200 };
}

/** Sombra de contacto tramada bajo el objeto. */
function sombraContacto(padre, kit, { y = 230, ancho = 300, claro = false } = {}) {
  kit.sueloY = y;
  if (kit.sinSombra) return null;
  const g = svgEl('g', { 'data-vc-apoyo': kit.tipo }, padre);
  svgEl('ellipse', { cx: 0, cy: y, rx: ancho / 2, ry: ancho * 0.07, fill: claro ? '#CFC8B8' : '#1B1B23' }, g);
  svgEl('ellipse', { cx: 0, cy: y, rx: ancho / 2, ry: ancho * 0.07, fill: kit.trama }, g);
  return g;
}

function kitDe(padre) {
  // Busca/crea defs en el <svg> raíz del objeto.
  let svg = padre;
  while (svg && svg.tagName && svg.tagName.toLowerCase() !== 'svg') svg = svg.parentNode;
  const defs = svgEl('defs', {}, svg || padre);
  const idTrama = nuevoId('tramaobj');
  const patron = svgEl(
    'pattern',
    { id: idTrama, width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
    defs
  );
  svgEl('circle', { cx: 3, cy: 3, r: 1.35, fill: '#000000', 'fill-opacity': 0.42 }, patron);
  return { defs, trama: `url(#${idTrama})` };
}

/* ------------------------------------------------------------------ objetos */

function celular(g, kit, op) {
  const ac = acento(op.acento || 'naranja');
  sombraContacto(g, kit, { y: 285, ancho: 300, claro: op.claro });
  pieza(g, kit, { tipo: 'rect', x: -140, y: -270, w: 280, h: 540, r: 46 }, { base: '#E8E4DA', oscuro: '#A9A396' });
  svgEl('rect', { x: -122, y: -246, width: 244, height: 492, rx: 30, fill: '#11131C' }, g);
  svgEl('rect', { x: -34, y: -238, width: 68, height: 14, rx: 7, fill: '#000000' }, g);
  const pantalla = svgEl('g', {}, g);
  // Barra de app
  svgEl('rect', { x: -104, y: -206, width: 208, height: 44, rx: 10, fill: '#1B1E2B' }, pantalla);
  svgEl('rect', { x: -92, y: -196, width: 6, height: 24, fill: ac.base }, pantalla);
  texto(pantalla, op.app || 'MI BANCO', { x: -76, y: -174, fs: 26, mono: true, color: LAB.blanco, ancla: 'start' });
  // Tarjeta de estado
  const chip = svgEl('g', {}, pantalla);
  svgEl('rect', { x: -104, y: -138, width: 208, height: 220, rx: 18, fill: ac.base }, chip);
  svgEl('rect', { x: -104, y: -138, width: 208, height: 220, rx: 18, fill: kit.trama, opacity: 0.5 }, chip);
  const t1 = texto(chip, op.texto || 'SALDO', { x: 0, y: -74, fs: 30, color: LAB.tinta, mayusculas: true });
  const t2 = texto(chip, op.subtexto || '$0', { x: 0, y: 12, fs: 64, color: LAB.tinta });
  // Renglones
  for (let i = 0; i < 3; i += 1) {
    svgEl('rect', { x: -104, y: 104 + i * 34, width: 208 - i * 46, height: 16, rx: 8, fill: '#262A3A' }, pantalla);
  }
  const brilloPantalla = svgEl('rect', { x: -122, y: -246, width: 244, height: 492, rx: 30, fill: '#FFFFFF', opacity: 0 }, g);
  return {
    puntos: { pantalla: [0, -30], app: [-60, -184], borde: [140, -120] },
    actualizar(p) {
      // Acción: la pantalla se enciende y el estado "golpea".
      const enc = ease.out(lim(p / 0.35));
      pantalla.setAttribute('opacity', enc.toFixed(3));
      const golpe = lim((p - 0.35) / 0.25);
      const s = 1 + Math.sin(golpe * Math.PI) * 0.08;
      chip.setAttribute('transform', `translate(0 -28) scale(${s.toFixed(3)}) translate(0 28)`);
      brilloPantalla.setAttribute('opacity', (0.18 * (1 - enc)).toFixed(3));
      t1.setAttribute('opacity', '1');
      t2.setAttribute('opacity', golpe > 0 ? '1' : '0.25');
    },
  };
}

function tarjeta(g, kit, op) {
  const ac = acento(op.acento || 'azul');
  sombraContacto(g, kit, { y: 190, ancho: 380, claro: op.claro });
  const cuerpo = svgEl('g', {}, g);
  pieza(cuerpo, kit, { tipo: 'rect', x: -215, y: -135, w: 430, h: 270, r: 24 }, { base: ac.base, oscuro: ac.oscuro });
  pieza(cuerpo, kit, { tipo: 'rect', x: -170, y: -70, w: 70, h: 52, r: 8 }, { base: LAB.ambar, oscuro: LAB.ambarOscuro, grosor: 2, luz: 6, brillo: false });
  for (let i = 0; i < 3; i += 1) svgEl('line', { x1: -170, y1: -53 + i * 16, x2: -100, y2: -53 + i * 16, stroke: LAB.ambarOscuro, 'stroke-width': 2 }, cuerpo);
  texto(cuerpo, op.texto || '•••• 4821', { x: -170, y: 54, fs: 34, mono: true, color: LAB.blanco, ancla: 'start' });
  texto(cuerpo, op.subtexto || 'DÉBITO', { x: 170, y: 104, fs: 28, mono: true, color: LAB.blanco, ancla: 'end', mayusculas: true });
  svgEl('circle', { cx: 130, cy: -82, r: 26, fill: LAB.naranja, 'fill-opacity': 0.9 }, cuerpo);
  svgEl('circle', { cx: 164, cy: -82, r: 26, fill: LAB.ambar, 'fill-opacity': 0.85 }, cuerpo);
  return {
    puntos: { chip: [-135, -44], numero: [-40, 40], esquina: [180, -100] },
    actualizar(p, t) {
      const giro = Math.sin(t * 0.9) * 4 + (1 - ease.out(lim(p))) * -14;
      cuerpo.setAttribute('transform', `rotate(${giro.toFixed(2)})`);
    },
  };
}

function billete(padre, kit, x, y, rot) {
  const g = svgEl('g', { transform: `translate(${x} ${y}) rotate(${rot})` }, padre);
  pieza(g, kit, { tipo: 'rect', x: -200, y: -92, w: 400, h: 184, r: 12 }, { base: '#57C98A', oscuro: '#2E8A59', luz: 10 });
  svgEl('rect', { x: -176, y: -70, width: 352, height: 140, rx: 8, fill: 'none', stroke: '#2E8A59', 'stroke-width': 3 }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 46, fill: '#BDEBD0', stroke: '#2E8A59', 'stroke-width': 3 }, g);
  texto(g, '$', { x: 0, y: 20, fs: 58, color: '#1F6B43' });
  texto(g, '100', { x: -150, y: -34, fs: 26, mono: true, color: '#1F6B43', ancla: 'start' });
  return g;
}

function billetes(g, kit, op) {
  sombraContacto(g, kit, { y: 170, ancho: 400, claro: op.claro });
  const capas = [];
  for (let i = 0; i < 4; i += 1) capas.push(billete(g, kit, 0, 60 - i * 34, (i % 2 ? -1 : 1) * (2 + i)));
  return {
    puntos: { fajo: [0, -20], borde: [200, 40] },
    actualizar(p) {
      // Acción: el fajo se reduce (billetes salen volando hacia arriba-derecha).
      capas.forEach((c, i) => {
        const orden = 3 - i;
        const q = ease.in(lim((p - orden * 0.18) / 0.3));
        const yB = 60 - i * 34 - q * 700;
        const xB = q * 260;
        c.setAttribute('transform', `translate(${xB.toFixed(1)} ${yB.toFixed(1)}) rotate(${((i % 2 ? -1 : 1) * (2 + i) + q * 40).toFixed(1)})`);
        c.setAttribute('opacity', (1 - q).toFixed(3));
      });
    },
  };
}

function moneda(g, kit, op) {
  sombraContacto(g, kit, { y: 150, ancho: 240, claro: op.claro });
  const cuerpo = svgEl('g', {}, g);
  pieza(cuerpo, kit, { tipo: 'circle', cx: 0, cy: 0, r: 120 }, { base: LAB.ambar, oscuro: LAB.ambarOscuro });
  svgEl('circle', { cx: 0, cy: 0, r: 92, fill: 'none', stroke: LAB.ambarOscuro, 'stroke-width': 5 }, cuerpo);
  texto(cuerpo, op.texto || '$', { x: 0, y: 34, fs: 104, color: LAB.ambarOscuro });
  return {
    puntos: { cara: [0, 0], borde: [120, 0] },
    actualizar(p, t) {
      // Acción: gira sobre su eje (escala X) y se asienta.
      const giro = Math.cos((1 - ease.out(lim(p))) * Math.PI * 3);
      const sx = Math.max(0.08, Math.abs(giro));
      cuerpo.setAttribute('transform', `translate(0 ${(Math.sin(t * 1.4) * 4).toFixed(2)}) scale(${sx.toFixed(3)} 1)`);
    },
  };
}

function contrato(g, kit, op) {
  sombraContacto(g, kit, { y: 270, ancho: 340, claro: op.claro });
  pieza(g, kit, { tipo: 'rect', x: -180, y: -245, w: 360, h: 490, r: 10 }, { base: LAB.papel, oscuro: LAB.papelSombra, luz: 10 });
  texto(g, op.texto || 'CONTRATO', { x: -146, y: -190, fs: 30, mono: true, color: LAB.tinta, ancla: 'start', mayusculas: true });
  svgEl('rect', { x: -146, y: -172, width: 292, height: 3, fill: LAB.tinta }, g);
  for (let i = 0; i < 8; i += 1) {
    const ancho = 292 - ((i * 37) % 90);
    svgEl('rect', { x: -146, y: -146 + i * 34, width: ancho, height: 12, rx: 6, fill: '#C9C3B5' }, g);
  }
  // Cláusula resaltada (la "letra chica")
  const resalta = svgEl('rect', { x: -152, y: -152 + 5 * 34, width: 0, height: 24, rx: 4, fill: acento(op.acento || 'ambar').base, 'fill-opacity': 0.7 }, g);
  svgEl('line', { x1: -146, y1: 190, x2: 40, y2: 190, stroke: LAB.tinta, 'stroke-width': 2 }, g);
  const firma = svgEl('path', {
    d: 'M -140 182 C -120 150, -104 200, -88 170 S -60 150, -48 182 S -10 160, 20 176',
    fill: 'none', stroke: LAB.azul, 'stroke-width': 4, 'stroke-linecap': 'round',
    'stroke-dasharray': 320, 'stroke-dashoffset': 320,
  }, g);
  const sello = svgEl('g', { opacity: 0 }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 70, fill: 'none', stroke: LAB.rojo, 'stroke-width': 6 }, sello);
  svgEl('circle', { cx: 0, cy: 0, r: 58, fill: 'none', stroke: LAB.rojo, 'stroke-width': 2 }, sello);
  texto(sello, op.subtexto || 'FIRMADO', { x: 0, y: 10, fs: 30, mono: true, color: LAB.rojo, mayusculas: true });
  return {
    puntos: { clausula: [100, 18], firma: [-60, 176], titulo: [-60, -200] },
    actualizar(p) {
      resalta.setAttribute('width', (304 * ease.out(lim(p / 0.4))).toFixed(1));
      firma.setAttribute('stroke-dashoffset', (320 * (1 - ease.inOut(lim((p - 0.3) / 0.35)))).toFixed(1));
      const qs = lim((p - 0.7) / 0.15);
      const s = 1.8 - 0.8 * ease.out(qs);
      sello.setAttribute('opacity', (qs > 0 ? 0.92 : 0).toFixed(2));
      sello.setAttribute('transform', `translate(110 120) rotate(-14) scale(${s.toFixed(3)})`);
    },
  };
}

function cajaFuerte(g, kit, op) {
  sombraContacto(g, kit, { y: 240, ancho: 440, claro: op.claro });
  pieza(g, kit, { tipo: 'rect', x: -210, y: -220, w: 420, h: 440, r: 26 }, { base: '#4A5068', oscuro: '#2A2E3F' });
  // Interior (visible al abrir)
  svgEl('rect', { x: -176, y: -186, width: 352, height: 372, rx: 12, fill: '#0E0F15' }, g);
  const interior = svgEl('g', {}, g);
  for (let i = 0; i < 3; i += 1) {
    svgEl('rect', { x: -120 + i * 8, y: 90 - i * 26, width: 240, height: 22, rx: 4, fill: '#57C98A', stroke: '#2E8A59', 'stroke-width': 2 }, interior);
  }
  texto(interior, op.subtexto || '', { x: 0, y: -40, fs: 40, color: LAB.blanco });
  // Puerta con bisagra a la izquierda
  const puerta = svgEl('g', {}, g);
  pieza(puerta, kit, { tipo: 'rect', x: -176, y: -186, w: 352, h: 372, r: 12 }, { base: '#5C637E', oscuro: '#353A50', luz: 10 });
  const dial = svgEl('g', { transform: 'translate(20 -10)' }, puerta);
  pieza(dial, kit, { tipo: 'circle', cx: 0, cy: 0, r: 78 }, { base: '#C9CCD8', oscuro: '#8D91A3', luz: 8 });
  const aguja = svgEl('g', {}, dial);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    svgEl('line', { x1: Math.cos(a) * 58, y1: Math.sin(a) * 58, x2: Math.cos(a) * 70, y2: Math.sin(a) * 70, stroke: LAB.tinta, 'stroke-width': 3 }, aguja);
  }
  svgEl('circle', { cx: 0, cy: 0, r: 22, fill: '#6E7389', stroke: LAB.tinta, 'stroke-width': 3 }, aguja);
  svgEl('rect', { x: -4, y: -56, width: 8, height: 34, fill: acento(op.acento || 'naranja').base }, aguja);
  svgEl('rect', { x: -150, y: -40, width: 22, height: 90, rx: 8, fill: '#C9CCD8', stroke: LAB.tinta, 'stroke-width': 3 }, puerta);
  const abrir = op.accion === 'abrir';
  return {
    puntos: { dial: [20, -10], puerta: [-120, 0], interior: [0, 60] },
    actualizar(p, t) {
      const giro = ease.inOut(lim(p / 0.5)) * 300 + Math.sin(t * 0.8) * 3;
      aguja.setAttribute('transform', `rotate(${giro.toFixed(1)})`);
      const q = abrir ? ease.inOut(lim((p - 0.5) / 0.4)) : 0;
      // Apertura: la puerta se "aplana" hacia la bisagra izquierda (x = -176).
      const sx = 1 - q * 1.15;
      puerta.setAttribute('transform', `translate(-176 0) scale(${sx.toFixed(3)} 1) translate(176 0)`);
      interior.setAttribute('opacity', q.toFixed(3));
    },
  };
}

function candado(g, kit, op) {
  sombraContacto(g, kit, { y: 210, ancho: 300, claro: op.claro });
  const arco = svgEl('path', {
    d: 'M -80 0 L -80 -90 A 80 80 0 0 1 80 -90 L 80 0',
    fill: 'none', stroke: '#B9BDCB', 'stroke-width': 30, 'stroke-linecap': 'round',
  }, g);
  const arcoContorno = svgEl('path', {
    d: 'M -80 0 L -80 -90 A 80 80 0 0 1 80 -90 L 80 0',
    fill: 'none', stroke: LAB.tinta, 'stroke-width': 3, opacity: 0.55,
  }, g);
  const ac = acento(op.acento || 'ambar');
  pieza(g, kit, { tipo: 'rect', x: -140, y: -20, w: 280, h: 220, r: 34 }, { base: ac.base, oscuro: ac.oscuro });
  svgEl('circle', { cx: 0, cy: 70, r: 22, fill: LAB.tinta }, g);
  svgEl('path', { d: 'M -10 80 L 10 80 L 16 136 L -16 136 Z', fill: LAB.tinta }, g);
  return {
    puntos: { arco: [0, -150], cuerpo: [0, 90] },
    actualizar(p) {
      // Acción: el arco baja y cierra (con un pequeño rebote).
      const q = ease.back(lim((p - 0.2) / 0.4));
      const y = -70 * (1 - q);
      arco.setAttribute('transform', `translate(0 ${y.toFixed(1)})`);
      arcoContorno.setAttribute('transform', `translate(0 ${y.toFixed(1)})`);
    },
  };
}

function casa(g, kit, op) {
  sombraContacto(g, kit, { y: 210, ancho: 440, claro: op.claro });
  const ac = acento(op.acento || 'naranja');
  pieza(g, kit, { tipo: 'rect', x: -170, y: -40, w: 340, h: 240, r: 6 }, { base: LAB.papel, oscuro: LAB.papelSombra });
  pieza(g, kit, { tipo: 'path', d: 'M -205 -30 L 0 -200 L 205 -30 Z', caja: { x: -205, y: -200, w: 410, h: 170 } }, { base: ac.base, oscuro: ac.oscuro });
  pieza(g, kit, { tipo: 'rect', x: -40, y: 70, w: 80, h: 130, r: 4 }, { base: '#6B4A3A', oscuro: '#3F2B22', luz: 8, brillo: false });
  const ventanas = [];
  for (const vx of [-125, 65]) {
    const v = svgEl('rect', { x: vx, y: 20, width: 60, height: 60, rx: 4, fill: '#1E2130', stroke: LAB.tinta, 'stroke-width': 3 }, g);
    ventanas.push(v);
  }
  return {
    puntos: { techo: [0, -150], puerta: [0, 130], ventana: [-95, 50] },
    actualizar(p) {
      // Acción: se encienden las ventanas.
      ventanas.forEach((v, i) => {
        const q = lim((p - 0.3 - i * 0.15) / 0.1);
        v.setAttribute('fill', q > 0.5 ? LAB.ambar : '#1E2130');
      });
    },
  };
}

function banco(g, kit, op) {
  sombraContacto(g, kit, { y: 232, ancho: 520, claro: op.claro });
  pieza(g, kit, { tipo: 'rect', x: -250, y: 180, w: 500, h: 40, r: 4 }, { base: '#C9C3B5', oscuro: '#A39C8C', luz: 8, brillo: false });
  pieza(g, kit, { tipo: 'rect', x: -220, y: 150, w: 440, h: 34, r: 4 }, { base: LAB.papel, oscuro: LAB.papelSombra, luz: 8, brillo: false });
  svgEl('rect', { x: -200, y: -80, width: 400, height: 232, fill: '#1A1C26' }, g);
  const columnas = svgEl('g', {}, g);
  for (let i = 0; i < 4; i += 1) {
    pieza(columnas, kit, { tipo: 'rect', x: -186 + i * 110, y: -80, w: 46, h: 232, r: 2 }, { base: LAB.papel, oscuro: LAB.papelSombra, luz: 10, brillo: false });
  }
  pieza(g, kit, { tipo: 'rect', x: -230, y: -110, w: 460, h: 36, r: 4 }, { base: LAB.papel, oscuro: LAB.papelSombra, luz: 8, brillo: false });
  pieza(g, kit, { tipo: 'path', d: 'M -250 -112 L 0 -230 L 250 -112 Z', caja: { x: -250, y: -230, w: 500, h: 118 } }, { base: LAB.papel, oscuro: LAB.papelSombra, luz: 10 });
  const ac = acento(op.acento || 'azul');
  svgEl('rect', { x: -86, y: -100, width: 172, height: 20, fill: ac.base }, g);
  texto(g, op.texto || 'BANCO', { x: 0, y: -146, fs: 34, mono: true, color: LAB.tinta, mayusculas: true });
  const puerta = svgEl('rect', { x: -32, y: 60, width: 64, height: 92, fill: '#0B0C11' }, g);
  return {
    puntos: { fachada: [0, -150], puerta: [0, 100], columnas: [-140, 40] },
    actualizar(p) {
      // Acción: la puerta se cierra (persiana baja).
      const q = ease.inOut(lim((p - 0.3) / 0.4));
      puerta.setAttribute('fill', q > 0.02 ? '#3A3E4F' : '#0B0C11');
      puerta.setAttribute('height', (92 * q).toFixed(1));
    },
  };
}

function cronometro(g, kit, op) {
  sombraContacto(g, kit, { y: 225, ancho: 340, claro: op.claro });
  const ac = acento(op.acento || 'naranja');
  pieza(g, kit, { tipo: 'rect', x: -26, y: -232, w: 52, h: 46, r: 8 }, { base: '#D7D3C8', oscuro: '#9E998C', luz: 6, brillo: false });
  pieza(g, kit, { tipo: 'rect', x: -50, y: -252, w: 100, h: 26, r: 10 }, { base: ac.base, oscuro: ac.oscuro, luz: 6, brillo: false });
  pieza(g, kit, { tipo: 'rect', x: 118, y: -168, w: 40, h: 30, r: 8, }, { base: ac.base, oscuro: ac.oscuro, luz: 6, brillo: false });
  pieza(g, kit, { tipo: 'circle', cx: 0, cy: 0, r: 190 }, { base: ac.base, oscuro: ac.oscuro, luz: 22 });
  pieza(g, kit, { tipo: 'circle', cx: 0, cy: 0, r: 150 }, { base: '#ECE8DE', oscuro: '#B8B2A4', luz: 14 });
  svgEl('rect', { x: -118, y: -50, width: 236, height: 100, rx: 16, fill: '#15171F', stroke: LAB.tinta, 'stroke-width': 3 }, g);
  const digitos = texto(g, '0000', { x: 0, y: 24, fs: 64, mono: true, color: LAB.blanco });
  const vfinal = Number(op.valor ?? 0) || 0;
  const ceros = Math.max(4, String(Math.round(Math.abs(vfinal))).length);
  return {
    puntos: { pantalla: [0, 0], boton: [0, -240], borde: [190, 0] },
    actualizar(p) {
      const v = Math.round(vfinal * ease.out(lim(p)));
      digitos.textContent = String(v).padStart(ceros, '0');
    },
  };
}

/* ------------------------------------------------------------------ objetos de representación
 * Para contar ideas, no solo cosas: tiempo (calendario, reloj_arena), decisión (balanza),
 * ahorro (alcancia), personas (persona), trampa (cadena) y lo oculto (lupa).
 */
function calendario(g, kit, op) {
  sombraContacto(g, kit, { y: 210, ancho: 340, claro: op.claro });
  const ac = acento(op.acento || 'naranja');
  pieza(g, kit, { tipo: 'rect', x: -150, y: -150, w: 300, h: 330, r: 22 }, { base: LAB.papel, oscuro: LAB.papelSombra });
  pieza(g, kit, { tipo: 'rect', x: -150, y: -150, w: 300, h: 92, r: 22 }, { base: ac.base, oscuro: ac.oscuro, brillo: false });
  for (const x of [-80, 80]) {
    svgEl('rect', { x: x - 9, y: -182, width: 18, height: 56, rx: 9, fill: '#B9BDCB', stroke: LAB.tinta, 'stroke-width': 3 }, g);
  }
  texto(g, op.subtexto || 'MES', { x: 0, y: -90, fs: 34, mono: true, color: LAB.blanco, mayusculas: true });
  const hoja = svgEl('g', {}, g);
  svgEl('rect', { x: -138, y: -50, width: 276, height: 218, rx: 10, fill: LAB.papel }, hoja);
  const num = texto(hoja, '', { x: 0, y: 92, fs: 130, color: LAB.tinta });
  const ini = Number(op.valor ?? 1);
  const fin = Number(op.hasta ?? ini + 11);
  return {
    puntos: { hoja: [0, 50], cabecera: [0, -110] },
    actualizar(p) {
      // Acción: las hojas se arrancan una tras otra y el número avanza.
      const q = lim(p);
      const n = Math.round(ini + (fin - ini) * q);
      num.textContent = String(n);
      const f = (q * (fin - ini)) % 1;
      hoja.setAttribute('transform', q > 0 && q < 1 ? `translate(0 ${(-f * 30).toFixed(1)}) rotate(${(-f * 8).toFixed(1)} -138 -50)` : '');
    },
  };
}

function relojArena(g, kit, op) {
  sombraContacto(g, kit, { y: 220, ancho: 260, claro: op.claro });
  const ac = acento(op.acento || 'ambar');
  pieza(g, kit, { tipo: 'rect', x: -130, y: -210, w: 260, h: 34, r: 8 }, { base: '#8A6A4A', oscuro: '#5E472F', brillo: false });
  pieza(g, kit, { tipo: 'rect', x: -130, y: 176, w: 260, h: 34, r: 8 }, { base: '#8A6A4A', oscuro: '#5E472F', brillo: false });
  const vidrio = 'M -100 -176 L 100 -176 L 100 -150 Q 100 -40 14 0 Q 100 40 100 150 L 100 176 L -100 176 L -100 150 Q -100 40 -14 0 Q -100 -40 -100 -150 Z';
  svgEl('path', { d: vidrio, fill: '#BFD3F2', 'fill-opacity': 0.16, stroke: '#D7E3F7', 'stroke-width': 4 }, g);
  const arriba = svgEl('path', { fill: ac.base }, g);
  const abajo = svgEl('path', { fill: ac.base }, g);
  const chorro = svgEl('rect', { x: -4, y: -4, width: 8, height: 150, fill: ac.base }, g);
  return {
    puntos: { arriba: [0, -100], abajo: [0, 120] },
    actualizar(p) {
      // Acción: la arena cae de arriba a abajo.
      const q = lim(p);
      const hA = 130 * (1 - q);
      arriba.setAttribute('d', hA > 1 ? `M ${(-90 * hA / 130).toFixed(1)} ${(-10 - hA).toFixed(1)} L ${(90 * hA / 130).toFixed(1)} ${(-10 - hA).toFixed(1)} L 0 -10 Z` : 'M 0 0');
      const hB = 120 * q;
      abajo.setAttribute('d', `M -92 170 L 92 170 L ${(92 - hB * 0.6).toFixed(1)} ${(170 - hB).toFixed(1)} L ${(-92 + hB * 0.6).toFixed(1)} ${(170 - hB).toFixed(1)} Z`);
      chorro.setAttribute('opacity', q > 0.01 && q < 0.99 ? '1' : '0');
    },
  };
}

function balanza(g, kit, op) {
  sombraContacto(g, kit, { y: 220, ancho: 300, claro: op.claro });
  pieza(g, kit, { tipo: 'rect', x: -110, y: 186, w: 220, h: 34, r: 10 }, { base: '#B9BDCB', oscuro: '#7E8396', brillo: false });
  pieza(g, kit, { tipo: 'rect', x: -14, y: -150, w: 28, h: 340, r: 8 }, { base: '#B9BDCB', oscuro: '#7E8396', brillo: false });
  const brazo = svgEl('g', {}, g);
  pieza(brazo, kit, { tipo: 'rect', x: -230, y: -164, w: 460, h: 24, r: 12 }, { base: LAB.ambar, oscuro: LAB.ambarOscuro, brillo: false });
  svgEl('circle', { cx: 0, cy: -152, r: 22, fill: LAB.ambarOscuro, stroke: LAB.tinta, 'stroke-width': 3 }, g);
  const platos = [-210, 210].map((x, i) => {
    const pl = svgEl('g', {}, g);
    svgEl('line', { x1: -60, y1: 0, x2: 0, y2: -120, stroke: '#7E8396', 'stroke-width': 4 }, pl);
    svgEl('line', { x1: 60, y1: 0, x2: 0, y2: -120, stroke: '#7E8396', 'stroke-width': 4 }, pl);
    pieza(pl, kit, { tipo: 'path', d: 'M -90 0 L 90 0 Q 70 46 0 46 Q -70 46 -90 0 Z', caja: { x: -90, y: 0, w: 180, h: 46 } }, { base: acento(i ? op.acento2 || 'verde' : op.acento || 'naranja').base, oscuro: acento(i ? op.acento2 || 'verde' : op.acento || 'naranja').oscuro, brillo: false });
    const et = [op.texto, op.subtexto][i];
    if (et) texto(pl, et, { x: 0, y: 100, fs: 30, mono: true, color: LAB.blanco, mayusculas: true });
    return { pl, x };
  });
  return {
    puntos: { izquierda: [-210, 0], derecha: [210, 0], centro: [0, -152] },
    actualizar(p, t) {
      // Acción: se inclina hacia la izquierda (lo que pesa más) con un leve vaivén al asentarse.
      const q = ease.back(lim(p));
      const ang = 14 * q + Math.sin((t || 0) * 2) * 0.6 * (1 - lim(p));
      const rad = (ang * Math.PI) / 180;
      brazo.setAttribute('transform', `rotate(${(-ang).toFixed(2)} 0 -152)`);
      platos.forEach(({ pl, x }) => {
        const y = -152 + 120 - x * Math.sin(-rad);
        pl.setAttribute('transform', `translate(${(x * Math.cos(rad)).toFixed(1)} ${y.toFixed(1)})`);
      });
    },
  };
}

function alcancia(g, kit, op) {
  sombraContacto(g, kit, { y: 190, ancho: 360, claro: op.claro });
  const ac = acento(op.acento || 'lila');
  for (const x of [-100, 70]) pieza(g, kit, { tipo: 'rect', x: x - 10, y: 110, w: 50, h: 76, r: 12 }, { base: ac.base, oscuro: ac.oscuro, brillo: false });
  pieza(g, kit, { tipo: 'path', d: 'M -60 -150 L -20 -98 L -96 -90 Z', caja: { x: -96, y: -150, w: 76, h: 60 } }, { base: ac.base, oscuro: ac.oscuro, brillo: false });
  pieza(g, kit, { tipo: 'ellipse', cx: 0, cy: 10, rx: 190, ry: 140 }, { base: ac.base, oscuro: ac.oscuro });
  pieza(g, kit, { tipo: 'ellipse', cx: 196, cy: 20, rx: 36, ry: 46 }, { base: ac.base, oscuro: ac.oscuro, brillo: false });
  for (const y of [6, 34]) svgEl('circle', { cx: 200, cy: y, r: 7, fill: LAB.tinta }, g);
  svgEl('circle', { cx: 110, cy: -40, r: 11, fill: LAB.tinta }, g);
  svgEl('rect', { x: -50, y: -134, width: 100, height: 14, rx: 7, fill: LAB.tinta }, g);
  const moneda = svgEl('g', {}, g);
  svgEl('ellipse', { cx: 0, cy: 0, rx: 44, ry: 44, fill: LAB.ambar, stroke: LAB.ambarOscuro, 'stroke-width': 5 }, moneda);
  if (op.texto) texto(g, op.texto, { x: 0, y: 40, fs: 44, color: LAB.tinta });
  return {
    puntos: { ranura: [0, -127], cuerpo: [0, 10] },
    actualizar(p) {
      // Acción: una moneda cae y entra por la ranura.
      const q = lim(p);
      const y = -330 + 210 * ease.in(lim(q / 0.8));
      const sx = q > 0.75 ? Math.max(0.05, 1 - (q - 0.75) * 4) : 1;
      moneda.setAttribute('transform', `translate(0 ${y.toFixed(1)}) scale(${sx.toFixed(2)} 1)`);
      moneda.setAttribute('opacity', q > 0 && q < 1 ? '1' : '0');
    },
  };
}

function persona(g, kit, op) {
  sombraContacto(g, kit, { y: 230, ancho: 280, claro: op.claro });
  const ac = acento(op.acento || 'azul');
  // Con `valor` (edad inicial) y `hasta` (edad final), `accionar` la envejece; si no, se preocupa.
  const envejece = Number.isFinite(Number(op.valor)) && Number.isFinite(Number(op.hasta));
  const cuerpo = svgEl('g', {}, g);
  pieza(cuerpo, kit, { tipo: 'path', d: 'M -130 230 L -130 120 Q -130 20 0 20 Q 130 20 130 120 L 130 230 Z', caja: { x: -130, y: 20, w: 260, h: 210 } }, { base: ac.base, oscuro: ac.oscuro });
  const cabeza = svgEl('g', {}, cuerpo);
  pieza(cabeza, kit, { tipo: 'circle', cx: 0, cy: -80, r: 82 }, { base: '#E9C9A8', oscuro: '#B98E68' });
  const pelo = svgEl('path', { d: 'M -84 -86 Q -86 -170 0 -168 Q 86 -170 84 -86 Q 60 -128 0 -126 Q -52 -126 -84 -86 Z', fill: '#3B2A20', stroke: LAB.tinta, 'stroke-width': 3 }, cabeza);
  // `mayor`: persona mayor fija (pelo canoso recogido, arrugas y lentes), sin contador de años.
  if (op.mayor) {
    pelo.setAttribute('fill', '#D2D2D2');
    cabeza.insertBefore(svgEl('circle', { cx: 0, cy: -178, r: 34, fill: '#D2D2D2', stroke: LAB.tinta, 'stroke-width': 3 }), cabeza.firstChild);
  }
  const arrugas = svgEl('g', { opacity: op.mayor ? 1 : 0 }, cabeza);
  for (const yy of [-118, -106]) svgEl('path', { d: `M -30 ${yy} Q 0 ${yy - 6} 30 ${yy}`, fill: 'none', stroke: '#9C7556', 'stroke-width': 4, 'stroke-linecap': 'round' }, arrugas);
  for (const sx of [-1, 1]) svgEl('path', { d: `M ${sx * 50} -92 L ${sx * 62} -98 M ${sx * 50} -82 L ${sx * 64} -82`, fill: 'none', stroke: '#9C7556', 'stroke-width': 3, 'stroke-linecap': 'round' }, arrugas);
  const lentes = svgEl('g', { opacity: op.mayor ? 1 : 0 }, cabeza);
  for (const x of [-28, 28]) svgEl('circle', { cx: x, cy: -86, r: 20, fill: 'none', stroke: LAB.tinta, 'stroke-width': 4 }, lentes);
  svgEl('line', { x1: -8, y1: -86, x2: 8, y2: -86, stroke: LAB.tinta, 'stroke-width': 4 }, lentes);
  const ojos = [-28, 28].map((x) => svgEl('ellipse', { cx: x, cy: -86, rx: 8, ry: 11, fill: LAB.tinta }, cabeza));
  const boca = svgEl('path', { d: 'M -26 -44 Q 0 -30 26 -44', fill: 'none', stroke: LAB.tinta, 'stroke-width': 6, 'stroke-linecap': 'round' }, cabeza);
  const edad = envejece ? texto(g, `${Math.round(Number(op.valor))} años`, { x: 0, y: 160, fs: 40, mono: true, color: LAB.blanco }) : null;
  if (!envejece && op.texto) texto(g, op.texto, { x: 0, y: 160, fs: 36, mono: true, color: LAB.blanco, mayusculas: true });
  return {
    puntos: { cabeza: [0, -80], cuerpo: [0, 140] },
    actualizar(p, t) {
      const q = lim(p);
      if (envejece) {
        // Acción: pasan los años (pelo canoso, arrugas, lentes, espalda cansada).
        const e = ease.inOut(q);
        pelo.setAttribute('fill', mezclaHex('#3B2A20', '#D2D2D2', e));
        arrugas.setAttribute('opacity', lim((e - 0.35) / 0.4).toFixed(3));
        lentes.setAttribute('opacity', lim((e - 0.6) / 0.25).toFixed(3));
        boca.setAttribute('d', `M -26 -44 Q 0 ${(-30 - 18 * e).toFixed(1)} 26 -44`);
        edad.textContent = `${Math.round(mezclaNum(Number(op.valor), Number(op.hasta), q))} años`;
        cabeza.setAttribute('transform', `translate(0 ${(10 * e).toFixed(1)})`);
        cuerpo.setAttribute('transform', `translate(0 ${(Math.sin((t || 0) * 1.6) * 3).toFixed(2)})`);
        return;
      }
      // Acción: se preocupa (boca hacia abajo, ojos más abiertos) y tiembla un instante.
      const curva = mezclaNum(14, -12, ease.inOut(q));
      boca.setAttribute('d', `M -26 -44 Q 0 ${(-44 + curva).toFixed(1)} 26 -44`);
      ojos.forEach((o) => o.setAttribute('ry', (11 + 4 * q).toFixed(1)));
      const temblor = q > 0 && q < 1 ? Math.sin((t || 0) * 40) * 3 * (1 - q) : 0;
      cuerpo.setAttribute('transform', `translate(${temblor.toFixed(2)} ${(Math.sin((t || 0) * 1.6) * 3).toFixed(2)})`);
    },
  };
}

function mezclaHex(a, b, p) {
  const c = [1, 3, 5].map((i) => Math.round(mezclaNum(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), lim(p))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function mezclaNum(a, b, p) {
  return a + (b - a) * p;
}

function cadena(g, kit, op) {
  sombraContacto(g, kit, { y: 200, ancho: 300, claro: op.claro });
  const eslabones = svgEl('g', {}, g);
  const n = 6;
  const piezas = [];
  for (let i = 0; i < n; i += 1) {
    const e = svgEl('g', {}, eslabones);
    const vertical = i % 2 === 1;
    svgEl('rect', { x: vertical ? -22 : -44, y: vertical ? -44 : -22, width: vertical ? 44 : 88, height: vertical ? 88 : 44, rx: 22, fill: 'none', stroke: '#9EA3B5', 'stroke-width': 16 }, e);
    svgEl('rect', { x: vertical ? -22 : -44, y: vertical ? -44 : -22, width: vertical ? 44 : 88, height: vertical ? 88 : 44, rx: 22, fill: 'none', stroke: LAB.tinta, 'stroke-width': 3, opacity: 0.5 }, e);
    piezas.push(e);
  }
  const bola = svgEl('g', {}, g);
  pieza(bola, kit, { tipo: 'circle', cx: 0, cy: 0, r: 90 }, { base: '#3A3E4F', oscuro: '#1E2030' });
  if (op.texto) texto(bola, op.texto, { x: 0, y: 16, fs: 44, color: LAB.blanco });
  return {
    puntos: { bola: [150, 110], cadena: [-100, -60] },
    actualizar(p, t) {
      // Acción: la cadena se tensa (de floja a recta) y la bola da un tirón.
      const q = ease.out(lim(p));
      piezas.forEach((e, i) => {
        const u = i / (n - 1);
        const x = -230 + u * 380;
        const comba = (1 - q) * 70 * Math.sin(u * Math.PI);
        const y = -100 + u * 210 + comba;
        e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(30 + (i % 2) * 10).toFixed(1)})`);
      });
      const tiron = q > 0 && q < 1 ? Math.sin(q * Math.PI) * 18 : 0;
      bola.setAttribute('transform', `translate(${(170 + tiron).toFixed(1)} 120)`);
    },
  };
}

function lupa(g, kit, op) {
  sombraContacto(g, kit, { y: 230, ancho: 260, claro: op.claro });
  const cuerpo = svgEl('g', {}, g);
  const mango = svgEl('g', { transform: 'translate(96 96) rotate(-45)' }, cuerpo);
  pieza(mango, kit, { tipo: 'rect', x: -28, y: 0, w: 56, h: 190, r: 24 }, { base: '#5A3A2A', oscuro: '#3A2418', brillo: false });
  const aro = svgEl('g', {}, cuerpo);
  svgEl('circle', { cx: 0, cy: 0, r: 130, fill: '#BFD3F2', 'fill-opacity': 0.14 }, aro);
  svgEl('circle', { cx: 0, cy: 0, r: 130, fill: 'none', stroke: '#B9BDCB', 'stroke-width': 26 }, aro);
  svgEl('circle', { cx: 0, cy: 0, r: 130, fill: 'none', stroke: LAB.tinta, 'stroke-width': 3, opacity: 0.5 }, aro);
  svgEl('ellipse', { cx: -50, cy: -60, rx: 34, ry: 14, fill: '#FFFFFF', 'fill-opacity': 0.4, transform: 'rotate(-35 -50 -60)' }, aro);
  if (op.texto) texto(aro, op.texto, { x: 0, y: 14, fs: 40, mono: true, color: LAB.blanco });
  return {
    puntos: { lente: [0, 0], mango: [110, 170] },
    actualizar(p, t) {
      // Acción: recorre de lado a lado buscando (y se detiene al encontrar).
      const q = lim(p);
      const x = q > 0 && q < 1 ? Math.sin(q * Math.PI * 2) * 60 : 0;
      cuerpo.setAttribute('transform', `translate(${x.toFixed(1)} ${(Math.sin((t || 0) * 1.3) * 3).toFixed(1)})`);
    },
  };
}

/* ---- cajero automático: piezas que acompañan al actor `cajero` (escena.js) */

/** Interior del cajero en corte: canal con rodillos. Con `subtexto` se traba y lo muestra. */
function cajeroCorte(g, kit, op) {
  sombraContacto(g, kit, { y: 190, ancho: 620, claro: op.claro });
  pieza(g, kit, { tipo: 'rect', x: -340, y: -170, w: 680, h: 340, r: 30 }, { base: '#4A5575', oscuro: '#2B3350' });
  svgEl('rect', { x: -312, y: -104, width: 624, height: 208, rx: 16, fill: '#141826', stroke: LAB.tinta, 'stroke-width': 3 }, g);
  // Boca de salida: por aquí bajan los billetes hacia la ranura.
  svgEl('rect', { x: -290, y: 96, width: 580, height: 75, fill: '#141826' }, g);
  texto(g, op.texto || 'POR DENTRO', { x: -300, y: -118, fs: 36, mono: true, color: LAB.blanco, ancla: 'start', mayusculas: true });
  svgEl('rect', { x: -312, y: -44, width: 624, height: 88, fill: '#232A40' }, g);
  const rodillos = [];
  for (let i = 0; i < 6; i += 1) {
    for (const y of [-70, 70]) {
      const r = svgEl('g', {}, g);
      svgEl('circle', { r: 27, fill: '#C9CCD8', stroke: LAB.tinta, 'stroke-width': 3 }, r);
      svgEl('circle', { r: 8, fill: '#5C637E' }, r);
      svgEl('line', { x1: 0, y1: -24, x2: 0, y2: -10, stroke: '#5C637E', 'stroke-width': 6, 'stroke-linecap': 'round' }, r);
      rodillos.push({ r, x: -260 + i * 104, y, sentido: y < 0 ? 1 : -1 });
    }
  }
  const aviso = op.subtexto ? svgEl('g', { opacity: 0 }, g) : null;
  if (aviso) {
    svgEl('rect', { x: 116, y: -160, width: 196, height: 54, rx: 12, fill: LAB.naranja }, aviso);
    texto(aviso, op.subtexto, { x: 214, y: -120, fs: 36, mono: true, color: LAB.blanco, mayusculas: true });
  }
  return {
    puntos: { canal: [0, 0], salida: [0, 134] },
    actualizar(p, t) {
      // Acción: los rodillos giran; si hay falla, frenan en seco y el eje tiembla.
      const q = lim(p);
      const giro = aviso ? ease.out(lim(q / 0.5)) * 300 : q * 1080;
      const traba = aviso && q > 0.5 && q < 1 ? Math.sin((t || 0) * 46) * 5 * (1 - q) * 2 : 0;
      rodillos.forEach((o) => o.r.setAttribute('transform', `translate(${o.x} ${o.y}) rotate(${(giro * o.sentido + traba).toFixed(1)})`));
      if (aviso) aviso.setAttribute('opacity', lim((q - 0.5) / 0.15).toFixed(3));
    },
  };
}

/** Tapa de plástico que el ladrón pega sobre la ranura. Accionar: se arranca. */
function tapa(g, kit, op) {
  sombraContacto(g, kit, { y: 66, ancho: 520, claro: op.claro });
  const cuerpo = svgEl('g', {}, g);
  for (const x of [-244, 196]) svgEl('rect', { x, y: -52, width: 48, height: 104, rx: 6, fill: LAB.ambar, 'fill-opacity': 0.85 }, cuerpo);
  pieza(cuerpo, kit, { tipo: 'rect', x: -270, y: -42, w: 540, h: 84, r: 14 }, { base: '#7A86AB', oscuro: '#4A5575', luz: 9 });
  svgEl('rect', { x: -220, y: -7, width: 440, height: 14, rx: 7, fill: '#2B3350' }, cuerpo);
  // Esquina levantada: la pista que delata la trampa.
  svgEl('path', { d: 'M 212 -42 L 276 -66 L 270 4 Z', fill: '#C3CBE4', stroke: LAB.tinta, 'stroke-width': 3, 'stroke-linejoin': 'round' }, cuerpo);
  return {
    puntos: { esquina: [258, -40], centro: [0, 0] },
    actualizar(p) {
      const q = ease.in(lim(p));
      cuerpo.setAttribute('transform', `translate(${(q * 130).toFixed(1)} ${(-q * 150).toFixed(1)}) rotate(${(-q * 26).toFixed(1)} -270 0)`);
      cuerpo.setAttribute('opacity', (1 - lim((q - 0.75) / 0.25)).toFixed(3));
    },
  };
}

/** Ladrón encapuchado. Accionar: se asoma y sonríe. */
function ladron(g, kit, op) {
  sombraContacto(g, kit, { y: 230, ancho: 290, claro: op.claro });
  const cuerpo = svgEl('g', {}, g);
  pieza(cuerpo, kit, { tipo: 'path', d: 'M -140 230 L -138 120 Q -130 24 0 20 Q 130 24 138 120 L 140 230 Z', caja: { x: -140, y: 20, w: 280, h: 210 } }, { base: '#5B5F78', oscuro: '#34374B' });
  const cabeza = svgEl('g', {}, cuerpo);
  pieza(cabeza, kit, { tipo: 'path', d: 'M -106 24 Q -132 -176 0 -186 Q 132 -176 106 24 Q 0 66 -106 24 Z', caja: { x: -120, y: -186, w: 240, h: 230 } }, { base: '#6C718D', oscuro: '#3E425A' });
  svgEl('ellipse', { cx: 0, cy: -66, rx: 72, ry: 82, fill: '#14151D', stroke: LAB.tinta, 'stroke-width': 3 }, cabeza);
  const ojos = [-28, 28].map((x) => svgEl('ellipse', { cx: x, cy: -82, rx: 13, ry: 9, fill: LAB.ambar }, cabeza));
  const boca = svgEl('path', { d: 'M -24 -34 Q 0 -34 24 -34', fill: 'none', stroke: LAB.ambar, 'stroke-width': 6, 'stroke-linecap': 'round' }, cabeza);
  for (const x of [-22, 22]) svgEl('line', { x1: x, y1: 44, x2: x * 1.2, y2: 112, stroke: LAB.blanco, 'stroke-width': 6, 'stroke-linecap': 'round' }, cuerpo);
  return {
    puntos: { cabeza: [0, -80], mano: [-130, 130] },
    actualizar(p, t) {
      const q = ease.inOut(lim(p));
      boca.setAttribute('d', `M -24 -34 Q 0 ${(-34 + 22 * q).toFixed(1)} 24 -34`);
      ojos.forEach((o) => o.setAttribute('ry', (9 - 3 * q).toFixed(1)));
      cabeza.setAttribute('transform', `rotate(${(-9 * q).toFixed(1)} 0 30)`);
      cuerpo.setAttribute('transform', `translate(0 ${(Math.sin((t || 0) * 1.4) * 3).toFixed(2)})`);
    },
  };
}

/** Tarjeta que gira y enseña el teléfono del reverso (`texto`). */
function tarjetaReverso(g, kit, op) {
  const ac = acento(op.acento || 'azul');
  sombraContacto(g, kit, { y: 190, ancho: 380, claro: op.claro });
  const cuerpo = svgEl('g', {}, g);
  const marco = { tipo: 'rect', x: -215, y: -135, w: 430, h: 270, r: 24 };
  const frente = svgEl('g', {}, cuerpo);
  pieza(frente, kit, marco, { base: ac.base, oscuro: ac.oscuro });
  svgEl('rect', { x: -170, y: -70, width: 70, height: 52, rx: 8, fill: LAB.ambar, stroke: LAB.ambarOscuro, 'stroke-width': 3 }, frente);
  texto(frente, '•••• 4821', { x: -170, y: 64, fs: 40, mono: true, color: LAB.blanco, ancla: 'start' });
  const reverso = svgEl('g', { opacity: 0 }, cuerpo);
  pieza(reverso, kit, marco, { base: ac.base, oscuro: ac.oscuro, brillo: false });
  svgEl('rect', { x: -215, y: -100, width: 430, height: 58, fill: LAB.tinta }, reverso);
  svgEl('rect', { x: -190, y: -12, width: 380, height: 116, rx: 14, fill: LAB.papel }, reverso);
  texto(reverso, op.subtexto || 'Atención 24 h', { x: 0, y: 28, fs: 34, mono: true, color: LAB.tinta });
  texto(reverso, op.texto || '800 555 0134', { x: 0, y: 84, fs: 52, color: LAB.naranjaOscuro });
  return {
    puntos: { telefono: [0, 60], chip: [-135, -44] },
    actualizar(p) {
      const c = Math.cos(ease.inOut(lim(p)) * Math.PI);
      frente.setAttribute('opacity', c >= 0 ? '1' : '0');
      reverso.setAttribute('opacity', c < 0 ? '1' : '0');
      cuerpo.setAttribute('transform', `scale(${Math.max(0.03, Math.abs(c)).toFixed(3)} 1)`);
    },
  };
}

/** Bandeja interna donde caen los billetes no entregados. Accionar: se llena. */
function bandeja(g, kit, op) {
  sombraContacto(g, kit, { y: 150, ancho: 480, claro: op.claro });
  svgEl('path', { d: 'M -250 -110 L 250 -110 L 220 130 L -220 130 Z', fill: '#1A1F30', stroke: LAB.tinta, 'stroke-width': 3 }, g);
  const pila = [];
  for (let i = 0; i < 5; i += 1) {
    const b = svgEl('g', { opacity: 0 }, g);
    svgEl('rect', { x: -110, y: -34, width: 220, height: 68, rx: 8, fill: LAB.verde, stroke: '#1B6B45', 'stroke-width': 4 }, b);
    svgEl('circle', { r: 17, fill: '#BFEBD2', stroke: '#1B6B45', 'stroke-width': 3 }, b);
    pila.push({ b, x: [-66, 58, -20, 74, -50][i], y: [-6, -14, -36, -50, -62][i], rot: [-7, 9, 3, -11, 6][i] });
  }
  pieza(g, kit, { tipo: 'path', d: 'M -238 10 L 238 10 L 220 130 L -220 130 Z', caja: { x: -238, y: 10, w: 476, h: 120 } }, { base: LAB.naranja, oscuro: LAB.naranjaOscuro, luz: 10, brillo: false });
  texto(g, op.texto || 'RECHAZO', { x: 0, y: 90, fs: 54, mono: true, color: LAB.blanco, mayusculas: true });
  return {
    puntos: { boca: [0, -90], rotulo: [0, 74] },
    actualizar(p) {
      pila.forEach((o, i) => {
        const q = ease.out(lim((lim(p) - i * 0.15) / 0.3));
        o.b.setAttribute('opacity', lim(q * 3).toFixed(3));
        o.b.setAttribute('transform', `translate(${o.x} ${(o.y - (1 - q) * 120).toFixed(1)}) rotate(${(o.rot * q).toFixed(1)})`);
      });
    },
  };
}

/** Foto de la pantalla del cajero (prueba). Accionar: destello y revelado. */
function foto(g, kit, op) {
  sombraContacto(g, kit, { y: 220, ancho: 320, claro: op.claro });
  pieza(g, kit, { tipo: 'rect', x: -170, y: -200, w: 340, h: 400, r: 10 }, { base: LAB.papel, oscuro: LAB.papelSombra, luz: 9, brillo: false });
  svgEl('rect', { x: -146, y: -176, width: 292, height: 280, fill: '#1E2233' }, g);
  svgEl('rect', { x: -110, y: -150, width: 220, height: 150, rx: 10, fill: '#2F4EA8' }, g);
  texto(g, op.texto || '-$100', { x: 0, y: -52, fs: 62, color: LAB.blanco });
  svgEl('rect', { x: -96, y: 40, width: 192, height: 18, rx: 9, fill: '#0B0C11', stroke: '#7A86AB', 'stroke-width': 4 }, g);
  texto(g, op.subtexto || '18:42', { x: 0, y: 166, fs: 44, mono: true, color: LAB.tinta });
  const destello = svgEl('rect', { x: -146, y: -176, width: 292, height: 280, fill: '#FFFFFF', opacity: 0 }, g);
  return {
    puntos: { imagen: [0, -40], hora: [0, 150] },
    actualizar(p) {
      const q = lim(p);
      destello.setAttribute('opacity', (q > 0 ? 0.55 * (1 - ease.out(q)) : 0).toFixed(3));
    },
  };
}

/** Contador / odómetro mecánico circular estilo Stupy Doo. Accionar: presiona botón superior y cuenta valor → hasta. */
function contador(g, kit, op) {
  const c = acento(op.acento || 'naranja');
  const desde = Number(op.valor ?? 0);
  const hasta = Number(op.hasta ?? (desde || 20));
  sombraContacto(g, kit, { y: 215, ancho: 300, claro: op.claro });
  // Aro metálico inferior
  svgEl('path', { d: 'M -52 140 A 64 64 0 1 0 52 140', fill: 'none', stroke: '#D6D8E4', 'stroke-width': 24, 'stroke-linecap': 'round' }, g);
  svgEl('path', { d: 'M -52 140 A 64 64 0 1 0 52 140', fill: 'none', stroke: kit.trama, 'stroke-width': 24, 'stroke-linecap': 'round' }, g);
  // Ruedita lateral moleteada
  const rueda = svgEl('g', { transform: 'translate(166 10)' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 24, fill: '#CFD3E2', stroke: LAB.tinta, 'stroke-width': 3 }, rueda);
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    svgEl('line', { x1: (Math.cos(a) * 8).toFixed(1), y1: (Math.sin(a) * 8).toFixed(1), x2: (Math.cos(a) * 20).toFixed(1), y2: (Math.sin(a) * 20).toFixed(1), stroke: LAB.tinta, 'stroke-width': 3 }, rueda);
  }
  // Botón superior físico que se hunde al accionar
  const btn = svgEl('g', {}, g);
  svgEl('rect', { x: -16, y: -206, width: 32, height: 48, rx: 4, fill: '#D6D8E4', stroke: LAB.tinta, 'stroke-width': 3 }, btn);
  svgEl('rect', { x: -16, y: -206, width: 32, height: 48, rx: 4, fill: kit.trama }, btn);
  svgEl('rect', { x: -46, y: -226, width: 92, height: 28, rx: 14, fill: c.base, stroke: LAB.tinta, 'stroke-width': 3 }, btn);
  // Cuerpo circular con bisel crema grueso + cara de color + sombra halftone curva
  svgEl('circle', { cx: 8, cy: 8, r: 162, fill: c.oscuro }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 162, fill: LAB.papel, stroke: LAB.tinta, 'stroke-width': 4 }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 138, fill: c.base, stroke: LAB.tinta, 'stroke-width': 3 }, g);
  // Sombra halftone curva en el cuadrante inferior derecho
  const idClipC = nuevoId('cnt');
  const clip = svgEl('clipPath', { id: idClipC }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 136 }, clip);
  svgEl('circle', { cx: 56, cy: 62, r: 112, fill: kit.trama, 'clip-path': `url(#${idClipC})` }, g);
  // Brillo especular en arco
  svgEl('path', { d: 'M -92 -66 A 112 112 0 0 1 18 -110', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 10, 'stroke-linecap': 'round', opacity: '0.45' }, g);
  // Ventana del odómetro
  svgEl('rect', { x: -102, y: -40, width: 204, height: 80, rx: 12, fill: '#D6D8E4', stroke: LAB.tinta, 'stroke-width': 3 }, g);
  svgEl('rect', { x: -92, y: -30, width: 184, height: 60, rx: 8, fill: '#10141A' }, g);
  for (const xSep of [-46, 0, 46]) svgEl('line', { x1: xSep, y1: -28, x2: xSep, y2: 28, stroke: '#232B38', 'stroke-width': 2 }, g);
  const num = texto(g, String(Math.round(desde)).padStart(4, '0'), { x: 0, y: 18, fs: 52, mono: true, color: LAB.lima, espaciado: 10 });
  return {
    puntos: { boton: [0, -210], pantalla: [0, 0] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      const v = Math.round(mezcla(desde, hasta, q));
      num.textContent = String(Math.max(0, v)).padStart(4, '0');
      const hunde = q > 0 && q < 0.85 ? Math.sin(lim(q / 0.85) * Math.PI) * 18 : 0;
      btn.setAttribute('transform', `translate(0 ${hunde.toFixed(1)})`);
      rueda.setAttribute('transform', `translate(166 10) rotate(${(q * 240 + t * 18).toFixed(1)})`);
    },
  };
}

/** Dos engranajes mecánicos entrelazados con sombreado halftone. Accionar: acelera y pulsa. */
function engranajes(g, kit, op) {
  const c = acento(op.acento || 'azul');
  const c2 = acento(op.acento2 || 'naranja');
  sombraContacto(g, kit, { y: 195, ancho: 320, claro: op.claro });
  const ruedaDientes = (padre, r, dientes, color, oscuro) => {
    const gr = svgEl('g', {}, padre);
    let d = '';
    const rOut = r + 20;
    for (let i = 0; i < dientes; i += 1) {
      const a0 = (i / dientes) * Math.PI * 2;
      const a1 = ((i + 0.35) / dientes) * Math.PI * 2;
      const a2 = ((i + 0.5) / dientes) * Math.PI * 2;
      const a3 = ((i + 0.85) / dientes) * Math.PI * 2;
      d += `${i === 0 ? 'M' : 'L'} ${(Math.cos(a0) * r).toFixed(1)} ${(Math.sin(a0) * r).toFixed(1)} `;
      d += `L ${(Math.cos(a1) * rOut).toFixed(1)} ${(Math.sin(a1) * rOut).toFixed(1)} `;
      d += `L ${(Math.cos(a2) * rOut).toFixed(1)} ${(Math.sin(a2) * rOut).toFixed(1)} `;
      d += `L ${(Math.cos(a3) * r).toFixed(1)} ${(Math.sin(a3) * r).toFixed(1)} `;
    }
    svgEl('path', { d: `${d}Z`, fill: color, stroke: LAB.tinta, 'stroke-width': 3.5 }, gr);
    svgEl('circle', { cx: 0, cy: 0, r: r * 0.78, fill: kit.trama, opacity: '0.55' }, gr);
    svgEl('circle', { cx: 0, cy: 0, r: r * 0.42, fill: oscuro, stroke: LAB.tinta, 'stroke-width': 3 }, gr);
    svgEl('circle', { cx: 0, cy: 0, r: r * 0.18, fill: LAB.papel }, gr);
    return gr;
  };
  const g1 = svgEl('g', { transform: 'translate(-56 -24)' }, g);
  const r1 = ruedaDientes(g1, 96, 10, c.base, c.oscuro);
  const g2 = svgEl('g', { transform: 'translate(92 68)' }, g);
  const r2 = ruedaDientes(g2, 64, 8, c2.base, c2.oscuro);
  return {
    puntos: { grande: [-56, -24], chico: [92, 68] },
    actualizar(p, t) {
      const ang = t * 28 + ease.out(lim(p)) * 220;
      r1.setAttribute('transform', `rotate(${ang.toFixed(1)})`);
      r2.setAttribute('transform', `rotate(${(-ang * 1.25 + 22).toFixed(1)})`);
    },
  };
}

/** Termómetro vertical graduado. Accionar: sube la columna hasta el tope con pulso de calor. */
function termometro(g, kit, op) {
  const c = acento(op.acento || 'naranja');
  sombraContacto(g, kit, { y: 215, ancho: 190, claro: op.claro });
  svgEl('rect', { x: -34, y: -185, width: 68, height: 295, rx: 34, fill: LAB.papel, stroke: LAB.tinta, 'stroke-width': 4 }, g);
  svgEl('circle', { cx: 0, cy: 120, r: 62, fill: LAB.papel, stroke: LAB.tinta, 'stroke-width': 4 }, g);
  svgEl('rect', { x: -16, y: -160, width: 32, height: 265, rx: 16, fill: '#1A1E2E' }, g);
  const col = svgEl('rect', { x: -14, y: 20, width: 28, height: 95, rx: 14, fill: c.base }, g);
  svgEl('circle', { cx: 0, cy: 120, r: 44, fill: c.base }, g);
  svgEl('circle', { cx: 14, cy: 132, r: 30, fill: kit.trama }, g);
  svgEl('circle', { cx: -14, cy: 106, r: 12, fill: '#FFFFFF', opacity: '0.45' }, g);
  for (let i = 0; i < 6; i += 1) {
    const y = -135 + i * 38;
    svgEl('line', { x1: 22, y1: y, x2: i % 2 === 0 ? 44 : 36, y2: y, stroke: LAB.tinta, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
  }
  if (op.texto) texto(g, op.texto, { x: 0, y: -206, fs: 34, mono: true, color: LAB.blanco });
  return {
    puntos: { bulbo: [0, 120], tope: [0, -155] },
    actualizar(p) {
      const q = ease.out(lim(p));
      const h = mezcla(75, 250, q);
      col.setAttribute('y', (115 - h).toFixed(1));
      col.setAttribute('height', h.toFixed(1));
    },
  };
}

/** Batería con 5 barras segmentadas. Accionar: se carga secuencialmente con destello. */
function bateria(g, kit, op) {
  const c = acento(op.acento || 'verde');
  sombraContacto(g, kit, { y: 195, ancho: 240, claro: op.claro });
  svgEl('rect', { x: -42, y: -194, width: 84, height: 28, rx: 8, fill: '#CFD3E2', stroke: LAB.tinta, 'stroke-width': 3.5 }, g);
  svgEl('rect', { x: -102, y: -168, width: 204, height: 328, rx: 24, fill: '#1A1F33', stroke: LAB.papel, 'stroke-width': 8 }, g);
  svgEl('rect', { x: 18, y: -160, width: 76, height: 312, rx: 14, fill: kit.trama, opacity: '0.45' }, g);
  const barras = [];
  for (let i = 0; i < 5; i += 1) {
    const y = 94 - i * 56;
    const r = svgEl('rect', { x: -78, y, width: 156, height: 42, rx: 8, fill: c.base, opacity: '0.18' }, g);
    barras.push(r);
  }
  return {
    puntos: { polo: [0, -180], centro: [0, 0] },
    actualizar(p) {
      const q = ease.out(lim(p));
      const activas = 1 + q * 4;
      barras.forEach((r, i) => {
        r.setAttribute('opacity', (i < activas ? 0.96 : 0.16).toFixed(2));
      });
    },
  };
}

/** Cerebro estilizado con surcos y chispas sinápticas. Accionar: dispara impulsos eléctricos. */
function cerebro(g, kit, op) {
  const c = acento(op.acento || 'lila');
  sombraContacto(g, kit, { y: 185, ancho: 300, claro: op.claro });
  const lobI = 'M -8 -118 C -72 -136 -142 -84 -138 -12 C -144 48 -98 112 -32 104 C -16 102 -8 88 -8 70 Z';
  const lobD = 'M 8 -118 C 72 -136 142 -84 138 -12 C 144 48 98 112 32 104 C 16 102 8 88 8 70 Z';
  svgEl('path', { d: lobI, fill: c.base, stroke: LAB.tinta, 'stroke-width': 4 }, g);
  svgEl('path', { d: lobD, fill: c.base, stroke: LAB.tinta, 'stroke-width': 4 }, g);
  svgEl('path', { d: lobD, fill: kit.trama, opacity: '0.45' }, g);
  // Surcos estilizados
  const surcos = [
    'M -84 -52 Q -46 -68 -28 -36', 'M -102 10 Q -64 -6 -32 24', 'M -74 62 Q -46 48 -24 68',
    'M 84 -52 Q 46 -68 28 -36', 'M 102 10 Q 64 -6 32 24', 'M 74 62 Q 46 48 24 68',
  ];
  for (const d of surcos) svgEl('path', { d, fill: 'none', stroke: c.oscuro, 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
  // Nodos sinápticos luminosos
  const nodos = [[-72, -46], [-48, 12], [68, -42], [54, 24], [0, -76]].map(([x, y]) => svgEl('circle', { cx: x, cy: y, r: 9, fill: LAB.lima, opacity: '0.2' }, g));
  return {
    puntos: { centro: [0, -10] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      nodos.forEach((nd, i) => {
        const pul = 0.2 + 0.8 * Math.max(0, Math.sin(t * 7 + i * 1.4)) * (0.35 + q * 0.65);
        nd.setAttribute('opacity', lim(pul).toFixed(2));
        nd.setAttribute('r', (6 + pul * 7).toFixed(1));
      });
    },
  };
}

/** Corte transversal de tubería en U con flujo animado y válvula. Accionar: gira válvula y fluye el líquido. */
function tuberia(g, kit, op) {
  const c = acento(op.acento || 'azul');
  sombraContacto(g, kit, { y: 195, ancho: 310, claro: op.claro });
  const dTubo = 'M -110 -150 V 45 C -110 135 20 135 20 45 V -25 C 20 -75 75 -75 130 -75';
  svgEl('path', { d: dTubo, fill: 'none', stroke: '#6E7A9E', 'stroke-width': 64, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  svgEl('path', { d: dTubo, fill: 'none', stroke: '#161B2E', 'stroke-width': 44, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  const agua = svgEl('path', { d: dTubo, fill: 'none', stroke: '#38BDF8', 'stroke-width': 36, 'stroke-dasharray': '22 18', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: '0.9' }, g);
  // Brillo de vidrio/tubo
  svgEl('path', { d: dTubo, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: '0.32', transform: 'translate(-10 -6)' }, g);
  // Volante de válvula roja a la izquierda
  const valvula = svgEl('g', { transform: 'translate(-110 -86)' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 30, fill: 'none', stroke: c.base === LAB.azul ? LAB.naranja : c.base, 'stroke-width': 10 }, valvula);
  svgEl('line', { x1: -26, y1: 0, x2: 26, y2: 0, stroke: LAB.papel, 'stroke-width': 6 }, valvula);
  svgEl('line', { x1: 0, y1: -26, x2: 0, y2: 26, stroke: LAB.papel, 'stroke-width': 6 }, valvula);
  return {
    puntos: { valvula: [-110, -86], curva: [-45, 105] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      agua.setAttribute('stroke-dashoffset', (-(t * 42 + q * 280)).toFixed(1));
      valvula.setAttribute('transform', `translate(-110 -86) rotate(${(q * 270).toFixed(1)})`);
    },
  };
}

const CONSTRUCTORES = {
  cajero_corte: cajeroCorte,
  tapa,
  ladron,
  tarjeta_reverso: tarjetaReverso,
  bandeja,
  foto,
  celular,
  tarjeta,
  billetes,
  moneda,
  contrato,
  caja_fuerte: cajaFuerte,
  candado,
  casa,
  banco,
  cronometro,
  calendario,
  reloj_arena: relojArena,
  balanza,
  alcancia,
  persona,
  cadena,
  lupa,
  contador,
  engranajes,
  termometro,
  bateria,
  cerebro,
  tuberia,
  ...OBJETOS_EDITORIAL,
};

/**
 * Crea un objeto héroe dentro de `padre` (un <g> o <svg>).
 * @param {SVGElement} padre
 * @param {string} tipo uno de OBJETOS_LAB
 * @param {object} op `{ acento, texto, subtexto, valor, accion, claro, app }`
 */
export function crearObjetoLab(padre, tipo, op = {}) {
  const fn = CONSTRUCTORES[tipo];
  if (!fn) throw new Error(`[laboratorio2d] objeto desconocido "${tipo}". Usa uno de: ${OBJETOS_LAB.join(', ')}.`);
  const g = svgEl('g', { 'data-vc-objeto': tipo }, padre);
  const kit = { ...kitDe(padre), tipo, sinSombra: Boolean(op.sinSombra) };
  const api = fn(g, kit, op);
  if (Number.isFinite(kit.sueloY)) api.puntos.suelo = [0, kit.sueloY];
  api.actualizar(0, 0);
  return { g, tipo, puntos: api.puntos, actualizar: api.actualizar };
}

export { formatearNumero };
