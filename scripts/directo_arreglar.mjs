// Lo que en planos.json solo puede querer decir una cosa se corrige aquí, sin otra vuelta del agente (Flash 3D, 0 tokens).
// Sale de los intentos fallidos de cinco videos reales: «orgullo» por «orgulloso», «abuela», un nombre con una letra de más…
// Nada se escribe en planos.json: se corrige al montar y se dice en una línea. Si hay duda, no se toca y montar da el error de siempre.
import { CUARTOS, USOS } from '../libreria/casa3d/planta.js';
import { EMOCIONES } from '../libreria/personajes3d/emociones.js';
import { FICHAS } from '../libreria/personajes3d/fichas.js';

const lisa = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[_-]+/g, ' ').trim();
const lista = (x) => (Array.isArray(x) ? x : x ? [x] : []);
/** { palabra que existe: "otras formas de decirla" } → Map(otra → la que existe) */
const tabla = (o) => new Map(Object.entries(o).flatMap(([k, v]) => v.split(',').map((x) => [lisa(x), k])));
const CARA = tabla({ orgulloso: 'orgullo,altivo,altiva,presumido,soberbio,satisfecho', determinado: 'serio,seria,decidido,determinacion,firme,concentrado,atento', tierno: 'enamorado,enamorada,ternura,amoroso,carinoso', feliz: 'contento,contenta,alegre,alegria,sonrisa,sonriente,emocionado,entusiasmado', enojo: 'furia,furioso,rabia,enojado,enojada,molesto,molesta,ira,indignado', susto: 'miedo,terror,asustado,asustada,panico,aterrado', sorpresa: 'sorprendido,sorprendida,asombro,asombrado,impactado', triste: 'tristeza,melancolia,dolor,pena', preocupado: 'preocupada,preocupacion,nervioso,nerviosa,ansioso,angustia,angustiado,inquieto', duda: 'confundido,confundida,confuso,confusion,pensativo,pensativa,curioso,curiosidad,sospecha,desconfiado,intriga', alivio: 'aliviado,aliviada', verguenza: 'avergonzado,avergonzada,apenado,culpa,culpable', picaro: 'burlon,travieso,malicioso,complice,ironico', esperanza: 'esperanzado,ilusionado,ilusion', decepcion: 'decepcionado,decepcionada,desilusion', llanto: 'llorando,llora,lloroso', risa: 'riendo,carcajada,divertido', calma: 'neutro,neutra,neutral,normal,tranquilo,tranquila,sereno', cansado: 'cansada,agotado,cansancio,sueno', dormido: 'dormida', malvado: 'malo,mala,villano,cruel', asco: 'asqueado,repugnancia', esfuerzo: 'esforzado' });
const ANIMAL = tabla({ alegre: 'feliz,contento,risa', enojado: 'enojo,furioso,bravo,malvado', triste: 'tristeza,preocupado,llanto', sorpresa: 'susto,miedo,sorprendido,asustado', sueno: 'dormido,cansado', tierno: 'ternura', neutro: 'calma,normal,tranquilo' });
const QUIEN = tabla({ suegra: 'abuela,abuelita,anciana', madre: 'vecina,señora mayor', nina: 'nieta,niña', hija: 'hermana', mama: 'madre joven,señora', oyente: 'empleada', vecino: 'abuelo,abuelito,anciano', el: 'hombre,esposo,marido', ella: 'mujer,esposa', medico: 'doctor,cirujano', papa: 'padre', cientifica: 'doctora,investigadora' });
const GESTO = tabla({ 'manos a la cabeza': 'manos en la cabeza,agarrarse la cabeza', 'encoger hombros': 'encogerse de hombros,encoger los hombros,no se', asentir: 'si,afirmar', negar: 'no,negar con la cabeza', señalar: 'apuntar,senala', saludar: 'saludo,hola', aplaudir: 'aplauso,aplausos', celebrar: 'festejar,celebra', pensar: 'pensativo,rascarse la cabeza', explicar: 'hablar,explica', 'brazos cruzados': 'cruzar los brazos,cruzar brazos,cruzado de brazos', rechazar: 'alto,detener,parar', ofrecer: 'dar,entregar', 'taparse la nariz': 'tapar la nariz', 'mirar la hora': 'ver la hora,mirar el reloj' });
const CAMARA = tabla({ detalle: 'macro', primer: 'primero,cerca,cercano,closeup,rostro', medio: 'media', amplio: 'general,abierto,lejos,wide', acercar: 'acerca,zoom,dolly', alejar: 'aleja', orbitar: 'orbita,girar', quieta: 'fija,estatica,quieto', seguir: 'sigue,seguimiento' });
const HORA = tabla({ dia: 'manana,mediodia,tarde,de dia', atardecer: 'ocaso,amanecer', noche: 'madrugada,de noche' });
const RITMO = tabla({ paseo: 'lento,despacio', prisa: 'rapido,deprisa', corre: 'corriendo,correr' });
const TAMANOS = ['detalle', 'primer', 'medio', 'amplio', 'acercar', 'alejar', 'orbitar', 'grua', 'quieta', 'golpe', 'seguir', 'hombro', 'barrido', 'ojos', 'pulso', 'abajo', 'temblor', 'delante'];

