// Planos de la muestra 3 · 2D con personaje articulado + diagrama editorial del ojo.
// Caras, manos, diagramas y rótulos quedan por encima de y = 850 para no pisar subtítulos.
import {
  crear, mezclar, caido, sv, mz, golpe, parpadea,
  actor, cuerpo, primerPlano, fondoFijo, borroso, g, txt, centro,
} from '@libreria/personajes2d/index.js';

const persona = crear({
  base: 'hombre',
  nombre: 'persona',
  colores: {
    ropa: '#2c82a6',
    ropaOsc: '#1b5773',
    puno: '#246c8c',
    pantalon: '#2a3950',
    pantalonOsc: '#1b2638',
  },
});

const parqueDia = () => fondoFijo({
  lugar: 'parque',
  hora: 'dia',
  clima: 'despejado',
  cielo: { nubes: 0.35, sol: { x: 585, y: 185, r: 42 }, semilla: 7 },
  camara: { horizonte: 775 },
  ciudad: false,
}, 0.03);

/** Dibuja un "gusano transparente" (miodesopsia) vectorial con halo de difracción y núcleo translúcido. */
function gusanoSvg(x, y, rot, esc, t, semilla, oscuro = false) {
  const dx = Math.sin(t * 1.4 + semilla) * 8;
  const dy = Math.cos(t * 1.1 + semilla * 1.3) * 6;
  const dr = Math.sin(t * 0.9 + semilla) * 7;
  const trazoHalo = oscuro ? 'rgba(205, 228, 255, 0.55)' : 'rgba(255, 255, 255, 0.92)';
  const bordeOsc = oscuro ? 'rgba(18, 24, 38, 0.85)' : 'rgba(32, 68, 108, 0.58)';
  const trazoInt = oscuro ? 'rgba(65, 86, 118, 0.62)' : 'rgba(148, 212, 245, 0.55)';
  const d = semilla % 2 === 0
    ? 'M-46,-6 C-26,-22 -6,16 14,-8 C28,-20 42,4 48,12'
    : 'M-38,10 C-20,-16 6,-20 18,4 C26,20 4,32 -12,16';
  return `<g transform="translate(${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}) rotate(${(rot + dr).toFixed(1)}) scale(${esc.toFixed(2)})">
    <path d="${d}" fill="none" stroke="${trazoHalo}" stroke-width="${oscuro ? 10 : 14}" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="${bordeOsc}" stroke-width="${oscuro ? 7 : 8.5}" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="${trazoInt}" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="-18" cy="-8" r="5" fill="${trazoInt}" stroke="${bordeOsc}" stroke-width="2"/>
    <circle cx="16" cy="-5" r="4.2" fill="${trazoInt}" stroke="${bordeOsc}" stroke-width="1.8"/>
  </g>`;
}

/** Insignia superior o etiqueta editorial limpia (>= 28 px reales). */
function insignia(texto, fondo, color = '#ffffff', borde = 'rgba(255,255,255,0.28)', y = 116, px = 38, x = 360) {
  const w = Math.min(628, Math.max(185, texto.length * px * 0.64 + 44));
  const h = px + 34;
  return `<g transform="translate(${x} ${y})">
    <rect x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="16" fill="${fondo}" stroke="${borde}" stroke-width="3"/>
    ${txt(texto, 0, Math.round(px * 0.34), px, color, centro)}
  </g>`;
}

