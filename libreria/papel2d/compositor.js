// Compositor determinista de beats Papel 2D Cinético (@libreria/papel2d/compositor.js).
// Reduce el boilerplate por beat a 15–40 líneas sin imponer plantillas rígidas.
import { ZONA_SEGURA, validarCajaSegura } from '@libreria/zonaSegura.js';
import { crearSincronizadorAnclas } from '@libreria/ritmo.js';
import { C, PALETAS_ESTUDIO, obtenerPapel, montarVelosProtectores } from './papel2d.js';
import { crearAtmosferaEscena, obtenerPaletaEmocion, aplicarProfundidadCapas } from './acabado2d.js';
import { hash01 } from './fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from './texto2d.js';
import { camaraCapas } from './camara2d.js';
import { transicionBeat } from './transiciones2d.js';

const TIPOS_TRANSICION = ['X1', 'X2', 'X3', 'X4', 'X6'];
const DIRECCIONES_TRANSICION = ['der', 'izq', 'arriba', 'abajo'];
const COLORES_TRANSICION_DEFECTO = [C.violeta, C.naranja, C.verde, C.rojo, C.cian, C.rosa];

function resolverColoresPaleta(paleta) {
  if (Array.isArray(paleta) && paleta.length > 0) return paleta;
  if (typeof paleta === 'string' && PALETAS_ESTUDIO[paleta]) {
    const p = PALETAS_ESTUDIO[paleta];
    return p.acentos?.length ? p.acentos : p.fondos || COLORES_TRANSICION_DEFECTO;
  }
  if (paleta && typeof paleta === 'object') {
    if (Array.isArray(paleta.acentos) && paleta.acentos.length > 0) return paleta.acentos;
    if (Array.isArray(paleta.fondos) && paleta.fondos.length > 0) return paleta.fondos;
  }
  return COLORES_TRANSICION_DEFECTO;
}

function corteTransicion(indiceCorte, colores, semilla) {
  const k = Math.max(0, Math.floor(Number(indiceCorte) || 0));
  const sem = Number.isFinite(Number(semilla)) ? Number(semilla) : 1;

  if (k === 0) {
    const fx = Math.round(320 + hash01(sem * 41 + 3) * 80);
    const fy = Math.round(500 + hash01(sem * 67 + 5) * 100);
    const focoSeguro = validarCajaSegura({ x: fx, y: fy, ancho: 80, alto: 80, banda: 'heroe', clave: 'transicion:foco0' });
    return { tipo: 'X6_INICIAL', foco: [Math.round(focoSeguro.x), Math.round(focoSeguro.y)], color: C.tinta };
  }

  // Encadena saltos [1..5] mod 6 para garantizar que nunca se repitan dos transiciones consecutivas.
  let idxTipo = Math.floor(hash01(sem * 97 + 13) * TIPOS_TRANSICION.length) % TIPOS_TRANSICION.length;
  let idxColor = Math.floor(hash01(sem * 71 + 17) * colores.length) % colores.length;

  for (let paso = 2; paso <= k; paso += 1) {
    const saltoTipo = 1 + (Math.floor(hash01(sem * 131 + paso * 37) * (TIPOS_TRANSICION.length - 1)) % (TIPOS_TRANSICION.length - 1));
    idxTipo = (idxTipo + saltoTipo) % TIPOS_TRANSICION.length;
    if (colores.length > 1) {
      const saltoCol = 1 + (Math.floor(hash01(sem * 83 + paso * 29) * (colores.length - 1)) % (colores.length - 1));
      idxColor = (idxColor + saltoCol) % colores.length;
    }
  }

  const tipo = TIPOS_TRANSICION[idxTipo];
  const dir = DIRECCIONES_TRANSICION[Math.floor(hash01(sem * 53 + k * 19) * DIRECCIONES_TRANSICION.length) % DIRECCIONES_TRANSICION.length];
  const color = colores[idxColor];

  if (tipo === 'X6') {
    const fx = Math.round(ZONA_SEGURA.heroe.xMin + 140 + hash01(sem * 43 + k * 11) * (ZONA_SEGURA.heroe.anchoMax - 280));
    const fy = Math.round(ZONA_SEGURA.heroe.yMin + 120 + hash01(sem * 61 + k * 23) * (ZONA_SEGURA.heroe.altoMax - 240));
    return { tipo, color: C.tinta, foco: [fx, fy] };
  }

  return { tipo, color, dir };
}

