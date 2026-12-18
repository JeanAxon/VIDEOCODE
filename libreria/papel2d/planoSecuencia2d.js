// Primitivas reutilizables de Plano Secuencia (travelling real de cámara con zoom-in, zoom-out y pan)
// y Fondo de Pintura Fluida Azul-Verde (@libreria/papel2d/planoSecuencia2d.js).
import { lim, mezcla, ease } from './fx2d.js';

/** Paletas llamativas azul y verde para 6 actos (pintura fluida orgánica sin penalizar FPS). */
export const PALETAS_PINTURA_AZUL_VERDE = [
  { fondo: '#C6E4FF', acento: '#1D4E89', manchas: ['rgba(32,126,245,0.48)', 'rgba(0,196,180,0.46)', 'rgba(46,204,113,0.36)', 'rgba(56,189,248,0.44)'] },
  { fondo: '#C4F2E8', acento: '#2E8B57', manchas: ['rgba(14,165,164,0.48)', 'rgba(37,99,235,0.42)', 'rgba(16,185,129,0.44)', 'rgba(56,189,248,0.40)'] },
  { fondo: '#BFD9FF', acento: '#1D4E89', manchas: ['rgba(37,99,235,0.50)', 'rgba(6,182,212,0.46)', 'rgba(20,184,166,0.40)', 'rgba(96,165,250,0.44)'] },
  { fondo: '#C8F5DC', acento: '#2E8B57', manchas: ['rgba(16,185,129,0.50)', 'rgba(14,165,233,0.44)', 'rgba(74,222,128,0.40)', 'rgba(37,99,235,0.34)'] },
  { fondo: '#B9F2D4', acento: '#2E8B57', manchas: ['rgba(5,150,105,0.48)', 'rgba(20,184,166,0.46)', 'rgba(59,130,246,0.38)', 'rgba(110,231,183,0.46)'] },
  { fondo: '#C2EAFF', acento: '#1D4E89', manchas: ['rgba(29,116,245,0.48)', 'rgba(16,185,129,0.46)', 'rgba(6,182,212,0.46)', 'rgba(125,211,252,0.44)'] },
];

const VEC_VIAJE = {
  der:     [760, 0],
  izq:     [-760, 0],
  abajo:   [0, 1280],
  arriba:  [0, -1280],
  zoomIn:  [0, 0],
  zoomOut: [0, 0],
};

// Alterna zoom-in, zoom-out, desplazamientos verticales y laterales para no marear con paneo repetitivo
const ORDEN_DEFECTO = [
  'zoomIn', 'der', 'zoomOut', 'abajo',
  'zoomIn', 'izq', 'zoomOut', 'der',
  'zoomIn', 'arriba', 'zoomOut', 'zoomIn',
  'der', 'zoomOut', 'abajo', 'zoomIn',
  'izq', 'zoomOut', 'der', 'zoomIn',
  'abajo', 'zoomOut', 'zoomIn',
];

/**
 * Crea un fondo de pintura fluida con 4 manchas radiales orgánicas (cero filter:blur)
 * y un velo luminoso en la franja superior para legibilidad del titular.
 */
