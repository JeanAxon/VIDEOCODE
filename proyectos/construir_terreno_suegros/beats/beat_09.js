// beat_09 — «EMBARGO» · Papel 2D Cinético (beatLadrillo + escena propia + ANCLAS)
// GUION: "Peor aún: si el dueño del terreno tiene deudas, un embargo puede alcanzar también lo que Luis construyó."
// Fase A: casa construida y pagaré rojo de deudas. Fase B (EMBARGO): la cadena envuelve la propiedad y cierra el candado EMBARGO.
// Fase C: la cadena se tensa y vibra en rojo hasta el final.
// Elementos nombrados: dueño, deudas, embargo, lo construido.
import { C, T_BOMBA, beatLadrillo, tiemposDe, tramo, ease, mezcla, clamp01 } from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearCasaLadrillos, crearCadenaEmbargo, crearBilleteDeuda } from '../utileria/ladrillos_props.js';

export const beat09 = beatLadrillo(9, {
  semilla: 9,
  fondo: C.grisCemento,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 9,
      prop: (p) => crearCasaLadrillos(p, { etiqueta: 'SUEGROS' }),
      etiqueta: '',
      semilla: 9,
    });
    const cadena = crearCadenaEmbargo(capas.heroe);
    const pagare = crearBilleteDeuda(capas.frente);
    return {
      ...esc,
      casa: esc.elemento,
      cadena,
      pagare,
      tB: T_BOMBA[9],
      T: tiemposDe(sincro, {
        dueno: ['dueño', 1.27], deudas: ['deudas,', 1.75], embargo: ['embargo', 2.43],
        puede: ['puede', 2.71], alcanzar: ['alcanzar', 3.09], luis: ['Luis', 4.21],
      }),
    };
  },
  render(o, t, ctx) {
    const tBomba = Number.isFinite(ctx && ctx.tBomba) ? ctx.tBomba : T_BOMBA[9];
    const duracion = Number.isFinite(ctx && ctx.duracion) ? ctx.duracion : 5.3667;
    o.fondo.actualizar(t);
    o.motas.poner(t);
    animarEscena(o, t, { tBomba, duracion, x: 360, y: 680 });

    o.casa.apilarLadrillos(1);

    // Pagaré rojo de deudas sobre la zona de embargo.
    o.pagare.poner({ x: 520, y: 480, s: 0.6 + 0.15 * Math.sin(t * 4), r: Math.sin(t * 2) * 3 });

    // Cadena de embargo: entra en su zona y se asienta arriba de la casa.
    const sCadena = 0.4 + 0.6 * clamp01(tramo(t, 0, 0.9, ease.lineal));
    o.cadena.poner({ x: 300, y: 300, s: sCadena });

    // Fase B: la cadena envuelve eslabón por eslabón y sella el candado EMBARGO.
    const qEnvuelve = tramo(t, tBomba, tBomba + 0.7, ease.lineal);
    o.cadena.envolver(qEnvuelve);
    const qSella = tramo(t, tBomba + 0.2, tBomba + 0.7, ease.lineal);
    o.cadena.sellar(qSella);

    // Fase C: la cadena se tensa y vibra continuamente.
    if (t > tBomba + 0.3) o.cadena.tensar(t, 1);
    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.45 });
    o.impacto.golpear(t, tBomba, { x: 360, y: 560, radio: 300 });
  },
});
