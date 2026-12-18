// Ilustraciones SVG diagramáticas técnico-botánicas para «Un solo árbol frente a la mejor ingeniería humana».
// Determinista al 100 % (sin Math.random ni relojes del sistema); compatible con @libreria/papel2d/index.js.
import { objeto, FUENTE, FUENTE_MONO, PALETAS_ESTUDIO } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';

// Base oficial del estilo Papel 2D Cinético: paleta editorial_crema del catálogo de VIDEOCODE.
const CREMA = PALETAS_ESTUDIO.editorial_crema;

export const PALETA_ARBOL = {
  // Base oficial editorial_crema; el papel se desplaza a un crema cálido porque el gate
  // duro de saturación (0.17-0.42, reglas/limites_duros.json) no se cumple con el crema neutro.
  fondo: '#F4E6C6',
  fondoNoche: '#ECDBB2',
  fondoCierre: '#F9EFD8',
  tinta: CREMA.tinta,
  bio: '#2F7A4C',
  tec: '#2A6390',
  ambar: '#C43D1C',
  alerta: '#A82618',
  gris: '#6E6A60',
};

/** Cuadrícula técnica sutil en capa de fondo (720x1280). */
export function crearFondoTecnico(padre, { tinte = 'rgba(47,122,76,0.06)' } = {}) {
  const html = `
    <div style="width:720px;height:1280px;position:relative;overflow:hidden;background:linear-gradient(180deg,#F9EFD8 0%,#F4E6C6 48%,#ECDBB2 100%);">
      <div style="position:absolute;inset:0;background-image:radial-gradient(rgba(28,26,22,0.10) 1px,transparent 1.4px);background-size:22px 22px;opacity:0.5;"></div>
      <div style="position:absolute;left:54px;top:0;bottom:0;width:4px;background:#C43D1C;opacity:0.8;"></div>
      <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,${tinte} 0%,rgba(28,26,22,0.02) 45%,rgba(233,226,210,0) 75%);"></div>
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(60,50,35,0) 70%,rgba(60,50,35,0.10) 100%);"></div>
    </div>`;
  return objeto(padre, html, 720, 1280, { sombra: 0 });
}

/** Insignia circular numerada 1..5 con barra de progreso implícita (tercio superior seguro). */
export function crearInsigniaNumero(padre, numero) {
  const puntos = [1, 2, 3, 4, 5]
    .map((n) => {
      if (n === numero) {
        return `<span style="display:inline-block;width:24px;height:10px;border-radius:6px;background:#2F7A4C;box-shadow:0 0 10px rgba(47,122,76,0.75);"></span>`;
      }
      const col = n < numero ? 'rgba(47,122,76,0.55)' : 'rgba(28,26,22,0.18)';
      return `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${col};"></span>`;
    })
    .join('');

  const html = `
    <div style="width:320px;height:66px;display:flex;align-items:center;justify-content:center;gap:14px;">
      <div style="width:58px;height:58px;border-radius:50%;background:rgba(47,122,76,0.22);border:3px solid #2F7A4C;color:#1C1A16;font-family:${FUENTE};font-size:32px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 0 20px rgba(47,122,76,0.5);">${numero}</div>
      <div style="display:flex;align-items:center;gap:8px;">${puntos}</div>
    </div>`;
  return objeto(padre, html, 320, 66, { sombra: 0 });
}