/**
 * Rota de forma determinista el catálogo X1–X6 (con `X6_INICIAL` en índice 0) usando `semilla`.
 * Empareja `entra` del índice `k` con `sale` del índice `k - 1` sin repetir nunca dos tipos consecutivos.
 *
 * @param {number} indice Índice 0-based del beat (0 = primer beat con X6_INICIAL).
 * @param {object} [opciones={}]
 * @returns {{ entra: object, sale: object }}
 */
export function secuenciaTransiciones(indice = 0, { paleta = null, semilla = 1 } = {}) {
  const k = Math.max(0, Math.floor(Number(indice) || 0));
  const colores = resolverColoresPaleta(paleta);
  return {
    entra: corteTransicion(k, colores, semilla),
    sale: corteTransicion(k + 1, colores, semilla),
  };
}

function resolverFondoBase(fondo, numBeat, semilla) {
  if (typeof fondo === 'string' && fondo.trim()) return fondo;
  const fondos = PALETAS_ESTUDIO.pastel_turno.fondos;
  const idx = Math.abs(numBeat - 1 + Math.floor(hash01(semilla * 17) * fondos.length)) % fondos.length;
  return fondos[idx];
}

function limpiarCapasCamara(esc) {
  const capas = esc && esc.capas;
  if (!capas) return;
  for (const nombre of ['fondo', 'medio', 'heroe', 'frente']) {
    const el = capas[nombre];
    if (!el) continue;
    el.style.transform = 'none';
    el.style.filter = 'none';
  }
}

/**
 * Compone un beat determinista de Papel 2D Cinético reutilizando el motor `@libreria/papel2d`.
 * Permite omitir (`false`), declarar (objeto) o controlar dinámicamente (función) titular,
 * bomba, subtítulos, cámara y transición para mantener variedad total sin plantillas rígidas.
 *
 * @param {object} opciones
 * @returns {{ id: string, duracion: number, papel2d: true, actualizar: Function }}
 */
