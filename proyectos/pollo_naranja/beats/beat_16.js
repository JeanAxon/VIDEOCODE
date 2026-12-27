// 16 · Ajo y jengibre a color paja en 30 segundos; el chile queda en el aire y cae solo en media sartén.
import { definirBeat } from '../utileria/beat.js';
import { crearMesa, poner } from '../utileria/cocina.js';
import { crearReloj, crearRotulo, crearVapor, enfocar } from '../utileria/estudio.js';
import { crearHornilla } from '../utileria/fritura.js';
import { llegar, mezclar, paso } from '../utileria/ruido3d.js';
import { crearAjoJengibre, crearChile, crearPelicula, crearSarten } from '../utileria/sarten.js';

export default definirBeat('beat_16', ['ajo', 'jengibre', 'treinta', 'chile', 'picante'], ({ g, capa }, cuando) => {
  const A = cuando('ajo'), J = cuando('jengibre'), T = cuando('treinta'), S = cuando('sartén'), B = S - 0.14, E = cuando('Échale'), C = E - 0.12, H = cuando('casa'), P = cuando('picante');
  const sar = crearSarten(), ace = crearPelicula(), aj = crearAjoJengibre(), ch = crearChile(), fuego = crearHornilla(1.6), luzLlama = fuego.g.children.find((o) => o.isPointLight), vapor = crearVapor(7, 0.1, { ancho: 2.4, desde: 0.6 }); sar.rotation.y = -0.75; luzLlama.position.set(0, -0.45, 0.6); g.add(poner(crearMesa('#241a15', '#0e0805'), 0, -0.95, 0), sar, ace.m, aj.g, ch.g, fuego.g, vapor.g);
  const reloj = crearReloj(capa, { y: 556, r: 290 }), r1 = crearRotulo(capa, { grande: '2 DIENTES', chico: 'de ajo', x: 190, y: 84, tam: 62, ancho: 340 }), r2 = crearRotulo(capa, { grande: '1 CDTA', chico: 'de jengibre', x: 535, y: 84, tam: 62, ancho: 330 }), r3 = crearRotulo(capa, { grande: '30 S', chico: 'color paja, no marrón', y: 76, tam: 92 }), r4 = crearRotulo(capa, { grande: '¿PICANTE O DULCE?', y: 92, tam: 68 });
  return (t) => {
    const n = t < B ? 0 : t < C ? 1 : 2, fin = 1 - paso(C - 0.15, C, t), cambia = 1 - paso(T + 0.1, T + 0.28, t);
    r1.poner(llegar(A - 0.05, A + 0.2, t) * cambia); r2.poner(llegar(J - 0.05, J + 0.2, t) * cambia); r3.poner(llegar(T + 0.28, T + 0.52, t) * fin); r4.poner(llegar(H - 0.05, H + 0.22, t)); reloj.poner(paso(T - 0.05, T + 0.3, t), paso(T + 0.15, C + 0.5, t), paso(T - 0.05, T + 0.1, t) * fin);
    ace.poner(t); aj.poner(t, { cae: -0.28, jengibre: J - 0.82, dora: 0.8 * paso(T + 0.5, C, t), baila: paso(0.9, 1.5, t) * (n === 2 ? 0.45 : 1) }); ch.g.visible = n === 2; ch.poner(t, { entra: E - 0.05, suelta: P - 0.1 }); fuego.poner(t, 1); luzLlama.intensity = 5; vapor.poner(t, paso(1, 2, t));
    const luz = { luzEn: [0, 0.5, 0], luzPos: [-4.5, 9.5, 5], angulo: 0.55, fuerza: 0.88 };
    if (n === 0) enfocar([0.4, 6.4, mezclar(14.4, 13.4, paso(0, B, t))], [0.15, mezclar(1.5, 0.75, paso(0.1, 0.9, t)), 0.1], { ...luz, nitida: 4.5 });
    else if (n === 1) { const z = paso(B, C, t); enfocar([mezclar(0.7, -0.2, z), 5.0, mezclar(8.8, 7.9, z)], [0, 0.3, 0.15], { ...luz, nitida: 3 }); } else { const z = paso(P, P + 0.75, t); enfocar([0.2, mezclar(5.4, 7.4, z), mezclar(14.8, 11.4, z)], [0, mezclar(1.75, 0.5, z), 0.1], { ...luz, nitida: 5 }); }
  };
});
