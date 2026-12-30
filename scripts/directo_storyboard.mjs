// Storyboard de Flash 3D (0 tokens): proyectos/<id>/storyboard.json dice, plano por plano, qué pasa, con qué intención se filma y por qué
// viene del anterior. Aquí se revisa antes de dibujar, se convierte cada intención en técnica de cámara y se comprueba que las órdenes
// de planos.json cumplen lo prometido. Sin storyboard.json (videos anteriores y pruebas) todo sigue como estaba.
import fs from 'node:fs';
import path from 'node:path';
import { filas, limpia, lista } from '../.agents/skills/vc-directo/base/web/historia.js';

export const ARCHIVO = 'storyboard.json', REVISION = 'storyboard_revision.json';
export const QUIETO_MAX = 3, SEGUIDO_MAX = 5; // segundos sin nada nuevo · lo que puede durar una misma acción que avanza
const FRACCION_MAX = 0.4, SEGUIDAS_MAX = 2;

/** Para qué es el plano → cómo se filma. `dos`: necesita quien y a. `camara`: la cámara misma enseña algo nuevo ("revela"). */
export const INTENCIONES = {
  actuar: { dice: 'alguien hace algo con un objeto', camara: 'medio' },
  explicar: { dice: 'se ve cómo funciona algo', camara: 'medio orbitar' },
  detallar: { dice: 'el gesto o la pieza que importa, de cerca', camara: 'primer acercar' },
  sentir: { dice: 'la emoción en la cara', camara: 'primer acercar' },
  asustar: { dice: 'golpe o sorpresa', camara: 'primer golpe', temblor: true },
  amenazar: { dice: 'algo se impone, desde abajo', camara: 'medio abajo acercar' },
  tensar: { dice: 'prisa o nervios, cámara al hombro', camara: 'medio pulso acercar' },
  perseguir: { dice: 'se va con quien se mueve', camara: 'amplio seguir' },
  comparar: { dice: 'dos lados a la vez, pantalla partida', camara: 'medio', partida: true },
  revelar: { dice: 'se abre el cuadro y aparece lo que no se veía', camara: 'amplio alejar', revela: true },
  situar: { dice: 'dónde estamos, con la cámara que sube', camara: 'amplio grua', revela: true },
  llegar: { dice: 'cambio brusco de lugar o de bando', camara: 'amplio barrido', revela: true },
  descubrir: { dice: 'se ve lo que él o ella ve', camara: 'medio ojos', dos: true, revela: true },
  pasar: { dice: 'lo nítido pasa de uno a otro', camara: 'medio', dos: true, enfoque: true, revela: true },
  responder: { dice: 'uno frente al otro, por encima del hombro', camara: 'medio hombro', dos: true },
};
const CLAVES = ['en', 'cuenta', 'intencion', 'pasa', 'revela', 'causa', 'une', 'cuarto', 'lugar', 'hora', 'titulo', 'lenta'];
const DE_ACCION = ['quien', 'hace', 'a', 't', 'hasta'];
// Estar no es hacer: con esto un plano se queda parado aunque el personaje respire.
const ESTAR = /^(?:est(?:a|an)|espera\w*|mira\w*|observa\w*|sonrie\w*|posa\w*|habla\w*|dice\w*|cuenta\w*|explica\w*|piensa\w*|respira\w*|sigue\w*|aparece\w*|sale en|se ven?|se quedan?|hay|muestra\w*|descansa\w*|parad[oa]s?|quiet[oa]s?|de pie|junto|con)\b/;
const ORDEN = /^(?:y |luego|despues|ahora|sigue|siguiente|continua|pasamos|ultim[oa]|otra cosa|viene|toca hablar|porque si)\b/; // «después» no es una causa
const VACIAS = new Set('para como esta este esto esos esas unos unas sobre entre desde hasta donde cuando mientras tiene hace dentro fuera con por que los las del una sus'.split(' '));

const lisa = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim();
const raices = (s) => new Set((lisa(s).match(/[a-z0-9]+/g) || []).filter((w) => w.length > 3 && !VACIAS.has(w)).map((w) => w.slice(0, 5)));
const vacio = (s) => typeof s !== 'string' || !s.trim();
const hace = (a) => !vacio(a?.hace) && !ESTAR.test(lisa(a.hace));

