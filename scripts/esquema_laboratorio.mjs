// Validación de escenas.json con motor "laboratorio2d" (@libreria/laboratorio2d).
// El modelo de producción solo llena DATOS: se rechazan coordenadas, escalas y cámara,
// plantillas, objetos, fondos y acentos fuera del catálogo, y campos obligatorios vacíos.
// Devuelve la misma forma que validarEscenasJson: { ok, errores, avisos, resumen }.
import { errorDeFoto } from '../motor/fotografias.js';
import { TIPOS_FILA } from '../libreria/laboratorio2d/escena.js';
import {
  PLANTILLAS_LAB,
  OBJETOS_LAB,
  FONDOS_LAB,
  ACENTOS_NOMBRES_LAB,
  FIGURAS_LAB,
  ACTORES_DIRECTOR,
  OBLIGATORIO_BIBLIOTECA,
  VALORES_BIBLIOTECA,
  VERBOS_DIRECTOR,
  RELACIONES_DIRECTOR,
  FORMAS_PUNTOS,
  TAMANOS_DIRECTOR,
  CAMARAS_DIRECTOR,
  SUBTITULOS_DIRECTOR,
  VERSION_ESCENAS_DIRECTOR,
} from '../libreria/laboratorio2d/catalogo.js';

const REGEX_ID_BEAT = /^beat_\d{2,3}$/;
const CLAVES_PROHIBIDAS = new Set([
  'x', 'y', 'escala', 'rot', 'rotacion', 'camara', 'foco', 'destino', 'zoom', 'pan', 'posicion', 'coordenadas', 'reencuadre', 'tEntra',
]);
const ACCIONES_OBJETO = ['abrir'];
const VISUALES_DATO = ['matriz', 'trazo', 'cronometro'];
const FORMAS_TRAZO = ['pulso', 'sube', 'baja', 'plano'];

function normalizar(s) {
  return String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9ñ$%]/g, '');
}