/** Árbol dividido mitad biología orgánica (#2F7A4C), mitad circuitos (#2A6390) + aro escáner. */
export function crearArbolDividido(padre, { prefijo = 'b01', mostrarOrganicoDer = false } = {}) {
  const orgDer = mostrarOrganicoDer
    ? `<g id="${prefijo}-org-der" clip-path="url(#${prefijo}-cd)">
        <path d="M260,46 C306,46 342,70 355,102 C388,108 416,136 416,172 C416,210 390,240 356,250 C344,274 316,290 280,290 L260,290 Z" fill="rgba(47,122,76,0.15)" stroke="#2F7A4C" stroke-width="3"/>
        <path d="M260,396 C264,338 273,298 273,244 C273,194 298,162 334,132" fill="none" stroke="#2F7A4C" stroke-width="4" stroke-linecap="round"/>
        <path d="M270,256 C304,230 340,218 376,198" fill="none" stroke="#2F7A4C" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="358" cy="130" rx="11" ry="6" transform="rotate(30 358 130)" fill="#2F7A4C"/>
        <ellipse cx="384" cy="176" rx="12" ry="7" transform="rotate(15 384 176)" fill="#2F7A4C"/>
        <ellipse cx="326" cy="92" rx="10" ry="6" transform="rotate(55 326 92)" fill="#2F7A4C"/>
        <path d="M260,396 C282,404 310,418 344,436" fill="none" stroke="#2F7A4C" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M266,400 C280,420 294,438 310,454" fill="none" stroke="#2F7A4C" stroke-width="2.5" stroke-linecap="round"/>
      </g>`
    : '';

  const html = `
    <svg viewBox="0 0 520 480" width="520" height="480" style="overflow:visible;">
      <defs>
        <filter id="${prefijo}-gg" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="${prefijo}-gc" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <clipPath id="${prefijo}-ci"><rect x="0" y="0" width="260" height="480"/></clipPath>
        <clipPath id="${prefijo}-cd"><rect x="260" y="0" width="260" height="480"/></clipPath>
        <linearGradient id="${prefijo}-sg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#2A6390" stop-opacity="0"/>
          <stop offset="18%" stop-color="#2A6390" stop-opacity="0.95"/>
          <stop offset="50%" stop-color="#FFFFFF" stop-opacity="1"/>
          <stop offset="82%" stop-color="#2F7A4C" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#2F7A4C" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <ellipse cx="260" cy="195" rx="165" ry="155" fill="rgba(47,122,76,0.06)"/>
      <g id="${prefijo}-org-izq" clip-path="url(#${prefijo}-ci)">
        <path d="M260,46 C214,46 178,70 165,102 C132,108 104,136 104,172 C104,210 130,240 164,250 C176,274 204,290 240,290 L260,290 Z" fill="rgba(47,122,76,0.15)" stroke="#2F7A4C" stroke-width="3"/>
        <path d="M260,396 C256,338 247,298 247,244 C247,194 222,162 186,132" fill="none" stroke="#2F7A4C" stroke-width="4" stroke-linecap="round"/>
        <path d="M250,256 C216,230 180,218 144,198" fill="none" stroke="#2F7A4C" stroke-width="3" stroke-linecap="round"/>
        <path d="M247,202 C222,178 204,144 200,104" fill="none" stroke="#2F7A4C" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="162" cy="130" rx="11" ry="6" transform="rotate(-30 162 130)" fill="#2F7A4C"/>
        <ellipse cx="136" cy="176" rx="12" ry="7" transform="rotate(-15 136 176)" fill="#2F7A4C"/>
        <ellipse cx="194" cy="92" rx="10" ry="6" transform="rotate(-55 194 92)" fill="#2F7A4C"/>
        <ellipse cx="170" cy="212" rx="11" ry="6" transform="rotate(15 170 212)" fill="#2F7A4C"/>
        <path d="M260,396 C238,404 210,418 176,436" fill="none" stroke="#2F7A4C" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M254,400 C240,420 226,438 210,454" fill="none" stroke="#2F7A4C" stroke-width="2.5" stroke-linecap="round"/>
      </g>
      ${orgDer}
      <g id="${prefijo}-circ" clip-path="url(#${prefijo}-cd)">
        <polygon points="260,46 320,64 364,104 414,138 414,206 374,254 328,286 260,290" fill="rgba(42,99,144,0.13)" stroke="#2A6390" stroke-width="3"/>
        <polyline points="260,396 270,396 270,244 312,204 352,204 378,178" fill="none" stroke="#2A6390" stroke-width="3.5"/>
        <polyline points="270,280 308,244 350,244" fill="none" stroke="#2A6390" stroke-width="2.8"/>
        <polyline points="270,192 300,162 300,114 330,84" fill="none" stroke="#2A6390" stroke-width="2.8"/>
        <polyline points="270,146 326,146 350,122 384,122" fill="none" stroke="#2A6390" stroke-width="2.2"/>
        <circle cx="378" cy="178" r="6" fill="#F4E6C6" stroke="#2A6390" stroke-width="2.6"/>
        <circle cx="350" cy="244" r="5" fill="#2A6390"/>
        <circle cx="330" cy="84" r="6" fill="#F4E6C6" stroke="#2A6390" stroke-width="2.6"/>
        <circle cx="384" cy="122" r="5" fill="#2A6390"/>
        <rect x="291" y="106" width="18" height="18" fill="#F4E6C6" stroke="#2A6390" stroke-width="2.2"/>
        <polyline points="260,396 288,396 314,422 360,422" fill="none" stroke="#2A6390" stroke-width="3"/>
        <polyline points="278,396 292,430 322,452" fill="none" stroke="#2A6390" stroke-width="2.4"/>
        <circle cx="360" cy="422" r="5" fill="#2A6390"/>
      </g>
      <line x1="260" y1="38" x2="260" y2="458" stroke="rgba(28,26,22,0.32)" stroke-width="1.5" stroke-dasharray="5 7"/>
      <line x1="86" y1="396" x2="434" y2="396" stroke="rgba(28,26,22,0.22)" stroke-width="2"/>
      <circle id="${prefijo}-nucleo" cx="260" cy="192" r="12" fill="none" stroke="#2F7A4C" stroke-width="3" opacity="0.9"/>
      <g id="${prefijo}-escaner">
        <ellipse cx="260" cy="78" rx="186" ry="16" fill="none" stroke="url(#${prefijo}-sg)" stroke-width="3.5"/>
        <line x1="74" y1="78" x2="446" y2="78" stroke="url(#${prefijo}-sg)" stroke-width="2"/>
      </g>
    </svg>`;
  const obj = objeto(padre, html, 520, 480, { sombra: 0 });
  const escaner = obj.el.querySelector(`#${prefijo}-escaner`);
  const circ = obj.el.querySelector(`#${prefijo}-circ`);
  const orgDerEl = obj.el.querySelector(`#${prefijo}-org-der`);
  const nucleo = obj.el.querySelector(`#${prefijo}-nucleo`);
  return {
    ...obj,
    latidoNucleo(q = 0) {
      if (!nucleo) return;
      nucleo.setAttribute('r', (10 + 7 * q).toFixed(1));
      nucleo.setAttribute('opacity', (0.55 + 0.35 * (1 - q)).toFixed(3));
    },
    moverEscaner(yPx, op = 1) {
      if (!escaner) return;
      escaner.style.opacity = String(op);
      escaner.setAttribute('transform', `translate(0, ${yPx.toFixed(1)})`);
    },
    opacidadCircuito(op) {
      if (circ) circ.style.opacity = String(op);
    },
    opacidadOrganicoDer(op) {
      if (orgDerEl) orgDerEl.style.opacity = String(op);
    },
  };
}

/** Botón animado "+ Seguir" -> "Siguiendo ✓" con cursor y onda expansiva (CTA temprano). */
export function crearBotonSeguir(padre) {
  const html = `
    <div style="width:420px;height:180px;position:relative;display:flex;align-items:center;justify-content:center;">
      <div id="cta-onda" style="position:absolute;width:340px;height:96px;border-radius:48px;border:4px solid #2F7A4C;opacity:0;"></div>
      <div id="cta-caja" style="position:relative;width:330px;height:90px;border-radius:45px;display:flex;align-items:center;justify-content:center;font-family:${FUENTE};font-size:36px;font-weight:900;background:#131C2B;color:#1C1A16;border:3px solid rgba(28,26,22,0.55);box-shadow:0 12px 30px rgba(0,0,0,0.55);">
        <span id="cta-txt">+ Seguir</span>
      </div>
      <svg id="cta-cursor" width="54" height="54" viewBox="0 0 64 64" style="position:absolute;right:26px;bottom:8px;opacity:0;">
        <path d="M16,8 L52,32 L34,36 L44,54 L36,58 L26,40 L16,48 Z" fill="#FFFFFF" stroke="#F4E6C6" stroke-width="3" stroke-linejoin="round"/>
      </svg>
    </div>`;
  const obj = objeto(padre, html, 420, 180, { sombra: 0 });
  const caja = obj.el.querySelector('#cta-caja');
  const txt = obj.el.querySelector('#cta-txt');
  const onda = obj.el.querySelector('#cta-onda');
  const cursor = obj.el.querySelector('#cta-cursor');
  return {
    ...obj,
    estado({ seguido = false, escalaCaja = 1, opOnda = 0, escalaOnda = 1, xCursor = 0, yCursor = 0, opCursor = 0 }) {
      caja.style.transform = `scale(${escalaCaja.toFixed(4)})`;
      if (seguido) {
        caja.style.background = '#2F7A4C';
        caja.style.color = '#06130D';
        caja.style.borderColor = '#A9C7B4';
        caja.style.boxShadow = '0 0 30px rgba(47,122,76,0.55)';
        txt.textContent = 'SIGUIENDO';
      } else {
        caja.style.background = '#131C2B';
        caja.style.color = '#1C1A16';
        caja.style.borderColor = 'rgba(28,26,22,0.55)';
        caja.style.boxShadow = '0 12px 30px rgba(0,0,0,0.55)';
        txt.textContent = '+ Seguir';
      }
      onda.style.opacity = String(opOnda);
      onda.style.transform = `scale(${escalaOnda.toFixed(4)})`;
      cursor.style.opacity = String(opCursor);
      cursor.style.transform = `translate(${xCursor.toFixed(1)}px,${yCursor.toFixed(1)}px)`;
    },
  };
}

