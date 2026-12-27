// Banco de piezas: un estado de la columna abierta por segundo (0 sana, 1 túneles, 2 grietas en corte, 3 piel agrietada, 4 tubo, 5 tubo cortado desde arriba, 6 maciza, 7 hojas abiertas, 8 húmeda).
// npm run fotos -- --proyecto=casa_por_dentro --pagina=banco --fotos="s:0.5,s:1.5"
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { prepararBase, camaraDe, ver } from '../utileria/montaje.js';

const contenedor = document.getElementById('app'); const base = crearEscenaBase({ contenedor, colorFondo: 0x0b0a10, tipoCamara: 'perspectiva', fov: 40, grosorContorno: 0 }); prepararBase(base);
const A = [[2.6, 1.3, 9.6], [0, 0.0, 0]]; const B = [[1.2, 0.5, 4.6], [0.1, 0.1, 0]];
const VISTAS = [[A, {}], [B, { tuneles: 1 }], [B, { grietas: 1 }], [A, { tapa: 0, grietas: 1 }], [A, { tubo: 1 }], [[[1.3, 7.6, 4.6], [0, 2.2, -0.2]], { tubo: 'cortado', tuneles: 1 }], [B, { macizo: 1 }], [[[1.4, 1.6, 10.4], [0, 0, 0]], { tapa: 0, abre: 1, tubo: 1 }], [A, { tapa: 0, humedad: 0.45 }]];
const uno = componerEscena3D({ id: 'banco', duracion: VISTAS.length, atmosfera: null, construir: () => ({}), actualizar(ctx, t) { const [e] = ver(['corte'], 0.24); e.tono('claro'); const [c, est] = VISTAS[Math.min(VISTAS.length - 1, Math.floor(t))]; e.corte.poner(est); camaraDe(ctx, 0)(...c, 40); } });
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([uno], { id: 'banco', fps: 30, ancho: 720, alto: 1280, beats: [{ id: 'banco', duracion: VISTAS.length }] }), { fpsPorDefecto: 30 });
