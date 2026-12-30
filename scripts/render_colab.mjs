// Render de video en la GPU de Google Colab. Cero uso de la PC. Lo usa también `npm run render`.
// Uso: npm run render:colab -- --proyecto=<id> [--beat=<beat>] [--modo=max|normal] [--incremental] [--motion-blur]
//      [--mudo] [--workers=N] [--encoder=auto|nvenc|x264] [--gpu=auto|nvidia] [--formato=jpeg|png] [--apagar-colab]
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cargarEnvLocal } from './proveedores_voz/registro.mjs';
import { motivosRitmo } from './auditoria_ritmo.mjs';
import { motivosVisual } from './auditoria_visual.mjs';
import { motivosPiezas } from './piezas.mjs';
import { motivosJuezDireccion } from './juez_direccion.mjs';
import { ejecutarEnColab, sesionOcupadaLocal } from './en_colab.mjs';
import { RAIZ_REPO as RAIZ, resolverRutasProyecto } from './nucleo_proyectos.mjs';

/** Recibe las mismas opciones que render_video.mjs y devuelve su código de salida. */
export async function ejecutarRenderColab(argv) {
  cargarEnvLocal();
  const valor = (n) => argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3).trim() || '';
  if (!valor('proyecto')) throw new Error('Falta --proyecto=<id>. Ejemplo: npm run render -- --proyecto=mi_video');
  const { id } = resolverRutasProyecto(valor('proyecto'), RAIZ);
  // Se comprueba aquí para no encender una GPU que después no va a renderizar; render_video.mjs lo repite en Colab.
  const bloqueo = valor('beat') ? [] : [...motivosRitmo(id), ...motivosVisual(id), ...motivosPiezas(id), ...(id.startsWith('_pruebas') ? [] : motivosJuezDireccion(id))];
  if (bloqueo.length) throw new Error(`[compuertas] render bloqueado:\n- ${bloqueo.join('\n- ')}`);
  const args = argv.filter((a) => a !== '--apagar-colab' && a !== '--incluir-modelos-3d');
  const { codigo } = await ejecutarEnColab({ ids: [id], comando: ['node', 'scripts/render_video.mjs', ...args] });
  // Si el render pasó a la PC, Colab la tiene otro video: no se le apaga.
  if ((argv.includes('--apagar-colab') || process.env.VIDEOCODE_COLAB_AUTO_STOP === '1') && !sesionOcupadaLocal()) spawnSync('npm', ['run', '-s', 'colab:apagar'], { cwd: RAIZ });
  return codigo;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { process.exitCode = await ejecutarRenderColab(process.argv.slice(2)); } catch (e) {
    console.error(`[render:colab] ERROR: ${e.message}`);
    process.exitCode = 1;
  }
}