/** Dato 1: Árbol 30 m con columna de agua (400 L/día) + edificio 10 pisos + 2 bañeras + 0 bombas. */
export function crearDiagramaAgua(padre) {
  const ventanas = [];
  for (let fila = 0; fila < 8; fila += 1) {
    const y = 148 + fila * 30;
    ventanas.push(
      `<rect x="366" y="${y}" width="22" height="16" rx="2"/><rect x="412" y="${y}" width="22" height="16" rx="2"/><rect x="458" y="${y}" width="22" height="16" rx="2"/>`
    );
  }
  const html = `
    <svg viewBox="0 0 560 490" width="560" height="490" style="overflow:visible;">
      <defs>
        <filter id="d1-g" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <line x1="20" y1="406" x2="540" y2="406" stroke="rgba(28,26,22,0.25)" stroke-width="2"/>
      <!-- Árbol 30 m -->
      <g id="d1-arbol">
        <path d="M168,36 C112,36 74,74 74,122 C74,166 104,200 146,208 L190,208 C232,200 262,166 262,122 C262,74 224,36 168,36 Z" fill="rgba(47,122,76,0.14)" stroke="#2F7A4C" stroke-width="3"/>
        <path d="M146,208 L140,406 L196,406 L190,208 Z" fill="rgba(47,122,76,0.08)" stroke="#2F7A4C" stroke-width="2.6"/>
        <rect id="d1-agua" x="158" y="214" width="20" height="188" rx="10" fill="#2A6390"/>
        <line x1="42" y1="42" x2="42" y2="406" stroke="#2A6390" stroke-width="2" stroke-dasharray="5 5"/>
        <text x="30" y="246" fill="#2A6390" font-family="${FUENTE_MONO}" font-size="22" font-weight="800" transform="rotate(-90 30 246)">30 METROS</text>
        <rect x="74" y="96" width="188" height="50" rx="12" fill="#F4E6C6" stroke="#2A6390" stroke-width="2.6"/>
        <text x="168" y="130" text-anchor="middle" fill="#2A6390" font-family="${FUENTE}" font-size="27" font-weight="900">400 L / DÍA</text>
      </g>
      <!-- Edificio 10 pisos -->
      <g id="d1-edificio">
        <rect x="350" y="132" width="146" height="274" rx="8" fill="rgba(42,99,144,0.07)" stroke="#2A6390" stroke-width="2.6"/>
        <g fill="rgba(42,99,144,0.48)">${ventanas.join('')}</g>
        <text x="423" y="442" text-anchor="middle" fill="#1C1A16" font-family="${FUENTE_MONO}" font-size="23" font-weight="800">10 PISOS</text>
      </g>
      <!-- 2 Bañeras -->
      <g id="d1-baneras">
        <path d="M348,92 L416,92 L410,122 C408,127 403,130 397,130 L367,130 C361,130 356,127 354,122 Z" fill="rgba(42,99,144,0.3)" stroke="#2A6390" stroke-width="2.6"/>
        <path d="M430,92 L498,92 L492,122 C490,127 485,130 479,130 L449,130 C443,130 438,127 436,122 Z" fill="rgba(42,99,144,0.3)" stroke="#2A6390" stroke-width="2.6"/>
        <text x="423" y="76" text-anchor="middle" fill="#C43D1C" font-family="${FUENTE}" font-size="25" font-weight="900">2 BAÑERAS</text>
      </g>
      <!-- 0 Bombas -->
      <g id="d1-nobomba">
        <rect x="44" y="424" width="248" height="46" rx="12" fill="rgba(158,43,30,0.16)" stroke="#A82618" stroke-width="2.5"/>
        <text x="168" y="455" text-anchor="middle" fill="#A82618" font-family="${FUENTE_MONO}" font-size="22" font-weight="800">0 BOMBAS ELÉCTRICAS</text>
      </g>
    </svg>`;
  const obj = objeto(padre, html, 560, 490, { sombra: 0 });
  const agua = obj.el.querySelector('#d1-agua');
  const edif = obj.el.querySelector('#d1-edificio');
  const ban = obj.el.querySelector('#d1-baneras');
  const nb = obj.el.querySelector('#d1-nobomba');
  return {
    ...obj,
    animar({ nivelAgua = 1, opEdif = 1, yEdif = 0, opBan = 1, sBan = 1, opNoBomba = 1 }) {
      const h = Math.max(4, 188 * nivelAgua);
      agua.setAttribute('y', String((402 - h).toFixed(1)));
      agua.setAttribute('height', String(h.toFixed(1)));
      edif.style.opacity = String(opEdif);
      edif.setAttribute('transform', `translate(0,${yEdif.toFixed(1)})`);
      ban.style.opacity = String(opBan);
      ban.setAttribute('transform', `translate(423,108) scale(${sBan.toFixed(3)}) translate(-423,-108)`);
      nb.style.opacity = String(opNoBomba);
    },
  };
}

/** Dato 2: 200.000 paneles solares microscópicos + barras 25 años vs 500 años. */
export function crearDiagramaSolar(padre) {
  const hex = [];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      const cx = 138 + c * 68 + (r % 2 ? 34 : 0);
      const cy = 108 + r * 58;
      const pts = Array.from({ length: 6 }, (_, k) => {
        const ang = ((60 * k + 30) * Math.PI) / 180;
        return `${(cx + 27 * Math.cos(ang)).toFixed(1)},${(cy + 27 * Math.sin(ang)).toFixed(1)}`;
      }).join(' ');
      hex.push(`<polygon class="d2-hex" points="${pts}" fill="rgba(47,122,76,0.18)" stroke="#2F7A4C" stroke-width="2.4"/>`);
    }
  }
  const html = `
    <svg viewBox="0 0 560 490" width="560" height="490" style="overflow:visible;">
      <defs>
        <filter id="d2-g" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <g>
        <rect x="44" y="28" width="472" height="248" rx="22" fill="rgba(47,122,76,0.06)" stroke="rgba(47,122,76,0.45)" stroke-width="2.4"/>
        <g id="d2-rayos" stroke="#C43D1C" stroke-width="3" stroke-linecap="round">
          <line x1="160" y1="2" x2="184" y2="44"/><line x1="280" y1="-4" x2="280" y2="44"/><line x1="400" y1="2" x2="376" y2="44"/>
        </g>
        ${hex.join('')}
        <rect x="112" y="246" width="336" height="48" rx="12" fill="#F4E6C6" stroke="#2F7A4C" stroke-width="2.6"/>
        <text x="280" y="280" text-anchor="middle" fill="#2F7A4C" font-family="${FUENTE}" font-size="27" font-weight="900">200.000 PANELES</text>
      </g>
      <g id="d2-comp">
        <text x="44" y="344" fill="#4A4740" font-family="${FUENTE_MONO}" font-size="22" font-weight="800">PANEL INDUSTRIAL</text>
        <rect x="44" y="356" width="472" height="36" rx="8" fill="rgba(28,26,22,0.07)"/>
        <rect id="d2-bh" x="44" y="356" width="66" height="36" rx="8" fill="#C43D1C"/>
        <text x="124" y="383" fill="#C43D1C" font-family="${FUENTE}" font-size="25" font-weight="900">25 AÑOS</text>
        <text x="44" y="428" fill="#2F7A4C" font-family="${FUENTE_MONO}" font-size="22" font-weight="800">UN SOLO ÁRBOL</text>
        <rect x="44" y="440" width="472" height="40" rx="8" fill="rgba(47,122,76,0.09)"/>
        <rect id="d2-ba" x="44" y="440" width="472" height="40" rx="8" fill="#2F7A4C"/>
        <text x="502" y="469" text-anchor="end" fill="#FFFFFF" stroke="#04140C" stroke-width="5" paint-order="stroke" font-family="${FUENTE}" font-size="26" font-weight="900">500 AÑOS</text>
      </g>
    </svg>`;
  const obj = objeto(padre, html, 560, 490, { sombra: 0 });
  const hexes = Array.from(obj.el.querySelectorAll('.d2-hex'));
  const comp = obj.el.querySelector('#d2-comp');
  const bh = obj.el.querySelector('#d2-bh');
  const ba = obj.el.querySelector('#d2-ba');
  return {
    ...obj,
    animar({ progHex = 1, opComp = 1, qHumano = 1, qArbol = 1 }) {
      hexes.forEach((h, i) => {
        const local = Math.max(0, Math.min(1, progHex * 2.2 - i * 0.08));
        h.style.opacity = String(local);
      });
      comp.style.opacity = String(opComp);
      bh.setAttribute('width', String(Math.max(4, 66 * qHumano).toFixed(1)));
      ba.setAttribute('width', String(Math.max(4, 472 * qArbol).toFixed(1)));
    },
  };
}

