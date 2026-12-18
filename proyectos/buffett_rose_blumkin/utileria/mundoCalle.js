// Escenario D · La calle de las dos tiendas (estrella, §6.3).
// Dos fachadas enfrentadas que NUNCA se mueven entre beats: la grande de la
// familia (izquierda) y la pequeña de Rose (derecha), con su cartel rojo
// como objeto separado que cada beat registra según el estado del mundo.
// Atardecer dorado a contraluz en los beats 10–14 (lo fija la atmósfera del
// beat, aquí solo se construye la geometría).
import * as THREE from 'three';
import { caja, cilindro, esfera, crearCartelRojo } from './props.js';
import { ALTURA_ACERA, ESCENARIO_CALLE_D } from './estadoMundo.js';

function fachada({ nombre, ancho, alto, colorCuerpo, x, conLetreroGenerico }) {
  const grupo = new THREE.Group();
  grupo.name = nombre;
  const z = ESCENARIO_CALLE_D.fachadaGrande.posicion[2];
  grupo.add(caja(`${nombre}_cuerpo`, ancho, alto, 0.5, colorCuerpo, { posicion: [x, alto / 2, z] }));
  grupo.add(caja(`${nombre}_techo`, ancho + 0.3, 0.34, 0.75, 0xa85f3f, { posicion: [x, alto + 0.17, z] }));
  // Ventanal principal oscuro con marco superior.
  grupo.add(caja(`${nombre}_ventanal`, ancho * 0.68, 1.25, 0.08, 0x46606e, { posicion: [x - ancho * 0.08, 1.5, z + 0.29] }));
  grupo.add(caja(`${nombre}_marco`, ancho * 0.68, 0.12, 0.1, 0x6b4a2f, { posicion: [x - ancho * 0.08, 2.18, z + 0.3] }));
  // Puerta lateral.
  grupo.add(caja(`${nombre}_puerta`, 0.85, 1.9, 0.08, 0x6b4a2f, { posicion: [x + ancho * 0.34, 0.95, z + 0.29] }));
  if (conLetreroGenerico) {
    // Letrero genérico sin texto ni logotipo.
    grupo.add(caja(`${nombre}_letrero`, ancho * 0.8, 0.45, 0.06, 0x8c7a5a, { posicion: [x, alto - 0.45, z + 0.29] }));
  }
  return grupo;
}

export function crearMundoCalle() {
  const grupo = new THREE.Group();
  grupo.name = 'mundo_calle_d';

  // Suelo de calle y acera baja (los pies apoyan en ALTURA_ACERA). El suelo
  // llega hasta más allá de la cámara para que no se vea el fondo bajo la
  // calle en los planos bajos.
  grupo.add(caja('calle_suelo', 20, 0.18, 20, 0x8a5f3d, { posicion: [0, -0.09, 3.5] }));
  grupo.add(caja('calle_acera', 20, ALTURA_ACERA, 5.2, 0xc7ad84, { posicion: [0, ALTURA_ACERA / 2, 0.4] }));

  grupo.add(fachada({
    nombre: 'fachada_grande', ancho: 4.8, alto: 3.4, colorCuerpo: 0xe8dcc0,
    x: ESCENARIO_CALLE_D.fachadaGrande.posicion[0], conLetreroGenerico: true,
  }));
  grupo.add(fachada({
    nombre: 'fachada_rose', ancho: 3.4, alto: 2.6, colorCuerpo: 0xdcc7a8,
    x: ESCENARIO_CALLE_D.fachadaRose.posicion[0], conLetreroGenerico: false,
  }));

  // Siluetas lejanas apagadas para profundidad (casas bajas al fondo).
  const siluetas = [
    [-4.6, 2.4, -4.8, 0x9a8a76], [-3.9, 3.0, -5.2, 0x8a7a68],
    [3.9, 2.6, -4.8, 0x9a8a76], [4.8, 3.2, -5.4, 0x84745f],
  ];
  for (const [x, h, z, color] of siluetas) {
    grupo.add(caja('casa_lejana', 2.2, h, 0.6, color, { posicion: [x, h / 2, z] }));
  }

  // Poste con farol junto a la tienda de Rose.
  grupo.add(cilindro('calle_poste', 0.06, 3.1, 0x3a3340, { posicion: [5.3, 1.55, 0.7] }));
  const farol = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xffd9a0 })
  );
  farol.name = 'calle_farol';
  farol.position.set(5.3, 3.2, 0.7);
  grupo.add(farol);

  // El cartel rojo NO entra en el grupo: lo registra cada beat según
  // estadoMundo.js (encendido en fachada o cayendo/clavado).
  const cartelRojo = crearCartelRojo(2.3, 0.55);
  return { grupo, cartelRojo };
}