/** Cuántas letras hay que cambiar para ir de una palabra a otra. */
function letras(a, b) { let f = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i += 1) { const g = [i]; for (let j = 1; j <= b.length; j += 1) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); f = g; } return f[b.length]; }
/** La palabra que existe y que `v` quería decir, o null si no está claro: igual sin tildes, otra forma de decirla, o una sola a una o dos letras. */
export function parecida(v, hay, otras = new Map()) {
  if (typeof v !== 'string' || hay.includes(v)) return null; const k = lisa(v); if (!k) return null;
  const igual = hay.filter((x) => lisa(x) === k); if (igual.length === 1) return igual[0];
  const dicha = otras.get(k); if (dicha && hay.includes(dicha)) return dicha;
  if (otras === GESTO) { const mas = hay.filter((x) => k.startsWith(`${lisa(x)} `)); if (mas.length === 1) return mas[0]; } // «señalar a cámara»; en lugares no: «banco de parque» no es el banco
  if (k.length < 5) return null; const tope = k.length > 7 ? 2 : 1, otroSexo = (x) => x.slice(0, -1) === k.slice(0, -1) && /[ao]$/.test(x) && /[ao]$/.test(k), cerca = hay.filter((x) => lisa(x).length > 3 && !(otras === QUIEN && otroSexo(lisa(x))) && letras(lisa(x), k) <= tope); return cerca.length === 1 ? cerca[0] : null;
}

/** Devuelve { ordenes, arreglos }: una copia corregida y qué se cambió, dicho una vez por palabra. `lugares`: los listos, con sus sitios. */
export function arreglar(ordenes, { gestos = [], lugares = {}, fotos = [] } = {}) {
  const o = structuredClone(ordenes), hechos = new Map(), casa = Boolean(o.casa), reparto = o.reparto || {}, propios = o.lugares || {};
  const cambiar = (obj, k, hay, otras, que, n) => { const b = parecida(obj?.[k], hay, otras); if (b === null) return; const t = `${que} «${obj[k]}» → «${b}»`; hechos.set(t, [...(hechos.get(t) || []), n]); obj[k] = b; };
  for (const [q, f] of Object.entries(reparto)) { if (typeof f === 'string') cambiar(reparto, q, Object.keys(FICHAS), QUIEN, `reparto, ${q}:`); else if (Array.isArray(f) && typeof f[0] === 'string') cambiar(f, 0, Object.keys(FICHAS), QUIEN, `reparto, ${q}:`); }
  for (const l of Object.values(propios)) if (l?.listo) cambiar(l, 'listo', Object.keys(lugares), undefined, 'lugar');
  if (o.foto) cambiar(o, 'foto', fotos, undefined, 'foto');
  let donde = null;
  const plano = (p, n) => {
    if (!p || typeof p !== 'object') return;
    cambiar(p, 'cuarto', Object.keys(CUARTOS), undefined, 'cuarto', n);
    if (p.lugar && !propios[p.lugar]) cambiar(p, 'lugar', [...Object.keys(propios), ...Object.keys(lugares), ...(casa ? [...Object.keys(CUARTOS), 'calle', 'porche', 'patio'] : [])], undefined, 'lugar', n);
    cambiar(p, 'hora', ['dia', 'atardecer', 'noche'], HORA, 'hora', n); if (p.foto) cambiar(p, 'foto', fotos, undefined, 'foto', n);
    if (typeof p.camara === 'string') p.camara = p.camara.trim().split(/\s+/).map((x) => { if (!x || !Number.isNaN(Number(x))) return x; const c = { x }; cambiar(c, 'x', TAMANOS, CAMARA, 'cámara', n); return c.x; }).join(' ');
    donde = p.cuarto || p.lugar || donde; const enCasa = casa && !(propios[donde] && !p.cuarto), base = lugares[propios[donde]?.listo || (typeof propios[donde] === 'string' ? propios[donde] : donde)], sitios = enCasa ? Object.keys(USOS) : [...Object.keys(base?.sitios || {}), ...Object.keys(propios[donde]?.sitios || {})];
    for (const [q, x] of Object.entries(p.gente || {})) {
      if (!x || typeof x !== 'object') continue; const animal = Boolean(reparto[q]?.animal), caras = animal ? ['neutro', 'alegre', 'tierno', 'triste', 'enojado', 'sorpresa', 'sueno'] : Object.keys(EMOCIONES), otras = animal ? ANIMAL : CARA;
      if (typeof x.camina === 'string' && x.camina.includes('[')) { const l = x.camina.split('>').map((q) => { try { return JSON.parse(q); } catch { return q.trim(); } }); x.camina = l.length === 2 ? l : l[0]; } // «[0, 1]>[2, 1]» son dos puntos
      cambiar(x, 'cara', caras, otras, 'cara', n); if (!animal) cambiar(x, 'gesto', gestos, GESTO, 'gesto', n); cambiar(x, 'ritmo', ['paseo', 'normal', 'prisa', 'trote', 'corre'], RITMO, 'ritmo', n);
      if (sitios.length && !(enCasa && ['calle', 'porche', 'patio'].includes(x.en))) cambiar(x, 'en', sitios, undefined, 'sitio', n);
      for (const y of lista(x.luego)) { if (!y || typeof y !== 'object') continue; cambiar(y, 'cara', caras, otras, 'cara', n); if (!animal) cambiar(y, 'gesto', gestos, GESTO, 'gesto', n); }
    }
    if (p.partida && typeof p.partida === 'object') { const antes = donde; plano(p.partida, n); donde = antes; }
  };
  lista(o.planos).forEach((p, i) => plano(p, i + 1));
  return { ordenes: o, arreglos: [...hechos].map(([t, l]) => `${t}${l[0] ? ` (plano ${[...new Set(l)].join(', ')})` : ''}`) };
}

/** Código del agente que usa `n` como nombre de algo suyo cuando ese nombre ya es del motor: pasa a ELENCO.n, que es lo mismo. */
export const conElenco = (codigo, nombres) => [...nombres].reduce((s, n) => s.replace(new RegExp(`(?<![\\p{L}\\w$.'"\`])${n}(?![\\p{L}\\w$'"\`]|\\s*[(:])`, 'gu'), `ELENCO.${n}`), codigo);