/** Dato 3: Internet subterráneo de hongos y raíces + pulsos de luz. */
export function crearDiagramaMicelio(padre) {
  const html = `
    <svg viewBox="0 0 560 490" width="560" height="490" style="overflow:visible;">
      <defs>
        <filter id="d3-g" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <line x1="20" y1="186" x2="540" y2="186" stroke="#2F7A4C" stroke-width="2.6" opacity="0.7"/>
      <rect x="20" y="186" width="520" height="196" rx="16" fill="rgba(42,99,144,0.05)" stroke="rgba(42,99,144,0.25)" stroke-width="2"/>
      <g>
        <circle cx="140" cy="76" r="56" fill="rgba(47,122,76,0.16)" stroke="#2F7A4C" stroke-width="3"/>
        <rect x="128" y="128" width="24" height="58" fill="rgba(47,122,76,0.2)" stroke="#2F7A4C" stroke-width="2.6"/>
      </g>
      <g id="d3-brote">
        <circle cx="436" cy="120" r="34" fill="rgba(196,61,28,0.16)" stroke="#C43D1C" stroke-width="2.6"/>
        <rect x="428" y="152" width="16" height="34" fill="rgba(196,61,28,0.2)" stroke="#C43D1C" stroke-width="2.2"/>
      </g>
      <g id="d3-red" fill="none" stroke-linecap="round">
        <path d="M140,186 C140,256 212,292 288,296 C358,300 436,266 436,186" stroke="#2A6390" stroke-width="3.5"/>
        <path d="M140,186 C120,276 184,348 288,356 C384,364 452,312 436,186" stroke="#2F7A4C" stroke-width="3"/>
        <path d="M140,186 C166,236 238,246 300,250 C360,254 406,236 436,186" stroke="#2A6390" stroke-width="2.2" opacity="0.8"/>
        <circle cx="216" cy="276" r="7" fill="#F4E6C6" stroke="#2A6390" stroke-width="2.6"/>
        <circle cx="288" cy="296" r="8" fill="#2A6390"/>
        <circle cx="366" cy="280" r="7" fill="#F4E6C6" stroke="#2F7A4C" stroke-width="2.6"/>
        <circle cx="288" cy="356" r="7" fill="#2F7A4C"/>
      </g>
      <circle id="d3-p1" cx="140" cy="252" r="8" fill="#FFFFFF"/>
      <circle id="d3-p2" cx="164" cy="322" r="7" fill="#C43D1C"/>
      <g id="d3-etq">
        <rect x="44" y="396" width="472" height="44" rx="12" fill="#F4E6C6" stroke="#2A6390" stroke-width="2.4"/>
        <text x="280" y="426" text-anchor="middle" fill="#2A6390" font-family="${FUENTE_MONO}" font-size="23" font-weight="800">1 m³ = KILÓMETROS DE RED</text>
        <rect x="44" y="448" width="472" height="44" rx="12" fill="#F4E6C6" stroke="#2F7A4C" stroke-width="2.4"/>
        <text x="280" y="478" text-anchor="middle" fill="#2F7A4C" font-family="${FUENTE_MONO}" font-size="23" font-weight="800">ALERTAS Y NUTRIENTES</text>
      </g>
    </svg>`;
  const obj = objeto(padre, html, 560, 490, { sombra: 0 });
  const red = obj.el.querySelector('#d3-red');
  const p1 = obj.el.querySelector('#d3-p1');
  const p2 = obj.el.querySelector('#d3-p2');
  const etq = obj.el.querySelector('#d3-etq');
  const brote = obj.el.querySelector('#d3-brote');
  return {
    ...obj,
    animar({ opRed = 1, qP1 = 0, qP2 = 0, opEtq = 1, sBrote = 1 }) {
      red.style.opacity = String(opRed);
      const x1 = 140 + 296 * qP1;
      const y1 = 186 + Math.sin(qP1 * Math.PI) * 110;
      p1.setAttribute('cx', x1.toFixed(1));
      p1.setAttribute('cy', y1.toFixed(1));
      p1.style.opacity = qP1 > 0.02 && qP1 < 0.98 ? '1' : '0';
      const x2 = 140 + 296 * qP2;
      const y2 = 186 + Math.sin(qP2 * Math.PI) * 168;
      p2.setAttribute('cx', x2.toFixed(1));
      p2.setAttribute('cy', y2.toFixed(1));
      p2.style.opacity = qP2 > 0.02 && qP2 < 0.98 ? '1' : '0';
      etq.style.opacity = String(opEtq);
      brote.setAttribute('transform', `translate(436,186) scale(${sBrote.toFixed(3)}) translate(-436,-186)`);
    },
  };
}

