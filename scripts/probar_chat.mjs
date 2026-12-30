// Pruebas del modo de pocos mensajes, en una carpeta temporal y sin red: npm run probar:cierre
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACTORES_DIRECTOR, OBJETOS_LAB, VERBOS_DIRECTOR } from '../libreria/laboratorio2d/catalogo.js';
import { TIPOS_FILA } from '../libreria/laboratorio2d/escena.js';
import {
  EJEMPLO, NOTA_ACTOR, NOTA_FILA, NOTA_OBJETO, NOTA_VERBO, SONIDO_OBJETO, SONIDO_VERBO, anclasEstimadas, hacerEscenas, hacerGuion, leerAccion, leerRespuesta, ponerEfectos, revisar, textoInicial, unir,
} from './chat_contenido.mjs';
import { arreglar, arreglarCamara, arreglarRitmo, arreglarTexto, enLetras, ordenarNumeros, palabraDicha, parecido } from './chat_arreglos.mjs';
import { decidir, motivosEstilo, motivosReparto } from './guardian_reparto.mjs';
import { auditarSfxGuion, cargarCatalogoSfx, cargarLimitesDuros } from './limites_duros.mjs';
import { agotado, anotarAprobacion, idDeTema, motivosDelJuez, preparar, prepararAuto, recibir, recibirAuto } from './modo_chat.mjs';
import { cupoLazo, predecir } from './lazo.mjs';
import { comprobarEnlaces, planDePrueba } from './plan_flash.mjs';
import { esAuto, esChat, esRapido, motivosModo } from './modo_rapido.mjs';
import { faltaPreguntar } from './pasos.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const copia = (x) => structuredClone(x);

/** Un guion entero y válido, hecho con las mismas dos escenas del ejemplo. */
function respuesta() {
  const beats = Array.from({ length: 12 }, (_, i) => {
    const b = { ...copia(EJEMPLO.beats[i % 2]), n: i + 1 };
    // El mundo sigue: el ladrón ya está; el cajero ya está.
    if (i >= 2 && i % 2 === 0) b.acciones = ['inicio | salir | tapa', 'inicio | salir | billetes', 'descontó | cambiar | cajero | fila=saldo, valor=380', 'nunca | subrayar | cajero | fila=ranura', 'vas | aparecer | tu | a_la_izquierda_de=cajero', 'otro | sacudir | ladron', 'llevárselos | accionar | ladron'];
    return b;
  });
  beats[6].texto = 'Haz la prueba con el próximo retiro que hagas en la calle. Si te vas en ese momento otro puede llevárselos.';
  beats[6].acciones.splice(2, 2, 'prueba | resaltar | cajero', 'retiro | subrayar | cajero | fila=ranura', 'calle | sacudir | cajero');
  beats[11].texto = 'A veces alguien tapó la ranura con una pieza de plástico. Mándaselo a tus padres antes de que saquen dinero otra vez.';
  beats[11].acciones = ['inicio | salir | tu', 'alguien | resaltar | ladron', 'ranura | aparecer | tapa | sobre=cajero, fila=ranura', 'plástico | resaltar | tapa', 'padres | aparecer | tu | a_la_izquierda_de=cajero', 'saquen | accionar | tapa', 'otra | resaltar | tu'];
  const t = 'texto de prueba';
  return {
    titulo: t, descripcion: t, arquetipo: 'error_comun', ideaCentral: t, operacionMental: [t], lecturaEnFrio: t, disparadorComentarios: t, razonCompartir: t, promesa: t, avisoLegal: t, comentarioFijado: t, respiro: 8,
    prediccion: { tipo: 'formula', retencionPct: 25, causa: 'gancho', cambio: t }, fuentes: [{ dato: t, url: 'https://www.ejemplo.com/dato', beats: [2] }], actores: copia(EJEMPLO.actores), beats,
  };
}

function taller() {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_chat_'));
  fs.mkdirSync(path.join(raiz, 'reglas'), { recursive: true });
  fs.mkdirSync(path.join(raiz, 'proyectos'));
  fs.writeFileSync(path.join(raiz, 'reglas/reparto.json'), '{"exentos":[]}');
  for (const f of ['estilos.json', 'lazo.json']) fs.copyFileSync(path.join(REPO, 'reglas', f), path.join(raiz, 'reglas', f));
  const pedir = async (url) => ({ status: url.includes('inventada') ? 404 : 200 });
  const enviar = (x) => recibir({ id: 'video', crudo: JSON.stringify(x), raiz, pedir, qa: async () => [] });
  return { raiz, enviar, en: (f) => path.join(raiz, 'proyectos/video', f), leer: (f) => JSON.parse(fs.readFileSync(path.join(raiz, 'proyectos/video', f), 'utf8')) };
}