export function validarEscenasLaboratorio(escenas, { guionJson = null, anclas = null } = {}) {
  if (escenas?.version === VERSION_ESCENAS_DIRECTOR) return validarEscenasDirector(escenas, { guionJson, anclas });
  const errores = [];
  const avisos = [];
  const err = (regla, mensaje, beat = null) => errores.push({ regla, beat, mensaje });
  const warn = (regla, mensaje, beat = null) => avisos.push({ regla, beat, mensaje });

  if (escenas.fondo !== undefined && !FONDOS_LAB.includes(escenas.fondo)) {
    err('fondo_invalido', `fondo "${escenas.fondo}" inválido. Usa: ${FONDOS_LAB.join(', ')}.`);
  }
  if (!Array.isArray(escenas.beats) || escenas.beats.length === 0) {
    err('beats_vacios', 'escenas.json debe incluir un arreglo no vacío "beats".');
    return { ok: false, errores, avisos, resumen: { totalBeats: 0, totalSfx: 0 } };
  }

  // Coordenadas / cámara en cualquier nivel de datos.
  const buscarProhibidas = (valor, ruta, etiqueta) => {
    if (!valor || typeof valor !== 'object') return;
    for (const [k, v] of Object.entries(valor)) {
      if (CLAVES_PROHIBIDAS.has(k)) {
        err('coordenadas_prohibidas', `${ruta}.${k}: el Laboratorio 2D no acepta coordenadas, escalas ni cámara; el encuadre lo resuelve el motor.`, etiqueta);
      }
      buscarProhibidas(v, `${ruta}.${k}`, etiqueta);
    }
  };
  const acentoOk = (a, ruta, etiqueta) => {
    if (a !== undefined && !ACENTOS_NOMBRES_LAB.includes(a)) {
      err('acento_invalido', `${ruta}: acento "${a}" inválido. Usa: ${ACENTOS_NOMBRES_LAB.join(', ')}.`, etiqueta);
    }
  };
  const objetoOk = (o, ruta, etiqueta, obligatorio = true) => {
    if (o === undefined && !obligatorio) return;
    if (!o || typeof o !== 'object') return err('objeto_falta', `${ruta}: falta el objeto { tipo }.`, etiqueta);
    if (!OBJETOS_LAB.includes(o.tipo)) err('objeto_invalido', `${ruta}.tipo "${o.tipo}" inválido. Usa: ${OBJETOS_LAB.join(', ')}.`, etiqueta);
    if (o.accion !== undefined && !ACCIONES_OBJETO.includes(o.accion)) err('accion_invalida', `${ruta}.accion "${o.accion}" inválida. Usa: ${ACCIONES_OBJETO.join(', ')}.`, etiqueta);
    acentoOk(o.acento, `${ruta}.acento`, etiqueta);
  };
  const texto = (v, ruta, etiqueta, max) => {
    if (typeof v !== 'string' || !v.trim()) return err('texto_falta', `${ruta}: texto obligatorio.`, etiqueta);
    if (max && v.length > max) warn('texto_largo', `${ruta}: "${v}" tiene ${v.length} caracteres (máximo recomendado ${max}).`, etiqueta);
  };

  const idsVistos = new Set();
  escenas.beats.forEach((beat, i) => {
    const etiqueta = beat?.id || `beats[${i}]`;
    if (errorDeFoto(beat?.foto)) err('foto_invalida', `${etiqueta}: ${errorDeFoto(beat.foto)}`, etiqueta);
    if (i === 0 && errorDeFoto(escenas.foto)) err('foto_invalida', errorDeFoto(escenas.foto));
    if (!beat || typeof beat !== 'object') return err('beat_invalido', `beats[${i}] no es un objeto.`, etiqueta);
    if (typeof beat.id !== 'string' || !REGEX_ID_BEAT.test(beat.id)) err('id_beat_formato', `ID "${beat.id}" debe cumplir beat_XX.`, etiqueta);
    else if (idsVistos.has(beat.id)) err('id_beat_duplicado', `ID duplicado "${beat.id}".`, etiqueta);
    else idsVistos.add(beat.id);
    if (!PLANTILLAS_LAB.includes(beat.plantilla)) {
      err('plantilla_invalida', `plantilla "${beat.plantilla}" inválida. Usa: ${PLANTILLAS_LAB.join(', ')}.`, etiqueta);
      return;
    }
    if (beat.fondo !== undefined && !FONDOS_LAB.includes(beat.fondo)) err('fondo_invalido', `fondo "${beat.fondo}" inválido.`, etiqueta);
    const d = beat.datos || {};
    buscarProhibidas(d, 'datos', etiqueta);
    acentoOk(d.acento, 'datos.acento', etiqueta);

    switch (beat.plantilla) {
      case 'objeto':
        objetoOk(d.objeto, 'datos.objeto', etiqueta);
        if (d.titular !== undefined) texto(d.titular, 'datos.titular', etiqueta, 28);
        (Array.isArray(d.llamadas) ? d.llamadas : []).forEach((ll, k) => {
          texto(ll?.parte, `datos.llamadas[${k}].parte`, etiqueta);
          texto(ll?.texto, `datos.llamadas[${k}].texto`, etiqueta, 22);
        });
        if (Array.isArray(d.llamadas) && d.llamadas.length > 2) warn('llamadas_max', 'solo se usan las 2 primeras llamadas.', etiqueta);
        break;
      case 'dato':
        if (!Number.isFinite(Number(d.valor))) err('valor_falta', 'datos.valor numérico obligatorio.', etiqueta);
        if (d.visual !== undefined && !VISUALES_DATO.includes(d.visual)) err('visual_invalido', `datos.visual "${d.visual}" inválido. Usa: ${VISUALES_DATO.join(', ')}.`, etiqueta);
        if (d.forma !== undefined && !FORMAS_TRAZO.includes(d.forma)) err('forma_invalida', `datos.forma "${d.forma}" inválida. Usa: ${FORMAS_TRAZO.join(', ')}.`, etiqueta);
        if ((d.visual || 'matriz') === 'matriz') {
          const total = Number(d.total ?? 100);
          if (!(total > 0 && total <= 100)) err('total_invalido', 'datos.total debe estar entre 1 y 100.', etiqueta);
        }
        break;
      case 'ficha':
        texto(d.nombre, 'datos.nombre', etiqueta, 32);
        objetoOk(d.objeto, 'datos.objeto', etiqueta, false);
        break;
      case 'comparacion':
        for (const lado of ['izquierda', 'derecha']) {
          const L = d[lado];
          if (!L || typeof L !== 'object') {
            err('lado_falta', `datos.${lado} obligatorio { etiqueta, valor }.`, etiqueta);
            continue;
          }
          texto(L.etiqueta, `datos.${lado}.etiqueta`, etiqueta, 16);
          if (!Number.isFinite(Number(L.valor))) err('valor_falta', `datos.${lado}.valor numérico obligatorio.`, etiqueta);
          acentoOk(L.acento, `datos.${lado}.acento`, etiqueta);
          objetoOk(L.objeto, `datos.${lado}.objeto`, etiqueta, false);
        }
        break;
      case 'mecanismo': {
        const pasos = Array.isArray(d.pasos) ? d.pasos : [];
        if (pasos.length < 2 || pasos.length > 3) err('pasos_cantidad', 'datos.pasos necesita 2 o 3 elementos { objeto, etiqueta }.', etiqueta);
        pasos.forEach((p, k) => {
          objetoOk(p?.objeto, `datos.pasos[${k}].objeto`, etiqueta);
          texto(p?.etiqueta, `datos.pasos[${k}].etiqueta`, etiqueta, 18);
        });
        break;
      }
      case 'particulas':
        if (d.figura !== undefined && !FIGURAS_LAB.includes(d.figura)) err('figura_invalida', `datos.figura "${d.figura}" inválida. Usa: ${FIGURAS_LAB.join(', ')}.`, etiqueta);
        acentoOk(d.acento2, 'datos.acento2', etiqueta);
        break;
      default:
        break;
    }

    // corte / golpe deben ser palabras que se dicen en el beat (si hay anclas).
    const palabras = anclas?.[beat.id]?.palabras;
    if (Array.isArray(palabras)) {
      const dichas = new Set(palabras.map((p) => normalizar(p.txt)));
      for (const campo of ['corte', 'golpe']) {
        if (d[campo] !== undefined && !dichas.has(normalizar(d[campo]))) {
          warn('palabra_no_dicha', `datos.${campo} "${d[campo]}" no aparece en la narración del beat; se usará el tiempo por defecto.`, etiqueta);
        }
      }
    }
  });

  if (guionJson && Array.isArray(guionJson.beats)) {
    const idsGuion = guionJson.beats.map((b) => b.id).filter(Boolean);
    for (const id of idsGuion) if (!idsVistos.has(id)) err('beat_sin_escena', `${id} está en guion.json pero no en escenas.json.`, id);
    for (const id of idsVistos) if (!idsGuion.includes(id)) err('escena_sin_guion', `${id} está en escenas.json pero no en guion.json.`, id);
  }

  return { ok: errores.length === 0, errores, avisos, resumen: { totalBeats: escenas.beats.length, totalSfx: 0 } };
}

