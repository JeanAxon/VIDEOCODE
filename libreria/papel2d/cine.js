// Kit de Dirección Cinematográfica y Multi-Plano para Papel 2D (@libreria/papel2d/cine.js).
// Permite componer beats narrativos con corte seco entre micro-planos (PG, PM, POV, PR),
// escenarios habitables con profundidad, personajes articulados y reacciones humanas sin letreros See-Say.
import { C } from './papel2d.js';
import { tramo, ease, mezcla } from './fx2d.js';
import { componerBeatPapel2D } from './compositor.js';
import { crearAtmosferaEscena, aplicarProfundidadCapas } from './acabado2d.js';
import { asegurarSVG, svgEl, posicionarGrupo, textoSvg } from './svgPapel.js';
import {
  ROLES_PERSONAJE_CINE,
  EXPRESIONES_PERSONAJE_CINE,
  resolverIK2Huesos,
  crearPersonajeCine,
} from './personajeCine.js';
import { crearMesaCine, ESTILOS_MESA_CINE } from './escenariosCine.js';

export {
  ROLES_PERSONAJE_CINE,
  EXPRESIONES_PERSONAJE_CINE,
  resolverIK2Huesos,
  crearPersonajeCine,
  crearMesaCine,
  ESTILOS_MESA_CINE,
};

const CAPAS_ORDEN = ['fondo', 'medio', 'heroe', 'frente'];
const PARALLAX_CAPA = { fondo: 0.35, medio: 0.72, heroe: 1.0, frente: 1.38 };
const VERTIGO_CAPA = { fondo: 1.35, medio: 0.45, heroe: -0.35, frente: -0.85 };
const PERFIL_DOF_CINE = {
  ninguno: { fondo: 0, medio: 0, heroe: 0, frente: 0 },
  heroe: { fondo: 2.8, medio: 0.9, heroe: 0, frente: 2.6 },
  medio: { fondo: 2.2, medio: 0, heroe: 1.8, frente: 3.0 },
  fondo: { fondo: 0, medio: 1.5, heroe: 3.2, frente: 3.8 },
  frente: { fondo: 3.6, medio: 2.4, heroe: 1.8, frente: 0 },
};

/**
 * Escalas reales por tipo de plano cinematográfico en modo cine (720×1280).
 * Destraba la limitación heredada de `zoom <= 1.12` del compositor de tarjetas.
 */
export const ESCALAS_PLANO_CINE = Object.freeze({
  PG: Object.freeze([0.95, 1.05]),
  PM: Object.freeze([1.15, 1.25]),
  PP: Object.freeze([1.45, 1.65]),
  PD: Object.freeze([1.55, 1.85]),
  PR: Object.freeze([1.32, 1.46]),
  OTS: Object.freeze([1.18, 1.28]),
  POV: Object.freeze([1.04, 1.18]),
});

const _advertenciasContratoCine = new Set();

function advertirContratoCine(clave, mensaje) {
  if (_advertenciasContratoCine.has(clave)) return;
  _advertenciasContratoCine.add(clave);
  if (typeof console !== 'undefined' && typeof console.error === 'function') {
    console.error(`[cine.js] ${mensaje}`);
  }
}

function resolverEscalaPorTipoPlano(tipoPlano, fallback = [1.0, 1.08]) {
  if (!tipoPlano) return fallback;
  const clave = String(tipoPlano).trim().toUpperCase();
  return ESCALAS_PLANO_CINE[clave] || fallback;
}

function clamp(v, a = 0, b = 1) {
  return Math.max(a, Math.min(b, v));
}

function crearContenedorPlano(capa, idPlano) {
  const div = document.createElement('div');
  div.dataset.vcPlano = idPlano;
  Object.assign(div.style, {
    position: 'absolute',
    inset: '0',
    width: '720px',
    height: '1280px',
    pointerEvents: 'none',
    transformOrigin: '360px 640px',
    willChange: 'transform',
    display: 'none',
  });
  capa.appendChild(div);
  return div;
}

/**
 * Calcula la transformación de cámara cinematográfica para un micro-plano.
 * Modos soportados:
 * 'dolly', 'povPaso', 'camaraEnMano', 'pushIn', 'tracking', 'holandes',
 * 'dollyZoom', 'whipPan', 'revealVertical', 'ots', 'estatico'.
 */