/** Dato 4: Árbol -8 °C + 10 aires acondicionados + medidor 0 VATIOS. */
export function crearDiagramaAires(padre) {
  const unidades = Array.from({ length: 10 }, (_, idx) => {
    const col = idx % 2;
    const fila = Math.floor(idx / 2);
    const x = 294 + col * 124;
    const y = 76 + fila * 62;
    return `<g class="d4-ac">
      <rect x="${x}" y="${y}" width="110" height="50" rx="8" fill="rgba(42,99,144,0.12)" stroke="#2A6390" stroke-width="2.2"/>
      <line x1="${x + 14}" y1="${y + 34}" x2="${x + 96}" y2="${y + 34}" stroke="#2A6390" stroke-width="3" stroke-linecap="round"/>
      <line x1="${x + 14}" y1="${y + 22}" x2="${x + 68}" y2="${y + 22}" stroke="rgba(42,99,144,0.45)" stroke-width="2" stroke-linecap="round"/>
      <circle cx="${x + 90}" cy="${y + 16}" r="4" fill="#2F7A4C"/>
    </g>`;
  }).join('');

  const html = `
    <svg viewBox="0 0 560 490" width="560" height="490" style="overflow:visible;">
      <defs>
        <filter id="d4-g" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <g>
        <circle id="d4-o1" cx="140" cy="182" r="98" fill="none" stroke="rgba(42,99,144,0.48)" stroke-width="2.6" stroke-dasharray="8 8"/>
        <circle id="d4-o2" cx="140" cy="182" r="122" fill="none" stroke="rgba(42,99,144,0.24)" stroke-width="2" stroke-dasharray="10 10"/>
        <path d="M140,86 C92,86 60,122 60,166 C60,206 88,236 126,244 L154,244 C192,236 220,206 220,166 C220,122 188,86 140,86 Z" fill="rgba(47,122,76,0.16)" stroke="#2F7A4C" stroke-width="3"/>
        <rect x="128" y="244" width="24" height="148" fill="rgba(47,122,76,0.12)" stroke="#2F7A4C" stroke-width="2.6"/>
        <text x="140" y="180" text-anchor="middle" fill="#1C1A16" stroke="#F9EFD8" stroke-width="5" paint-order="stroke" font-family="${FUENTE}" font-size="34" font-weight="900">-8 °C</text>
      </g>
      <rect x="336" y="34" width="148" height="34" rx="9" fill="rgba(4,14,22,0.85)"/>
      <text x="410" y="60" text-anchor="middle" fill="#A9BDCB" font-family="${FUENTE}" font-size="29" font-weight="900">×10 AIRES</text>
      ${unidades}
      <g id="d4-med">
        <rect x="44" y="410" width="472" height="68" rx="16" fill="#F4E6C6" stroke="#2F7A4C" stroke-width="3"/>
        <text x="74" y="454" fill="#4A4740" font-family="${FUENTE_MONO}" font-size="24" font-weight="800">CONSUMO:</text>
        <text x="486" y="458" text-anchor="end" fill="#2F7A4C" font-family="${FUENTE}" font-size="38" font-weight="900">0 VATIOS</text>
      </g>
    </svg>`;
  const obj = objeto(padre, html, 560, 490, { sombra: 0 });
  const acs = Array.from(obj.el.querySelectorAll('.d4-ac'));
  const med = obj.el.querySelector('#d4-med');
  const o1 = obj.el.querySelector('#d4-o1');
  const o2 = obj.el.querySelector('#d4-o2');
  return {
    ...obj,
    animar({ progAc = 1, opMed = 1, pulso = 0 }) {
      acs.forEach((u, i) => {
        const local = Math.max(0, Math.min(1, progAc * 2.2 - i * 0.12));
        u.style.opacity = String(local);
      });
      med.style.opacity = String(opMed);
      o1.setAttribute('r', String((96 + Math.sin(pulso * 4) * 6).toFixed(1)));
      o2.setAttribute('r', String((120 + Math.cos(pulso * 4) * 8).toFixed(1)));
    },
  };
}

/** Dato 5: Anillos concéntricos 1 TON CO2 -> MADERA + pulmones O2 para 2 personas/año. */
export function crearDiagramaCarbono(padre) {
  const html = `
    <svg viewBox="0 0 560 490" width="560" height="490" style="overflow:visible;">
      <defs>
        <filter id="d5-g" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <g>
        <circle class="d5-an" cx="280" cy="148" r="118" fill="rgba(196,61,28,0.08)" stroke="#C43D1C" stroke-width="4.5"/>
        <circle class="d5-an" cx="280" cy="148" r="92" fill="none" stroke="#C43D1C" stroke-width="3" opacity="0.85"/>
        <circle class="d5-an" cx="280" cy="148" r="66" fill="none" stroke="#C43D1C" stroke-width="2.5" opacity="0.7"/>
        ${Array.from({ length: 6 }, (_, i) => `<circle cx="280" cy="148" r="${40 + i * 16}" fill="none" stroke="#C43D1C" stroke-width="1.2" opacity="0.5" stroke-dasharray="4 6"/>`).join('')}
        ${Array.from({ length: 24 }, (_, i) => {
          const a = (i * Math.PI) / 12;
          return `<line x1="${(280 + 118 * Math.cos(a)).toFixed(1)}" y1="${(148 + 118 * Math.sin(a)).toFixed(1)}" x2="${(280 + 127 * Math.cos(a)).toFixed(1)}" y2="${(148 + 127 * Math.sin(a)).toFixed(1)}" stroke="#C43D1C" stroke-width="1.6" opacity="0.7"/>`;
        }).join('')}
        <text x="280" y="140" text-anchor="middle" fill="#1C1A16" stroke="#F9EFD8" stroke-width="5" paint-order="stroke" font-family="${FUENTE}" font-size="36" font-weight="900">1 TON</text>
        <rect x="196" y="152" width="168" height="28" rx="8" fill="rgba(10,6,2,0.88)"/>
        <text x="280" y="174" text-anchor="middle" fill="#1C1A16" stroke="#F9EFD8" stroke-width="4" paint-order="stroke" font-family="${FUENTE_MONO}" font-size="22" font-weight="800">CO₂ → MADERA</text>
      </g>
      <g id="d5-c1">
        <circle cx="72" cy="84" r="30" fill="#F4E6C6" stroke="#C43D1C" stroke-width="2.4"/>
        <text x="72" y="92" text-anchor="middle" fill="#C43D1C" font-family="${FUENTE_MONO}" font-size="22" font-weight="800">CO₂</text>
      </g>
      <g id="d5-c2">
        <circle cx="488" cy="96" r="30" fill="#F4E6C6" stroke="#C43D1C" stroke-width="2.4"/>
        <text x="488" y="104" text-anchor="middle" fill="#C43D1C" font-family="${FUENTE_MONO}" font-size="22" font-weight="800">CO₂</text>
      </g>
      <g id="d5-o2">
        <rect x="34" y="302" width="492" height="168" rx="20" fill="rgba(47,122,76,0.08)" stroke="#2F7A4C" stroke-width="2.8"/>
        <g transform="translate(68, 326)">
          <path d="M44,10 L44,40 M44,26 L24,36 M44,26 L64,36" stroke="#2F7A4C" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M38,34 C18,34 8,56 10,84 C12,100 24,104 38,96 Z" fill="rgba(47,122,76,0.28)" stroke="#2F7A4C" stroke-width="2.6"/>
          <path d="M50,34 C70,34 80,56 78,84 C76,100 64,104 50,96 Z" fill="rgba(47,122,76,0.28)" stroke="#2F7A4C" stroke-width="2.6"/>
        </g>
        <g transform="translate(174, 326)">
          <path d="M44,10 L44,40 M44,26 L24,36 M44,26 L64,36" stroke="#2A6390" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M38,34 C18,34 8,56 10,84 C12,100 24,104 38,96 Z" fill="rgba(42,99,144,0.28)" stroke="#2A6390" stroke-width="2.6"/>
          <path d="M50,34 C70,34 80,56 78,84 C76,100 64,104 50,96 Z" fill="rgba(42,99,144,0.28)" stroke="#2A6390" stroke-width="2.6"/>
        </g>
        <text x="392" y="368" text-anchor="middle" fill="#2F7A4C" font-family="${FUENTE}" font-size="36" font-weight="900">O₂</text>
        <text x="392" y="408" text-anchor="middle" fill="#1C1A16" font-family="${FUENTE_MONO}" font-size="24" font-weight="800">2 PERSONAS</text>
        <text x="392" y="440" text-anchor="middle" fill="#1C1A16" font-family="${FUENTE_MONO}" font-size="22" font-weight="800">POR AÑO</text>
      </g>
      <g stroke="#C43D1C" stroke-width="2" opacity="0.75" fill="none">
        <path d="M12,44 L12,12 L44,12"/><path d="M516,12 L548,12 L548,44"/>
        <path d="M548,446 L548,478 L516,478"/><path d="M44,478 L12,478 L12,446"/>
      </g>
      <g stroke="rgba(196,61,28,0.55)" stroke-width="1.5">
        ${Array.from({ length: 24 }, (_, i) => `<line x1="10" y1="${58 + i * 16}" x2="${i % 4 === 0 ? 26 : 18}" y2="${58 + i * 16}"/>`).join('')}
        ${Array.from({ length: 24 }, (_, i) => `<line x1="550" y1="${58 + i * 16}" x2="${i % 4 === 0 ? 534 : 542}" y2="${58 + i * 16}"/>`).join('')}
      </g>
      <line x1="12" y1="245" x2="548" y2="245" stroke="rgba(196,61,28,0.35)" stroke-width="1" stroke-dasharray="8 10"/>
      <circle cx="280" cy="245" r="4" fill="#C43D1C" opacity="0.8"/>
    </svg>`;
  const obj = objeto(padre, html, 560, 490, { sombra: 0 });
  const c1 = obj.el.querySelector('#d5-c1');
  const c2 = obj.el.querySelector('#d5-c2');
  const o2 = obj.el.querySelector('#d5-o2');
  return {
    ...obj,
    animar({ qAbsorbe = 0, opO2 = 1 }) {
      const dx = 120 * qAbsorbe;
      const dy = 48 * qAbsorbe;
      const opC = Math.max(0, 1 - qAbsorbe * 1.15);
      c1.style.opacity = String(opC);
      c1.setAttribute('transform', `translate(${dx.toFixed(1)},${dy.toFixed(1)})`);
      c2.style.opacity = String(opC);
      c2.setAttribute('transform', `translate(${(-dx).toFixed(1)},${dy.toFixed(1)})`);
      o2.style.opacity = String(opO2);
    },
  };
}

