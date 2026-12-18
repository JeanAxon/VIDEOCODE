// index.js — exportaciones publicas de @libreria/editorial2d/

export {
  NS_SVG,
  GRADOS_A_RAD,
  lim,
  mezcla,
  suavizar,
  suavizarMas,
  hash01,
  modPositivo,
  crearElSvg,
  asegurarSvgContenedor,
  catmullRomCiclico,
  evaluarCurvaCiclica,
  mezclar3Poses,
  construirCapsulaTangente,
} from './nucleo.js';

export {
  CICLO_CAMINATA_FK,
  SECUENCIA_FACIAL_ALEGRE,
  PRESETS_PERSONAJE,
} from './presets.js';

export {
  crearPersonajeEditorial2D,
  calibrarVelocidadSueloFK,
  calcularPiernaFK,
  evaluarEstadoFacialBase,
} from './personaje2d.js';

export { crearEntornoEditorial2D, AMBIENTES_EDITORIALES } from './entorno2d.js';

export {
  crearCasaEditorial2D,
  crearArbolEditorial2D,
  crearMesaEditorial2D,
  crearSillaEditorial2D,
} from './props2d.js';

export { crearPerroEditorial2D } from './criaturas2d.js';

export { crearEscenaEditorial2D } from './compositor.js';

export {
  obtenerMundoEditorial2D,
  calcularPlanoPersonaje,
  interpolarCamaraContinua,
  aplicarCamaraContinua,
  aplicarEnfoqueCapas,
  crearBarridoFrente,
  aplicarAtmosferaEditorial,
  PLANOS_EDITORIALES,
} from './camaraEditorial.js';