function evaluarCamaraPlano(cfg, tPlano, durPlano, pPlano, tipoPlano = null) {
  if (!cfg || cfg === false) {
    const zBase = tipoPlano ? resolverEscalaPorTipoPlano(tipoPlano, [1, 1])[0] : 1;
    return { x: 0, y: 0, zoom: zBase, rot: 0, vertigo: 0, orig: [360, 560], rackBlur: null };
  }
  const modo = cfg.modo || 'dolly';
  const orig = Array.isArray(cfg.orig) && cfg.orig.length === 2 ? cfg.orig : [360, 560];
  const escalaDefault = resolverEscalaPorTipoPlano(tipoPlano, [1.0, 1.08]);
  let x = 0;
  let y = 0;
  let zoom = escalaDefault[0];
  let rot = 0;
  let vertigo = 0;

  if (modo === 'dolly') {
    const z0 = cfg.zoom?.[0] ?? escalaDefault[0];
    const z1 = cfg.zoom?.[1] ?? escalaDefault[1];
    zoom = mezcla(z0, z1, ease.inOut(pPlano));
    x = mezcla(cfg.x?.[0] ?? 0, cfg.x?.[1] ?? 0, ease.inOut(pPlano));
    y = mezcla(cfg.y?.[0] ?? 0, cfg.y?.[1] ?? 0, ease.inOut(pPlano));
  } else if (modo === 'povPaso') {
    const z0 = cfg.zoom?.[0] ?? resolverEscalaPorTipoPlano(tipoPlano, ESCALAS_PLANO_CINE.POV)[0];
    const z1 = cfg.zoom?.[1] ?? resolverEscalaPorTipoPlano(tipoPlano, ESCALAS_PLANO_CINE.POV)[1];
    const pasos = cfg.pasos ?? 3.2;
    const amp = cfg.amplitud ?? 10;
    zoom = mezcla(z0, z1, ease.inOut(pPlano));
    y = Math.abs(Math.sin(tPlano * Math.PI * pasos)) * amp - amp * 0.5;
    x = Math.sin(tPlano * Math.PI * pasos * 0.5) * (amp * 0.65);
    rot = Math.sin(tPlano * Math.PI * pasos * 0.5) * 0.85;
  } else if (modo === 'camaraEnMano') {
    const intensidad = cfg.intensidad ?? 5;
    const z0 = cfg.zoom?.[0] ?? escalaDefault[0];
    const z1 = cfg.zoom?.[1] ?? escalaDefault[1];
    zoom = mezcla(z0, z1, pPlano);
    x = (Math.sin(tPlano * 19.3) * 0.6 + Math.cos(tPlano * 11.7) * 0.4) * intensidad;
    y = (Math.cos(tPlano * 16.1) * 0.6 + Math.sin(tPlano * 9.3) * 0.4) * intensidad;
    rot = Math.sin(tPlano * 13.7) * (intensidad * 0.18);
  } else if (modo === 'pushIn') {
    const z0 = cfg.zoom?.[0] ?? escalaDefault[0];
    const z1 = cfg.zoom?.[1] ?? Math.max(escalaDefault[1], z0 + 0.12);
    zoom = mezcla(z0, z1, ease.out(pPlano));
    x = mezcla(cfg.x?.[0] ?? 0, cfg.x?.[1] ?? 0, ease.out(pPlano));
    y = mezcla(cfg.y?.[0] ?? 0, cfg.y?.[1] ?? 0, ease.out(pPlano));
  } else if (modo === 'tracking') {
    const tieneDesdeHasta = Array.isArray(cfg.desde) && Array.isArray(cfg.hasta);
    if (!tieneDesdeHasta && cfg.x !== undefined) {
      advertirContratoCine(
        `tracking_x_${JSON.stringify(cfg.x)}`,
        `Contrato inválido en camara(modo: 'tracking'): se recibió \`x\` en lugar de \`desde: [x0, y0], hasta: [x1, y1]\`. Corrige el beat para usar las llaves canónicas.`
      );
    }
    const q = ease.inOut(pPlano);
    if (tieneDesdeHasta) {
      const fuerza = cfg.fuerza ?? 0.7;
      x = -(mezcla(cfg.desde[0], cfg.hasta[0], q) - 360) * fuerza;
      y = -(mezcla(cfg.desde[1], cfg.hasta[1], q) - 560) * fuerza;
    } else if (Array.isArray(cfg.x)) {
      // Respaldo explícito (ya advertido arriba) para no congelar proyectos legados
      x = mezcla(Number(cfg.x[0]) || 0, Number(cfg.x[1]) || 0, q);
      y = Array.isArray(cfg.y) ? mezcla(Number(cfg.y[0]) || 0, Number(cfg.y[1]) || 0, q) : 0;
    } else {
      const desde = Array.isArray(cfg.desde) ? cfg.desde : [320, 560];
      const hasta = Array.isArray(cfg.hasta) ? cfg.hasta : [410, 560];
      const fuerza = cfg.fuerza ?? 0.7;
      x = -(mezcla(desde[0], hasta[0], q) - 360) * fuerza;
      y = -(mezcla(desde[1], hasta[1], q) - 560) * fuerza;
    }
    zoom = mezcla(cfg.zoom?.[0] ?? escalaDefault[0], cfg.zoom?.[1] ?? escalaDefault[1], q);
  } else if (modo === 'holandes') {
    const q = ease.inOut(pPlano);
    if (cfg.angulo !== undefined && cfg.rot === undefined) {
      advertirContratoCine(
        `holandes_angulo_${JSON.stringify(cfg.angulo)}`,
        `Contrato inválido en camara(modo: 'holandes'): se recibió \`angulo\` en lugar de \`rot: [gradosIni, gradosFin]\`. Corrige el beat para usar \`rot\`.`
      );
    }
    const rotFuente = cfg.rot !== undefined ? cfg.rot : cfg.angulo;
    const rot0 = Array.isArray(rotFuente) ? Number(rotFuente[0]) : typeof rotFuente === 'number' ? 0 : -1.0;
    const rot1 = Array.isArray(rotFuente) ? Number(rotFuente[1]) : typeof rotFuente === 'number' ? rotFuente : -4.5;
    zoom = mezcla(cfg.zoom?.[0] ?? escalaDefault[0], cfg.zoom?.[1] ?? escalaDefault[1], q);
    rot = mezcla(rot0, rot1, q);
    x = Math.sin(tPlano * 7.4) * (cfg.intensidad ?? 2.8);
    y = Math.cos(tPlano * 6.1) * (cfg.intensidad ?? 2.2);
  } else if (modo === 'dollyZoom') {
    const q = ease.inOut(pPlano);
    zoom = mezcla(cfg.zoom?.[0] ?? escalaDefault[0], cfg.zoom?.[1] ?? escalaDefault[1], q);
    vertigo = (cfg.amplitud ?? 0.18) * q;
  } else if (modo === 'whipPan') {
    const dir = cfg.dir ?? 1;
    const amp = cfg.amplitud ?? 180;
    const q = ease.out(pPlano);
    x = dir * amp * (1 - q);
    zoom = mezcla(Math.max(1.08, escalaDefault[1]), cfg.zoom?.[1] ?? escalaDefault[0], q);
  } else if (modo === 'revealVertical') {
    const q = ease.inOut(pPlano);
    y = mezcla(cfg.y?.[0] ?? 70, cfg.y?.[1] ?? -40, q);
    zoom = mezcla(cfg.zoom?.[0] ?? escalaDefault[0], cfg.zoom?.[1] ?? escalaDefault[1], q);
  } else if (modo === 'ots') {
    const q = ease.inOut(pPlano);
    const escOts = resolverEscalaPorTipoPlano(tipoPlano, ESCALAS_PLANO_CINE.OTS);
    zoom = mezcla(cfg.zoom?.[0] ?? escOts[0], cfg.zoom?.[1] ?? escOts[1], q);
    x = mezcla(cfg.x?.[0] ?? 14, cfg.x?.[1] ?? -12, q);
    y = Math.sin(tPlano * 2.8) * 2.5;
    rot = mezcla(-0.4, 0.25, q);
  }

  // Rack focus animado opcional dentro del plano
  let rackBlur = null;
  if (cfg.rackFocus) {
    const rf = cfg.rackFocus;
    const pA = PERFIL_DOF_CINE[rf.desde] || PERFIL_DOF_CINE.frente;
    const pB = PERFIL_DOF_CINE[rf.hasta] || PERFIL_DOF_CINE.heroe;
    const qR = tramo(tPlano, rf.tIni ?? 0, rf.tFin ?? Math.min(durPlano, 0.9), ease.inOut);
    const mult = rf.intensidad ?? 1.0;
    rackBlur = {
      fondo: mezcla(pA.fondo, pB.fondo, qR) * mult,
      medio: mezcla(pA.medio, pB.medio, qR) * mult,
      heroe: mezcla(pA.heroe, pB.heroe, qR) * mult,
      frente: mezcla(pA.frente, pB.frente, qR) * mult,
    };
  }

  // Sacudidas puntuales sincronizadas a golpes/impactos dentro del plano
  const sacudidas = Array.isArray(cfg.sacudidas) ? cfg.sacudidas : [];
  for (const s of sacudidas) {
    const dt = tPlano - Number(s.t ?? 0);
    const dur = Number(s.dur ?? 0.28);
    if (dt >= 0 && dt <= dur) {
      const decaimiento = Math.pow(1 - dt / dur, 2);
      const amp = Number(s.amp ?? 16) * decaimiento;
      x += Math.sin(dt * 95) * amp;
      y += Math.cos(dt * 82) * amp * 0.75;
      rot += Math.sin(dt * 74) * (amp * 0.14);
      zoom += 0.04 * decaimiento;
    }
  }

  return { x, y, zoom, rot, vertigo, orig, rackBlur };
}

