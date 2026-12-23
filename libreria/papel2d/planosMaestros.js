// Planos maestros declarativos (@libreria/papel2d/planosMaestros.js).
// Un beat de escenas.json elige un plano maestro y llena DATOS; el encuadre, la cámara, el ritmo
// (2 planos con corte seco) y la franja del subtítulo los resuelve este módulo, no el modelo.
//
// Reglas de composición que garantiza el motor (aprendidas del juez estético y de Stupy Doo):
//   1. Decorado a sangre: nunca fondo plano, pizarras ni paneles.
//   2. Sujeto grande: la línea de ojos se fija por plano y el cuerpo se corta por el borde inferior.
//   3. Caras y textos de objetos siempre FUERA de la franja del subtítulo.
//   4. Movimiento hasta el final del plano (cámara lenta + acción del personaje u objeto).
//   5. Sin look de grano, sin desenfoque y sin velos.
import { componerEscenaCine, crearManosPOV } from './cine.js';
import { mezcla, ease, tramo } from './fx2d.js';
import { asegurarSVG, svgEl, textoSvg, posicionarGrupo } from './svgPapel.js';
import {
  crearEscenarioSalaCasa,
  crearEscenarioOficinaEscritorio,
  crearEscenarioCalleCiudad,
  crearEscenarioTiendaSupermercado,
  crearEscenarioHospitalClinica,
  crearEscenarioCarreteraAuto,
  crearMesaCine,
} from './escenariosCine.js';
import { crearPersonajeCine } from './personajeCine.js';
import { crearPropEstudio } from './propsEstudio.js';
import {
  PLANOS_MAESTROS_PAPEL2D,
  ESCENARIOS_PLANO_MAESTRO,
  ACCIONES_PLANO_MAESTRO,
  PROPS_PLANO_MAESTRO,
  FRANJA_SUBTITULO_PLANO,
} from './catalogoFabrica.js';

export { PLANOS_MAESTROS_PAPEL2D };

const CREADORES_ESCENARIO = {
  sala: crearEscenarioSalaCasa,
  oficina: crearEscenarioOficinaEscritorio,
  calle: crearEscenarioCalleCiudad,
  tienda: crearEscenarioTiendaSupermercado,
  clinica: crearEscenarioHospitalClinica,
  carretera: crearEscenarioCarreteraAuto,
};

const EMOCION_ESCENARIO = {
  sala: 'cotidiano_calido',
  oficina: 'cotidiano_calido',
  calle: 'cotidiano_calido',
  tienda: 'cotidiano_calido',
  clinica: 'cotidiano_calido',
  carretera: 'cotidiano_calido',
};

// Distancia pies → ojos del personaje detallado en unidades del rig (cabezaY −224, ojos −2).
const OJOS_SOBRE_PIES = 226;
// Radio de la cabeza (unidades del rig): la barbilla queda a +36 de la línea de ojos.
const BARBILLA_BAJO_OJOS = 38;

// Encuadres canónicos: línea de ojos (px) y escala del personaje por tipo de plano.
const ENCUADRES = Object.freeze({
  medio: { yOjos: 430, escala: 4.0 },
  cercano: { yOjos: 410, escala: 5.0 },
  dos_medio: { yOjos: 440, escala: 3.4 },
});

/** y de los pies para que los ojos caigan en `yOjos`, comprobando que la cara no pise el subtítulo. */
export function encuadrarPorOjos({ yOjos, escala }) {
  const yBarbilla = yOjos + BARBILLA_BAJO_OJOS * escala;
  if (yBarbilla > FRANJA_SUBTITULO_PLANO.yMin) {
    throw new Error(
      `[planosMaestros] La cara (barbilla y=${yBarbilla.toFixed(0)}) invade la franja del subtítulo (${FRANJA_SUBTITULO_PLANO.yMin}–${FRANJA_SUBTITULO_PLANO.yMax}).`
    );
  }
  return yOjos + OJOS_SOBRE_PIES * escala;
}

