// utileria/casaHidraulica.js — Corte transversal 2D arquitectónico estilo plano risográfico/pastel claro
// con texturas animadas de agua, física hidráulica coherente (de dónde viene el agua en cada etapa)
// y tramas halftone limpias. 100 % determinista: sin Math.random(), Date.now(), requestAnimationFrame ni emojis.
import { objeto, crearTexto, hash01, lim, mezcla, ease, tramo } from '@libreria/papel2d/index.js';

export const PALETA = {
  pizarra: '#C8E0EB', // Cielo azul plano arquitectónico (pastel claro)
  cieloSuave: '#D8EAF2',
  subsuelo: '#C7A67B', // Tierra arcillosa cálida
  subsueloSombra: '#A8875E',
  cuartoOscuro: '#DFD0B4', // Interior cálido luminoso de la casa
  azulejoBano: '#B3C6D4', // Azulejo en zona de regaderas para riqueza tonal
  ventana: '#9CC6DA',
  hormigon: '#9DA6B2',
  hormigonSombra: '#7B8491',
  marfil: '#F5F1E8', // Porcelana y carcasa de tuberías
  marfilSombra: '#D5CFC1',
  tuboVacio: '#474F5E', // Interior hueco de tubería sin agua
  agua: '#2462FF',
  aguaOscura: '#1845C4',
  aguaBrillo: '#78B2FF',
  aguaEspuma: '#D6EBFF',
  caliente: '#E64522',
  calienteBrillo: '#FF825C',
  calienteSobre: '#FF4500',
  flama: '#1C8CFF',
  flamaNucleo: '#BFE6FF',
  vapor: '#F2F6FA',
  tecnico: '#E59A00', // Ámbar técnico de alto contraste sobre fondo claro
  tecnicoBrillo: '#FFD046',
  cable: '#15996B', // Verde técnico eléctrico legible sobre fondo claro
  laton: '#E0A822',
  tinta: '#141720',
  blanco: '#FFFFFF',
};

export function limpiarDecorPapel2D() {
  const raiz = typeof document !== 'undefined' ? document.getElementById('papel-2d') : null;
  if (!raiz) return;
  for (const hijo of Array.from(raiz.children)) {
    const st = hijo.style;
    if (
      st &&
      (st.borderRadius === '50%' ||
        (st.transform && st.transform.includes('rotate(-8deg)')) ||
        (st.backgroundImage && st.backgroundImage.includes('radial-gradient')))
    ) {
      hijo.style.display = 'none';
    }
  }
}

export function titularStupy(
  texto,
  { palabraAcento = '', colorAcento = PALETA.agua, inmediato = false } = {}
) {
  return (padre, { sincro }) => {
    const tObj = crearTexto(padre, {
      texto,
      palabraAcento,
      colorAcento,
      relleno: PALETA.tinta,
      trazo: 7,
      trazoColor: PALETA.blanco,
      sombra: { dx: 0, dy: 4, color: 'rgba(20,23,32,0.18)' },
      fs: 48,
      maxLineas: 2,
      banda: 'titular',
      validarZona: true,
    });
    const dur = Math.max(2, sincro?.duracion || 6);
    return {
      poner(tLocal) {
        const qOut = 1 - tramo(tLocal, dur - 0.28, dur - 0.04, ease.inOut);
        if (inmediato) {
          const s = mezcla(0.95, 1.0, qOut);
          tObj.poner({ x: 360, y: 122, s, op: qOut });
          return;
        }
        const qIn = tramo(tLocal, 0.02, 0.34, ease.back);
        const y = mezcla(176, 122, qIn);
        const s = mezcla(0.68, 1.0, qIn) * mezcla(0.94, 1.0, qOut);
        const op = lim(0.25 + qIn * 1.8) * qOut;
        tObj.poner({ x: 360, y, s, op });
      },
    };
  };
}

export function poblarFondoTecnico(capaFondo, modo = 'pizarra', semilla = 11) {
  limpiarDecorPapel2D();
  const colorMota = modo === 'alerta' ? PALETA.caliente : '#6B99B2';
  let motasSvg = `
    <g class="nubes-bg" opacity="0.52">
      <path d="M 60 285 Q 92 258 134 274 Q 168 248 205 276 Q 230 278 232 296 L 52 296 Z" fill="${PALETA.blanco}"/>
      <path d="M 465 245 Q 500 218 542 234 Q 582 212 618 240 Q 644 242 648 260 L 456 260 Z" fill="${PALETA.blanco}"/>
      <path d="M 240 385 Q 275 360 315 376 Q 350 356 384 380 L 230 390 Z" fill="#EAF4F8"/>
    </g>`;
  const motas = [];
  for (let i = 0; i < 18; i++) {
    const x0 = 40 + hash01(semilla * 31 + i * 7) * 640;
    const y0 = 110 + hash01(semilla * 17 + i * 13) * 860;
    const r = 2.0 + hash01(semilla * 23 + i * 5) * 4.2;
    const vel = 10 + hash01(semilla * 11 + i * 19) * 18;
    const fase = hash01(semilla * 41 + i * 3) * 6.28;
    motas.push({ x0, y0, r, vel, fase });
    motasSvg += `<circle class="mota-f" cx="${x0.toFixed(1)}" cy="${y0.toFixed(1)}" r="${r.toFixed(1)}" fill="${colorMota}" opacity="0.22"/>`;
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
        const dx = (-(cam.wx - 900) * 0.18) % 120;
        const dy = (-(cam.wy - 700) * 0.18) % 120;
        grp.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
      }
      for (let i = 0; i < nodos.length; i++) {
        const m = motas[i];
        const y = ((m.y0 - t * m.vel * intensidad) % 900 + 900) % 900 + 90;
        const x = m.x0 + Math.sin(t * 1.1 + m.fase) * 9;
        const op = (0.12 + 0.10 * Math.sin(t * 1.7 + m.fase)) * lim(intensidad, 0.5, 1.5);
        nodos[i].setAttribute('cx', x.toFixed(1));
        nodos[i].setAttribute('cy', y.toFixed(1));
        nodos[i].setAttribute('opacity', lim(op, 0.06, 0.34).toFixed(2));
      }
    },
  };
}

export function poblarMedioTecnico(capaMedio, { color = PALETA.agua, alerta = false, semilla = 1 } = {}) {
  const col = alerta ? PALETA.caliente : color;
  const gid = `glow-amb-${alerta ? 'a' : 'n'}-${semilla}`;
  const svg = `
    <svg viewBox="0 0 720 1280" width="720" height="1280">
      <defs>
        <radialGradient id="${gid}" cx="50%" cy="47%" r="48%">
          <stop offset="0%" stop-color="${col}" stop-opacity="${alerta ? '0.16' : '0.09'}"/>
          <stop offset="100%" stop-color="${col}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect class="glow-rect" x="0" y="180" width="720" height="760" fill="url(#${gid})"/>
    </svg>`;
  const obj = objeto(capaMedio, svg, 720, 1280, { sombra: 0 });
  obj.poner({ x: 360, y: 640, op: 1 });
  const glowEl = obj.el.querySelector('.glow-rect');

  return {
    obj,
    actualizar(t, { op = 1 } = {}) {
      obj.poner({ x: 360, y: 640, op });
      if (glowEl && alerta) {
        const p = 0.72 + 0.28 * Math.sin(t * 5.2);
        glowEl.setAttribute('opacity', p.toFixed(2));
      }
    },
  };
}

export function montarFrenteHidraulico(
  capaFrente,
  { tipo = 'gotas', color = PALETA.aguaBrillo, cantidad = 10, semilla = 11 } = {}
) {
  const uid = `v-${semilla}`;
  let partSvg = '';
  const items = [];
  const esVapor = tipo === 'vapor' || tipo === 'burbujas';
  const esChispas = tipo === 'chispas';

  for (let i = 0; i < cantidad; i++) {
    const x0 = 56 + hash01(semilla * 17 + i * 9) * 590;
    const y0 = 260 + hash01(semilla * 29 + i * 11) * 580;
    const r = esChispas ? 2.4 + hash01(semilla * 13 + i * 5) * 3.2 : 3.0 + hash01(semilla * 13 + i * 5) * 5.2;
    const vel = 24 + hash01(semilla * 37 + i * 7) * 36;
    const fase = hash01(semilla * 43 + i * 3) * 6.28;
    items.push({ x0, y0, r, vel, fase, esVapor, esChispas });

    if (esVapor) {
      partSvg += `<circle class="f-part" cx="${x0.toFixed(1)}" cy="${y0.toFixed(1)}" r="${r.toFixed(1)}"
        fill="none" stroke="${PALETA.tinta}" stroke-width="1.4" opacity="0.24"/>`;
    } else if (esChispas) {
      partSvg += `<circle class="f-part" cx="${x0.toFixed(1)}" cy="${y0.toFixed(1)}" r="${r.toFixed(1)}"
        fill="${color}" stroke="${PALETA.tinta}" stroke-width="0.9" opacity="0.28"/>`;
    } else {
      partSvg += `<ellipse class="f-part" cx="${x0.toFixed(1)}" cy="${y0.toFixed(1)}" rx="${(r * 0.65).toFixed(1)}" ry="${(r * 1.25).toFixed(1)}"
        fill="${color}" stroke="${PALETA.aguaOscura}" stroke-width="0.8" opacity="0.28"/>`;
    }
  }

  const svg = `
    <svg viewBox="0 0 720 1280" width="720" height="1280">
      <defs>
        <linearGradient id="${uid}-sup" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${PALETA.pizarra}" stop-opacity="0.84"/>
          <stop offset="72%" stop-color="${PALETA.pizarra}" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="${PALETA.pizarra}" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${partSvg}
      <rect x="0" y="0" width="720" height="220" fill="url(#${uid}-sup)"/>
    </svg>`;
  const obj = objeto(capaFrente, svg, 720, 1280, { sombra: 0 });
  obj.poner({ x: 360, y: 640, op: 1 });
  const nodos = Array.from(obj.el.querySelectorAll('.f-part'));

  return {
    obj,
    actualizar(t, { intensidad = 1 } = {}) {
      for (let i = 0; i < nodos.length; i++) {
        const it = items[i];
        const dirY = it.esVapor || it.esChispas ? -1 : 1;
        const y = ((it.y0 + dirY * t * it.vel * intensidad - 250) % 590 + 590) % 590 + 250;
        const x = it.x0 + Math.sin(t * 2.1 + it.fase) * 12;
        const op = (0.14 + 0.14 * Math.sin(t * 2.7 + it.fase)) * lim(intensidad, 0.4, 1.4);
        nodos[i].setAttribute('cx', x.toFixed(1));
        nodos[i].setAttribute('cy', y.toFixed(1));
        nodos[i].setAttribute('opacity', lim(op, 0.06, 0.36).toFixed(2));
      }
    },
  };
}