/**
 * Escala mínima para que una capa de 720×1280 cubra todo el cuadro con el encuadre actual
 * (traslación + rotación alrededor de `ox, oy`), dejando `margen` px fuera para que el desenfoque
 * del borde nunca se vea.
 */
function escalaMinimaCobertura({ ox, oy, tx, ty, rotDeg, margen = 9 }) {
  const r = (-rotDeg * Math.PI) / 180;
  const cosR = Math.cos(r);
  const sinR = Math.sin(r);
  let z = 1;
  for (const ex of [0, 720]) {
    for (const ey of [0, 1280]) {
      const dx = ex - tx - ox;
      const dy = ey - ty - oy;
      const vx = dx * cosR - dy * sinR;
      const vy = dx * sinR + dy * cosR;
      z = Math.max(z, vx > 0 ? vx / (720 - margen - ox) : -vx / (ox - margen));
      z = Math.max(z, vy > 0 ? vy / (1280 - margen - oy) : -vy / (oy - margen));
    }
  }
  return z;
}

function aplicarCamaraContenedores(contenedores, cam) {
  const ox = clamp(Number(cam.orig?.[0] ?? 360), 120, 600);
  const oy = clamp(Number(cam.orig?.[1] ?? 560), 220, 940);
  const v = Number(cam.vertigo) || 0;
  for (const nombre of CAPAS_ORDEN) {
    const el = contenedores[nombre];
    if (!el) continue;
    const f = PARALLAX_CAPA[nombre] ?? 1;
    const fv = VERTIGO_CAPA[nombre] ?? 0;
    const tx = (cam.x * f).toFixed(2);
    const ty = (cam.y * f).toFixed(2);
    const zBruto = 1 + (cam.zoom - 1) * (0.55 + 0.45 * f) + v * fv;
    const rotCapa = cam.rot * (0.7 + 0.3 * f);
    // `fondo` (decorado) y `frente` (viñeta y luz) son planos a sangre: siempre cubren el cuadro.
    const zMin =
      nombre === 'fondo' || nombre === 'frente'
        ? escalaMinimaCobertura({ ox, oy, tx: cam.x * f, ty: cam.y * f, rotDeg: rotCapa })
        : 0.65;
    const z = Math.max(zMin, zBruto).toFixed(4);
    const r = rotCapa.toFixed(3);
    el.style.transformOrigin = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
    el.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${r}deg) scale(${z})`;
    if (cam.rackBlur) {
      const b = cam.rackBlur[nombre] ?? 0;
      el.style.filter = b > 0.1 ? `blur(${b.toFixed(2)}px)` : 'none';
    }
  }
}

/**
 * Compositor cinematográfico multi-plano sobre `componerBeatPapel2D`.
 * Desactiva `titular`, `bomba` y `velos` por defecto para evitar letreros See-Say
 * y permite encadenar 2–4 micro-planos por corte seco dentro del mismo beat.
 *
 * @param {object} opciones
 * @returns {{ id: string, duracion: number, papel2d: true, cine: true, actualizar: Function }}
 */
export function componerEscenaCine({
  numero = 1,
  id = null,
  anclas = null,
  fondo = '#161A26',
  atmosfera = false,
  planos = [],
  subtitulos = true,
  titular = false,
  bomba = false,
  velos = false,
  transicion = false,
  semilla = 1,
  opcionesPapel = {},
} = {}) {
  const listaPlanos = Array.isArray(planos) ? planos : [];

  const beat = componerBeatPapel2D({
    numero,
    id,
    anclas,
    fondo,
    velos,
    titular,
    bomba,
    subtitulos,
    camara: false,
    transicion,
    semilla,
    opcionesPapel,
    construir(ctxBase) {
      const instancias = listaPlanos.map((pl, idx) => {
        const idPlano = pl.id || `plano_${idx + 1}`;
        const capasPlano = {};
        for (const nombre of CAPAS_ORDEN) {
          capasPlano[nombre] = crearContenedorPlano(ctxBase.capas[nombre], idPlano);
        }
        const atmDef = pl.atmosfera !== undefined ? pl.atmosfera : atmosfera;
        const cfgAtm =
          typeof atmDef === 'string' && atmDef.trim()
            ? { emocion: atmDef.trim() }
            : atmDef && typeof atmDef === 'object'
              ? atmDef
              : null;
        const instAtm = cfgAtm
          ? crearAtmosferaEscena(capasPlano, {
              semilla: semilla + numero * 19 + idx * 7,
              idPrefijo: `vc-cine-b${numero}-p${idx + 1}`,
              ...cfgAtm,
            })
          : null;
        const dofDef = pl.dof ?? cfgAtm?.dof ?? null;
        if (dofDef && dofDef !== 'ninguno') {
          if (typeof dofDef === 'string') {
            aplicarProfundidadCapas(capasPlano, { planoFoco: dofDef });
          } else if (typeof dofDef === 'object') {
            aplicarProfundidadCapas(capasPlano, dofDef);
          }
        }
        const ctxPlano = {
          ...ctxBase,
          capas: capasPlano,
          plano: pl,
          idPlano,
          indicePlano: idx,
          atmosfera: instAtm,
          paleta: instAtm ? instAtm.paleta : null,
        };
        const estado = typeof pl.construir === 'function' ? pl.construir(ctxPlano) || {} : {};
        return { def: pl, idPlano, capas: capasPlano, estado, instAtm };
      });
      return { instancias };
    },
    render(o, tLocal, ctxRender) {
      const instancias = o.instancias || [];
      if (!instancias.length) return;
      const durTotal = Math.max(0.1, Number(ctxRender.duracion) || 4.0);
      const n = instancias.length;

      // Resolver ventanas de tiempo [desde, hasta] por plano
      const rangos = instancias.map((inst, idx) => {
        const dDef = inst.def.desde;
        const hDef = inst.def.hasta;
        const desde =
          typeof dDef === 'function'
            ? Number(dDef(ctxRender))
            : Number.isFinite(Number(dDef))
              ? Number(dDef)
              : (durTotal * idx) / n;
        const hasta =
          typeof hDef === 'function'
            ? Number(hDef(ctxRender))
            : Number.isFinite(Number(hDef))
              ? Number(hDef)
              : (durTotal * (idx + 1)) / n;
        return { desde, hasta: Math.max(desde + 0.05, hasta) };
      });

      // Seleccionar el plano activo por corte seco (el último plano cubre hasta el final)
      let activoIdx = n - 1;
      for (let i = 0; i < n; i++) {
        if (tLocal < rangos[i].hasta || i === n - 1) {
          activoIdx = i;
          break;
        }
      }

      for (let i = 0; i < n; i++) {
        const inst = instancias[i];
        const visible = i === activoIdx;
        for (const nombre of CAPAS_ORDEN) {
          inst.capas[nombre].style.display = visible ? '' : 'none';
        }
        if (!visible) continue;

        const r = rangos[i];
        const durPlano = Math.max(0.05, r.hasta - r.desde);
        const tPlano = clamp(tLocal - r.desde, 0, durPlano);
        const pPlano = clamp(tPlano / durPlano, 0, 1);

        if (inst.instAtm && typeof inst.instAtm.actualizar === 'function') {
          inst.instAtm.actualizar(tPlano, pPlano);
        }

        if (typeof inst.def.render === 'function') {
          inst.def.render(inst.estado, tPlano, pPlano, {
            ...ctxRender,
            capas: inst.capas,
            idPlano: inst.idPlano,
            indicePlano: i,
            durPlano,
            tPlano,
            pPlano,
            atmosfera: inst.instAtm,
            paleta: inst.instAtm ? inst.instAtm.paleta : null,
          });
        }

        const cfgCam =
          typeof inst.def.camara === 'function'
            ? inst.def.camara(tPlano, pPlano, ctxRender)
            : inst.def.camara;
        const cam = evaluarCamaraPlano(cfgCam, tPlano, durPlano, pPlano, inst.def.tipo || null);
        aplicarCamaraContenedores(inst.capas, cam);
      }
    },
  });

  beat.cine = true;
  return beat;
}

// ============================================================================
// PRIMITIVAS DE PUESTA EN ESCENA (ESCENARIOS, PERSONAJES, POV, REACCIONES, FX)
// ============================================================================

/**
 * Escenario exterior de edificio bancario en calle con profundidad (PG de establecimiento).
 * Incluye cielo, edificios secundarios, vereda, fachada neoclásica con cartel diegético "BANCO",
 * puerta practicable y siluetas en primer plano.
 */
export function crearEscenarioExteriorBanco(
  capas,
  {
    rotulo = 'BANCO',
    cieloSuperior = '#7EC4F8',
    cieloInferior = '#FFE5C4',
    colorEdificio = '#F4EFE6',
    colorAcento = '#1F3B63',
  } = {}
) {
  const svgFondo = asegurarSVG(capas.fondo, 'cine-ext-fondo');
  const svgMedio = asegurarSVG(capas.medio, 'cine-ext-medio');
  const svgFrente = asegurarSVG(capas.frente, 'cine-ext-frente');

  // --- FONDO: Cielo + horizonte urbano ---
  const defs = svgEl('defs', {}, svgFondo);
  const grad = svgEl('linearGradient', { id: 'vc-cielo-banco', x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': cieloSuperior }, grad);
  svgEl('stop', { offset: '100%', 'stop-color': cieloInferior }, grad);
  svgEl('rect', { x: -40, y: -40, width: 800, height: 1360, fill: 'url(#vc-cielo-banco)' }, svgFondo);

  // Sol cálido y nubes editoriales
  svgEl('circle', { cx: 590, cy: 170, r: 58, fill: '#FFF4C2', opacity: 0.9 }, svgFondo);
  const gNubes = svgEl('g', { id: 'nubes-ext' }, svgFondo);
  for (const [nx, ny, nr] of [
    [130, 145, 36],
    [168, 138, 44],
    [210, 148, 32],
    [430, 215, 28],
    [464, 208, 36],
    [498, 218, 24],
  ]) {
    svgEl('circle', { cx: nx, cy: ny, r: nr, fill: '#FFFFFF', opacity: 0.78 }, gNubes);
  }

  // Siluetas de edificios de ciudad al fondo
  const edificiosFondo = [
    [0, 320, 120, 440, '#B9C7D9'],
    [105, 260, 130, 500, '#A5B6CC'],
    [520, 290, 115, 470, '#A9BAD0'],
    [615, 340, 135, 420, '#96A9C2'],
  ];
  for (const [bx, by, bw, bh, col] of edificiosFondo) {
    svgEl('rect', { x: bx, y: by, width: bw, height: bh, fill: col }, svgFondo);
    for (let wy = by + 26; wy < by + bh - 120; wy += 36) {
      for (let wx = bx + 18; wx < bx + bw - 22; wx += 30) {
        svgEl('rect', { x: wx, y: wy, width: 14, height: 18, rx: 2, fill: '#DCE6F2', opacity: 0.7 }, svgFondo);
      }
    }
  }

  // --- MEDIO: Calle, vereda y fachada del banco ---
  // Calzada y vereda en perspectiva
  svgEl('rect', { x: -40, y: 740, width: 800, height: 560, fill: '#3B4252' }, svgMedio);
  svgEl('rect', { x: -40, y: 730, width: 800, height: 170, fill: '#D9D4C7', stroke: C.tinta, 'stroke-width': 3 }, svgMedio);
  // Líneas de baldosas de vereda
  for (let i = -1; i <= 8; i++) {
    const xSup = 60 + i * 85;
    const xInf = -40 + i * 115;
    svgEl('line', { x1: xSup, y1: 730, x2: xInf, y2: 900, stroke: '#B6AFA0', 'stroke-width': 2 }, svgMedio);
  }
  // Línea discontinua de calle
  for (let cx = 20; cx < 720; cx += 110) {
    svgEl('rect', { x: cx, y: 1030, width: 64, height: 10, rx: 3, fill: '#F3D26B', opacity: 0.85 }, svgMedio);
  }

  // Edificio principal del BANCO (centrado con presencia arquitectónica)
  const gBanco = svgEl('g', { id: 'edificio-banco' }, svgMedio);
  // Sombra proyectada en vereda
  svgEl('polygon', { points: '130,740 610,740 660,795 160,795', fill: '#14141F', opacity: 0.16 }, gBanco);
  // Cuerpo del edificio
  svgEl('rect', { x: 140, y: 315, width: 440, height: 425, fill: colorEdificio, stroke: C.tinta, 'stroke-width': 4 }, gBanco);
  // Frontón triangular clásico
  svgEl('polygon', { points: '115,318 360,215 605,318', fill: colorAcento, stroke: C.tinta, 'stroke-width': 4, 'stroke-linejoin': 'round' }, gBanco);
  svgEl('polygon', { points: '158,308 360,236 562,308', fill: '#2B4E80' }, gBanco);
  // Friso con cartel diegético "BANCO"
  svgEl('rect', { x: 128, y: 318, width: 464, height: 58, fill: colorAcento, stroke: C.tinta, 'stroke-width': 4 }, gBanco);
  textoSvg(gBanco, rotulo, {
    x: 360,
    y: 358,
    fs: 36,
    peso: 900,
    color: '#FFE599',
    espaciado: 6,
  });

  // 4 columnas neoclásicas
  for (const cx of [164, 240, 444, 520]) {
    svgEl('rect', { x: cx, y: 376, width: 34, height: 326, fill: '#E8E1D3', stroke: C.tinta, 'stroke-width': 3 }, gBanco);
    svgEl('rect', { x: cx - 6, y: 376, width: 46, height: 14, fill: '#D8CFC0', stroke: C.tinta, 'stroke-width': 2.5 }, gBanco);
    svgEl('rect', { x: cx - 6, y: 690, width: 46, height: 14, fill: '#D8CFC0', stroke: C.tinta, 'stroke-width': 2.5 }, gBanco);
  }

  // Interior oscuro visible detrás de la puerta
  svgEl('rect', { x: 300, y: 500, width: 120, height: 204, fill: '#1D293D', stroke: C.tinta, 'stroke-width': 3 }, gBanco);
  // Luz cálida interior
  svgEl('polygon', { points: '304,504 416,504 416,700 304,700', fill: '#FCE4A6', opacity: 0.35 }, gBanco);
  // Puertas de vidrio practicables
  const puertaIzq = svgEl('g', { id: 'puerta-izq' }, gBanco);
  svgEl('rect', { x: 302, y: 504, width: 57, height: 198, fill: '#7DB7E8', opacity: 0.72, stroke: C.tinta, 'stroke-width': 3 }, puertaIzq);
  svgEl('rect', { x: 346, y: 590, width: 6, height: 28, rx: 2, fill: '#F2C94C' }, puertaIzq);

  const puertaDer = svgEl('g', { id: 'puerta-der' }, gBanco);
  svgEl('rect', { x: 361, y: 504, width: 57, height: 198, fill: '#7DB7E8', opacity: 0.72, stroke: C.tinta, 'stroke-width': 3 }, puertaDer);
  svgEl('rect', { x: 368, y: 590, width: 6, height: 28, rx: 2, fill: '#F2C94C' }, puertaDer);

  // Escalinata de entrada
  svgEl('rect', { x: 266, y: 704, width: 188, height: 16, fill: '#E5DEC9', stroke: C.tinta, 'stroke-width': 3 }, gBanco);
  svgEl('rect', { x: 248, y: 720, width: 224, height: 18, fill: '#D5CCB5', stroke: C.tinta, 'stroke-width': 3 }, gBanco);

  // --- FRENTE: Farola en primer plano (profundidad) ---
  svgEl('rect', { x: 26, y: 240, width: 16, height: 740, fill: '#222836', opacity: 0.85 }, svgFrente);
  svgEl('path', { d: 'M34 250 Q78 215 112 246', fill: 'none', stroke: '#222836', 'stroke-width': 10, 'stroke-linecap': 'round' }, svgFrente);
  svgEl('ellipse', { cx: 112, cy: 256, rx: 22, ry: 10, fill: '#FFE79A', stroke: '#222836', 'stroke-width': 4 }, svgFrente);

  return {
    svgFondo,
    svgMedio,
    svgFrente,
    gNubes,
    abrirPuerta(p = 0) {
      const k = clamp(p, 0, 1);
      puertaIzq.setAttribute('transform', `translate(${(-k * 34).toFixed(2)} 0)`);
      puertaDer.setAttribute('transform', `translate(${(k * 34).toFixed(2)} 0)`);
    },
    animarAmbiente(t = 0) {
      gNubes.setAttribute('transform', `translate(${(t * 14).toFixed(2)} 0)`);
    },
  };
}

/**
 * Escenario interior de sala de atención bancaria en perspectiva (ideal para POV y PM).
 * Incluye paredes en fuga, luminarias, piso de baldosas en perspectiva, ventanillas numeradas
 * con cajeros y fila de clientes.
 */
export function crearEscenarioSalaBanco(capas, { conCajeros = true, conPostesFila = true } = {}) {
  const svgFondo = asegurarSVG(capas.fondo, 'cine-sala-fondo');
  const svgMedio = asegurarSVG(capas.medio, 'cine-sala-medio');
  const svgFrente = asegurarSVG(capas.frente, 'cine-sala-frente');

  // --- FONDO: Techo, paredes laterales en perspectiva y pared del fondo ---
  svgEl('rect', { x: -40, y: -40, width: 800, height: 1360, fill: '#EAE4D6' }, svgFondo);
  // Techo
  svgEl('polygon', { points: '-40,-40 760,-40 610,330 110,330', fill: '#D9D2C3', stroke: C.tinta, 'stroke-width': 3 }, svgFondo);
  // Paredes laterales
  svgEl('polygon', { points: '-40,-40 110,330 110,740 -40,980', fill: '#DFD7C6', stroke: C.tinta, 'stroke-width': 3 }, svgFondo);
  svgEl('polygon', { points: '760,-40 610,330 610,740 760,980', fill: '#DFD7C6', stroke: C.tinta, 'stroke-width': 3 }, svgFondo);
  // Pared frontal donde están las cajas
  svgEl('rect', { x: 110, y: 330, width: 500, height: 410, fill: '#F5F0E4', stroke: C.tinta, 'stroke-width': 3 }, svgFondo);

  // Luminarias del techo en fuga
  for (const [y1, y2, x1, x2] of [
    [60, 110, 170, 550],
    [165, 200, 215, 505],
    [245, 270, 250, 470],
  ]) {
    svgEl('polygon', { points: `${x1},${y1} ${x2},${y1} ${x2 - 22},${y2} ${x1 + 22},${y2}`, fill: '#FFFDF0', stroke: '#C8BFA8', 'stroke-width': 2 }, svgFondo);
  }

  // Pantalla diegética de turnos en la pared del fondo
  svgEl('rect', { x: 270, y: 356, width: 180, height: 56, rx: 6, fill: '#182233', stroke: C.tinta, 'stroke-width': 3 }, svgFondo);
  textoSvg(svgFondo, 'TURNO A-14', { x: 360, y: 393, fs: 22, peso: 900, color: '#58F287' });

  // --- MEDIO: Piso en perspectiva + mostrador + ventanillas ---
  svgEl('polygon', { points: '110,740 610,740 820,1320 -100,1320', fill: '#CFC7B6', stroke: C.tinta, 'stroke-width': 3 }, svgMedio);
  // Líneas de fuga del piso
  for (let i = 0; i <= 6; i++) {
    const xSup = 110 + (500 * i) / 6;
    const xInf = -100 + (920 * i) / 6;
    svgEl('line', { x1: xSup, y1: 740, x2: xInf, y2: 1320, stroke: '#B6AD9B', 'stroke-width': 2 }, svgMedio);
  }
  for (const py of [790, 860, 950, 1065, 1200]) {
    svgEl('line', { x1: -60, y1: py, x2: 780, y2: py, stroke: '#B6AD9B', 'stroke-width': 2 }, svgMedio);
  }

  // Ventanillas de atención (CAJA 01, CAJA 02, CAJA 03)
  const cajas = [
    { x: 130, num: 'CAJA 01' },
    { x: 295, num: 'CAJA 02' },
    { x: 460, num: 'CAJA 03' },
  ];
  for (const c of cajas) {
    // Cabina de vidrio
    svgEl('rect', { x: c.x, y: 445, width: 132, height: 155, fill: '#C8E3F6', opacity: 0.55, stroke: C.tinta, 'stroke-width': 3 }, svgMedio);
    // Letrero diegético sobre la ventanilla
    svgEl('rect', { x: c.x + 12, y: 430, width: 108, height: 28, rx: 4, fill: '#1F3B63', stroke: C.tinta, 'stroke-width': 2.5 }, svgMedio);
    textoSvg(svgMedio, c.num, { x: c.x + 66, y: 450, fs: 15, peso: 900, color: '#FFFFFF' });
    if (conCajeros) {
      // Silueta de cajero atendiendo detrás del vidrio
      svgEl('circle', { cx: c.x + 66, cy: 525, r: 19, fill: '#F0C09A', stroke: C.tinta, 'stroke-width': 2.5 }, svgMedio);
      svgEl('path', { d: `M${c.x + 36} 600 Q${c.x + 66} 548 ${c.x + 96} 600 Z`, fill: '#283C5C', stroke: C.tinta, 'stroke-width': 2.5 }, svgMedio);
    }
  }

  // Mostrador continuo de madera/mármol
  svgEl('rect', { x: 105, y: 595, width: 510, height: 148, fill: '#6E4C36', stroke: C.tinta, 'stroke-width': 4 }, svgMedio);
  svgEl('rect', { x: 96, y: 586, width: 528, height: 18, rx: 3, fill: '#EDE6D6', stroke: C.tinta, 'stroke-width': 3 }, svgMedio);

  // Postes separadores de fila con cinta roja
  if (conPostesFila) {
    const postes = [
      [148, 860, 1],
      [250, 790, 0.84],
      [575, 860, 1],
      [475, 790, 0.84],
    ];
    svgEl('path', { d: 'M148 775 Q200 792 250 726', fill: 'none', stroke: '#C83232', 'stroke-width': 7 }, svgMedio);
    svgEl('path', { d: 'M575 775 Q525 792 475 726', fill: 'none', stroke: '#C83232', 'stroke-width': 7 }, svgMedio);
    for (const [px, py, sc] of postes) {
      svgEl('ellipse', { cx: px, cy: py, rx: 18 * sc, ry: 7 * sc, fill: '#2B303A' }, svgMedio);
      svgEl('rect', { x: px - 5 * sc, y: py - 95 * sc, width: 10 * sc, height: 95 * sc, fill: '#8B95A5', stroke: C.tinta, 'stroke-width': 2 }, svgMedio);
      svgEl('circle', { cx: px, cy: py - 96 * sc, r: 8 * sc, fill: '#D4AF37', stroke: C.tinta, 'stroke-width': 2 }, svgMedio);
    }
  }

  // --- FRENTE: Marcos sutiles de umbral en los bordes para inmersión POV ---
  svgEl('rect', { x: -10, y: -10, width: 32, height: 1300, fill: '#1C2230', opacity: 0.38 }, svgFrente);
  svgEl('rect', { x: 698, y: -10, width: 32, height: 1300, fill: '#1C2230', opacity: 0.38 }, svgFrente);

  return { svgFondo, svgMedio, svgFrente };
}

// Rig articulado extraído a `@libreria/papel2d/personajeCine.js` y re-exportado arriba.

/**
 * Manos/antebrazos en primer plano para planos subjetivos (POV).
 */
export function crearManosPOV(capa, { manga = '#2D6CDF', piel = '#F2C19B' } = {}) {
  const svg = asegurarSVG(capa, 'cine-manos-pov');
  const gIzq = svgEl('g', { id: 'pov-izq' }, svg);
  const gDer = svgEl('g', { id: 'pov-der' }, svg);

  // Brazo izquierdo POV
  svgEl('rect', { x: -45, y: 0, width: 90, height: 240, rx: 32, fill: manga, stroke: C.tinta, 'stroke-width': 5 }, gIzq);
  svgEl('circle', { cx: 0, cy: -8, r: 44, fill: piel, stroke: C.tinta, 'stroke-width': 5 }, gIzq);

  // Brazo derecho POV
  svgEl('rect', { x: -45, y: 0, width: 90, height: 240, rx: 32, fill: manga, stroke: C.tinta, 'stroke-width': 5 }, gDer);
  svgEl('circle', { cx: 0, cy: -8, r: 44, fill: piel, stroke: C.tinta, 'stroke-width': 5 }, gDer);

  return {
    animar(t, { modo = 'caminar', tGolpe = 0.4, xIzq = 150, xDer = 570, y = 1040 } = {}) {
      if (modo === 'sostener') {
        // Vista subjetiva sujetando un objeto por sus costados (planos maestros: objeto_heroe)
        const r = Math.sin(t * 2.1) * 5;
        posicionarGrupo(gIzq, { x: xIzq, y: y + r, rot: 14 });
        posicionarGrupo(gDer, { x: xDer, y: y + r, rot: -14 });
      } else if (modo === 'caminar') {
        const s = Math.sin(t * 7.5);
        posicionarGrupo(gIzq, { x: 115, y: 1095 + s * 22, rot: 18 + s * 5 });
        posicionarGrupo(gDer, { x: 605, y: 1095 - s * 22, rot: -18 - s * 5 });
      } else if (modo === 'pelea') {
        const p = tramo(t, tGolpe - 0.12, tGolpe + 0.08, ease.out);
        const rec = tramo(t, tGolpe + 0.12, tGolpe + 0.42, ease.inOut);
        const avance = p * 210 - rec * 140;
        posicionarGrupo(gIzq, { x: 135, y: 1020 + Math.sin(t * 14) * 10, rot: 22 });
        posicionarGrupo(gDer, {
          x: 560 - avance * 0.65,
          y: 1010 - avance,
          escala: 1 + p * 0.25 - rec * 0.15,
          rot: -26 - p * 18,
        });
      }
    },
  };
}

/**
 * Grupo de 3–4 extras reaccionando alrededor de una escena (Plano de Reacción).
 */
export function crearMultitudReaccion(capa, { cantidad = 3 } = {}) {
  const configs = [
    { id: 'ex1', x: 175, y: 805, escala: 1.38, mirar: 1, camisa: '#D97736', pelo: '#2A1D18', exp: 'shock', tInicio: 0.08 },
    { id: 'ex2', x: 365, y: 845, escala: 1.52, mirar: -1, camisa: '#2B8A6E', pelo: '#1F242D', exp: 'sorpresa', tInicio: 0.16 },
    { id: 'ex3', x: 555, y: 810, escala: 1.36, mirar: -1, camisa: '#8E44AD', pelo: '#3B2820', exp: 'incomodo', tInicio: 0.24 },
    { id: 'ex4', x: 265, y: 740, escala: 1.12, mirar: 1, camisa: '#C0392B', pelo: '#1C1C1C', exp: 'shock', tInicio: 0.12 },
  ].slice(0, Math.max(2, Math.min(4, cantidad)));

  const svg = asegurarSVG(capa, 'cine-reaccion-fx');
  const extras = configs.map((cfg) => ({
    cfg,
    pers: crearPersonajeCine(capa, {
      id: cfg.id,
      x: cfg.x,
      y: cfg.y,
      escala: cfg.escala,
      mirar: cfg.mirar,
      camisa: cfg.camisa,
      pelo: cfg.pelo,
      expresionInicial: 'neutral',
    }),
  }));

  // Líneas de sobresalto diegéticas (sin texto) sobre las cabezas
  const rayas = configs.map((cfg) => {
    const g = svgEl('g', { opacity: 0 }, svg);
    const cy = cfg.y - 255 * cfg.escala;
    for (const ang of [-35, 0, 35]) {
      const rad = (ang * Math.PI) / 180;
      const x1 = cfg.x + Math.sin(rad) * 44;
      const y1 = cy - Math.cos(rad) * 26;
      const x2 = cfg.x + Math.sin(rad) * 66;
      const y2 = cy - Math.cos(rad) * 50;
      svgEl('line', { x1, y1, x2, y2, stroke: C.tinta, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    }
    return g;
  });

  return {
    animar(t) {
      extras.forEach(({ cfg, pers }, idx) => {
        pers.reaccionar(t, { expresion: cfg.exp, tInicio: cfg.tInicio });
        const p = tramo(t, cfg.tInicio + 0.05, cfg.tInicio + 0.18, ease.out);
        const fade = 1 - tramo(t, cfg.tInicio + 0.5, cfg.tInicio + 0.85, ease.inOut);
        rayas[idx].setAttribute('opacity', (p * fade).toFixed(3));
      });
    },
  };
}

/**
 * FX visual de impacto físico (estrella + líneas cinéticas + polvo) para golpes en escenas de acción.
 */
export function crearFXGolpeCine(capa, { x = 360, y = 560, color = '#FFCE3A' } = {}) {
  const svg = asegurarSVG(capa, 'cine-fx-golpe');
  const g = svgEl('g', { id: 'fx-golpe-cine' }, svg);

  // Estrella puntiaguda de impacto
  const puntas = [];
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? 78 : 34;
    const a = (i * Math.PI) / 8;
    puntas.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  svgEl('polygon', { points: puntas.join(' '), fill: color, stroke: C.tinta, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g);

  // Nubes de polvo y líneas radiales
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + 0.2;
    svgEl(
      'line',
      {
        x1: (Math.cos(a) * 86).toFixed(1),
        y1: (Math.sin(a) * 86).toFixed(1),
        x2: (Math.cos(a) * 135).toFixed(1),
        y2: (Math.sin(a) * 135).toFixed(1),
        stroke: C.tinta,
        'stroke-width': 6,
        'stroke-linecap': 'round',
      },
      g
    );
  }
  posicionarGrupo(g, { x, y, escala: 0.01, opacidad: 0 });

  return {
    animar(t, tImpacto = 0.5) {
      const pEntra = tramo(t, tImpacto, tImpacto + 0.09, ease.out);
      const pSale = tramo(t, tImpacto + 0.12, tImpacto + 0.34, ease.inOut);
      const op = pEntra * (1 - pSale);
      const esc = 0.35 + pEntra * 0.9 + pSale * 0.25;
      posicionarGrupo(g, { x, y, escala: esc, rot: (t - tImpacto) * 45, opacidad: op });
    },
  };
}
