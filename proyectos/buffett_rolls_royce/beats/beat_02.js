// Beat 02 — «3 HÁBITOS PARA HOY» · Acto 1 (Gancho 2).
// El chico se encoge a una esquina; tres iconos (trabaja, ahorra, mide) aparecen en cuerda;
// sobre el tercero, placa legible 100 $ / MES.
import {
  ease, tramo, mezcla, componerBeatPapel2D, objeto,
} from '@libreria/papel2d/index.js';
import { escalonar } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearSiluetaPersonaje, crearIconoHabito, crearPlacaCifra,
} from '../utileria/revelado.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: PALETA.sepia,
  titular: { texto: '3 HÁBITOS PARA HOY', palabraAcento: '3 HÁBITOS', colorAcento: PALETA.verde },
  bomba: { texto: 'HÁBITOS', fondo: PALETA.amarillo, color: PALETA.tinta, fs: 64 },
  transicion: transicionBeatRevelado(2),
  camara: (t, { tBomba }) => ({
    zoom: [1.02, 1.06],
    pan: [-10, 10],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
  construir({ capas }) {
    const fondoVivo = poblarFondoRevelado(capas, { semilla: 22, etiquetaEscena: 'PROMESA DE UTILIDAD' });
    const medio = capas.medio, heroe = capas.heroe, frente = capas.frente;

    const cuerda = objeto(medio, `
      <svg width="600" height="40" viewBox="0 0 600 40">
        <path d="M10 14 Q300 32 590 14" fill="none" stroke="${PALETA.marron}" stroke-width="5" stroke-linecap="round"/>
      </svg>
    `, 600, 40, { sombra: 0 });

    const buffettMini = crearSiluetaPersonaje(medio, { tipo: 'buffett' });

    const icono1 = crearIconoHabito(heroe, 'trabaja', { tam: 132 });
    const icono2 = crearIconoHabito(heroe, 'ahorra', { tam: 132 });
    const icono3 = crearIconoHabito(heroe, 'mide', { tam: 132 });

    const lbl1 = crearPlacaCifra(frente, { texto: 'TRABAJA', fondo: PALETA.crema, color: PALETA.tinta, fs: 24, relleno: '4px 12px 5px' });
    const lbl2 = crearPlacaCifra(frente, { texto: 'AHORRA', fondo: PALETA.crema, color: PALETA.tinta, fs: 24, relleno: '4px 12px 5px' });
    const lbl3 = crearPlacaCifra(frente, { texto: 'MIDE', fondo: PALETA.crema, color: PALETA.tinta, fs: 24, relleno: '4px 12px 5px' });

    const placa100 = crearPlacaCifra(frente, { texto: '100 $ / MES', fondo: PALETA.verde, color: '#FFFFFF', fs: 54, relleno: '8px 22px 10px' });

    return { fondoVivo, cuerda, buffettMini, icono1, icono2, icono3, lbl1, lbl2, lbl3, placa100 };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    // Chico en esquina izquierda (dentro de zona segura)
    const qMini = tramo(t, 0.05, 0.55, ease.out);
    o.buffettMini.poner({
      x: mezcla(200, 118, qMini),
      y: mezcla(620, 755, qMini),
      s: mezcla(0.85, 0.50, qMini),
      r: Math.sin(t * 2.0) * 2,
    });

    o.cuerda.poner({ x: 360, y: 500, op: tramo(t, 0.1, 0.4, ease.out) });

    // Tres iconos aparecen escalonados sincronizados con tBomba
    const iconos = [
      { ic: o.icono1, lb: o.lbl1, x: 180 },
      { ic: o.icono2, lb: o.lbl2, x: 360 },
      { ic: o.icono3, lb: o.lbl3, x: 540 },
    ];
    iconos.forEach((item, i) => {
      const q = escalonar(i, 3, tramo(t, Math.max(0.2, tBomba - 0.15), Math.min(duracion - 0.8, tBomba + 1.15)), { solape: 0.45 });
      const balanceo = Math.sin(t * 2.6 + i * 1.4) * 3.5;
      item.ic.poner({
        x: item.x,
        y: mezcla(460, 565, q) + Math.sin(t * 2.2 + i) * 4,
        s: mezcla(0.3, 1.0, q),
        r: balanceo,
        op: q,
      });
      item.lb.poner({
        x: item.x,
        y: 662,
        s: mezcla(0.6, 1.0, q),
        op: q,
      });
    });

    // Placa 100 $ / MES sobre la parte inferior del área héroe
    const q100 = tramo(t, duracion * 0.56, duracion * 0.74, ease.back);
    o.placa100.poner({
      x: 430,
      y: 775 + Math.sin(t * 2.8) * 4,
      s: mezcla(0.5, 1.0, q100),
      r: -2,
      op: q100,
    });
  },
});