/** Segundo en que ocurre cada acción de un plano. Sin `t`, se reparten a lo largo de él. */
function tiempos(p, f, voz, mal) {
  const parte = lista(p.en)[0], palabra = (v) => { if (typeof v === 'number') return f.ini + v; const [q, w, vez = 1] = Array.isArray(v) ? v : [parte, v], x = voz.lines[q - 1]?.words.filter((y) => limpia(y[0]) === limpia(w))[vez - 1]; if (!x) { mal(`la voz no dice «${w}» en la parte ${q}`); return null; } return x[1]; };
  const l = lista(p.pasa), dur = f.fin - f.ini;
  return l.map((a, i) => { const t = a.t === undefined ? f.ini + (i * dur) / l.length : palabra(a.t), fin = a.hasta === undefined ? null : palabra(a.hasta); if (t !== null && (t < f.ini - .1 || t > f.fin)) mal(`«${a.hace}» ocurre fuera de su plano (${f.ini.toFixed(1)}–${f.fin.toFixed(1)} s)`); return { t: t ?? f.ini, fin }; });
}

/** Todo lo que impide dibujarlo, dicho de una vez. `voz`: la grabada o la estimada. `plan`: plan.json, para que las ideas elegidas no se pierdan. */
export function revisarStoryboard(sb, { voz = null, plan = null } = {}) {
  const errores = [], P = Array.isArray(sb?.planos) ? sb.planos : []; if (!P.length) return ['storyboard.json necesita "planos": [...]'];
  if (vacio(sb.historia) || sb.historia.trim().split(/\s+/).length < 8) errores.push('falta "historia": quién quiere qué, qué se lo impide y cómo acaba, en una frase');
  let F = null; try { F = filas({ planos: P }, voz); } catch (e) { errores.push(e.message.replace('historia.json', 'storyboard.json')); }
  P.forEach((p, i) => {
    const mal = (q) => errores.push(`plano ${i + 1}: ${q}`), I = INTENCIONES[p.intencion], l = lista(p.pasa);
    for (const k of Object.keys(p)) if (!CLAVES.includes(k)) mal(`no entiendo "${k}". Lleva: ${CLAVES.join(' ')}`);
    if (vacio(p.cuenta) || p.cuenta.trim().split(/\s+/).length < 4) mal('falta "cuenta": qué entiende aquí quien mira sin sonido');
    if (!I) mal(`"intencion" «${p.intencion ?? ''}» no existe. Hay: ${Object.entries(INTENCIONES).map(([n, x]) => `${n} (${x.dice})`).join(' · ')}`);
    for (const a of l) { for (const k of Object.keys(a || {})) if (!DE_ACCION.includes(k)) mal(`una acción no lleva "${k}": ${DE_ACCION.join(' ')}`); if (vacio(a?.quien) || vacio(a?.hace)) mal('cada acción lleva "quien" (una persona o cosa) y "hace" (un verbo que se ve)'); }
    const activas = l.filter(hace), revela = !vacio(p.revela);
    if (revela && I && !I.revela) mal(`"revela" pide una intención que descubra algo: ${Object.keys(INTENCIONES).filter((k) => INTENCIONES[k].revela).join(', ')}`);
    if (!activas.length && !revela) mal(l.length ? `no pasa nada: «${l.map((a) => a?.hace).join('», «')}» es estar, no hacer. Pon un verbo que mueva algo (empuja, abre, se sube, tira, huye)` : 'no pasa nada: falta "pasa", o "revela" si es la cámara la que descubre algo');
    if (!activas.length && revela && i && !lista(P[i - 1].pasa).some(hace)) mal('dos planos seguidos en los que solo se mueve la cámara: que alguien haga algo');
    if (I?.dos && !l.some((a) => a?.quien && a?.a)) mal(`«${p.intencion}» es entre dos: una acción con "quien" y "a"`);
    if (I?.partida && new Set(l.map((a) => a?.quien)).size < 2) mal('«comparar» enseña dos lados: una acción de cada uno');
    if (i && (vacio(p.causa) || p.causa.trim().split(/\s+/).length < 3)) mal('falta "causa": qué del plano anterior provoca este');
    else if (i && ORDEN.test(lisa(p.causa))) mal(`"causa" «${p.causa}» es un orden, no un motivo: tiene que poder decirse «por eso…» o «pero…»`);
    const antes = P[i - 1]; if (antes && activas.length && activas.every((a) => lista(antes.pasa).some((b) => b?.quien === a.quien && lisa(b.hace) === lisa(a.hace)))) mal('repite la acción del plano anterior: que avance');
    if (voz && F) { // ni un hueco sin nada nuevo
      const f = F[i], T = tiempos(p, f, voz, mal), hechos = [...(revela ? [{ t: f.ini, fin: null }] : []), ...T.filter((_, k) => hace(l[k]))].sort((a, b) => a.t - b.t); let desde = f.ini, dice = 'el corte';
      const mira = (hasta) => { if (hasta - desde > QUIETO_MAX + .05) mal(`${(hasta - desde).toFixed(1)} s sin nada nuevo desde ${dice} (${desde.toFixed(1)} s): otra acción, un corte, o "hasta" si esa acción sigue avanzando`); };
      for (const h of hechos) { mira(h.t); desde = Math.max(desde, h.t); dice = 'la última acción'; if (h.fin !== null) { if (h.fin - h.t > SEGUIDO_MAX) mal(`una sola acción dura ${(h.fin - h.t).toFixed(1)} s: como mucho ${SEGUIDO_MAX}`); desde = Math.max(desde, h.fin); } }
      mira(f.fin);
    }
  });
  const usa = P.map((p) => p.intencion).filter((x) => INTENCIONES[x]), cuenta = {}; usa.forEach((x) => { cuenta[x] = (cuenta[x] || 0) + 1; });
  usa.forEach((x, i) => { if (i >= SEGUIDAS_MAX && usa.slice(i - SEGUIDAS_MAX, i).every((y) => y === x)) errores.push(`planos ${i - SEGUIDAS_MAX + 1} a ${i + 1}: tres «${x}» seguidos se filman igual`); });
  if (P.length >= 8) {
    for (const [x, n] of Object.entries(cuenta)) if (n > P.length * FRACCION_MAX) errores.push(`«${x}» en ${n} de ${P.length} planos: como mucho ${Math.floor(P.length * FRACCION_MAX)}. Piensa qué busca cada uno`);
    const min = Math.min(6, Math.ceil(P.length / 3)); if (Object.keys(cuenta).length < min) errores.push(`solo ${Object.keys(cuenta).length} formas de filmar en ${P.length} planos; al menos ${min}`);
  }
  if (plan && voz && F) for (const a of lista(plan.direccion?.alternativas)) { // la idea elegida para una frase clave tiene que verse ahí
    const idea = a?.ideas?.[a.elegida - 1], t = idea && cuandoSeDice(voz, a.frase); if (!t) continue;
    const R = raices(idea), cerca = P.filter((_, i) => F[i].ini < t[1] + 1 && F[i].fin > t[0] - 1), S = raices(cerca.map((p) => [p.cuenta, p.revela, ...lista(p.pasa).map((x) => `${x?.quien} ${x?.hace} ${x?.a || ''}`)].join(' ')).join(' ')), hay = [...R].filter((x) => S.has(x)).length;
    if (R.size && hay < Math.min(2, R.size)) errores.push(`al decir «${a.frase}» elegiste «${idea}» y no está en el storyboard: dibújala o cambia la elección en plan.json`);
  }
  return errores;
}