/** Tiempo (s) de una palabra del beat en las anclas, o `porDefecto` si no aparece. */
function tiempoPalabra(anclasBeat, palabra, porDefecto) {
  if (!palabra || !anclasBeat || !Array.isArray(anclasBeat.palabras)) return porDefecto;
  const norm = (s) =>
    String(s)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9ñ$%]/g, '');
  const buscada = norm(palabra);
  const hit = anclasBeat.palabras.find((p) => norm(p.txt) === buscada);
  return hit && Number.isFinite(Number(hit.t0)) ? Number(hit.t0) : porDefecto;
}

/**
 * Instante del corte entre los dos planos: la palabra `golpe` o el 45 % del beat (mínimo 1.2 s por plano).
 * En el primer beat del video (gancho) el corte llega a más tardar a 1.5 s: corte + entrada = 2 cambios en 3 s.
 */
function resolverCorte(datos, anclasBeat, esGancho = false) {
  return (ctx) => {
    const dur = Math.max(2.4, Number(ctx?.duracion) || Number(anclasBeat?.duracion) || 6);
    const t = tiempoPalabra(anclasBeat, datos.golpe, dur * 0.45);
    const corte = Math.min(dur - 1.2, Math.max(1.2, t));
    return esGancho ? Math.min(corte, 1.5) : corte;
  };
}

/**
 * Semilla y sufijo únicos por plano: dos planos (o dos beats) con el mismo escenario no pueden
 * compartir ids SVG, o los degradados del plano visible apuntarían a los del plano oculto.
 */
let contadorPlanos = 0;
function idPlanoUnico() {
  contadorPlanos += 1;
  return `pm${contadorPlanos}`;
}

/** Mueble en primer plano que ocupa el tercio inferior en los planos medios (nunca piso vacío). */
function crearPrimerTermino(capas, escenario, _semillaBase) {
  const semilla = 1000 + Number(idPlanoUnico().slice(2));
  // Exteriores: jardinera de piedra; interiores de trabajo: escritorio; casa y tienda: madera.
  const estilo =
    escenario === 'calle' || escenario === 'carretera'
      ? 'piedra'
      : escenario === 'oficina' || escenario === 'clinica'
        ? 'oficina'
        : 'madera';
  return crearMesaCine(capas.frente, { estilo, ySuperficie: 1050, ancho: 820, profundidad: 150, altoPatas: 260, semilla });
}

/** La `semilla` fija la distribución (igual en los dos planos del beat); el sufijo solo vuelve únicos los ids. */
function crearEscenario(capas, nombre, semilla) {
  const fn = CREADORES_ESCENARIO[nombre] || crearEscenarioSalaCasa;
  return fn(capas, { conMesa: false, semilla, sufijoId: idPlanoUnico() });
}

function opcionesPersonaje(decl = {}, idBase, extra) {
  const permitidas = ['rol', 'camisa', 'pantalon', 'piel', 'pelo', 'corbata', 'lentes', 'gorra', 'cabello', 'cara', 'nariz', 'barba'];
  const o = {};
  for (const k of permitidas) if (decl[k] !== undefined) o[k] = decl[k];
  return { id: decl.id || idBase, acabado: 'detallado', ...o, ...extra };
}

/** Ejecuta la acción declarada del personaje en el instante `t` del plano. */
function actuar(personaje, accion, t, expresion) {
  const exp = expresion || undefined;
  switch (accion) {
    case 'hablar':
      return personaje.hablar(t, { intensidad: 1.1, ...(exp ? { expresion: exp } : {}) });
    case 'senalar':
      return personaje.senalar(t, exp ? { expresion: exp } : {});
    case 'pensar':
      return personaje.pensar(t, exp ? { expresion: exp } : {});
    case 'celebrar':
      return personaje.celebrar(t, exp ? { expresion: exp } : {});
    case 'frustrarse':
      return personaje.frustrarse(t);
    case 'reaccionar':
    default:
      return personaje.reaccionar(t, { expresion: exp || 'sorpresa', tInicio: 0.05 });
  }
}

/**
 * Tamaño nativo (px) del prop y franja vertical que ocupan sus textos (fracciones 0..1 del alto),
 * leídos de su SVG. Con eso el motor deja los TEXTOS fuera del subtítulo aunque el objeto la cruce.
 */