/** Diagrama editorial limpio del corte del ojo (córnea, iris, gel vítreo, filamentos, sombras y retina). */
function diagramaOjoSvg({ cx, cy, r, t, lluvia = 0, traccion = 0 }) {
  const s = r / 210;
  const baseFil = [
    [-24, -34, -18, 0.86, 1],
    [22, 18, 25, 0.78, 2],
    [-42, 34, 12, 0.72, 3],
    [12, -56, -32, 0.68, 4],
  ];
  let filamentos = baseFil
    .map(([fx, fy, rot, esc, sem]) => gusanoSvg(fx, fy, rot, esc, t, sem, lluvia > 0.3))
    .join('');

  // Sombras nítidas en forma de gusano sobre la curva interna de la retina (-X)
  let sombras = baseFil.map(([fx, fy, , esc, sem]) => {
    const dy = Math.cos(t * 1.1 + sem * 1.3) * 6;
    const sy = (fy + dy) * 1.25;
    const sx = -Math.sqrt(Math.max(100, 162 * 162 - sy * sy));
    return `<g transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)}) scale(${(0.55 * esc).toFixed(2)})">
      <path d="M-8,-22 Q10,-4 -6,18" fill="none" stroke="rgba(18,3,10,0.82)" stroke-width="14" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="8" fill="rgba(18,3,10,0.75)"/>
    </g>`;
  }).join('');

  if (lluvia > 0.02) {
    const n = Math.round(lluvia * 20);
    for (let i = 0; i < n; i += 1) {
      const a = i * 2.39996;
      const rad = 24 + ((i * 29) % 106);
      const px = Math.cos(a) * rad - 8;
      const py = Math.sin(a) * rad * 0.92;
      filamentos += gusanoSvg(px, py, (i * 47) % 360, 0.34 + (i % 3) * 0.12, t * 1.5, i + 10, true);
    }
    for (let i = 0; i < Math.round(lluvia * 11); i += 1) {
      const sy = -118 + i * 23;
      const sx = -Math.sqrt(Math.max(100, 162 * 162 - sy * sy));
      sombras += `<ellipse cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" rx="9" ry="15" fill="rgba(16,4,10,${(0.62 * lluvia).toFixed(2)})"/>`;
    }
  }

  // Hilos tensos de tracción, destellos (fotopsias) y desgarro en la retina superior-posterior
  let capaTraccion = '';
  if (traccion > 0.02) {
    const pulso = 0.55 + 0.45 * Math.sin(t * 16);
    capaTraccion = `<g opacity="${traccion.toFixed(2)}">
      <path d="M-24,-34 Q-78,-70 -132,-104" fill="none" stroke="#9beaff" stroke-width="5" stroke-dasharray="10 6"/>
      <path d="M-10,-16 Q-70,-60 -122,-116" fill="none" stroke="#9beaff" stroke-width="4.2"/>
      <path d="M-34,-8 Q-82,-54 -142,-90" fill="none" stroke="#9beaff" stroke-width="3.6"/>
      <polygon points="-142,-112 -106,-142 -118,-108 -82,-124 -120,-88 -96,-64 -144,-84" fill="#fff39e" stroke="#ffffff" stroke-width="2" opacity="${(0.95 * pulso).toFixed(2)}"/>
      <path d="M-154,-76 Q-126,-106 -112,-130" fill="none" stroke="#ff2f2f" stroke-width="14" stroke-linecap="round"/>
      <circle cx="-132" cy="-106" r="${(30 + 10 * pulso).toFixed(1)}" fill="none" stroke="#ff5247" stroke-width="5" opacity="0.88"/>
    </g>`;
  }

  return `<g transform="translate(${cx} ${cy}) scale(${s.toFixed(3)})">
    <defs>
      <radialGradient id="gelGrad" cx="46%" cy="46%" r="55%">
        <stop offset="0%" stop-color="#69d2ff" stop-opacity="0.28"/>
        <stop offset="72%" stop-color="#2a86b8" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#123959" stop-opacity="0.40"/>
      </radialGradient>
      <linearGradient id="luzCielo" x1="1" y1="0.5" x2="0" y2="0.5">
        <stop offset="0%" stop-color="#9ee6ff" stop-opacity="0.52"/>
        <stop offset="100%" stop-color="#75d4ff" stop-opacity="0.06"/>
      </linearGradient>
    </defs>
    <path d="M-185,-32 L-258,-46 L-258,28 L-185,20 Z" fill="#dfa992" stroke="#b37760" stroke-width="5"/>
    <circle cx="0" cy="0" r="204" fill="#efe7dc" stroke="#cfc2b2" stroke-width="8"/>
    <circle cx="0" cy="0" r="186" fill="#5e1927"/>
    <circle cx="0" cy="0" r="174" fill="#c94631"/>
    <path d="M-170,6 Q-120,-24 -76,-126 M-168,14 Q-110,48 -68,132 M-160,-18 Q-125,-65 -98,-122" fill="none" stroke="#85151e" stroke-width="4.5" opacity="0.65"/>
    <circle cx="0" cy="0" r="168" fill="url(#gelGrad)" stroke="#7ce3ff" stroke-width="3" stroke-opacity="0.55"/>
    <polygon points="242,-42 152,-36 -166,-118 -166,118 152,36 242,42" fill="url(#luzCielo)"/>
    ${sombras}
    ${filamentos}
    ${capaTraccion}
    <path d="M168,-102 Q252,0 168,102" fill="rgba(165,232,255,0.28)" stroke="#9ae9ff" stroke-width="8" stroke-linecap="round"/>
    <rect x="150" y="-98" width="18" height="64" rx="8" fill="#2e96a8" stroke="#144b57" stroke-width="3"/>
    <rect x="150" y="34" width="18" height="64" rx="8" fill="#2e96a8" stroke="#144b57" stroke-width="3"/>
    <ellipse cx="126" cy="0" rx="22" ry="54" fill="rgba(215,246,255,0.58)" stroke="#9ae8ff" stroke-width="3.5"/>
  </g>`;
}

