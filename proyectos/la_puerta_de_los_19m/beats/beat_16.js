// Beat 16 — "LA RESPUESTA" · Acto 4 Respuesta.
// Acción narrativa multi-fase:
// Fase A: Tarjeta/carpeta "¿POR QUÉ?" se abre desplegando su solapa y revela la fachada de "OFICINA DE CRISTAL",
//         que recibe un trazo rojo de tachado al decir "se negó" y sale lanzada a la izquierda.
// Fase B/C ("en aquella puerta gris"): La puerta metálica emerge al centro mientras un barrido de luz dorada
//           la cruza de izquierda a derecha, pasando de gris frío a sepia dorado cálido con 6 rayos de sol rotando detrás.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearRecorteImagen, objeto, ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo, crearParticulas, crearRayas } from '@libreria/papel2d/index.js';

function crearCarpetaPregunta(padre) {
  const html = `<div style="width:360px;height:244px;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;left:18px;top:0;width:138px;height:30px;background:#D6C4A1;border:5px solid ${C.tinta};border-bottom:none;border-radius:12px 12px 0 0;display:flex;align-items:center;justify-content:center;font-family:${FUENTE_MONO};font-size:13px;font-weight:800;color:${C.tinta}">CASO #02</div>
    <div style="position:absolute;left:0;top:24px;width:360px;height:220px;box-sizing:border-box;background:#E8D8B8;border:6px solid ${C.tinta};border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px">
      <div style="font-size:15px;font-weight:800;letter-spacing:.14em;color:${C.gris}">PREGUNTA DEL INICIO</div>
      <div style="font-size:52px;font-weight:900;color:${C.tinta};line-height:1">¿POR QUÉ?</div>
    </div>
    <div class="solapa" style="position:absolute;left:6px;top:30px;width:348px;height:96px;box-sizing:border-box;background:#F3E7CC;border-bottom:6px solid ${C.tinta};border-radius:12px 12px 44px 44px;transform-origin:50% 0%;display:flex;align-items:center;justify-content:center">
      <div style="width:44px;height:44px;border-radius:50%;background:${C.oro};border:4px solid ${C.tinta};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:24px;color:${C.tinta}">?</div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 360, 244, { sombra: 10 });
  const solapa = obj.el.querySelector('.solapa');
  obj.abrirSolapa = (p) => {
    if (!solapa) return;
    const q = lim(p);
    const sy = mezcla(1, -0.58, q);
    solapa.style.transform = `scaleY(${sy.toFixed(3)})`;
    solapa.style.opacity = q > 0.85 ? String(mezcla(1, 0.35, (q - 0.85) / 0.15)) : '1';
  };
  return obj;
}

function crearFachadaCristal(padre) {
  const ventanas = Array.from({ length: 12 }, (_, i) => {
    const col = i % 4;
    const fil = Math.floor(i / 4);
    const x = 44 + col * 68;
    const y = 34 + fil * 46;
    return `<rect x="${x}" y="${y}" width="54" height="34" rx="5" fill="#BAE6FD" stroke="${C.tinta}" stroke-width="3.5"/>
      <line x1="${x + 8}" y1="${y + 28}" x2="${x + 26}" y2="${y + 6}" stroke="#FFFFFF" stroke-width="3" opacity="0.75"/>`;
  }).join('');
  const html = `<div style="width:356px;height:252px;position:relative;font-family:${FUENTE}">
    <svg width="356" height="252" viewBox="0 0 356 252" style="display:block;overflow:visible">
      <rect x="20" y="14" width="316" height="196" rx="16" fill="#E0F2FE" stroke="${C.tinta}" stroke-width="6"/>
      ${ventanas}
      <rect x="144" y="168" width="68" height="42" rx="4" fill="#38BDF8" stroke="${C.tinta}" stroke-width="4"/>
      <rect x="34" y="196" width="288" height="44" rx="12" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="178" y="225" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.tinta}">OFICINA DE CRISTAL</text>
      <path class="tacha-1" d="M28 32 L328 192" fill="none" stroke="${C.rojo}" stroke-width="14" stroke-linecap="round" stroke-dasharray="345" stroke-dashoffset="345"/>
      <path class="tacha-2" d="M328 32 L28 192" fill="none" stroke="${C.rojo}" stroke-width="14" stroke-linecap="round" stroke-dasharray="345" stroke-dashoffset="345"/>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 356, 252, { sombra: 10 });
  const t1 = obj.el.querySelector('.tacha-1');
  const t2 = obj.el.querySelector('.tacha-2');
  obj.tachar = (p) => {
    const q1 = lim(p * 2);
    const q2 = lim((p - 0.45) / 0.55);
    if (t1) t1.style.strokeDashoffset = String((345 * (1 - q1)).toFixed(1));
    if (t2) t2.style.strokeDashoffset = String((345 * (1 - q2)).toFixed(1));
  };
  return obj;
}

