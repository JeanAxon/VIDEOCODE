// Objetos de uso diario en 3D, sueltos (@libreria/objetos3d): computadora, tele, mesas, sillas, luces, baño y cocina. Basta con leer GUIA.md.
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { TEMAS } from '../casa3d/casa.js';
import { crearMateriales } from '../casa3d/materiales.js';
import { crearTaller } from '../casa3d/taller.js';
import { DIBUJOS } from '../casa3d/muebles.js';
import { ELECTRONICA } from './electronica.js';
import { LUCES } from './luces.js';
import { MOBILIARIO } from './mobiliario.js';
import { PAPELERIA } from './papeleria.js';

export { CONTENIDOS } from './pantallas.js';
const D = DIBUJOS, SENTADO = (alto, z = 0) => ({ alto, z });
/** apoya: dónde va · otros: más nombres · alias: nombre corto → el de la casa · de: estado de partida · sienta: altura del asiento · muro: pared propia para lo que cuelga de ella · zocalo: pie de lo que en la casa cuelga del muro o lleva patas aparte. */
const FICHAS = {
  pc: { dibuja: ELECTRONICA.pc, otros: 'computadora torre cpu gabinete ordenador' }, monitor: { dibuja: ELECTRONICA.monitor, otros: 'pantalla' }, teclado: { dibuja: ELECTRONICA.teclado }, raton: { dibuja: ELECTRONICA.raton, otros: 'mouse' },
  laptop: { dibuja: ELECTRONICA.laptop, otros: 'portatil notebook', de: { abre: 1 } }, tableta: { dibuja: ELECTRONICA.tableta, otros: 'tablet' }, celular: { dibuja: ELECTRONICA.celular, otros: 'telefono movil smartphone' }, tv: { dibuja: ELECTRONICA.tv, otros: 'tele television televisor', apoya: (o) => (o.montaje === 'pared' ? 'pared' : 'mesa') }, control: { dibuja: ELECTRONICA.control, otros: 'mando controlremoto' },
  bocina: { dibuja: ELECTRONICA.bocina, otros: 'altavoz parlante' }, impresora: { dibuja: ELECTRONICA.impresora }, microondas: { dibuja: ELECTRONICA.microondas },
  billete: { dibuja: PAPELERIA.billete, otros: 'dinero' }, tarjeta: { dibuja: PAPELERIA.tarjeta, otros: 'cuentabancaria tarjetabanco' }, placa: { dibuja: PAPELERIA.placa, otros: 'nombre gafete' }, carpeta: { dibuja: PAPELERIA.carpeta, otros: 'expediente investigacion' }, hoja: { dibuja: PAPELERIA.hoja, otros: 'papel denuncia contrato carta recibo' }, frasco: { dibuja: PAPELERIA.frasco, otros: 'ahorros frascoahorros' },
  mesa: { dibuja: MOBILIARIO.mesa, apoya: 'piso' }, mesaRedonda: { dibuja: MOBILIARIO.mesaRedonda, apoya: 'piso' }, mesaCentro: { dibuja: D.mesaCentro, apoya: 'piso' }, escritorio: { dibuja: MOBILIARIO.escritorio, apoya: 'piso' }, silla: { dibuja: D.silla, apoya: 'piso', alias: { aparta: 'silla' }, puntos: { respaldo: 'silla' }, sienta: SENTADO(0.46) },
  sillaOficina: { dibuja: MOBILIARIO.sillaOficina, apoya: 'piso', sienta: SENTADO(0.49) }, taburete: { dibuja: MOBILIARIO.taburete, apoya: 'piso', otros: 'banco banquillo', sienta: (o) => SENTADO(o.alto ?? 0.68) }, sofa: { dibuja: D.sofa, apoya: 'piso', otros: 'sillonlargo', sienta: SENTADO(0.44, 0.12) }, sillon: { dibuja: D.sillon, apoya: 'piso', sienta: SENTADO(0.44, 0.12) },
  cama: { dibuja: D.cama, apoya: 'piso' }, buro: { dibuja: D.buro, apoya: 'piso', otros: 'mesitadenoche' }, closet: { dibuja: D.closet, apoya: 'piso', otros: 'ropero armario', alias: { abre: 'closet' }, puntos: { tirador: 'closet' } }, tocador: { dibuja: D.tocador, apoya: 'piso', alias: { abre: 'tocador' }, puntos: { tirador: 'tocador' } }, librero: { dibuja: D.librero, apoya: 'piso', otros: 'estante' }, muebleTv: { dibuja: D.muebleTv, apoya: 'piso', alias: { encendido: 'tv' }, puntos: { pantalla: 'tv' } },
  foco: { dibuja: LUCES.foco, apoya: (o) => (o.suelto ? 'mesa' : 'techo'), otros: 'bombilla bombillo' }, lamparaColgante: { dibuja: LUCES.lamparaColgante, apoya: 'techo' }, plafon: { dibuja: LUCES.plafon, apoya: 'techo' }, tuboLuz: { dibuja: LUCES.tuboLuz, apoya: 'techo', otros: 'fluorescente' }, lamparaMesa: { dibuja: LUCES.lamparaMesa, otros: 'lampara' }, lamparaPie: { dibuja: D.lamparaPie, apoya: 'piso' }, flexo: { dibuja: LUCES.flexo, otros: 'lamparaescritorio' }, tiraLed: { dibuja: LUCES.tiraLed }, apagador: { dibuja: LUCES.apagador, apoya: 'pared', otros: 'interruptor' }, enchufe: { dibuja: LUCES.enchufe, apoya: 'pared', otros: 'tomacorriente' },
  lavabo: { dibuja: D.lavabo, apoya: 'piso', otros: 'lavamanos', alias: { agua: 'llaveLavabo' }, puntos: { llave: 'llaveLavabo', chorro: 'aguaLavabo' }, zocalo: [0.84, 0.28, 0.34, -0.05, 'madera'] }, lavaboPedestal: { dibuja: MOBILIARIO.lavaboPedestal, apoya: 'piso' }, inodoro: { dibuja: D.inodoro, apoya: 'piso', otros: 'retrete tazadebano excusado wc sanitario', alias: { abre: 'inodoro' }, puntos: { tapa: 'inodoro' }, sienta: SENTADO(0.43, 0.06) },
  ducha: { dibuja: D.ducha, apoya: 'piso', otros: 'regadera', alias: { agua: 'llaveDucha', abre: 'mampara' }, puntos: { llave: 'llaveDucha', puerta: 'mampara' }, muro: [1.48, 2.25, -0.49] }, tina: { dibuja: MOBILIARIO.tina, apoya: 'piso', otros: 'banera tinadebano' }, toallero: { dibuja: D.toallero, apoya: 'piso' },
  refri: { dibuja: D.refri, apoya: 'piso', otros: 'refrigerador nevera', alias: { abre: 'refri' }, puntos: { tirador: 'refri' }, zocalo: [0.7, 0.03, 0.6, -0.02, 'mate'] }, estufa: { dibuja: D.encimeraLado, apoya: 'piso', otros: 'cocina horno', alias: { abre: 'horno' }, puntos: { tirador: 'horno' }, muro: [3.3, 2.62, -0.31, 0.31, 'pared', 'cocina'] }, fregadero: { dibuja: D.encimera, apoya: 'piso', alias: { agua: 'llaveCocina' }, puntos: { llave: 'llaveCocina', chorro: 'aguaCocina' } }, lavadora: { dibuja: D.lavadora, apoya: 'piso', alias: { abre: 'lavadora', gira: 'girando' }, puntos: { tirador: 'lavadora' }, zocalo: [0.52, 0.01, 0.5, -0.01, 'mate'] },
};
const plano = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]|crear/g, ''), NOMBRES = new Map(Object.entries(FICHAS).flatMap(([k, f]) => [k, ...(f.otros || '').split(' ')].filter(Boolean).map((n) => [plano(n), k])));
export const OBJETOS = Object.keys(FICHAS);