function tamanoProp(prop) {
  const svg = prop?.el?.querySelector?.('svg');
  const w = Number(svg?.getAttribute('width')) || 240;
  const h = Number(svg?.getAttribute('height')) || 240;
  let textoIni = 1;
  let textoFin = 0;
  for (const tx of svg?.querySelectorAll?.('text') || []) {
    const y = Number(tx.getAttribute('y'));
    const fs = Number(tx.getAttribute('font-size')) || 20;
    if (!Number.isFinite(y)) continue;
    textoIni = Math.min(textoIni, (y - fs) / h);
    textoFin = Math.max(textoFin, (y + fs * 0.3) / h);
  }
  if (textoFin <= textoIni) {
    textoIni = 0;
    textoFin = 1;
  }
  return { w, h, textoIni, textoFin };
}

function crearObjeto(capa, decl, idObj) {
  if (!decl || !decl.prop) return null;
  const prop = crearPropEstudio(capa, decl.prop, {
    id: idObj,
    ...(decl.texto !== undefined ? { titulo: String(decl.texto) } : {}),
    ...(decl.subtexto !== undefined ? { subtitulo: String(decl.subtexto) } : {}),
  });
  return { prop, ...tamanoProp(prop) };
}

/** Escala para que el objeto mida `alto` px sin pasar de `anchoMax`. */
function escalaObjeto(obj, alto, anchoMax) {
  return Math.min(alto / obj.h, anchoMax / obj.w);
}

/** y del centro del objeto para que el borde inferior de SUS TEXTOS quede por encima del subtítulo. */
function yCentroSobreSubtitulo(obj, s, yCentroDeseado) {
  const alto = obj.h * s;
  const finTextoRel = obj.textoFin * alto - alto / 2; // desde el centro
  return Math.min(yCentroDeseado, FRANJA_SUBTITULO_PLANO.yMin - 16 - finTextoRel);
}

// ---------------------------------------------------------------------------------------------
// situacion_cercana: plano medio del personaje → corte a primer plano con el objeto que lo cambia.
// datos: { escenario, personaje:{…rasgos, expresion, accion}, objeto?:{prop, texto, subtexto}, lado?, golpe? }
// ---------------------------------------------------------------------------------------------
function planosSituacionCercana(datos, idBeat, corte) {
  const lado = datos.lado === 'derecha' ? 'derecha' : 'izquierda';
  const sgn = lado === 'izquierda' ? 1 : -1; // hacia dónde mira el personaje
  const pDecl = datos.personaje || {};
  const accion = ACCIONES_PLANO_MAESTRO.includes(pDecl.accion) ? pDecl.accion : 'reaccionar';
  const escenario = datos.escenario || 'sala';
  const emocion = EMOCION_ESCENARIO[escenario] || 'cotidiano_calido';
  const atmosfera = { emocion, dof: 'ninguno', particulasLuz: 0 };

  const medio = ENCUADRES.medio;
  const cerca = ENCUADRES.cercano;
  return [
    {
      id: `${idBeat}_medio`,
      tipo: 'PM',
      desde: 0,
      hasta: corte,
      atmosfera,
      camara: { modo: 'dolly', zoom: [1.0, 1.05], orig: [360, 560] },
      construir({ capas }) {
        const esc = crearEscenario(capas, escenario, 3);
        crearPrimerTermino(capas, escenario, 3);
        const per = crearPersonajeCine(
          capas.heroe,
          opcionesPersonaje(pDecl, `${idBeat}-p`, {
            x: lado === 'izquierda' ? 300 : 420,
            y: encuadrarPorOjos(medio),
            escala: medio.escala,
            mirar: sgn,
          })
        );
        return { esc, per };
      },
      render(o, t) {
        o.esc.actualizar?.(t);
        o.per.hablar(t, { intensidad: 0.9, expresion: pDecl.expresionInicial || 'neutral' });
      },
    },
    {
      id: `${idBeat}_cercano`,
      tipo: 'PP',
      desde: corte,
      atmosfera,
      camara: { modo: 'pushIn', zoom: [1.0, 1.06], orig: [360, 520] },
      construir({ capas }) {
        const esc = crearEscenario(capas, escenario, 3);
        const per = crearPersonajeCine(
          capas.heroe,
          opcionesPersonaje(pDecl, `${idBeat}-p`, {
            x: lado === 'izquierda' ? 220 : 500,
            y: encuadrarPorOjos(cerca),
            escala: cerca.escala,
            mirar: sgn,
          })
        );
        const obj = crearObjeto(capas.frente, datos.objeto, `${idBeat}-obj`);
        let sObj = 1;
        let yObj = 560;
        if (obj) {
          sObj = escalaObjeto(obj, 820, 420);
          yObj = yCentroSobreSubtitulo(obj, sObj, 860);
        }
        return { esc, per, obj, sObj, yObj };
      },
      render(o, t, p) {
        o.esc.actualizar?.(t);
        actuar(o.per, accion, t, pDecl.expresion);
        if (o.obj) {
          const xFin = lado === 'izquierda' ? 540 : 180;
          const xIni = lado === 'izquierda' ? 980 : -260;
          const q = ease.back(tramo(p, 0.06, 0.32));
          o.obj.prop.poner({
            x: mezcla(xIni, xFin, q),
            y: o.yObj + Math.sin(t * 2.2) * 7,
            s: o.sObj,
            r: -10 * sgn + Math.sin(t * 1.7) * 2,
            op: 1,
          });
        }
      },
    },
  ];
}

