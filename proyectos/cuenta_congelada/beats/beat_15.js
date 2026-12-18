// Beat 15 — «2. UBICA LAS CUENTAS» · Acto 4 deshielo (fondo durazno).
// 4 fuentes prácticas ilustradas (App Banco, Correo, Estados, Contratos) que se
// iluminan al pasar la lupa, más la barra de búsqueda escribiendo "cuentas del fallecido".
import {
  obtenerPapel, crearTitular, crearBomba, crearSubtitulos,
  camaraCapas, ease, tramo, mezcla, sfxEn, crearBarraBusqueda, crearLupa, crearAnillo,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { C, BOMBAS, FONDOS_ACTO, transicionEntre } from '../utileria/hielada.js';
import { crearFuentesBusqueda } from '../utileria/ilustraciones.js';

const A = ANCLAS.beat_15;
const SFX = sfxEn(ANCLAS, 'beat_15');
const tBomba = A.tBomba ?? Math.max(0.4, SFX.bomba_riser_hit?.[0] ?? 3.2);
const tAnillo = SFX.anillo_tintineo?.[0] ?? tBomba + 0.1;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const fuentes = crearFuentesBusqueda(medio);
  const lupa = crearLupa(frente, { etiqueta: 'REVISAR' });
  const busqueda = crearBarraBusqueda(heroe, { texto: 'cuentas del fallecido' });
  const anillo = crearAnillo(heroe, { color: C.verde, grosor: 6 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || '2. UBICA LAS CUENTAS',
    palabraAcento: 'CUENTAS',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: BOMBAS[15].texto, fondo: BOMBAS[15].fondo, color: BOMBAS[15].color,
    fs: 64, x: 360, y: 292, rotFinal: 2.5, extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { fuentes, lupa, busqueda, anillo, titular, bomba, subtitulos };
}

function render(o, t) {
  // 4 fuentes reales iluminándose una tras otra conforme las menciona el narrador
  o.fuentes.poner({ x: 360, y: 518, s: 1.0, r: -0.5 });
  for (let i = 0; i < 4; i += 1) {
    o.fuentes.encender(i, tramo(t, 1.3 + i * 0.72, 1.7 + i * 0.72, ease.out));
  }
  // Lupa recorriendo las 4 fuentes
  const qLupa = tramo(t, 0.3, A.duracion - 0.5, ease.inOut);
  o.lupa.poner({ x: mezcla(560, 175, qLupa), y: 525 + Math.sin(t * 4.5) * 48, s: 0.72, r: mezcla(-14, 10, qLupa), op: 0.96 });
  o.anillo.poner(t, tAnillo, { x: 360, y: 518, r0: 60, r1: 250, dur: 10 / 30, col: C.verde });
  // Barra de búsqueda abajo, despejada
  o.busqueda.poner({ x: 360, y: 742, s: 0.92, r: -1, op: tramo(t, 0.25, 0.4, ease.out) });
  o.busqueda.escribir(t, 0.55, 2.5);
  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat15 = {
  id: 'beat_15',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(15, FONDOS_ACTO.deshielo, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05], rot: [-0.4, 0.4],
      punch: [{ t: tBomba, amp: 0.06 }],
    });
    transicionEntre(papel, progreso, A.duracion, 15);
  },
};
