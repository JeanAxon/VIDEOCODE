// beat_18 — «ESCUDO 1: VERIFICA EL NOMBRE» · Acto 5 (#B9F2D4).
// Celular comparando JUAN PEREZ vs DEST: J. LOPEZ con botón FRENAR -> cae sello rojo FRENA al decir "frena".
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarCelularApp, dibujarSobreEfectivo, dibujarSelloImpacto } from '../utileria/componentesBuzon.js';

export const beat18 = armarBeat(18, {
  fxImpacto: false,
  sacudidaFuerte: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.2, orig: [360, 575], zoom: 1.12, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.rojo, x: 360, y: 575, radio: 225, semilla: 181 });
    const ondas = objeto(
      capas.medio,
      `<svg viewBox="0 0 440 440" width="440" height="440" style="display:block">
         <circle cx="220" cy="220" r="155" fill="none" stroke="${PAL.rojo}" stroke-width="5.5" opacity="0.4"/>
         <circle cx="220" cy="220" r="200" fill="none" stroke="${PAL.rojo}" stroke-width="4.5" stroke-dasharray="16 14" opacity="0.32"/>
       </svg>`,
      440, 440, { sombra: 0 }
    );
    const celular = dibujarCelularApp(capas.heroe, {
      titulo: 'VERIFICAR', linea1: 'JUAN PEREZ', linea2: 'DEST: J. LOPEZ', boton: 'FRENAR', colorBoton: PAL.rojo,
    });
    const sobre = dibujarSobreEfectivo(capas.heroe, { monto: '$500', colorSello: PAL.rojo });
    const sello = dibujarSelloImpacto(capas.frente, { texto: 'FRENA', color: PAL.rojo, ancho: 330 });
    const anillo = crearAnillo(capas.frente, { color: PAL.rojo, grosor: 8 });
    const chispas = crearParticulas(capas.frente, 16, 'triangulo', { colores: [PAL.rojo, PAL.oroRealce, PAL.tinta] });
    return { decor, ondas, celular, sobre, sello, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tLetra = palabra('letra', 0, 5.45);
    const qEnt = tramo(t, 0.08, 0.5, ease.back);
    const qAvance = tramo(t, 0.6, tLetra, ease.inOut);
    const qFrena = tramo(t, tBomba - 0.14, tBomba + 0.22, ease.back);

    o.ondas.poner({ x: 360, y: 575, s: 0.94 + 0.08 * Math.sin(t * 5) + qFrena * 0.12, r: t * 12, op: 0.55 + qFrena * 0.4 });
    o.celular.actualizar({
      x: 265,
      y: 575 + Math.sin(t * 2.4) * 5,
      s: 0.88 * qEnt,
      r: -2 + Math.sin(t * 2) * 1.3,
      op: qEnt,
      escalaBoton: 1 - qFrena * 0.18 + Math.sin(t * 6) * 0.03,
    });
    o.sobre.actualizar({
      x: mezcla(450, 520, qAvance) - qFrena * 35,
      y: 615 + Math.cos(t * 2.8) * 5,
      s: 0.68 * qEnt,
      r: mezcla(2, 10, qAvance) - qFrena * 12,
      op: qEnt,
      billeteSal: 0.35,
    });
    o.sello.poner({
      x: 360,
      y: mezcla(440, 590, qFrena) + Math.sin(t * 3.2) * 3,
      s: mezcla(1.7, 1.0, qFrena),
      r: -7,
      op: qFrena,
    });
    o.anillo.poner(t, tBomba, { x: 360, y: 590, r0: 60, r1: 245, dur: 0.42, col: PAL.rojo });
    o.chispas.poner(t, tBomba, { origen: { x: 360, y: 590 }, vel: [160, 380], ang: [0, Math.PI * 2], g: 480, vida: 0.65, giro: 350, semilla: 1818 });
  },
});