// ---------------------------------------------------------------------------------------------
// objeto_heroe: el objeto entra en el decorado → corte a detalle que llena el cuadro.
// datos: { escenario, objeto:{prop, texto, subtexto}, golpe? }
// ---------------------------------------------------------------------------------------------
function planosObjetoHeroe(datos, idBeat, corte) {
  const escenario = datos.escenario || 'sala';
  const atmosfera = { emocion: EMOCION_ESCENARIO[escenario] || 'cotidiano_calido', dof: 'ninguno', particulasLuz: 0 };
  // Vista subjetiva: las manos sostienen el objeto y llenan el tercio inferior (nunca piso vacío).
  const plano = (sufijo, tipo, desde, hasta, alto, yDeseada, entrada) => ({
    id: `${idBeat}_${sufijo}`,
    tipo,
    desde,
    ...(hasta !== undefined ? { hasta } : {}),
    atmosfera,
    camara: entrada ? { modo: 'dolly', zoom: [1.0, 1.05], orig: [360, 560] } : { modo: 'pushIn', zoom: [1.0, 1.07], orig: [360, 520] },
    construir({ capas }) {
      const esc = crearEscenario(capas, escenario, 5);
      const obj = crearObjeto(capas.heroe, datos.objeto, `${idBeat}-${sufijo}`);
      const manos = crearManosPOV(capas.frente, { manga: datos.manga || '#2D6CDF' });
      const s = obj ? escalaObjeto(obj, alto, 640) : 1;
      const y = obj ? yCentroSobreSubtitulo(obj, s, yDeseada) : yDeseada;
      return { esc, obj, manos, s, y };
    },
    render(o, t, p) {
      o.esc.actualizar?.(t);
      if (o.obj) {
        const q = entrada ? ease.back(tramo(p, 0.0, 0.35)) : 1;
        const golpe = entrada ? 1 : 1 + Math.sin(Math.PI * tramo(p, 0, 0.18)) * 0.05;
        o.obj.prop.poner({
          x: 360 + Math.sin(t * 1.3) * 6,
          y: mezcla(o.y + 420, o.y, q) + Math.sin(t * 2.1) * 5,
          s: o.s * golpe,
          r: -4 + Math.sin(t * 1.1) * 1.5,
          op: 1,
        });
      }
      if (o.obj) {
        const medioAncho = (o.obj.w * o.s) / 2;
        const yManos = Math.min(1180, o.y + (o.obj.h * o.s) * 0.32);
        o.manos.animar(t, { modo: 'sostener', xIzq: 360 - medioAncho + 18, xDer: 360 + medioAncho - 18, y: yManos });
      }
    },
  });
  return [plano('entrada', 'PM', 0, corte, 900, 820, true), plano('detalle', 'PD', corte, undefined, 1200, 700, false)];
}

