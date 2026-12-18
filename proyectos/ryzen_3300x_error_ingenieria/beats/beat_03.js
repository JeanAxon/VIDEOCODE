// Beat 03 — Acto 2 · La Trampa: Tarjeta gris 4 NÚCLEOS · 8 HILOS + avatar bostezando con Zzz.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, F_SANS, F_MONO, GRIS_CHIP } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';
import { svgAvatarChip } from '../utileria/avatarChip.js';

const A = ANCLAS.beat_03;
const SFX = tiempoSfx(ANCLAS, 3);

function construir(esc) {
  const { medio, heroe } = esc.capas;
  const tarjeta = objeto(
    medio,
    `<div style="width:540px;height:260px;border-radius:24px;background:#E2E8F0;border:6px solid ${C.tinta};padding:22px 28px;display:flex;flex-direction:column;justify-content:space-between">
      <div style="font-family:${F_MONO};font-size:20px;font-weight:800;color:#475569;text-align:center">ESPECIFICACIONES EN PAPEL</div>
      <div style="display:flex;gap:18px;justify-content:center">
        <div style="flex:1;background:#FFFFFF;border:4px solid ${C.tinta};border-radius:16px;padding:16px;text-align:center">
          <div style="font-family:${F_SANS};font-size:62px;font-weight:900;color:${C.tinta};line-height:1">4</div>
          <div style="font-family:${F_MONO};font-size:20px;font-weight:800;color:#475569">NÚCLEOS</div>
        </div>
        <div style="flex:1;background:#FFFFFF;border:4px solid ${C.tinta};border-radius:16px;padding:16px;text-align:center">
          <div style="font-family:${F_SANS};font-size:62px;font-weight:900;color:${C.tinta};line-height:1">8</div>
          <div style="font-family:${F_MONO};font-size:20px;font-weight:800;color:#475569">HILOS</div>
        </div>
      </div>
    </div>`,
    540,
    260,
    { sombra: 10 }
  );

  const avatar = objeto(heroe, svgAvatarChip({ estado: 'aburrido', color: GRIS_CHIP, tam: 180 }), 180, 180, { sombra: 8 });
  const zzz = objeto(
    heroe,
    `<div style="font-family:${F_MONO};font-size:36px;font-weight:900;color:${C.tinta}">Z z z</div>`,
    120,
    46,
    { sombra: 0 }
  );

  const titular = crearTitular(esc.ui.titular, { texto: A.titular, sobrio: true });
  const bomba = crearBomba(esc.ui.bomba, { texto: '¿ABURRIDO?', fondo: '#CBD5E1', color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { tarjeta, avatar, zzz, titular, bomba, subtitulos };
}

export const beat03 = {
  id: 'beat_03',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(3, ACTOS.trampaA, construir, progreso);
    const { tarjeta, avatar, zzz, titular, bomba, subtitulos } = esc.api;

    const qT = tramo(tLocal, 0.06, 0.45, ease.out);
    tarjeta.poner({ x: 355, y: 498, s: mezcla(0.92, 1, qT), op: qT });

    const qAv = tramo(tLocal, 0.35, 0.85, ease.back);
    avatar.poner({ x: 355, y: 742 + Math.sin(tLocal * 2) * 3, s: qAv, r: Math.sin(tLocal * 1.4) * 2, op: qAv });

    const qZ = tramo(tLocal, 0.75, 1.25, ease.out);
    zzz.poner({ x: 478, y: 650 - ((tLocal * 18) % 24), s: 1, op: qZ });

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(1, A.duracion * 0.3), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, { zoom: [1.0, 1.03] });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: '#FFFFFF' },
      sale: { tipo: 'X4', color: ACTOS.trampaB },
    });
  },
};