/* ------------------------------------------------------------------------------------------
 * escenas/2 — director de plano secuencia: actores + acciones atadas a palabras.
 * ---------------------------------------------------------------------------------------- */
const VERBOS_PUNTOS = ['marcar', 'sumar', 'restar', 'reorganizar', 'viajar'];
const VERBOS_CONTAR = { contar: ['cifra', 'barra'], valor: ['deslizador', 'barra'] };
const MAX_TEXTO_ACTOR = { etiqueta: 30, titular: 40 };

function buscarPalabra(anclasBeat, clave) {
  if (!anclasBeat || !Array.isArray(anclasBeat.palabras)) return null;
  const s = String(clave ?? '').trim();
  if (s === 'inicio') return true;
  const [w, nStr] = s.split('#');
  const n = Math.max(1, Number(nStr) || 1);
  const buscada = normalizar(w);
  return anclasBeat.palabras.filter((p) => normalizar(p.txt) === buscada).length >= n;
}

export function validarEscenasDirector(escenas, { guionJson = null, anclas = null } = {}) {
  const errores = [];
  const avisos = [];
  const err = (regla, mensaje, beat = null) => errores.push({ regla, beat, mensaje });
  const warn = (regla, mensaje, beat = null) => avisos.push({ regla, beat, mensaje });
  const resumen = () => ({ totalBeats: Array.isArray(escenas.beats) ? escenas.beats.length : 0, totalSfx: 0 });

  if (escenas.fondo !== undefined && !FONDOS_LAB.includes(escenas.fondo)) err('fondo_invalido', `fondo "${escenas.fondo}" inválido. Usa: ${FONDOS_LAB.join(', ')}.`);
  if (escenas.subtitulos !== undefined && !SUBTITULOS_DIRECTOR.includes(escenas.subtitulos)) err('subtitulos_invalidos', `subtitulos "${escenas.subtitulos}" inválido. Usa: ${SUBTITULOS_DIRECTOR.join(', ')}.`);

  // Sin coordenadas en ningún nivel (la cámara solo admite intenciones del catálogo en acciones).
  const buscar = (valor, ruta, etiqueta) => {
    if (!valor || typeof valor !== 'object') return;
    for (const [k, v] of Object.entries(valor)) {
      if (CLAVES_PROHIBIDAS.has(k) && !(k === 'camara' && typeof v === 'string')) {
        err('coordenadas_prohibidas', `${ruta}.${k}: el director no acepta coordenadas ni escalas; coloca con relaciones (${RELACIONES_DIRECTOR.join(', ')}).`, etiqueta);
      }
      buscar(v, `${ruta}.${k}`, etiqueta);
    }
  };
  buscar(escenas.actores, 'actores', null);
  buscar(escenas.beats, 'beats', null);

  const actores = escenas.actores;
  if (!actores || typeof actores !== 'object' || !Object.keys(actores).length) {
    err('actores_vacios', 'escenas/2 necesita "actores" con al menos un actor.');
    return { ok: false, errores, avisos, resumen: resumen() };
  }
  for (const [nombre, def] of Object.entries(actores)) {
    const ruta = `actores.${nombre}`;
    if (!/^[a-z][a-z0-9_]*$/.test(nombre)) err('actor_nombre', `${ruta}: usa minúsculas, números y _.`);
    const permitidos = ACTORES_DIRECTOR[def?.tipo];
    if (!permitidos) {
      err('actor_tipo', `${ruta}.tipo "${def?.tipo}" inválido. Usa: ${Object.keys(ACTORES_DIRECTOR).join(', ')}.`);
      continue;
    }
    for (const k of Object.keys(def)) if (k !== 'tipo' && !permitidos.includes(k)) err('actor_campo', `${ruta}.${k}: campo no admitido para ${def.tipo}. Usa: ${permitidos.join(', ')}.`);
    if (def.acento !== undefined && !ACENTOS_NOMBRES_LAB.includes(def.acento)) err('acento_invalido', `${ruta}.acento "${def.acento}" inválido. Usa: ${ACENTOS_NOMBRES_LAB.join(', ')}.`);
    if (def.tamano !== undefined && !TAMANOS_DIRECTOR[def.tamano]) err('tamano_invalido', `${ruta}.tamano "${def.tamano}" inválido. Usa: ${Object.keys(TAMANOS_DIRECTOR).join(', ')}.`);
    if (def.tipo === 'objeto' && !OBJETOS_LAB.includes(def.objeto)) err('objeto_invalido', `${ruta}.objeto "${def.objeto}" inválido. Usa: ${OBJETOS_LAB.join(', ')}.`);
    for (const [k, validos] of Object.entries(VALORES_BIBLIOTECA[def.tipo] || {})) {
      if (def[k] === undefined ? OBLIGATORIO_BIBLIOTECA[def.tipo] === k : !validos.includes(def[k])) err('biblioteca_invalida', `${ruta}.${k} "${def[k] ?? ''}" inválido. Usa: ${validos.join(', ')}.`);
    }
    if ((def.tipo === 'etiqueta' || def.tipo === 'titular') && (typeof def.texto !== 'string' || !def.texto.trim())) err('texto_falta', `${ruta}.texto obligatorio.`);
    if (MAX_TEXTO_ACTOR[def.tipo] && String(def.texto || '').length > MAX_TEXTO_ACTOR[def.tipo]) warn('texto_largo', `${ruta}.texto tiene ${def.texto.length} caracteres (máximo ${MAX_TEXTO_ACTOR[def.tipo]}).`);
    if (def.tipo === 'puntos') {
      if (def.forma !== undefined && !FORMAS_PUNTOS.includes(def.forma)) err('forma_invalida', `${ruta}.forma "${def.forma}" inválida. Usa: ${FORMAS_PUNTOS.join(', ')}.`);
      const max = Number(def.maximo ?? def.cantidad);
      if (!Number.isFinite(max) || max < 1 || max > 400) err('puntos_cantidad', `${ruta}: maximo/cantidad entre 1 y 400.`);
    }
    if ((def.tipo === 'cifra' || def.tipo === 'barra') && !Number.isFinite(Number(def.valor))) err('valor_falta', `${ruta}.valor numérico obligatorio.`);
    if (def.tipo === 'linea_tiempo' && !(Number(def.hasta) > Number(def.desde))) err('linea_rango', `${ruta}: "hasta" debe ser mayor que "desde".`);
    if (def.figura !== undefined && !((def.tipo === 'puntos' && def.figura === 'billete') || (def.tipo === 'barra' && def.figura === 'billetes'))) err('figura_invalida', `${ruta}.figura: puntos admite "billete" y barra admite "billetes".`);
    if (def.tipo === 'pantalla' || def.tipo === 'documento' || def.tipo === 'cajero') {
      const filas = Array.isArray(def.filas) ? def.filas : [];
      if (!filas.length) err('filas_faltan', `${ruta}.filas: arreglo no vacío obligatorio.`);
      const ids = new Set();
      let alto = 0;
      const ALTO_FILAS = { dato: 128, texto: 64, boton: 104, mensaje: 108, video: 212, linea: 80 };
      filas.forEach((f, k) => {
        const rf = `${ruta}.filas[${k}]`;
        if (typeof f?.id !== 'string' || !/^[a-z][a-z0-9_]*$/.test(f.id)) err('fila_id', `${rf}.id obligatorio (minúsculas y _).`);
        else if (ids.has(f.id)) err('fila_id', `${rf}.id "${f.id}" repetido.`);
        ids.add(f?.id);
        if (!TIPOS_FILA.includes(f?.tipo)) err('fila_tipo', `${rf}.tipo "${f?.tipo}" inválido. Usa: ${TIPOS_FILA.join(', ')}.`);
        alto += ALTO_FILAS[f?.tipo] || 64;
        const txt = String(f?.texto ?? f?.etiqueta ?? '');
        const max = f?.tipo === 'mensaje' ? 18 : f?.tipo === 'linea' ? 20 : 22;
        if (txt.length > max) warn('fila_texto_largo', `${rf}: "${txt}" tiene ${txt.length} caracteres (máximo ${max} para ${f.tipo}).`);
        if (f?.acento !== undefined && !ACENTOS_NOMBRES_LAB.includes(f.acento)) err('acento_invalido', `${rf}.acento inválido.`);
      });
      if (def.tipo === 'pantalla' && alto > 820 - 130) err('pantalla_llena', `${ruta}: las filas suman ${alto} de alto y la pantalla admite 690. Quita filas o usa otra pantalla.`);
      if (def.tipo === 'cajero' && alto > 260) err('pantalla_llena', `${ruta}: las filas suman ${alto} de alto y el cajero admite 260 (2 filas).`);
      if (def.tipo === 'cajero' && ids.has('ranura')) err('fila_id', `${ruta}: "ranura" es una fila reservada del cajero.`);
    }
  }

  if (!Array.isArray(escenas.beats) || !escenas.beats.length) {
    err('beats_vacios', 'escenas.json debe incluir un arreglo no vacío "beats".');
    return { ok: false, errores, avisos, resumen: resumen() };
  }
  const usados = new Set();
  const enMundo = new Set();
  const idsVistos = new Set();
  escenas.beats.forEach((beat, i) => {
    const etiqueta = beat?.id || `beats[${i}]`;
    if (errorDeFoto(beat?.foto)) err('foto_invalida', `${etiqueta}: ${errorDeFoto(beat.foto)}`, etiqueta);
    if (i === 0 && errorDeFoto(escenas.foto)) err('foto_invalida', errorDeFoto(escenas.foto));
    if (typeof beat?.id !== 'string' || !REGEX_ID_BEAT.test(beat.id)) err('id_beat_formato', `ID "${beat?.id}" debe cumplir beat_XX.`, etiqueta);
    else if (idsVistos.has(beat.id)) err('id_beat_duplicado', `ID duplicado "${beat.id}".`, etiqueta);
    idsVistos.add(beat?.id);
    const acciones = Array.isArray(beat?.acciones) ? beat.acciones : [];
    // Dirección: cada beat sostiene lo que se dice con varias acciones (no una imagen quieta).
    if (acciones.length < 3) err('beat_pocas_acciones', `${etiqueta}: ${acciones.length} acción(es); se exigen al menos 3 para sostener lo que se dice.`, etiqueta);
    acciones.forEach((a, j) => {
      const ruta = `${etiqueta}.acciones[${j}]`;
      if (!VERBOS_DIRECTOR.includes(a?.hacer)) return err('verbo_invalido', `${ruta}.hacer "${a?.hacer}" inválido. Usa: ${VERBOS_DIRECTOR.join(', ')}.`, etiqueta);
      const def = actores[a.actor];
      if (!def) return err('actor_desconocido', `${ruta}.actor "${a.actor}" no está en actores.`, etiqueta);
      usados.add(a.actor);
      if (typeof a.en !== 'string' || !a.en.trim()) err('palabra_falta', `${ruta}.en: palabra de la voz obligatoria (o "inicio").`, etiqueta);
      else if (anclas?.[beat.id] && !buscarPalabra(anclas[beat.id], a.en)) warn('palabra_no_dicha', `${ruta}.en "${a.en}" no se dice en ${beat.id} (usa "palabra#2" para la segunda vez).`, etiqueta);
      if (a.camara !== undefined && !CAMARAS_DIRECTOR.includes(a.camara)) err('camara_invalida', `${ruta}.camara "${a.camara}" inválida. Usa: ${CAMARAS_DIRECTOR.join(', ')}.`, etiqueta);
      const rels = RELACIONES_DIRECTOR.filter((r) => a[r] !== undefined);
      if (rels.length > 1) err('relaciones_multiples', `${ruta}: usa una sola relación (${rels.join(', ')}).`, etiqueta);
      for (const r of rels) {
        if (!actores[a[r]]) err('relacion_actor', `${ruta}.${r} "${a[r]}" no está en actores.`, etiqueta);
        else if (!enMundo.has(a[r])) err('relacion_sin_aparecer', `${ruta}.${r} "${a[r]}" todavía no apareció.`, etiqueta);
      }
      if (a.hacer === 'aparecer') {
        enMundo.add(a.actor);
        return;
      }
      if (!enMundo.has(a.actor)) err('actor_sin_aparecer', `${ruta}: "${a.actor}" se usa antes de aparecer.`, etiqueta);
      if (['tocar', 'cambiar', 'subrayar', 'mostrar'].includes(a.hacer)) {
        if (!['pantalla', 'documento', 'cajero'].includes(def.tipo)) err('verbo_tipo', `${ruta}: "${a.hacer}" solo vale para pantalla, documento o cajero.`, etiqueta);
        else {
          const fila = def.tipo === 'cajero' && a.fila === 'ranura' ? { id: 'ranura', tipo: 'ranura' } : (def.filas || []).find((f) => f.id === a.fila);
          if (!fila) err('fila_falta', `${ruta}.fila "${a.fila}" no existe en actores.${a.actor}.filas.`, etiqueta);
          else if (a.hacer === 'tocar' && fila.tipo !== 'boton') err('fila_tipo', `${ruta}: "tocar" solo vale para filas tipo boton.`, etiqueta);
          else if (a.hacer === 'cambiar' && a.valor === undefined) err('valor_falta', `${ruta}: "cambiar" necesita valor.`, etiqueta);
          else if (a.hacer === 'mostrar' && !fila.oculta) warn('fila_visible', `${ruta}: la fila "${a.fila}" ya es visible (pon oculta: true).`, etiqueta);
        }
      }
      if (a.hacer === 'tachar' && a.fila && !(def.filas || []).some((f) => f.id === a.fila)) err('fila_falta', `${ruta}.fila "${a.fila}" no existe en actores.${a.actor}.filas.`, etiqueta);
      if (a.hacer === 'conectar') {
        if (!actores[a.a]) err('destino_falta', `${ruta}.a: actor destino obligatorio y existente.`, etiqueta);
        else if (!enMundo.has(a.a)) err('destino_sin_aparecer', `${ruta}.a "${a.a}" todavía no apareció.`, etiqueta);
        if (a.texto !== undefined && String(a.texto).length > 18) warn('texto_largo', `${ruta}.texto: máximo 18 caracteres en una flecha.`, etiqueta);
        if (a.acento !== undefined && !ACENTOS_NOMBRES_LAB.includes(a.acento)) err('acento_invalido', `${ruta}.acento "${a.acento}" inválido.`, etiqueta);
      }
      if ((a.hacer === 'crecer' || a.hacer === 'encoger') && a.factor !== undefined && !(Number(a.factor) >= 0.3 && Number(a.factor) <= 3)) {
        err('factor_invalido', `${ruta}.factor entre 0,3 y 3.`, etiqueta);
      }
      if (a.hacer === 'transformar' || a.hacer === 'viajar') {
        if (!actores[a.a]) err('destino_falta', `${ruta}.a: actor destino obligatorio y existente.`, etiqueta);
        else if (a.hacer === 'transformar') {
          enMundo.add(a.a);
          usados.add(a.a);
        } else if (!enMundo.has(a.a)) err('destino_sin_aparecer', `${ruta}.a "${a.a}" todavía no apareció.`, etiqueta);
      }
      if (VERBOS_PUNTOS.includes(a.hacer) && def.tipo !== 'puntos') err('verbo_tipo', `${ruta}: "${a.hacer}" solo vale para puntos.`, etiqueta);
      if (VERBOS_CONTAR[a.hacer] && !VERBOS_CONTAR[a.hacer].includes(def.tipo)) err('verbo_tipo', `${ruta}: "${a.hacer}" solo vale para ${VERBOS_CONTAR[a.hacer].join(', ')}.`, etiqueta);
      if (a.hacer === 'accionar') {
        if (!['objeto', 'personaje'].includes(def.tipo)) err('verbo_tipo', `${ruta}: "accionar" solo vale para objetos y personajes.`, etiqueta);
        if (def.tipo === 'personaje') {
          if (a.gesto !== undefined && !VALORES_BIBLIOTECA.personaje.gesto.includes(a.gesto)) err('biblioteca_invalida', `${ruta}.gesto "${a.gesto}" inválido. Usa: ${VALORES_BIBLIOTECA.personaje.gesto.join(', ')}.`, etiqueta);
          if (a.hace !== undefined && !VALORES_BIBLIOTECA.personaje.hace.includes(a.hace)) err('biblioteca_invalida', `${ruta}.hace "${a.hace}" inválido. Usa: ${VALORES_BIBLIOTECA.personaje.hace.join(', ')}.`, etiqueta);
        }
      }
      if (a.hacer === 'dibujar' && def.tipo !== 'linea_tiempo') err('verbo_tipo', `${ruta}: "dibujar" solo vale para linea_tiempo.`, etiqueta);
      if (a.hacer === 'reorganizar' && !FORMAS_PUNTOS.includes(a.forma)) err('forma_invalida', `${ruta}.forma obligatoria: ${FORMAS_PUNTOS.join(', ')}.`, etiqueta);
      if ((a.hacer === 'contar' || a.hacer === 'valor') && !Number.isFinite(Number(a.valor))) err('valor_falta', `${ruta}.valor numérico obligatorio.`, etiqueta);
      if (a.hacer === 'salir') enMundo.delete(a.actor);
    });
  });
  for (const n of Object.keys(actores)) if (!usados.has(n)) warn('actor_sin_uso', `actores.${n} nunca aparece.`);

  // Partitura: ritmo de dirección medido contra la voz real (si hay anclas).
  if (anclas) {
    const p = partituraDirector(escenas, anclas);
    for (const h of p.huecos) err('hueco_direccion', `${h.beat}: ${h.seg.toFixed(1)} s sin ninguna acción (${h.desde.toFixed(1)}–${h.hasta.toFixed(1)} s, mientras dice «${h.frase}»). Añade una acción en una palabra de ese tramo.`, h.beat);
    for (const a of p.atascos) warn('atasco_direccion', `${a.beat}: ${a.n} acciones que mueven la cámara en ${a.seg.toFixed(1)} s (cerca de «${a.palabra}»); el ojo no alcanza a leer. Repártelas en palabras distintas.`, a.beat);
  }
  if (guionJson && Array.isArray(guionJson.beats)) {
    const idsGuion = guionJson.beats.map((b) => b.id).filter(Boolean);
    for (const id of idsGuion) if (!idsVistos.has(id)) err('beat_sin_escena', `${id} está en guion.json pero no en escenas.json.`, id);
    for (const id of idsVistos) if (!idsGuion.includes(id)) err('escena_sin_guion', `${id} está en escenas.json pero no en guion.json.`, id);
  }
  return { ok: errores.length === 0, errores, avisos, resumen: resumen() };
}