// ---------------------------------------------------------------------------------------------
// dos_personas: plano medio de los dos → corte al primer plano de quien reacciona.
// datos: { escenario, izquierda:{…rasgos, accion, expresion}, derecha:{…}, reacciona?: 'izquierda'|'derecha', golpe? }
// ---------------------------------------------------------------------------------------------
function planosDosPersonas(datos, idBeat, corte) {
  const escenario = datos.escenario || 'calle';
  const atmosfera = { emocion: EMOCION_ESCENARIO[escenario] || 'cotidiano_calido', dof: 'ninguno', particulasLuz: 0 };
  const izq = datos.izquierda || {};
  const der = datos.derecha || {};
  const reacciona = datos.reacciona === 'izquierda' ? 'izquierda' : 'derecha';
  const accionDe = (d, def) => (ACCIONES_PLANO_MAESTRO.includes(d.accion) ? d.accion : def);
  const dos = ENCUADRES.dos_medio;
  const cerca = ENCUADRES.cercano;
  return [
    {
      id: `${idBeat}_dos`,
      tipo: 'PM',
      desde: 0,
      hasta: corte,
      atmosfera,
      camara: { modo: 'dolly', zoom: [1.02, 1.06], orig: [360, 560] },
      construir({ capas }) {
        const esc = crearEscenario(capas, escenario, 7);
        crearPrimerTermino(capas, escenario, 7);
        const yPies = encuadrarPorOjos(dos);
        const a = crearPersonajeCine(capas.heroe, opcionesPersonaje(izq, `${idBeat}-a`, { x: 150, y: yPies, escala: dos.escala, mirar: 1 }));
        const b = crearPersonajeCine(capas.heroe, opcionesPersonaje(der, `${idBeat}-b`, { x: 580, y: yPies + 12, escala: dos.escala * 1.02, mirar: -1 }));
        return { esc, a, b };
      },
      render(o, t) {
        o.esc.actualizar?.(t);
        actuar(o.a, accionDe(izq, 'hablar'), t, izq.expresion);
        o.b.hablar(t, { intensidad: 0.5, expresion: der.expresionInicial || 'neutral' });
      },
    },
    {
      id: `${idBeat}_reaccion`,
      tipo: 'PP',
      desde: corte,
      atmosfera,
      camara: { modo: 'pushIn', zoom: [1.0, 1.06], orig: [360, 520] },
      construir({ capas }) {
        const esc = crearEscenario(capas, escenario, 7);
        const decl = reacciona === 'derecha' ? der : izq;
        const per = crearPersonajeCine(
          capas.heroe,
          opcionesPersonaje(decl, `${idBeat}-${reacciona === 'derecha' ? 'b' : 'a'}`, {
            x: reacciona === 'derecha' ? 470 : 250,
            y: encuadrarPorOjos(cerca),
            escala: cerca.escala,
            mirar: reacciona === 'derecha' ? -1 : 1,
          })
        );
        return { esc, per, decl };
      },
      render(o, t) {
        o.esc.actualizar?.(t);
        actuar(o.per, accionDe(o.decl, 'reaccionar'), t, o.decl.expresion);
      },
    },
  ];
}

// ---------------------------------------------------------------------------------------------
// Rótulos del motor: grandes (≥ 40 px), con contorno, siempre en el tercio superior (lejos del subtítulo).
// ---------------------------------------------------------------------------------------------
const TINTA_ROTULO = '#14121F';

/** Etiqueta tipo ficha (ANTES / AHORA). Devuelve el grupo para animarlo con posicionarGrupo. */
function crearFicha(capa, idFicha, texto, color) {
  const svg = asegurarSVG(capa, `pm-ficha-${idFicha}`);
  const g = svgEl('g', { 'data-vc-rotulo': idFicha }, svg);
  const txt = String(texto || '').toUpperCase();
  const ancho = Math.max(150, txt.length * 30 + 56);
  svgEl('rect', { x: -ancho / 2, y: -40, width: ancho, height: 80, rx: 22, fill: color, stroke: TINTA_ROTULO, 'stroke-width': 5 }, g);
  textoSvg(g, txt, { x: 0, y: 16, fs: 46, color: '#FFFFFF', trazo: TINTA_ROTULO, grosorTrazo: 6 });
  return g;
}