export function montarMundoHidraulico(padre, { semilla = 1 } = {}) {
  const s = String(semilla);
  const pSuelo = `ht-suelo-${s}`;
  const pHorm = `ht-hormigon-${s}`;
  const pPorc = `ht-porcelana-${s}`;
  const pAgua = `ht-agua-${s}`;
  const pCal = `ht-caliente-${s}`;
  const pVent = `ht-ventana-${s}`;
  const pAcero = `ht-acero-${s}`;
  const gCielo = `grad-cielo-${s}`;
  const gAguaCis = `grad-agua-cis-${s}`;
  const gAguaTin = `grad-agua-tin-${s}`;
  const gCalor = `glow-bomba-${s}`;
  const clipCis = `clip-cis-${s}`;
  const clipTin = `clip-tin-${s}`;

  // Burbujas y líneas de corriente dentro de la cisterna
  let texCisSvg = '';
  const listaTexCis = [];
  for (let i = 0; i < 12; i++) {
    const cx = 324 + hash01(semilla * 13 + i * 17) * 250;
    const cy = 945 + hash01(semilla * 29 + i * 11) * 290;
    const r = 2.2 + hash01(semilla * 41 + i * 7) * 3.4;
    const fase = hash01(semilla * 53 + i * 5) * 6.28;
    listaTexCis.push({ cx, cy, r, fase });
    texCisSvg += `<circle class="burb-cis" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${PALETA.aguaEspuma}" opacity="0.55"/>`;
  }
  for (let i = 0; i < 6; i++) {
    const ry = 975 + i * 44;
    const rx = 340 + (i % 2) * 55;
    texCisSvg += `<path class="corriente-cis" d="M ${rx} ${ry} Q ${rx + 45} ${ry - 7} ${rx + 95} ${ry}" fill="none" stroke="${PALETA.aguaBrillo}" stroke-width="2.6" stroke-linecap="round" opacity="0.45"/>`;
  }

  // Burbujas y corrientes dentro del tinaco
  let texTinSvg = '';
  const listaTexTin = [];
  for (let i = 0; i < 8; i++) {
    const cx = 804 + hash01(semilla * 61 + i * 13) * 112;
    const cy = 165 + hash01(semilla * 73 + i * 9) * 85;
    const r = 1.8 + hash01(semilla * 89 + i * 3) * 2.6;
    const fase = hash01(semilla * 97 + i * 7) * 6.28;
    listaTexTin.push({ cx, cy, r, fase });
    texTinSvg += `<circle class="burb-tin" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${PALETA.aguaEspuma}" opacity="0.55"/>`;
  }
  for (let i = 0; i < 3; i++) {
    const ry = 185 + i * 26;
    texTinSvg += `<path class="corriente-tin" d="M 806 ${ry} Q 845 ${ry - 5} 888 ${ry}" fill="none" stroke="${PALETA.aguaBrillo}" stroke-width="2.4" stroke-linecap="round" opacity="0.45"/>`;
  }

  // Burbujas dentro del boiler
  let burbujasBoilerSvg = '';
  const listaBurbujasBoiler = [];
  for (let i = 0; i < 14; i++) {
    const bx = 1286 + hash01(semilla * 19 + i * 7) * 58;
    const r = 2.2 + hash01(semilla * 31 + i * 5) * 3.4;
    const vel = 36 + hash01(semilla * 43 + i * 11) * 44;
    const fase = hash01(semilla * 59 + i * 3);
    listaBurbujasBoiler.push({ bx, r, vel, fase });
    burbujasBoilerSvg += `<circle class="b-boiler" cx="${bx.toFixed(1)}" cy="825" r="${r.toFixed(1)}" fill="${PALETA.marfil}" opacity="0.78"/>`;
  }

  // Burbujas de aire subiendo por succión (beat 14-15)
  let burbujasSuccionSvg = '';
  const listaBurbujasSuccion = [];
  for (let i = 0; i < 9; i++) {
    const bx = 440 + (hash01(semilla * 71 + i * 7) - 0.5) * 8;
    const r = 2.2 + hash01(semilla * 83 + i * 5) * 2.4;
    const fase = hash01(semilla * 97 + i * 13);
    listaBurbujasSuccion.push({ bx, r, fase });
    burbujasSuccionSvg += `<circle class="b-aire-suc" cx="${bx.toFixed(1)}" cy="950" r="${r.toFixed(1)}" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="0.9" opacity="0"/>`;
  }

  // Burbujas de vapor viajando desde el boiler por el tubo caliente hacia la regadera 2º piso (beat 17)
  let burbujasCalienteSvg = '';
  const listaBurbujasCaliente = [];
  for (let i = 0; i < 8; i++) {
    const fase = i / 8;
    const r = 3.0 + hash01(semilla * 37 + i * 13) * 2.0;
    listaBurbujasCaliente.push({ fase, r });
    burbujasCalienteSvg += `<circle class="b-aire-cal" cx="1244" cy="600" r="${r.toFixed(1)}" fill="${PALETA.vapor}" stroke="${PALETA.tinta}" stroke-width="1.0" opacity="0"/>`;
  }

  // Penachos de vapor en el jarro de aire
  let vaporJarroSvg = '';
  const listaVaporJarro = [];
  for (let i = 0; i < 8; i++) {
    const fase = i / 8;
    const r = 5 + hash01(semilla * 67 + i * 11) * 6;
    listaVaporJarro.push({ fase, r, dx: (hash01(semilla * 29 + i * 5) - 0.5) * 18 });
    vaporJarroSvg += `<circle class="v-jarro" cx="1426" cy="95" r="${r.toFixed(1)}" fill="${PALETA.vapor}" stroke="${PALETA.tinta}" stroke-width="1.0" opacity="0"/>`;
  }

  // Chorros de regaderas
  let spray2Svg = '';
  let spray1Svg = '';
  for (let i = 0; i < 6; i++) {
    const ang = -0.35 + i * 0.14;
    const x2 = 1106 - Math.sin(ang) * 42;
    const y2 = 436 + Math.cos(ang) * 62;
    spray2Svg += `<line class="chorro-r2" x1="1108" y1="432" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${PALETA.agua}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="10 8"/>`;
    const y1 = 676 + Math.cos(ang) * 68;
    spray1Svg += `<line class="chorro-r1" x1="1108" y1="672" x2="${x2.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${PALETA.agua}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="10 8"/>`;
  }

  const svg = `
  <svg viewBox="0 0 1800 1400" width="1800" height="1400" style="overflow:visible">
    <defs>
      <pattern id="${pSuelo}" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="${PALETA.subsuelo}"/>
        <circle cx="4" cy="4" r="1.5" fill="${PALETA.subsueloSombra}" opacity="0.65"/>
        <circle cx="9.5" cy="9.5" r="1.1" fill="${PALETA.tinta}" opacity="0.14"/>
      </pattern>
      <pattern id="${pHorm}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="5" height="5" fill="${PALETA.hormigonSombra}"/>
        <circle cx="2.5" cy="2.5" r="1.1" fill="${PALETA.tinta}" opacity="0.22"/>
      </pattern>
      <pattern id="${pPorc}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="5" height="5" fill="${PALETA.marfilSombra}"/>
        <circle cx="2.5" cy="2.5" r="1.05" fill="${PALETA.tinta}" opacity="0.18"/>
      </pattern>
      <pattern id="${pAgua}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="6" fill="${PALETA.aguaOscura}" fill-opacity="0.34"/>
        <circle cx="3" cy="3" r="1.2" fill="${PALETA.aguaEspuma}" opacity="0.22"/>
      </pattern>
      <pattern id="${pCal}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="5" height="5" fill="#B83216"/>
        <circle cx="2.5" cy="2.5" r="1.15" fill="${PALETA.tinta}" opacity="0.20"/>
      </pattern>
      <pattern id="${pVent}" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="${PALETA.ventana}"/>
        <circle cx="3" cy="3" r="1.0" fill="${PALETA.blanco}" opacity="0.25"/>
      </pattern>
      <pattern id="${pAcero}" width="5" height="5" patternUnits="userSpaceOnUse">
        <rect width="5" height="5" fill="${PALETA.marfilSombra}"/>
        <circle cx="2.5" cy="2.5" r="1.0" fill="${PALETA.tinta}" opacity="0.18"/>
      </pattern>
      <linearGradient id="${gCielo}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#A8CDE0"/>
        <stop offset="55%" stop-color="${PALETA.pizarra}"/>
        <stop offset="100%" stop-color="#E1F0F6"/>
      </linearGradient>
      <linearGradient id="${gAguaCis}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4A8BFF"/>
        <stop offset="55%" stop-color="${PALETA.agua}"/>
        <stop offset="100%" stop-color="${PALETA.aguaOscura}"/>
      </linearGradient>
      <linearGradient id="${gAguaTin}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4E91FF"/>
        <stop offset="60%" stop-color="${PALETA.agua}"/>
        <stop offset="100%" stop-color="${PALETA.aguaOscura}"/>
      </linearGradient>
      <radialGradient id="${gCalor}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${PALETA.calienteSobre}" stop-opacity="0.68"/>
        <stop offset="100%" stop-color="${PALETA.calienteSobre}" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="${clipCis}">
        <rect x="306" y="926" width="288" height="328"/>
      </clipPath>
      <clipPath id="${clipTin}">
        <rect x="793" y="150" width="134" height="109"/>
      </clipPath>
    </defs>

    <!-- 1. ENTORNO: CIELO DEGRADADO, HORIZONTE Y SUBSUELO ARCILLOSO -->
    <g id="capa-entorno">
      <rect x="-500" y="-500" width="2800" height="1340" fill="url(#${gCielo})"/>
      <path d="M -200 840 L -200 745 L -90 745 L -90 770 L 30 770 L 30 720 L 145 720 L 145 785 L 250 785 L 250 755 L 365 755 L 365 840 Z" fill="#AECBDD" opacity="0.45"/>
      <path d="M 1340 840 L 1340 735 L 1470 735 L 1470 775 L 1580 775 L 1580 720 L 1710 720 L 1710 780 L 1950 780 L 1950 840 Z" fill="#AECBDD" opacity="0.45"/>
      <rect x="-500" y="852" width="2800" height="1600" fill="url(#${pSuelo})"/>
      <rect x="-500" y="840" width="2800" height="10" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
      <rect x="-500" y="850" width="2800" height="12" fill="url(#${pHorm})" stroke="${PALETA.tinta}" stroke-width="1.5"/>
    </g>

    <!-- 2. ESTRUCTURA CASA DE DOS PISOS -->
    <g id="casa-estructura">
      <rect x="740" y="360" width="480" height="480" fill="${PALETA.cuartoOscuro}"/>
      <!-- Franjas de azulejo en zona de regaderas (2º y 1º piso) -->
      <rect x="1045" y="372" width="175" height="220" fill="${PALETA.azulejoBano}"/>
      <rect x="1045" y="612" width="175" height="228" fill="${PALETA.azulejoBano}"/>
      <line x1="1045" y1="372" x2="1045" y2="840" stroke="${PALETA.hormigonSombra}" stroke-width="1.8"/>
      <line x1="1045" y1="450" x2="1220" y2="450" stroke="${PALETA.blanco}" stroke-width="1.0" opacity="0.38"/>
      <line x1="1045" y1="520" x2="1220" y2="520" stroke="${PALETA.blanco}" stroke-width="1.0" opacity="0.38"/>
      <line x1="1045" y1="690" x2="1220" y2="690" stroke="${PALETA.blanco}" stroke-width="1.0" opacity="0.38"/>
      <line x1="1045" y1="765" x2="1220" y2="765" stroke="${PALETA.blanco}" stroke-width="1.0" opacity="0.38"/>
      <!-- Espejo sobre el lavabo -->
      <rect x="794" y="644" width="56" height="46" rx="4" fill="#CBE1EC" stroke="${PALETA.hormigonSombra}" stroke-width="2"/>
      <line x1="802" y1="654" x2="824" y2="676" stroke="${PALETA.blanco}" stroke-width="2.2" opacity="0.65" stroke-linecap="round"/>
      <!-- Techo inclinado de remate / pretil -->
      <rect x="720" y="330" width="12" height="30" fill="${PALETA.hormigon}" stroke="${PALETA.tinta}" stroke-width="1.5"/>
      <!-- Ventana planta alta -->
      <rect x="870" y="415" width="140" height="110" fill="url(#${pVent})" stroke="${PALETA.hormigonSombra}" stroke-width="2.2" rx="3"/>
      <line x1="940" y1="415" x2="940" y2="525" stroke="${PALETA.hormigonSombra}" stroke-width="2.0"/>
      <line x1="870" y1="470" x2="1010" y2="470" stroke="${PALETA.hormigonSombra}" stroke-width="1.6"/>
      <!-- Ventana planta baja -->
      <rect x="870" y="655" width="140" height="110" fill="url(#${pVent})" stroke="${PALETA.hormigonSombra}" stroke-width="2.2" rx="3"/>
      <line x1="940" y1="655" x2="940" y2="765" stroke="${PALETA.hormigonSombra}" stroke-width="2.0"/>
      <line x1="870" y1="710" x2="1010" y2="710" stroke="${PALETA.hormigonSombra}" stroke-width="1.6"/>
      <!-- Muros y losas de hormigón -->
      <rect x="720" y="360" width="10" height="480" fill="${PALETA.hormigon}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
      <rect x="730" y="360" width="10" height="480" fill="url(#${pHorm})" stroke="${PALETA.tinta}" stroke-width="1.4"/>
      <rect x="1220" y="328" width="10" height="512" fill="${PALETA.hormigon}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
      <rect x="1230" y="328" width="10" height="512" fill="url(#${pHorm})" stroke="${PALETA.tinta}" stroke-width="1.4"/>
      <rect x="720" y="592" width="520" height="20" fill="${PALETA.hormigon}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
      <rect x="720" y="602" width="520" height="10" fill="url(#${pHorm})"/>
      <rect x="720" y="352" width="520" height="20" fill="${PALETA.hormigon}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
      <rect x="720" y="362" width="520" height="10" fill="url(#${pHorm})"/>
    </g>

    <!-- 4. TUBO DE CALLE Y MANÓMETRO -->
    <g id="tubo-calle">
      <!-- Tramo principal de la calle (0..280) -->
      <path d="M 0 875 L 280 875" fill="none" stroke="${PALETA.tinta}" stroke-width="18" stroke-linejoin="round"/>
      <path d="M 0 875 L 280 875" fill="none" stroke="${PALETA.marfil}" stroke-width="13" stroke-linejoin="round"/>
      <path d="M 0 875 L 280 875" fill="none" stroke="${PALETA.tuboVacio}" stroke-width="7.5" stroke-linejoin="round"/>
      <path class="flujo-calle-base" d="M 0 875 L 280 875" fill="none" stroke="${PALETA.agua}" stroke-width="7.5" stroke-linejoin="round"/>
      <path class="flujo-calle-guion-base" d="M 0 875 L 280 875" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="3.8" stroke-dasharray="12 16" stroke-linecap="round"/>

      <!-- Tramo directo a la casa (280..749): activo solo en beats 1-2 y cierre; vacío después -->
      <path d="M 280 875 L 749 875 L 749 840" fill="none" stroke="${PALETA.tinta}" stroke-width="18" stroke-linejoin="round"/>
      <path d="M 280 875 L 749 875 L 749 840" fill="none" stroke="${PALETA.marfil}" stroke-width="13" stroke-linejoin="round"/>
      <path d="M 280 875 L 749 875 L 749 840" fill="none" stroke="${PALETA.tuboVacio}" stroke-width="7.0" stroke-linejoin="round"/>
      <path class="flujo-calle" d="M 280 875 L 749 875 L 749 840" fill="none" stroke="${PALETA.agua}" stroke-width="7.5" stroke-linejoin="round"/>
      <path class="flujo-calle-guion" d="M 280 875 L 749 875 L 749 840" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="3.8" stroke-dasharray="12 16" stroke-linecap="round"/>

      <!-- Derivación hacia la cisterna (272,875 -> 300,938 -> 314,938) -->
      <g class="deriv-cisterna" opacity="0">
        <path d="M 272 875 L 300 875 L 300 938 L 314 938" fill="none" stroke="${PALETA.tinta}" stroke-width="16" stroke-linejoin="round"/>
        <path d="M 272 875 L 300 875 L 300 938 L 314 938" fill="none" stroke="${PALETA.marfil}" stroke-width="11" stroke-linejoin="round"/>
        <path d="M 272 875 L 300 875 L 300 938 L 314 938" fill="none" stroke="${PALETA.tuboVacio}" stroke-width="6.5" stroke-linejoin="round"/>
        <path class="flujo-deriv" d="M 272 875 L 300 875 L 300 938 L 314 938" fill="none" stroke="${PALETA.agua}" stroke-width="6.5" stroke-linejoin="round"/>
        <path class="flujo-deriv-guion" d="M 272 875 L 300 875 L 300 938 L 314 938" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="3.2" stroke-dasharray="8 12" stroke-linecap="round"/>
        <!-- Llave de corte en el bypass directo -->
        <rect x="292" y="867" width="8" height="16" rx="2" fill="${PALETA.caliente}" stroke="${PALETA.tinta}" stroke-width="1.4"/>
      </g>

      <!-- Manómetro en (150, 875) -->
      <g transform="translate(150 875)">
        <rect x="-18" y="-13" width="36" height="26" rx="4" fill="${PALETA.laton}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
        <line x1="0" y1="-13" x2="0" y2="-28" stroke="${PALETA.tinta}" stroke-width="6"/>
        <line x1="0" y1="-13" x2="0" y2="-28" stroke="${PALETA.laton}" stroke-width="3.5"/>
        <circle cx="0" cy="-46" r="20" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="2.0"/>
        <path d="M -13 -46 A 13 13 0 0 1 0 -59" fill="none" stroke="${PALETA.caliente}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M 0 -59 A 13 13 0 0 1 13 -46" fill="none" stroke="${PALETA.agua}" stroke-width="3.5" stroke-linecap="round"/>
        <g class="aguja-calle" transform="translate(0 -46) rotate(-45)">
          <line x1="0" y1="2" x2="0" y2="-13" stroke="${PALETA.tinta}" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="3" fill="${PALETA.tinta}"/>
        </g>
      </g>
    </g>

    <!-- 5. CISTERNA SUBTERRÁNEA (lx: 280..620, ly: 840..1280) -->
    <g id="cisterna" opacity="0">
      <rect x="306" y="926" width="288" height="328" fill="#212838"/>
      <rect x="506" y="840" width="58" height="86" fill="#212838"/>
      <!-- Masa de agua texturizada recortada a la cavidad -->
      <g clip-path="url(#${clipCis})">
        <path class="agua-cisterna" d="M 306 1120 L 594 1120 L 594 1254 L 306 1254 Z" fill="url(#${gAguaCis})"/>
        <path class="agua-cisterna-ola-tras" d="M 306 1120 Q 450 1110 594 1120 L 594 1140 L 306 1140 Z" fill="${PALETA.aguaBrillo}" opacity="0.45"/>
        <g class="tex-cis-grupo">${texCisSvg}</g>
        <path class="agua-cisterna-sombra" d="M 515 1120 L 594 1120 L 594 1254 L 515 1254 Z" fill="url(#${pAgua})"/>
        <path class="agua-cisterna-ola" d="M 306 1120 Q 450 1114 594 1120" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Chorro visible de entrada desde el tubo de calle (314, 938) hacia la cisterna -->
        <path class="chorro-entrada-cis" d="M 314 938 Q 317 1010 315 1120" fill="none" stroke="${PALETA.agua}" stroke-width="7.5" stroke-linecap="round"/>
        <path class="chorro-entrada-cis-brillo" d="M 314 938 Q 317 1010 315 1120" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="3.2" stroke-dasharray="10 10" stroke-linecap="round"/>
      </g>
      <!-- Chorros de desborde -->
      <g class="desborde-cisterna" opacity="0">
        <rect x="506" y="836" width="58" height="90" fill="${PALETA.agua}"/>
        <path class="derrame-izq" d="M 506 838 Q 470 822 444 844 L 408 846" fill="none" stroke="${PALETA.agua}" stroke-width="12" stroke-linecap="round"/>
        <path class="derrame-izq-esp" d="M 506 838 Q 470 822 444 844 L 408 846" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="4" stroke-dasharray="10 10" stroke-linecap="round"/>
        <path class="derrame-der" d="M 564 838 Q 600 822 628 844 L 664 846" fill="none" stroke="${PALETA.agua}" stroke-width="12" stroke-linecap="round"/>
        <path class="derrame-der-esp" d="M 564 838 Q 600 822 628 844 L 664 846" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="4" stroke-dasharray="10 10" stroke-linecap="round"/>
        <circle class="gota-desborde-1" cx="458" cy="832" r="5.5" fill="${PALETA.aguaEspuma}" stroke="${PALETA.agua}" stroke-width="1.5"/>
        <circle class="gota-desborde-2" cx="614" cy="832" r="5.5" fill="${PALETA.aguaEspuma}" stroke="${PALETA.agua}" stroke-width="1.5"/>
      </g>
      <!-- Muros de hormigón -->
      <path d="M 280 900 L 506 900 L 506 840 L 480 840 L 480 874 L 280 874 Z" fill="${PALETA.hormigon}" stroke="${PALETA.tinta}" stroke-width="1.8"/>
      <rect x="280" y="900" width="26" height="380" fill="${PALETA.hormigon}" stroke="${PALETA.tinta}" stroke-width="1.8"/>
      <rect x="294" y="900" width="12" height="380" fill="url(#${pHorm})"/>
      <rect x="594" y="900" width="26" height="380" fill="url(#${pHorm})" stroke="${PALETA.tinta}" stroke-width="1.8"/>
      <rect x="280" y="1254" width="340" height="26" fill="${PALETA.hormigon}" stroke="${PALETA.tinta}" stroke-width="1.8"/>
      <rect x="280" y="1266" width="340" height="14" fill="url(#${pHorm})"/>
      <rect x="564" y="840" width="26" height="60" fill="url(#${pHorm})" stroke="${PALETA.tinta}" stroke-width="1.8"/>
      <rect x="280" y="900" width="226" height="26" fill="${PALETA.hormigon}" stroke="${PALETA.tinta}" stroke-width="1.8"/>
      <rect x="564" y="900" width="56" height="26" fill="url(#${pHorm})" stroke="${PALETA.tinta}" stroke-width="1.8"/>
      <!-- Tapa de registro -->
      <rect class="tapa-cisterna" x="494" y="832" width="82" height="10" rx="2" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.8"/>
      <!-- Resalte de construcción -->
      <rect class="resalte-cisterna" x="278" y="898" width="344" height="384" fill="none" stroke="${PALETA.tecnico}" stroke-width="4.5" stroke-dasharray="14 8" opacity="0"/>
    </g>

    <!-- 6. FLOTADOR MECÁNICO (pivote en 314, 938) -->
    <g id="flotador-mecanico" opacity="0">
      <rect x="304" y="930" width="18" height="16" rx="2" fill="${PALETA.laton}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
      <g class="brazo-flotador" transform="translate(314 938) rotate(24)">
        <line x1="0" y1="0" x2="108" y2="0" stroke="${PALETA.tinta}" stroke-width="6.5" stroke-linecap="round"/>
        <line x1="0" y1="0" x2="108" y2="0" stroke="${PALETA.laton}" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="112" cy="0" r="21" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="2.0"/>
        <path d="M 112 -21 A 21 21 0 0 1 112 21 Z" fill="url(#${pPorc})"/>
        <circle cx="104" cy="-7" r="4" fill="${PALETA.blanco}" opacity="0.75"/>
      </g>
    </g>

    <!-- 8. TUBO DE SUCCIÓN Y PICHANCHA (lx = 440, ly = 824..1234) -->
    <g id="tubo-succion-y-pichancha" opacity="0">
      <rect x="431" y="824" width="18" height="408" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.8"/>
      <rect x="434" y="824" width="12" height="408" fill="${PALETA.tuboVacio}"/>
      <rect class="agua-succion" x="434" y="824" width="12" height="408" fill="${PALETA.agua}"/>
      <line class="guion-succion" x1="440" y1="826" x2="440" y2="1226" stroke="${PALETA.aguaEspuma}" stroke-width="4" stroke-dasharray="12 16" stroke-linecap="round"/>
      ${burbujasSuccionSvg}
      <g id="pichancha" transform="translate(440 1234)" opacity="0">
        <rect x="-14" y="-12" width="28" height="18" rx="3" fill="${PALETA.laton}" stroke="${PALETA.tinta}" stroke-width="1.8"/>
        <line class="compuerta-pichancha" x1="-10" y1="-2" x2="10" y2="-2" stroke="${PALETA.tinta}" stroke-width="4.0" stroke-linecap="round"/>
        <line class="compuerta-pichancha-in" x1="-10" y1="-2" x2="10" y2="-2" stroke="${PALETA.tecnicoBrillo}" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="-16" y="6" width="32" height="24" rx="4" fill="${PALETA.laton}" stroke="${PALETA.tinta}" stroke-width="1.8"/>
        <line x1="-8" y1="6" x2="-8" y2="30" stroke="${PALETA.tinta}" stroke-width="1.6"/>
        <line x1="0" y1="6" x2="0" y2="30" stroke="${PALETA.tinta}" stroke-width="1.6"/>
        <line x1="8" y1="6" x2="8" y2="30" stroke="${PALETA.tinta}" stroke-width="1.6"/>
        <line x1="-16" y1="14" x2="16" y2="14" stroke="${PALETA.tinta}" stroke-width="1.4"/>
        <line x1="-16" y1="22" x2="16" y2="22" stroke="${PALETA.tinta}" stroke-width="1.4"/>
      </g>
    </g>

    <!-- 9. FLOTADOR ELÉCTRICO INFERIOR (lx = 536) -->
    <g id="flotador-electrico-cisterna" opacity="0">
      <path d="M 536 840 L 536 1045" fill="none" stroke="${PALETA.cable}" stroke-width="3.8" stroke-linecap="round"/>
      <rect x="530" y="1028" width="12" height="16" rx="2" fill="${PALETA.hormigonSombra}" stroke="${PALETA.tinta}" stroke-width="1.4"/>
      <g class="pera-cisterna" transform="translate(536 1045) rotate(0)">
        <path class="cable-pera-cis" d="M 0 0 L 0 42" stroke="${PALETA.cable}" stroke-width="3.6" stroke-linecap="round"/>
        <rect x="-11" y="42" width="22" height="32" rx="9" fill="${PALETA.tecnicoBrillo}" stroke="${PALETA.tinta}" stroke-width="1.8"/>
        <rect x="0" y="42" width="11" height="32" rx="5" fill="${PALETA.laton}" opacity="0.6"/>
      </g>
      <g class="corte-cisterna" transform="translate(536 968)" opacity="0">
        <circle cx="0" cy="0" r="13" fill="${PALETA.caliente}" stroke="${PALETA.tinta}" stroke-width="1.8"/>
        <line x1="-5" y1="-5" x2="5" y2="5" stroke="${PALETA.marfil}" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="5" y1="-5" x2="-5" y2="5" stroke="${PALETA.marfil}" stroke-width="2.6" stroke-linecap="round"/>
      </g>
    </g>

    <!-- 11. RED DE TUBERÍA DE LA CASA -->
    <g id="red-tuberia-casa">
      <g class="tubo-casa-principal">
        <!-- Conexión vertical al lavabo (749,846 -> 749,720) -->
        <path d="M 749 846 L 749 720" fill="none" stroke="${PALETA.tinta}" stroke-width="16"/>
        <path d="M 749 846 L 749 720" fill="none" stroke="${PALETA.marfil}" stroke-width="11"/>
        <path d="M 749 846 L 749 720" fill="none" stroke="${PALETA.tuboVacio}" stroke-width="6.5"/>
        <path class="flujo-lavabo" d="M 749 846 L 749 720" fill="none" stroke="${PALETA.agua}" stroke-width="6.5"/>
        <path class="flujo-lavabo-guion" d="M 749 846 L 749 720" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="3.0" stroke-dasharray="10 12" stroke-linecap="round"/>

        <!-- Tramo directo BOMBA -> CASA (solo beats 7-8 antes del tinaco: 440,776 -> 708,776 -> 708,846 -> 1142,846 -> 1142,425) -->
        <g class="tubo-bomba-directo" opacity="0">
          <path d="M 440 776 L 708 776 L 708 846 L 1142 846 L 1142 425" fill="none" stroke="${PALETA.tinta}" stroke-width="16" stroke-linejoin="round"/>
          <path d="M 440 776 L 708 776 L 708 846 L 1142 846 L 1142 425" fill="none" stroke="${PALETA.marfil}" stroke-width="11" stroke-linejoin="round"/>
          <path d="M 440 776 L 708 776 L 708 846 L 1142 846 L 1142 425" fill="none" stroke="${PALETA.tuboVacio}" stroke-width="6.5" stroke-linejoin="round"/>
          <path class="ruta-directa-agua" d="M 440 776 L 708 776 L 708 846 L 1142 846 L 1142 425" fill="none" stroke="${PALETA.agua}" stroke-width="6.5" stroke-linejoin="round"/>
          <path class="ruta-directa-guion" d="M 440 776 L 708 776 L 708 846 L 1142 846 L 1142 425" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="3.4" stroke-dasharray="14 16" stroke-linecap="round"/>
        </g>

        <!-- Red bajante desde tinaco (beats 9-22) -->
        <g class="bajante-tinaco" opacity="0">
          <path class="ruta-bajante-trazo" d="M 790 248 L 708 248 L 708 846 L 1142 846 L 1142 425" fill="none" stroke="${PALETA.tinta}" stroke-width="17" stroke-linejoin="round"/>
          <path class="ruta-bajante-marfil" d="M 790 248 L 708 248 L 708 846 L 1142 846 L 1142 425" fill="none" stroke="${PALETA.marfil}" stroke-width="12" stroke-linejoin="round"/>
          <path class="ruta-bajante-agua" d="M 790 248 L 708 248 L 708 846 L 1142 846 L 1142 425" fill="none" stroke="${PALETA.agua}" stroke-width="6.8" stroke-linejoin="round"/>
          <path class="ruta-bajante-guion" d="M 790 248 L 708 248 L 708 846 L 1142 846 L 1142 425" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="3.4" stroke-dasharray="14 16" stroke-linecap="round"/>
        </g>

        <!-- Subida bomba -> tinaco (beats 9-22) -->
        <g class="subida-tinaco" opacity="0">
          <path class="ruta-subida-trazo" d="M 440 776 L 692 776 L 692 168 L 790 168" fill="none" stroke="${PALETA.tinta}" stroke-width="16" stroke-linejoin="round"/>
          <path class="ruta-subida-marfil" d="M 440 776 L 692 776 L 692 168 L 790 168" fill="none" stroke="${PALETA.marfil}" stroke-width="11" stroke-linejoin="round"/>
          <path d="M 440 776 L 692 776 L 692 168 L 790 168" fill="none" stroke="${PALETA.tuboVacio}" stroke-width="6.0" stroke-linejoin="round"/>
          <path class="ruta-subida-agua" d="M 440 776 L 692 776 L 692 168 L 790 168" fill="none" stroke="${PALETA.agua}" stroke-width="6.5" stroke-linejoin="round"/>
          <path class="ruta-subida-guion" d="M 440 776 L 692 776 L 692 168 L 790 168" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="3.4" stroke-dasharray="14 16" stroke-linecap="round"/>
        </g>

        <!-- Alimentación fría al boiler + salida caliente a regaderas -->
        <g class="tubo-boiler-red" opacity="0">
          <path d="M 1142 812 L 1275 812" fill="none" stroke="${PALETA.tinta}" stroke-width="16"/>
          <path d="M 1142 812 L 1275 812" fill="none" stroke="${PALETA.marfil}" stroke-width="11"/>
          <path d="M 1142 812 L 1275 812" fill="none" stroke="${PALETA.agua}" stroke-width="6.5"/>
          <path class="flujo-frio-boiler-guion" d="M 1142 812 L 1275 812" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="3.0" stroke-dasharray="8 10" stroke-linecap="round"/>
          <!-- Agua caliente del boiler (1285, 710) -> lx 1244 -> regaderas -->
          <path d="M 1285 710 L 1285 685 L 1244 685 L 1244 432 L 1134 432 M 1244 672 L 1134 672" fill="none" stroke="${PALETA.tinta}" stroke-width="15" stroke-linejoin="round"/>
          <path d="M 1285 710 L 1285 685 L 1244 685 L 1244 432 L 1134 432 M 1244 672 L 1134 672" fill="none" stroke="${PALETA.marfil}" stroke-width="10" stroke-linejoin="round"/>
          <path d="M 1285 710 L 1285 685 L 1244 685 L 1244 432 L 1134 432 M 1244 672 L 1134 672" fill="none" stroke="${PALETA.caliente}" stroke-width="5.8" stroke-linejoin="round"/>
          <path class="flujo-caliente-guion" d="M 1285 710 L 1285 685 L 1244 685 L 1244 432 L 1134 432 M 1244 672 L 1134 672" fill="none" stroke="${PALETA.calienteBrillo}" stroke-width="3.2" stroke-dasharray="10 14" stroke-linecap="round"/>
          ${burbujasCalienteSvg}
        </g>
      </g>
    </g>

    <!-- 3. LLAVE CROMADA Y LAVABO DE PEDESTAL -->
    <g id="llave-lavabo">
      <rect x="810" y="795" width="24" height="45" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.7"/>
      <rect x="822" y="795" width="12" height="45" fill="url(#${pPorc})"/>
      <path d="M 796 840 L 848 840 L 844 832 L 800 832 Z" fill="${PALETA.marfilSombra}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
      <!-- Chorro dinámico de la llave -->
      <path class="chorro-llave" d="M 822 742 Q 824 756 822 772" fill="none" stroke="${PALETA.agua}" stroke-width="7.8" stroke-linecap="round"/>
      <path class="chorro-llave-brillo" d="M 821 744 Q 823 756 821 770" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="3.0" stroke-dasharray="7 7" stroke-linecap="round"/>
      <circle class="gota-llave-1" cx="822" cy="752" r="2.8" fill="${PALETA.aguaBrillo}" opacity="0"/>
      <circle class="gota-llave-2" cx="822" cy="762" r="2.4" fill="${PALETA.agua}" opacity="0"/>
      <!-- Tazón del lavabo -->
      <path d="M 778 772 A 44 40 0 0 0 866 772 Z" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.9"/>
      <path d="M 822 772 L 866 772 A 44 40 0 0 1 822 812 Z" fill="url(#${pPorc})" opacity="0.95"/>
      <ellipse cx="822" cy="772" rx="44" ry="8" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.8"/>
      <ellipse cx="822" cy="772" rx="34" ry="5" fill="#2A3E69"/>
      <ellipse class="agua-tazon" cx="822" cy="772" rx="28" ry="3.8" fill="${PALETA.agua}"/>
      <circle class="espuma-1" cx="815" cy="771" r="2.6" fill="${PALETA.blanco}" opacity="0.88"/>
      <circle class="espuma-2" cx="828" cy="772" r="2.1" fill="${PALETA.aguaEspuma}" opacity="0.88"/>
      <!-- Llave cromada -->
      <rect x="740" y="710" width="9" height="22" rx="2" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
      <rect x="749" y="715" width="22" height="10" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
      <rect x="765" y="704" width="12" height="22" rx="2" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
      <rect x="771" y="704" width="6" height="22" fill="url(#${pAcero})"/>
      <rect x="769" y="698" width="4" height="6" fill="${PALETA.tinta}"/>
      <rect x="756" y="693" width="30" height="6" rx="3" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.5"/>
      <path d="M 774 714 C 788 708 822 710 822 742" fill="none" stroke="${PALETA.tinta}" stroke-width="10.5" stroke-linecap="round"/>
      <path d="M 774 714 C 788 708 822 710 822 742" fill="none" stroke="${PALETA.marfil}" stroke-width="7.0" stroke-linecap="round"/>
      <path d="M 776 712 C 790 707 819 709 820 738" fill="none" stroke="${PALETA.blanco}" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/>
      <rect x="816" y="738" width="12" height="5" rx="1.5" fill="${PALETA.marfilSombra}" stroke="${PALETA.tinta}" stroke-width="1.3"/>
    </g>

    <!-- 7. BOMBA CENTRÍFUGA (Centro de voluta 440, 800) -->
    <g id="bomba-centrifuga" opacity="0">
      <circle class="halo-sobrecalentada" cx="420" cy="800" r="68" fill="url(#${gCalor})" opacity="0"/>
      <g class="bomba-cuerpo">
        <rect x="342" y="830" width="136" height="10" rx="2" fill="${PALETA.hormigon}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
        <rect x="354" y="776" width="56" height="54" rx="5" fill="${PALETA.hormigon}" stroke="${PALETA.tinta}" stroke-width="1.8"/>
        <rect x="354" y="804" width="56" height="26" fill="url(#${pHorm})" opacity="0.75"/>
        <line x1="364" y1="784" x2="400" y2="784" stroke="${PALETA.tinta}" stroke-width="1.5"/>
        <line x1="364" y1="792" x2="400" y2="792" stroke="${PALETA.tinta}" stroke-width="1.5"/>
        <line x1="364" y1="800" x2="400" y2="800" stroke="${PALETA.tinta}" stroke-width="1.5"/>
        <line x1="364" y1="808" x2="400" y2="808" stroke="${PALETA.tinta}" stroke-width="1.5"/>
        <line x1="364" y1="816" x2="400" y2="816" stroke="${PALETA.tinta}" stroke-width="1.5"/>
        <rect x="372" y="764" width="22" height="12" rx="2" fill="${PALETA.tecnicoBrillo}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
        <rect x="410" y="795" width="12" height="10" fill="${PALETA.marfilSombra}" stroke="${PALETA.tinta}" stroke-width="1.4"/>
        <rect x="432" y="770" width="16" height="14" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
        <circle class="voluta-bomba" cx="440" cy="800" r="24" fill="${PALETA.agua}" stroke="${PALETA.tinta}" stroke-width="2.0"/>
        <circle cx="440" cy="800" r="19" fill="none" stroke="${PALETA.marfil}" stroke-width="1.2" opacity="0.45"/>
        <g class="impulsor" transform="translate(440 800) rotate(0)">
          <path d="M 0 0 Q 7 -6 14 -2 M 0 0 Q 8 4 9 12 M 0 0 Q -2 9 -10 10 M 0 0 Q -8 5 -14 -2 M 0 0 Q -7 -7 -6 -14 M 0 0 Q 3 -9 10 -10"
            fill="none" stroke="${PALETA.marfil}" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="4.5" fill="${PALETA.laton}" stroke="${PALETA.tinta}" stroke-width="1.4"/>
        </g>
        <g class="aire-voluta" opacity="0">
          <circle cx="432" cy="792" r="4.2" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.1"/>
          <circle cx="447" cy="790" r="3.4" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.1"/>
          <circle cx="442" cy="808" r="3.8" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.1"/>
        </g>
      </g>
    </g>

    <!-- 10. TINACO EN AZOTEA, TORRE METÁLICA Y FLOTADOR ELÉCTRICO SUPERIOR -->
    <g id="tinaco-y-torre" opacity="0">
      <g class="torre-tinaco">
        <line x1="802" y1="265" x2="802" y2="352" stroke="${PALETA.tinta}" stroke-width="7"/>
        <line x1="802" y1="265" x2="802" y2="352" stroke="${PALETA.marfil}" stroke-width="4"/>
        <line x1="918" y1="265" x2="918" y2="352" stroke="${PALETA.tinta}" stroke-width="7"/>
        <line x1="918" y1="265" x2="918" y2="352" stroke="${PALETA.marfil}" stroke-width="4"/>
        <line x1="802" y1="268" x2="918" y2="308" stroke="${PALETA.hormigonSombra}" stroke-width="2.8"/>
        <line x1="918" y1="268" x2="802" y2="308" stroke="${PALETA.hormigonSombra}" stroke-width="2.8"/>
        <line x1="802" y1="308" x2="918" y2="350" stroke="${PALETA.hormigonSombra}" stroke-width="2.8"/>
        <line x1="918" y1="308" x2="802" y2="350" stroke="${PALETA.hormigonSombra}" stroke-width="2.8"/>
        <rect x="790" y="262" width="140" height="8" rx="2" fill="${PALETA.hormigon}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
      </g>
      <g class="cuerpo-tinaco" transform="translate(0 0)">
        <rect x="790" y="148" width="140" height="114" rx="8" fill="#2A3447" stroke="${PALETA.tinta}" stroke-width="2.0"/>
        <g clip-path="url(#${clipTin})">
          <rect class="agua-tinaco" x="793" y="165" width="134" height="94" fill="url(#${gAguaTin})"/>
          <path class="agua-tinaco-ola-tras" d="M 793 165 Q 860 158 927 165 L 927 178 L 793 178 Z" fill="${PALETA.aguaBrillo}" opacity="0.45"/>
          <g class="tex-tin-grupo">${texTinSvg}</g>
          <rect class="agua-tinaco-sombra" x="862" y="165" width="65" height="94" fill="url(#${pAgua})"/>
          <path class="agua-tinaco-ola" d="M 793 165 Q 860 160 927 165" fill="none" stroke="${PALETA.aguaEspuma}" stroke-width="4" stroke-linecap="round"/>
          <!-- Chorro entrando al tinaco desde tubo de subida -->
          <path class="chorro-entrada-tinaco" d="M 793 168 Q 814 172 820 232" fill="none" stroke="${PALETA.aguaBrillo}" stroke-width="6.5" stroke-dasharray="10 8" stroke-linecap="round" opacity="0"/>
        </g>
        <rect x="790" y="148" width="140" height="114" rx="8" fill="none" stroke="${PALETA.marfil}" stroke-width="3.2"/>
        <rect x="790" y="148" width="140" height="114" rx="8" fill="none" stroke="${PALETA.tinta}" stroke-width="1.8"/>
        <path d="M 792 148 Q 860 124 928 148 Z" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.8"/>
        <path d="M 860 136 Q 895 138 928 148 L 860 148 Z" fill="url(#${pPorc})"/>
        <rect x="842" y="128" width="36" height="8" rx="2" fill="${PALETA.hormigon}" stroke="${PALETA.tinta}" stroke-width="1.5"/>
        <g id="flotador-electrico-tinaco" opacity="0">
          <g class="pera-tinaco" transform="translate(895 165) rotate(-18)">
            <rect x="-8" y="0" width="16" height="24" rx="7" fill="${PALETA.tecnicoBrillo}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
          </g>
        </g>
      </g>
      <!-- Cable eléctrico anclado desde el tinaco hasta la caja de bornes de la bomba (382, 764) -->
      <g id="cable-electrico-tinaco" opacity="0">
        <path class="cable-tinaco-borde" d="M 895 165 L 895 112 L 382 112 L 382 764" fill="none" stroke="${PALETA.tinta}" stroke-width="5.2" stroke-linejoin="round"/>
        <path class="cable-tinaco-verde" d="M 895 165 L 895 112 L 382 112 L 382 764" fill="none" stroke="${PALETA.cable}" stroke-width="3.2" stroke-linejoin="round"/>
        <path class="pulso-cable-tinaco" d="M 895 165 L 895 112 L 382 112 L 382 764" fill="none" stroke="${PALETA.tecnicoBrillo}" stroke-width="4.5" stroke-dasharray="20 74" stroke-linecap="round" opacity="0"/>
      </g>
    </g>

    <!-- 12. REGADERAS DEL 2º Y 1º PISO -->
    <g id="regaderas-casa" opacity="0">
      <g class="regadera-2">
        <rect x="1126" y="421" width="14" height="16" rx="2" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.5"/>
        <circle cx="1132" cy="436" r="4" fill="${PALETA.agua}" stroke="${PALETA.tinta}" stroke-width="1.2"/>
        <circle cx="1142" cy="436" r="4" fill="${PALETA.caliente}" stroke="${PALETA.tinta}" stroke-width="1.2"/>
        <path d="M 1130 425 L 1110 425 L 1106 432" fill="none" stroke="${PALETA.marfil}" stroke-width="5" stroke-linecap="round"/>
        <polygon points="1096,432 1116,432 1112,426 1100,426" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.5"/>
        <g class="spray-r2">${spray2Svg}</g>
        <g class="aire-r2" opacity="0">
          <circle cx="1096" cy="456" r="5" fill="${PALETA.vapor}" stroke="${PALETA.tinta}" stroke-width="1.2"/>
          <circle cx="1084" cy="474" r="6.5" fill="${PALETA.vapor}" stroke="${PALETA.tinta}" stroke-width="1.2"/>
          <circle cx="1102" cy="488" r="4.5" fill="${PALETA.vapor}" stroke="${PALETA.tinta}" stroke-width="1.2"/>
        </g>
      </g>
      <g class="regadera-1">
        <rect x="1126" y="661" width="14" height="16" rx="2" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.5"/>
        <circle cx="1132" cy="676" r="4" fill="${PALETA.agua}" stroke="${PALETA.tinta}" stroke-width="1.2"/>
        <circle cx="1142" cy="676" r="4" fill="${PALETA.caliente}" stroke="${PALETA.tinta}" stroke-width="1.2"/>
        <path d="M 1130 665 L 1110 665 L 1106 672" fill="none" stroke="${PALETA.marfil}" stroke-width="5" stroke-linecap="round"/>
        <polygon points="1096,672 1116,672 1112,666 1100,666" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.5"/>
        <g class="spray-r1">${spray1Svg}</g>
      </g>
    </g>

    <!-- 13. BOILER EXTERIOR (lx: 1275..1355, ly: 710..840) -->
    <g id="boiler" opacity="0">
      <rect x="1285" y="822" width="8" height="18" fill="${PALETA.hormigonSombra}" stroke="${PALETA.tinta}" stroke-width="1.5"/>
      <rect x="1337" y="822" width="8" height="18" fill="${PALETA.hormigonSombra}" stroke="${PALETA.tinta}" stroke-width="1.5"/>
      <g class="flamas-boiler">
        <path class="flama-1" d="M 1296 836 Q 1292 820 1299 810 Q 1306 820 1302 836 Z" fill="${PALETA.flama}"/>
        <path class="flama-2" d="M 1310 836 Q 1306 816 1314 804 Q 1322 816 1318 836 Z" fill="${PALETA.flamaNucleo}"/>
        <path class="flama-3" d="M 1324 836 Q 1320 820 1327 810 Q 1334 820 1330 836 Z" fill="${PALETA.flama}"/>
        <path class="flama-4" d="M 1335 836 Q 1332 824 1338 815 Q 1344 824 1341 836 Z" fill="${PALETA.flamaNucleo}"/>
      </g>
      <rect x="1275" y="710" width="80" height="114" rx="14" fill="${PALETA.caliente}" stroke="${PALETA.tinta}" stroke-width="2.0"/>
      <path d="M 1315 710 L 1341 710 A 14 14 0 0 1 1355 724 L 1355 810 A 14 14 0 0 1 1341 824 L 1315 824 Z" fill="url(#${pCal})" opacity="0.9"/>
      <rect x="1283" y="720" width="8" height="92" rx="4" fill="${PALETA.calienteBrillo}" opacity="0.65"/>
      <rect x="1284" y="732" width="62" height="72" rx="8" fill="#541B0F" stroke="${PALETA.tinta}" stroke-width="1.5" opacity="0.9"/>
      ${burbujasBoilerSvg}
    </g>

    <!-- 14. JARRO DE AIRE (lx: 1338..1430, ly: 70..710) -->
    <g id="jarro-de-aire" opacity="0">
      <path class="jarro-trazo" d="M 1338 710 L 1338 692 L 1392 692 L 1392 72 Q 1392 56 1409 56 Q 1426 56 1426 72 L 1426 106"
        fill="none" stroke="${PALETA.tinta}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>
      <path class="jarro-marfil" d="M 1338 710 L 1338 692 L 1392 692 L 1392 72 Q 1392 56 1409 56 Q 1426 56 1426 72 L 1426 106"
        fill="none" stroke="${PALETA.marfil}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/>
      <path class="jarro-agua" d="M 1338 710 L 1338 692 L 1392 692 L 1392 165"
        fill="none" stroke="${PALETA.caliente}" stroke-width="6.5" stroke-linejoin="round"/>
      <circle class="jarro-menisco" cx="1392" cy="165" r="4.2" fill="${PALETA.calienteBrillo}" stroke="${PALETA.tinta}" stroke-width="1.1"/>
      <path class="jarro-derrame" d="M 1426 269 Q 1432 320 1424 380" fill="none" stroke="${PALETA.caliente}" stroke-width="7.5" stroke-linecap="round" opacity="0"/>
      <path class="jarro-derrame-esp" d="M 1426 269 Q 1432 320 1424 380" fill="none" stroke="${PALETA.calienteBrillo}" stroke-width="3.6" stroke-dasharray="10 10" stroke-linecap="round" opacity="0"/>
      <g class="jarro-vapor-grupo">${vaporJarroSvg}</g>
    </g>

    <!-- 15. OVERLAY MUNDIAL DE COTAS HIDRÁULICAS -->
    <g id="cotas-hidraulicas">
      <g class="cota-nivel-igual" opacity="0">
        <line class="linea-vasos-borde" x1="790" y1="165" x2="1446" y2="165" stroke="${PALETA.tinta}" stroke-width="6.5" stroke-dasharray="12 8" stroke-linecap="round"/>
        <line class="linea-vasos" x1="790" y1="165" x2="1446" y2="165" stroke="${PALETA.tecnicoBrillo}" stroke-width="3.8" stroke-dasharray="12 8" stroke-linecap="round"/>
        <circle class="cruce-tinaco" cx="860" cy="165" r="7.5" fill="${PALETA.tecnicoBrillo}" stroke="${PALETA.tinta}" stroke-width="2"/>
        <circle class="cruce-jarro" cx="1392" cy="165" r="8.5" fill="${PALETA.tecnicoBrillo}" stroke="${PALETA.tinta}" stroke-width="2"/>
      </g>
      <g class="cota-flechas-altura" opacity="0">
        <line class="flecha-2-linea-borde" x1="1062" y1="165" x2="1062" y2="425" stroke="${PALETA.tinta}" stroke-width="6.5"/>
        <line class="flecha-2-linea" x1="1062" y1="165" x2="1062" y2="425" stroke="${PALETA.tecnicoBrillo}" stroke-width="3.8"/>
        <polygon points="1062,430 1054,414 1070,414" fill="${PALETA.tecnicoBrillo}" stroke="${PALETA.tinta}" stroke-width="1.4"/>
        <line class="flecha-1-linea-borde" x1="1084" y1="165" x2="1084" y2="665" stroke="${PALETA.tinta}" stroke-width="6.5"/>
        <line class="flecha-1-linea" x1="1084" y1="165" x2="1084" y2="665" stroke="${PALETA.tecnicoBrillo}" stroke-width="3.8"/>
        <polygon points="1084,670 1076,654 1092,654" fill="${PALETA.tecnicoBrillo}" stroke="${PALETA.tinta}" stroke-width="1.4"/>
      </g>
    </g>
  </svg>`;

  const obj = objeto(padre, svg, 1800, 1400, { sombra: 0 });
  const q = (sel) => obj.el.querySelector(sel);

  const gLlave = {
    chorro: q('.chorro-llave'),
    brillo: q('.chorro-llave-brillo'),
    g1: q('.gota-llave-1'),
    g2: q('.gota-llave-2'),
    tazon: q('.agua-tazon'),
    e1: q('.espuma-1'),
    e2: q('.espuma-2'),
  };
  const gCalle = {
    aguja: q('.aguja-calle'),
    flujoBase: q('.flujo-calle-base'),
    guionBase: q('.flujo-calle-guion-base'),
    flujo: q('.flujo-calle'),
    guion: q('.flujo-calle-guion'),
    deriv: q('.deriv-cisterna'),
    flujoDeriv: q('.flujo-deriv'),
    flujoDerivGuion: q('.flujo-deriv-guion'),
  };
  const gCis = {
    raiz: q('#cisterna'),
    agua: q('.agua-cisterna'),
    sombra: q('.agua-cisterna-sombra'),
    ola: q('.agua-cisterna-ola'),
    olaTras: q('.agua-cisterna-ola-tras'),
    burbs: Array.from(obj.el.querySelectorAll('.burb-cis')),
    corrientes: Array.from(obj.el.querySelectorAll('.corriente-cis')),
    chorroEntrada: q('.chorro-entrada-cis'),
    chorroEntradaBrillo: q('.chorro-entrada-cis-brillo'),
    desborde: q('.desborde-cisterna'),
    derrameIzqEsp: q('.derrame-izq-esp'),
    derrameDerEsp: q('.derrame-der-esp'),
    gota1: q('.gota-desborde-1'),
    gota2: q('.gota-desborde-2'),
    resalte: q('.resalte-cisterna'),
  };
  const gFlotMec = {
    raiz: q('#flotador-mecanico'),
    brazo: q('.brazo-flotador'),
  };
  const gBomba = {
    raiz: q('#bomba-centrifuga'),
    cuerpo: q('.bomba-cuerpo'),
    impulsor: q('.impulsor'),
    voluta: q('.voluta-bomba'),
    halo: q('.halo-sobrecalentada'),
    aireVoluta: q('.aire-voluta'),
  };
  const gSuc = {
    raiz: q('#tubo-succion-y-pichancha'),
    agua: q('.agua-succion'),
    guion: q('.guion-succion'),
    pichancha: q('#pichancha'),
    compuerta: q('.compuerta-pichancha'),
    compuertaIn: q('.compuerta-pichancha-in'),
    burbujas: Array.from(obj.el.querySelectorAll('.b-aire-suc')),
  };
  const gFlotCis = {
    raiz: q('#flotador-electrico-cisterna'),
    pera: q('.pera-cisterna'),
    corte: q('.corte-cisterna'),
  };
  const gTin = {
    raiz: q('#tinaco-y-torre'),
    cuerpo: q('.cuerpo-tinaco'),
    torre: q('.torre-tinaco'),
    agua: q('.agua-tinaco'),
    sombra: q('.agua-tinaco-sombra'),
    ola: q('.agua-tinaco-ola'),
    olaTras: q('.agua-tinaco-ola-tras'),
    burbs: Array.from(obj.el.querySelectorAll('.burb-tin')),
    corrientes: Array.from(obj.el.querySelectorAll('.corriente-tin')),
    chorroEntrada: q('.chorro-entrada-tinaco'),
    flotador: q('#flotador-electrico-tinaco'),
    cableGrupo: q('#cable-electrico-tinaco'),
    cableBorde: q('.cable-tinaco-borde'),
    cableVerde: q('.cable-tinaco-verde'),
    pera: q('.pera-tinaco'),
    pulsoCable: q('.pulso-cable-tinaco'),
  };
  const gRed = {
    flujoLavabo: q('.flujo-lavabo'),
    flujoLavaboGuion: q('.flujo-lavabo-guion'),
    directo: q('.tubo-bomba-directo'),
    directoAgua: q('.ruta-directa-agua'),
    directoGuion: q('.ruta-directa-guion'),
    bajante: q('.bajante-tinaco'),
    bajanteGuion: q('.ruta-bajante-guion'),
    bajanteTrazo: q('.ruta-bajante-trazo'),
    bajanteMarfil: q('.ruta-bajante-marfil'),
    bajanteAgua: q('.ruta-bajante-agua'),
    subida: q('.subida-tinaco'),
    subidaGuion: q('.ruta-subida-guion'),
    subidaTrazo: q('.ruta-subida-trazo'),
    subidaMarfil: q('.ruta-subida-marfil'),
    subidaAgua: q('.ruta-subida-agua'),
    boilerRed: q('.tubo-boiler-red'),
    frioBoilerGuion: q('.flujo-frio-boiler-guion'),
    calienteGuion: q('.flujo-caliente-guion'),
    burbujasCaliente: Array.from(obj.el.querySelectorAll('.b-aire-cal')),
  };
  const gReg = {
    raiz: q('#regaderas-casa'),
    chorros2: Array.from(obj.el.querySelectorAll('.chorro-r2')),
    chorros1: Array.from(obj.el.querySelectorAll('.chorro-r1')),
    aire2: q('.aire-r2'),
  };
  const gBoiler = {
    raiz: q('#boiler'),
    flamas: [q('.flama-1'), q('.flama-2'), q('.flama-3'), q('.flama-4')],
    burbujas: Array.from(obj.el.querySelectorAll('.b-boiler')),
  };
  const gJarro = {
    raiz: q('#jarro-de-aire'),
    trazo: q('.jarro-trazo'),
    marfil: q('.jarro-marfil'),
    agua: q('.jarro-agua'),
    menisco: q('.jarro-menisco'),
    derrame: q('.jarro-derrame'),
    derrameEsp: q('.jarro-derrame-esp'),
    vapores: Array.from(obj.el.querySelectorAll('.v-jarro')),
  };
  const gCotas = {
    nivelIgual: q('.cota-nivel-igual'),
    lineaVasos: q('.linea-vasos'),
    lineaVasosBorde: q('.linea-vasos-borde'),
    cruceTin: q('.cruce-tinaco'),
    cruceJar: q('.cruce-jarro'),
    flechas: q('.cota-flechas-altura'),
    f2: q('.flecha-2-linea'),
    f2B: q('.flecha-2-linea-borde'),
    f1: q('.flecha-1-linea'),
    f1B: q('.flecha-1-linea-borde'),
  };

  return {
    obj,
    actualizar(t, e = {}) {
      const {
        caudalLlave = 1,
        presionCalle = 0.8,
        tuboDirectoActivo = 1,
        opDerivCisterna = 0,
        opCisterna = 0,
        resalteCisterna = 0,
        nivelCisterna = 0,
        desbordeCisterna = 0,
        opFlotadorMec = 0,
        opBomba = 0,
        velImpulsor = 0,
        bombaSobrecalentada = 0,
        opDirectoCasa = 0,
        flujoDirectoCasa = 0,
        opSuccion = 0,
        sentidoSuccion = 1,
        nivelColumnaSuccion = 1,
        opPichancha = 0,
        pichanchaCerrada = 0,
        aireEnBomba = 0,
        opFlotadorCis = 0,
        opTinaco = 0,
        nivelTinaco = 0.85,
        alturaTorreExtra = 0,
        opFlotadorTin = 0,
        pulsoCable = 0,
        opSubida = 0,
        flujoSubida = 0,
        opBajante = 0,
        flujoBajante = 0,
        opRegaderas = 0,
        fuerzaRegadera2 = 0,
        fuerzaRegadera1 = 0,
        escupirAire = 0,
        aireEnCaliente = 0,
        temperaturaRegadera = 0,
        opBoiler = 0,
        flamaBoiler = 0,
        hervorBoiler = 0,
        opJarro = 0,
        jarroBajo = 0,
        vaporJarro = 0,
        opNivelIgual = 0,
        opFlechasAltura = 0,
      } = e;

      // 1. Llave y lavabo
      const qCaudal = lim(caudalLlave, 0, 1);
      if (qCaudal <= 0.05) {
        gLlave.chorro.setAttribute('opacity', '0');
        gLlave.brillo.setAttribute('opacity', '0');
        gLlave.g1.setAttribute('opacity', '0');
        gLlave.g2.setAttribute('opacity', '0');
        gLlave.tazon.setAttribute('opacity', '0.18');
        gLlave.e1.setAttribute('opacity', '0');
        gLlave.e2.setAttribute('opacity', '0');
      } else if (qCaudal < 0.42) {
        gLlave.chorro.setAttribute('opacity', '0');
        gLlave.brillo.setAttribute('opacity', '0');
        const p1 = (t * 1.45) % 1;
        const p2 = (t * 1.45 + 0.5) % 1;
        gLlave.g1.setAttribute('cy', (742 + p1 * 30).toFixed(1));
        gLlave.g1.setAttribute('opacity', p1 < 0.88 ? '0.95' : '0');
        gLlave.g2.setAttribute('cy', (742 + p2 * 30).toFixed(1));
        gLlave.g2.setAttribute('opacity', p2 < 0.88 ? '0.85' : '0');
        gLlave.tazon.setAttribute('opacity', '0.45');
        gLlave.e1.setAttribute('opacity', '0.25');
        gLlave.e2.setAttribute('opacity', '0');
      } else {
        const dx = Math.sin(t * 13) * 1.8;
        const w = 4.8 + qCaudal * 4.5;
        gLlave.chorro.setAttribute('d', `M 822 742 Q ${(822 + dx).toFixed(1)} 757 822 773`);
        gLlave.chorro.setAttribute('stroke-width', w.toFixed(1));
        gLlave.chorro.setAttribute('opacity', '1');
        gLlave.brillo.setAttribute('d', `M 821 744 Q ${(821 + dx * 0.7).toFixed(1)} 757 821 771`);
        gLlave.brillo.setAttribute('stroke-dashoffset', (-t * 75).toFixed(1));
        gLlave.brillo.setAttribute('opacity', '0.95');
        gLlave.g1.setAttribute('opacity', '0');
        gLlave.g2.setAttribute('opacity', '0');
        gLlave.tazon.setAttribute('opacity', '1');
        gLlave.e1.setAttribute('cx', (815 + Math.sin(t * 8) * 3.5).toFixed(1));
        gLlave.e1.setAttribute('opacity', '0.90');
        gLlave.e2.setAttribute('cx', (829 + Math.cos(t * 9) * 3.5).toFixed(1));
        gLlave.e2.setAttribute('opacity', '0.86');
      }

      // 2. Calle y manómetro (coherencia: si presionCalle === 0 el tubo calle y derivación están vacíos)
      const presionViva = lim(presionCalle * 2.5, 0, 1);
      const angAguja = mezcla(-72, 68, lim(presionCalle, 0, 1)) + Math.sin(t * 22) * (presionCalle < 0.35 ? 3.5 : 1.2);
      gCalle.aguja.setAttribute('transform', `translate(0 -46) rotate(${angAguja.toFixed(1)})`);
      gCalle.flujoBase.setAttribute('opacity', presionViva.toFixed(2));
      gCalle.guionBase.setAttribute('opacity', lim(presionCalle, 0, 1).toFixed(2));
      gCalle.guionBase.setAttribute('stroke-dashoffset', (-t * (45 + presionCalle * 90)).toFixed(1));

      const bypassOn = lim(tuboDirectoActivo * presionViva, 0, 1);
      gCalle.flujo.setAttribute('opacity', bypassOn.toFixed(2));
      gCalle.guion.setAttribute('opacity', (lim(presionCalle, 0, 1) * bypassOn).toFixed(2));
      gCalle.guion.setAttribute('stroke-dashoffset', (-t * (45 + presionCalle * 90)).toFixed(1));

      const flujDeriv = lim(
        opDerivCisterna * presionViva * (1 - opFlotadorMec * lim((nivelCisterna - 0.64) / 0.08, 0, 1)),
        0,
        1
      );
      gCalle.deriv.setAttribute('opacity', lim(opDerivCisterna, 0, 1).toFixed(2));
      gCalle.flujoDeriv.setAttribute('opacity', (lim(opDerivCisterna, 0, 1) * presionViva).toFixed(2));
      gCalle.flujoDerivGuion.setAttribute('opacity', flujDeriv.toFixed(2));
      gCalle.flujoDerivGuion.setAttribute('stroke-dashoffset', (-t * 68).toFixed(1));

      // 3. Cisterna y textura viva del agua
      gCis.raiz.setAttribute('opacity', lim(opCisterna, 0, 1).toFixed(2));
      gCis.resalte.setAttribute('opacity', lim(resalteCisterna, 0, 1).toFixed(2));
      const nivC = lim(nivelCisterna, 0, 1);
      const yAguaC = 1254 - nivC * 322;
      const ampC = 4.2 * lim(nivC * 4, 0, 1);
      const waveC = Math.sin(t * 4.2) * ampC;
      const waveC2 = Math.cos(t * 3.6) * ampC;
      const waveCT = Math.cos(t * 3.1 + 1.1) * (ampC * 1.15);
      gCis.agua.setAttribute(
        'd',
        `M 306 ${yAguaC.toFixed(1)} Q 378 ${(yAguaC + waveC).toFixed(1)} 450 ${yAguaC.toFixed(1)} Q 522 ${(yAguaC + waveC2).toFixed(1)} 594 ${yAguaC.toFixed(1)} L 594 1254 L 306 1254 Z`
      );
      gCis.olaTras.setAttribute(
        'd',
        `M 306 ${(yAguaC - 2).toFixed(1)} Q 378 ${(yAguaC - waveCT).toFixed(1)} 450 ${(yAguaC - 2).toFixed(1)} Q 522 ${(yAguaC + waveCT).toFixed(1)} 594 ${(yAguaC - 2).toFixed(1)} L 594 ${(yAguaC + 14).toFixed(1)} L 306 ${(yAguaC + 14).toFixed(1)} Z`
      );
      gCis.sombra.setAttribute(
        'd',
        `M 515 ${yAguaC.toFixed(1)} Q 554 ${(yAguaC + waveC2 * 0.7).toFixed(1)} 594 ${yAguaC.toFixed(1)} L 594 1254 L 515 1254 Z`
      );
      gCis.ola.setAttribute(
        'd',
        `M 306 ${yAguaC.toFixed(1)} Q 378 ${(yAguaC + waveC).toFixed(1)} 450 ${yAguaC.toFixed(1)} Q 522 ${(yAguaC + waveC2).toFixed(1)} 594 ${yAguaC.toFixed(1)}`
      );
      gCis.ola.setAttribute('opacity', nivC > 0.02 ? '1' : '0');
      gCis.olaTras.setAttribute('opacity', nivC > 0.05 ? '0.48' : '0');

      for (let i = 0; i < gCis.burbs.length; i++) {
        const b = listaTexCis[i];
        const yB = ((b.cy - t * 24 - 930) % 315 + 315) % 315 + 930;
        const visible = nivC > 0.05 && yB > yAguaC + 8;
        gCis.burbs[i].setAttribute('cx', (b.cx + Math.sin(t * 2.4 + b.fase) * 4).toFixed(1));
        gCis.burbs[i].setAttribute('cy', yB.toFixed(1));
        gCis.burbs[i].setAttribute('opacity', visible ? '0.58' : '0');
      }
      for (let i = 0; i < gCis.corrientes.length; i++) {
        const ry = 975 + i * 44;
        const visible = nivC > 0.12 && ry > yAguaC + 18;
        const dx = Math.sin(t * 2.0 + i * 1.1) * 18;
        gCis.corrientes[i].setAttribute('transform', `translate(${dx.toFixed(1)} 0)`);
        gCis.corrientes[i].setAttribute('opacity', visible ? '0.46' : '0');
      }

      // Chorro de entrada visible desde el tubo de calle (314, 938) hacia el espejo de agua de la cisterna
      const opEntradaCis = flujDeriv * lim(opCisterna, 0, 1);
      const yFinChorro = Math.max(955, yAguaC + 4);
      gCis.chorroEntrada.setAttribute('d', `M 314 938 Q ${(316 + Math.sin(t * 9) * 2).toFixed(1)} ${((938 + yFinChorro) * 0.5).toFixed(1)} 315 ${yFinChorro.toFixed(1)}`);
      gCis.chorroEntradaBrillo.setAttribute('d', `M 314 938 Q ${(316 + Math.sin(t * 9) * 2).toFixed(1)} ${((938 + yFinChorro) * 0.5).toFixed(1)} 315 ${yFinChorro.toFixed(1)}`);
      gCis.chorroEntrada.setAttribute('opacity', opEntradaCis.toFixed(2));
      gCis.chorroEntradaBrillo.setAttribute('opacity', (opEntradaCis * 0.9).toFixed(2));
      gCis.chorroEntradaBrillo.setAttribute('stroke-dashoffset', (-t * 85).toFixed(1));

      const desb = lim(desbordeCisterna, 0, 1);
      gCis.desborde.setAttribute('opacity', desb.toFixed(2));
      if (desb > 0.01) {
        const pG1 = (t * 2.2) % 1;
        const pG2 = (t * 2.2 + 0.5) % 1;
        gCis.derrameIzqEsp.setAttribute('stroke-dashoffset', (-t * 95).toFixed(1));
        gCis.derrameDerEsp.setAttribute('stroke-dashoffset', (-t * 95).toFixed(1));
        gCis.gota1.setAttribute('cx', (495 - pG1 * 62).toFixed(1));
        gCis.gota1.setAttribute('cy', (832 + pG1 * pG1 * 20).toFixed(1));
        gCis.gota2.setAttribute('cx', (575 + pG2 * 72).toFixed(1));
        gCis.gota2.setAttribute('cy', (832 + pG2 * pG2 * 20).toFixed(1));
      }

      // 4. Flotador mecánico
      gFlotMec.raiz.setAttribute('opacity', lim(opFlotadorMec, 0, 1).toFixed(2));
      const angFlot = mezcla(42, 0, ease.inOut(lim((nivC - 0.35) / 0.45, 0, 1))) + Math.sin(t * 4.5) * 2.2;
      gFlotMec.brazo.setAttribute('transform', `translate(314 938) rotate(${angFlot.toFixed(1)})`);

      // 5. Bomba centrífuga
      gBomba.raiz.setAttribute('opacity', lim(opBomba, 0, 1).toFixed(2));
      const sobre = lim(bombaSobrecalentada, 0, 1);
      const vibX = sobre > 0.1 ? Math.sin(t * 58) * sobre * 3.0 : 0;
      const vibY = sobre > 0.1 ? Math.cos(t * 49) * sobre * 2.2 : 0;
      gBomba.cuerpo.setAttribute('transform', `translate(${vibX.toFixed(1)} ${vibY.toFixed(1)})`);
      const rotImp = (t * velImpulsor * 165) % 360;
      gBomba.impulsor.setAttribute('transform', `translate(440 800) rotate(${rotImp.toFixed(1)})`);
      gBomba.voluta.setAttribute('fill', sobre > 0.5 ? PALETA.calienteSobre : PALETA.agua);
      gBomba.halo.setAttribute('opacity', (sobre * (0.65 + 0.35 * Math.sin(t * 9))).toFixed(2));
      gBomba.aireVoluta.setAttribute('opacity', lim(aireEnBomba, 0, 1).toFixed(2));

      // 6. Succión y pichancha (coherencia: si no hay pichancha y bomba para, baja al nivel de la cisterna)
      gSuc.raiz.setAttribute('opacity', lim(opSuccion, 0, 1).toFixed(2));
      const nivCol = lim(nivelColumnaSuccion, 0, 1);
      const yIniCol = 1232 - nivCol * 408;
      gSuc.agua.setAttribute('y', yIniCol.toFixed(1));
      gSuc.agua.setAttribute('height', (nivCol * 408).toFixed(1));
      gSuc.guion.setAttribute('opacity', Math.abs(sentidoSuccion) > 0.05 && nivCol > 0.12 ? '0.95' : '0');
      gSuc.guion.setAttribute('stroke-dashoffset', (sentidoSuccion * t * 95).toFixed(1));
      const opAireSuc = lim(aireEnBomba, 0, 1);
      for (let i = 0; i < gSuc.burbujas.length; i++) {
        const b = listaBurbujasSuccion[i];
        const p = (t * 0.55 + b.fase) % 1;
        gSuc.burbujas[i].setAttribute('cy', (1200 - p * 370).toFixed(1));
        gSuc.burbujas[i].setAttribute('opacity', (opAireSuc * 0.9).toFixed(2));
      }
      gSuc.pichancha.setAttribute('opacity', lim(opPichancha, 0, 1).toFixed(2));
      const angComp = pichanchaCerrada > 0.5 ? 0 : -46 + Math.sin(t * 14) * 5;
      gSuc.compuerta.setAttribute('transform', `rotate(${angComp.toFixed(1)} -10 -2)`);
      gSuc.compuertaIn.setAttribute('transform', `rotate(${angComp.toFixed(1)} -10 -2)`);

      // 7. Flotador eléctrico inferior
      gFlotCis.raiz.setAttribute('opacity', lim(opFlotadorCis, 0, 1).toFixed(2));
      const cisBaja = nivC < 0.25;
      const angPeraCis = cisBaja ? 0 : -34 + Math.sin(t * 3.4) * 5;
      gFlotCis.pera.setAttribute('transform', `translate(536 1045) rotate(${angPeraCis.toFixed(1)})`);
      gFlotCis.corte.setAttribute('opacity', cisBaja && opFlotadorCis > 0.5 ? (0.72 + 0.28 * Math.sin(t * 7)).toFixed(2) : '0');

      // 8. Tinaco y torre + textura viva del agua
      gTin.raiz.setAttribute('opacity', lim(opTinaco, 0, 1).toFixed(2));
      const extraY = lim(alturaTorreExtra, 0, 75);
      gTin.cuerpo.setAttribute('transform', `translate(0 ${(-extraY).toFixed(1)})`);
      const escalaTorreY = (90 + extraY) / 90;
      gTin.torre.setAttribute('transform', `translate(0 352) scale(1 ${escalaTorreY.toFixed(4)}) translate(0 -352)`);

      const nivT = lim(nivelTinaco, 0.05, 0.98);
      const hAguaT = nivT * 108;
      const yAguaTLocal = 259 - hAguaT;
      const waveT = Math.sin(t * 3.8) * 3.4;
      const waveTT = Math.cos(t * 3.1 + 0.8) * 3.8;
      gTin.agua.setAttribute('y', yAguaTLocal.toFixed(1));
      gTin.agua.setAttribute('height', hAguaT.toFixed(1));
      gTin.sombra.setAttribute('y', yAguaTLocal.toFixed(1));
      gTin.sombra.setAttribute('height', hAguaT.toFixed(1));
      gTin.ola.setAttribute('d', `M 793 ${yAguaTLocal.toFixed(1)} Q 860 ${(yAguaTLocal + waveT).toFixed(1)} 927 ${yAguaTLocal.toFixed(1)}`);
      gTin.olaTras.setAttribute('d', `M 793 ${(yAguaTLocal - 1).toFixed(1)} Q 860 ${(yAguaTLocal - waveTT).toFixed(1)} 927 ${(yAguaTLocal - 1).toFixed(1)} L 927 ${(yAguaTLocal + 12).toFixed(1)} L 793 ${(yAguaTLocal + 12).toFixed(1)} Z`);

      for (let i = 0; i < gTin.burbs.length; i++) {
        const b = listaTexTin[i];
        const yB = ((b.cy - t * 20 - 155) % 95 + 95) % 95 + 155;
        const visible = yB > yAguaTLocal + 5;
        gTin.burbs[i].setAttribute('cx', (b.cx + Math.sin(t * 2.8 + b.fase) * 3).toFixed(1));
        gTin.burbs[i].setAttribute('cy', yB.toFixed(1));
        gTin.burbs[i].setAttribute('opacity', visible ? '0.62' : '0');
      }
      for (let i = 0; i < gTin.corrientes.length; i++) {
        const ry = 185 + i * 26;
        const visible = ry > yAguaTLocal + 10;
        gTin.corrientes[i].setAttribute('transform', `translate(${(Math.sin(t * 2.2 + i) * 10).toFixed(1)} 0)`);
        gTin.corrientes[i].setAttribute('opacity', visible ? '0.46' : '0');
      }
      gTin.chorroEntrada.setAttribute('opacity', lim(flujoSubida * opSubida, 0, 1).toFixed(2));
      gTin.chorroEntrada.setAttribute('stroke-dashoffset', (-t * 85).toFixed(1));

      const opFlotT = lim(opFlotadorTin, 0, 1);
      gTin.flotador.setAttribute('opacity', opFlotT.toFixed(2));
      gTin.cableGrupo.setAttribute('opacity', opFlotT.toFixed(2));
      const dCable = `M 895 ${(165 - extraY).toFixed(1)} L 895 ${(112 - extraY).toFixed(1)} L 382 ${(112 - extraY).toFixed(1)} L 382 764`;
      gTin.cableBorde.setAttribute('d', dCable);
      gTin.cableVerde.setAttribute('d', dCable);
      const angPeraTin = mezcla(18, -32, nivT) + Math.sin(t * 3.1) * 4;
      gTin.pera.setAttribute('transform', `translate(895 ${lim(yAguaTLocal, 152, 225).toFixed(1)}) rotate(${angPeraTin.toFixed(1)})`);
      gTin.pulsoCable.setAttribute('d', dCable);
      gTin.pulsoCable.setAttribute('opacity', lim(pulsoCable, 0, 1).toFixed(2));
      gTin.pulsoCable.setAttribute('stroke-dashoffset', (-t * 210).toFixed(1));

      // 9. Red de tuberías coherente por etapa
      const lavaboConAgua = bypassOn > 0.35 || opDirectoCasa > 0.35 || opBajante > 0.35;
      gRed.flujoLavabo.setAttribute('opacity', lavaboConAgua ? '1' : '0');
      gRed.flujoLavaboGuion.setAttribute('opacity', lavaboConAgua && qCaudal > 0.08 ? '0.92' : '0');
      gRed.flujoLavaboGuion.setAttribute('stroke-dashoffset', (t * 85).toFixed(1));

      gRed.directo.setAttribute('opacity', lim(opDirectoCasa, 0, 1).toFixed(2));
      gRed.directoAgua.setAttribute('opacity', lim(flujoDirectoCasa + 0.35, 0, 1).toFixed(2));
      gRed.directoGuion.setAttribute('opacity', lim(flujoDirectoCasa, 0, 1).toFixed(2));
      gRed.directoGuion.setAttribute('stroke-dashoffset', (-t * 95).toFixed(1));

      gRed.subida.setAttribute('opacity', lim(opSubida, 0, 1).toFixed(2));
      const dSubida = `M 440 776 L 692 776 L 692 ${(168 - extraY).toFixed(1)} L 790 ${(168 - extraY).toFixed(1)}`;
      gRed.subidaTrazo.setAttribute('d', dSubida);
      gRed.subidaMarfil.setAttribute('d', dSubida);
      gRed.subidaAgua.setAttribute('d', dSubida);
      gRed.subidaAgua.setAttribute('opacity', lim(flujoSubida + 0.3, 0, 1).toFixed(2));
      gRed.subidaGuion.setAttribute('d', dSubida);
      gRed.subidaGuion.setAttribute('opacity', lim(flujoSubida, 0, 1).toFixed(2));
      gRed.subidaGuion.setAttribute('stroke-dashoffset', (-t * 110).toFixed(1));

      gRed.bajante.setAttribute('opacity', lim(opBajante, 0, 1).toFixed(2));
      const dBajante = `M 790 ${(248 - extraY).toFixed(1)} L 708 ${(248 - extraY).toFixed(1)} L 708 846 L 1142 846 L 1142 425`;
      gRed.bajanteTrazo.setAttribute('d', dBajante);
      gRed.bajanteMarfil.setAttribute('d', dBajante);
      gRed.bajanteAgua.setAttribute('d', dBajante);
      gRed.bajanteGuion.setAttribute('d', dBajante);
      gRed.bajanteGuion.setAttribute('opacity', lim(flujoBajante, 0, 1).toFixed(2));
      gRed.bajanteGuion.setAttribute('stroke-dashoffset', (-t * 95).toFixed(1));

      gRed.boilerRed.setAttribute('opacity', lim(opBoiler, 0, 1).toFixed(2));
      gRed.frioBoilerGuion.setAttribute('stroke-dashoffset', (-t * 68).toFixed(1));
      gRed.calienteGuion.setAttribute('stroke-dashoffset', (-t * 75).toFixed(1));

      // Burbujas viajando desde el boiler (1285,710) -> codo (1244,685) -> regadera 2º piso (1134,432)
      const opAireCal = lim(aireEnCaliente * opBoiler, 0, 1);
      for (let i = 0; i < gRed.burbujasCaliente.length; i++) {
        const bc = listaBurbujasCaliente[i];
        const p = (t * 0.45 + bc.fase) % 1;
        let bx = 1285;
        let by = 710;
        if (p < 0.16) {
          const u = p / 0.16;
          bx = mezcla(1285, 1244, u);
          by = mezcla(710, 685, u);
        } else if (p < 0.72) {
          const u = (p - 0.16) / 0.56;
          bx = 1244;
          by = mezcla(685, 432, u);
        } else {
          const u = (p - 0.72) / 0.28;
          bx = mezcla(1244, 1134, u);
          by = 432;
        }
        gRed.burbujasCaliente[i].setAttribute('cx', bx.toFixed(1));
        gRed.burbujasCaliente[i].setAttribute('cy', by.toFixed(1));
        gRed.burbujasCaliente[i].setAttribute('opacity', (opAireCal * 0.92).toFixed(2));
      }

      // 10. Regaderas
      gReg.raiz.setAttribute('opacity', lim(opRegaderas, 0, 1).toFixed(2));
      const colReg = temperaturaRegadera > 0.45 ? PALETA.caliente : PALETA.agua;
      const escupe = lim(escupirAire, 0, 1);
      const pulsoEscupir = escupe > 0.2 ? (Math.sin(t * 16) > -0.15 ? 1 : 0.15) : 1;
      for (const l of gReg.chorros2) {
        l.setAttribute('stroke', colReg);
        l.setAttribute('opacity', (lim(fuerzaRegadera2, 0, 1) * pulsoEscupir).toFixed(2));
        l.setAttribute('stroke-dashoffset', (-t * (48 + fuerzaRegadera2 * 85)).toFixed(1));
      }
      for (const l of gReg.chorros1) {
        l.setAttribute('stroke', colReg);
        l.setAttribute('opacity', lim(fuerzaRegadera1, 0, 1).toFixed(2));
        l.setAttribute('stroke-dashoffset', (-t * (55 + fuerzaRegadera1 * 95)).toFixed(1));
      }
      gReg.aire2.setAttribute('opacity', (escupe * (0.55 + 0.45 * Math.sin(t * 14))).toFixed(2));

      // 11. Boiler
      gBoiler.raiz.setAttribute('opacity', lim(opBoiler, 0, 1).toFixed(2));
      const fInt = lim(flamaBoiler, 0, 1.5);
      for (let i = 0; i < gBoiler.flamas.length; i++) {
        const sc = fInt * (0.85 + 0.2 * Math.sin(t * 18 + i * 1.6));
        const cx = 1299 + i * 13;
        gBoiler.flamas[i].setAttribute('transform', `translate(${cx} 836) scale(${lim(sc, 0.2, 1.4).toFixed(2)}) translate(${-cx} -836)`);
        gBoiler.flamas[i].setAttribute('opacity', fInt > 0.05 ? '0.95' : '0');
      }
      const hInt = lim(hervorBoiler, 0, 1);
      for (let i = 0; i < gBoiler.burbujas.length; i++) {
        const b = listaBurbujasBoiler[i];
        const py = 800 - ((t * (b.vel * 0.015) + b.fase) % 1) * 66;
        gBoiler.burbujas[i].setAttribute('cy', py.toFixed(1));
        gBoiler.burbujas[i].setAttribute('opacity', (hInt * 0.78).toFixed(2));
      }

      // 12. Jarro de aire (vasos comunicantes exactos)
      gJarro.raiz.setAttribute('opacity', lim(opJarro, 0, 1).toFixed(2));
      const lyAguaMundo = yAguaTLocal - extraY;
      const topeJarro = mezcla(72, 235, lim(jarroBajo, 0, 1));
      const arcoTop = topeJarro - 16;
      const bocaY = topeJarro + 34;
      const dJarro = `M 1338 710 L 1338 692 L 1392 692 L 1392 ${topeJarro.toFixed(1)} Q 1392 ${arcoTop.toFixed(1)} 1409 ${arcoTop.toFixed(1)} Q 1426 ${arcoTop.toFixed(1)} 1426 ${topeJarro.toFixed(1)} L 1426 ${bocaY.toFixed(1)}`;
      gJarro.trazo.setAttribute('d', dJarro);
      gJarro.marfil.setAttribute('d', dJarro);

      const derramando = topeJarro > lyAguaMundo + 4;
      if (derramando) {
        gJarro.agua.setAttribute('d', dJarro);
        gJarro.menisco.setAttribute('opacity', '0');
        const dDer = `M 1426 ${bocaY.toFixed(1)} Q ${(1434 + Math.sin(t * 9) * 3).toFixed(1)} ${(bocaY + 75).toFixed(1)} 1426 ${(bocaY + 210).toFixed(1)}`;
        gJarro.derrame.setAttribute('d', dDer);
        gJarro.derrame.setAttribute('opacity', lim(opJarro, 0, 1).toFixed(2));
        gJarro.derrameEsp.setAttribute('d', dDer);
        gJarro.derrameEsp.setAttribute('opacity', lim(opJarro, 0, 1).toFixed(2));
        gJarro.derrameEsp.setAttribute('stroke-dashoffset', (-t * 140).toFixed(1));
      } else {
        const yColJarro = Math.max(topeJarro + 6, lyAguaMundo);
        gJarro.agua.setAttribute('d', `M 1338 710 L 1338 692 L 1392 692 L 1392 ${yColJarro.toFixed(1)}`);
        gJarro.menisco.setAttribute('cx', '1392');
        gJarro.menisco.setAttribute('cy', yColJarro.toFixed(1));
        gJarro.menisco.setAttribute('opacity', '1');
        gJarro.derrame.setAttribute('opacity', '0');
        gJarro.derrameEsp.setAttribute('opacity', '0');
      }

      const vJarro = derramando ? 0 : lim(vaporJarro, 0, 1);
      for (let i = 0; i < gJarro.vapores.length; i++) {
        const v = listaVaporJarro[i];
        const p = (t * 0.65 + v.fase) % 1;
        gJarro.vapores[i].setAttribute('cx', (1426 + v.dx * p + Math.sin(t * 3 + i) * 6).toFixed(1));
        gJarro.vapores[i].setAttribute('cy', (bocaY - 6 - p * 84).toFixed(1));
        gJarro.vapores[i].setAttribute('r', (v.r * (0.7 + p * 0.7)).toFixed(1));
        gJarro.vapores[i].setAttribute('opacity', (vJarro * (1 - p) * 0.85).toFixed(2));
      }

      // 13. Cotas hidráulicas
      gCotas.nivelIgual.setAttribute('opacity', lim(opNivelIgual, 0, 1).toFixed(2));
      gCotas.lineaVasos.setAttribute('y1', lyAguaMundo.toFixed(1));
      gCotas.lineaVasos.setAttribute('y2', lyAguaMundo.toFixed(1));
      gCotas.lineaVasosBorde.setAttribute('y1', lyAguaMundo.toFixed(1));
      gCotas.lineaVasosBorde.setAttribute('y2', lyAguaMundo.toFixed(1));
      gCotas.cruceTin.setAttribute('cy', lyAguaMundo.toFixed(1));
      gCotas.cruceJar.setAttribute('cy', lyAguaMundo.toFixed(1));
      gCotas.lineaVasos.setAttribute('stroke-dashoffset', (-t * 30).toFixed(1));

      gCotas.flechas.setAttribute('opacity', lim(opFlechasAltura, 0, 1).toFixed(2));
      gCotas.f2.setAttribute('y1', lyAguaMundo.toFixed(1));
      gCotas.f2B.setAttribute('y1', lyAguaMundo.toFixed(1));
      gCotas.f1.setAttribute('y1', lyAguaMundo.toFixed(1));
      gCotas.f1B.setAttribute('y1', lyAguaMundo.toFixed(1));
    },
  };
}