export const PLANOS = {
  beat_01: [
    // Plano 1 (inicio → "dentro"): Cielo despejado en el parque, persona mirando arriba a los gusanos en el cielo
    {
      en: 'inicio',
      svg: (t) => {
        const sube = sv(t, 0.15, 0.85);
        const brazoAlto = {
          meta: [-125, -205, 65],
          mundo: true,
          polo: [-0.85, 0.35, -0.2],
          mano: { dir: [-0.35, -0.92, 0.18], pulgar: [0.8, -0.2, 0.2], cierre: 0.72, senala: 1 },
        };
        const pose = {
          guinada: 14,
          incl: -6 * sube,
          brazos: [mezclar(caido(-1), brazoAlto, sube * 0.82), caido(1)],
          cabeza: {
            gira: mz(6, 12, sube),
            cabecea: mz(-18, -28, sube),
            mx: 0.18,
            my: -0.92,
            ojo: 1.05 * parpadea(t, 0.9),
            ceja: 0.48,
            boca: ['calma', 'seria', sube],
          },
        };
        // Gusanos claramente distribuidos en el cielo azul despejado (arriba de la cabeza, sin tapar la cara)
        const gusanosCielo = [
          gusanoSvg(195, 250, -18, 1.15, t, 1, false),
          gusanoSvg(485, 235, 24, 1.08, t, 2, false),
          gusanoSvg(365, 325, -10, 0.96, t, 3, false),
          gusanoSvg(545, 370, 38, 0.86, t, 4, false),
        ].join('');
        return parqueDia()
          + actor('persona', cuerpo(persona, pose, { x: 295, y: 1055, e: 0.90, t }))
          + actor('gusanos', gusanosCielo)
          + insignia('¿FLOTAN EN EL CIELO?', '#0f2744', '#ffffff', '#8fd8ff');
      },
    },

    // Plano 2 ("dentro" → "multiplican"): Rostro a la izquierda + zoom desde el ojo al corte con etiquetas fuera de bordes
    {
      en: 'dentro',
      svg: (t) => {
        const entra = golpe(t, 0, 0.35);
        const fondo = `<rect width="720" height="1280" fill="#0b1626"/>
          <circle cx="455" cy="510" r="320" fill="#18385c" opacity="0.55"/>`;
        const retrato = `<g>
          <defs><clipPath id="clipCara"><circle cx="145" cy="505" r="112"/></clipPath></defs>
          <circle cx="145" cy="505" r="116" fill="#18304d" stroke="#7ee4ff" stroke-width="5"/>
          <g clip-path="url(#clipCara)">
            ${primerPlano(persona, { gira: 22, cabecea: -4, mx: 0.5, ojo: 1.12 * parpadea(t, 0.7), ceja: 0.65, boca: 'seria' }, { x: 145, y: 530, e: 1.48, nombre: 'persona' })}
          </g>
        </g>`;
        const conoZoom = `<polygon points="186,488 338,342 338,678" fill="#7ee4ff" opacity="0.16"/>
          <line x1="186" y1="488" x2="342" y2="352" stroke="#7ee4ff" stroke-width="3" stroke-dasharray="8 7" opacity="0.78"/>
          <line x1="186" y1="488" x2="342" y2="668" stroke="#7ee4ff" stroke-width="3" stroke-dasharray="8 7" opacity="0.78"/>`;
        const guias = `
          <line x1="482" y1="295" x2="482" y2="430" stroke="#7ee4ff" stroke-width="3" stroke-dasharray="7 6"/>
          <circle cx="482" cy="430" r="6" fill="#7ee4ff"/>
          <line x1="395" y1="736" x2="365" y2="570" stroke="#ffb085" stroke-width="3" stroke-dasharray="7 6"/>
          <circle cx="365" cy="570" r="6" fill="#ffb085"/>`;
        return fondo
          + conoZoom
          + retrato
          + actor('ojo', g(0, (1 - entra) * 30, 1, diagramaOjoSvg({ cx: 476, cy: 510, r: 174, t, lluvia: 0, traccion: 0 })))
          + guias
          + insignia('GEL VÍTREO', '#0f2b45', '#8be7ff', '#7ee4ff', 270, 28, 482)
          + insignia('RETINA', '#3d1c16', '#ffb085', '#ff965a', 754, 28, 415)
          + insignia('DENTRO DE TU OJO', '#0f2538', '#8ae8ff', '#7ee4ff', 118, 42);
      },
    },

    // Plano 3 ("multiplican" → "vista"): Corte protagonizando cuadro completo con lluvia masiva y tracción en retina
    {
      en: 'multiplican',
      svg: (t) => {
        const kLluvia = sv(t, 0.02, 0.70);
        const kTracc = sv(t, 0.22, 0.90);
        const fondo = `<rect width="720" height="1280" fill="#120f1c"/>
          <circle cx="360" cy="495" r="350" fill="#461822" opacity="${(0.35 + 0.35 * kLluvia).toFixed(2)}"/>`;
        return fondo
          + actor('ojo', diagramaOjoSvg({ cx: 360, cy: 495, r: 222, t, lluvia: kLluvia, traccion: kTracc }))
          + actor('gusanos', '')
          + insignia('SE MULTIPLICAN', '#6b1914', '#ffd966', '#ff6b4a', 118, 42)
          + insignia('TIRÓN EN RETINA', '#2a1216', '#ff9e85', '#ff5247', 780, 30);
      },
    },

    // Plano 4 ("vista" → fin): Primer plano de alarma con cara nítida a la izquierda y cortina radial desde la derecha
    {
      en: 'vista',
      svg: (t) => {
        const k = sv(t, 0, 0.72);
        const manchas = [
          gusanoSvg(155, 325, 15, 0.92, t * 1.3, 12, true),
          gusanoSvg(310, 270, -24, 0.84, t * 1.4, 15, true),
          gusanoSvg(220, 620, 32, 0.88, t * 1.2, 18, true),
          gusanoSvg(405, 420, -14, 1.0, t * 1.5, 21, true),
          gusanoSvg(130, 490, 48, 0.74, t * 1.3, 24, true),
        ].join('');
        const cortina = `<defs>
            <radialGradient id="cortina2d" cx="106%" cy="22%" r="76%" fx="100%" fy="18%">
              <stop offset="0%" stop-color="#04050a" stop-opacity="${(0.98 * k).toFixed(2)}"/>
              <stop offset="48%" stop-color="#05070e" stop-opacity="${(0.90 * k).toFixed(2)}"/>
              <stop offset="72%" stop-color="#080b14" stop-opacity="${(0.32 * k).toFixed(2)}"/>
              <stop offset="100%" stop-color="#080b14" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="720" height="1280" fill="url(#cortina2d)"/>`;
        return borroso(parqueDia(), 14)
          + primerPlano(persona, {
            cabecea: mz(-2, 4, k),
            ojo: 1.28 * parpadea(t, 1.4),
            ceja: 1,
            boca: ['seria', 'abierta', sv(t, 0.05, 0.4)],
            sudor: 1,
          }, { x: 245, y: 535, e: 2.02, giro: -3 * k, nombre: 'persona' })
          + manchas
          + cortina
          + actor('alerta', insignia('SIN NINGÚN DOLOR', '#c92a2a', '#ffffff', '#ff9c94', 120, 42));
      },
    },
  ],
};