/** Un objeto suelto. tipo: ver OBJETOS (admite «mouse», «tele», «taza de baño»…). tema y colores: los de la casa. Lo demás depende del objeto: GUIA.md. */
export function crearObjeto(tipo, { tema = 'calida', colores = {}, ...op } = {}) {
  const id = NOMBRES.get(plano(tipo)), f = FICHAS[id]; if (!f) throw new Error(`[objetos3d] No hay «${tipo}». Hay: ${OBJETOS.join(', ')}`); if (!TEMAS[tema]) throw new Error(`[objetos3d] Tema «${tema}»: hay ${Object.keys(TEMAS).join(', ')}`);
  const grupo = new THREE.Group(), c = { ...TEMAS[tema], ...colores }, M = crearMateriales(), moviles = {}, agarres = {}, vivos = [], propio = (o) => (typeof o === 'function' ? o(op) : o); grupo.name = id;
  M.pantalla = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, emissive: '#ffcf8f', emissiveIntensity: 0 }); if (op.color) { M.foco.emissive.set(op.color); M.pantalla.emissive.set(op.color); }
  const K = Object.assign(crearTaller({ id, G: grupo, c, M, moviles, agarres, vivos, suelto: true }), { op, agarreEn(k, g, punto) { agarres[k] = { g, punto }; },
    espejo(tam, [x, y, z]) { const o = new Reflector(Array.isArray(tam) ? new THREE.PlaneGeometry(...tam) : new THREE.CircleGeometry(tam, 64), { textureWidth: 1024, textureHeight: 1024, color: 0xb8bcbc, multisample: 4 }); o.position.set(x, y, z); grupo.add(o); } });
  f.dibuja(K); if (f.muro && op.muro !== false) { const [w, h, z, x = 0, mat = 'azulejo', k = 'azulejo'] = f.muro; K.O.losa(mat, [w, h, 0.05], [x, 0, z - 0.025], c[k]); } if (f.zocalo) { const [w, h, d, z, mat] = f.zocalo; K.O.caja(mat, [w, h, d], [0, 0, z], mat === 'madera' ? c.maderaOscura : '#1b1c1f', { r: 0.002 }); } grupo.add(K.O.cerrar(id));
  const alias = f.alias || {}, puntos = { ...f.puntos }, real = (k) => alias[k] || k, libres = new Set(['encendido', 't', 'teclea', 'tecla', 'hornilla']), v = new THREE.Vector3(), abre = [...new Set([...Object.keys(alias), ...Object.keys(moviles)])].filter((k) => moviles[real(k)]); let estado = {};
  const api = { grupo, tipo: id, apoya: propio(f.apoya) || 'mesa', materiales: M, colores: c, mueve: abre, puntos: [...new Set([...Object.keys(puntos), ...Object.keys(agarres)])],
    /** Estado completo, de 0 a 1: lo que no se nombra vuelve a su reposo. t: segundos. */
    poner(e = {}) { const { t = 0, ...r } = { ...f.de, ...e }; estado = {}; for (const [k, x] of Object.entries(r)) { if (!libres.has(k) && !moviles[real(k)]) throw new Error(`[objetos3d] «${k}» no se mueve en ${id}. Hay: ${['encendido', ...abre].join(', ')}`); estado[k] = estado[real(k)] = x === true ? 1 : x || 0; }
      for (const [k, l] of Object.entries(moviles)) for (const m of l) m.mover(m.g, estado[k] || 0); for (const q of vivos) q(estado, t); M.foco.emissiveIntensity = 2.6 * (estado.encendido || 0); M.pantalla.emissiveIntensity = 0.9 * (estado.encendido || 0); return api; },
    /** Un lugar del objeto, en el mundo: para la mano, la cámara o el sonido. */
    punto(n) { const a = agarres[puntos[n] || n]; if (!a) throw new Error(`[objetos3d] ${id} no tiene el punto «${n}»: ${api.puntos.join(', ')}`); a.g.updateWorldMatrix(true, false); return v.set(...a.punto).applyMatrix4(a.g.matrixWorld).toArray(); },
    /** Dónde se sienta alguien: { en: [x, z], giro, alto }, listo para `sienta`. */
    sitio() { const s = propio(f.sienta); if (!s) throw new Error(`[objetos3d] En ${id} no se sienta nadie.`); grupo.updateWorldMatrix(true, false); const e = grupo.matrixWorld.elements; v.set(0, s.alto, s.z).applyMatrix4(grupo.matrixWorld); return { en: [v.x, v.z], giro: Math.atan2(e[8], e[10]), alto: v.y }; },
    /** Pone otro objeto encima (x, z desde el centro de este, giro en radianes) y lo lleva consigo. */
    encima(otro, x = 0, z = 0, giro = 0) { const a = agarres.tablero; if (!a) throw new Error(`[objetos3d] Sobre ${id} no se apoya nada: usa mesa, mesaRedonda o escritorio.`); otro.grupo.position.set(x, a.punto[1], z); otro.grupo.rotation.y = giro; grupo.add(otro.grupo); return api; },
  };
  api.poner(); grupo.updateMatrixWorld(true); const b = new THREE.Box3(); grupo.traverse((o) => { if (o.isMesh && o.visible && !o.isInstancedMesh) b.expandByObject(o); }); api.medidas = b.getSize(new THREE.Vector3()).toArray().map((x) => +x.toFixed(3)); return api;
}

