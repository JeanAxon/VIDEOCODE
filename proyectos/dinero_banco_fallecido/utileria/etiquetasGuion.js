// Etiquetas y carteles específicos del guion que no viven dentro de otro prop.
// Todos son planos con textura de canvas, sin aleatoriedad ni fuentes externas.
import * as THREE from 'three';
import { crearTexturaLienzo, rectRedondeado, FUENTE } from './texturas.js';

function placaEtiqueta(textura, ancho, alto, { x = 0, y = 0, z = 0 } = {}) {
  const malla = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false })
  );
  malla.position.set(x, y, z);
  malla.userData.sinContorno = true;
  return malla;
}

/**
 * Ficha de una sola línea: la fuente parte grande y se reduce hasta que el texto cabe.
 * (Antes el tamaño se escalaba por `alto/512` y las etiquetas quedaban en ~14 px.)
 */
function crearTexturaFicha(def) {
  const anchoPx = 1024;
  const altoPx = Math.round((anchoPx * def.alto) / def.ancho);
  return crearTexturaLienzo(anchoPx, altoPx, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    rectRedondeado(c, 6, 6, w - 12, h - 12, Math.round(h * 0.3));
    c.fillStyle = def.fondo;
    c.fill();
    c.lineWidth = Math.max(8, Math.round(h * 0.07));
    c.strokeStyle = def.borde;
    c.stroke();

    c.fillStyle = def.color;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    let tam = Math.round(h * 0.5);
    c.font = `900 ${tam}px ${FUENTE}`;
    while (tam > Math.round(h * 0.26) && c.measureText(def.texto).width > w * 0.86) {
      tam -= 2;
      c.font = `900 ${tam}px ${FUENTE}`;
    }
    c.fillText(def.texto, w / 2, h / 2 + tam * 0.05);
  });
}

const DEFS = [
  { clave: 'heredero', texto: 'DOCUMENTO DE HEREDERO', fondo: '#FFFFFF', borde: '#FF3B30', color: '#FF3B30', ancho: 2.7, alto: 0.56 },
  { clave: 'deudas', texto: 'DEUDAS PRIMERO', fondo: '#FF3B30', borde: '#14121F', color: '#FFFFFF', ancho: 2.0, alto: 0.56 },
  { clave: 'hasta1500', texto: 'HASTA $1.500', fondo: '#19D46B', borde: '#14121F', color: '#14121F', ancho: 2.0, alto: 0.56 },
  { clave: 'pod', texto: 'POD', fondo: '#19D46B', borde: '#14121F', color: '#14121F', ancho: 1.9, alto: 0.8 },
  { clave: 'beneficiario', texto: 'BENEFICIARIO DIRECTO', fondo: '#FFFFFF', borde: '#5B2EFF', color: '#5B2EFF', ancho: 2.7, alto: 0.56 },
  { clave: 'sinJuicio', texto: 'SIN JUICIO SUCESORIO', fondo: '#FFFFFF', borde: '#5B2EFF', color: '#5B2EFF', ancho: 2.7, alto: 0.56 },
  { clave: 'condusef', texto: 'CONDUSEF', fondo: '#5B2EFF', borde: '#14121F', color: '#FFFFFF', ancho: 2.1, alto: 0.62 },
  { clave: 'certificado', texto: 'CERTIFICADO DE DEFUNCIÓN', fondo: '#FFFFFF', borde: '#14121F', color: '#14121F', ancho: 2.9, alto: 0.56 },
  { clave: 'identificacion', texto: 'IDENTIFICACIÓN OFICIAL', fondo: '#FFFFFF', borde: '#14121F', color: '#14121F', ancho: 2.9, alto: 0.56 },
  { clave: 'fallecimiento', texto: 'FALLECIMIENTO DEL TITULAR', fondo: '#5B2EFF', borde: '#14121F', color: '#FFFFFF', ancho: 3.0, alto: 0.58 },
  { clave: 'listaBancos', texto: 'LISTA DE BANCOS', fondo: '#FF9F1C', borde: '#14121F', color: '#14121F', ancho: 2.4, alto: 0.62 },
  { clave: 'informativo', texto: 'SOLO INFORMATIVO', fondo: '#FFFFFF', borde: '#14121F', color: '#14121F', ancho: 2.3, alto: 0.58 },
  { clave: 'consulta', texto: 'CONSULTA A UN NOTARIO', fondo: '#FFFFFF', borde: '#5B2EFF', color: '#5B2EFF', ancho: 2.9, alto: 0.6 },
  { clave: 'comparte', texto: 'COMPARTE ESTO', fondo: '#19D46B', borde: '#14121F', color: '#14121F', ancho: 2.3, alto: 0.56 },
  { clave: 'marcas', texto: 'MARCAS DE SUS RESPECTIVOS DUEÑOS; VIDEO INFORMATIVO', fondo: '#FFFFFF', borde: '#14121F', color: '#4B5563', ancho: 3.6, alto: 0.42 },
  { clave: 'mexico', texto: 'MÉXICO', fondo: '#FF9F1C', borde: '#14121F', color: '#14121F', ancho: 1.7, alto: 0.6 },
  { clave: 'eeuu', texto: 'ESTADOS UNIDOS', fondo: '#FF9F1C', borde: '#14121F', color: '#14121F', ancho: 2.3, alto: 0.6 },
];

/**
 * Crea el grupo de etiquetas del guion.
 * Devuelve `{ grupo, lista, mapa }`; cada beat enciende solo las que necesita.
 */
export function crearEtiquetasGuion() {
  const grupo = new THREE.Group();
  grupo.name = 'etiquetas_guion';
  const lista = [];
  const mapa = {};

  for (const def of DEFS) {
    const malla = placaEtiqueta(crearTexturaFicha(def), def.ancho, def.alto);
    malla.name = `etiqueta_${def.clave}`;
    malla.visible = false;
    grupo.add(malla);
    lista.push(malla);
    mapa[def.clave] = malla;
  }

  return { grupo, lista, mapa };
}
