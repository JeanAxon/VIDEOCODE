// utileria/ciudadanos.js — Figuras de papel articuladas y multitud determinista.
import { objeto, hash01 } from '@libreria/papel2d/index.js';
import { C } from './colcha.js';

const COLORES_CUERPO = [C.p1, C.p2, C.p3, C.p4, C.p5, C.p6, C.p7, C.p8, C.azulPueblo];

export function svgCiudadano({
  cx = 0,
  cy = 0,
  escala = 1,
  color = C.p2,
  accesorio = 'ninguno',
  manoAlzada = false,
  esTu = false,
  id = '',
} = {}) {
  const borde = esTu ? C.dorado : C.tinta;
  const gBorde = esTu ? 6 : 4.5;
  const brazoIzq = `<path d="M-16,-6 L-26,12" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>`;
  const brazoDer = manoAlzada
    ? `<path class="brazo-mano" d="M16,-6 L26,-32" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>`
    : `<path class="brazo-mano" d="M16,-6 L26,12" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>`;

  let acc = '';
  if (accesorio === 'sombrero') {
    acc = `<path d="M-18,-36 L18,-36 L12,-48 L-12,-48 Z" fill="${C.kraft}" stroke="${C.tinta}" stroke-width="3.5" stroke-linejoin="round"/>`;
  } else if (accesorio === 'casco') {
    acc = `<path d="M-15,-34 A15,15 0 0,1 15,-34 Z" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="3.5"/>`;
  } else if (accesorio === 'panoleta') {
    acc = `<path d="M-14,-16 L0,-6 L14,-16 Z" fill="${C.hiloRojo}" stroke="${C.tinta}" stroke-width="3"/>`;
  } else if (accesorio === 'lentes') {
    acc = `<circle cx="-5" cy="-26" r="4" fill="none" stroke="${C.tinta}" stroke-width="2.5"/><circle cx="5" cy="-26" r="4" fill="none" stroke="${C.tinta}" stroke-width="2.5"/><line x1="-1" y1="-26" x2="1" y2="-26" stroke="${C.tinta}" stroke-width="2.5"/>`;
  } else if (accesorio === 'delantal') {
    acc = `<polygon points="-11,-4 11,-4 14,18 -14,18" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2.8"/>`;
  }

  return `<g ${id ? `id="${id}"` : ''} transform="translate(${cx},${cy}) scale(${escala})">
    ${esTu ? `<circle cx="0" cy="-10" r="34" fill="${C.dorado}" opacity="0.28"/>` : ''}
    ${brazoIzq}
    ${brazoDer}
    <polygon points="-14,-14 14,-14 21,24 -21,24" fill="${color}" stroke="${borde}" stroke-width="${gBorde}" stroke-linejoin="round"/>
    <circle cx="0" cy="-26" r="14" fill="${color}" stroke="${borde}" stroke-width="${gBorde}"/>
    ${acc}
  </g>`;
}

export function crearCiudadano(padre, opts = {}) {
  const html = `<svg viewBox="-45 -60 90 95" width="90" height="95" xmlns="http://www.w3.org/2000/svg">${svgCiudadano(opts)}</svg>`;
  return objeto(padre, html, 90, 95, { sombra: 4 });
}

export function crearTu(padre, opts = {}) {
  return crearCiudadano(padre, { ...opts, color: C.azulPueblo, esTu: true });
}

export function crearJefe(padre, { escala = 1.35 } = {}) {
  const html = `<svg viewBox="-75 -95 150 150" width="150" height="150" xmlns="http://www.w3.org/2000/svg">
    <g transform="scale(${escala})">
      <polygon points="-18,-16 18,-16 26,28 -26,28" fill="${C.hiloRojo}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="0" cy="-29" r="16" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="5"/>
      <polygon points="-16,-42 -12,-58 -4,-47 0,-60 4,-47 12,-58 16,-42" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
    </g>
  </svg>`;
  return objeto(padre, html, 150, 150, { sombra: 6 });
}

export function crearRepresentante(padre, { color = C.azulPueblo } = {}) {
  const html = `<svg viewBox="-50 -65 100 105" width="100" height="105" xmlns="http://www.w3.org/2000/svg">
    <polygon points="-16,-14 16,-14 23,26 -23,26" fill="${color}" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
    <circle cx="0" cy="-28" r="15" fill="${C.p1}" stroke="${C.tinta}" stroke-width="4.5"/>
    <circle cx="10" cy="0" r="5" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="2.5"/>
  </svg>`;
  return objeto(padre, html, 100, 105, { sombra: 5 });
}

export function crearMultitud(padre, { cantidad = 10, semilla = 1, yBase = 810, xMin = 70, xMax = 650, escalaBase = 0.72 } = {}) {
  const accesorios = ['ninguno', 'sombrero', 'casco', 'panoleta', 'lentes', 'delantal'];
  const figuras = Array.from({ length: cantidad }, (_, i) => {
    const q = cantidad === 1 ? 0.5 : i / (cantidad - 1);
    const x = xMin + q * (xMax - xMin) + (hash01(semilla * 17 + i) - 0.5) * 26;
    const y = yBase + (hash01(semilla * 31 + i) - 0.5) * 22;
    const esc = escalaBase * (0.88 + 0.24 * hash01(semilla * 43 + i));
    const col = COLORES_CUERPO[Math.floor(hash01(semilla * 59 + i) * COLORES_CUERPO.length) % COLORES_CUERPO.length];
    const acc = accesorios[Math.floor(hash01(semilla * 71 + i) * accesorios.length) % accesorios.length];
    const obj = crearCiudadano(padre, { color: col, accesorio: acc, escala: esc });
    return { obj, x, y, fase: hash01(semilla * 89 + i) * Math.PI * 2, esc };
  });

  return {
    figuras,
    actualizar(t, { intensidad = 1, op = 0.9, amplitudY = 3.5, freq = 3.0 } = {}) {
      figuras.forEach((f, i) => {
        const dy = Math.sin(t * freq + f.fase) * amplitudY * intensidad;
        const dr = Math.sin(t * (freq * 0.7) + f.fase) * 2.5 * intensidad;
        f.obj.poner({ x: f.x, y: f.y + dy, s: 1, r: dr, op });
      });
    },
  };
}