/** Escritorio con computadora completa y silla. poner({ encendido, teclea, silla: { gira }, t }); piezas en `.pc .monitor .teclado .raton .silla .flexo`. */
export function crearPuestoPC({ pantalla = 'escritorio', tema = 'calida', colores = {}, flexo = true, silla = true, ...o } = {}) {
  const de = { tema, colores }, mesa = crearObjeto('escritorio', de), p = { mesa, monitor: crearObjeto('monitor', { ...de, pantalla, ...o }), teclado: crearObjeto('teclado', de), raton: crearObjeto('raton', de), pc: crearObjeto('pc', de) };
  mesa.encima(p.monitor, -0.08, -0.14).encima(p.teclado, -0.12, 0.17).encima(p.raton, 0.21, 0.18).encima(p.pc, 0.53, -0.08); if (flexo) { p.flexo = crearObjeto('flexo', de); mesa.encima(p.flexo, -0.56, -0.17, 0.5); } if (silla) { p.silla = crearObjeto('sillaOficina', de); p.silla.grupo.position.set(-0.1, 0, 0.72); p.silla.grupo.rotation.y = Math.PI; mesa.grupo.add(p.silla.grupo); }
  const api = { ...p, grupo: mesa.grupo, sitio: () => p.silla.sitio(), punto: (n) => { const [q, k] = n.split('.'); return p[q].punto(k); }, poner({ encendido = 0, teclea = 0, tecla = 0, t = 0, luz = encendido, gira = 0 } = {}) { p.monitor.poner({ encendido, t }); p.pc.poner({ encendido, t }); p.teclado.poner({ teclea, tecla, t }); p.flexo?.poner({ encendido: luz }); p.silla?.poner({ gira }); return api; } }; return api.poner();
}
