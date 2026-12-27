// Lecciones para dibujar piezas y escenas: las reglas de la skill vc-piezas3d y lo que el dueño ha corregido. Solo se imprime la regla: leerlas cuesta unos cientos de tokens.
//   npm run directo -- --proyecto=<id> --paso=lecciones [--sobre=tela,mano]                         antes de dibujar algo nuevo
//   npm run directo -- --proyecto=<id> --paso=leccion --dice="<sus palabras>" --regla="..." --temas=espuma,agua [--foto=<imagen o video.mp4@segundo>]
//   npm run directo -- --proyecto=<id> --paso=leccion --numero=3 --bien=<imagen o video.mp4@segundo>  la foto de cómo quedó bien
//   npm run directo -- --proyecto=<id> --paso=leccion --numero=3 --quitar
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ_REPO as RAIZ } from './nucleo_proyectos.mjs';
import { sinTildes } from './directo_catalogo.mjs';

export const SKILL = path.join(RAIZ, '.agents', 'skills', 'vc-piezas3d', 'SKILL.md');
export const ARCHIVO = path.join(RAIZ, '.agents', 'skills', 'vc-piezas3d', 'lecciones', 'del_dueno.json');
export const MAXIMO = 20;

export const leer = (f = ARCHIVO) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []);
/** Las de la skill: título y su línea «Regla:». */
export const deLaSkill = (texto = fs.readFileSync(SKILL, 'utf8')) => [...texto.matchAll(/^### \d+\. (.+?)(?: → .*)?\n([\s\S]*?)(?=\n#|$(?![\s\S]))/gm)].map(([, titulo, cuerpo]) => ({ titulo, regla: cuerpo.match(/^\*\*Regla:\*\* (.+)$/m)?.[1] || '', cuerpo })).filter((l) => l.regla);

const normal = (x) => sinTildes(String(x).toLowerCase());
/** Las que hablan de alguno de esos temas; sin temas o sin coincidencias, todas. */
export function elegir(suyas, skill, sobre = '') {
  const claves = normal(sobre).split(',').map((x) => x.trim().replace(/(es|s)$/, '')).filter((x) => x.length > 2);
  const va = (t) => claves.some((c) => normal(t).includes(c));
  const a = suyas.filter((l) => va(`${l.temas.join(' ')} ${l.dice} ${l.regla}`)), b = skill.filter((l) => va(`${l.titulo} ${l.cuerpo}`));
  return a.length + b.length ? { suyas: a, skill: b } : { suyas, skill };
}
export function texto({ suyas, skill }) {
  return [...(suyas.length ? ['Lo que el dueño ha corregido:'] : []), ...suyas.map((l) => `${l.numero}. ${l.regla} (dijo: «${l.dice}»${l.veces > 1 ? `, ${l.veces} veces` : ''})`),
    ...(skill.length ? ['Reglas de piezas:'] : []), ...skill.map((l) => `- ${l.regla}`)].join('\n');
}
/** Añade una lección. Si ya hay una con la misma regla, le suma una vez. */
export function anotar(lista, { dice, regla, temas, fecha, video }) {
  if (![dice, regla].every((x) => typeof x === 'string' && x.trim())) throw new Error('Falta --dice="<sus palabras>" o --regla="<qué hacer la próxima vez>".');
  if (regla.length > 240) throw new Error('La regla va en una frase: 240 letras como mucho.');
  const t = String(temas || '').split(',').map((x) => x.trim()).filter(Boolean); if (!t.length) throw new Error('Falta --temas=espuma,agua: con eso se busca.');
  const igual = lista.find((l) => normal(l.regla) === normal(regla));
  if (igual) { const nueva = { ...igual, veces: igual.veces + 1, temas: [...new Set([...igual.temas, ...t])] }; return { lista: lista.map((l) => (l === igual ? nueva : l)), leccion: nueva }; }
  if (lista.length >= MAXIMO) throw new Error(`Ya hay ${MAXIMO} lecciones: une dos parecidas o quita una (--numero=<n> --quitar).`);
  const leccion = { numero: Math.max(0, ...lista.map((l) => l.numero)) + 1, dice: dice.trim(), regla: regla.trim(), temas: t, veces: 1, fecha, video };
  return { lista: [...lista, leccion], leccion };
}
export const escribir = (lista, f = ARCHIVO) => fs.writeFileSync(f, `${JSON.stringify(lista, null, 1)}\n`);
