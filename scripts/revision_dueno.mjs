// La revisión manual: el dueño mira los fotogramas y el video y decide. En Claude Code, en el chat: la orden se detiene, el
// coordinador le enseña el archivo y pregunta «Aprobar · <id> · fotogramas|video». En lo demás, en una ventana de su pantalla.
// Ningún agente puede responderla. La usan cerrar_video.mjs (paso «revision» en manual) y hacer_manual.mjs (sus propias imágenes).
import fs from 'node:fs';
import path from 'node:path';
import { leerJsonOpcional, RAIZ_REPO as RAIZ, resolverRutasProyecto } from './nucleo_proyectos.mjs';
import { anotarAprobado } from './guardian_reparto.mjs';
import { comoAprobar, enChat, registroDe } from './pasos.mjs';
import { abrirVentana, preguntar } from './permiso_dueno.mjs';
import { actualizarPizarron } from './pizarron.mjs';

const ESPERA_DUENO_S = 1800;
export const ventanaLarga = (a) => abrirVentana(a, { esperaS: ESPERA_DUENO_S });
// En las pruebas la ventana es simulada: tampoco se abre el visor.
const visible = (ventana, imagen) => (ventana === ventanaLarga ? imagen : null);
const alPizarron = (id, raiz) => { try { actualizarPizarron(id, { raiz, silencioso: true }); } catch { /* informativo */ } };

function guardarCierre(id, raiz, cambio) {
  const f = path.join(resolverRutasProyecto(id, raiz).carpetaSalida, 'cierre.json');
  fs.writeFileSync(f, `${JSON.stringify({ version: 'cierre/1', proyecto: id, ...leerJsonOpcional(f), ...cambio, actualizado: new Date().toISOString() }, null, 2)}\n`);
  alPizarron(id, raiz);
}

const cierreDe = (id, raiz) => leerJsonOpcional(path.join(resolverRutasProyecto(id, raiz).carpetaSalida, 'cierre.json')) || {};

/** Se detiene aquí: falta que lo vea y conteste en el chat. */
function dejarPendiente(id, raiz, que, huella, archivo) {
  guardarCierre(id, raiz, { ok: false, fase: 'revision', fallos: [], porAprobar: { que, huella } });
  console.log(`[revisión] Listo para que lo vea el dueño. Enséñaselo en el chat: ${path.relative(raiz, archivo)}\n[revisión] ${comoAprobar(id, que)}. Si aprueba, repite npm run cerrar.`);
  return false;
}
/** Lo que está esperando su respuesta: { que, huella }. */
export const pendienteDe = (id, raiz = RAIZ) => cierreDe(id, raiz).porAprobar || null;
/** Su respuesta en el chat. La llama el guardián, con lo mismo que se le enseñó. */
export function anotarRespuestaVisual(id, aprueba, cambio, raiz = RAIZ) {
  const p = pendienteDe(id, raiz);
  if (!aprueba) return guardarCierre(id, raiz, { ok: false, fase: 'revision', porAprobar: p, fallos: cambio ? [{ paso: 'dueño', motivos: [`Pidió cambiar: ${cambio}`] }] : [] });
  anotarAprobado(id, p.que === 'video' ? 'revision' : 'fotogramas', { huella: p.huella, via: 'chat' }, raiz);
  return guardarCierre(id, raiz, { porAprobar: undefined, fallos: [], ...(p.que === 'video' ? { ok: true, fase: 'terminado', aprobadoPorElDueno: true } : {}) });
}
/** ¿Ya aprobó este mismo video? Entonces no hay que volver a hacerlo. */
export const videoAprobado = (id, huella, raiz = RAIZ) => registroDe(id, raiz).aprobado?.revision?.huella === huella && cierreDe(id, raiz).fase === 'terminado';

/** Si algo no le gusta, el dueño dice qué cambiar: es el único motivo que recibe quien corrige. Devuelve false. */
function pedirCambios(id, raiz, ventana) {
  const dicho = ventana(['--entry', '--width=560', '--title=VIDEOCODE · qué cambiar', `--text=¿Qué hay que cambiar en «${id}»? Escríbelo con tus palabras.`, '--ok-label=Guardar', '--cancel-label=Ahora no']);
  const texto = dicho.codigo === 0 ? dicho.texto : '';
  // Sin explicación no hay nada que corregir todavía: solo queda pendiente su visto bueno.
  guardarCierre(id, raiz, { ok: false, fase: 'revision', fallos: texto ? [{ paso: 'dueño', motivos: [`Pidió cambiar: ${texto}`] }] : [] });
  console.log(texto ? `[revisión] El dueño pidió: ${texto}` : '[revisión] Sin aprobar. Al repetir la orden se vuelve a preguntar; lo que ya está hecho se conserva.');
  return false;
}

/** Enseña los fotogramas antes de gastar en el render. Con las mismas escenas no pregunta dos veces. */
export async function aprobarFotogramas(id, huella, prepararlos, { raiz = RAIZ, ventana = ventanaLarga } = {}) {
  if (registroDe(id, raiz).aprobado?.fotogramas?.huella === huella()) return true;
  if (!(await prepararlos())) return false;
  const imagen = path.join(resolverRutasProyecto(id, raiz).carpetaSalida, 'ver_beats.png');
  if (ventana === ventanaLarga && enChat()) return dejarPendiente(id, raiz, 'fotogramas', huella(), imagen);
  if (!preguntar({ titulo: 'aprobar fotogramas', texto: `«${id}»\n\nSe abrió la hoja con los momentos del video. ¿Se ve bien?\n\nAl aprobar se hace el video final.`, si: 'Aprobar', no: 'Cambiar algo', imagen: visible(ventana, imagen) }, ventana)) return pedirCambios(id, raiz, ventana);
  anotarAprobado(id, 'fotogramas', { huella: huella() }, raiz);
  return true;
}

/** El visto bueno del video terminado. Sin él no queda como terminado. */
export function aprobarVideo(id, huella, { raiz = RAIZ, ventana = ventanaLarga } = {}) {
  const imagen = path.join(resolverRutasProyecto(id, raiz).carpetaSalida, `${path.basename(id)}.mp4`);
  if (ventana === ventanaLarga && enChat()) return dejarPendiente(id, raiz, 'video', huella, imagen);
  if (!preguntar({ titulo: 'aprobar video', texto: `«${id}»\n\nSe abrió el video terminado. ¿Lo apruebas para publicar?`, si: 'Aprobar', no: 'Cambiar algo', imagen: visible(ventana, imagen) }, ventana)) return pedirCambios(id, raiz, ventana);
  anotarAprobado(id, 'revision', { huella }, raiz);
  guardarCierre(id, raiz, { ok: true, fase: 'terminado', fallos: [], aprobadoPorElDueno: true });
  return true;
}