function crearRayosSol(padre) {
  const rayos = Array.from({ length: 6 }, (_, i) => {
    const a0 = (i * 60 - 11) * (Math.PI / 180);
    const a1 = (i * 60 + 11) * (Math.PI / 180);
    const x1 = (220 + Math.cos(a0) * 214).toFixed(1);
    const y1 = (220 + Math.sin(a0) * 214).toFixed(1);
    const x2 = (220 + Math.cos(a1) * 214).toFixed(1);
    const y2 = (220 + Math.sin(a1) * 214).toFixed(1);
    return `<polygon points="220,220 ${x1},${y1} ${x2},${y2}" fill="rgba(212,155,26,0.34)"/>`;
  }).join('');
  const html = `<svg width="440" height="440" viewBox="0 0 440 440" style="display:block">
    ${rayos}
    <circle cx="220" cy="220" r="145" fill="rgba(255,225,77,0.30)"/>
  </svg>`;
  return objeto(padre, html, 440, 440, { sombra: 0 });
}

function crearBarridoDorado(padre, w, h) {
  const html = `<div style="width:${w}px;height:${h}px;border-radius:16px;overflow:hidden;position:relative;pointer-events:none">
    <div class="haz-oro" style="position:absolute;top:-40px;left:0;width:130px;height:${h + 80}px;background:linear-gradient(100deg,rgba(255,225,77,0) 0%,rgba(255,225,77,0.72) 45%,rgba(255,255,255,0.92) 55%,rgba(212,155,26,0.48) 72%,rgba(212,155,26,0) 100%);transform:translateX(-180px) skewX(-16deg)"></div>
  </div>`;
  const obj = objeto(padre, html, w, h, { sombra: 0 });
  const haz = obj.el.querySelector('.haz-oro');
  obj.barrer = (p) => {
    if (!haz) return;
    const x = mezcla(-180, w + 160, lim(p));
    haz.style.transform = `translateX(${x.toFixed(1)}px) skewX(-16deg)`;
  };
  return obj;
}

