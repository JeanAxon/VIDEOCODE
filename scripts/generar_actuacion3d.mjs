// Los movimientos, gestos, agarres y planos de cámara de Flash 3D, como módulo para cualquier modo: libreria/actuacion3d/index.js.
// Se fabrica a partir de los archivos de Flash (.agents/skills/vc-directo/base/web): se corrigen allí y aquí se vuelve a generar.
//   npm run actuacion:generar             escribe el módulo (también lo hace solo piezas:inventario / piezas:reutilizar si quedó atrás)
//   npm run actuacion:generar -- --comprobar   solo dice si está al día
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = path.join(RAIZ, '.agents', 'skills', 'vc-directo', 'base', 'web');
export const DESTINO = path.join(RAIZ, 'libreria', 'actuacion3d', 'index.js');
const LETRA_FLASH = ['f', 'woff2'].join('.'); // la copia que va dentro de cada video de Flash; aquí se usa la de libreria/fuentes
const PUBLICAS = `persona pieza prestar mundo restaurar cara CARA gente camina sienta acostado toca juntos asir empuña alOido pellizca pende cuelga lleva aprieta
  pisa levanta carga empuja empujon lanza atrapa patea batea cae enc camara toma acercar alejar golpe orbitar grua travelling barrido temblor hombro contrapicado seguir ojos entraEnOjos saleDeOjos recorrido solido fondo2d lamina`.trim().split(/\s+/);

const corta = (texto, desde, hasta, de) => {
  const i = texto.indexOf(desde), j = texto.indexOf(hasta, i + 1);
  if (i < 0 || j < 0) throw new Error(`[actuacion] ${de} cambió de forma: no encuentro «${i < 0 ? desde : hasta}». Ajusta scripts/generar_actuacion3d.mjs.`);
  return [i, j];
};

export function fabricar(leer = (f) => fs.readFileSync(path.join(BASE, f), 'utf8')) {
  const formas = leer('formas.js'), contacto = leer('contacto.js'), cam = leer('camara.js'), piezas = leer('piezas.js'), gestos = leer('gestos.js');
  const linea = (texto, patron, de) => { const m = texto.match(patron); if (!m) throw new Error(`[actuacion] ${de} cambió: falta ${patron}`); return m[0].replace(/^export /, ''); };
  const ayudas = [linea(formas, /^export const v3=.*$/m, 'formas.js'), linea(formas, /^export const cl=.*$/m, 'formas.js'), linea(formas, /^export const back=.*$/m, 'formas.js'), linea(contacto, /^export const raizDe = .*$/m, 'contacto.js')].join('\n');
  const [c0, c1] = corta(cam, 'const TAM = ', '\nconst NEUTRO = ', 'camara.js');
  const solido = `const SOLIDOS = [];\n${linea(cam, /^const solido = .*$/m, 'camara.js')}`;
  const [m0, m1] = corta(piezas, 'function iniciarMetros()', '\n}\n', 'piezas.js');
  const cuerpo = `${piezas.slice(0, m0)}${piezas.slice(m1 + 3)}`.replace(/^import .*$/gm, '').replace(/^let S2, C2, luces2, PARTIDA = null;$/m, 'let PARTIDA = null, CARAS = [];');
  const cambia = (texto, de, a) => { if (texto.split(de).length !== 2) throw new Error(`[actuacion] piezas.js cambió: no encuentro «${de}» una sola vez. Ajusta scripts/generar_actuacion3d.mjs.`); return texto.replace(de, () => a); };
  const letra = cambia(cambia(cuerpo, `fetch('${LETRA_FLASH}')`, "fetch('/libreria/fuentes/bricolage-grotesque-800.woff2')"), 'PENDIENTES.push(imagen(svg, w, h)', 'PENDIENTES.push(LETRA.then(() => imagen(svg, w, h))');
  if (/^let S2/m.test(cuerpo)) throw new Error('[actuacion] piezas.js cambió la línea «let S2, C2, luces2, PARTIDA». Ajusta scripts/generar_actuacion3d.mjs.');
  for (const n of PUBLICAS) if (!new RegExp(`^(?:async )?(?:function|const) ${n}(?![\\p{L}\\d_$])`, 'mu').test(`${cam}\n${piezas}\n${gestos}`)) throw new Error(`[actuacion] ya no existe «${n}» en la base de Flash. Ajusta PUBLICAS en scripts/generar_actuacion3d.mjs.`);
  return `// GENERADO por scripts/generar_actuacion3d.mjs desde .agents/skills/vc-directo/base/web. No se edita aquí. Uso: GUIA.md de esta carpeta.
import * as T from 'three';
import * as pz from '@libreria/piezas3d/index.js';
import * as d2 from '@libreria/personajes2d/index.js';
import { escenario as lugar2d } from '@libreria/escenarios2d/index.js';
import { iluminar } from '@motor/fotografias.js';
import { crearCieloNoche } from '@libreria/cielo3d/index.js';
${ayudas}

/** Actores, gestos, agarres y cámara sobre la escena de cualquier video 3D. En metros. */
export function crearActuacion({ escena: S2, camara: C2, renderizador: R, luces = false, ancho: W = 1080, alto: H = 1920 }) {
const C = C2, AL = {}, MITAD = 0, VIDEO = { fondo: S2.background || '#dfe7ea' };
const luces2 = luces ? pz.crearLuces(S2, { relieve: true, lampara: [.35, 2.25, .85] }) : { poner: () => S2.environmentIntensity, seguir() {} };
R.localClippingEnabled = true;
const reset = () => restaurar();
${cam.slice(c0, c1)}
${solido}
${letra}
/** En Flash la letra se carga antes de empezar; aquí la espera cada dibujo 2D. */
const LETRA = cargarLetra2d();
${gestos}
/** Un plano: f(t, u) coloca y mueve; u es el tiempo dentro del plano. Cada fotograma sale igual en cualquier orden. */
const plano = (numero, inicio, f, t) => conPasado(numero, [inicio, f], t);
/** Espera a que terminen de cargar los fondos 2D. */
const listo = () => Promise.all(PENDIENTES);
return { ${PUBLICAS.join(', ')}, plano, listo };
}
`;
}

/** Vuelve a escribir el módulo si la base de Flash cambió. Devuelve true si lo escribió. */
export function ponerAlDia() {
  const nuevo = fabricar();
  if (fs.existsSync(DESTINO) && fs.readFileSync(DESTINO, 'utf8') === nuevo) return false;
  fs.mkdirSync(path.dirname(DESTINO), { recursive: true }); fs.writeFileSync(`${DESTINO}.tmp`, nuevo); fs.renameSync(`${DESTINO}.tmp`, DESTINO);
  return true;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--comprobar')) {
    const igual = fs.existsSync(DESTINO) && fs.readFileSync(DESTINO, 'utf8') === fabricar();
    console.log(igual ? '[actuacion] Al día.' : '[actuacion] Atrasado: npm run actuacion:generar'); process.exitCode = igual ? 0 : 1;
  } else console.log(ponerAlDia() ? '[actuacion] libreria/actuacion3d/index.js escrito.' : '[actuacion] Ya estaba al día.');
}
