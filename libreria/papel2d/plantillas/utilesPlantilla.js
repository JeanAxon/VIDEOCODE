// Utilidades compartidas de las plantillas declarativas (@libreria/papel2d/plantillas/utilesPlantilla.js).
// Resolución de tiempos/palabras, fábrica de props (12 existentes + 3 ligeros) y animaciones de entrada.
import { C, FUENTE, objeto } from '../papel2d.js';
import { ease, lim, mezcla, tramo, llegadaConPeso, respirarSutil } from '../fx2d.js';
import * as Comp from '../componentes.js';
import * as PropsFabrica from '../propsFabrica.js';
import { PROPS_FABRICA } from '../catalogoFabrica.js';
import { ZONA_SEGURA, validarCajaSegura } from '@libreria/zonaSegura.js';

/**
 * Resuelve un especificador temporal declarativo a segundos dentro del beat:
 * - `{ palabra: "nevera", ocurrencia?: 1, desfase?: 0, fraccion?: 0.5 }`
 * - `{ en: "inicio" | "bomba" | "medio" | "final", desfase?: 0 }`
 * - `{ fraccion: 0.45 }` o `{ seg: 2.1 }` o número directo.
 */
export function resolverTiempoEvento(
  evento,
  { sincro = null, duracion = 6, tBomba = null, respaldoFraccion = 0.5 } = {}
) {
  const dur = Number.isFinite(Number(duracion)) && Number(duracion) > 0 ? Number(duracion) : 6;
  const tb = Number.isFinite(Number(tBomba)) ? Number(tBomba) : dur * 0.55;

  if (typeof evento === 'number' && Number.isFinite(evento)) {
    return lim(evento, 0, dur);
  }
  if (!evento || typeof evento !== 'object') {
    return lim(dur * respaldoFraccion, 0, dur);
  }

  const desfase = Number.isFinite(Number(evento.desfase)) ? Number(evento.desfase) : 0;

  if (typeof evento.palabra === 'string' && evento.palabra.trim()) {
    const occRaw = Number(evento.ocurrencia);
    // Convención amigable en escenas/1: ocurrencia 1-based (1 = primera); 0 también se acepta como primera.
    const idxOcc = Number.isFinite(occRaw) && occRaw >= 1 ? Math.floor(occRaw - 1) : 0;
    if (sincro && typeof sincro.palabra === 'function') {
      const res = sincro.palabra(evento.palabra.trim(), idxOcc);
      if (res && res.encontrada && Number.isFinite(res.t0)) {
        return lim(res.t0 + desfase, 0, dur);
      }
    }
    if (Number.isFinite(Number(evento.fraccion))) {
      return lim(dur * Number(evento.fraccion) + desfase, 0, dur);
    }
    return lim(tb + desfase, 0, dur);
  }

  if (typeof evento.en === 'string') {
    const clave = evento.en.trim().toLowerCase();
    const mapa = {
      inicio: Math.min(0.18, dur * 0.04),
      bomba: tb,
      medio: dur * 0.5,
      final: Math.max(0.2, dur - 0.65),
    };
    const base = mapa[clave] ?? tb;
    return lim(base + desfase, 0, dur);
  }

  if (Number.isFinite(Number(evento.seg))) {
    return lim(Number(evento.seg) + desfase, 0, dur);
  }

  if (Number.isFinite(Number(evento.fraccion))) {
    return lim(dur * Number(evento.fraccion) + desfase, 0, dur);
  }

  return lim(dur * respaldoFraccion + desfase, 0, dur);
}

/** 3 props SVG ligeros propios del Modo Fábrica (`escudo`, `enchufe`, `alerta`). */
export function crearEscudo(padre, { color = C.verde, texto = '' } = {}) {
  const html = `<svg width="220" height="250" viewBox="0 0 220 250" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M110 10 L204 46 V122 C204 184 156 226 110 242 C64 226 16 184 16 122 V46 Z" fill="${color}" stroke="${C.tinta}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M110 32 L182 60 V120 C182 170 144 204 110 218 C76 204 38 170 38 120 V60 Z" fill="rgba(255,255,255,0.20)"/>
    ${
      texto
        ? `<text x="110" y="138" text-anchor="middle" font-size="30" font-weight="900" fill="#FFFFFF">${texto}</text>`
        : `<path d="M74 126 L100 152 L148 98" fill="none" stroke="#FFFFFF" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`
    }
  </svg>`;
  return objeto(padre, html, 220, 250, { sombra: 7 });
}

export function crearEnchufe(padre, { color = C.naranja } = {}) {
  const html = `<svg width="200" height="210" viewBox="0 0 200 210" style="display:block;overflow:visible">
    <rect x="64" y="10" width="22" height="58" rx="9" fill="#E2E8F0" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="114" y="10" width="22" height="58" rx="9" fill="#E2E8F0" stroke="${C.tinta}" stroke-width="7"/>
    <path d="M36 62 H164 V116 A54 54 0 0 1 110 170 H90 A54 54 0 0 1 36 116 Z" fill="${color}" stroke="${C.tinta}" stroke-width="8" stroke-linejoin="round"/>
    <rect x="82" y="168" width="36" height="34" rx="10" fill="${C.tinta}"/>
    <circle cx="100" cy="112" r="18" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
  </svg>`;
  return objeto(padre, html, 200, 210, { sombra: 7 });
}

