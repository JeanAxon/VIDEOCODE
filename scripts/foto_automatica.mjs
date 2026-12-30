// Elige sola la fotografía de un video nuevo en Pesado y 2D (motor/fotografias.js), con lo que dicen su título y su guion. 0 tokens.
// La escribe una vez en proyecto.json: `foto` para el video, `foto: "revelacion"` en el beat donde se resuelve y `fotoAutomatica: true`.
// La llaman compilar_guion, hacer_manual, muestras_estilo, preparar_laboratorio y modo_chat. Flash 3D ya la elige por lugar.
// No toca un video con escenas hechas ni una `foto` puesta a mano (sin `fotoAutomatica`); `"foto": null` la quita.
import fs from 'node:fs';
import path from 'node:path';

const limpio = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Palabras de cada tema y cuánto pesan. Van por raíz: «estafa» vale para «estafador». */
const TEMAS = {
  intriga: [3, 'estafa|trampa|fraude|extorsion|clona|estafador|reclamo doble|robar|robaron|roban|robo\\b|ladron|vacian|vaciar|falso|falsa|enganan|engano|sospech|desconocido|secuestr|hacke|suplant|codigo que te llego|se hace pasar'],
  clinica: [2, 'medic|doctor|hospital|salud|enferm|dolor|sangre|cerebro|estomago|intestin|corazon|rinon|vejiga|diente|muela|oreja|ojos?\\b|pupila|hueso|sutura|infec|bacteria|digest|acidez|dormir|sueno|insomnio|panza|musculo|rodilla|dieta|colesterol|embaraz|saciedad'],
  dinero: [2, 'banco|dinero|cuenta|tarjeta|credito|debito|deuda|dolar|pesos|cajero|transferencia|ahorr|invers|herencia|beneficiario|testamento|seguro de vida|hipoteca|prestamo|aval\\b|interes|cobra|notari|factura|sueldo'],
  epoca: [3, 'siglo|antigu|imperio|roman[oa]s|egipt|babiloni|medieval|cavernicola|anos atras|hace miles|antes de cristo|(?:en|de|ano) 1[0-8]\\d\\d\\b|guerra mundial'],
  taller: [3, 'motor|carro|coche\\b|llanta|freno|aceite de motor|mecanic|radiador|tornillo|tren\\b|rueda|cinturon de seguridad|refrigerador|boiler|calefon|valvula|engranaje'],
  campo: [3, 'cultiv|sembr|siembra|cosecha|maiz|frijol|tomate|semilla|granja|vaca|gallina|bosque|parcela|huerto'],
  hogar: [2, 'cocina|olla|sarten|receta|familia|mama|papa\\b|abuel|hijo|hija|esposa|esposo|pareja|casa\\b|hogar|pollo|ensalada|limpi|lavar'],
};
const ORDEN = Object.keys(TEMAS); // a igual puntuación gana la de antes
/** Dónde empieza la salida: lo que hay que hacer o lo que de verdad funciona. */
const SALIDA = /\b(cuelgale|cuelga y|haz esto|hazlo|asi que (haz|pide|revisa|escribe|pregunta|llama)|lo correcto|lo que si|la solucion|se salva|se soluciona|se arregla|la salida|revisa|pide|pregunta(le)?|escribe|anota|guarda|tapa(lo|la)|marca tu|llama (tu|al)|ve al|acude|hoy mismo|basta con|solo tienes que|solo necesitas)\b/;