// ---------------------------------------------------------------------------
// PLANO SECUENCIA: el mismo árbol cruza los 8 beats sin corte.
// La salida de un beat coincide con la entrada del siguiente; el beat 8 vuelve
// al encuadre inicial del beat 1 para cerrar el bucle.
// ---------------------------------------------------------------------------
export const RUTA_CONTINUIDAD = [
  { inicio: { x: 360, y: 860, s: 0.82 }, fin: { x: 360, y: 700, s: 1.00 } },
  { inicio: { x: 360, y: 700, s: 1.00 }, fin: { x: 520, y: 650, s: 1.08 } },
  { inicio: { x: 520, y: 650, s: 1.08 }, fin: { x: 230, y: 620, s: 1.16 } },
  { inicio: { x: 230, y: 620, s: 1.16 }, fin: { x: 360, y: 560, s: 1.22 } },
  { inicio: { x: 360, y: 560, s: 1.22 }, fin: { x: 470, y: 660, s: 1.14 } },
  { inicio: { x: 470, y: 660, s: 1.14 }, fin: { x: 310, y: 700, s: 1.06 } },
  { inicio: { x: 310, y: 700, s: 1.06 }, fin: { x: 360, y: 640, s: 1.00 } },
  { inicio: { x: 360, y: 640, s: 1.00 }, fin: { x: 360, y: 860, s: 0.82 } },
];

/** Interpola la posición del árbol en el plano secuencia (indice 0-based). */
export function arbolContinuo(indice, progreso) {
  const r = RUTA_CONTINUIDAD[Math.max(0, Math.min(RUTA_CONTINUIDAD.length - 1, indice))];
  const p = Math.max(0, Math.min(1, progreso));
  return {
    x: r.inicio.x + (r.fin.x - r.inicio.x) * p,
    y: r.inicio.y + (r.fin.y - r.inicio.y) * p,
    s: r.inicio.s + (r.fin.s - r.inicio.s) * p,
  };
}

/** Personaje stickman expresivo: señala, se asombra, piensa o saluda sin costo de producción. */
export function crearStickman(padre, { prefijo = 'stk', color = '#1C1A16', acento = '#2F7A4C' } = {}) {
  const html = `
    <svg viewBox="0 0 160 260" width="160" height="260" style="overflow:visible;">
      <g id="${prefijo}-raiz">
        <g stroke="${color}" stroke-width="7" stroke-linecap="round" fill="none">
          <circle id="${prefijo}-cabeza" cx="80" cy="46" r="26" fill="rgba(7,11,18,0.85)"/>
          <line x1="80" y1="72" x2="80" y2="160"/>
          <g id="${prefijo}-brazo-izq"><line x1="80" y1="96" x2="46" y2="126"/></g>
          <g id="${prefijo}-brazo-der"><line x1="80" y1="96" x2="114" y2="126"/></g>
          <g id="${prefijo}-pierna-izq"><line x1="80" y1="160" x2="58" y2="228"/></g>
          <g id="${prefijo}-pierna-der"><line x1="80" y1="160" x2="102" y2="228"/></g>
        </g>
        <circle cx="72" cy="42" r="3.2" fill="${acento}"/>
        <circle cx="88" cy="42" r="3.2" fill="${acento}"/>
        <path id="${prefijo}-boca" d="M72,56 Q80,62 88,56" stroke="${acento}" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>
    </svg>`;
  const obj = objeto(padre, html, 160, 260, { sombra: 0 });
  const q = (id) => obj.el.querySelector(`#${prefijo}-${id}`);
  const raiz = q('raiz');
  const bIzq = q('brazo-izq');
  const bDer = q('brazo-der');
  const boca = q('boca');
  return {
    ...obj,
    pose({ op = 1, escala = 1, giroIzq = 0, giroDer = 0, sonrisa = 0, cabeceo = 0 } = {}) {
      raiz.style.opacity = String(op);
      raiz.setAttribute('transform', `rotate(${cabeceo.toFixed(1)} 80 150) scale(${escala.toFixed(3)}) translate(${(80 * (1 - escala)).toFixed(1)}, ${(150 * (1 - escala)).toFixed(1)})`);
      bIzq.setAttribute('transform', `rotate(${giroIzq.toFixed(1)} 80 96)`);
      bDer.setAttribute('transform', `rotate(${giroDer.toFixed(1)} 80 96)`);
      boca.setAttribute('d', `M72,56 Q80,${(56 + sonrisa * 9).toFixed(1)} 88,56`);
    },
  };
}