const VERBOS_CAMARA = new Set(['aparecer', 'transformar', 'viajar', 'conectar', 'mover', 'dibujar']);
export const HUECO_MAX_DIRECCION = 2.6;

/**
 * Línea de tiempo de la dirección: cada acción en su segundo global (según las anclas), los
 * huecos sin acción (aburre) y los atascos de acciones de cámara (no se entiende).
 */
export function partituraDirector(escenas, anclas) {
  const filas = [];
  const huecos = [];
  const atascos = [];
  let inicio = 0;
  const tiempoPalabra = (anclasBeat, clave) => {
    if (!anclasBeat?.palabras) return null;
    if (clave === 'inicio') return 0.05;
    const [w, nStr] = String(clave || '').split('#');
    const n = Math.max(1, Number(nStr) || 1);
    let vistos = 0;
    for (const p of anclasBeat.palabras) if (normalizar(p.txt) === normalizar(w) && ++vistos === n) return Number(p.t0);
    return null;
  };
  for (const b of escenas.beats || []) {
    const ab = anclas?.[b.id];
    const dur = Number(ab?.duracion) || 0;
    for (const a of b.acciones || []) {
      const tl = tiempoPalabra(ab, a.en);
      if (tl !== null) filas.push({ t: inicio + tl, beat: b.id, en: a.en, hacer: a.hacer, actor: a.actor, fila: a.fila, a: a.a, camara: VERBOS_CAMARA.has(a.hacer) && a.camara !== 'fija' });
    }
    b._ini = inicio;
    b._fin = inicio + dur;
    inicio += dur;
  }
  filas.sort((x, y) => x.t - y.t);
  const fraseEntre = (t0, t1) => {
    const ws = [];
    let ini = 0;
    for (const b of escenas.beats || []) {
      for (const p of anclas?.[b.id]?.palabras || []) {
        const t = ini + Number(p.t0);
        if (t >= t0 && t <= t1) ws.push(p.txt);
      }
      ini += Number(anclas?.[b.id]?.duracion) || 0;
    }
    return ws.join(' ');
  };
  const beatEn = (t) => (escenas.beats || []).find((b) => t >= b._ini && t < b._fin)?.id || escenas.beats?.[0]?.id;
  const marcas = [0, ...filas.map((f) => f.t), inicio - 0.3];
  for (let i = 0; i < marcas.length - 1; i += 1) {
    const g = marcas[i + 1] - marcas[i];
    if (g > HUECO_MAX_DIRECCION) huecos.push({ beat: beatEn(marcas[i] + 0.01), seg: g, desde: marcas[i], hasta: marcas[i + 1], frase: fraseEntre(marcas[i], marcas[i + 1]) });
  }
  const cam = filas.filter((f) => f.camara);
  for (let i = 0; i + 2 < cam.length; i += 1) {
    const seg = cam[i + 2].t - cam[i].t;
    if (seg < 1.0) {
      atascos.push({ beat: cam[i].beat, n: 3, seg, palabra: cam[i].en });
      i += 2;
    }
  }
  return { filas, huecos, atascos, duracion: inicio };
}
