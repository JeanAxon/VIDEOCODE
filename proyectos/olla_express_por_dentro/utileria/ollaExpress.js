// utileria/ollaExpress.js — Réplica exacta del estilo plano 2D / risográfico de Stupy Doo
// (referencias: Onj0ERa0rBw, ZYMw3TyX3yc, bzviYU3GqaA).
// Fondo negro carbón limpio sin cuadrículas ni cajas con sombra; piezas con tramas halftone,
// contornos finos (1.5 px), termómetros/lupas/cotas minimalistas integradas al diagrama.
// 100 % determinista: sin Math.random(), Date.now() ni requestAnimationFrame.
import { objeto, crearTexto, hash01, lim, mezcla, ease, tramo } from '@libreria/papel2d/index.js';

export const PALETA = {
  pizarra: '#0C0E13', // Negro carbón limpio tipo Stupy Doo
  pizarraMedio: '#141820',
  alertaFondo: '#0C0E13',
  crema: '#EAE5D9', // Marfil papel risográfico
  acero: '#D6D0C4',
  aceroOscuro: '#767E8A',
  cobre: '#E85D3F', // Terracota/cobre flama y alerta
  flama: '#FF8A5B',
  petroleo: '#2292A4', // Azul petróleo agua
  aguaClara: '#56C9DB',
  laton: '#E2C93B', // Amarillo ácido técnico (cotas/perno/acento)
  frijol: '#633829',
  tinta: '#090B0F',
  blanco: '#FFFFFF',
};

// ---------------------------------------------------------------------------
// 0. LIMPIAR DECORACIÓN POR DEFECTO DE PAPEL2D (quita círculo blanco y puntos globales)
// ---------------------------------------------------------------------------
export function limpiarDecorPapel2D() {
  const raiz = typeof document !== 'undefined' ? document.getElementById('papel-2d') : null;
  if (!raiz) return;
  for (const hijo of Array.from(raiz.children)) {
    const st = hijo.style;
    if (st && (st.borderRadius === '50%' || (st.transform && st.transform.includes('rotate(-8deg)')) || (st.backgroundImage && st.backgroundImage.includes('radial-gradient')))) {
      hijo.style.display = 'none';
    }
  }
}