/** [inicio, fin] de una frase del guion en la voz. */
function cuandoSeDice(voz, frase) {
  const W = voz.lines.flatMap((l) => l.words), q = String(frase).split(/\s+/).map(limpia).filter(Boolean); if (!q.length) return null;
  for (let i = 0; i + q.length <= W.length; i += 1) if (q.every((x, k) => limpia(W[i + k][0]) === x)) return [W[i][1], W[i + q.length - 1][2]]; return null;
}

/** Une storyboard y órdenes: lo ya decidido no se escribe dos veces. Devuelve { ordenes, errores }. */
export function fusionar(ordenes, sb) {
  const errores = [], o = structuredClone(ordenes), S = lista(sb.planos), Q = lista(o.planos), conocidos = new Set([...Object.keys(o.reparto || {}), ...Object.keys(o.cosas || {})]);
  if (Q.length !== S.length) return { ordenes: o, errores: [`planos.json tiene ${Q.length} planos y storyboard.json ${S.length}: van uno a uno, en el mismo orden`] };
  o.planos = Q.map((q, i) => {
    const s = S[i], mal = (x) => errores.push(`plano ${i + 1}: ${x}`), r = { ...q }, I = INTENCIONES[s.intencion] || {};
    for (const k of ['en', 'cuenta', 'causa']) if (q[k] !== undefined && JSON.stringify(q[k]) !== JSON.stringify(s[k])) mal(`"${k}" ya lo decide storyboard.json: quítalo de planos.json`);
    for (const k of ['en', 'cuenta', 'causa', 'une', 'cuarto', 'lugar', 'hora', 'titulo', 'lenta']) if (s[k] !== undefined && r[k] === undefined && !(['cuarto', 'lugar'].includes(k) && (q.cuarto || q.lugar))) r[k] = s[k];
    const nombra = [...new Set(lista(s.pasa).flatMap((a) => [a.quien, a.a]).filter((x) => conocidos.has(x)))]; for (const x of lista(s.pasa).flatMap((a) => [a.quien, a.a]).filter(Boolean)) if (!conocidos.has(x) && !/^casa\./.test(x)) mal(`el storyboard nombra «${x}» y no está en "reparto" ni "cosas"`);
    r.con ??= nombra; tecnica(r, s, I, o); for (const e of incumplido(r, s, o)) mal(e); return r;
  });
  return { ordenes: o, errores };
}

