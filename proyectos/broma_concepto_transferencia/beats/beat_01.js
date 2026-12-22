import {
  tramo,
  ease,
  mezcla,
  componerEscenaCine,
  crearEscenarioExteriorBanco,
  crearPersonajeCine,
  crearOndaChoque2D,
  crearDestelloEstrella,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearAppBancoCelular } from '../utileria/appBancoSVG.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

// BEAT 01 — Gancho: broma en la transferencia frente al banco → alerta roja inmediata
export const beat01 = componerEscenaCine({
  numero: 1,
  anclas: ANCLAS,
  subtitulos: true,
  transicion: false,
  atmosfera: { emocion: 'alerta_critica', dof: 'heroe', rayosLuz: true },
  planos: [
    // PLANO 1 (PG Exterior banco): protagonista caminando confiado frente al banco
    {
      id: 'pg_calle_banco',
      tipo: 'PG',
      desde: 0.0,
      hasta: 3.1,
      camara: { modo: 'dolly', zoom: [1.0, 1.12], y: [0, -14], orig: [360, 560] },
      construir({ capas }) {
        const escenario = crearEscenarioExteriorBanco(capas, { rotulo: 'BANCO' });
        const peaton = crearPersonajeCine(capas.medio, {
          id: 'b1_peaton',
          x: 610,
          y: 830,
          escala: 0.72,
          mirar: -1,
          camisa: '#2B8A6E',
          pelo: '#1C222D',
        });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b1_prota',
          x: 215,
          y: 835,
          escala: 0.96,
          mirar: 1,
          rol: 'casual',
          camisa: '#2D6CDF',
          pelo: '#231A16',
          expresionInicial: 'neutral',
        });
        const cel = crearAppBancoCelular(capas.heroe, {
          estado: 'normal',
          encabezado: 'BANCO MÓVIL',
          monto: '$45.00',
          concepto: '"Para drogas jaja"',
          boton: 'ENVIAR AHORA',
        });
        return { escenario, peaton, prota, cel };
      },
      render(o, t, p) {
        o.escenario.animarAmbiente(t);
        o.peaton.poner({ x: mezcla(625, 435, p), y: 832 });
        o.peaton.caminar(t, { velocidad: 7.2, amplitud: 22 });

        const px = mezcla(195, 310, ease.inOut(p));
        o.prota.poner({ x: px, y: 838, escala: mezcla(0.94, 1.0, p) });
        o.prota.caminar(t, { velocidad: 7.5, amplitud: 22 });
        // Celular limpio flotando en viñeta lateral clara (sin tapar la cara del personaje)
        o.cel.poner({ x: 520, y: 545 + Math.sin(t * 2.5) * 6, s: 0.68, r: -3 });
      },
    },

    // PLANO 2 (PM Impacto): celular muestra CUENTA BLOQUEADA y protagonista reacciona en shock
    {
      id: 'pm_alerta_roja',
      tipo: 'PM',
      desde: 3.1,
      hasta: 6.95,
      camara: {
        modo: 'camaraEnMano',
        intensidad: 4.0,
        zoom: [1.02, 1.14],
        orig: [360, 580],
        sacudidas: [{ t: 0.3, amp: 16, dur: 0.28 }],
      },
      construir({ capas, ctx }) {
        const fx = crearFXPantalla(null, { ctx });
        const escenario = crearEscenarioExteriorBanco(capas, { rotulo: 'BANCO' });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b1_prota_pm',
          x: 215,
          y: 860,
          escala: 1.38,
          mirar: 1,
          rol: 'casual',
          camisa: '#2D6CDF',
          pelo: '#231A16',
          expresionInicial: 'sorpresa',
        });
        const cel = crearAppBancoCelular(capas.heroe, {
          estado: 'alerta',
          encabezado: 'CUENTA BLOQUEADA',
          monto: '$45.00',
          concepto: 'ALERTA DE FILTRO',
          boton: 'EN REVISIÓN',
        });
        const onda = crearOndaChoque2D(capas.frente, { x: 485, y: 535, color: '#EF4444', radioMax: 240 });
        const destello = crearDestelloEstrella(capas.frente, { x: 485, y: 420, color: '#FACC15' });
        return { fx, escenario, prota, cel, onda, destello };
      },
      render(o, t, p) {
        o.fx.flash(p, { inicio: 0.08, duracion: 0.1, color: '#EF4444' });
        o.fx.lineasImpacto(p, { inicio: 0.08, duracion: 0.25 });
        o.escenario.animarAmbiente(t);
        const qPop = tramo(t, 0.0, 0.35, ease.back);
        o.prota.poner({ x: mezcla(208, 222, p), y: 860, escala: 1.38 });
        o.prota.reaccionar(t, { expresion: t > 0.3 ? 'shock' : 'sorpresa', tInicio: 0.12 });

        o.cel.poner({
          x: 490,
          y: mezcla(600, 535, qPop) + Math.sin(t * 2.8) * 6,
          s: mezcla(0.84, 1.06, qPop),
          r: mezcla(4, -3, p),
        });
        o.onda.actualizar?.(tramo(t, 0.25, 1.15));
        o.destello.actualizar?.(t);
      },
    },
  ],
});
