// Laboratorio 2D: estilo editorial oscuro con objetos como héroe (@libreria/laboratorio2d/index.js).
// Punto de entrada único. Los proyectos solo llenan escenas.json (motor "laboratorio2d").
export { LAB, ACENTOS_LAB, ZONAS_LAB, FUENTE_TITULO, FUENTE_MONO } from './estilo.js';
export { crearFondoLab } from './fondos.js';
export * from './catalogo.js';
export { crearObjetoLab } from './objetos.js';
export {
  crearEtiquetaLab,
  crearLlamadaLab,
  crearFichaLab,
  crearNumeroLab,
  crearMatrizLab,
  crearTrazoLab,
  crearComparacionLab,
  crearNubeLab,
  crearTitularLab,
} from './piezas.js';
export { crearSubtitulosLab } from './subtitulos.js';
export { construirBeatsLaboratorio, VERSION_LAB } from './planos.js';
export { precargarFuentes } from '../papel2d/texto2d.js';
export { construirBeatsDirector, VERSION_DIRECTOR } from './director.js';