/** La intención se vuelve cámara. Lo que el agente escriba en "camara" o "a" manda. */
function tecnica(r, s, I, o) {
  const dos = lista(s.pasa).find((a) => a.a && !/^casa\./.test(a.a)), uno = lista(s.pasa).find((a) => hace(a)) || lista(s.pasa)[0], pone = !r.camara, gente = o.reparto || {};
  if (r.partida) { if (pone && !/partida/.test(String(r.camara))) r.camara = 'medio'; return; }
  if (I.partida) return; // sin su otra mitad, lo dice incumplido()
  let camara = I.camara || 'medio', a = r.a;
  if (I.dos && dos) a ??= [dos.quien, dos.a];
  if (/hombro/.test(camara) && !(dos && gente[dos.quien] && gente[dos.a])) camara = 'medio acercar';
  if (/ojos/.test(camara) && !(dos && gente[dos.quien] && !gente[dos.quien].animal)) camara = 'medio acercar';
  if (/seguir/.test(camara)) { const q = Object.entries(r.gente || {}).find(([, x]) => x?.camina)?.[0]; if (q && !gente[q]?.animal) a ??= q; else camara = 'amplio quieta'; } // a un carro o un animal la cámara ya lo acompaña
  if (!a && uno && !/^casa\./.test(uno.quien) && !(I.revela && r.a)) a = uno.quien;
  if (a) r.a = a; if (!pone) return;
  r.camara = camara; if (I.enfoque && dos && r.enfoque === undefined) r.enfoque = typeof dos.t === 'string' ? dos.t : true;
  if (I.temblor && uno?.t !== undefined && r.temblor === undefined) r.temblor = uno.t;
}

const FISICO = ['camina', 'lanza', 'patea', 'batea', 'cae', 'ejercicio', 'maneja', 'mano', 'bebe'], PEQUENO = ['gesto', 'luego', 'tiene'];
/** Lo que el storyboard promete y las órdenes no mueven: así una acción no se pierde entre el papel y la escena. */
function incumplido(r, s, o) {
  const G = { ...(r.gente || {}), ...(r.partida?.gente || {}) }, C = { ...(r.cosas || {}), ...(r.partida?.cosas || {}) }, casa = { ...(r.casa || {}), ...(r.partida?.casa || {}) }, codigo = [...lista(r.js), ...lista(r.partida?.js)], faltan = [];
  if (INTENCIONES[s.intencion]?.partida && !r.partida) faltan.push('«comparar» necesita "partida": la otra mitad, con su gente y sus cosas');
  const porJs = (n) => codigo.some((x) => new RegExp(`(?<![\\w$])${n}(?![\\w$])`).test(x) && /\b[tu]\b/.test(x)), viaja = (n) => Object.entries(C).some(([c, x]) => x?.viaja && (c === n || lista(x.viaja).includes(n)));
  for (const a of lista(s.pasa).filter(hace)) {
    const n = a.quien, q = G[n] || {}, cual = `«${n} ${a.hace}»`; if (porJs(n) || viaja(n)) continue;
    if (/^casa\./.test(n)) { if (!Object.keys(casa).length) faltan.push(`promete ${cual} y "casa" no mueve nada`); continue; }
    if (o.reparto?.[n]?.animal) { if (!q.camina && !q.hace) faltan.push(`promete ${cual} y ese animal no lleva "camina" ni "hace"`); continue; }
    if (o.reparto?.[n]) {
      const cuerpo = FISICO.some((k) => q[k]), conCasa = Object.keys(casa).length && (q.en || q.usa), toma = String(q.tiene || '').split(' ')[0];
      if (a.a && o.reparto?.[a.a] === undefined) { const toca = q.maneja === a.a || q.mano?.a === a.a || lista(q.mano).some((m) => m?.a === a.a) || toma === a.a || q.camina || conCasa || (q.lanza || q.patea)?.que === a.a || q.batea || (q.bebe && (q.bebe === a.a || toma === a.a)); if (!toca) faltan.push(`promete ${cual} con «${a.a}» y no lo toca: "mano", "maneja", "tiene", "bebe", "camina" hacia allí, o "js" que nombre a ${n}`); }
      else if (!cuerpo && !conCasa && !PEQUENO.some((k) => q[k])) faltan.push(`promete ${cual} y ${n} se queda parado: dale "camina", "mano", "maneja", "gesto"…, o "js" que lo nombre`);
      continue;
    }
    const c = C[n], mueve = c && (c.rueda || c.viaja || (c.poner && Object.values(c.poner).some((v) => Array.isArray(v) || typeof v === 'object'))), llevada = Object.values(G).some((x) => String(x?.tiene || '').split(' ')[0] === n || x?.maneja === n || lista(x?.mano).some((m) => m?.a === n));
    if (!mueve && !llevada) faltan.push(`promete ${cual} y nada lo mueve: "rueda", "viaja", "poner" con [desde, hasta], alguien que lo use, o "js" que lo nombre`);
  }
  return faltan;
}