/** Cifra grande con contorno grueso y unidad debajo. */
function crearCifra(capa, idCifra, valor, unidad, color) {
  const svg = asegurarSVG(capa, `pm-cifra-${idCifra}`);
  const g = svgEl('g', { 'data-vc-rotulo': idCifra }, svg);
  const v = String(valor || '');
  const fs = v.length <= 4 ? 170 : v.length <= 6 ? 140 : 116;
  textoSvg(g, v, { x: 0, y: 40, fs, color, trazo: TINTA_ROTULO, grosorTrazo: 16 });
  if (unidad) textoSvg(g, String(unidad).toUpperCase(), { x: 0, y: 112, fs: 46, color: '#FFFFFF', trazo: TINTA_ROTULO, grosorTrazo: 9 });
  return g;
}

/** Entrada con rebote y vida hasta el final del plano. */
function animarRotulo(g, t, p, { x, y, inicio = 0.06, fin = 0.3, rot = 0 }) {
  const q = ease.back(tramo(p, inicio, fin));
  const vivo = Math.sin(t * 2.4) * 4;
  posicionarGrupo(g, { x, y: y + vivo, escala: mezcla(1.7, 1, q), rot: rot + Math.sin(t * 1.6) * 1.5, opacidad: tramo(p, inicio, inicio + 0.06) });
}

// ---------------------------------------------------------------------------------------------
// comparacion: el mismo personaje en dos estados (ANTES → AHORA), dos primeros planos espejados.
// datos: { escenario, personaje, antes:{etiqueta, expresion, accion, objeto?}, despues:{…, escenario?}, golpe? }
// ---------------------------------------------------------------------------------------------
function planosComparacion(datos, idBeat, corte) {
  const pDecl = datos.personaje || {};
  const cerca = ENCUADRES.cercano;
  const lados = [
    { decl: datos.antes || {}, sufijo: 'antes', lado: 'izquierda', escenario: datos.escenario || 'sala', color: '#D9534F', defEtq: 'ANTES' },
    { decl: datos.despues || {}, sufijo: 'despues', lado: 'derecha', escenario: datos.despues?.escenario || datos.escenario || 'sala', color: '#2BA36B', defEtq: 'AHORA' },
  ];
  return lados.map((L, i) => {
    const sgn = L.lado === 'izquierda' ? 1 : -1;
    const atmosfera = { emocion: EMOCION_ESCENARIO[L.escenario] || 'cotidiano_calido', dof: 'ninguno', particulasLuz: 0 };
    return {
      id: `${idBeat}_${L.sufijo}`,
      tipo: 'PP',
      desde: i === 0 ? 0 : corte,
      ...(i === 0 ? { hasta: corte } : {}),
      atmosfera,
      camara: { modo: 'pushIn', zoom: [1.0, 1.06], orig: [360, 520] },
      construir({ capas }) {
        const esc = crearEscenario(capas, L.escenario, 11 + i);
        const per = crearPersonajeCine(
          capas.heroe,
          opcionesPersonaje(pDecl, `${idBeat}-p`, { x: L.lado === 'izquierda' ? 220 : 500, y: encuadrarPorOjos(cerca), escala: cerca.escala, mirar: sgn })
        );
        const obj = crearObjeto(capas.frente, L.decl.objeto, `${idBeat}-${L.sufijo}-obj`);
        const sObj = obj ? escalaObjeto(obj, 820, 420) : 1;
        const yObj = obj ? yCentroSobreSubtitulo(obj, sObj, 860) : 0;
        const ficha = crearFicha(capas.frente, `${idBeat}-${L.sufijo}`, L.decl.etiqueta || L.defEtq, L.color);
        return { esc, per, obj, sObj, yObj, ficha };
      },
      render(o, t, p) {
        o.esc.actualizar?.(t);
        actuar(o.per, ACCIONES_PLANO_MAESTRO.includes(L.decl.accion) ? L.decl.accion : 'hablar', t, L.decl.expresion);
        if (o.obj) {
          const q = ease.back(tramo(p, 0.1, 0.36));
          const xFin = L.lado === 'izquierda' ? 540 : 180;
          const xIni = L.lado === 'izquierda' ? 980 : -260;
          o.obj.prop.poner({ x: mezcla(xIni, xFin, q), y: o.yObj + Math.sin(t * 2.2) * 7, s: o.sObj, r: -10 * sgn + Math.sin(t * 1.7) * 2, op: 1 });
        }
        // La ficha va del lado contrario a la cara, en el tercio superior
        animarRotulo(o.ficha, t, p, { x: L.lado === 'izquierda' ? 545 : 175, y: 120, rot: -4 * sgn });
      },
    };
  });
}

