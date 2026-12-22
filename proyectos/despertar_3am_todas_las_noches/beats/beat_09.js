// Beat 09 — Luz azul y cuentas: rayos de luz volando del celular drenando melatonina con gotas → cuentas mentales.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  asegurarSVG,
  svgEl,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearGloboDialogo2D,
  crearPersonajeCine,
  crearOndaChoque2D,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearCelularLuzAzulCine, PROTA_CONFIG } from '../utileria/escenarioSuenoCine.js';
import { crearFondoLaboratorioSueno, crearMedidorMelatoninaCine } from '../utileria/infografiaSueno.js';

export const beat09 = componerEscenaCine({
  numero: 9,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#56CCF2', foco: [400, 500] },
    sale: { tipo: 'X8', color: '#1B2845', colorSecundario: '#D95D39', dir: 'izq' },
  },
  planos: [
    {
      id: 'b9_pm_melatonina',
      tipo: 'PM',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.54,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'pushIn', zoom: [1.0, 1.1], orig: [360, 515] },
      construir({ capas, paleta }) {
        const lab = crearFondoLaboratorioSueno(capas, { id: 'b9-lab1', emocion: 'nocturno_cine', acento: '#56CCF2', paleta });
        const cel = crearCelularLuzAzulCine(capas.heroe, { id: 'b9-cel', hora: '03:15', restante: 'LUZ AZUL', modo: 'azul' });
        const mel = crearMedidorMelatoninaCine(capas.heroe, { id: 'b9-mel' });
        // Fotones de luz azul cruzando desde el teléfono hacia el medidor
        const svgF = asegurarSVG(capas.heroe, 'b9-fot');
        const fotones = [0, 1, 2, 3].map((i) => ({
          el: svgEl('circle', { cx: 310, cy: 455 + i * 32, r: 9, fill: '#72DDF7', opacity: 0 }, svgF),
          y: 455 + i * 32,
          fase: i * 0.14,
        }));
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.62, id: 'b9-p1-lk' });
        return { lab, cel, mel, fotones };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        o.cel.poner({
          x: mezcla(180, 222, ease.out(tramo(p, 0, 0.32))),
          y: 505, s: 0.92, r: -4, brillo: 0.9,
          sweepX: tramo(p, 0.08, 0.9),
        });
        o.fotones.forEach((ft) => {
          const q = tramo(p, 0.1 + ft.fase, 0.56 + ft.fase, ease.inOut);
          ft.el.setAttribute('cx', mezcla(315, 455, q).toFixed(1));
          ft.el.setAttribute('cy', (ft.y + Math.sin(q * Math.PI) * -18).toFixed(1));
          ft.el.setAttribute('opacity', q > 0.02 && q < 0.98 ? '0.92' : '0');
        });
        const bajada = ease.inOut(tramo(p, 0.24, 0.9));
        o.mel.actualizar({
          px: 525, py: 505,
          esc: mezcla(0.9, 1.04, ease.out(tramo(p, 0, 0.28))),
          nivel: mezcla(0.94, 0.2, bajada),
          drenando: tramo(p, 0.22, 0.95),
          t,
        });
      },
    },
    {
      id: 'b9_pr_cuentas',
      tipo: 'PR',
      desde: ({ duracion }) => duracion * 0.54,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe' },
      camara: { modo: 'holandes', angulo: [-1.6, 2.5], zoom: [1.0, 1.14], orig: [360, 575] },
      construir({ capas, paleta }) {
        const lab = crearFondoLaboratorioSueno(capas, { id: 'b9-lab2', emocion: 'alerta_critica', acento: '#FF6B5B', paleta });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b9-pr', x: 145, y: 805, escala: 1.24, mirar: 1, ...PROTA_CONFIG, expresionInicial: 'incomodo',
        });
        const globo = crearGloboDialogo2D(capas.heroe, {
          texto: 'QUEDAN 3 H 45 M', ladoCola: 'izq', tipo: 'pensamiento',
          fondo: '#182238', colorTexto: '#FFF8F0', borde: '#FF6B5B', ancho: 320, alto: 92, fs: 26, id: 'b9-glo',
        });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#FF6B5B', radioMax: 220, grosorBase: 9, id: 'b9-on' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.65, id: 'b9-p2-lk' });
        return { lab, prota, globo, onda };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        const cam = tramo(p, 0, 0.36, ease.out);
        o.prota.poner({ x: mezcla(115, 248, cam), y: 805 });
        if (p < 0.36) o.prota.caminar(t, { velocidad: 8, amplitud: 22 });
        else o.prota.frustrarse(t, { tInicio: 0.9, semilla: 9 });
        const pw = evaluarAccionConPeso(tramo(p, 0.14, 0.52));
        o.globo.actualizar(pw.q, { x: 455, y: mezcla(455, 398, pw.q), escala: mezcla(0.82, 1.05, pw.q) });
        o.onda.actualizar(t, 0.85, { x: 455, y: 398, duracion: 0.72 });
      },
    },
  ],
});