/** { foto, giro } de un guion. giro: id del beat donde pasa a `revelacion`, o null si no se ve claro. */
export function elegirFoto({ titulo = '', idea = '', arquetipo = '', beats = [] } = {}) {
  const partes = [[titulo, 3], [idea, 2], ...beats.map((b, i) => [b.texto, i < 3 ? 1.5 : 1])].map(([t, k]) => [limpio(t), k]);
  const puntos = Object.fromEntries(ORDEN.map((n) => { const re = new RegExp(`\\b(${TEMAS[n][1]})`, 'g'); return [n, partes.reduce((s, [t, k]) => s + Math.min(3, new Set(t.match(re) || []).size) * k * TEMAS[n][0], 0)]; }));
  const pistas = new Set(partes.map(([t]) => t).join(' ').match(new RegExp(`\\b(${TEMAS.intriga[1]})`, 'g')) || []).size, avisa = new RegExp(`\\b(${TEMAS.intriga[1]})`).test(partes.slice(0, 5).map(([t]) => t).join(' '));
  if (pistas < 2 || !avisa) puntos.intriga = 0; else if (pistas >= 3) puntos.intriga *= 1.7; // una palabra suelta no es un engaño; tres mandan sobre el dinero
  if (arquetipo === 'emergencia_familiar') puntos.intriga += 60;
  const foto = ORDEN.reduce((a, b) => (puntos[b] > puntos[a] ? b : a)), total = beats.length;
  const desde = Math.ceil(total * .6), i = total >= 5 ? beats.findIndex((b, j) => j >= desde && SALIDA.test(limpio(b.texto))) : -1;
  return { foto: puntos[foto] > 4 ? foto : 'hogar', giro: i < 0 ? null : beats[i].id, puntos };
}

const leer = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const conEscenas = (dir) => fs.existsSync(path.join(dir, 'proyecto.js')) || (fs.existsSync(path.join(dir, 'beats')) && fs.readdirSync(path.join(dir, 'beats')).some((f) => f.endsWith('.js')));

/** Añade la fotografía a un manifiesto. previo: el proyecto.json que se reemplaza, si lo había. */
export function conFotografia(manifiesto, guion, { previo = null, empezado = false } = {}) {
  const base = previo || manifiesto, tenia = base.foto !== undefined || (base.beats || []).some((b) => b?.foto !== undefined);
  if (empezado || (tenia && !base.fotoAutomatica)) { // se queda como estaba
    if (!previo || !tenia) return manifiesto;
    const antes = new Map((previo.beats || []).map((b) => [b.id, b.foto]));
    return { ...manifiesto, ...(previo.foto !== undefined && { foto: previo.foto }), ...(previo.fotoAutomatica && { fotoAutomatica: true }), beats: (manifiesto.beats || []).map((b) => (antes.get(b.id) === undefined ? b : { ...b, foto: antes.get(b.id) })) };
  }
  if (!guion?.beats?.length) return manifiesto;
  const { foto, giro } = elegirFoto({ titulo: manifiesto.titulo, idea: manifiesto.ideaCentral, arquetipo: manifiesto.arquetipo, beats: guion.beats });
  const lista = (manifiesto.beats || []).map(({ foto: _, ...b }) => (b.id === giro ? { ...b, foto: 'revelacion' } : b));
  if (giro && !lista.some((b) => b.id === giro)) lista.push({ id: giro, foto: 'revelacion' });
  return { ...manifiesto, foto, fotoAutomatica: true, ...((manifiesto.beats || giro) && { beats: lista }) };
}

/** Igual, sobre los archivos de un proyecto. Devuelve una frase para el registro, o '' si no cambió nada. */
export function ponerFotografia(dir) {
  const f = path.join(dir, 'proyecto.json'), m = leer(f); if (!m) return '';
  const nuevo = conFotografia(m, leer(path.join(dir, 'guion.json')), { empezado: conEscenas(dir) }), texto = `${JSON.stringify(nuevo, null, 2)}\n`;
  if (JSON.stringify(nuevo) === JSON.stringify(m)) return '';
  fs.writeFileSync(f, texto); const giro = nuevo.beats?.find((b) => b.foto)?.id;
  return `[foto] «${nuevo.foto}»${giro ? ` y «revelacion» desde ${giro}` : ''}, elegida por el tema. Para otra: "foto" en proyecto.json, sin "fotoAutomatica".`;
}
export { conEscenas };
