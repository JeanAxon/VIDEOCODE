// Configuración central de Vite para VIDEOCODE.
// La raíz sigue siendo el repositorio para que /proyectos/<nombre>/index.html funcione.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { actualizarMapaSilencioso } from './scripts/actualizar_mapa.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(__dirname);

const PREFIJOS_OBSERVADOS = [
  'motor/',
  'libreria/',
  'scripts/',
  'proyectos/',
  'interfaz/',
  'reglas/',
  'package.json',
  'vite.config.mjs',
];

/** Plugin ligero de Vite: mantiene MAPA_PROYECTO.md sincronizado al iniciar y al editar archivos. */
function pluginActualizarMapa() {
  let temporizador = null;
  const programar = () => {
    if (temporizador) clearTimeout(temporizador);
    temporizador = setTimeout(() => {
      actualizarMapaSilencioso();
    }, 300);
  };

  return {
    name: 'videocode-actualizar-mapa',
    configureServer(servidor) {
      actualizarMapaSilencioso();
      const manejarCambio = (archivo) => {
        const rel = path.relative(raiz, archivo).split(path.sep).join('/');
        if (
          rel === 'MAPA_PROYECTO.md' ||
          rel.includes('.snapshots/') ||
          rel.includes('.tmp_')
        ) {
          return;
        }
        if (PREFIJOS_OBSERVADOS.some((p) => rel === p || rel.startsWith(p))) {
          programar();
        }
      };
      servidor.watcher.on('add', manejarCambio);
      servidor.watcher.on('change', manejarCambio);
      servidor.watcher.on('unlink', manejarCambio);
    },
  };
}

export default {
  root: raiz,
  plugins: [pluginActualizarMapa()],
  resolve: {
    alias: {
      '@motor': path.join(raiz, 'motor'),
      '@libreria': path.join(raiz, 'libreria'),
      '@proyectos': path.join(raiz, 'proyectos'),
    },
  },
};