/** El storyboard en una tabla, para el dueño y para el revisor. */
export function tablaStoryboard(sb, voz, { titulo = '', estimada = false } = {}) {
  const F = filas({ planos: sb.planos }, voz), W = voz ? voz.lines.flatMap((l) => l.words) : [], celda = (x) => String(x ?? '').replace(/\s+/g, ' ').replace(/\|/g, '/').trim();
  const fila = (p, i) => { const f = F[i], I = INTENCIONES[p.intencion] || {}, dicho = voz ? W.filter((w) => w[1] >= f.ini - .001 && w[1] < f.fin - .051).map((w) => w[0]).join(' ') : ''; return `| ${i + 1} | ${voz ? `${f.ini.toFixed(1)}–${f.fin.toFixed(1)}` : ''} | ${celda(dicho)} | ${celda([...lista(p.pasa).map((a) => `**${a.quien}** ${a.hace}`), ...(p.revela ? [`la cámara descubre ${p.revela}`] : [])].join('; '))} | ${p.intencion}: ${celda(I.dice)} | ${celda([p.causa, p.une].filter(Boolean).join(' · ')) || 'arranque'} |`; };
  return `# Storyboard${titulo ? `: ${celda(titulo)}` : ''}

> La escribe el programa desde ${ARCHIVO}. No se edita a mano.${estimada ? ' Los segundos son estimados: aún no hay voz.' : ''}

**Historia:** ${celda(sb.historia)}

| # | Segundos | Se oye | Qué pasa | Cómo se filma | Por qué viene del anterior |
|---|---|---|---|---|---|
${sb.planos.map(fila).join('\n')}

## Sin sonido

${sb.planos.map((p, i) => `${i + 1}. ${celda(p.cuenta)}`).join('\n')}
`;
}

/** Lo que se deja escrito al empezar un video: la forma, con dos planos de muestra. */
export const EJEMPLO = { historia: 'Quién quiere algo, qué se lo impide, qué descubre y cómo acaba distinto', planos: [
  { en: [1], cuenta: 'Cree que está cuidando su carro', intencion: 'actuar', lugar: 'calle', pasa: [{ quien: 'beto', hace: 'acaricia el cofre temblando de frío', a: 'auto' }, { quien: 'auto', hace: 'le echa humo a la cara', t: 'motor' }] },
  { en: [1, 'Solo'], cuenta: 'Su costumbre no sirve', intencion: 'asustar', causa: 'el humo le da en la cara', pasa: [{ quien: 'beto', hace: 'salta hacia atrás tosiendo' }] } ] };
export const reglasStoryboard = () => `Se escribe después del guion y antes de la voz y las escenas. Decide TODO lo que pasa: planos.json solo pone sitios, caras y objetos.
- "historia": una frase con alguien que quiere algo, un obstáculo y un final distinto del principio. Cada plano la hace avanzar.
- "pasa": verbos que mueven algo («se sube al carro», «empuja la puerta»), con "quien", "a" (lo que toca), "t" (palabra en que ocurre) y "hasta" si la acción sigue. Estar, mirar, hablar o esperar no cuentan.
- Nunca más de ${QUIETO_MAX} s sin algo nuevo. La cámara cuenta solo si descubre algo: escríbelo en "revela".
- "intencion": ${Object.entries(INTENCIONES).map(([n, x]) => `${n} (${x.dice})`).join(' · ')}. El programa pone la técnica.
- "causa": lo que del plano anterior provoca este. Tiene que poder decirse «por eso…» o «pero…», nunca «después…».
- Lee seguidos solo los "cuenta": si no se entiende ni da curiosidad sin voz, reescribe la historia, no los adornos.`;

export const leerStoryboard = (carpeta) => { const f = path.join(carpeta, ARCHIVO); if (!fs.existsSync(f)) return null; try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { throw new Error(`${ARCHIVO} no es JSON válido: ${e.message}`); } };
