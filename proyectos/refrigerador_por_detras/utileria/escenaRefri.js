// utileria/escenaRefri.js — Sistema visual editorial 2D/2.5D (Modo B #0C0E13) con paralaje real de 3 capas,
// tramas halftone, luz de rebote y perspectiva volumétrica para refrigerador_por_detras.
// 100 % español y determinista (cero Math.random, Date.now, performance.now o filter: blur).
// Regla anti-monotonía: ninguna export compartida usa prefijo `crear*`.
import { objeto, crearTexto, hash01, lim, mezcla } from '@libreria/papel2d/index.js';

export const PALETA_REFRI = Object.freeze({
  pizarra: '#0C0E13',
  cocinaPared: '#1C1F27',
  cocinaParedAlta: '#13151B',
  cocinaSuelo: '#15171E',
  lineaCocina: '#292E3A',
  aceroBrillo: '#606B84',
  aceroClaro: '#4C566C',
  aceroMedio: '#3A4254',
  aceroOscuro: '#242A38',
  esmalteTrama: '#323A4D',
  herraje: '#CFCBC0',
  marfil: '#EAE5D9',
  marfilSombra: '#B8B4A9',
  cavidadFria: '#182A4D',
  frio: '#1E4BFF',
  hielo: '#48C6FF',
  caliente: '#E64522',
  calienteOscuro: '#982610',
  tibio: '#F28C28',
  cobre: '#D9822B',
  okVerde: '#2ECC71',
  tecnico: '#D4E137',
  polvo: '#7A7D88',
  tinta: '#090B0F',
});

