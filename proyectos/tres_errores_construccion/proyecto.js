import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';

import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';
import { beat04 } from './beats/beat_04.js';
import { beat05 } from './beats/beat_05.js';
import { beat06 } from './beats/beat_06.js';
import { beat07 } from './beats/beat_07.js';
import { beat08 } from './beats/beat_08.js';
import { beat09 } from './beats/beat_09.js';
import { beat10 } from './beats/beat_10.js';
import { beat11 } from './beats/beat_11.js';
import { beat12 } from './beats/beat_12.js';
import { beat13 } from './beats/beat_13.js';
import { beat14 } from './beats/beat_14.js';

await precargarFuentes();

const contenedor = document.getElementById('app');

// Maqueta 3D estilizada (cel-shading mate en 3 bandas, contorno tinta adaptativo y DoF óptico)
const base = crearEscenaBase({
  contenedor,
  colorFondo: 0xD8EBF5,
  tipoCamara: 'perspectiva',
  fov: 35,
  grosorContorno: 1.15,
  desenfoqueOptico: {
    activo: true,
    autoFoco: true,
    zonaNitida: 2.8,
    rangoDesenfoque: 12.0,
    radioMaxPx: 3.6,
  },
});

const hud = crearHUD({ contenedor });

// Iluminación soleada de mediodía (calidad 0.57..0.68, sombras claras a 45°) y tinta #1C1F24
base.luzSol.color.setHex(0xFFF5E4);
base.luzSol.intensity = 1.62;
base.luzSol.shadow.radius = 0.45;
base.luzHemisferica.color.setHex(0xE6F2FA);
base.luzHemisferica.groundColor.setHex(0xE3D9C4);
base.luzHemisferica.intensity = 1.24;
base.paseContornos.uniforms.uColorContorno.value.setHex(0x1C1F24);
window.__VIDEOCODE_BASE__ = base;

const beats = [
  beat01, beat02, beat03, beat04, beat05, beat06, beat07,
  beat08, beat09, beat10, beat11, beat12, beat13, beat14,
];

const beatsSincronizados = sincronizarBeatsConProyecto(beats, manifiesto);

const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
  idProyecto: manifiesto.id,
  fpsPorDefecto: manifiesto.fps || 30,
});

window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
