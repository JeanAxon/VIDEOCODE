#!/usr/bin/env node
// Aprueba un beat `custom` de escenas.json para un proyecto nuevo (solo el dueño, en terminal interactiva).
// La aprobación guarda la huella de la declaración del beat: si el beat cambia, hay que volver a aprobar.
// Uso: npm run aprobar:custom -- --proyecto=<id> --beat=beat_03
import fs from 'node:fs';
import path from 'node:path';
import { exigirHumanoParaForzar } from './limites_duros.mjs';
import { huellaBeatDeclarado, leerAprobacionesCustom } from './esquema_escenas.mjs';

const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=').slice(1).join('=');
const proyecto = arg('proyecto');
const idBeat = arg('beat');
if (!proyecto || !idBeat) {
  console.error('Uso: npm run aprobar:custom -- --proyecto=<id> --beat=beat_XX');
  process.exit(1);
}
const dir = path.resolve('proyectos', proyecto);
const rutaEscenas = path.join(dir, 'escenas.json');
if (!fs.existsSync(rutaEscenas)) {
  console.error(`[aprobar:custom] No existe ${rutaEscenas}.`);
  process.exit(1);
}
const escenas = JSON.parse(fs.readFileSync(rutaEscenas, 'utf8').replace(/^\uFEFF/, ''));
const beat = (escenas.beats || []).find((b) => b.id === idBeat);
if (!beat || beat.plantilla !== 'custom') {
  console.error(`[aprobar:custom] "${idBeat}" no es un beat custom de ${proyecto}.`);
  process.exit(1);
}
console.log(`[aprobar:custom] Antes de aprobar, revisa el styleframe de ${idBeat} (npm run ver:beats -- --proyecto=${proyecto} --beats=${idBeat.replace('beat_', '')}).`);
try {
  exigirHumanoParaForzar({ comando: 'aprobar:custom', proyecto });
} catch (e) {
  console.error(e.message);
  process.exit(3);
}
const aprobaciones = leerAprobacionesCustom(dir).filter((a) => a.beat !== idBeat);
aprobaciones.push({ beat: idBeat, huella: huellaBeatDeclarado(beat), fecha: new Date().toISOString() });
fs.writeFileSync(path.join(dir, 'aprobaciones_custom.json'), JSON.stringify({ aprobaciones }, null, 2) + '\n');
console.log(`[aprobar:custom] ✓ ${idBeat} aprobado para ${proyecto}.`);