export function crearFondoPinturaFluida(padre, { zIndex = 5, veloTitular = true } = {}) {
  const capa = document.createElement('div');
  Object.assign(capa.style, {
    position: 'absolute', left: '0px', top: '0px', width: '720px', height: '1280px',
    pointerEvents: 'none', zIndex: String(zIndex),
  });
  padre.appendChild(capa);

  const manchas = [
    { w: 740, h: 740, bx: 150, by: 270, rx: 125, ry: 85, vx: 0.36, vy: 0.26, fase: 0.0 },
    { w: 780, h: 780, bx: 575, by: 560, rx: 135, ry: 95, vx: -0.30, vy: 0.34, fase: 1.7 },
    { w: 700, h: 700, bx: 210, by: 950, rx: 110, ry: 85, vx: 0.32, vy: -0.28, fase: 3.1 },
    { w: 620, h: 620, bx: 530, by: 190, rx: 95,  ry: 70, vx: -0.26, vy: -0.30, fase: 4.5 },
  ].map((m) => {
    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'absolute', left: '0px', top: '0px', width: `${m.w}px`, height: `${m.h}px`,
      borderRadius: '50%', pointerEvents: 'none', willChange: 'transform',
    });
    capa.appendChild(el);
    return { ...m, el };
  });

  if (veloTitular) {
    const velo = document.createElement('div');
    Object.assign(velo.style, {
      position: 'absolute', left: '0px', top: '0px', width: '720px', height: '280px',
      background: 'linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.16) 62%, transparent 100%)',
      pointerEvents: 'none',
    });
    capa.appendChild(velo);
  }

  let clavePaleta = '';
  return {
    capa,
    actualizar({ t = 0, tLocal = 0, tBomba = 99, camMundoX = 0, camMundoY = 0, zoomFondo = 1, colores = PALETAS_PINTURA_AZUL_VERDE[0].manchas } = {}) {
      const clave = colores.join('|');
      if (clave !== clavePaleta) {
        clavePaleta = clave;
        manchas.forEach((m, idx) => {
          const col = colores[idx % colores.length];
          m.el.style.background = `radial-gradient(circle at 50% 50%, ${col} 0%, ${col.replace(/[\d.]+\)$/, '0.14)')} 48%, transparent 74%)`;
        });
      }
      const dtB = Math.max(0, tLocal - tBomba);
      const pulso = tLocal >= tBomba ? 1 + 0.055 * Math.sin(dtB * 9) * Math.exp(-dtB * 3.0) : 1;
      const parX = -((camMundoX * 0.24) % 720);
      const parY = -((camMundoY * 0.18) % 1280);
      manchas.forEach((m, idx) => {
        const ox = ((m.bx + parX * (0.4 + idx * 0.12)) % 920 + 920) % 920 - 100;
        const oy = ((m.by + parY * (0.4 + idx * 0.12)) % 1480 + 1480) % 1480 - 100;
        const x = ox + Math.sin(t * m.vx + m.fase) * m.rx - m.w / 2;
        const y = oy + Math.cos(t * m.vy + m.fase) * m.ry - m.h / 2;
        const sc = (1 + 0.08 * Math.sin(t * 0.45 + idx)) * pulso * zoomFondo;
        m.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(3)})`;
      });
    },
  };
}

/**
 * Planificador matemático de plano secuencia real (combina zoom-in, zoom-out y travelling lateral/vertical).
 * Garantiza empate exacto al píxel en u=0.5 entre la salida de beat n y la entrada de beat n+1.
 */
export function crearPlanoSecuencia2D({ totalBeats = 24, ordenViaje = ORDEN_DEFECTO, durViajeMitad = 0.36 } = {}) {
  const tipoViaje = (k) => ordenViaje[(k - 1) % ordenViaje.length] || 'zoomIn';
  const vectorViaje = (k) => VEC_VIAJE[tipoViaje(k)] || VEC_VIAJE.der;
  const posMundo = { 1: [0, 0] };
  for (let i = 1; i < totalBeats; i += 1) {
    const [vx, vy] = vectorViaje(i);
    posMundo[i + 1] = [posMundo[i][0] + vx, posMundo[i][1] + vy];
  }

  function calcularTransforms(tipo, u) {
    if (tipo === 'zoomIn') {
      return {
        sal: { tx: 0, ty: 0, sc: mezcla(1.0, 2.05, u), op: 1 - lim((u - 0.32) / 0.52) },
        ent: { tx: 0, ty: 0, sc: mezcla(0.46, 1.0, u), op: lim((u - 0.14) / 0.50) },
        zoomFondo: 1 + Math.sin(u * Math.PI) * 0.14,
      };
    }
    if (tipo === 'zoomOut') {
      return {
        sal: { tx: 0, ty: 0, sc: mezcla(1.0, 0.48, u), op: 1 - lim((u - 0.32) / 0.52) },
        ent: { tx: 0, ty: 0, sc: mezcla(1.88, 1.0, u), op: lim((u - 0.14) / 0.50) },
        zoomFondo: 1 - Math.sin(u * Math.PI) * 0.10,
      };
    }
    const [vx, vy] = VEC_VIAJE[tipo] || VEC_VIAJE.der;
    return {
      sal: { tx: -vx * u, ty: -vy * u, sc: 1, op: 1 },
      ent: { tx: vx * (1 - u), ty: vy * (1 - u), sc: 1, op: 1 },
      zoomFondo: 1,
    };
  }

  function evaluarViaje({ n, tLocal, duracion }) {
    if (n > 1 && tLocal < durViajeMitad) {
      const u = ease.inOut(0.5 + 0.5 * lim(tLocal / durViajeMitad));
      const tipo = tipoViaje(n - 1);
      const [vx, vy] = vectorViaje(n - 1);
      const [x0, y0] = posMundo[n - 1], [x1, y1] = posMundo[n];
      const tr = calcularTransforms(tipo, u);
      return {
        desde: n - 1, hasta: n, vecino: n - 1, modo: 'entra', tipo, u, vx, vy,
        actual: tr.ent, vec: tr.sal, zoomFondo: tr.zoomFondo,
        camMundoX: mezcla(x0, x1, u), camMundoY: mezcla(y0, y1, u),
        inercia: Math.sin(u * Math.PI) * (vx !== 0 ? Math.sign(vx) * 0.8 : 0.25),
      };
    }
    if (n < totalBeats && tLocal > duracion - durViajeMitad) {
      const u = ease.inOut(0.5 * lim((tLocal - (duracion - durViajeMitad)) / durViajeMitad));
      const tipo = tipoViaje(n);
      const [vx, vy] = vectorViaje(n);
      const [x0, y0] = posMundo[n], [x1, y1] = posMundo[n + 1];
      const tr = calcularTransforms(tipo, u);
      return {
        desde: n, hasta: n + 1, vecino: n + 1, modo: 'sale', tipo, u, vx, vy,
        actual: tr.sal, vec: tr.ent, zoomFondo: tr.zoomFondo,
        camMundoX: mezcla(x0, x1, u), camMundoY: mezcla(y0, y1, u),
        inercia: Math.sin(u * Math.PI) * (vx !== 0 ? Math.sign(vx) * 0.8 : 0.25),
      };
    }
    const [mx, my] = posMundo[n] || [0, 0];
    return {
      desde: n, hasta: n, vecino: null, modo: 'quieto', tipo: 'quieto', u: 0, vx: 0, vy: 0,
      actual: { tx: 0, ty: 0, sc: 1, op: 1 }, vec: null, zoomFondo: 1,
      camMundoX: mx, camMundoY: my, inercia: 0,
    };
  }

  return { durViajeMitad, tipoViaje, vectorViaje, posMundo, evaluarViaje };
}
