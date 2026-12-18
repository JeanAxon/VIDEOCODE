// escenaBeat.js â€” escena Papel 2D kinÃ©tica reutilizable para beats de construir_terreno_suegros.
// Crea el ELEMENTO NOMBRADO en el guion (no tarjeta genÃ©rica), 4 capas pobladas, FX de pantalla,
// y 3 fases reales deterministas (A entrada, B transformaciÃ³n en tBomba + crearFXPantalla, C vida
// continua hasta `duracion`), sincronizable con ANCLAS (`sincro`). Sin Math.random/Date.now.
import { tramo, mezcla, ease } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import {
  C,
  poblarFondoObra,
  crearMotas,
  crearFlash,
  crearImpacto,
  svgObj,
  pieza,
  clamp01,
} from './ladrillos_base.js';
import { crearEtiqueta } from './ladrillos_props.js';

/**
 * @param {*} capas capas { fondo, medio, heroe, frente }
 * @param {object} opciones
 * @param {number} opciones.numero nÃºmero de beat
 * @param {(padre:*)=>*} [opciones.prop] crea el elemento propio en capas.heroe (ladrillos_props / svgObj)
 * @param {string} [opciones.etiqueta] etiqueta textual del elemento (de `guion.bomba`)
 * @param {number} [opciones.semilla]
 * @param {string} [opciones.tono] tono de `poblarFondoObra`
 * @param {string} [opciones.xHeroe] posiciÃ³n base
 */
export function construirEscena(capas, { numero = 1, prop = null, etiqueta = '', semilla = 1, tono = 'claro' } = {}) {
  // capas.fondo + capas.medio + capas.frente poblados (4 capas activas)
  const fondo = poblarFondoObra(capas, { tono, ySuelo: 806, motas: { n: 8, semilla } });

  // ELEMENTO NOMBRADO en el guion, propio del beat, en capas.heroe
  let elemento = null;
  if (typeof prop === 'function') {
    elemento = prop(capas.heroe);
  } else {
    // fallback: elemento propio SVG con la palabra bomba del guion
    elemento = svgObj(
      capas.heroe,
      220,
      120,
      `<rect x="6" y="14" width="208" height="92" rx="10" fill="${C.cremaPlano}" stroke="${C.tinta}" stroke-width="5"/>` +
        `<text x="110" y="78" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="34" fill="${C.tinta}">${escapar(
          etiqueta || 'Â·'
        )}</text>`,
      { sombra: 6 }
    );
  }
  if (elemento && !elemento.poner) elemento = pieza(elemento, 0, 0);

  const etiquetaNodo = etiqueta ? crearEtiqueta(capas.heroe, etiqueta, { fs: 26, fondo: C.rojo, color: C.blanco }) : null;

  // capas.frente: partÃ­culas + FX
  const motas = crearMotas(capas.frente, 9, { semilla });
  const flash = crearFlash(capas.frente, C.blanco);
  const impacto = crearImpacto(capas.frente, { color: C.amarillo, chispas: [C.amarillo, C.blanco, C.terracota], n: 10 });
  const fx = crearFXPantalla(capas.frente, {}); // crearFXPantalla (zIndex 5600)

  return { fondo, elemento, etiquetaNodo, motas, flash, impacto, fx, numero, semilla };
}

function escapar(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Animación 3 fases determinista. Nunca congela 50/75/92%. */
export function animarEscena(o, t, { tBomba = 1.2, duracion = 4, x = 360, y = 560, sfxTiempo = null } = {}) {
  if (!o) return;
  const dur = Number.isFinite(duracion) && duracion > 0 ? duracion : 4;
  const tb = Number.isFinite(tBomba) ? tBomba : dur * 0.4;

  const ent = ease.out(tramo(t, 0, 0.5, ease.lineal));                 // Fase A entrada viva
  const bomba = ease.out(tramo(t, tb, tb + 0.55, ease.lineal));         // Fase B transformación en tBomba
  const faseC = tramo(t, Math.max(0.6, tb + 0.55), Math.max(0.7, dur), ease.inOut); // Fase C hasta duracion
  const respira = 0.5 + 0.5 * Math.sin(t * 1.8 + (o.semilla || 1));
  const deriva = Math.sin(t * 0.6 + faseC * 2.2) * (0.03 + 0.03 * faseC);

  if (o.fondo && typeof o.fondo.actualizar === 'function') o.fondo.actualizar(t);
  if (o.motas && typeof o.motas.poner === 'function') o.motas.poner(t);

  const escala = mezcla(0.86, 1, ent) * (1 + 0.06 * bomba) * (1 + 0.045 * respira) * (1 + deriva);
  const dy = mezcla(40, 0, ent) - 10 * bomba + Math.sin(t * 1.5 + (o.semilla || 1)) * 6;
  if (o.elemento && typeof o.elemento.poner === 'function') {
    o.elemento.poner({ x, y: y + dy, s: escala, r: Math.sin(t * 1.1 + (o.semilla || 1)) * 2.5, op: clamp01(ent * 1.2) });
  }
  if (o.etiquetaNodo && typeof o.etiquetaNodo.poner === 'function') {
    const q = ease.back(tramo(t, tb - 0.15, tb + 0.35, ease.lineal));
    o.etiquetaNodo.poner({
      x,
      y: y - 120 - 14 * bomba + Math.sin(t * 2 + 1) * 3,
      s: Math.max(0.01, mezcla(0.6, 1, q)) * (1 + 0.05 * respira),
      r: -3 + 4 * bomba,
      op: clamp01(q) * (1 - 0.15 * Math.sin(t * 3)),
    });
  }
  if (o.fx && typeof o.fx.flash === 'function') {
    o.fx.flash(tramo(t, tb - 0.05, tb + 0.1, ease.lineal), { intensidad: 0.4 + 0.1 * bomba });
  }
  void sfxTiempo;
  return { ent, bomba, faseC, respira, deriva, escala };
}