export function componerBeatPapel2D({
  numero = 1,
  id = null,
  anclas = null,
  fondo = null,
  atmosfera = false,
  velos = undefined,
  titular = undefined,
  bomba = undefined,
  subtitulos = true,
  camara = undefined,
  transicion = undefined,
  construir = null,
  render = null,
  semilla = 1,
  opcionesPapel = {},
} = {}) {
  const numBeat = Math.max(1, Math.floor(Number(numero) || 1));
  const idBeat = typeof id === 'string' && id.trim() ? id.trim() : `beat_${String(numBeat).padStart(2, '0')}`;
  const sem = Number.isFinite(Number(semilla)) ? Number(semilla) : 1;
  const sincro = crearSincronizadorAnclas(anclas, idBeat);
  const cfgAtmosfera =
    typeof atmosfera === 'string' && atmosfera.trim()
      ? { emocion: atmosfera.trim() }
      : atmosfera && typeof atmosfera === 'object'
        ? atmosfera
        : null;
  const fondoDesdeAtmosfera = cfgAtmosfera ? obtenerPaletaEmocion(cfgAtmosfera.paleta || cfgAtmosfera.emocion).fondo : null;

  function construirUI(esc, ctxBase, colorFondoInicial) {
    let instVelos = null;
    if (velos !== false && velos !== null && esc.ui && esc.ui.velos) {
      if (typeof velos === 'function') {
        instVelos = velos(esc.ui.velos, ctxBase) || null;
      } else if (velos && typeof velos === 'object') {
        instVelos = montarVelosProtectores(esc.ui.velos, { color: colorFondoInicial, ...velos });
      } else {
        instVelos = montarVelosProtectores(esc.ui.velos, { color: colorFondoInicial });
      }
    }

    let instTitular = null;
    let opcionesTitular = {};
    if (titular !== false && titular !== null) {
      if (typeof titular === 'function') {
        instTitular = titular(esc.ui.titular, ctxBase) || null;
      } else if (typeof titular === 'string') {
        instTitular = crearTitular(esc.ui.titular, { texto: titular });
      } else if (titular && typeof titular === 'object') {
        opcionesTitular = titular;
        instTitular = crearTitular(esc.ui.titular, { texto: sincro.A.titular || '', ...titular });
      } else if (titular === undefined && sincro.A.titular) {
        instTitular = crearTitular(esc.ui.titular, { texto: sincro.A.titular });
      }
    }

    let instBomba = null;
    let cfgBomba = null;
    if (bomba !== false && bomba !== null && bomba !== undefined) {
      if (typeof bomba === 'function') {
        instBomba = bomba(esc.ui.bomba, ctxBase) || null;
      } else if (typeof bomba === 'string') {
        cfgBomba = { texto: bomba, fondo: C.verde, color: C.tinta };
        instBomba = crearBomba(esc.ui.bomba, { ...cfgBomba, rotFinal: numBeat % 2 ? -3 : 3 });
      } else if (typeof bomba === 'object') {
        const { t: _t, efectoExtra: _ef, opExtra: _op, px: _px, py: _py, ...propsBomba } = bomba;
        cfgBomba = bomba;
        instBomba = crearBomba(esc.ui.bomba, { rotFinal: numBeat % 2 ? -3 : 3, ...propsBomba });
      }
    }

    let instSubtitulos = null;
    if (subtitulos !== false && subtitulos !== null) {
      if (typeof subtitulos === 'function') {
        instSubtitulos = subtitulos(esc.ui.subtitulos, ctxBase) || null;
      } else if (sincro.A && Array.isArray(sincro.A.palabras) && sincro.A.palabras.length > 0) {
        const colorBombaDefecto = cfgBomba && cfgBomba.fondo ? { bg: cfgBomba.fondo, fg: cfgBomba.color || C.tinta } : null;
        const optsSub = typeof subtitulos === 'object' ? { colorBomba: colorBombaDefecto, ...subtitulos } : { colorBomba: colorBombaDefecto };
        instSubtitulos = crearSubtitulos(esc.ui.subtitulos, sincro.A, optsSub);
      }
    }

    return {
      velos: instVelos,
      titular: instTitular,
      opcionesTitular,
      bomba: instBomba,
      cfgBomba,
      subtitulos: instSubtitulos,
    };
  }

  function resolverCamaraDefecto() {
    const signo = numBeat % 2 ? 1 : -1;
    const zoomFin = Number((1.03 + hash01(sem * 29 + numBeat * 7) * 0.04).toFixed(3));
    const cfg = {
      zoom: [1.0, zoomFin],
      rot: [Number((-0.35 * signo).toFixed(2)), Number((0.35 * signo).toFixed(2))],
      pullBack: numBeat % 3 === 1,
    };
    if (bomba !== false && bomba !== null && bomba !== undefined) {
      const tPunch = typeof bomba === 'object' && Number.isFinite(bomba.t) ? bomba.t : sincro.tBomba;
      cfg.punch = [{ t: tPunch, amp: 0.06 }];
    }
    return cfg;
  }

  return {
    id: idBeat,
    duracion: sincro.duracion,
    papel2d: true,
    actualizar(ctx, tLocal, progreso) {
      const papel = obtenerPapel(ctx, opcionesPapel);
      const colorFondo =
        typeof fondo === 'function'
          ? fondo({ ctx, tLocal, progreso, sincro, numero: numBeat, id: idBeat, semilla: sem })
          : fondo !== null && fondo !== undefined
            ? resolverFondoBase(fondo, numBeat, sem)
            : fondoDesdeAtmosfera || resolverFondoBase(fondo, numBeat, sem);

      const esc = papel.escena(
        numBeat,
        colorFondo,
        (cont) => {
          const instAtmosfera = cfgAtmosfera
            ? crearAtmosferaEscena(cont.capas, {
                semilla: sem + numBeat * 13,
                idPrefijo: `vc-atm-b${numBeat}`,
                ...cfgAtmosfera,
              })
            : null;
          const ctxConstruir = {
            esc: cont,
            capas: cont.capas,
            ui: cont.ui,
            papel,
            sincro,
            A: sincro.A,
            numero: numBeat,
            id: idBeat,
            semilla: sem,
            atmosfera: instAtmosfera,
            paleta: instAtmosfera ? instAtmosfera.paleta : null,
          };
          const propios = typeof construir === 'function' ? construir(ctxConstruir) || {} : {};
          const uiInterna = construirUI(cont, ctxConstruir, colorFondo);
          return { propios, uiInterna, instAtmosfera };
        },
        progreso
      );

      const api = esc.api || {};
      const propios = api.propios ?? api;
      const uiInterna = api.uiInterna ?? {};
      const instAtmosfera = api.instAtmosfera ?? null;
      const ctxRender = {
        ctx,
        esc,
        capas: esc.capas,
        ui: esc.ui,
        papel,
        sincro,
        A: sincro.A,
        sfx: sincro.sfx,
        sfxOrdenado: sincro.sfxOrdenado,
        palabra: sincro.palabra,
        ventanaPalabra: sincro.ventanaPalabra,
        tBomba: sincro.tBomba,
        tiempo: tLocal,
        tLocal,
        progreso,
        duracion: sincro.duracion,
        numero: numBeat,
        id: idBeat,
        semilla: sem,
        atmosfera: instAtmosfera,
        paleta: instAtmosfera ? instAtmosfera.paleta : null,
      };

      if (instAtmosfera && typeof instAtmosfera.actualizar === 'function') {
        instAtmosfera.actualizar(tLocal, progreso);
      }

      if (typeof render === 'function') {
        render(propios, tLocal, ctxRender);
      }

      // Render determinista de UI declarativa
      const velosAutoColor = !(velos && typeof velos === 'object' && velos.color) && typeof velos !== 'function';
      if (uiInterna.velos && typeof uiInterna.velos.actualizar === 'function' && velosAutoColor) {
        uiInterna.velos.actualizar({ color: colorFondo });
      }
      if (uiInterna.titular && typeof uiInterna.titular.poner === 'function') {
        uiInterna.titular.poner(tLocal, { tCongelar: uiInterna.opcionesTitular?.tCongelar ?? 1.0 });
      }
      if (uiInterna.bomba && typeof uiInterna.bomba.poner === 'function') {
        const cfgB = uiInterna.cfgBomba || {};
        const tDisparo =
          typeof cfgB.t === 'function'
            ? cfgB.t(sincro, ctxRender)
            : Number.isFinite(cfgB.t)
              ? cfgB.t
              : sincro.tBomba;
        uiInterna.bomba.poner(tLocal, tDisparo, {
          px: cfgB.px,
          py: cfgB.py,
          efectoExtra: cfgB.efectoExtra || null,
          durBeat: sincro.duracion,
          opExtra: cfgB.opExtra ?? 1,
        });
      }
      if (uiInterna.subtitulos && typeof uiInterna.subtitulos.poner === 'function') {
        uiInterna.subtitulos.poner(tLocal);
      }

      // Cámara determinista (omisible, declarativa o dinámica)
      if (camara === false) {
        limpiarCapasCamara(esc);
      } else if (typeof camara === 'function') {
        const resCam = camara(tLocal, ctxRender);
        if (resCam === false) limpiarCapasCamara(esc);
        else if (resCam && typeof resCam === 'object') {
          camaraCapas(esc, progreso, sincro.duracion, { ...resolverCamaraDefecto(), ...resCam });
        }
      } else if (camara && typeof camara === 'object') {
        camaraCapas(esc, progreso, sincro.duracion, { ...resolverCamaraDefecto(), ...camara });
      } else {
        camaraCapas(esc, progreso, sincro.duracion, resolverCamaraDefecto());
      }

      // Re-aplicar DoF declarativo de atmósfera después de la cámara si fue configurado
      if (cfgAtmosfera && cfgAtmosfera.dof && cfgAtmosfera.dof !== 'ninguno') {
        if (typeof cfgAtmosfera.dof === 'string') {
          aplicarProfundidadCapas(esc.capas, { planoFoco: cfgAtmosfera.dof });
        } else if (typeof cfgAtmosfera.dof === 'object') {
          aplicarProfundidadCapas(esc.capas, cfgAtmosfera.dof);
        }
      }

      // Transición determinista (omisible, declarativa, dinámica o automática por secuencia)
      if (transicion === false) {
        transicionBeat(papel, progreso, sincro.duracion, { entra: null, sale: null });
      } else if (typeof transicion === 'function') {
        const resTrans = transicion(progreso, ctxRender);
        if (resTrans === false || resTrans === null) {
          transicionBeat(papel, progreso, sincro.duracion, { entra: null, sale: null });
        } else if (resTrans && typeof resTrans === 'object') {
          transicionBeat(papel, progreso, sincro.duracion, resTrans);
        }
      } else if (transicion && typeof transicion === 'object') {
        transicionBeat(papel, progreso, sincro.duracion, transicion);
      } else {
        const seq = secuenciaTransiciones(numBeat - 1, { paleta: opcionesPapel.paleta, semilla: sem });
        transicionBeat(papel, progreso, sincro.duracion, seq);
      }
    },
  };
}
