// Gestos del storyboard. Se distinguen tapando la boca: la emoción está en cejas y párpados.
export const CARA = {
  neutra: {},
  descaro: { boca: 1.0, ladeo: 0.75, ancho: 0.108, abreBoca: 0.020, dientes: 1, abreI: 0.72, abreD: 0.80, abajo: 0.35, cejaI: 0.95, cejaD: 0.05, mira: [0.16, 0.0], cabeza: [-0.10, 0, 0.10] },
  hartazgo: { boca: -0.75, ladeo: -0.35, ancho: 0.086, aprieta: 0.45, abre: 0.60, abajo: 0.25, enojo: 0.55, ceja: -0.20, cejaI: 0.55, mira: [-0.28, 0.05], cabeza: [-0.02, 0.05, 0.06] },
  verguenza: { boca: -0.55, ancho: 0.080, aprieta: 0.7, abre: 0.52, pena: 1.0, ceja: 0.10, mira: [-0.12, -0.32], cabeza: [0.24, 0.10, 0.05] },
  triunfo: { boca: 1.35, ancho: 0.122, abreBoca: 0.062, dientes: 1.2, abre: 0.78, abajo: 0.7, ceja: 0.60, mira: [0.05, 0.02], cabeza: [-0.16, 0, 0] },
  susto: { boca: -0.35, ancho: 0.070, abreBoca: 0.090, arriba: 0.25, dientes: 0.5, abre: 1.26, ceja: 1.15, pena: 0.55, mira: [0, 0], luz: 0.75, cabeza: [-0.05, 0, 0] },
  complicidad: { boca: 0.85, ladeo: 0.30, ancho: 0.106, abreI: 0.80, abreD: 0.05, abajo: 0.55, cejaI: 0.75, cejaD: -0.15, mira: [0.0, 0.0], cabeza: [0.05, 0, -0.12] },
};
