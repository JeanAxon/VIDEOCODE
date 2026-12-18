// Punto de entrada único del motor Papel 2D Cinético de estudio (@libreria/papel2d/index.js).
export * from './fx2d.js';
export * from './papel2d.js';
export * from './texto2d.js';
export * from './camara2d.js';
export * from './transiciones2d.js';
export * from './componentes.js';
export * from './graficos2d.js';
export { componerBeatPapel2D, secuenciaTransiciones } from './compositor.js';
export { crearAvatarAutorEstilizado } from './avatarAutor.js';
export {
  PALETAS_PINTURA_AZUL_VERDE,
  crearFondoPinturaFluida,
  crearPlanoSecuencia2D,
} from './planoSecuencia2d.js';