// ---------------------------------------------------------------------------
// 1. CAPA FONDO — Negro carbón puro con motas tenues (sin cuadrícula ni ruido)
// ---------------------------------------------------------------------------
export function poblarFondoTecnico(capaFondo, modo = 'pizarra', semilla = 11) {
  limpiarDecorPapel2D();
  const colorMota = modo === 'alerta' ? PALETA.cobre : '#3A414E';
  let motasSvg = '';
  const motasData = [];
  for (let i = 0; i < 18; i++) {
    const x0 = 40 + hash01(semilla * 31 + i * 7) * 640;
    const y0 = 100 + hash01(semilla * 17 + i * 13) * 940;
    const r = 2 + hash01(semilla * 23 + i * 5) * 4.5;
    const vel = 12 + hash01(semilla * 11 + i * 19) * 20;
    const fase = hash01(semilla * 41 + i * 3) * 6.28;
    motasData.push({ x0, y0, r, vel, fase });
    motasSvg += `<circle class="mota-f" cx="${x0.toFixed(1)}" cy="${y0.toFixed(1)}" r="${r.toFixed(1)}" fill="${colorMota}" opacity="0.16"/>`;
  }

  const svg = `<svg viewBox="0 0 720 1280" width="720" height="1280"><g class="motas-bg">${motasSvg}</g></svg>`;
  const obj = objeto(capaFondo, svg, 720, 1280, { sombra: 0 });
  obj.poner({ x: 360, y: 640, op: 1 });
  const nodos = Array.from(obj.el.querySelectorAll('.mota-f'));
  const grp = obj.el.querySelector('.motas-bg');

  return {
    obj,
    actualizar(t, { intensidad = 1, cam = null } = {}) {
      if (grp && cam) {
        const dx = -(cam.wx - 360) * 0.18;
        const dy = -(cam.wy - 630) * 0.18;
        grp.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
      }
      for (let i = 0; i < nodos.length; i++) {
        const m = motasData[i];
        const y = ((m.y0 - t * m.vel * intensidad) % 980 + 980) % 980 + 80;
        const x = m.x0 + Math.sin(t * 1.1 + m.fase) * 10;
        const op = (0.09 + 0.1 * Math.sin(t * 1.8 + m.fase)) * lim(intensidad, 0.5, 1.5);
        nodos[i].setAttribute('cx', x.toFixed(1));
        nodos[i].setAttribute('cy', y.toFixed(1));
        nodos[i].setAttribute('opacity', lim(op, 0.04, 0.3).toFixed(2));
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 2. CAPA MEDIO — Glow ambiental sutil (sin marcos, líneas ni texto fijo arriba)
// ---------------------------------------------------------------------------
export function poblarMedioTecnico(capaMedio, {
  color = PALETA.cobre,
  alerta = false,
} = {}) {
  const col = alerta ? PALETA.cobre : color;
  const svg = `
    <svg viewBox="0 0 720 1280" width="720" height="1280">
      <defs>
        <radialGradient id="glow-amb-${alerta ? 'a' : 'n'}" cx="50%" cy="55%" r="48%">
          <stop offset="0%" stop-color="${col}" stop-opacity="${alerta ? '0.16' : '0.07'}"/>
          <stop offset="100%" stop-color="${col}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect class="glow-rect" x="0" y="180" width="720" height="920" fill="url(#glow-amb-${alerta ? 'a' : 'n'})"/>
    </svg>`;

  const obj = objeto(capaMedio, svg, 720, 1280, { sombra: 0 });
  obj.poner({ x: 360, y: 640, op: 1 });
  const glowEl = obj.el.querySelector('.glow-rect');

  return {
    obj,
    actualizar(t, { op = 1 } = {}) {
      obj.poner({ x: 360, y: 640, op });
      if (glowEl && alerta) {
        const p = 0.7 + 0.3 * Math.sin(t * 5.2);
        glowEl.setAttribute('opacity', p.toFixed(2));
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 3. HÉROE — Corte Transversal 2D de ingeniería + tramas halftone (estilo Stupy Doo)
// ---------------------------------------------------------------------------
export function crearOllaCorte2D(padre, { semilla = 1 } = {}) {
  const pidMetal = `ht-metal-${semilla}`;
  const pidMetalOsc = `ht-metal-osc-${semilla}`;
  const pidTapa = `ht-tapa-${semilla}`;
  const pidAgua = `ht-agua-${semilla}`;
  const pidVapor = `ht-vapor-${semilla}`;
  const pidCalor = `ht-calor-${semilla}`;
  const pidCobre = `ht-cobre-${semilla}`;
  const pidLaton = `ht-laton-${semilla}`;

  const tonosFrijol = ['#633829', '#734230', '#542E21'];
  let frijolesSvg = '';
  const frijolesBase = [];
  for (let i = 0; i < 14; i++) {
    const fx = 148 + (i % 7) * 28 + (hash01(semilla * 19 + i) - 0.5) * 14;
    const fy = 338 + Math.floor(i / 7) * 20 + (hash01(semilla * 37 + i) - 0.5) * 8;
    const ang = (hash01(semilla * 53 + i) - 0.5) * 50;
    const rx = 9 + hash01(semilla * 71 + i * 3) * 3;
    const ry = 5.5 + hash01(semilla * 83 + i * 5) * 2;
    const tono = tonosFrijol[i % tonosFrijol.length];
    frijolesBase.push({ fx, fy, ang, fase: hash01(semilla * 13 + i) * 6.28 });
    frijolesSvg += `
      <g class="frijol" transform="translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${ang.toFixed(1)})">
        <ellipse cx="0" cy="0" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${tono}" stroke="${PALETA.tinta}" stroke-width="1.3"/>
        <path d="M${(-rx * 0.45).toFixed(1)} ${(-ry * 0.32).toFixed(1)} Q0 ${(-ry * 0.65).toFixed(1)} ${(rx * 0.42).toFixed(1)} ${(-ry * 0.25).toFixed(1)}"
          fill="none" stroke="#9B634E" stroke-width="1.1" stroke-linecap="round" opacity="0.65"/>
      </g>`;
  }

  let burbujasSvg = '';
  const burbujasBase = [];
  for (let i = 0; i < 12; i++) {
    const bx = 136 + hash01(semilla * 29 + i * 7) * 208;
    const r = 2.4 + hash01(semilla * 43 + i * 3) * 5.2;
    const vel = 42 + hash01(semilla * 17 + i * 11) * 58;
    const fase = hash01(semilla * 61 + i * 5);
    const hueca = i % 3 === 0;
    burbujasBase.push({ bx, r, vel, fase });
    burbujasSvg += `<circle class="burbuja" cx="${bx.toFixed(1)}" cy="340" r="${r.toFixed(1)}"
      fill="${hueca ? 'none' : PALETA.aguaClara}" stroke="${hueca ? PALETA.crema : PALETA.aguaClara}"
      stroke-width="${hueca ? '1.3' : '0.6'}" opacity="0.82"/>`;
  }

  let vaporIntSvg = '';
  for (let i = 0; i < 8; i++) {
    const vx = 148 + (i % 4) * 58;
    const vy = 212 + Math.floor(i / 4) * 26;
    vaporIntSvg += `<circle class="vapor-int" cx="${vx}" cy="${vy}" r="18" fill="url(#${pidVapor})" opacity="0.85"/>`;
  }

  const svg = `
    <svg viewBox="0 0 480 500" width="480" height="500" style="overflow:visible">
      <defs>
        <pattern id="${pidMetal}" width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="${PALETA.acero}"/>
          <circle cx="1.8" cy="1.8" r="1.1" fill="${PALETA.tinta}" opacity="0.22"/>
        </pattern>
        <pattern id="${pidMetalOsc}" width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="${PALETA.aceroOscuro}"/>
          <circle cx="2" cy="2" r="1.15" fill="${PALETA.tinta}" opacity="0.26"/>
        </pattern>
        <pattern id="${pidTapa}" width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="${PALETA.crema}"/>
          <circle cx="1.8" cy="1.8" r="1.05" fill="${PALETA.tinta}" opacity="0.16"/>
        </pattern>
        <pattern id="${pidAgua}" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.35" fill="${PALETA.aguaClara}" opacity="0.45"/>
        </pattern>
        <pattern id="${pidVapor}" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.5" fill="${PALETA.crema}" opacity="0.72"/>
        </pattern>
        <pattern id="${pidCalor}" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.6" fill="${PALETA.cobre}" opacity="0.85"/>
        </pattern>
        <pattern id="${pidCobre}" width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="${PALETA.cobre}"/>
          <circle cx="2" cy="2" r="1.0" fill="${PALETA.tinta}" opacity="0.2"/>
        </pattern>
        <pattern id="${pidLaton}" width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="${PALETA.laton}"/>
          <circle cx="2" cy="2" r="1.0" fill="${PALETA.tinta}" opacity="0.18"/>
        </pattern>
        <clipPath id="clip-interior-${semilla}">
          <path d="M122 184 L122 366 Q122 378 136 378 L344 378 Q358 378 358 366 L358 184 Z"/>
        </clipPath>
      </defs>

      <!-- 1. QUEMADOR REAL, PARRILLA DE HIERRO Y DOBLE CORONA DE FLAMAS -->
      <g class="grupo-estufa">
        <ellipse class="flama-glow" cx="240" cy="416" rx="102" ry="34" fill="${PALETA.cobre}" opacity="0.22" filter="blur(14px)"/>
        <!-- Parrilla de hierro con soportes bajo la olla -->
        <rect x="96" y="438" width="288" height="10" rx="3" fill="#1E242E" stroke="${PALETA.tinta}" stroke-width="1.5"/>
        <path d="M122 438 L136 410 L150 410 L142 438 Z" fill="#2A313D" stroke="${PALETA.tinta}" stroke-width="1.4"/>
        <path d="M358 438 L344 410 L330 410 L338 438 Z" fill="#2A313D" stroke="${PALETA.tinta}" stroke-width="1.4"/>
        <!-- Quemador con ranuras de gas -->
        <path d="M174 438 L180 422 L300 422 L306 438 Z" fill="url(#${pidMetalOsc})" stroke="${PALETA.tinta}" stroke-width="1.5"/>
        <rect x="168" y="418" width="144" height="6" rx="2" fill="${PALETA.acero}" stroke="${PALETA.tinta}" stroke-width="1.3"/>
        <g stroke="${PALETA.tinta}" stroke-width="1.6">
          <line x1="188" y1="418" x2="188" y2="424"/>
          <line x1="205" y1="418" x2="205" y2="424"/>
          <line x1="222" y1="418" x2="222" y2="424"/>
          <line x1="240" y1="418" x2="240" y2="424"/>
          <line x1="258" y1="418" x2="258" y2="424"/>
          <line x1="275" y1="418" x2="275" y2="424"/>
          <line x1="292" y1="418" x2="292" y2="424"/>
        </g>
        <!-- Doble corona de flamas: base azul + puntas cobre/naranja + chispas -->
        <g class="grupo-flamas">
          <path d="M174 418 Q186 382 198 418 Q214 374 230 418 Q240 370 250 418 Q266 374 282 418 Q294 382 306 418 Z" fill="${PALETA.cobre}"/>
          <path d="M188 418 Q198 394 208 418 Q224 386 240 418 Q256 386 272 418 Q282 394 292 418 Z" fill="${PALETA.flama}"/>
          <path d="M180 418 Q190 404 200 418 Q216 400 232 418 Q240 398 248 418 Q264 400 280 418 Q290 404 300 418 Z" fill="${PALETA.aguaClara}" opacity="0.92"/>
        </g>
        <g class="grupo-chispas-fuego" opacity="0.85">
          <circle class="chispa-f" cx="195" cy="405" r="2.2" fill="${PALETA.laton}"/>
          <circle class="chispa-f" cx="218" cy="402" r="2.6" fill="${PALETA.flama}"/>
          <circle class="chispa-f" cx="242" cy="406" r="2.0" fill="${PALETA.laton}"/>
          <circle class="chispa-f" cx="264" cy="400" r="2.5" fill="${PALETA.flama}"/>
          <circle class="chispa-f" cx="285" cy="404" r="2.2" fill="${PALETA.laton}"/>
        </g>
      </g>

      <!-- 1B. CHORRO DE AGUA CAYENDO (para Beat 01) -->
      <g class="grupo-chorro-agua" opacity="0">
        <path d="M232 38 Q236 140 230 280 L250 280 Q244 140 248 38 Z" fill="${PALETA.petroleo}" opacity="0.88"/>
        <path class="chorro-hilo" d="M237 42 L237 278 M243 42 L243 278" stroke="${PALETA.aguaClara}" stroke-width="2.5" stroke-dasharray="14 10" stroke-linecap="round"/>
      </g>

      <!-- 1C. GUÍAS DE DESARME INSTANTÁNEO (vista explosiva) -->
      <g class="grupo-guias-desarme" opacity="0">
        <line x1="240" y1="30" x2="240" y2="465" stroke="${PALETA.laton}" stroke-width="1.6" stroke-dasharray="5 6" opacity="0.55"/>
        <line x1="315" y1="60" x2="315" y2="180" stroke="${PALETA.cobre}" stroke-width="1.5" stroke-dasharray="4 5" opacity="0.55"/>
        <line x1="401" y1="120" x2="401" y2="230" stroke="${PALETA.laton}" stroke-width="1.5" stroke-dasharray="4 5" opacity="0.55"/>
      </g>

      <!-- 2. CUERPO DE LA OLLA (DOBLE PARED HALFTONE + LABIO DOBLADO + MANGOS ERGONÓMICOS + REMACHES) -->
      <g class="grupo-cuerpo">
        <!-- Mango izquierdo ergonómico de baquelita con orificio y placa de remaches -->
        <path d="M108 214 L52 214 Q34 214 34 227 Q34 240 52 240 L108 236 Z" fill="#222833" stroke="${PALETA.tinta}" stroke-width="1.6"/>
        <path d="M44 220 L94 220" stroke="#3D4657" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
        <ellipse cx="49" cy="227" rx="7" ry="4.5" fill="${PALETA.pizarra}" stroke="${PALETA.tinta}" stroke-width="1.3"/>
        <rect x="98" y="212" width="10" height="26" rx="2" fill="url(#${pidMetalOsc})" stroke="${PALETA.tinta}" stroke-width="1.3"/>
        <circle cx="103" cy="219" r="2.1" fill="${PALETA.acero}" stroke="${PALETA.tinta}" stroke-width="1"/>
        <circle cx="103" cy="231" r="2.1" fill="${PALETA.acero}" stroke="${PALETA.tinta}" stroke-width="1"/>

        <!-- Mango derecho inferior ergonómico de baquelita -->
        <path d="M372 214 L434 214 Q454 214 454 227 Q454 240 434 240 L372 236 Z" fill="#222833" stroke="${PALETA.tinta}" stroke-width="1.6"/>
        <path d="M386 220 L442 220" stroke="#3D4657" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
        <rect x="372" y="212" width="10" height="26" rx="2" fill="url(#${pidMetalOsc})" stroke="${PALETA.tinta}" stroke-width="1.3"/>
        <circle cx="377" cy="219" r="2.1" fill="${PALETA.acero}" stroke="${PALETA.tinta}" stroke-width="1"/>
        <circle cx="377" cy="231" r="2.1" fill="${PALETA.acero}" stroke="${PALETA.tinta}" stroke-width="1"/>

        <!-- Pared exterior de doble espesor con labio superior doblado hacia afuera -->
        <path d="M98 180 L116 180 L116 186 L108 186 L108 370 Q108 394 134 394 L346 394 Q372 394 372 370 L372 186 L364 186 L364 180 L382 180 L382 187 Q376 187 376 194 L376 372 Q376 398 348 398 L132 398 Q104 398 104 372 L104 194 Q104 187 98 187 Z"
          fill="${PALETA.aceroOscuro}" stroke="${PALETA.tinta}" stroke-width="1.5"/>
        <path d="M108 182 L108 370 Q108 394 134 394 L346 394 Q372 394 372 370 L372 182 Z"
          fill="url(#${pidMetal})" stroke="${PALETA.tinta}" stroke-width="1.8"/>
        <!-- Labio/ceja superior doblado -->
        <rect x="97" y="179" width="23" height="6" rx="2.5" fill="url(#${pidMetal})" stroke="${PALETA.tinta}" stroke-width="1.4"/>
        <rect x="360" y="179" width="23" height="6" rx="2.5" fill="url(#${pidMetal})" stroke="${PALETA.tinta}" stroke-width="1.4"/>

        <!-- Cámara interior en corte transversal -->
        <path d="M122 184 L122 366 Q122 378 136 378 L344 378 Q358 378 358 366 L358 184 Z"
          fill="${PALETA.pizarra}" stroke="${PALETA.tinta}" stroke-width="1.6"/>

        <g clip-path="url(#clip-interior-${semilla})">
          <g class="grupo-agua">
            <rect class="agua-rect" x="120" y="262" width="240" height="130" fill="${PALETA.petroleo}"/>
            <rect class="agua-ht" x="120" y="262" width="240" height="130" fill="url(#${pidAgua})"/>
            <path class="agua-ola" d="M118 262 Q150 255 180 262 T240 262 T300 262 T364 262 L364 274 L118 274 Z"
              fill="${PALETA.aguaClara}"/>
            <path class="agua-brillo" d="M132 263 Q162 259 192 263 T252 263 T312 263"
              fill="none" stroke="${PALETA.crema}" stroke-width="1.4" stroke-linecap="round" opacity="0.38"/>
            <g class="grupo-burbujas">${burbujasSvg}</g>
            <g class="grupo-frijoles">${frijolesSvg}</g>
          </g>

          <g class="grupo-vapor-int" opacity="0">${vaporIntSvg}</g>

          <g class="grupo-flechas-presion" opacity="0">
            <g transform="translate(168, 206)">
              <line x1="0" y1="0" x2="0" y2="34" stroke="${PALETA.laton}" stroke-width="4" stroke-linecap="round"/>
              <polygon points="-8,28 8,28 0,40" fill="${PALETA.laton}"/>
            </g>
            <g transform="translate(240, 200)">
              <line x1="0" y1="0" x2="0" y2="38" stroke="${PALETA.laton}" stroke-width="4" stroke-linecap="round"/>
              <polygon points="-8,32 8,32 0,44" fill="${PALETA.laton}"/>
            </g>
            <g transform="translate(312, 206)">
              <line x1="0" y1="0" x2="0" y2="34" stroke="${PALETA.laton}" stroke-width="4" stroke-linecap="round"/>
              <polygon points="-8,28 8,28 0,40" fill="${PALETA.laton}"/>
            </g>
          </g>

          <g class="grupo-dos-tercios" opacity="0">
            <line x1="122" y1="248" x2="358" y2="248" stroke="${PALETA.laton}" stroke-width="2.6" stroke-dasharray="8 6"/>
            <text x="350" y="240" text-anchor="end" font-family="'JetBrains Mono', monospace" font-weight="900" font-size="22" fill="${PALETA.laton}">MÁX 2/3</text>
          </g>

          <g class="grupo-calor-disparejo" opacity="0">
            <ellipse cx="240" cy="376" rx="58" ry="20" fill="${PALETA.cobre}" opacity="0.88"/>
            <ellipse cx="240" cy="376" rx="32" ry="11" fill="${PALETA.laton}" opacity="0.9"/>
            <rect x="122" y="358" width="52" height="22" fill="${PALETA.petroleo}" opacity="0.55"/>
            <rect x="306" y="358" width="52" height="22" fill="${PALETA.petroleo}" opacity="0.55"/>
          </g>
          <g class="grupo-calor-parejo" opacity="0">
            <rect x="122" y="362" width="236" height="18" fill="url(#${pidCalor})"/>
            <rect x="122" y="368" width="236" height="12" fill="${PALETA.cobre}" opacity="0.72"/>
          </g>
        </g>

        <!-- Fondo difusor bimetálico encapsulado (cobre interno + acero externo con ranuras de dilatación) -->
        <g class="grupo-difusor" opacity="0">
          <rect x="114" y="392" width="252" height="10" rx="2" fill="url(#${pidCobre})" stroke="${PALETA.tinta}" stroke-width="1.5"/>
          <rect x="112" y="401" width="256" height="10" rx="3" fill="url(#${pidLaton})" stroke="${PALETA.tinta}" stroke-width="1.6"/>
          <g stroke="${PALETA.tinta}" stroke-width="1.8">
            <line x1="142" y1="405" x2="142" y2="411"/>
            <line x1="175" y1="405" x2="175" y2="411"/>
            <line x1="208" y1="405" x2="208" y2="411"/>
            <line x1="240" y1="405" x2="240" y2="411"/>
            <line x1="272" y1="405" x2="272" y2="411"/>
            <line x1="305" y1="405" x2="305" y2="411"/>
            <line x1="338" y1="405" x2="338" y2="411"/>
          </g>
        </g>
      </g>

      <!-- 3. FUGAS LATERALES -->
      <g class="grupo-fuga-lateral" opacity="0">
        <path class="fuga-izq" d="M108 178 C72 172 52 152 30 138" fill="none" stroke="${PALETA.crema}" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 8"/>
        <path class="fuga-der" d="M372 178 C408 172 428 152 450 138" fill="none" stroke="${PALETA.crema}" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 8"/>
        <circle cx="48" cy="144" r="13" fill="url(#${pidVapor})"/>
        <circle cx="432" cy="144" r="13" fill="url(#${pidVapor})"/>
      </g>

      <!-- 4. TAPA + EMPAQUE EN U/C + PESTAÑAS ARTICULADAS + VÁLVULAS + SEGURO -->
      <g class="grupo-tapa">
        <!-- Mango superior ergonómico alineado al seguro -->
        <path d="M372 161 L436 161 Q456 161 456 172 Q456 183 436 183 L372 181 Z" fill="#222833" stroke="${PALETA.tinta}" stroke-width="1.6"/>
        <path d="M388 167 L442 167" stroke="#3D4657" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
        <rect x="372" y="160" width="10" height="22" rx="2" fill="url(#${pidMetalOsc})" stroke="${PALETA.tinta}" stroke-width="1.3"/>
        <circle cx="377" cy="171" r="2.1" fill="${PALETA.acero}" stroke="${PALETA.tinta}" stroke-width="1"/>

        <!-- Empaque con sección transversal en C/U abrazando el borde -->
        <g class="grupo-empaque" opacity="0">
          <path class="empaque-izq" d="M126 173 L106 173 Q101 173 101 179 Q101 185 106 185 L126 185 L126 181 L109 181 L109 177 L126 177 Z"
            fill="${PALETA.petroleo}" stroke="${PALETA.tinta}" stroke-width="1.3"/>
          <path class="empaque-der" d="M354 173 L374 173 Q379 173 379 179 Q379 185 374 185 L354 185 L354 181 L371 181 L371 177 L354 177 Z"
            fill="${PALETA.petroleo}" stroke="${PALETA.tinta}" stroke-width="1.3"/>
          <line class="empaque-linea" x1="128" y1="179" x2="352" y2="179" stroke="${PALETA.petroleo}" stroke-width="3.5" stroke-dasharray="6 4"/>
        </g>

        <!-- Pestañas de acero articuladas con borde de enganche mecánico -->
        <g class="grupo-pestanas" opacity="0">
          <path d="M95 166 L112 166 L112 174 L103 174 L103 189 L114 189 L114 197 L95 197 Z"
            fill="url(#${pidLaton})" stroke="${PALETA.tinta}" stroke-width="1.5"/>
          <circle cx="101" cy="171" r="2.2" fill="${PALETA.tinta}"/>
          <path d="M385 166 L368 166 L368 174 L377 174 L377 189 L366 189 L366 197 L385 197 Z"
            fill="url(#${pidLaton})" stroke="${PALETA.tinta}" stroke-width="1.5"/>
          <circle cx="379" cy="171" r="2.2" fill="${PALETA.tinta}"/>
        </g>

        <!-- Domo de la tapa con ceja inferior doblada que encaja en el labio -->
        <path d="M98 179 L104 179 L104 166 Q104 148 134 148 L346 148 Q376 148 376 166 L376 179 L382 179 L382 183 L368 183 L368 176 L112 176 L112 183 L98 183 Z"
          fill="url(#${pidTapa})" stroke="${PALETA.tinta}" stroke-width="1.8"/>
        <path d="M126 154 Q240 150 354 154" fill="none" stroke="${PALETA.blanco}" stroke-width="1.4" opacity="0.45"/>

        <!-- Seguro de bloqueo en el mango: cámara cilíndrica + resorte zigzag + perno con cabeza -->
        <g class="grupo-perno" opacity="0">
          <rect x="394" y="160" width="14" height="62" rx="3" fill="#181D26" stroke="${PALETA.laton}" stroke-width="1.4"/>
          <!-- Resorte helicoidal en zigzag visible en la cámara -->
          <polyline points="397,218 405,214 397,210 405,206 397,202 405,198 397,194"
            fill="none" stroke="${PALETA.acero}" stroke-width="1.5" stroke-linejoin="round"/>
          <g class="perno-barra">
            <rect x="397" y="182" width="8" height="28" rx="2" fill="url(#${pidLaton})" stroke="${PALETA.tinta}" stroke-width="1.3"/>
            <path d="M394 182 L408 182 L406 174 L396 174 Z" fill="${PALETA.laton}" stroke="${PALETA.tinta}" stroke-width="1.3"/>
          </g>
        </g>

        <!-- Válvula reguladora: chimenea con base cónica, conducto interno visible y contrapeso escalonado -->
        <g class="grupo-valvula-reg" opacity="0">
          <!-- Base roscada / asiento cónico en la tapa -->
          <path d="M226 150 L254 150 L249 142 L231 142 Z" fill="url(#${pidMetalOsc})" stroke="${PALETA.tinta}" stroke-width="1.4"/>
          <rect x="232" y="120" width="16" height="24" rx="1.5" fill="url(#${pidMetal})" stroke="${PALETA.tinta}" stroke-width="1.4"/>
          <!-- Conducto interno visible en corte transversal -->
          <rect x="237" y="120" width="6" height="30" fill="${PALETA.pizarra}"/>
          <g class="grupo-obstruccion" opacity="0">
            <circle cx="240" cy="138" r="5" fill="${PALETA.crema}" opacity="0.9"/>
            <ellipse cx="240" cy="133" rx="6.5" ry="5" fill="${PALETA.frijol}" stroke="${PALETA.cobre}" stroke-width="1.8"/>
          </g>
          <g class="grupo-chorro-reg" opacity="0">
            <path d="M240 108 C222 76 218 48 206 24" fill="none" stroke="${PALETA.crema}" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="8 7"/>
            <path d="M240 108 C258 76 262 48 274 24" fill="none" stroke="${PALETA.crema}" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="8 7"/>
            <circle cx="240" cy="54" r="15" fill="url(#${pidVapor})"/>
          </g>
          <!-- Contrapeso cilíndrico escalonado con ranuras laterales y brillo halftone -->
          <g class="peso-valvula">
            <rect x="219" y="110" width="42" height="17" rx="3.5" fill="url(#${pidLaton})" stroke="${PALETA.tinta}" stroke-width="1.6"/>
            <rect x="224" y="98" width="32" height="13" rx="3" fill="url(#${pidLaton})" stroke="${PALETA.tinta}" stroke-width="1.5"/>
            <line x1="221" y1="118" x2="259" y2="118" stroke="${PALETA.tinta}" stroke-width="1.5"/>
            <line x1="226" y1="104" x2="254" y2="104" stroke="${PALETA.tinta}" stroke-width="1.3"/>
            <line x1="227" y1="101" x2="227" y2="124" stroke="${PALETA.blanco}" stroke-width="1.5" opacity="0.4"/>
          </g>
        </g>

        <!-- Válvula de seguridad: boquilla embutida + botón rojo con cintura de goma -->
        <g class="grupo-valvula-seg" opacity="0">
          <path d="M302 151 L328 151 L325 142 L305 142 Z" fill="url(#${pidMetalOsc})" stroke="${PALETA.tinta}" stroke-width="1.4"/>
          <rect x="310" y="142" width="10" height="10" fill="${PALETA.pizarra}"/>
          <g class="chorro-seg" opacity="0">
            <line x1="315" y1="138" x2="315" y2="20" stroke="${PALETA.crema}" stroke-width="10" stroke-linecap="round" stroke-dasharray="14 8"/>
            <circle cx="315" cy="48" r="18" fill="url(#${pidVapor})"/>
          </g>
          <g class="boton-seguridad">
            <path d="M307 132 Q315 129 323 132 L323 137 L320 139 L320 143 L323 145 L323 148 L307 148 L307 145 L310 143 L310 139 L307 137 Z"
              fill="url(#${pidCobre})" stroke="${PALETA.tinta}" stroke-width="1.5"/>
          </g>
        </g>
      </g>
    </svg>`;

  const obj = objeto(padre, svg, 480, 500, { sombra: 0 });
  const q = (sel) => obj.el.querySelector(sel);
  const qa = (sel) => Array.from(obj.el.querySelectorAll(sel));

  const els = {
    flamas: q('.grupo-flamas'),
    chispasFuego: qa('.chispa-f'),
    chorroAgua: q('.grupo-chorro-agua'),
    chorroHilo: q('.chorro-hilo'),
    guiasDesarme: q('.grupo-guias-desarme'),
    aguaRect: q('.agua-rect'),
    aguaHt: q('.agua-ht'),
    aguaOla: q('.agua-ola'),
    aguaBrillo: q('.agua-brillo'),
    burbujas: qa('.burbuja'),
    frijoles: qa('.frijol'),
    vaporInt: q('.grupo-vapor-int'),
    vaporIntNodos: qa('.vapor-int'),
    flechasPresion: q('.grupo-flechas-presion'),
    dosTercios: q('.grupo-dos-tercios'),
    calorDisparejo: q('.grupo-calor-disparejo'),
    calorParejo: q('.grupo-calor-parejo'),
    difusor: q('.grupo-difusor'),
    fugaLateral: q('.grupo-fuga-lateral'),
    tapa: q('.grupo-tapa'),
    empaque: q('.grupo-empaque'),
    empaqueIzq: q('.empaque-izq'),
    empaqueDer: q('.empaque-der'),
    empaqueLinea: q('.empaque-linea'),
    pestanas: q('.grupo-pestanas'),
    perno: q('.grupo-perno'),
    pernoBarra: q('.perno-barra'),
    valvulaReg: q('.grupo-valvula-reg'),
    obstruccion: q('.grupo-obstruccion'),
    chorroReg: q('.grupo-chorro-reg'),
    pesoValvula: q('.peso-valvula'),
    valvulaSeg: q('.grupo-valvula-seg'),
    chorroSeg: q('.chorro-seg'),
    botonSeg: q('.boton-seguridad'),
    cuerpo: q('.grupo-cuerpo'),
  };

  return {
    obj,
    actualizar(t, cfg = {}) {
      const {
        flama = 1,
        nivelAgua = 0.62,
        hervor = 0.6,
        empaque = 0,
        empaqueReseco = false,
        pestanas = 0,
        vaporInterno = 0,
        flechasPresion = 0,
        fugaLateral = 0,
        desfaseTapaY = 0,
        vibrarTapa = 0,
        abombar = 0,
        valvulaReg = 0,
        pesoBaila = 0,
        obstruccion = 0,
        valvulaSeg = 0,
        botonBotado = 0,
        seguroBloqueo = 0,
        pernoArriba = 0,
        difusor = 0,
        calorDisparejo = 0,
        calorParejo = 0,
        reglaDosTercios = 0,
        chorroAgua = 0,
        desarme = 0,
      } = cfg;

      if (els.flamas) {
        const sY = (0.88 + 0.18 * Math.sin(t * 14) + 0.08 * Math.cos(t * 23)) * flama;
        const sX = 0.96 + 0.06 * Math.sin(t * 11);
        els.flamas.setAttribute('opacity', flama > 0.01 ? '1' : '0');
        els.flamas.setAttribute('transform', `translate(240 418) scale(${sX.toFixed(3)} ${sY.toFixed(3)}) translate(-240 -418)`);
      }
      for (let i = 0; i < els.chispasFuego.length; i++) {
        const prog = (t * (1.2 + i * 0.25) + i * 0.21) % 1;
        const cy = mezcla(412, 368, prog);
        const cx = 195 + i * 22 + Math.sin(t * 9 + i * 2) * 8;
        els.chispasFuego[i].setAttribute('cx', cx.toFixed(1));
        els.chispasFuego[i].setAttribute('cy', cy.toFixed(1));
        els.chispasFuego[i].setAttribute('opacity', (flama > 0.2 ? (1 - prog) * 0.9 : 0).toFixed(2));
      }
      if (els.chorroAgua) {
        els.chorroAgua.setAttribute('opacity', lim(chorroAgua, 0, 1).toFixed(2));
        if (els.chorroHilo) {
          els.chorroHilo.setAttribute('stroke-dashoffset', (-(t * 140) % 24).toFixed(1));
        }
      }
      if (els.guiasDesarme) {
        els.guiasDesarme.setAttribute('opacity', lim(desarme, 0, 1).toFixed(2));
      }

      const yAgua = mezcla(356, 210, lim(nivelAgua, 0.1, 0.92));
      const hAgua = 390 - yAgua;
      if (els.aguaRect) {
        els.aguaRect.setAttribute('y', yAgua.toFixed(1));
        els.aguaRect.setAttribute('height', hAgua.toFixed(1));
      }
      if (els.aguaHt) {
        els.aguaHt.setAttribute('y', yAgua.toFixed(1));
        els.aguaHt.setAttribute('height', hAgua.toFixed(1));
      }
      if (els.aguaOla) {
        const dx = Math.sin(t * (3.5 + hervor * 5)) * 10;
        const dy = yAgua - 262;
        els.aguaOla.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
        if (els.aguaBrillo) {
          els.aguaBrillo.setAttribute('transform', `translate(${(dx * 0.7).toFixed(1)} ${dy.toFixed(1)})`);
        }
      }

      for (let i = 0; i < els.burbujas.length; i++) {
        const b = burbujasBase[i];
        const prog = (b.fase + t * (0.35 + hervor * 0.65) * (b.vel / 75)) % 1;
        const by = mezcla(370, yAgua + 6, prog);
        const bx = b.bx + Math.sin(t * 5 + i) * 5;
        els.burbujas[i].setAttribute('cx', bx.toFixed(1));
        els.burbujas[i].setAttribute('cy', by.toFixed(1));
        els.burbujas[i].setAttribute('opacity', (hervor > 0.05 ? (1 - prog * 0.65) * 0.85 : 0).toFixed(2));
      }

      for (let i = 0; i < els.frijoles.length; i++) {
        const f = frijolesBase[i];
        const dy = Math.sin(t * (3 + hervor * 5) + f.fase) * (1.5 + hervor * 4);
        const rot = f.ang + Math.sin(t * 2.5 + f.fase) * (3 + hervor * 8);
        els.frijoles[i].setAttribute('transform', `translate(${f.fx.toFixed(1)} ${(f.fy + dy).toFixed(1)}) rotate(${rot.toFixed(1)})`);
      }

      if (els.vaporInt) {
        els.vaporInt.setAttribute('opacity', lim(vaporInterno, 0, 1).toFixed(2));
        for (let i = 0; i < els.vaporIntNodos.length; i++) {
          const dx = Math.sin(t * 3.2 + i * 1.3) * 8;
          const dy = Math.cos(t * 2.8 + i * 1.7) * 5;
          els.vaporIntNodos[i].setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
        }
      }
      if (els.flechasPresion) {
        els.flechasPresion.setAttribute('opacity', lim(flechasPresion, 0, 1).toFixed(2));
        els.flechasPresion.setAttribute('transform', `translate(0 ${(Math.sin(t * 6) * 5).toFixed(1)})`);
      }

      if (els.fugaLateral) {
        els.fugaLateral.setAttribute('opacity', lim(fugaLateral, 0, 1).toFixed(2));
        const off = (-(t * 48) % 24).toFixed(1);
        const fi = els.fugaLateral.querySelector('.fuga-izq');
        const fd = els.fugaLateral.querySelector('.fuga-der');
        if (fi) fi.setAttribute('stroke-dashoffset', off);
        if (fd) fd.setAttribute('stroke-dashoffset', off);
      }

      if (els.cuerpo) {
        const sx = 1 + abombar * (0.045 + 0.015 * Math.sin(t * 24));
        const sy = 1 - abombar * 0.018;
        els.cuerpo.setAttribute('transform', `translate(240 290) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-240 -290)`);
      }

      if (els.tapa) {
        const vibY = vibrarTapa * Math.sin(t * 32) * 3.5;
        const vibR = vibrarTapa * Math.cos(t * 26) * 1.4;
        const dyDesarme = -desarme * 58;
        els.tapa.setAttribute('transform', `translate(0 ${(desfaseTapaY + vibY + dyDesarme).toFixed(2)}) rotate(${vibR.toFixed(2)} 240 165)`);
      }

      if (els.empaque) {
        els.empaque.setAttribute('opacity', lim(empaque, 0, 1).toFixed(2));
        els.empaque.setAttribute('transform', `translate(0 ${(desarme * 26).toFixed(1)})`);
        const col = empaqueReseco ? PALETA.cobre : PALETA.petroleo;
        if (els.empaqueIzq) els.empaqueIzq.setAttribute('fill', col);
        if (els.empaqueDer) els.empaqueDer.setAttribute('fill', col);
        if (els.empaqueLinea) els.empaqueLinea.setAttribute('stroke', col);
      }
      if (els.pestanas) els.pestanas.setAttribute('opacity', lim(pestanas, 0, 1).toFixed(2));

      if (els.valvulaReg) {
        els.valvulaReg.setAttribute('opacity', lim(valvulaReg, 0, 1).toFixed(2));
        els.valvulaReg.setAttribute('transform', `translate(0 ${(-desarme * 34).toFixed(1)})`);
      }
      if (els.obstruccion) els.obstruccion.setAttribute('opacity', lim(obstruccion, 0, 1).toFixed(2));
      if (els.pesoValvula) {
        const ciclo = Math.max(0, Math.sin(t * 8.5));
        const dyPeso = -pesoBaila * (4 + ciclo * 14);
        const rotPeso = pesoBaila * Math.sin(t * 17) * 8;
        els.pesoValvula.setAttribute('transform', `translate(0 ${dyPeso.toFixed(2)}) rotate(${rotPeso.toFixed(2)} 240 114)`);
        if (els.chorroReg) els.chorroReg.setAttribute('opacity', (pesoBaila * (0.35 + ciclo * 0.65)).toFixed(2));
      }

      if (els.valvulaSeg) {
        els.valvulaSeg.setAttribute('opacity', lim(valvulaSeg, 0, 1).toFixed(2));
        els.valvulaSeg.setAttribute('transform', `translate(0 ${(-desarme * 24).toFixed(1)})`);
      }
      if (els.botonSeg) {
        const by = -botonBotado * 78;
        const bx = botonBotado * 26;
        const br = botonBotado * 42;
        els.botonSeg.setAttribute('transform', `translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${br.toFixed(1)} 315 138)`);
      }
      if (els.chorroSeg) els.chorroSeg.setAttribute('opacity', lim(botonBotado, 0, 1).toFixed(2));

      if (els.perno) {
        els.perno.setAttribute('opacity', lim(seguroBloqueo, 0, 1).toFixed(2));
        els.perno.setAttribute('transform', `translate(${(desarme * 18).toFixed(1)} ${(-desarme * 16).toFixed(1)})`);
      }
      if (els.pernoBarra) {
        els.pernoBarra.setAttribute('transform', `translate(0 ${mezcla(0, -18, lim(pernoArriba, 0, 1)).toFixed(1)})`);
      }

      if (els.difusor) {
        els.difusor.setAttribute('opacity', lim(difusor, 0, 1).toFixed(2));
        els.difusor.setAttribute('transform', `translate(0 ${(desarme * 42).toFixed(1)})`);
      }
      if (els.calorDisparejo) els.calorDisparejo.setAttribute('opacity', lim(calorDisparejo, 0, 1).toFixed(2));
      if (els.calorParejo) els.calorParejo.setAttribute('opacity', lim(calorParejo, 0, 1).toFixed(2));
      if (els.dosTercios) els.dosTercios.setAttribute('opacity', lim(reglaDosTercios, 0, 1).toFixed(2));
    },
  };
}

// ---------------------------------------------------------------------------
// 4. TERMÓMETRO VERTICAL MINIMALISTA (estilo Stupy Doo 70 °C, sin texto < 24 px)
// ---------------------------------------------------------------------------
export function crearOdometroTecnico(padre, {
  etiqueta = '',
  valorInicial = '100 °C',
  colorAcento = PALETA.laton,
  ancho = 180,
} = {}) {
  void etiqueta;
  const cx = ancho / 2;
  const svg = `
    <svg viewBox="0 0 ${ancho} 168" width="${ancho}" height="168">
      <text class="val-odo" x="${cx}" y="38" text-anchor="middle" font-family="'JetBrains Mono', monospace"
        font-weight="900" font-size="36" fill="${colorAcento}">${valorInicial}</text>
      <!-- Marcas de escala laterales -->
      <g stroke="${PALETA.crema}" stroke-width="1.8" opacity="0.55">
        <line x1="${cx + 12}" y1="62" x2="${cx + 22}" y2="62"/>
        <line x1="${cx + 12}" y1="77" x2="${cx + 19}" y2="77"/>
        <line x1="${cx + 12}" y1="92" x2="${cx + 22}" y2="92"/>
        <line x1="${cx + 12}" y1="107" x2="${cx + 19}" y2="107"/>
        <line x1="${cx + 12}" y1="122" x2="${cx + 22}" y2="122"/>
      </g>
      <!-- Tubo del termómetro -->
      <rect x="${cx - 7}" y="52" width="14" height="92" rx="7" fill="${PALETA.pizarra}" stroke="${PALETA.crema}" stroke-width="2.2"/>
      <!-- Columna de mercurio/fluido -->
      <rect class="termo-col" x="${cx - 3.5}" y="84" width="7" height="60" rx="3.5" fill="${colorAcento}"/>
      <!-- Bulbo inferior -->
      <circle class="termo-bulbo-aro" cx="${cx}" cy="148" r="13" fill="${PALETA.pizarra}" stroke="${PALETA.crema}" stroke-width="2.2"/>
      <circle class="termo-bulbo" cx="${cx}" cy="148" r="8.5" fill="${colorAcento}"/>
    </svg>`;
  const obj = objeto(padre, svg, ancho, 168, { sombra: 0 });
  const valEl = obj.el.querySelector('.val-odo');
  const colEl = obj.el.querySelector('.termo-col');
  const bulboEl = obj.el.querySelector('.termo-bulbo');

  const actualizarColumna = (texto, color) => {
    const num = parseFloat(String(texto).replace(',', '.'));
    let nivel = 0.6;
    if (!Number.isNaN(num)) {
      if (String(texto).includes('°')) nivel = lim((num - 20) / 110, 0.15, 0.96);
      else if (String(texto).includes('atm')) nivel = lim(num / 2.2, 0.15, 0.96);
      else nivel = lim(num / 120, 0.15, 0.96);
    }
    const colFinal = color || (nivel > 0.78 ? PALETA.cobre : nivel > 0.45 ? PALETA.laton : PALETA.petroleo);
    const yTop = mezcla(132, 58, nivel);
    if (colEl) {
      colEl.setAttribute('y', yTop.toFixed(1));
      colEl.setAttribute('height', (146 - yTop).toFixed(1));
      colEl.setAttribute('fill', colFinal);
    }
    if (bulboEl) bulboEl.setAttribute('fill', colFinal);
  };
  actualizarColumna(valorInicial, colorAcento);

  return {
    obj,
    fijar(texto, color = colorAcento) {
      if (valEl) {
        valEl.textContent = texto;
        valEl.setAttribute('fill', color);
      }
      actualizarColumna(texto, color);
    },
  };
}

// ---------------------------------------------------------------------------
// 5. MANÓMETRO MINIMALISTA (solo arco segmentado, ticks y aguja limpia)
// ---------------------------------------------------------------------------
export function crearManometro2D(padre, { titulo = 'PRESIÓN' } = {}) {
  void titulo;
  let ticksSvg = '';
  for (let i = 0; i <= 8; i++) {
    const deg = -80 + i * 20;
    const rad = ((deg - 90) * Math.PI) / 180;
    const r1 = i % 2 === 0 ? 50 : 54;
    const r2 = 59;
    const x1 = 90 + Math.cos(rad) * r1;
    const y1 = 88 + Math.sin(rad) * r1;
    const x2 = 90 + Math.cos(rad) * r2;
    const y2 = 88 + Math.sin(rad) * r2;
    ticksSvg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
      stroke="${PALETA.crema}" stroke-width="${i % 2 === 0 ? '2.2' : '1.4'}" stroke-linecap="round" opacity="0.82"/>`;
  }

  const svg = `
    <svg viewBox="0 0 180 110" width="180" height="110">
      <path d="M22 88 A68 68 0 0 1 158 88" fill="none" stroke="${PALETA.tinta}" stroke-width="14" stroke-linecap="round"/>
      <path d="M24 88 A66 66 0 0 1 74 24" fill="none" stroke="${PALETA.petroleo}" stroke-width="10"/>
      <path d="M77 24 A66 66 0 0 1 122 32" fill="none" stroke="${PALETA.laton}" stroke-width="10"/>
      <path d="M124 34 A66 66 0 0 1 156 88" fill="none" stroke="${PALETA.cobre}" stroke-width="10"/>
      <path d="M40 88 A50 50 0 0 1 140 88" fill="none" stroke="${PALETA.aceroOscuro}" stroke-width="1.2" opacity="0.45"/>
      ${ticksSvg}
      <g class="aguja-mano" transform="rotate(-75 90 88)">
        <polygon points="87.5,96 92.5,96 90.8,29 89.2,29" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="1.2"/>
      </g>
      <circle cx="90" cy="88" r="9" fill="${PALETA.tinta}" stroke="${PALETA.crema}" stroke-width="1.5"/>
      <circle cx="90" cy="88" r="5" fill="${PALETA.laton}"/>
    </svg>`;
  const obj = objeto(padre, svg, 180, 110, { sombra: 0 });
  const aguja = obj.el.querySelector('.aguja-mano');

  return {
    obj,
    actualizar(t, nivel01 = 0.5, temblor = 0) {
      const ang = mezcla(-82, 82, lim(nivel01, 0, 1)) + Math.sin(t * 26) * temblor * 5;
      if (aguja) aguja.setAttribute('transform', `rotate(${ang.toFixed(1)} 90 88)`);
    },
  };
}

// ---------------------------------------------------------------------------
// 6. LUPA CIRCULAR PURA CON DETALLE MECÁNICO HALFTONE (sin texto abajo)
// ---------------------------------------------------------------------------
export function crearLupaDetalle(padre, {
  titulo = 'DETALLE',
  modo = 'empaque',
  colorAro = PALETA.crema,
} = {}) {
  const seed = Math.floor(hash01(titulo.length * 17 + modo.length * 31) * 9999);
  const cid = `clip-lupa-${modo}-${seed}`;
  const pidM = `ht-lm-${seed}`;
  const pidT = `ht-lt-${seed}`;
  const pidO = `ht-lo-${seed}`;
  const pidC = `ht-lc-${seed}`;

  let interior = '';
  if (modo === 'empaque') {
    interior = `
      <!-- Labio/ceja superior de la tapa en corte transversal -->
      <path d="M12 40 L188 40 L188 76 L156 76 Q142 76 136 86 L46 86 Q38 76 24 76 L12 76 Z"
        fill="url(#${pidT})" stroke="${PALETA.tinta}" stroke-width="2"/>
      <!-- Sección transversal en C del empaque de goma comprimida -->
      <g class="pieza-anim">
        <path d="M148 84 L48 84 Q34 84 34 100 Q34 116 48 116 L148 116 L148 106 L58 106 Q50 106 50 100 Q50 94 58 94 L148 94 Z"
          fill="${PALETA.petroleo}" stroke="${PALETA.tinta}" stroke-width="2"/>
        <path d="M44 92 Q40 100 44 108" fill="none" stroke="${PALETA.aguaClara}" stroke-width="2" stroke-linecap="round"/>
      </g>
      <!-- Labio/ceja inferior doblado de la olla -->
      <path d="M12 116 L156 116 Q166 116 172 126 L188 126 L188 164 L12 164 Z"
        fill="url(#${pidM})" stroke="${PALETA.tinta}" stroke-width="2"/>`;
  } else if (modo === 'tubito_tapado') {
    interior = `
      <!-- Paredes metálicas roscadas del conducto en corte transversal -->
      <path d="M58 12 L84 12 L84 188 L58 188 L58 162 L66 154 L58 146 L66 138 L58 130 L66 122 L58 114 L66 106 L58 98 L66 90 L58 82 L66 74 L58 66 Z"
        fill="url(#${pidM})" stroke="${PALETA.tinta}" stroke-width="1.8"/>
      <path d="M142 12 L116 12 L116 188 L142 188 L142 162 L134 154 L142 146 L134 138 L142 130 L134 122 L142 114 L134 106 L142 98 L134 90 L142 82 L134 74 L142 66 Z"
        fill="url(#${pidM})" stroke="${PALETA.tinta}" stroke-width="1.8"/>
      <rect x="84" y="12" width="32" height="176" fill="${PALETA.pizarra}"/>
      <!-- Espuma y frijol atascado subiendo por el conducto -->
      <g class="pieza-anim">
        <circle cx="93" cy="126" r="10" fill="url(#${pidT})" stroke="${PALETA.tinta}" stroke-width="1.3"/>
        <circle cx="107" cy="118" r="11" fill="url(#${pidT})" stroke="${PALETA.tinta}" stroke-width="1.3"/>
        <circle cx="96" cy="104" r="12" fill="url(#${pidT})" stroke="${PALETA.tinta}" stroke-width="1.3"/>
        <circle cx="108" cy="96" r="9" fill="url(#${pidT})" stroke="${PALETA.tinta}" stroke-width="1.3"/>
        <ellipse cx="100" cy="80" rx="15" ry="10" fill="${PALETA.frijol}" stroke="${PALETA.cobre}" stroke-width="2.2"/>
        <path d="M92 75 Q100 71 108 75" fill="none" stroke="#9B634E" stroke-width="1.5" stroke-linecap="round"/>
      </g>`;
  } else if (modo === 'perno_bloqueo') {
    interior = `
      <!-- Mango superior e inferior de baquelita con refuerzo metálico -->
      <rect x="12" y="54" width="176" height="32" rx="4" fill="#222833" stroke="${PALETA.tinta}" stroke-width="2"/>
      <rect x="12" y="114" width="176" height="32" rx="4" fill="#222833" stroke="${PALETA.tinta}" stroke-width="2"/>
      <!-- Cámara cilíndrica y resorte helicoidal -->
      <rect x="80" y="42" width="40" height="122" rx="4" fill="${PALETA.pizarra}" stroke="${PALETA.aceroOscuro}" stroke-width="1.8"/>
      <polyline points="86,158 114,150 86,142 114,134 86,126 114,118"
        fill="none" stroke="${PALETA.acero}" stroke-width="3" stroke-linejoin="round"/>
      <!-- Perno metálico con cabeza que traba ambos mangos -->
      <g class="pieza-anim">
        <rect x="87" y="58" width="26" height="62" rx="3" fill="${PALETA.laton}" stroke="${PALETA.tinta}" stroke-width="2"/>
        <path d="M82 58 L118 58 L112 44 L88 44 Z" fill="${PALETA.laton}" stroke="${PALETA.tinta}" stroke-width="2"/>
        <line x1="93" y1="64" x2="93" y2="114" stroke="${PALETA.blanco}" stroke-width="2" opacity="0.45"/>
      </g>`;
  } else {
    interior = `
      <!-- Tapa y boquilla metálica embutida -->
      <rect x="12" y="114" width="176" height="30" fill="url(#${pidT})" stroke="${PALETA.tinta}" stroke-width="2"/>
      <path d="M72 114 L128 114 L124 98 L76 98 Z" fill="url(#${pidO})" stroke="${PALETA.tinta}" stroke-width="2"/>
      <rect x="88" y="98" width="24" height="46" fill="${PALETA.pizarra}"/>
      <!-- Botón de goma rojo con cintura que se bota -->
      <g class="pieza-anim">
        <path d="M82 66 Q100 58 118 66 L118 82 L110 88 L110 96 L118 102 L118 110 L82 110 L82 102 L90 96 L90 88 L82 82 Z"
          fill="url(#${pidC})" stroke="${PALETA.tinta}" stroke-width="2"/>
        <path d="M90 69 Q100 65 110 69" fill="none" stroke="${PALETA.blanco}" stroke-width="1.8" opacity="0.45"/>
      </g>`;
  }

  const svg = `
    <svg viewBox="0 0 200 200" width="200" height="200">
      <defs>
        <pattern id="${pidM}" width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="${PALETA.acero}"/>
          <circle cx="1.8" cy="1.8" r="1.1" fill="${PALETA.tinta}" opacity="0.22"/>
        </pattern>
        <pattern id="${pidT}" width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="${PALETA.crema}"/>
          <circle cx="1.8" cy="1.8" r="1.05" fill="${PALETA.tinta}" opacity="0.16"/>
        </pattern>
        <pattern id="${pidO}" width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="${PALETA.aceroOscuro}"/>
          <circle cx="2" cy="2" r="1.1" fill="${PALETA.tinta}" opacity="0.25"/>
        </pattern>
        <pattern id="${pidC}" width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="${PALETA.cobre}"/>
          <circle cx="2" cy="2" r="1.0" fill="${PALETA.tinta}" opacity="0.2"/>
        </pattern>
        <clipPath id="${cid}"><circle cx="100" cy="100" r="88"/></clipPath>
      </defs>
      <circle cx="100" cy="100" r="91" fill="${PALETA.pizarra}" stroke="${PALETA.tinta}" stroke-width="5"/>
      <g clip-path="url(#${cid})">${interior}</g>
      <path d="M40 52 A74 74 0 0 1 88 28" fill="none" stroke="${PALETA.blanco}" stroke-width="2.5" stroke-linecap="round" opacity="0.24"/>
      <circle cx="100" cy="100" r="89" fill="none" stroke="${colorAro}" stroke-width="3.5"/>
    </svg>`;
  const obj = objeto(padre, svg, 200, 200, { sombra: 0 });
  const pieza = obj.el.querySelector('.pieza-anim');

  return {
    obj,
    actualizar(t, prog = 1) {
      if (!pieza) return;
      if (modo === 'empaque') {
        const sy = mezcla(1, 0.82, lim(prog, 0, 1)) + Math.sin(t * 5) * 0.03;
        pieza.setAttribute('transform', `translate(100 100) scale(1 ${sy.toFixed(3)}) translate(-100 -100)`);
      } else if (modo === 'tubito_tapado') {
        const dy = mezcla(42, 0, ease.back(lim(prog, 0, 1))) + Math.sin(t * 8) * 2;
        pieza.setAttribute('transform', `translate(0 ${dy.toFixed(1)})`);
      } else if (modo === 'perno_bloqueo') {
        const dy = mezcla(34, -8, ease.out(lim(prog, 0, 1)));
        pieza.setAttribute('transform', `translate(0 ${dy.toFixed(1)})`);
      } else {
        const dy = mezcla(0, -48, ease.back(lim(prog, 0, 1)));
        const rot = mezcla(0, 28, lim(prog, 0, 1));
        pieza.setAttribute('transform', `translate(0 ${dy.toFixed(1)}) rotate(${rot.toFixed(1)} 100 90)`);
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 7. COTA TÉCNICA MINIMALISTA (solo línea de cota + texto >= 24 px, sin sub mini)
// ---------------------------------------------------------------------------
export function crearEtiquetaTecnica(padre, {
  texto = 'EL EMPAQUE',
  sub = '',
  color = PALETA.laton,
  ancho = 280,
} = {}) {
  void sub;
  const svg = `
    <svg viewBox="0 0 ${ancho} 56" width="${ancho}" height="56">
      <line x1="16" y1="12" x2="${ancho - 16}" y2="12" stroke="${color}" stroke-width="2" stroke-dasharray="6 5" opacity="0.65"/>
      <line x1="16" y1="7" x2="16" y2="17" stroke="${color}" stroke-width="2" opacity="0.75"/>
      <line x1="${ancho - 16}" y1="7" x2="${ancho - 16}" y2="17" stroke="${color}" stroke-width="2" opacity="0.75"/>
      <text x="${ancho / 2}" y="44" text-anchor="middle" font-family="'JetBrains Mono', monospace"
        font-weight="900" font-size="25" fill="${color}">${texto}</text>
    </svg>`;
  return objeto(padre, svg, ancho, 56, { sombra: 0 });
}

// ---------------------------------------------------------------------------
// 8. DIAGNÓSTICO LIMPIO EN PANTALLA (máximo 2 líneas grandes >= 24 px, sin encabezado mini)
// ---------------------------------------------------------------------------
export function crearTarjetaDiagnostico(padre, {
  encabezado = 'DIAGNÓSTICO',
  titulo = 'EMPAQUE RESECO',
  linea1 = 'No está rota.',
  linea2 = 'Cambia el aro de goma.',
  colorAcento = PALETA.cobre,
} = {}) {
  void encabezado;
  void titulo;
  const svg = `
    <svg viewBox="0 0 560 120" width="560" height="120">
      <line x1="30" y1="12" x2="530" y2="12" stroke="${colorAcento}" stroke-width="2.5" stroke-dasharray="8 6"/>
      <text x="280" y="54" text-anchor="middle" font-family="'Montserrat', sans-serif" font-weight="900" font-size="28"
        fill="${PALETA.crema}">${linea1}</text>
      <text x="280" y="96" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-weight="800" font-size="24"
        fill="${PALETA.aguaClara}">${linea2}</text>
    </svg>`;
  return objeto(padre, svg, 560, 120, { sombra: 0 });
}

// ---------------------------------------------------------------------------
// 9. CAPA FRENTE — Partículas sutiles de vapor en primer plano
// ---------------------------------------------------------------------------
export function crearFrenteVapor(padre, {
  color = PALETA.crema,
  cantidad = 8,
  semilla = 7,
} = {}) {
  let svgInner = '';
  const items = [];
  for (let i = 0; i < cantidad; i++) {
    const x0 = 60 + hash01(semilla * 17 + i * 9) * 600;
    const y0 = 260 + hash01(semilla * 29 + i * 11) * 620;
    const r = 3 + hash01(semilla * 13 + i * 5) * 6;
    const vel = 24 + hash01(semilla * 37 + i * 7) * 38;
    const fase = hash01(semilla * 43 + i * 3) * 6.28;
    items.push({ x0, y0, r, vel, fase });
    svgInner += `<circle class="f-part" cx="${x0.toFixed(1)}" cy="${y0.toFixed(1)}" r="${r.toFixed(1)}"
      fill="none" stroke="${color}" stroke-width="1.6" opacity="0.22"/>`;
  }
  const svg = `<svg viewBox="0 0 720 1280" width="720" height="1280">${svgInner}</svg>`;
  const obj = objeto(padre, svg, 720, 1280, { sombra: 0 });
  obj.poner({ x: 360, y: 640, op: 1 });
  const nodos = Array.from(obj.el.querySelectorAll('.f-part'));

  return {
    obj,
    actualizar(t, { intensidad = 1 } = {}) {
      for (let i = 0; i < nodos.length; i++) {
        const it = items[i];
        const y = ((it.y0 - t * it.vel * intensidad) % 680 + 680) % 680 + 240;
        const x = it.x0 + Math.sin(t * 2.0 + it.fase) * 14;
        const op = (0.1 + 0.14 * Math.sin(t * 2.8 + it.fase)) * lim(intensidad, 0.4, 1.4);
        nodos[i].setAttribute('cx', x.toFixed(1));
        nodos[i].setAttribute('cy', y.toFixed(1));
        nodos[i].setAttribute('opacity', lim(op, 0.04, 0.35).toFixed(2));
      }
    },
  };
}

// ---------------------------------------------------------------------------
// 0B. TITULAR ESTILO STUPY DOO (nace desde abajo y crece, fade limpio al salir)
// ---------------------------------------------------------------------------
export function titularStupy(texto, { palabraAcento = '', colorAcento = PALETA.laton } = {}) {
  return (padre, { sincro }) => {
    const tObj = crearTexto(padre, {
      texto,
      palabraAcento,
      colorAcento,
      relleno: PALETA.crema,
      trazoColor: PALETA.pizarra,
      fs: 50,
      maxLineas: 2,
      banda: 'titular',
      validarZona: true,
    });
    const dur = Math.max(2, sincro?.duracion || 6);
    return {
      poner(tLocal) {
        const qIn = tramo(tLocal, 0.02, 0.42, ease.back);
        const qOut = 1 - tramo(tLocal, dur - 0.30, dur - 0.04, ease.inOut);
        const y = mezcla(194, 130, qIn);
        const s = mezcla(0.60, 1.0, qIn) * mezcla(0.92, 1.0, qOut);
        const op = lim(qIn * 2.4) * qOut;
        tObj.poner({ x: 360, y, s, op });
      },
    };
  };
}

// ---------------------------------------------------------------------------
// 10. EXPLOSIÓN DE AGUA HIRVIENDO, VAPOR Y FUEGO 2D (estilo Stupy Doo)
// ---------------------------------------------------------------------------
export function crearExplosion2D(padre, { semilla = 7 } = {}) {
  let fragSvg = '';
  const frags = [];
  for (let i = 0; i < 20; i++) {
    const ang = -Math.PI * 0.94 + (i / 19) * Math.PI * 0.88;
    const vel = 140 + hash01(semilla * 19 + i * 7) * 210;
    const r = 4.5 + hash01(semilla * 31 + i * 5) * 7.5;
    const tipo = i % 4 === 0 ? 'frijol' : i % 3 === 0 ? 'chispa' : 'agua';
    const col = tipo === 'frijol' ? PALETA.frijol : tipo === 'chispa' ? PALETA.laton : (i % 2 === 0 ? PALETA.aguaClara : PALETA.petroleo);
    frags.push({ ang, vel, r, tipo });
    if (tipo === 'agua') {
      fragSvg += `<ellipse class="exp-frag" cx="160" cy="180" rx="${(r * 1.6).toFixed(1)}" ry="${(r * 0.85).toFixed(1)}" fill="${col}" opacity="0"/>`;
    } else if (tipo === 'frijol') {
      fragSvg += `<ellipse class="exp-frag" cx="160" cy="180" rx="9" ry="5.5" fill="${col}" stroke="${PALETA.tinta}" stroke-width="1.2" opacity="0"/>`;
    } else {
      fragSvg += `<circle class="exp-frag" cx="160" cy="180" r="${(r * 0.8).toFixed(1)}" fill="${col}" opacity="0"/>`;
    }
  }

  const svg = `
    <svg viewBox="0 0 320 320" width="320" height="320" style="overflow:visible">
      <g class="exp-humo" opacity="0">
        <circle cx="105" cy="145" r="52" fill="${PALETA.crema}" opacity="0.28"/>
        <circle cx="215" cy="140" r="48" fill="${PALETA.crema}" opacity="0.26"/>
        <circle cx="160" cy="98" r="64" fill="${PALETA.aguaClara}" opacity="0.22"/>
        <circle cx="160" cy="128" r="50" fill="${PALETA.aceroOscuro}" opacity="0.34"/>
      </g>
      <circle class="exp-onda" cx="160" cy="175" r="24" fill="none" stroke="${PALETA.cobre}" stroke-width="5" opacity="0"/>
      <circle class="exp-onda-int" cx="160" cy="175" r="16" fill="none" stroke="${PALETA.aguaClara}" stroke-width="3.5" opacity="0"/>
      <g class="exp-bola" opacity="0">
        <path d="M160 56 Q204 98 224 148 Q236 196 160 212 Q84 196 96 148 Q116 98 160 56 Z" fill="${PALETA.cobre}"/>
        <path d="M160 88 Q190 120 202 156 Q208 190 160 202 Q112 190 118 156 Q130 120 160 88 Z" fill="${PALETA.flama}"/>
        <path d="M160 118 Q178 140 184 166 Q186 188 160 194 Q134 188 136 166 Q142 140 160 118 Z" fill="${PALETA.laton}"/>
      </g>
      ${fragSvg}
    </svg>`;
  const obj = objeto(padre, svg, 320, 320, { sombra: 0 });
  const bola = obj.el.querySelector('.exp-bola');
  const onda = obj.el.querySelector('.exp-onda');
  const ondaInt = obj.el.querySelector('.exp-onda-int');
  const humo = obj.el.querySelector('.exp-humo');
  const nodos = Array.from(obj.el.querySelectorAll('.exp-frag'));

  return {
    obj,
    poner(t, tInicio, { x = 360, y = 520, s = 1 } = {}) {
      const dt = t - tInicio;
      if (dt < 0 || dt > 1.75) {
        obj.poner({ x, y, op: 0 });
        return;
      }
      obj.poner({ x, y, s, op: 1 });
      const uBola = lim(dt / 0.45, 0, 1);
      if (bola) {
        const sc = mezcla(0.35, 1.42, ease.out(uBola));
        const opB = dt < 0.35 ? 1 - uBola * 0.35 : Math.max(0, 1 - (dt - 0.35) / 0.38);
        bola.setAttribute('opacity', opB.toFixed(2));
        bola.setAttribute('transform', `translate(160 175) scale(${sc.toFixed(3)}) translate(-160 -175)`);
      }
      if (onda) {
        const uO = lim(dt / 0.62, 0, 1);
        onda.setAttribute('r', mezcla(20, 165, ease.out(uO)).toFixed(1));
        onda.setAttribute('opacity', Math.max(0, 0.95 - uO).toFixed(2));
      }
      if (ondaInt) {
        const uI = lim(dt / 0.48, 0, 1);
        ondaInt.setAttribute('r', mezcla(14, 128, ease.out(uI)).toFixed(1));
        ondaInt.setAttribute('opacity', Math.max(0, 0.9 - uI).toFixed(2));
      }
      if (humo) {
        const uH = lim(dt / 1.55, 0, 1);
        humo.setAttribute('opacity', (Math.sin(uH * Math.PI) * 0.92).toFixed(2));
        humo.setAttribute('transform', `translate(0 ${(-uH * 85).toFixed(1)}) scale(${(0.75 + uH * 0.75).toFixed(2)})`);
      }
      for (let i = 0; i < nodos.length; i++) {
        const f = frags[i];
        const u = lim(dt / 1.25, 0, 1);
        const vx = Math.cos(f.ang) * f.vel;
        const vy = Math.sin(f.ang) * f.vel;
        const px = 160 + vx * u;
        const py = 175 + vy * u + 220 * u * u;
        const rot = (Math.atan2(vy + 440 * u, vx) * 180) / Math.PI;
        nodos[i].setAttribute('transform', `translate(${(px - 160).toFixed(1)} ${(py - 180).toFixed(1)}) rotate(${rot.toFixed(0)} 160 180)`);
        nodos[i].setAttribute('opacity', Math.max(0, 1 - u * 0.95).toFixed(2));
      }
    },
  };
}