test('el texto para pegar explica todas las piezas de la librería y sigue siendo corto', () => {
  for (const [notas, nombres] of [[NOTA_ACTOR, Object.keys(ACTORES_DIRECTOR)], [NOTA_OBJETO, OBJETOS_LAB], [NOTA_VERBO, VERBOS_DIRECTOR], [NOTA_FILA, TIPOS_FILA]]) assert.deepEqual(Object.keys(notas).sort(), [...nombres].sort());
  const texto = textoInicial({ tema: 'Un tema', orden: 'x'.repeat(300), datos: 'dato propio' });
  assert.doesNotMatch(texto, /undefined|\[object/);
  assert.match(texto, /dato propio/);
  assert.ok(texto.length < 14000, `${texto.length} letras: cada una se paga en todos los mensajes`);
});

test('el ejemplo que ve el chat cumple las mismas reglas que se le exigen', () => {
  const { errores } = revisar({ ...respuesta(), beats: EJEMPLO.beats, actores: EJEMPLO.actores });
  assert.deepEqual(errores.filter((e) => e.beat), []);
});

test('lee la respuesta con texto alrededor, comas de más o en dos partes, y avisa si está cortada', () => {
  assert.deepEqual(leerRespuesta('Claro:\n```json\n{"a": [1, 2,],}\n```\nListo.'), { a: [1, 2] });
  assert.deepEqual(leerRespuesta('```json\n{"a": 1,\n```\n```json\n"b": 2}\n```'), { a: 1, b: 2 });
  assert.throws(() => leerRespuesta('{"a": [1, {"b": 2}'), /cortada/);
  assert.throws(() => leerRespuesta('hola'), /No encuentro/);
  assert.deepEqual(leerAccion('mil#2 | conectar | tu | a=banco, texto=paga, y espera, camara=fija'), { en: 'mil#2', hacer: 'conectar', actor: 'tu', a: 'banco', texto: 'paga, y espera', camara: 'fija' });
});

test('una respuesta buena pasa, y cada fallo se señala en su beat', () => {
  assert.deepEqual(revisar(respuesta()).errores, []);
  const fallo = (cambiar) => { const d = respuesta(); cambiar(d); return revisar(d).errores.map((e) => `${e.beat || ''} ${e.mensaje}`).join('\n'); };
  assert.match(fallo((d) => { d.beats[1].acciones[3] = 'metal | resaltar | tapa'; }), /beat_02 .*"metal" no se dice/);
  assert.match(fallo((d) => { d.beats[0].texto = d.beats[0].texto.replace('dinero pero', 'dinero, pero'); }), /beat_01 .*signos prohibidos/);
  assert.match(fallo((d) => { d.beats[0].acciones = d.beats[0].acciones.slice(0, 3); }), /beat_01 .*no pasa nada/);
  assert.match(fallo((d) => { d.beats[2].texto = 'El cajero te descontó quinientos dólares pero nunca te dio los billetes. Si te vas en ese momento otro puede llevárselos.'; }), /beat_03 .*ningún actor muestra 500/);
  assert.match(fallo((d) => { d.beats[1].acciones[2] = 'ranura | aparecer | nave'; }), /beat_02 .*"nave" no está en actores/);
  assert.match(fallo((d) => { d.fuentes = []; }), /Falta "fuentes"/);
  assert.match(fallo((d) => { d.beats.splice(4, 1); }), /sin saltos/);
  assert.match(fallo((d) => { d.beats[3].texto = 'Esto casi nadie lo sabe sobre la ranura de plástico. Tus billetes sí salieron pero chocaron contra esa tapa.'; }), /beat_04 .*casi nadie/);
});

test('duración libre: valen un video corto y uno largo, y no se pide un número de beats', () => {
  const con = (cuantos) => {
    const d = respuesta();
    const medio = Array.from({ length: cuantos - 6 }, (_, i) => copia(d.beats[2 + (i % 2)]));
    d.beats = [...d.beats.slice(0, 2), ...medio, ...d.beats.slice(6, 9), d.beats[11]].map((b, i) => ({ ...b, n: i + 1 }));
    d.respiro = 4;
    assert.equal(d.beats.length, cuantos);
    return revisar(d).errores.map((e) => e.mensaje);
  };
  assert.deepEqual(con(8), []);
  assert.deepEqual(con(30), []);
  assert.doesNotMatch(textoInicial({ tema: 'Un tema' }), /De \d+ a \d+ beats/);
});

test('una corrección parcial solo cambia lo que trae', () => {
  const antes = respuesta();
  const d = unir(antes, { actores: { casa: { tipo: 'objeto', objeto: 'casa' } }, beats: [{ n: 3, titular: 'OTRO' }] });
  assert.equal(d.beats.length, 12);
  assert.equal(d.beats[2].titular, 'OTRO');
  assert.equal(d.beats[2].texto, antes.beats[2].texto);
  assert.ok(d.actores.casa && d.actores.cajero);
});

test('la voz lleva una pausa larga en la revelación y una media dentro de los límites', () => {
  const lim = cargarLimitesDuros().perfiles.stupy_doo.pausas;
  for (const respiro of [8, 1, 99, undefined]) {
    const p = hacerGuion({ ...respuesta(), respiro }).beats.map((b) => b.pausaPreSeg + b.pausaPostSeg);
    const media = p.reduce((a, b) => a + b) / p.length;
    assert.ok(media >= lim.mediaMin && media <= lim.mediaMax, `media ${media}`);
    assert.ok(p.some((x) => x >= lim.pausaLargaMinSeg && x <= lim.pausaLargaMaxSeg));
    assert.ok(Math.max(...p) <= lim.beatMaxSeg);
  }
});

test('los efectos existen, no piden créditos y cumplen los límites del canal', () => {
  const { indiceCatalogo } = cargarCatalogoSfx();
  for (const n of [...Object.values(SONIDO_OBJETO), ...Object.values(SONIDO_VERBO)].flat()) {
    assert.ok(indiceCatalogo.has(n), `falta ${n}`);
    assert.doesNotMatch(indiceCatalogo.get(n).licencia || '', /BY/, n);
  }
  assert.deepEqual(OBJETOS_LAB.filter((o) => !SONIDO_OBJETO[o]), []);
  assert.deepEqual(VERBOS_DIRECTOR.filter((v) => v !== 'salir' && !SONIDO_VERBO[v]), []);
  const guion = hacerGuion(respuesta());
  const anclas = anclasEstimadas(guion);
  const total = ponerEfectos(guion, hacerEscenas(respuesta()), anclas);
  const minutos = Object.values(anclas).reduce((s, a) => s + a.duracion, 0) / 60;
  assert.ok(total / minutos >= 20 && total / minutos <= 30, `${total / minutos} por minuto`);
  assert.ok(guion.beats.every((b) => b.sfx.length <= 3));
  assert.ok(guion.beats.filter((b) => b.sfx.some((s) => s.enSeg <= 0.25)).length >= guion.beats.length / 2);
  const a = auditarSfxGuion({ guion, perfil: cargarLimitesDuros().perfiles.stupy_doo });
  assert.deepEqual([a.inexistentes, a.repetidos, a.escalera.detectado], [[], [], false]);
});

test('un animal que se nombra se oye después de su palabra', () => {
  const guion = hacerGuion(respuesta()), escenas = hacerEscenas(respuesta()), anclas = anclasEstimadas(guion), id = guion.beats[3].id;
  const p = anclas[id].palabras.at(-1); p.txt = 'gallina.';
  ponerEfectos(guion, escenas, anclas);
  assert.ok(guion.beats[3].sfx.some((s) => s.nombre.endsWith('gallina_cacareo_01') && s.enSeg >= p.t0));
});

test('de la primera respuesta al proyecto listo, con una corrección en medio', async () => {
  const { raiz, enviar, en, leer } = taller();
  await assert.rejects(enviar(respuesta()), /no es un video de pocos mensajes/);
  preparar({ id: 'video', tema: 'Un tema', raiz });
  assert.ok(esChat('video', raiz) && esRapido('video', raiz));

  const mala = respuesta();
  mala.fuentes[0].url = 'https://www.ejemplo.com/inventada';
  mala.beats[1].acciones[3] = 'metal | resaltar | nave';
  const r1 = await enviar(mala);
  assert.equal(r1.ok, false);
  const pedido = fs.readFileSync(r1.archivo, 'utf8');
  assert.match(pedido, /no existe \(404\)/);
  assert.match(pedido, /beats 2 completos/);
  assert.equal(fs.existsSync(en('guion.json')), false, 'con fallos no se escribe el proyecto');

  const r2 = await enviar({ fuentes: respuesta().fuentes, beats: [respuesta().beats[1]] });
  assert.deepEqual(r2, { ok: true, errores: [], archivo: en('chat/3_leer_antes_de_aprobar.txt') });
  assert.equal(fs.existsSync(en('chat/2_corregir.txt')), false);
  assert.equal(leer('escenas.json').beats.length, 12);
  assert.equal(leer('prediccion.json').tipo, 'formula');
  assert.deepEqual([motivosEstilo('video', raiz), motivosReparto('video', raiz), motivosModo('video', raiz)], [[], [], []]);
  assert.throws(() => preparar({ id: 'video', tema: 'Otro', raiz }), /ya tiene guion/);
  for (const agente of [null, 'a1']) assert.match(decidir({ trabajo: [{ id: 'video', archivo: 'escenas.json', estaciones: ['escenas'] }], agente, raiz }), /sin agentes/);
});

test('la aprobación es del dueño y se pierde si cambia lo que aprobó', async () => {
  const { raiz, enviar, leer } = taller();
  preparar({ id: 'video', tema: 'Un tema', raiz });
  await enviar(respuesta());
  assert.equal(leer('proyecto.json').lecturaEnFrioRevision, undefined, 'el programa nunca aprueba solo');
  anotarAprobacion('video', respuesta(), raiz);
  const soloImagen = respuesta().beats[1];
  soloImagen.acciones[3] = 'plástico | sacudir | tapa';
  await enviar({ beats: [soloImagen] });
  assert.equal(leer('proyecto.json').lecturaEnFrioRevision.aprobado, true, 'cambiar una acción no toca lo aprobado');
  const otroTexto = { ...soloImagen, texto: soloImagen.texto.replace('A veces', 'Otras veces') };
  assert.deepEqual((await enviar({ beats: [otroTexto] })).errores, []);
  assert.equal(leer('proyecto.json').lecturaEnFrioRevision, undefined);
});

test('un sitio que rechaza programas no se da por falso', async () => {
  const { rotos, avisos } = await comprobarEnlaces([{ url: 'https://a.com/x' }, { url: 'https://b.com/x' }, { url: 'https://c.com/x' }], async (u) => {
    if (u.includes('a.com')) return { status: 403 };
    if (u.includes('b.com')) throw Object.assign(new Error('x'), { cause: { code: 'ENOTFOUND' } });
    return { status: 200 };
  });
  assert.deepEqual([Object.keys(rotos), Object.keys(avisos)], [['https://b.com/x'], ['https://a.com/x']]);
  assert.equal(idDeTema('¿Qué hacer si el cajero no te da los billetes?'), 'hacer_cajero_billetes');
});

/* ------------------------------------------------------------------ arreglos sin gastar mensajes */

const quedan = (d) => revisar(d).errores.map((e) => `${e.beat || ''} ${e.mensaje}`);
const romper = (cambiar) => { const d = respuesta(); cambiar(d); return d; };

test('una respuesta buena no se toca', () => {
  const { datos, hechos, anadidas } = arreglar(respuesta());
  assert.deepEqual([datos, hechos, anadidas], [respuesta(), [], []]);
});

test('un nombre solo se corrige si hay un único parecido', () => {
  assert.equal(parecido('Ladrón', ['ladron', 'tapa']), 'ladron');
  assert.equal(parecido('resalar', VERBOS_DIRECTOR), 'resaltar');
  assert.equal(parecido('billete3', ['billete2', 'tapa']), null);
  assert.equal(parecido('casa', ['cama', 'capa']), null);
  assert.equal(parecido('nave', ['tapa', 'tu']), null);
});

test('los números pasan a letras solo cuando no hay dudas', () => {
  assert.deepEqual([0, 16, 21, 100, 101, 1000, 1500, 21000, 999999].map((n) => enLetras(n)), ['cero', 'dieciséis', 'veintiuno', 'cien', 'ciento uno', 'mil', 'mil quinientos', 'veintiún mil', 'novecientos noventa y nueve mil novecientos noventa y nueve']);
  assert.equal(arreglarTexto('¿Perdiste 500 dólares? El 30% no vuelve!'), 'Perdiste quinientos dólares. El treinta por ciento no vuelve.');
  assert.equal(arreglarTexto('Espera 21 días y 200 personas pierden 1.500 pesos.'), 'Espera veintiún días y doscientas personas pierden mil quinientos pesos.');
  for (const t of ['Llega a las 3:00 con 2.5 kilos.', 'Son 200 cosas.', 'Si te vas, pierdes.']) assert.equal(arreglarTexto(t), t);
});

test('una palabra que no se dice pasa a la de su familia, y si no hay, se deja', () => {
  const texto = 'El cajero te descontó quinientos dólares. El cajero falló.';
  assert.equal(palabraDicha('descontaron', texto), 'descontó');
  assert.equal(palabraDicha('cajero#5', texto), 'cajero#2');
  assert.equal(palabraDicha('te descontó', texto), 'descontó');
  assert.equal(palabraDicha('500', texto), 'quinientos');
  assert.equal(palabraDicha('inicios', texto), 'inicio');
  assert.equal(palabraDicha('metal', texto), null);
});

test('cada fallo mecánico se arregla solo', () => {
  const casos = {
    escritura: (d) => { d.beats[1].acciones[1] = 'alguien | Resaltár | Ladrón'; d.actores.tapa.acento = 'rojo'; d.actores.tapa.brillo = 3; },
    dosPosiciones: (d) => { d.beats[0].acciones[4] = 'otro | aparecer | ladron | junto_a=cajero, encima_de=cajero'; },
    fila: (d) => { d.beats[0].acciones[1] = 'descontó | cambiar | cajero | fila=Saldo, valor=380'; },
    signos: (d) => { d.beats[1].texto = d.beats[1].texto.replace('A veces', '¿A veces').replace('plástico.', 'plástico?'); },
    palabra: (d) => { d.beats[0].acciones[1] = 'descontaron | cambiar | cajero | fila=saldo, valor=380'; },
    orden: (d) => { d.beats[1].acciones.splice(2, 1); d.beats[1].acciones.splice(3, 0, 'billetes | aparecer | tapa | sobre=cajero, fila=ranura'); },
    entrada: (d) => { d.beats[0].acciones.splice(4, 1, 'otro | sacudir | cajero'); },
    relacion: (d) => { d.beats[0].acciones[3] = 'vas | aparecer | tu | a_la_izquierda_de=billetes'; },
  };
  for (const [nombre, cambiar] of Object.entries(casos)) {
    const mala = romper(cambiar);
    assert.notDeepEqual(quedan(mala), [], `${nombre}: el caso debe fallar antes`);
    const { datos, hechos } = arreglar(mala);
    assert.deepEqual(quedan(datos), [], nombre);
    assert.ok(hechos.length, nombre);
  }
});

test('lo que no se lee sobre su color, o al pulsar un botón, se cambia sin preguntar', () => {
  const r = respuesta();
  r.actores.tarjeta = { tipo: 'objeto', objeto: 'tarjeta', texto: '4821', acento: 'ambar' };
  r.actores.moneda = { tipo: 'objeto', objeto: 'moneda', acento: 'ambar' };
  r.actores.app = { tipo: 'pantalla', app: 'App', acento: 'verde', filas: [{ id: 'cancelar', tipo: 'boton', texto: 'Cancelar', confirmacion: 'Cancelada' }, { id: 'seguir', tipo: 'boton', texto: 'Seguir' }] };
  r.beats[1].acciones.push('contra | aparecer | app | junto_a=cajero', 'contra | tocar | app | fila=cancelar', 'esa | tocar | app | fila=seguir');
  const { datos, hechos } = arreglar(r);
  assert.deepEqual([datos.actores.tarjeta.acento, datos.actores.app.acento, datos.actores.moneda.acento], ['azul', 'azul', 'ambar']);
  const [uno, dos] = datos.beats[1].acciones.map(leerAccion).filter((a) => a.actor === 'app' && a.hacer !== 'aparecer');
  assert.deepEqual([uno.hacer, uno.valor, dos.hacer], ['cambiar', 'Cancelada', 'subrayar']);
  assert.ok(hechos.some((h) => /no se leía/.test(h.texto)));
});

test('un encuadre perdido se corrige solo, y si no hay arreglo único vuelve a quien escribe', () => {
  const r = { beats: [{ n: 7, acciones: ['busca | aparecer | lupa | junto_a=hoja, camara=fija', 'gratis | tachar | app | fila=uno', 'tu | resaltar | tu', 'va | conectar | tu | a=app'] }] };
  const f = (en, hacer, quien, motivo = 'no está en cuadro (o está apagado) cuando se nombra') => `beat_07 «${en}» (42.4 s) ${hacer} ${quien}: ${motivo}`;
  const { datos, hechos } = arreglarCamara(r, [f('busca', 'aparecer', 'lupa'), f('gratis', 'tachar', 'app.uno'), f('tu', 'resaltar', 'tu'), 'storyboard beat_07 «x»: `lupa` no está en cuadro.']);
  const a = datos.beats[0].acciones.map(leerAccion);
  assert.deepEqual([a[0].camara, a[0].junto_a, a[1].hacer, a[1].fila, a[2].hacer, a[3].camara, hechos.length], [undefined, 'hoja', 'subrayar', 'uno', 'tachar', 'acercar', 3]);
  assert.equal(arreglarCamara(datos, [f('tu', 'resaltar', 'tu')]), null, 'lo ya probado no se repite');
  assert.equal(arreglarCamara(r, [f('va', 'conectar', 'app')]), null);
  assert.equal(arreglarCamara(r, [f('busca', 'aparecer', 'lupa'), 'beat_07 «quince» (19.7 s): se dice 15 y no aparece en pantalla en 2 s']), null, 'o todo o nada');
});

test('un tramo quieto se mueve solo, en su beat aunque el aviso cite el siguiente', () => {
  const palabras = (txt) => txt.split(' ').map((x, i) => ({ txt: x, t0: i * 0.5 }));
  const anclas = { beat_01: { duracion: 3, palabras: palabras('uno dos tres cuatro cinco seis') }, beat_02: { duracion: 3, palabras: palabras('siete ocho nueve diez once doce') } };
  const r = { actores: {}, beats: [{ n: 1, acciones: ['uno | aparecer | app', 'cinco | subrayar | app | fila=x'] }, { n: 2, acciones: ['ocho | resaltar | app'] }] };
  const fallo = ['beat_02: sin novedad desde 1.2 s (máximo 2 s)'];
  const res = arreglarRitmo(r, fallo, anclas);
  assert.deepEqual(leerAccion(res.datos.beats[0].acciones[2]), { en: 'cinco', hacer: 'crecer', actor: 'app', factor: 1.15, camara: 'fija' });
  assert.equal(res.datos.beats[1].acciones.length, 1);
  assert.equal(arreglarRitmo(res.datos, fallo, anclas), null, 'lo ya probado no se repite');
  assert.equal(arreglarRitmo(r, ['gancho: 1 cambio(s) en los primeros 3 s, se exigen 2'], anclas), null);
});

test('entiende las opciones pegadas al actor y otros nombres para una posición', () => {
  assert.deepEqual(leerAccion('mes | sacudir | tarjeta, camara=fija'), { en: 'mes', hacer: 'sacudir', actor: 'tarjeta', camara: 'fija' });
  const r = respuesta();
  r.beats[0].acciones[3] = 'vas | aparecer | tu | a_la_derecha_de=cajero';
  assert.equal(leerAccion(arreglar(r).datos.beats[0].acciones[3]).junto_a, 'cajero');
});

test('los fallos del juez llegan todos, sin repetir los de la tabla, y con la pista una sola vez', () => {
  const m = motivosDelJuez({ fallos: ['beat_03 «gratis» (12.3 s) tachar app: no está en cuadro', 'beat_04 «doce» (22.7 s) sumar cobros: no está en cuadro', 'beat_04 «quince» (19.7 s): se dice 15 y no aparece en pantalla en 2 s', 'storyboard beat_03 «El día»: `cobros` no está en cuadro.', 'storyboard beat_07 «Haz»: no pasa nada mientras se dice.', '1.0–2.0 s: cámara demasiado rápida'] });
  assert.deepEqual(m.map((x) => x.beat), ['beat_03', 'beat_04', 'beat_04', 'beat_07', null]);
  assert.deepEqual(m.map((x) => /Arreglo/.test(x.mensaje)), [true, false, true, false, false]);
});

test('un hueco se resalta y una cantidad dicha se muestra', () => {
  const quieto = (cuantas, arranque) => romper((d) => {
    d.beats[0].acciones = d.beats[0].acciones.slice(0, cuantas);
    d.beats[1].acciones.splice(0, 2, ...arranque, 'alguien | aparecer | ladron | junto_a=cajero');
    d.beats[2].acciones.splice(4, 0, 'vas | aparecer | tu | a_la_izquierda_de=cajero');
  });
  const vacio = arreglar(quieto(4, ['inicio | salir | tu']));
  assert.deepEqual(quedan(vacio.datos), []);
  assert.deepEqual(vacio.anadidas.map((a) => [a.beat, a.hacer]), [[1, 'resaltar']]);
  assert.notDeepEqual(quedan(arreglar(quieto(3, [])).datos), [], 'más de 6 s quietos no se tapan con un resaltado');
  const cifra = arreglar(romper((d) => { d.beats[2].texto = 'El cajero te descontó quinientos dólares pero nunca te dio los billetes. Si te vas en ese momento otro puede llevárselos.'; }));
  assert.deepEqual(quedan(cifra.datos), []);
  assert.deepEqual(cifra.datos.actores.cifra_500, { tipo: 'cifra', valor: 500, prefijo: '$', acento: 'ambar' });
});

test('no pasa de 3 acciones añadidas por video ni de 1 por beat, tampoco entre rondas', () => {
  const flojo = romper((d) => { for (const i of [2, 4, 8, 10]) d.beats[i].acciones = d.beats[i].acciones.filter((a) => !/^(vas|otro|llevárselos)/.test(a)); });
  const r = arreglar(flojo);
  assert.equal(r.anadidas.length, 3);
  assert.equal(new Set(r.anadidas.map((a) => a.beat)).size, 3);
  assert.notDeepEqual(quedan(r.datos), [], 'el resto lo corrige el chat');
  assert.deepEqual(arreglar(r.datos, { previas: r.anadidas }).anadidas, r.anadidas);
});

test('lo que cambia el sentido vuelve al chat sin tocar', () => {
  for (const cambiar of [
    (d) => { d.fuentes = []; },
    (d) => { d.prediccion.tipo = 'otro'; },
    (d) => { d.beats[0].texto = d.beats[0].texto.replace('dinero pero', 'dinero, pero'); },
    (d) => { d.actores.tapa = { tipo: 'etiqueta', texto: 'un rótulo larguísimo que no cabe en pantalla' }; },
  ]) {
    const mala = romper(cambiar);
    const { datos } = arreglar(mala);
    assert.notDeepEqual(quedan(datos), []);
    assert.deepEqual([datos.fuentes, datos.prediccion, datos.beats.map((b) => b.texto), datos.actores.tapa.texto], [mala.fuentes, mala.prediccion, mala.beats.map((b) => b.texto), mala.actores.tapa.texto]);
  }
});

test('con la voz ya aprobada solo cambia la imagen', () => {
  const d = romper((x) => { x.beats[1].texto = '¿Hola?'; x.beats[0].acciones[1] = 'descontaron | cambiar | cajero | fila=saldo, valor=380'; });
  const { datos } = arreglar(d, { soloImagen: true });
  assert.equal(datos.beats[1].texto, '¿Hola?');
  assert.equal(datos.beats[0].acciones[1].en, 'descontó');
});

test('los números de beat se leen, pero un salto no se renumera', () => {
  assert.deepEqual(ordenarNumeros({ beats: [{ n: 'beat_01' }, { n: '2' }] }, true).beats.map((b) => b.n), [1, 2]);
  assert.deepEqual(ordenarNumeros({ beats: [{}, {}] }, true).beats.map((b) => b.n), [1, 2]);
  assert.deepEqual(ordenarNumeros({ beats: [{}, {}] }, false).beats.map((b) => b.n), [undefined, undefined]);
  assert.deepEqual(ordenarNumeros({ beats: [{ n: 4 }, { n: 6 }] }, true).beats.map((b) => b.n), [4, 6]);
});

test('un fallo simple no gasta un segundo mensaje, y el dueño ve qué se arregló', async () => {
  const { raiz, enviar, leer } = taller();
  preparar({ id: 'video', tema: 'Un tema', raiz });
  const r = await enviar(romper((d) => { d.beats[0].acciones[1] = 'descontaron | cambiar | cajero | fila=saldo, valor=380'; }));
  assert.equal(r.ok, true);
  assert.match(fs.readFileSync(r.archivo, 'utf8'), /LO QUE ARREGLÓ EL PROGRAMA\n- Parte 1: .*descontó/);
  const e = leer('chat/estado.json');
  assert.deepEqual([e.respuestas, e.arreglosTotales, e.pendientes], [1, 1, undefined]);
});

/* ------------------------------------------------------------------ modo automático */

const escuchar = async (f) => { const d = console.log; const dicho = []; console.log = (...x) => dicho.push(x.join(' ')); try { return [await f(), dicho.join('\n')]; } finally { console.log = d; } };

test('automático: el agente escribe un archivo, corrige solo lo que falla y nadie tiene que aprobar', async () => {
  const { raiz, en, leer } = taller();
  const pruebas = { raiz, pedir: async () => ({ status: 200 }), qa: async () => [] };
  const { videos, texto } = await prepararAuto(['Qué hacer si el cajero no te da los billetes'], { raiz, proyecto: 'video' });
  assert.deepEqual(videos.map((v) => v.id), ['video']);
  assert.match(texto, /proyectos\/video\/chat\/respuesta\.json/);
  assert.match(texto, /npm run auto -- --proyecto=video$/);
  assert.ok(esAuto('video', raiz) && esChat('video', raiz) && esRapido('video', raiz));
  assert.equal(['guion', 'imagenes', 'voz', 'publicacion'].some((p) => faltaPreguntar('video', p, raiz)), false, 'no pregunta quién hace cada paso');
  assert.match(decidir({ trabajo: [{ id: 'video', archivo: 'escenas.json', estaciones: ['escenas'] }], agente: null, raiz }), /respuesta\.json/);
  await assert.rejects(recibirAuto('video', pruebas), /Falta proyectos\/video\/chat\/respuesta\.json/);

  fs.writeFileSync(en('chat/respuesta.json'), '{"a": [1');
  await assert.rejects(recibirAuto('video', pruebas), /cortada|No encuentro/);
  assert.ok(fs.existsSync(en('chat/respuesta.json')), 'mal escrito, se queda para arreglarlo');
  const mala = { ...respuesta(), plan: planDePrueba(respuesta().beats.map((b) => b.texto)) };
  mala.beats[1].acciones[3] = 'metal | resaltar | nave';
  fs.writeFileSync(en('chat/respuesta.json'), JSON.stringify(mala));
  const [ok, dicho] = await escuchar(() => recibirAuto('video', pruebas));
  assert.equal(ok, false);
  assert.match(dicho, /beat 2: /);
  await assert.rejects(recibirAuto('video', pruebas), /Falta la corrección/);
  fs.writeFileSync(en('chat/respuesta.json'), JSON.stringify({ beats: [respuesta().beats[1]] }));
  assert.equal(await recibirAuto('video', pruebas), true);
  assert.match(fs.readFileSync(en('direccion_flash.md'), 'utf8'), /← elegido/, 'la planeación queda escrita');
  assert.equal(await recibirAuto('video', pruebas), true, 'si se interrumpe, se repite la orden y sigue');
  assert.deepEqual([motivosEstilo('video', raiz), motivosReparto('video', raiz), motivosModo('video', raiz)], [[], [], []]);
  anotarAprobacion('video', respuesta(), raiz, { delegado: true });
  const { revisor, metodo } = leer('proyecto.json').lecturaEnFrioRevision;
  assert.deepEqual([revisor, metodo], ['modo automático', 'delegado'], 'no se hace pasar por el dueño');
  assert.deepEqual([agotado({ respuestas: 7 }), agotado({ respuestas: 8 }), agotado({ respuestas: 9, respuestasAlTerminar: 8 })], [false, true, false], 'un cambio al video terminado no cuenta como fallo');
});

test('automático: varios temas a la vez, sin pasar de los que se pueden medir', async () => {
  const { raiz } = taller();
  const { videos, texto } = await prepararAuto(['Herencia de la casa', 'Herencia de la casa', 'Cuenta en dólares'], { raiz });
  assert.deepEqual(videos.map((v) => v.id), ['herencia_casa', 'herencia_casa_2', 'cuenta_dolares']);
  assert.equal(texto.match(/# 1\. El guion/g).length, 1, 'las reglas se pagan una sola vez');
  await assert.rejects(prepararAuto(['un tema', 'otro tema'], { raiz, proyecto: 'x' }), /quita --proyecto/);

  // La cuenta del cupo tiene que coincidir con lo que predecir() deja pasar de verdad.
  // El cupo se sigue respetando si el dueño vuelve a poner un número (hoy es null: sin límite).
  const rutaLazo = path.join(raiz, 'reglas/lazo.json');
  const config = { ...JSON.parse(fs.readFileSync(rutaLazo, 'utf8')), lotesEnMedicion: 0 };
  fs.writeFileSync(rutaLazo, JSON.stringify(config));
  const { tamanoLote, lotesEnMedicion } = config;
  const tipos = ['formula', 'formula', 'formula', 'cambio', 'exploratorio'];
  let hechos = 0;
  for (let entro = true; entro && hechos < 40;) {
    const { libres } = cupoLazo(raiz);
    fs.mkdirSync(path.join(raiz, 'proyectos', `v${hechos}`), { recursive: true });
    try { predecir({ id: `v${hechos}`, tipo: tipos[hechos % 5], retencionPct: 25, causa: 'gancho', cambio: 'x' }, raiz); } catch { entro = false; }
    assert.equal(entro, libres > 0, `con ${hechos} hechos, el cupo dice ${libres}`);
    if (entro) hechos += 1;
  }
  assert.equal(hechos, tamanoLote * (lotesEnMedicion + 1));
  await assert.rejects(prepararAuto(['Otro tema nuevo'], { raiz }), /Caben 0 video.*v0/);
});