// ---------------------------------------------------------------------------------------------
// dato_grande: el personaje lo cuenta (PM) → la cifra cae en el tercio superior y él reacciona (PP).
// datos: { escenario, personaje:{…, expresion}, dato:{valor ≤ 8, unidad ≤ 14}, golpe? }
// ---------------------------------------------------------------------------------------------
function planosDatoGrande(datos, idBeat, corte) {
  const pDecl = datos.personaje || {};
  const escenario = datos.escenario || 'sala';
  const atmosfera = { emocion: EMOCION_ESCENARIO[escenario] || 'cotidiano_calido', dof: 'ninguno', particulasLuz: 0 };
  const medio = ENCUADRES.medio;
  // Primer plano más abierto que `cercano` para dejar el tercio superior libre para la cifra.
  const reaccion = { yOjos: 630, escala: 4.8 };
  return [
    {
      id: `${idBeat}_cuenta`,
      tipo: 'PM',
      desde: 0,
      hasta: corte,
      atmosfera,
      camara: { modo: 'dolly', zoom: [1.0, 1.05], orig: [360, 560] },
      construir({ capas }) {
        const esc = crearEscenario(capas, escenario, 13);
        crearPrimerTermino(capas, escenario, 13);
        const per = crearPersonajeCine(capas.heroe, opcionesPersonaje(pDecl, `${idBeat}-p`, { x: 330, y: encuadrarPorOjos(medio), escala: medio.escala, mirar: 1 }));
        return { esc, per };
      },
      render(o, t) {
        o.esc.actualizar?.(t);
        o.per.hablar(t, { intensidad: 1.0, expresion: pDecl.expresionInicial || 'neutral' });
      },
    },
    {
      id: `${idBeat}_cifra`,
      tipo: 'PP',
      desde: corte,
      atmosfera,
      camara: { modo: 'pushIn', zoom: [1.0, 1.05], orig: [360, 420] },
      construir({ capas }) {
        const esc = crearEscenario(capas, escenario, 13);
        crearPrimerTermino(capas, escenario, 14);
        const per = crearPersonajeCine(capas.heroe, opcionesPersonaje(pDecl, `${idBeat}-p`, { x: 300, y: encuadrarPorOjos(reaccion), escala: reaccion.escala, mirar: 1 }));
        const d = datos.dato || {};
        const cifra = crearCifra(capas.frente, `${idBeat}-cifra`, d.valor, d.unidad, d.color || '#FFD166');
        return { esc, per, cifra };
      },
      render(o, t, p) {
        o.esc.actualizar?.(t);
        o.per.reaccionar(t, { expresion: pDecl.expresion || 'shock', tInicio: 0.12 });
        animarRotulo(o.cifra, t, p, { x: 360, y: 210, inicio: 0.02, fin: 0.22, rot: -3 });
      },
    },
  ];
}