export function crearAlertaTriangulo(padre, { color = C.rojo } = {}) {
  const html = `<svg width="220" height="200" viewBox="0 0 220 200" style="display:block;overflow:visible">
    <path d="M110 14 L206 184 Q210 192 200 192 H20 Q10 192 14 184 Z" fill="${color}" stroke="${C.tinta}" stroke-width="8" stroke-linejoin="round"/>
    <rect x="99" y="64" width="22" height="68" rx="11" fill="#FFFFFF"/>
    <circle cx="110" cy="156" r="13" fill="#FFFFFF"/>
  </svg>`;
  return objeto(padre, html, 220, 200, { sombra: 7 });
}

const FABRICAS_PROPIAS = {
  crearEscudo,
  crearEnchufe,
  crearAlertaTriangulo,
};

/**
 * Instancia cualquiera de los props del catálogo `PROPS_FABRICA` por nombre declarativo.
 */
export function crearPropFabrica(padre, tipo = 'documento', opciones = {}, paleta = null) {
  const clave = typeof tipo === 'string' && PROPS_FABRICA[tipo] ? tipo : 'documento';
  const def = PROPS_FABRICA[clave];
  const opts = { ...(opciones || {}), paleta };
  if (!opts.color && paleta) {
    if (clave === 'candado' || clave === 'candado_articulado' || clave === 'sello' || clave === 'alerta' || clave === 'pin') {
      opts.color = paleta.alerta;
    } else if (clave === 'billete' || clave === 'escudo' || clave === 'barra_limite') {
      opts.color = paleta.exito;
    } else if (def.origen !== 'propsFabrica') {
      opts.color = paleta.acento;
    }
  }
  if (def.origen === 'componentes' && typeof Comp[def.fabrica] === 'function') {
    return Comp[def.fabrica](padre, opts);
  }
  if (def.origen === 'propsFabrica' && typeof PropsFabrica[def.fabrica] === 'function') {
    return PropsFabrica[def.fabrica](padre, opts);
  }
  if (def.origen === 'fabrica' && typeof FABRICAS_PROPIAS[def.fabrica] === 'function') {
    return FABRICAS_PROPIAS[def.fabrica](padre, opts);
  }
  return Comp.crearDocumento(padre, opts);
}

/**
 * Crea una cápsula/etiqueta editorial legible con sombra dura, segura para `ZONA_SEGURA`.
 */
export function crearEtiquetaCapsula(
  padre,
  texto = '',
  { fondo = C.tinta, color = '#FFFFFF', borde = C.tinta, fs = 24, anchoMax = 540 } = {}
) {
  const largo = String(texto || '').trim();
  const ancho = Math.min(anchoMax, Math.max(180, Math.round(largo.length * fs * 0.66 + 44)));
  const alto = Math.round(fs * 1.9 + 14);
  const html = `<div style="width:${ancho}px;height:${alto}px;box-sizing:border-box;background:${fondo};color:${color};border:5px solid ${borde};border-radius:18px;display:flex;align-items:center;justify-content:center;padding:0 18px;font-family:${FUENTE};font-size:${fs}px;font-weight:900;letter-spacing:0.03em;text-align:center;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${largo}</div>`;
  return objeto(padre, html, ancho, alto, { sombra: 6, colorSombra: C.tinta });
}

/**
 * Aplica una entrada determinista (`ANIMACIONES_ENTRADA`) + respiración viva en Fase C.
 */
export function aplicarEntradaDeclarativa(
  obj,
  t,
  tIni = 0.08,
  {
    animacion = 'peso',
    durEntrada = 0.48,
    x = 360,
    y = 560,
    escala = 1,
    rot = 0,
    respirar = true,
    ampRespirar = 5,
    visibleDesdeCero = false,
    banda = 'heroe',
  } = {}
) {
  if (!obj || typeof obj.poner !== 'function') return;
  const seguro = validarCajaSegura({
    x,
    y,
    ancho: (obj.w || 180) * escala,
    alto: (obj.h || 180) * escala,
    banda,
    clave: 'fabrica:entrada',
  });
  const cx = seguro.x;
  const cy = seguro.y;

  const qRaw = visibleDesdeCero ? 1 : tramo(t, tIni, tIni + durEntrada, ease.lineal);
  const op = visibleDesdeCero ? 1 : tramo(t, tIni, tIni + Math.min(0.16, durEntrada * 0.4), ease.out);
  const resp = respirar ? respirarSutil(t, 2.6, ampRespirar) : 0;

  if (op <= 0.002) {
    obj.poner({ op: 0 });
    return;
  }

  let px = cx;
  let py = cy + resp;
  let s = escala;
  let r = rot;

  if (!visibleDesdeCero) {
    if (animacion === 'peso') {
      const q = llegadaConPeso(qRaw, 0.14);
      py = mezcla(cy + 84, cy, q) + resp;
      s = mezcla(escala * 0.72, escala, q);
    } else if (animacion === 'escala') {
      const q = ease.back(qRaw);
      s = mezcla(escala * 0.3, escala, q);
    } else if (animacion === 'deslizar_izq') {
      const q = ease.out(qRaw);
      px = mezcla(cx - 220, cx, q);
    } else if (animacion === 'deslizar_der') {
      const q = ease.out(qRaw);
      px = mezcla(cx + 220, cx, q);
    } else if (animacion === 'subir') {
      const q = ease.out(qRaw);
      py = mezcla(cy + 140, cy, q) + resp;
    } else {
      // 'aparecer'
      const q = ease.out(qRaw);
      s = mezcla(escala * 0.94, escala, q);
    }
  } else {
    // Micro-respiración y pulso sutil desde Frame 0
    s = escala * (1 + respirarSutil(t, 3.0, 0.015));
  }

  obj.poner({ x: px, y: py, s, r, op });
}

export { ZONA_SEGURA };