/** Oculta el decor pastel por defecto de papel2d para preservar el ambiente Modo B (#0C0E13). */
export function limpiarFondoPastel() {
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

/** Titular editorial con autoajuste dentro de <= 600 px de ancho útil y zona segura 720×1280. */
export function titularEditorial(
  texto,
  { palabraAcento = '', colorAcento = PALETA_REFRI.caliente, inmediato = false, fs = 50 } = {}
) {
  return (padre, { sincro }) => {
    const tObj = crearTexto(padre, {
      texto,
      palabraAcento,
      colorAcento,
      relleno: PALETA_REFRI.marfil,
      trazo: 7,
      trazoColor: PALETA_REFRI.tinta,
      sombra: { dx: 0, dy: 4, color: 'rgba(9,11,15,0.52)' },
      fs,
      ancho: 600,
      maxLineas: 2,
      factorAncho: 0.74,
      banda: 'titular',
      validarZona: true,
    });
    const dur = Math.max(2, sincro?.duracion || 6);
    return {
      poner(tLocal) {
        const qOut = 1 - Math.max(0, Math.min(1, (tLocal - (dur - 0.26)) / 0.22));
        if (inmediato) {
          tObj.poner({ x: 360, y: 128, s: mezcla(0.96, 1.0, qOut), op: qOut });
          return;
        }
        const qIn = Math.max(0, Math.min(1, (tLocal - 0.02) / 0.28));
        const y = mezcla(164, 128, 1 - (1 - qIn) * (1 - qIn) * (1 - qIn));
        const s = mezcla(0.84, 1.0, qIn) * mezcla(0.96, 1.0, qOut);
        const op = lim(0.2 + qIn * 2.0) * qOut;
        tObj.poner({ x: 360, y, s, op });
      },
    };
  };
}

/**
 * Rig de cámara 2D determinista con paralaje real en 3 capas:
 *  - `fondo`: `0.35×` del desplazamiento y `1 + (zoom - 1) * 0.35`
 *  - `heroe`: `1.0×` exacto en encuadre, zoom y rotación
 *  - `frente`: `1.4×` para partículas, chispas y vapor en primer plano
 * Debe usarse junto a `camara: () => null` en `componerBeatPapel2D` para que el compositor no borre las capas.
 */
export function aplicarCamaraEditorial(
  capas,
  { x = 360, y = 560, zoom = 1, rotDeg = 0, sacudida = 0, t = 0, orig = [360, 560] } = {}
) {
  if (!capas) return;
  const ox = orig[0];
  const oy = orig[1];
  const dx = ox - x;
  const dy = oy - y;

  const sx = sacudida ? Math.sin(t * 58) * sacudida : 0;
  const sy = sacudida ? Math.cos(t * 47) * sacudida * 0.72 : 0;
  const sr = sacudida ? Math.sin(t * 51) * sacudida * 0.11 : 0;

  const aplicar = (el, facPan, facZoom, facRot) => {
    if (!el) return;
    const sc = Math.max(0.4, 1 + (zoom - 1) * facZoom);
    const tx = dx * facPan + sx * facPan;
    const ty = dy * facPan + sy * facPan;
    const rot = (rotDeg + sr) * facRot;
    el.style.transformOrigin = `${ox}px ${oy}px`;
    el.style.transform = `scale(${sc.toFixed(4)}) rotate(${rot.toFixed(3)}deg) translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px)`;
  };

  aplicar(capas.fondo, 0.35, 0.35, 0.35);
  aplicar(capas.heroe, 1.0, 1.0, 1.0);
  aplicar(capas.frente, 1.4, 1.4, 1.15);
}

/**
 * Escenario editorial de cocina nocturna (oversized `960×1560` para soportar paneos/zooms sin cortes):
 *  - Pared con trama halftone sutil + líneas de azulejo de bajo contraste
 *  - Zócalo y piso en perspectiva suave con luz ambiente
 *  - Siluetas difusas de mesón/repisa fuera de foco + halo radial dinámico (`cian` ↔ `ámbar/rojo`)
 */
export function dibujarCocinaBase(
  capaFondo,
  {
    mostrarCocina = true,
    acento = PALETA_REFRI.caliente,
    colorHalo = PALETA_REFRI.hielo,
    intensidadHalo = 0.7,
    ySuelo = 816,
    semilla = 11,
  } = {}
) {
  limpiarFondoPastel();
  const uid = `coc_${semilla}`;

  let azulejos = '';
  for (let col = -80; col <= 820; col += 84) {
    azulejos += `<line x1="${col}" y1="160" x2="${col}" y2="${ySuelo}" stroke="${PALETA_REFRI.lineaCocina}" stroke-width="1.4"/>`;
  }
  for (let row = 210; row < ySuelo; row += 68) {
    azulejos += `<line x1="-100" y1="${row}" x2="820" y2="${row}" stroke="${PALETA_REFRI.lineaCocina}" stroke-width="1.4"/>`;
  }

  let motasSvg = '';
  const motas = [];
  for (let i = 0; i < 16; i++) {
    const x0 = 24 + hash01(semilla * 29 + i * 11) * 672;
    const y0 = 230 + hash01(semilla * 19 + i * 13) * 590;
    const r = 1.8 + hash01(semilla * 7 + i * 17) * 2.8;
    const vel = 10 + hash01(semilla * 31 + i * 5) * 16;
    const fase = hash01(semilla * 41 + i * 3) * 6.28;
    motas.push({ x0, y0, r, vel, fase });
    motasSvg += `<circle class="mota-c" cx="${x0.toFixed(1)}" cy="${y0.toFixed(1)}" r="${r.toFixed(1)}" fill="${acento}" opacity="0.22"/>`;
  }

  const escenaCocina = mostrarCocina
    ? `
      <rect x="-120" y="-140" width="960" height="${ySuelo + 140}" fill="url(#${uid}_pared)"/>
      <rect x="-120" y="-140" width="960" height="${ySuelo + 140}" fill="url(#${uid}_ht)" opacity="0.42"/>
      <g opacity="0.44">${azulejos}</g>
      <!-- Piso con reflejo suave y perspectiva -->
      <rect x="-120" y="${ySuelo}" width="960" height="${1420 - ySuelo}" fill="url(#${uid}_suelo)"/>
      <rect x="-120" y="${ySuelo - 20}" width="960" height="20" fill="#232B3E"/>
      <line x1="-120" y1="${ySuelo}" x2="840" y2="${ySuelo}" stroke="#394462" stroke-width="2.5"/>
      <g stroke="${PALETA_REFRI.lineaCocina}" stroke-width="1.5" opacity="0.55">
        <line x1="160" y1="${ySuelo}" x2="-40" y2="1180"/>
        <line x1="360" y1="${ySuelo}" x2="360" y2="1180"/>
        <line x1="560" y1="${ySuelo}" x2="760" y2="1180"/>
        <line x1="-100" y1="${ySuelo + 58}" x2="820" y2="${ySuelo + 58}"/>
        <line x1="-100" y1="${ySuelo + 136}" x2="820" y2="${ySuelo + 136}"/>
      </g>
      <!-- Siluetas arquitectónicas discretas (mesón izquierdo + repisa alta derecha) para escala real -->
      <g opacity="0.52">
        <rect x="-60" y="${ySuelo - 196}" width="174" height="196" rx="5" fill="#181E2D" stroke="#2D364E" stroke-width="2"/>
        <rect x="-60" y="${ySuelo - 210}" width="184" height="16" rx="4" fill="#2A3248"/>
        <rect x="46" y="${ySuelo - 238}" width="44" height="28" rx="4" fill="#22293B"/>
        <rect x="576" y="348" width="190" height="14" rx="4" fill="#252D42"/>
        <rect x="614" y="308" width="46" height="40" rx="5" fill="#1D2436"/>
      </g>`
    : `
      <rect x="-120" y="-140" width="960" height="1560" fill="url(#${uid}_pizarra)"/>
      <rect x="-120" y="-140" width="960" height="1560" fill="url(#${uid}_ht)" opacity="0.34"/>`;

  const svg = `
    <svg viewBox="-120 -140 960 1560" width="960" height="1560">
      <defs>
        <pattern id="${uid}_ht" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="11" cy="11" r="2.2" fill="#2E3342"/>
        </pattern>
        <linearGradient id="${uid}_pared" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#13151B"/>
          <stop offset="52%" stop-color="${PALETA_REFRI.cocinaPared}"/>
          <stop offset="100%" stop-color="#181B22"/>
        </linearGradient>
        <linearGradient id="${uid}_suelo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1A1D25"/>
          <stop offset="40%" stop-color="${PALETA_REFRI.cocinaSuelo}"/>
          <stop offset="100%" stop-color="#0C0D12"/>
        </linearGradient>
        <radialGradient id="${uid}_pizarra" cx="50%" cy="46%" r="54%">
          <stop offset="0%" stop-color="#21242D"/>
          <stop offset="65%" stop-color="#15171E"/>
          <stop offset="100%" stop-color="#0D0E13"/>
        </radialGradient>
        <radialGradient id="${uid}_halo_frio" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stop-color="${PALETA_REFRI.hielo}" stop-opacity="0.24"/>
          <stop offset="48%" stop-color="${PALETA_REFRI.frio}" stop-opacity="0.09"/>
          <stop offset="100%" stop-color="${PALETA_REFRI.frio}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${uid}_halo_calor" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0.28"/>
          <stop offset="50%" stop-color="${PALETA_REFRI.tibio}" stop-opacity="0.11"/>
          <stop offset="100%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      ${escenaCocina}
      <!-- Halo radial detrás del sujeto protagonista (mezclable frío <-> calor) -->
      <ellipse class="halo-frio" cx="360" cy="548" rx="340" ry="370" fill="url(#${uid}_halo_frio)" opacity="${colorHalo === PALETA_REFRI.hielo ? intensidadHalo : 0}"/>
      <ellipse class="halo-calor" cx="360" cy="548" rx="340" ry="370" fill="url(#${uid}_halo_calor)" opacity="${colorHalo === PALETA_REFRI.caliente ? intensidadHalo : 0}"/>
      <g class="grupo-motas">${motasSvg}</g>
    </svg>`;

  const obj = objeto(capaFondo, svg, 960, 1560, { sombra: 0 });
  obj.poner({ x: 360, y: 640, op: 1 });
  const nodos = Array.from(obj.el.querySelectorAll('.mota-c'));
  const haloFrio = obj.el.querySelector('.halo-frio');
  const haloCalor = obj.el.querySelector('.halo-calor');

  return {
    obj,
    actualizar(
      t,
      { desplazamientoX = 0, op = 1, haloX = 360, haloY = 548, haloFrioOp = null, haloCalorOp = null } = {}
    ) {
      obj.poner({ x: 360 + desplazamientoX * 0.08, y: 640, op });
      if (haloFrio) {
        haloFrio.setAttribute('cx', haloX.toFixed(1));
        haloFrio.setAttribute('cy', haloY.toFixed(1));
        if (haloFrioOp !== null) haloFrio.setAttribute('opacity', lim(haloFrioOp, 0, 1.2).toFixed(2));
      }
      if (haloCalor) {
        haloCalor.setAttribute('cx', haloX.toFixed(1));
        haloCalor.setAttribute('cy', haloY.toFixed(1));
        if (haloCalorOp !== null) haloCalor.setAttribute('opacity', lim(haloCalorOp, 0, 1.2).toFixed(2));
      }
      for (let i = 0; i < nodos.length; i++) {
        const m = motas[i];
        const y = (((m.y0 - t * m.vel - 230) % 590) + 590) % 590 + 230;
        const x = m.x0 + Math.sin(t * 1.1 + m.fase) * 8;
        const o = 0.14 + 0.1 * Math.sin(t * 1.5 + m.fase);
        nodos[i].setAttribute('cx', x.toFixed(1));
        nodos[i].setAttribute('cy', y.toFixed(1));
        nodos[i].setAttribute('opacity', o.toFixed(2));
      }
    },
  };
}

/**
 * Refrigerador real 2.5D de dos puertas (+28 % presencia vertical, perspectiva 3/4 con cara lateral
 * sombreada con halftone, biseles metálicos, neblina cian de puerta y luz de rebote térmica trasera).
 */
export function dibujarRefriSolido(
  capaHeroe,
  { x = 360, y = 552, escala = 1.28, semilla = 101 } = {}
) {
  const uid = `ref_${semilla}`;
  const W = 440;
  const H = 560;

  let tubosRejilla = '';
  for (let i = 0; i < 8; i++) {
    const ty = 82 + i * 38;
    const xDer = i % 2 === 0 ? 306 : 310;
    tubosRejilla += `<path class="tubo-calor" d="M126 ${ty} L${xDer} ${ty}" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="6" stroke-linecap="round" opacity="0"/>`;
    if (i < 7) {
      const codoX = i % 2 === 0 ? 314 : 118;
      tubosRejilla += `<path d="M${i % 2 === 0 ? 306 : 126} ${ty} C${codoX} ${ty}, ${codoX} ${ty + 38}, ${i % 2 === 0 ? 306 : 126} ${ty + 38}" fill="none" stroke="#101319" stroke-width="10" stroke-linecap="round"/>`;
      tubosRejilla += `<path class="tubo-calor" d="M${i % 2 === 0 ? 306 : 126} ${ty} C${codoX} ${ty}, ${codoX} ${ty + 38}, ${i % 2 === 0 ? 306 : 126} ${ty + 38}" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="5.5" stroke-linecap="round" opacity="0"/>`;
    }
  }

  let ondasSvg = '';
  for (let i = 0; i < 6; i++) {
    const ox = 148 + i * 28;
    ondasSvg += `<path class="onda-calor" d="M${ox} 348 Q${ox - 10} 302 ${ox + 3} 254 Q${ox + 14} 206 ${ox - 2} 158" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="3.6" stroke-linecap="round" opacity="0"/>`;
  }

  const svg = `
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      <defs>
        <pattern id="${uid}_ht_lado" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="5" r="1.4" fill="#171C28"/>
        </pattern>
        <linearGradient id="${uid}_frente" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${PALETA_REFRI.aceroBrillo}"/>
          <stop offset="48%" stop-color="${PALETA_REFRI.aceroClaro}"/>
          <stop offset="100%" stop-color="${PALETA_REFRI.aceroOscuro}"/>
        </linearGradient>
        <linearGradient id="${uid}_lado" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${PALETA_REFRI.aceroOscuro}"/>
          <stop offset="100%" stop-color="#1B202C"/>
        </linearGradient>
        <linearGradient id="${uid}_manija" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${PALETA_REFRI.marfil}"/>
          <stop offset="55%" stop-color="${PALETA_REFRI.herraje}"/>
          <stop offset="100%" stop-color="#767D90"/>
        </linearGradient>
        <linearGradient id="${uid}_espalda" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#293040"/>
          <stop offset="100%" stop-color="#171B25"/>
        </linearGradient>
        <radialGradient id="${uid}_halo_calor" cx="50%" cy="44%" r="52%">
          <stop offset="0%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0.62"/>
          <stop offset="55%" stop-color="${PALETA_REFRI.calienteOscuro}" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${uid}_neblina_frio" cx="30%" cy="48%" r="52%">
          <stop offset="0%" stop-color="${PALETA_REFRI.hielo}" stop-opacity="0.62"/>
          <stop offset="65%" stop-color="${PALETA_REFRI.frio}" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="${PALETA_REFRI.frio}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${uid}_frio_int" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#25447A"/>
          <stop offset="100%" stop-color="#13203E"/>
        </linearGradient>
      </defs>

      <!-- Sombra de contacto firme en el piso -->
      <ellipse cx="220" cy="518" rx="154" ry="17" fill="#05070B" opacity="0.82"/>

      <!-- CARA TRASERA (espalda real + rejilla + luz de rebote naranja) -->
      <g class="cara-espalda" style="display:none; transform-origin: 220px 275px;">
        <ellipse class="halo-espalda" cx="220" cy="235" rx="172" ry="205" fill="url(#${uid}_halo_calor)" opacity="0"/>
        <rect x="112" y="498" width="24" height="16" rx="4" fill="#171A22" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
        <rect x="298" y="498" width="24" height="16" rx="4" fill="#171A22" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
        <!-- Chasis trasero -->
        <rect x="94" y="42" width="246" height="460" rx="14" fill="url(#${uid}_espalda)" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
        <rect x="110" y="58" width="214" height="330" rx="8" fill="#1B202C" stroke="#343C50" stroke-width="2"/>
        <rect x="110" y="58" width="214" height="330" rx="8" fill="url(#${uid}_ht_lado)" opacity="0.45"/>
        <!-- Soportes de rejilla -->
        <rect x="152" y="64" width="5" height="318" rx="2" fill="#525B73"/>
        <rect x="276" y="64" width="5" height="318" rx="2" fill="#525B73"/>
        <!-- Serpentín negro real -->
        <g class="rejilla-negra">
          ${Array.from({ length: 8 }, (_, i) => {
            const ty = 82 + i * 38;
            return `<line x1="126" y1="${ty}" x2="306" y2="${ty}" stroke="#0D1016" stroke-width="10.5" stroke-linecap="round"/>
                    <line x1="128" y1="${ty - 1.5}" x2="304" y2="${ty - 1.5}" stroke="#414961" stroke-width="2" stroke-linecap="round"/>`;
          }).join('')}
          ${tubosRejilla}
        </g>
        <!-- Nicho inferior abierto con domo del compresor -->
        <rect x="112" y="402" width="210" height="88" rx="10" fill="#0B0D13" stroke="#30384B" stroke-width="3"/>
        <ellipse cx="200" cy="456" rx="46" ry="30" fill="#181D29" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
        <path d="M172 442 Q196 428 224 440" fill="none" stroke="#5A637C" stroke-width="3" stroke-linecap="round"/>
        <path d="M242 446 C276 446, 282 420, 282 378" fill="none" stroke="${PALETA_REFRI.cobre}" stroke-width="5" stroke-linecap="round"/>
        <g class="ondas-espalda">${ondasSvg}</g>
      </g>

      <!-- CARA LATERAL 2.5D EN PERSPECTIVA CON HALFTONE Y BISEL -->
      <g class="cara-lado" style="transform-origin: 220px 275px;">
        <rect x="158" y="44" width="124" height="456" rx="10" fill="url(#${uid}_lado)" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
        <rect x="158" y="44" width="124" height="456" rx="10" fill="url(#${uid}_ht_lado)" opacity="0.52"/>
        <!-- Borde biselado frontal y asomo de serpentín trasero en vista de perfil -->
        <rect x="160" y="50" width="14" height="444" rx="4" fill="${PALETA_REFRI.aceroClaro}" opacity="0.55"/>
        <line x1="176" y1="202" x2="274" y2="202" stroke="#11141C" stroke-width="3.5"/>
        <rect x="276" y="74" width="8" height="304" rx="3" fill="${PALETA_REFRI.caliente}" opacity="0.45"/>
      </g>

      <!-- CARA FRONTAL DE DOS PUERTAS EN PERSPECTIVA 2.5D -->
      <g class="cara-frente" style="transform-origin: 220px 275px;">
        <!-- Flanco 3/4 lateral permanente visible en posado frontal (efecto volumen 2.5D real) -->
        <path class="flanco-34" d="M312 48 L346 58 C352 60,356 66,356 74 L356 476 C356 484,352 488,346 490 L312 486 Z"
          fill="#262C3B" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
        <path class="flanco-34-ht" d="M312 48 L346 58 C352 60,356 66,356 74 L356 476 C356 484,352 488,346 490 L312 486 Z"
          fill="url(#${uid}_ht_lado)" opacity="0.65"/>

        <!-- Patas y zócalo -->
        <rect x="108" y="496" width="24" height="16" rx="4" fill="#171A22" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
        <rect x="288" y="496" width="24" height="16" rx="4" fill="#171A22" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
        <rect x="92" y="482" width="234" height="18" rx="5" fill="#181C26" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>

        <!-- Cavidad fría y neblina cian al abrir puerta -->
        <g class="interior-puerta" opacity="0">
          <rect x="98" y="54" width="220" height="428" rx="12" fill="url(#${uid}_frio_int)" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
          <rect x="106" y="64" width="204" height="130" rx="8" fill="#213D70"/>
          <rect x="106" y="210" width="204" height="258" rx="8" fill="#192E56"/>
          <rect x="114" y="294" width="188" height="7" rx="3" fill="${PALETA_REFRI.hielo}" opacity="0.7"/>
          <rect x="114" y="382" width="188" height="7" rx="3" fill="${PALETA_REFRI.hielo}" opacity="0.7"/>
          <ellipse class="neblina-puerta" cx="150" cy="230" rx="130" ry="150" fill="url(#${uid}_neblina_frio)"/>
        </g>

        <!-- Puertas metálicas 2.5D con reflejo diagonal y manijas ergonómicas -->
        <g class="hojas-puerta" style="transform-origin: 324px 270px;">
          <rect x="90" y="42" width="238" height="444" rx="16" fill="url(#${uid}_frente)" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
          <!-- Brillo diagonal suave de acero cepillado -->
          <polygon points="104,52 178,52 114,474 96,474" fill="${PALETA_REFRI.marfil}" opacity="0.09"/>
          <line x1="94" y1="58" x2="94" y2="192" stroke="${PALETA_REFRI.marfil}" stroke-width="2" opacity="0.20"/>
          <line x1="94" y1="212" x2="94" y2="474" stroke="${PALETA_REFRI.marfil}" stroke-width="2" opacity="0.20"/>
          <!-- Sello empaque horizontal -->
          <rect x="92" y="194" width="234" height="13" fill="#11141B" stroke="${PALETA_REFRI.tinta}" stroke-width="2.5"/>
          <!-- Bisagras -->
          <rect x="316" y="62" width="12" height="16" rx="3" fill="#262C3A" stroke="${PALETA_REFRI.tinta}" stroke-width="2.5"/>
          <rect x="316" y="176" width="12" height="16" rx="3" fill="#262C3A" stroke="${PALETA_REFRI.tinta}" stroke-width="2.5"/>
          <rect x="316" y="454" width="12" height="16" rx="3" fill="#262C3A" stroke="${PALETA_REFRI.tinta}" stroke-width="2.5"/>
          <!-- Emblema sobrio sin texto -->
          <rect x="184" y="80" width="52" height="8" rx="4" fill="${PALETA_REFRI.marfil}" opacity="0.45"/>
          <!-- Manijas cromadas -->
          <rect x="114" y="92" width="15" height="78" rx="6.5" fill="url(#${uid}_manija)" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
          <line x1="119" y1="100" x2="119" y2="162" stroke="${PALETA_REFRI.marfil}" stroke-width="2.2" opacity="0.8"/>
          <rect x="114" y="228" width="15" height="164" rx="6.5" fill="url(#${uid}_manija)" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
          <line x1="119" y1="238" x2="119" y2="382" stroke="${PALETA_REFRI.marfil}" stroke-width="2.2" opacity="0.8"/>
        </g>
      </g>
    </svg>`;

  const obj = objeto(capaHeroe, svg, W, H, { sombra: 12, colorSombra: PALETA_REFRI.tinta });
  obj.poner({ x, y, s: escala, op: 1 });

  const caraFrente = obj.el.querySelector('.cara-frente');
  const caraLado = obj.el.querySelector('.cara-lado');
  const caraEspalda = obj.el.querySelector('.cara-espalda');
  const flanco34 = obj.el.querySelector('.flanco-34');
  const flanco34Ht = obj.el.querySelector('.flanco-34-ht');
  const hojasPuerta = obj.el.querySelector('.hojas-puerta');
  const interiorPuerta = obj.el.querySelector('.interior-puerta');
  const neblinaPuerta = obj.el.querySelector('.neblina-puerta');
  const haloEspalda = obj.el.querySelector('.halo-espalda');
  const tubosCalor = Array.from(obj.el.querySelectorAll('.tubo-calor'));
  const ondasCalor = Array.from(obj.el.querySelectorAll('.onda-calor'));

  return {
    obj,
    actualizar(
      t = 0,
      {
        x: px = x,
        y: py = y,
        s = escala,
        r = 0,
        op = 1,
        giro = 0,
        aperturaPuerta = 0,
        calorEspalda = 0,
      } = {}
    ) {
      obj.poner({ x: px, y: py, s, r, op });
      if (op <= 0.002) return;

      const g = lim(giro, 0, 1);
      if (g < 0.48) {
        const q = g / 0.48;
        const sxFrente = Math.max(0.04, Math.cos(q * Math.PI * 0.5));
        const sxLado = Math.sin(q * Math.PI * 0.5);
        const desfaseF = -28 * q;
        const desfaseL = 72 * (1 - sxLado * 0.72);
        caraFrente.style.display = 'block';
        caraFrente.style.transform = `translate(${desfaseF.toFixed(1)}px,0px) scaleX(${sxFrente.toFixed(3)})`;
        const opFlanco = lim(1 - q * 3.5, 0, 1).toFixed(2);
        if (flanco34) flanco34.setAttribute('opacity', opFlanco);
        if (flanco34Ht) flanco34Ht.setAttribute('opacity', (Number(opFlanco) * 0.65).toFixed(2));
        caraLado.style.display = q > 0.04 ? 'block' : 'none';
        caraLado.style.transform = `translate(${desfaseL.toFixed(1)}px,0px) scaleX(${Math.max(0.18, sxLado * 0.96).toFixed(3)})`;
        caraEspalda.style.display = 'none';
      } else {
        const q = (g - 0.48) / 0.52;
        const sxLado = Math.cos(q * Math.PI * 0.5);
        const sxEspalda = Math.max(0.04, Math.sin(q * Math.PI * 0.5));
        const desfaseL = -72 * q;
        const desfaseE = 24 * (1 - q);
        caraFrente.style.display = 'none';
        caraLado.style.display = q < 0.96 ? 'block' : 'none';
        caraLado.style.transform = `translate(${desfaseL.toFixed(1)}px,0px) scaleX(${Math.max(0.18, sxLado * 0.96).toFixed(3)})`;
        caraEspalda.style.display = 'block';
        caraEspalda.style.transform = `translate(${desfaseE.toFixed(1)}px,0px) scaleX(${sxEspalda.toFixed(3)})`;
      }

      const ap = lim(aperturaPuerta, 0, 1);
      if (interiorPuerta && hojasPuerta) {
        interiorPuerta.setAttribute('opacity', (ap > 0.02 ? 1 : 0).toString());
        if (neblinaPuerta) {
          neblinaPuerta.setAttribute('opacity', (ap * (0.75 + 0.25 * Math.sin(t * 4))).toFixed(2));
        }
        const scalePuerta = Math.max(0.14, Math.cos(ap * 1.28));
        hojasPuerta.style.transform = `scaleX(${scalePuerta.toFixed(3)})`;
      }

      const c = lim(calorEspalda, 0, 1.4);
      if (haloEspalda) haloEspalda.setAttribute('opacity', (c * 0.9).toFixed(2));
      for (const tb of tubosCalor) {
        tb.setAttribute('opacity', lim(c * 0.95, 0, 0.98).toFixed(2));
      }
      for (let i = 0; i < ondasCalor.length; i++) {
        const on = ondasCalor[i];
        const pulso = 0.5 + 0.5 * Math.sin(t * 5.2 + i * 1.15);
        const rise = ((t * 50 + i * 24) % 44) - 22;
        on.setAttribute('opacity', (c * pulso * 0.85).toFixed(2));
        on.setAttribute('transform', `translate(0 ${(-rise).toFixed(1)})`);
      }
    },
  };
}

/**
 * Capa de Rayos X alineada con `dibujarRefriSolido` (440×560, escala 1.28×) con halftone interno
 * y spotlight de foco único al 100 % vs 16 % en contexto.
 */
export function dibujarRefriRayosX(
  capaHeroe,
  { x = 360, y = 552, escala = 1.28, semilla = 201 } = {}
) {
  const uid = `rx_${semilla}`;
  const W = 440;
  const H = 560;

  let serpEvap = '';
  for (let i = 0; i < 4; i++) {
    const ey = 86 + i * 22;
    serpEvap += `<line x1="130" y1="${ey}" x2="270" y2="${ey}" stroke="${PALETA_REFRI.hielo}" stroke-width="8" stroke-linecap="round"/>`;
    if (i < 3) {
      const cx = i % 2 === 0 ? 278 : 122;
      const px = i % 2 === 0 ? 270 : 130;
      serpEvap += `<path d="M${px} ${ey} C${cx} ${ey}, ${cx} ${ey + 22}, ${px} ${ey + 22}" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="8" stroke-linecap="round"/>`;
    }
  }

  let serpCond = '';
  for (let i = 0; i < 8; i++) {
    const cy = 78 + i * 40;
    serpCond += `<line x1="316" y1="${cy}" x2="348" y2="${cy + 16}" stroke="${PALETA_REFRI.caliente}" stroke-width="6.5" stroke-linecap="round"/>`;
    if (i < 7) {
      serpCond += `<line x1="348" y1="${cy + 16}" x2="316" y2="${cy + 40}" stroke="${PALETA_REFRI.tibio}" stroke-width="6.5" stroke-linecap="round"/>`;
    }
  }

  const svg = `
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      <defs>
        <pattern id="${uid}_ht_rx" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="6" r="1.5" fill="${PALETA_REFRI.hielo}" fill-opacity="0.18"/>
        </pattern>
        <linearGradient id="${uid}_shell" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#293E66" stop-opacity="0.46"/>
          <stop offset="100%" stop-color="#141C2E" stop-opacity="0.28"/>
        </linearGradient>
        <radialGradient id="${uid}_plato" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0.65"/>
          <stop offset="100%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <ellipse cx="220" cy="518" rx="154" ry="17" fill="#05070B" opacity="0.72"/>

      <!-- Carcasa translúcida 2.5D con textura halftone -->
      <g class="rx-carcasa">
        <path d="M322 48 L352 58 L352 488 L322 486 Z" fill="#1E2D4C" fill-opacity="0.34" stroke="${PALETA_REFRI.hielo}" stroke-opacity="0.28" stroke-width="2.5"/>
        <rect x="90" y="42" width="238" height="444" rx="16" fill="url(#${uid}_shell)" stroke="${PALETA_REFRI.hielo}" stroke-opacity="0.44" stroke-width="3.2"/>
        <rect x="90" y="42" width="238" height="444" rx="16" fill="url(#${uid}_ht_rx)"/>
        <rect x="102" y="54" width="214" height="420" rx="10" fill="none" stroke="${PALETA_REFRI.marfilSombra}" stroke-opacity="0.24" stroke-width="2" stroke-dasharray="8 6"/>
        <line x1="94" y1="200" x2="324" y2="200" stroke="${PALETA_REFRI.marfilSombra}" stroke-opacity="0.28" stroke-width="3"/>
        <rect x="114" y="92" width="14" height="78" rx="6" fill="none" stroke="${PALETA_REFRI.marfilSombra}" stroke-opacity="0.24" stroke-width="2"/>
        <rect x="114" y="228" width="14" height="164" rx="6" fill="none" stroke="${PALETA_REFRI.marfilSombra}" stroke-opacity="0.24" stroke-width="2"/>
        <rect x="108" y="494" width="24" height="16" rx="4" fill="#171A22" opacity="0.6"/>
        <rect x="288" y="494" width="24" height="16" rx="4" fill="#171A22" opacity="0.6"/>
      </g>

      <!-- ZONA 1: Interior y comida tibia -->
      <g class="rx-interior" opacity="0.16">
        <rect x="112" y="216" width="194" height="202" rx="8" fill="${PALETA_REFRI.cavidadFria}" opacity="0.86"/>
        <rect x="122" y="352" width="174" height="6" rx="3" fill="${PALETA_REFRI.hielo}" opacity="0.58"/>
        <g class="rx-plato">
          <circle cx="208" cy="316" r="70" fill="url(#${uid}_plato)"/>
          <path d="M162 334 Q208 358 254 334 L242 350 L174 350 Z" fill="${PALETA_REFRI.marfil}" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
          <ellipse cx="208" cy="330" rx="42" ry="12" fill="${PALETA_REFRI.tibio}" stroke="${PALETA_REFRI.tinta}" stroke-width="3"/>
        </g>
        <g class="rx-calor-atrapado" opacity="0">
          <g class="flecha-calor">
            <path d="M174 304 Q152 268 140 240" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="6.5" stroke-linecap="round"/>
            <path d="M132 252 L139 235 L152 246" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <g class="flecha-calor">
            <path d="M208 300 L208 230" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="7" stroke-linecap="round"/>
            <path d="M198 244 L208 226 L218 244" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <g class="flecha-calor">
            <path d="M242 304 Q264 268 276 240" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="6.5" stroke-linecap="round"/>
            <path d="M264 246 L277 235 L284 252" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <path class="rebote-pared" d="M126 226 L142 238 L158 226" fill="none" stroke="${PALETA_REFRI.tecnico}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <path class="rebote-pared" d="M192 220 L208 232 L224 220" fill="none" stroke="${PALETA_REFRI.tecnico}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <path class="rebote-pared" d="M258 226 L274 238 L290 226" fill="none" stroke="${PALETA_REFRI.tecnico}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </g>

      <!-- ZONA 2: Evaporador detrás del congelador -->
      <g class="rx-evaporador" opacity="0.16">
        <rect x="114" y="62" width="180" height="124" rx="10" fill="#132A57" stroke="${PALETA_REFRI.hielo}" stroke-opacity="0.72" stroke-width="3"/>
        <g class="evap-tubos">${serpEvap}</g>
        <path class="evap-conducto-vacio" d="M130 86 L270 86 C278 86,278 108,270 108 L130 108 C122 108,122 130,130 130 L270 130 L270 156 L312 156"
          fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="7.5" stroke-dasharray="13 9" stroke-linecap="round" opacity="0"/>
      </g>

      <!-- ZONA 3: Compresor abajo atrás -->
      <g class="rx-compresor" opacity="0.16">
        <ellipse cx="272" cy="456" rx="42" ry="28" fill="#181D2B" stroke="${PALETA_REFRI.marfilSombra}" stroke-width="3.5"/>
        <path d="M248 446 Q272 434 294 444" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="2.5" stroke-linecap="round"/>
      </g>

      <!-- ZONA 4: Condensador trasero -->
      <g class="rx-condensador" opacity="0.16">
        <path d="M310 446 L316 78" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="5.5" stroke-linecap="round"/>
        ${serpCond}
      </g>

      <!-- ZONA 5: Tubo capilar espiral -->
      <g class="rx-capilar" opacity="0.16">
        <path d="M316 398 C296 384, 298 352, 308 334 C316 320, 296 308, 304 294 L278 152"
          fill="none" stroke="${PALETA_REFRI.cobre}" stroke-width="4" stroke-linecap="round"/>
      </g>

      <!-- ZONA 6: Ciclo completo -->
      <g class="rx-ciclo" opacity="0">
        <path d="M130 154 L130 436 L224 454" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="4" stroke-dasharray="12 10" stroke-linecap="round"/>
      </g>
    </svg>`;

  const obj = objeto(capaHeroe, svg, W, H, { sombra: 0 });
  obj.poner({ x, y, s: escala, op: 0 });

  const capas = {
    carcasa: obj.el.querySelector('.rx-carcasa'),
    interior: obj.el.querySelector('.rx-interior'),
    evaporador: obj.el.querySelector('.rx-evaporador'),
    compresor: obj.el.querySelector('.rx-compresor'),
    condensador: obj.el.querySelector('.rx-condensador'),
    capilar: obj.el.querySelector('.rx-capilar'),
    ciclo: obj.el.querySelector('.rx-ciclo'),
  };
  const plato = obj.el.querySelector('.rx-plato');
  const calorAtrapado = obj.el.querySelector('.rx-calor-atrapado');
  const rebotes = Array.from(obj.el.querySelectorAll('.rebote-pared'));
  const flechasCalor = Array.from(obj.el.querySelectorAll('.flecha-calor'));
  const evapTubos = obj.el.querySelector('.evap-tubos');
  const conductoVacio = obj.el.querySelector('.evap-conducto-vacio');

  const inst = {
    obj,
    capas,
    actualizar(
      t = 0,
      {
        x: px = x,
        y: py = y,
        s = escala,
        r = 0,
        op = 1,
        zona = 'ninguno',
        intensidadFoco = 1,
        platoOp = 1,
        calorInterior = 0,
        rebote = 0,
        conductoVacioOp = 0,
        evapLlenoOp = 1,
      } = {}
    ) {
      obj.poner({ x: px, y: py, s, r, op });
      if (op <= 0.002) return;

      aplicarFocoZona(inst, zona, intensidadFoco);

      if (plato) plato.setAttribute('opacity', lim(platoOp, 0, 1).toFixed(2));
      if (calorAtrapado) {
        calorAtrapado.setAttribute('opacity', lim(calorInterior, 0, 1).toFixed(2));
        for (let i = 0; i < flechasCalor.length; i++) {
          const fl = flechasCalor[i];
          const pul = Math.sin(t * 6.5 + i * 1.1) * 4;
          fl.setAttribute('transform', `translate(0 ${pul.toFixed(1)})`);
        }
        for (let i = 0; i < rebotes.length; i++) {
          const rb = rebotes[i];
          const vib = Math.sin(t * 14 + i * 2) * 3 * rebote;
          rb.setAttribute('opacity', lim(rebote, 0, 1).toFixed(2));
          rb.setAttribute('transform', `translate(${vib.toFixed(1)} ${(-Math.abs(vib)).toFixed(1)})`);
        }
      }
      if (evapTubos) evapTubos.setAttribute('opacity', lim(evapLlenoOp, 0, 1).toFixed(2));
      if (conductoVacio) {
        const pul = 0.7 + 0.3 * Math.sin(t * 5.2);
        conductoVacio.setAttribute('opacity', (lim(conductoVacioOp, 0, 1) * pul).toFixed(2));
        conductoVacio.setAttribute('stroke-dashoffset', (-(t * 48)).toFixed(1));
      }
    },
  };
  return inst;
}

/** Spotlight de foco único: destaca el protagonista al 100 % y atenúa el resto al 16 %. */
export function aplicarFocoZona(rx, zona = 'ninguno', intensidadFoco = 1) {
  if (!rx || !rx.capas) return;
  const f = lim(intensidadFoco, 0.2, 1);
  const bg = 0.16;
  const mapa = {
    ninguno: { interior: bg, evaporador: bg, compresor: bg, condensador: bg, capilar: bg, ciclo: 0 },
    interior: { interior: 1.0 * f, evaporador: bg, compresor: bg, condensador: bg, capilar: bg, ciclo: 0 },
    evaporador: { interior: 0.2, evaporador: 1.0 * f, compresor: bg, condensador: bg, capilar: bg, ciclo: 0 },
    compresor: { interior: bg, evaporador: bg, compresor: 1.0 * f, condensador: bg, capilar: bg, ciclo: 0 },
    condensador: { interior: bg, evaporador: bg, compresor: bg, condensador: 1.0 * f, capilar: bg, ciclo: 0 },
    capilar: { interior: bg, evaporador: bg, compresor: bg, condensador: bg, capilar: 1.0 * f, ciclo: 0 },
    ciclo: { interior: 0.25, evaporador: 0.95, compresor: 0.95, condensador: 0.95, capilar: 0.95, ciclo: 0.9 },
  };
  const cfg = mapa[zona] || mapa.ninguno;
  for (const [k, opVal] of Object.entries(cfg)) {
    if (rx.capas[k]) rx.capas[k].setAttribute('opacity', Number(opVal).toFixed(2));
  }
}

/** Mano editorial con borde de luz térmica reflejada para contacto/retirada (`beat_01`). */
export function dibujarManoTermica(
  capaHeroe,
  { x = 520, y = 555, escala = 1.12, semilla = 301 } = {}
) {
  const uid = `mano_${semilla}`;
  const W = 280;
  const H = 210;
  const svg = `
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      <defs>
        <linearGradient id="${uid}_piel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#E3B198"/>
          <stop offset="100%" stop-color="#BF866C"/>
        </linearGradient>
        <radialGradient id="${uid}_quemazon" cx="16%" cy="50%" r="52%">
          <stop offset="0%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0.88"/>
          <stop offset="100%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <path d="M178 94 L274 82 L278 152 L176 142 Z" fill="#2E384D" stroke="${PALETA_REFRI.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <line x1="186" y1="90" x2="184" y2="144" stroke="${PALETA_REFRI.marfil}" stroke-width="4.5" opacity="0.78"/>
      <path d="M178 92 C146 80, 120 72, 96 68 C84 66, 80 80, 92 86 L116 92
               L54 88 C40 88, 38 102, 52 104 L110 108
               L44 110 C30 112, 30 126, 46 126 L110 124
               L56 130 C44 132, 44 144, 58 144 L116 138
               C132 146, 158 146, 178 138 Z"
        fill="url(#${uid}_piel)" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
      <!-- Luz de rebote cálida en el borde izquierdo de los dedos -->
      <path class="luz-borde-mano"
        d="M54 89 C40 89, 38 102, 52 104 M44 111 C30 113, 30 126, 46 126 M56 131 C44 133, 44 144, 58 144"
        fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="4" stroke-linecap="round" opacity="0"/>
      <ellipse class="mano-calor" cx="74" cy="114" rx="50" ry="36" fill="url(#${uid}_quemazon)" opacity="0"/>
      <g class="lineas-susto" opacity="0" stroke="${PALETA_REFRI.tecnico}" stroke-width="4.5" stroke-linecap="round">
        <line x1="18" y1="68" x2="40" y2="80"/>
        <line x1="10" y1="112" x2="32" y2="112"/>
        <line x1="18" y1="154" x2="40" y2="142"/>
      </g>
    </svg>`;

  const obj = objeto(capaHeroe, svg, W, H, { sombra: 10, colorSombra: PALETA_REFRI.tinta });
  obj.poner({ x, y, s: escala, op: 0 });
  const rubor = obj.el.querySelector('.mano-calor');
  const luzBorde = obj.el.querySelector('.luz-borde-mano');
  const susto = obj.el.querySelector('.lineas-susto');

  return {
    obj,
    actualizar({ x: px = x, y: py = y, s = escala, r = 0, op = 1, calor = 0, sustoOp = 0 } = {}) {
      obj.poner({ x: px, y: py, s, r, op });
      if (op <= 0.002) return;
      const c = lim(calor, 0, 1);
      if (rubor) rubor.setAttribute('opacity', c.toFixed(2));
      if (luzBorde) luzBorde.setAttribute('opacity', lim(c * 1.15, 0, 1).toFixed(2));
      if (susto) susto.setAttribute('opacity', lim(sustoOp, 0, 1).toFixed(2));
    },
  };
}

/**
 * Etiqueta térmica editorial integrada a la escena (`+55 °C`, `-18 °C`),
 * sin cajita HUD: tipografía grande de alto contraste con trazo marcador y línea guía.
 */
export function dibujarCotaTermica(
  capaHeroe,
  { texto = '+55 °C', color = PALETA_REFRI.caliente, x = 480, y = 400, dirLinea = 'izq', fs = 42 } = {}
) {
  const W = 240;
  const H = 84;
  const linea =
    dirLinea === 'izq'
      ? `<line x1="6" y1="42" x2="42" y2="42" stroke="${color}" stroke-width="4" stroke-linecap="round"/>
         <circle cx="6" cy="42" r="5" fill="${color}" stroke="${PALETA_REFRI.tinta}" stroke-width="2.5"/>`
      : dirLinea === 'der'
        ? `<line x1="198" y1="42" x2="234" y2="42" stroke="${color}" stroke-width="4" stroke-linecap="round"/>
           <circle cx="234" cy="42" r="5" fill="${color}" stroke="${PALETA_REFRI.tinta}" stroke-width="2.5"/>`
        : '';

  const svg = `
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      ${linea}
      <text x="120" y="56" text-anchor="middle"
        font-family="Montserrat, sans-serif" font-weight="900" font-size="${fs}"
        fill="${color}" stroke="${PALETA_REFRI.tinta}" stroke-width="7" paint-order="stroke fill">${texto}</text>
    </svg>`;

  const obj = objeto(capaHeroe, svg, W, H, { sombra: 6, colorSombra: PALETA_REFRI.tinta });
  obj.poner({ x, y, op: 0 });
  return obj;
}