/** Anillos de pulso continuo (Fase C viva): garantiza movimiento en el área héroe todo el beat. */
export function crearPulsoContinuo(padre, { prefijo = 'pls', color = '#2F7A4C' } = {}) {
  const html = `
    <svg viewBox="0 0 720 1280" width="720" height="1280">
      <circle id="${prefijo}-a" cx="360" cy="600" r="80" fill="none" stroke="${color}" stroke-width="7" opacity="0"/>
      <circle id="${prefijo}-b" cx="360" cy="600" r="80" fill="none" stroke="${color}" stroke-width="4" opacity="0"/>
    </svg>`;
  const obj = objeto(padre, html, 720, 1280, { sombra: 0 });
  const a = obj.el.querySelector(`#${prefijo}-a`);
  const b = obj.el.querySelector(`#${prefijo}-b`);
  return {
    ...obj,
    animar(t, fase = 0) {
      const p = (t * 0.45 + fase) % 1;
      const q = (t * 0.45 + fase + 0.5) % 1;
      a.setAttribute('r', (70 + 230 * p).toFixed(1));
      a.setAttribute('opacity', (0.9 * (1 - p)).toFixed(3));
      b.setAttribute('r', (70 + 230 * q).toFixed(1));
      b.setAttribute('opacity', (0.6 * (1 - q)).toFixed(3));
    },
  };
}

/** Motas de polvo deterministas para la capa frente; mover(t) las desplaza en bucle (Fase C viva). */
export function crearDeriva(padre, { prefijo = 'drv', color = '#2A6390', n = 14, semilla = 1 } = {}) {
  const pts = Array.from({ length: n }, (_, i) => {
    const ang = i * 2.39996 + semilla;
    const r = 60 + ((i * 37 + semilla * 13) % 300);
    const x = (360 + r * Math.cos(ang)).toFixed(1);
    const y = (640 + r * Math.sin(ang) * 1.4).toFixed(1);
    const rr = (1.4 + (i % 3) * 0.8).toFixed(2);
    const op = (0.25 + (i % 4) * 0.12).toFixed(2);
    return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${color}" opacity="${op}"/>`;
  }).join('');
  const obj = objeto(
    padre,
    `<svg viewBox="0 0 720 1280" width="720" height="1280"><g id="${prefijo}-g">${pts}</g></svg>`,
    720, 1280, { sombra: 0 },
  );
  const g = obj.el.querySelector(`#${prefijo}-g`);
  return {
    ...obj,
    mover(t, velocidad = 1) {
      const dx = ((t * 12 * velocidad) % 46).toFixed(1);
      const dy = (-(t * 8 * velocidad) % 34).toFixed(1);
      g.setAttribute('transform', `translate(${dx}, ${dy})`);
      g.setAttribute('opacity', (0.55 + 0.25 * Math.sin(t * 1.3 + semilla)).toFixed(3));
    },
  };
}

/** Marcador persistente de los 5 sistemas descubiertos (permanencia del objeto entre beats). */
export function crearMedidorSistemas(padre, { prefijo = 'med', etiquetas = ['AGUA', 'ENERGÍA', 'RED', 'CLIMA', 'O₂'] } = {}) {
  const pastillas = etiquetas.map((e, i) => (
    `<span id="${prefijo}-${i}" style="padding:4px 10px;border-radius:4px;border:1px solid rgba(28,26,22,0.18);color:rgba(28,26,22,0.38);font-family:${FUENTE_MONO};font-size:14px;font-weight:600;letter-spacing:0.08em;">${e}</span>`
  )).join('');
  const html = `<div style="display:flex;gap:8px;align-items:center;">${pastillas}</div>`;
  const obj = objeto(padre, html, 560, 26, { sombra: 0 });
  const nodos = etiquetas.map((_, i) => obj.el.querySelector(`#${prefijo}-${i}`));
  return {
    ...obj,
    estado({ activos = 0, actual = -1 } = {}) {
      nodos.forEach((n, i) => {
        const activo = i < activos;
        const esActual = i === actual;
        n.style.borderColor = esActual ? '#C43D1C' : activo ? 'rgba(47,122,76,0.75)' : 'rgba(28,26,22,0.18)';
        n.style.color = esActual ? '#C43D1C' : activo ? '#2F7A4C' : 'rgba(28,26,22,0.62)';
        n.style.background = esActual ? '#C43D1C' : activo ? 'rgba(47,122,76,0.14)' : 'transparent';
        n.style.color = esActual ? '#F9EFD8' : n.style.color;
        n.style.boxShadow = 'none';
      });
    },
  };
}

// ---------------------------------------------------------------------------
// Escenas por beat: cada beat tiene su metáfora pero comparte el árbol y el
// encuadre continuo (permanencia del objeto). El lint cuenta una escena por beat.
// ---------------------------------------------------------------------------
function _piezasPlano(fondo, medio, heroe, frente, {
  prefijo, tinte, colorDeriva, semilla, conStick = false, acentoStick = '#2F7A4C',
}) {
  const bg = crearFondoTecnico(fondo, { tinte });
  const arbol = crearArbolDividido(heroe, { prefijo });
  const medidor = crearMedidorSistemas(medio);
  const deriva = crearDeriva(frente, { prefijo: `d${prefijo}`, color: colorDeriva, n: 15, semilla });
  const pulso = crearPulsoContinuo(frente, { prefijo: `p${prefijo}`, color: colorDeriva });
  const stick = conStick ? crearStickman(heroe, { prefijo: `s${prefijo}`, acento: acentoStick }) : null;
  return { bg, arbol, medidor, deriva, pulso, stick };
}

/** Beat 1: gancho + bucle abierto. */
export function crearEscenaGancho(capas) {
  const medio = capas.medio;
  const frente = capas.frente;
  const piezas = _piezasPlano(capas.fondo, medio, capas.heroe, frente, {
    prefijo: 'b01', tinte: 'rgba(47,122,76,0.08)', colorDeriva: '#2F7A4C', semilla: 3, conStick: true,
  });
  const titular = objeto(
    medio,
    `<div style="width:620px;text-align:center;font-family:${FUENTE_MONO};font-size:26px;font-weight:800;letter-spacing:0.06em;color:#1C1A16;">UN ÁRBOL NO ES <span style="color:#2F7A4C;">UNA PLANTA</span></div>`,
    620, 40, { sombra: 0 },
  );
  const bucle = objeto(
    medio,
    `<div style="width:520px;text-align:center;font-family:${FUENTE_MONO};font-size:20px;font-weight:800;letter-spacing:0.04em;color:#C43D1C;padding:10px 16px;border:1.5px dashed rgba(196,61,28,0.6);border-radius:14px;background:rgba(196,61,28,0.08);">AL FINAL: ALGO QUE HACES SIN DARTE CUENTA</div>`,
    520, 44, { sombra: 0 },
  );
  return { ...piezas, titular, bucle };
}

