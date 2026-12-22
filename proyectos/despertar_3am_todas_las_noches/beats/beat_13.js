// Beat 13 — El alcohol engaña: copa entrando con oleaje líquido → inclinación crítica, tachón y doble onda roja.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  evaluarArcoOrganico,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearOndaChoque2D,
  crearTrazoAnimado,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearCocinaNocturna, crearCopaVinoCine, crearPlacaDiegetica } from '../utileria/escenarioSuenoCine.js';
import { crearFondoLaboratorioSueno } from '../utileria/infografiaSueno.js';

export const beat13 = componerEscenaCine({
  numero: 13,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X8', color: '#4D2345', colorSecundario: '#D94E41', dir: 'der' },
    sale: { tipo: 'X7', color: '#FFD57E', foco: [200, 480] },
  },
  planos: [
    {
      id: 'b13_pm_copa_calma',
      tipo: 'PM',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.48,
      atmosfera: { emocion: 'calle_atardecer', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'dolly', zoom: [1.0, 1.11], orig: [360, 580] },
      construir({ capas }) {
        const cocina = crearCocinaNocturna(capas, { id: 'b13-c1', emocion: 'calle_atardecer', conReloj: true });
        const copa = crearCopaVinoCine(capas.heroe, { id: 'b13-cp' });
        const badge = crearPlacaDiegetica(capas.heroe, '1.ª MITAD: SUEÑO RÁPIDO', { id: 'b13-b1', fondo: '#1B2D47', color: '#D9EFFF', borde: '#7CC6FE', ancho: 410, alto: 58, fs: 23 });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.48, id: 'b13-p1-lk' });
        return { cocina, copa, badge };
      },
      render(o, t, p) {
        o.cocina.fijarHoraReloj(mezcla(290, 360, p), t);
        const ar = evaluarArcoOrganico(tramo(p, 0, 0.36, ease.out), { x: 160, y: 610 }, { x: 360, y: 610 }, { alturaArco: 55, inclinacionMax: 10 });
        o.copa.poner({
          x: ar.x, y: ar.y, s: mezcla(0.92, 1.14, ease.out(tramo(p, 0, 0.38))),
          r: mezcla(10, -4, ease.inOut(p)), colorLiquido: '#7D2E5C', oleaje: Math.sin(t * 4.2) * 0.85,
        });
        const pw = evaluarAccionConPeso(tramo(p, 0.08, 0.42));
        o.badge.poner({ x: 360, y: mezcla(210, 265, pw.q), s: mezcla(0.86, 1, pw.q), op: 1 });
      },
    },
    {
      id: 'b13_hol_rompe',
      tipo: 'PD',
      desde: ({ duracion }) => duracion * 0.48,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe' },
      camara: { modo: 'holandes', angulo: [-2.8, 1.8], zoom: [1.0, 1.18], orig: [360, 560], sacudidas: [{ t: 0.2, amp: 16, dur: 0.3 }] },
      construir({ capas, ctx, paleta }) {
        const lab = crearFondoLaboratorioSueno(capas, { id: 'b13-l2', emocion: 'alerta_critica', acento: '#FF6B5B', paleta });
        const copa = crearCopaVinoCine(capas.heroe, { id: 'b13-cp2' });
        const tach = crearTrazoAnimado(capas.heroe, { tipo: 'tachon', x: 360, y: 540, ancho: 210, alto: 200, color: '#FF6B5B', grosor: 12, id: 'b13-tx' });
        const on1 = crearOndaChoque2D(capas.heroe, { color: '#FF6B5B', radioMax: 290, grosorBase: 12, id: 'b13-on1' });
        const on2 = crearOndaChoque2D(capas.heroe, { color: '#FFD27D', radioMax: 350, grosorBase: 8, id: 'b13-on2' });
        const badge = crearPlacaDiegetica(capas.heroe, '2.ª MITAD: TE DESPIERTA', { id: 'b13-b2', fondo: '#7A1F2B', color: '#FFF8F0', borde: '#FF8A8A', ancho: 410, alto: 58, fs: 23 });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.65, id: 'b13-p2-lk' });
        return { lab, copa, tach, on1, on2, badge, fx };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        const tilt = mezcla(-4, -22, ease.back(tramo(p, 0, 0.45)));
        o.copa.poner({ x: 360, y: 540, s: 1.18, r: tilt, colorLiquido: '#C02A3A', oleaje: Math.sin(t * 9) * 1.4 });
        o.tach.actualizar(tramo(p, 0.16, 0.52, ease.out));
        o.on1.actualizar(t, 0.25, { x: 360, y: 540, duracion: 0.65 });
        o.on2.actualizar(t, 0.9, { x: 360, y: 540, duracion: 0.78 });
        o.badge.poner({ x: 360, y: 265, s: mezcla(0.86, 1, tramo(p, 0.08, 0.34, ease.back)), op: 1 });
        o.fx.flash(tramo(p, 0.04, 0.18, ease.out), { inicio: 0.05, duracion: 0.75, opacidadMax: 0.15 });
      },
    },
  ],
});
