// Poses que se repiten entre escenas, para que el niño y el papá sean los mismos en todas.
/** Niño sentado en la camilla, con los pies colgando. x: dónde se sienta. */
export const ninoCamilla = (x = 0) => ({ pos: [x, 0.655, 0], pies: [[x - 0.14, 0.2, 0.47, 0], [x + 0.14, 0.2, 0.47, 0]], rodillas: [[-0.1, 0.6, 1], [0.1, 0.6, 1]] });
/** Papá sentado en la camilla, con los pies en el piso. */
export const papaCamilla = (x = -0.6) => ({ pos: [x, 0.665, 0.02], pies: [[x - 0.17, 0.095, 0.70, -0.1], [x + 0.17, 0.095, 0.70, 0.1]], rodillas: [[-0.1, 0.8, 1], [0.1, 0.8, 1]] });
/** Las dos manos sobre su costado izquierdo, donde duele. */
export const ABRAZA_COSTADO = {
  manoD: { loc: true, en: [-0.015, 0.20, 0.285], dedos: [1, -0.05, -0.22], palma: [-0.2, 0, -1], pose: 'copa', codo: [-0.9, -0.55, 0.1] },
  manoI: { loc: true, en: [0.265, 0.125, 0.215], dedos: [-0.96, 0.12, 0.30], palma: [-0.3, 0, -1], pose: 'copa', codo: [0.9, -0.45, -0.1] },
};
export const MANOS_MUSLOS = (x = 0.17, z = 0.3, y = 0.13) => ({ manoD: { loc: true, en: [-x, y, z - 0.08], dedos: [0.12, -0.12, 1], palma: [0, -1, -0.1], pose: 'relajada', codo: [-1, -0.2, -0.3] }, manoI: { loc: true, en: [x, y, z - 0.08], dedos: [-0.12, -0.12, 1], palma: [0, -1, -0.1], pose: 'relajada', codo: [1, -0.2, -0.3] } });

/** Encuadre del ojo de las dos pupilas: el mismo al empezar (01) y al terminar (14), para que el video empalme. */
export const encuadreOjo = (nino, d = 0.9) => { const o = nino.punto('ojoI'); const k = d / 0.9; return [[o.x, o.y - 0.045 * k, o.z + d], [o.x - 0.008 * k, o.y - 0.080 * k, o.z], 34]; };
export const enfocar = (camara, [p, q, f]) => camara(p, q, f);
