// Cultivos y campo de la librería (libreria/campo3d), a la mano en cualquier modo. Se corrigen allí, no aquí.
//   poner({ t, crece: 0 a 1, pela, madura, fuerza }): crece 0.05 brote · 0.4 mata joven · 0.55 flor · 0.7 fruto verde · 0.9 cosecha.
import * as T from 'three';
import { crearCampo, crearCompuerta as compuerta, crearCultivo } from '@libreria/campo3d/index.js';

const planta = (tipo, { crece = .9, ...o } = {}) => { const c = crearCultivo(tipo, o), poner = ({ t = 0, crece: k = crece, ...q } = {}) => { c.poner(t, { crece: k, ...q }); }; poner(); return { grupo: c.grupo, poner }; };
/** Mata de maíz que crece de semilla a mazorca: poner({ t, crece, pela }). raiz: 'aire' o 'corte' enseña la raíz. familia: maiz */
export function crearMaiz(o = {}) { return planta('maiz', o); }
/** Mata de tomate con estaca, flor y fruto: poner({ t, crece, madura, tutor }). familia: tomate */
export function crearTomate(o = {}) { return planta('tomate', o); }
/** Mata de frijol con vainas: poner({ t, crece }). familia: frijol */
export function crearFrijol(o = {}) { return planta('frijol', o); }
/** Compuerta de riego con volante: poner({ abre: 0 a 1 }). familia: compuerta */
export function crearCompuertaRiego(o = {}) { const c = compuerta({ ancho: 1, hondo: .62, alto: 1.05, ...o }); return { grupo: c.grupo, poner: ({ abre = 1 } = {}) => c.poner(abre) }; }

/** El campo no se corre de sitio en x ni en z (sus huecos van en metros del mundo): solo baja hasta que el centro queda en y = 0. */
function valle(opciones, [x, z], sembrar) {
  const campo = crearCampo({ foco: [[x, z + 1]], rio: false, canal: false, camino: false, piedras: .4, ...opciones }), grupo = new T.Group(), y = campo.corte ? campo.corte.sitio().y : campo.altura(x, z), siembra = sembrar?.(campo); grupo.add(campo.grupo); if (siembra) grupo.add(siembra.grupo); grupo.position.y = -y;
  let crece = opciones.crece ?? .8; const poner = ({ t = 0, crece: k = crece, riego, fuerza = 1 } = {}) => { campo.poner(t, fuerza); siembra?.poner(t, { crece: k, fuerza }); if (riego !== undefined) campo.corte?.riego(riego); }; poner();
  return { grupo, campo, vivo: true, poner };
}
/** Campo sembrado en hileras (cultivo: maiz, tomate o frijol) con un pasillo libre en el centro para actuar. poner({ t, crece, fuerza }). familia: campo */
export function crearSembrado({ cultivo = 'maiz', crece = .8, tierra = 'parda', pasillo = .95 } = {}) {
  return valle({ parcelas: ['lisa', 'arada'], tierra, crece }, [0, 0], (campo) => {
    const sitios = []; let s = 7; const azar = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = -8; i <= 8; i += 1) for (let z = -13; z <= 2.2; z += .34) { const x = i * .8; if (Math.abs(x) < pasillo && z > -5.5) continue; if (z > -.4 && Math.abs(x) < 2.2) continue; const a = x + (azar() - .5) * .06, c = z + (azar() - .5) * .08; sitios.push({ x: a, y: campo.altura(a, c) - .005, z: c, giro: azar() * 6, escala: .88 + .2 * azar() }); }
    return crearCultivo(cultivo, { sitios, viento: campo.viento });
  });
}
/** Suelo cortado que enseña capas, piedras y dónde baja la raíz; la mata va aparte, en el sitio «planta». poner({ t, riego: 0 a 1 }). familia: suelo */
export function crearCorteSuelo({ tierra = 'parda' } = {}) { return valle({ parcelas: ['arada'], corte: { x: .4, z: 0 }, tierra }, [.4, 0]); }