// ---------------------------------------------------------------------------------------------
// lugar: plano general del sitio con el personaje entrando → plano medio cuando llega y actúa.
// datos: { escenario, personaje:{…, accion, expresion}, golpe? }
// ---------------------------------------------------------------------------------------------
function planosLugar(datos, idBeat, corte) {
  const pDecl = datos.personaje || {};
  const escenario = datos.escenario || 'calle';
  const atmosfera = { emocion: EMOCION_ESCENARIO[escenario] || 'cotidiano_calido', dof: 'ninguno', particulasLuz: 0 };
  const medio = ENCUADRES.medio;
  return [
    {
      id: `${idBeat}_general`,
      tipo: 'PG',
      desde: 0,
      hasta: corte,
      atmosfera,
      camara: { modo: 'dolly', zoom: [1.06, 1.0], orig: [360, 620] },
      construir({ capas }) {
        const esc = crearEscenario(capas, escenario, 17);
        crearPrimerTermino(capas, escenario, 17);
        // Sigue al personaje que entra caminando: plano entero cercano, el cuerpo llena el tercio inferior.
        const per = crearPersonajeCine(capas.heroe, opcionesPersonaje(pDecl, `${idBeat}-p`, { x: -160, y: encuadrarPorOjos({ yOjos: 470, escala: 3.4 }), escala: 3.4, mirar: 1 }));
        return { esc, per };
      },
      render(o, t, p) {
        o.esc.actualizar?.(t);
        o.per.poner({ x: mezcla(-160, 330, ease.out(tramo(p, 0, 0.85))) });
        if (p < 0.85) o.per.caminar(t);
        else o.per.hablar(t, { intensidad: 0.5, expresion: pDecl.expresionInicial || 'neutral' });
      },
    },
    {
      id: `${idBeat}_llega`,
      tipo: 'PM',
      desde: corte,
      atmosfera,
      camara: { modo: 'pushIn', zoom: [1.0, 1.06], orig: [360, 520] },
      construir({ capas }) {
        const esc = crearEscenario(capas, escenario, 17);
        crearPrimerTermino(capas, escenario, 17);
        const per = crearPersonajeCine(capas.heroe, opcionesPersonaje(pDecl, `${idBeat}-p`, { x: 330, y: encuadrarPorOjos(medio), escala: medio.escala, mirar: 1 }));
        return { esc, per };
      },
      render(o, t) {
        o.esc.actualizar?.(t);
        actuar(o.per, ACCIONES_PLANO_MAESTRO.includes(pDecl.accion) ? pDecl.accion : 'pensar', t, pDecl.expresion);
      },
    },
  ];
}

const CONSTRUCTORES = {
  situacion_cercana: planosSituacionCercana,
  objeto_heroe: planosObjetoHeroe,
  dos_personas: planosDosPersonas,
  comparacion: planosComparacion,
  dato_grande: planosDatoGrande,
  lugar: planosLugar,
};

/** ¿La plantilla es un plano maestro (y no una plantilla clásica de la fábrica)? */
export function esPlanoMaestro(nombre) {
  return Object.prototype.hasOwnProperty.call(CONSTRUCTORES, nombre);
}

/**
 * Construye el beat de un plano maestro a partir de su declaración de escenas.json.
 * @param {object} beat  `{ id, plantilla, datos }`
 * @param {{ indice:number, anclas:object|null }} ctx
 */
export function crearPlanoMaestro(beat, { indice = 0, anclas = null } = {}) {
  const idBeat = beat.id || `beat_${String(indice + 1).padStart(2, '0')}`;
  const constructor = CONSTRUCTORES[beat.plantilla];
  if (!constructor) throw new Error(`[planosMaestros] Plano maestro desconocido "${beat.plantilla}".`);
  const datos = beat.datos || {};
  if (datos.escenario !== undefined && !ESCENARIOS_PLANO_MAESTRO.includes(datos.escenario)) {
    throw new Error(`[planosMaestros] escenario "${datos.escenario}" inválido en ${idBeat}.`);
  }
  if (datos.objeto?.prop !== undefined && !PROPS_PLANO_MAESTRO.includes(datos.objeto.prop)) {
    throw new Error(`[planosMaestros] objeto.prop "${datos.objeto.prop}" inválido en ${idBeat}.`);
  }
  const anclasBeat = anclas?.[idBeat] || null;
  const corte = resolverCorte(datos, anclasBeat, indice === 0);
  const planos = constructor(datos, idBeat, corte);
  const escena = componerEscenaCine({
    numero: indice + 1,
    id: idBeat,
    anclas,
    planos,
    subtitulos: beat.subtitulos !== undefined ? beat.subtitulos : true,
    semilla: Number(beat.semilla) || (indice + 1) * 101,
  });
  escena._declarativo = true;
  escena._plantilla = beat.plantilla;
  escena._planoMaestro = true;
  return escena;
}