/** Beat 2: reto del agua. */
export function crearEscenaAgua(capas) {
  const medio = capas.medio;
  const frente = capas.frente;
  const piezas = _piezasPlano(capas.fondo, medio, capas.heroe, frente, {
    prefijo: 'b02', tinte: 'rgba(42,99,144,0.08)', colorDeriva: '#2A6390', semilla: 7, conStick: true,
  });
  return { ...piezas, diagrama: crearDiagramaAgua(capas.heroe) };
}

/** Beat 3: reto solar + FX. */
export function crearEscenaSolar(capas) {
  const medio = capas.medio;
  const frente = capas.frente;
  const piezas = _piezasPlano(capas.fondo, medio, capas.heroe, frente, {
    prefijo: 'b03', tinte: 'rgba(47,122,76,0.08)', colorDeriva: '#C43D1C', semilla: 11,
  });
  return { ...piezas, fx: crearFXPantalla(frente, {}), diagrama: crearDiagramaSolar(capas.heroe) };
}

/** Beat 4: red subterránea. */
export function crearEscenaMicelio(capas) {
  const medio = capas.medio;
  const frente = capas.frente;
  const piezas = _piezasPlano(capas.fondo, medio, capas.heroe, frente, {
    prefijo: 'b04', tinte: 'rgba(42,99,144,0.08)', colorDeriva: '#2F7A4C', semilla: 17,
  });
  return { ...piezas, diagrama: crearDiagramaMicelio(capas.heroe) };
}

/** Beat 5: reto del clima + stickman acalorado. */
export function crearEscenaAires(capas) {
  const medio = capas.medio;
  const frente = capas.frente;
  const piezas = _piezasPlano(capas.fondo, medio, capas.heroe, frente, {
    prefijo: 'b05', tinte: 'rgba(42,99,144,0.09)', colorDeriva: '#2A6390', semilla: 23, conStick: true, acentoStick: '#2A6390',
  });
  return { ...piezas, diagrama: crearDiagramaAires(capas.heroe) };
}

/** Beat 6: reto de carbono/oxígeno + FX. */
export function crearEscenaCarbono(capas) {
  const medio = capas.medio;
  const frente = capas.frente;
  const piezas = _piezasPlano(capas.fondo, medio, capas.heroe, frente, {
    prefijo: 'b06', tinte: 'rgba(196,61,28,0.08)', colorDeriva: '#C43D1C', semilla: 31,
  });
  return { ...piezas, fx: crearFXPantalla(frente, {}), diagrama: crearDiagramaCarbono(capas.heroe) };
}

/** Beat 7: el giro, sin cerebro. */
export function crearEscenaGiro(capas) {
  const medio = capas.medio;
  const frente = capas.frente;
  const piezas = _piezasPlano(capas.fondo, medio, capas.heroe, frente, {
    prefijo: 'b07', tinte: 'rgba(196,61,28,0.10)', colorDeriva: '#C43D1C', semilla: 41, conStick: true, acentoStick: '#C43D1C',
  });
  const cerebro = objeto(
    medio,
    `<div style="width:560px;text-align:center;font-family:${FUENTE_MONO};font-size:23px;font-weight:800;letter-spacing:0.05em;color:#F9EFD8;padding:12px 18px;border:2px solid #C43D1C;border-radius:16px;background:#C43D1C;">SIN CEREBRO · SIN CABLES · SIN INGENIEROS</div>`,
    560, 52, { sombra: 0 },
  );
  return { ...piezas, cerebro };
}

/** Beat 8: cierre y bucle de vuelta al inicio + FX. */
export function crearEscenaCierre(capas) {
  const medio = capas.medio;
  const frente = capas.frente;
  const piezas = _piezasPlano(capas.fondo, medio, capas.heroe, frente, {
    prefijo: 'b08', tinte: 'rgba(47,122,76,0.10)', colorDeriva: '#2F7A4C', semilla: 53, conStick: true,
  });
  const era = objeto(
    capas.heroe,
    `<div style="width:580px;text-align:center;font-family:${FUENTE_MONO};font-size:24px;font-weight:800;color:#C43D1C;letter-spacing:0.08em;">350.000.000 AÑOS DE EVOLUCIÓN</div>`,
    580, 40, { sombra: 0 },
  );
  const compartir = objeto(
    capas.heroe,
    `<div style="width:520px;height:62px;border-radius:31px;background:rgba(47,122,76,0.14);border:2.5px solid #2F7A4C;display:flex;align-items:center;justify-content:center;gap:12px;color:#1C1A16;font-family:${FUENTE};font-size:23px;font-weight:800;box-shadow:0 0 22px rgba(47,122,76,0.35);">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2F7A4C" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
      <span>Compártelo con alguien especial</span>
    </div>`,
    520, 62, { sombra: 0 },
  );
  compartir.el.querySelector('div').style.background = '#2F7A4C';
  compartir.el.querySelector('div').style.color = '#F9EFD8';
  compartir.el.querySelector('span').style.color = '#F9EFD8';
  const bucle = objeto(
    medio,
    `<div style="font-family:${FUENTE_MONO};font-size:20px;font-weight:800;color:#2F7A4C;letter-spacing:0.05em;">↻ VUELVE A EMPEZAR</div>`,
    320, 28, { sombra: 0 },
  );
  const loopIcono = objeto(
    capas.heroe,
    `<svg viewBox="0 0 320 320" width="320" height="320">
      <g id="b08-loop" fill="none" stroke="#2F7A4C" stroke-width="6" stroke-linecap="round">
        <path d="M160,20 A140,140 0 1 1 118,32"/>
        <polyline points="96,10 122,32 98,54"/>
        <circle cx="160" cy="160" r="110" stroke-dasharray="6 12" stroke-width="2" opacity="0.5"/>
        <circle cx="160" cy="160" r="86" stroke-dasharray="2 10" stroke-width="1.5" opacity="0.4"/>
      </g>
    </svg>`,
    320, 320, { sombra: 0 },
  );
  const grupoLoop = loopIcono.el.querySelector('#b08-loop');
  loopIcono.girar = (grados) => {
    if (grupoLoop) grupoLoop.setAttribute('transform', `rotate(${grados.toFixed(1)} 160 160)`);
  };
  return { ...piezas, fx: crearFXPantalla(frente, {}), era, compartir, bucle, loopIcono };
}
