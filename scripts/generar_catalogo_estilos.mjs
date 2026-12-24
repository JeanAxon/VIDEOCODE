// Genera reglas/CATALOGO_ESTILOS.md a partir de reglas/estilos.json (fuente única de estilos).
// Lo invoca actualizar_mapa.mjs en cada `npm run mapa`. Solo reescribe si el contenido cambió.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RUTA_SALIDA = path.join(RAIZ, 'reglas', 'CATALOGO_ESTILOS.md');
const ESTADOS = { permitida: 'Sí', por_probar: 'Por probar: decide la muestra', no_disponible: 'No, todavía' };

export default function generarCatalogoEstilos() {
  const { estilos, retirados, sin_estacion: sinEstacion, combinaciones } = JSON.parse(fs.readFileSync(path.join(RAIZ, 'reglas', 'estilos.json'), 'utf8'));
  const contenido = `# Catálogo de Estilos Visuales — VIDEOCODE

> **Documento autogenerado** desde \`reglas/estilos.json\` por \`scripts/generar_catalogo_estilos.mjs\` (\`npm run mapa\`). No editar a mano.

El estilo de un video nuevo **lo elige el dueño** mirando muestras de su propio gancho (skill \`vc-estilo\`).

## Estilos disponibles

| Estilo | Id | Mejor para | Evitar en | Costo | Riesgo | Skill |
|---|---|---|---|---|---|---|
${Object.entries(estilos).map(([id, e]) => `| **${e.nombre}** | \`${id}\` | ${e.para} | ${e.evitar} | ${e.costo} | ${e.riesgo} | \`${e.skill}\` |`).join('\n')}

## Combinaciones

| Combinación | Id | ¿Se puede? | Cómo |
|---|---|---|---|
${Object.entries(combinaciones).map(([id, c]) => `| ${c.nombre} | \`${id}\` | **${ESTADOS[c.estado]}** | ${c.como} |`).join('\n')}

Dos estilos encajan si comparten paleta, luz, letra y nivel de detalle, y si cada uno tiene un papel claro. Lo confirma un fotograma con los dos juntos, no esta tabla.

## Retirados (solo para mantener videos anteriores)

${Object.entries(retirados).map(([n, x]) => `- **${n}:** ${x}.`).join('\n')}

## Con código, pero sin estación propia

No se ofrecen por defecto. Si el dueño pide uno, se trata como un estilo nuevo.

${Object.entries(sinEstacion).map(([n, x]) => `- **${n}:** \`${x}\`.`).join('\n')}

## Estilo nuevo

1. El dueño da una referencia (video o imágenes) y dice qué le gusta: color, movimiento, personajes o ritmo.
2. Si solo cambia el aspecto, es una propuesta más sobre un estilo existente, con su muestra.
3. Si es otro lenguaje visual, se hace aparte: una demo corta en \`proyectos/_pruebas/\`, aprobada por el dueño, antes de usarlo en un video.
4. Al aprobarlo: piezas en \`libreria/\` con \`npm run regresion:visual\`, una skill propia y su entrada en \`reglas/estilos.json\`.
`;
  if (fs.existsSync(RUTA_SALIDA) && fs.readFileSync(RUTA_SALIDA, 'utf8') === contenido) {
    console.log(`[catalogo-estilos] ${RUTA_SALIDA} ya está al día.`);
    return;
  }
  const temporal = `${RUTA_SALIDA}.tmp_${process.pid}`;
  fs.writeFileSync(temporal, contenido, 'utf8');
  fs.renameSync(temporal, RUTA_SALIDA);
  console.log(`[catalogo-estilos] ${RUTA_SALIDA} generado/actualizado.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) generarCatalogoEstilos();
