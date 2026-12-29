// Agarres de este video. Se suman a los de `mujeres_al_volante` en memoria, sin tocar sus archivos.
// Ejes de la mano: dedos hacia +Z, palma hacia −Y, pulgar en +X.
import { AGARRE, POSES_MANO } from './base3d.js';

Object.assign(POSES_MANO, {
  // papel: las yemas por un lado y el pulgar por el otro
  hoja: { d: [[0.10, 0.12, 0.06, 0.03], [0.10, 0.12, 0.06, 0.0], [0.11, 0.13, 0.06, -0.03], [0.13, 0.15, 0.08, -0.06]], p: [[0.35, -0.72, 0.60], [-0.25, -0.25, 0.93]] },
  // tabla: los dedos por arriba y el pulgar por debajo del canto
  tabla: { d: [[0.28, 0.25, 0.12, 0.04], [0.28, 0.25, 0.12, 0.0], [0.30, 0.27, 0.12, -0.04], [0.34, 0.30, 0.14, -0.08]], p: [[0.20, -0.97, 0.10], [-0.20, -0.75, 0.62]] },
  // cilindro cruzado en la palma: los cuatro dedos lo rodean y el pulgar cierra
  // los ángulos salen de medir el dedo contra el radio de la pluma: la yema da la vuelta y pisa por delante
  pluma: { d: [[0.90, 1.30, 0.75, 0.03], [1.20, 1.20, 0.90, 0.0], [1.10, 1.10, 0.90, -0.03], [0.75, 1.05, 0.90, -0.06]], p: [[0.28, -0.74, 0.61], [0.18, -0.26, 0.95]] },
});
Object.assign(POSES_MANO, {
  // caja gruesa contra la palma: los dedos dan la vuelta al canto y el pulgar pisa el frente
  flexo: { d: [[0.90, 0.75, 1.50, 0.03], [0.90, 0.75, 1.50, 0.0], [0.92, 0.75, 1.50, -0.02], [0.92, 0.80, 1.50, -0.05]], p: [[0.62, -0.78, 0.05], [-0.10, -0.62, 0.78]] },
  // borde lateral de un papel: los cuatro dedos rectos detrás y el pulgar tumbado sobre la cara (el papel pasa por y = -0.024)
  borde: { d: [[-0.21, 0.05, 0.03, 0.03], [-0.21, 0.05, 0.03, 0.0], [-0.21, 0.05, 0.03, -0.03], [-0.21, 0.05, 0.03, -0.05]], p: [[0.45, -0.76, 0.48], [0.42, 0.10, 0.90]] },
  // borde de arriba de un papel que cuelga
  cuelga: { d: [[0.10, 0.12, 0.06, 0.06], [0.10, 0.12, 0.06, 0.0], [0.11, 0.14, 0.08, -0.05], [0.14, 0.20, 0.12, -0.12]], p: [[0.40, -0.78, 0.48], [-0.05, -0.05, 0.99]] },
  // carpeta o sobre llevado al costado: la palma lo aprieta y los dedos doblan bajo el canto
  carpeta: { d: [[0.06, 0.55, 1.05, 0.03], [0.06, 0.55, 1.05, 0.0], [0.07, 0.57, 1.05, -0.03], [0.10, 0.62, 1.05, -0.06]], p: [[0.86, 0.10, 0.50], [0.42, 0.02, 0.90]] },
  // barra de un asa cruzada en la palma
  asa: { d: [[0.80, 1.35, 0.80, 0.03], [0.80, 1.38, 0.80, 0.0], [0.82, 1.38, 0.80, -0.03], [0.86, 1.38, 0.80, -0.06]], p: [[0.25, -0.88, 0.40], [-0.35, -0.55, 0.75]] },
});
Object.assign(AGARRE, {
  flexo: { pose: 'flexo', en: [0.004, -0.036, 0.042], arriba: [1, 0, 0], frente: [0, -1, 0] },
  asa: { pose: 'asa', en: [0, -0.034, 0.104], arriba: [0, 1, 0], frente: [0, 0, 1] },
  /** Sobre al costado: pellizcado por el centro de su borde largo, con la dirección hacia fuera. Los dedos pisan la cara que se ve y el pulgar queda del lado de la pierna. */
  sobreIda: { pose: 'cuelga', en: [0.02, -0.024, 0.225], arriba: [0, 0, -1], frente: [0, 1, 0] },
  /** Un lado del sobre delante del cuerpo: el punto es el borde del papel, metido hasta la horquilla del pulgar. */
  ladoSobre: { pose: 'borde', en: [0.050, -0.036, 0.062] },
  /** Sobre tomado por un lado corto: sale de los dedos a lo largo. La cara con sello queda del lado del dorso. */
  sobre: { pose: 'hoja', en: [0, -0.046, 0.289], arriba: [-1, 0, 0], frente: [0, 1, 0] },
  /** Pluma médica cerrada, cruzada en el puño: el botón asoma por el lado del pulgar y la tapa por el del meñique. */
  pluma: { pose: 'pluma', en: [-0.030, -0.029, 0.090], arriba: [0, 1, 0], frente: [0, 0, 1] },
  /** La misma pluma tomada por la tapa: deja libre el cuerpo para entregarla. */
  plumaTapa: { pose: 'pluma', en: [0.098, -0.029, 0.090], arriba: [0, -1, 0], frente: [0, 0, 1] },
});
