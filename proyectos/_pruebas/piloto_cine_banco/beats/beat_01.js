// Beat 01 piloto cinematográfico: 4 micro-planos por corte seco (PG → POV → PM pelea → PR reacción).
// Cero flechas, cero letreros See-Say: puesta en escena pura con `componerEscenaCine`.
import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioExteriorBanco,
  crearEscenarioSalaBanco,
  crearPersonajeCine,
  crearManosPOV,
  crearMultitudReaccion,
  crearFXGolpeCine,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat01 = componerEscenaCine({
  numero: 1,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  planos: [
    // PLANO 1 (PG Exterior): Edificio del banco, peatones pasando y protagonista entrando.
    {
      id: 'pg_exterior_banco',
      tipo: 'PG',
      desde: 0.0,
      hasta: 0.95,
      camara: { modo: 'dolly', zoom: [1.0, 1.12], y: [0, -18], orig: [360, 560] },
      construir({ capas }) {
        const escenario = crearEscenarioExteriorBanco(capas, { rotulo: 'BANCO' });
        const peaton1 = crearPersonajeCine(capas.medio, {
          id: 'peaton1',
          x: 110,
          y: 855,
          escala: 0.72,
          mirar: 1,
          camisa: '#D97736',
          pelo: '#2B1F1B',
        });
        const peaton2 = crearPersonajeCine(capas.medio, {
          id: 'peaton2',
          x: 615,
          y: 830,
          escala: 0.68,
          mirar: -1,
          camisa: '#2B8A6E',
          pelo: '#1C222D',
        });
        const protagonista = crearPersonajeCine(capas.heroe, {
          id: 'prota_ext',
          x: 205,
          y: 840,
          escala: 0.88,
          mirar: 1,
          camisa: '#2D6CDF',
          corbata: '#E74C3C',
          expresionInicial: 'molesto',
        });
        return { escenario, peaton1, peaton2, protagonista };
      },
      render(o, t, p) {
        o.escenario.animarAmbiente(t);
        // Peatones cruzando la vereda en direcciones opuestas
        o.peaton1.poner({ x: mezcla(85, 290, p), y: 860 });
        o.peaton1.caminar(t, { velocidad: 7.5, amplitud: 24 });
        o.peaton2.poner({ x: mezcla(635, 445, p), y: 830 });
        o.peaton2.caminar(t + 0.6, { velocidad: 7.0, amplitud: 22 });

        // Protagonista caminando decidido hacia la puerta del banco (achicándose por perspectiva)
        const px = mezcla(210, 360, ease.inOut(p));
        const py = mezcla(860, 725, ease.inOut(p));
        const esc = mezcla(0.92, 0.58, ease.inOut(p));
        o.protagonista.poner({ x: px, y: py, escala: esc, opacidad: 1 - tramo(p, 0.86, 1.0) * 0.35 });
        o.protagonista.caminar(t, { velocidad: 9.5, amplitud: 30 });
        o.escenario.abrirPuerta(tramo(p, 0.55, 0.95, ease.out));
      },
    },

    // PLANO 2 (POV Subjetivo): Entrando a la sala de atención del banco viendo fila y ventanillas.
    {
      id: 'pov_sala_banco',
      tipo: 'POV',
      desde: 0.95,
      hasta: 2.05,
      camara: { modo: 'povPaso', zoom: [1.0, 1.2], pasos: 3.4, amplitud: 11, orig: [360, 560] },
      construir({ capas }) {
        const sala = crearEscenarioSalaBanco(capas, { conCajeros: true, conPostesFila: true });
        // Clientes esperando en la sala (profundidad real)
        const cliente1 = crearPersonajeCine(capas.medio, {
          id: 'cli1',
          x: 245,
          y: 785,
          escala: 0.72,
          mirar: 1,
          camisa: '#8E44AD',
        });
        const cliente2 = crearPersonajeCine(capas.medio, {
          id: 'cli2',
          x: 475,
          y: 795,
          escala: 0.74,
          mirar: -1,
          camisa: '#D48C2E',
        });
        const responsable = crearPersonajeCine(capas.heroe, {
          id: 'resp_pov',
          x: 365,
          y: 765,
          escala: 0.82,
          mirar: -1,
          camisa: '#C0392B',
          corbata: '#1F2937',
          expresionInicial: 'molesto',
        });
        const manos = crearManosPOV(capas.frente, { manga: '#2D6CDF' });
        return { sala, cliente1, cliente2, responsable, manos };
      },
      render(o, t, p) {
        o.manos.animar(t, { modo: 'caminar' });
        o.cliente1.poner({ x: 245 + Math.sin(t * 2) * 3, y: 785 });
        o.cliente2.poner({ x: 475 - Math.sin(t * 2.2) * 3, y: 795 });
        // El responsable se acerca levemente conforme avanzamos en POV
        o.responsable.poner({ x: 365, y: mezcla(760, 785, p), escala: mezcla(0.8, 0.92, p) });
      },
    },

    // PLANO 3 (PM Acción / Pelea): Dos personas dándose golpes junto al mostrador + cámara en mano.
    {
      id: 'pm_pelea_golpes',
      tipo: 'PM',
      desde: 2.05,
      hasta: 3.45,
      camara: {
        modo: 'camaraEnMano',
        intensidad: 6,
        zoom: [1.05, 1.13],
        orig: [360, 620],
        sacudidas: [
          { t: 0.25, amp: 20, dur: 0.28 },
          { t: 1.2, amp: 24, dur: 0.28 },
        ],
      },
      construir({ capas }) {
        const sala = crearEscenarioSalaBanco(capas, { conCajeros: true, conPostesFila: false });
        const atacante = crearPersonajeCine(capas.heroe, {
          id: 'peleador_a',
          x: 255,
          y: 830,
          escala: 1.48,
          mirar: 1,
          camisa: '#2D6CDF',
          corbata: '#E74C3C',
          expresionInicial: 'furioso',
        });
        const rival = crearPersonajeCine(capas.heroe, {
          id: 'peleador_b',
          x: 470,
          y: 830,
          escala: 1.48,
          mirar: -1,
          camisa: '#C0392B',
          corbata: '#1F2937',
          expresionInicial: 'furioso',
        });
        const golpeFx = crearFXGolpeCine(capas.frente, { x: 392, y: 555, color: '#FFD43B' });
        return { sala, atacante, rival, golpeFx };
      },
      render(o, t) {
        const tImp = t < 0.8 ? 0.25 : 1.2;
        o.atacante.pelear(t, { rol: 'atacante', tImpacto: tImp });
        o.rival.pelear(t, { rol: 'rival', tImpacto: tImp });
        o.golpeFx.animar(t, tImp);
      },
    },

    // PLANO 4 (PR Reacción): Gente alrededor poniendo caras de shock, sorpresa e incomodidad.
    {
      id: 'pr_reaccion_gente',
      tipo: 'PR',
      desde: 3.45,
      hasta: 4.40,
      camara: { modo: 'pushIn', zoom: [1.02, 1.14], y: [0, -14], orig: [360, 560] },
      construir({ capas }) {
        const sala = crearEscenarioSalaBanco(capas, { conCajeros: false, conPostesFila: false });
        const multitud = crearMultitudReaccion(capas.heroe, { cantidad: 3 });
        return { sala, multitud };
      },
      render(o, t) {
        o.multitud.animar(t);
      },
    },
  ],
});