export const beat16 = crearBeat(16, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.oro });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.oro, n: 8 });

    const rayosSol = crearRayosSol(capas.medio);
    const carpeta = crearCarpetaPregunta(capas.medio);

    const oficina = crearFachadaCristal(capas.heroe);
    const puerta = crearRecorteImagen(capas.heroe, {
      archivo: 'puerta_servicios_sociales.jpg',
      w: 300,
      h: 370,
      etiqueta: 'MOUNTAIN VIEW · 2014',
      filtro: 'saturate(0.15) contrast(1.08)',
    });
    const barrido = crearBarridoDorado(capas.heroe, 300, 370);

    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 8 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: C.oro, grosor: 6 });
    const chispas = crearParticulas(capas.frente, 14, 'chispa', { colores: [C.oro, C.amarillo, C.blanco] });
    return { particulas, rayosSol, carpeta, oficina, puerta, barrido, anillo, rayas, chispas };
  },
  render(o, t, { tBomba, palabra, duracion }) {
    animarParticulas(o.particulas, t);
    const tNego = palabra('nego', 3.52);
    const tCristal = palabra('cristal', 4.74);
    const tExigio = palabra('exigio', 5.44);
    const tPuerta = palabra('puerta', tBomba);

    // Fase A1: Carpeta "¿POR QUÉ?" entra y abre su solapa revelando la fachada de cristal
    const qCarIn = tramo(t, 0.08, 0.48, ease.back);
    const qSolapa = tramo(t, 0.85, 1.55, ease.inOut);
    const qCarOut = tramo(t, 2.35, 2.95, ease.in);
    o.carpeta.abrirSolapa(qSolapa);
    o.carpeta.poner({
      x: 360,
      y: mezcla(760, 595, qCarIn) + mezcla(0, 210, qCarOut),
      s: mezcla(0.82, 0.96, qCarIn) * mezcla(1, 0.82, qCarOut),
      r: mezcla(-6, -1.5, qCarIn) + mezcla(0, 5, qCarOut),
      op: qCarIn * (1 - qCarOut),
    });

    // Fase A2: Fachada "OFICINA DE CRISTAL" sale de la carpeta, recibe tachado rojo y se desliza fuera
    const qOfIn = tramo(t, 1.45, 2.25, ease.back);
    const qTacha = tramo(t, tNego, tNego + 0.55, ease.out);
    const qOfOut = tramo(t, tCristal + 0.15, tExigio + 0.05, ease.in);
    const golpeTacha = tramo(t, tNego, tNego + 0.12, ease.out) * (1 - tramo(t, tNego + 0.12, tNego + 0.35, ease.out));
    o.oficina.tachar(qTacha);
    o.oficina.poner({
      x: mezcla(360, -240, qOfOut) + golpeTacha * -10,
      y: mezcla(620, 576, qOfIn) + mezcla(0, 38, qOfOut),
      s: mezcla(0.62, 0.98, qOfIn) * (1 - golpeTacha * 0.04),
      r: mezcla(3, -1, qOfIn) + golpeTacha * -5 + mezcla(0, -18, qOfOut),
      op: qOfIn * (1 - qOfOut),
    });

    // Fase B/C: Puerta metálica emerge al centro + barrido de luz dorada + 6 rayos de sol rotando
    const qPIn = tramo(t, tExigio - 0.1, tExigio + 0.48, ease.back);
    const pBarrido = tramo(t, tPuerta - 0.32, Math.min(duracion - 0.15, tPuerta + 0.85), ease.inOut);
    const pCalor = tramo(t, tPuerta - 0.25, Math.min(duracion - 0.1, tPuerta + 0.95), ease.out);
    const empujeC = tramo(t, tPuerta, duracion, ease.out);

    o.puerta.ponerFiltro(
      `sepia(${(pCalor * 0.42).toFixed(2)}) saturate(${(0.18 + pCalor * 1.28).toFixed(2)}) brightness(${(0.93 + pCalor * 0.17).toFixed(2)}) contrast(${(1.08 - pCalor * 0.03).toFixed(2)})`
    );

    const px = 360;
    const py = mezcla(790, 582, qPIn);
    const ps = mezcla(0.84, 0.98, qPIn) + empujeC * 0.05;
    const pr = mezcla(-6, -1.2, qPIn) + empujeC * 1.2;

    o.rayosSol.poner({
      x: px,
      y: py,
      s: mezcla(0.45, 1.0, pCalor) + empujeC * 0.08,
      r: (t - tExigio) * 26,
      op: qPIn * pCalor,
    });
    o.puerta.poner({ x: px, y: py, s: ps, r: pr, op: qPIn });

    o.barrido.barrer(pBarrido);
    const opBarrido = qPIn * (pBarrido > 0.01 && pBarrido < 0.99 ? 1 : 0);
    o.barrido.poner({ x: px, y: py, s: ps, r: pr, op: opBarrido });

    o.anillo.poner(t, tBomba, { x: px, y: py, r0: 65, r1: 240, dur: 0.42, col: C.oro });
    o.rayas.poner(t, tBomba, { x: px, y: py, r0: 95, r1: 240, largo: 38, dur: 0.36, col: C.oro });
    o.chispas.poner(t, tBomba, { origen: { x: px, y: py }, vel: [170, 360], g: 480, vida: 0.65, semilla: 16 });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.05], rot: [-0.25, 0.25], punch: [{ t: tBomba, amp: 0.065 }] }),
});
