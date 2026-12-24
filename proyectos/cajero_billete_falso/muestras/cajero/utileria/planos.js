// Gancho con el dibujo del video del cajero. Un corte por idea: sale, lo estrena, descubre que es falso, lo entrega, se queda sin nada.
import {
  crear, mezclar, g, mz, sv, golpe, parpadea, temblor, actor, cuerpo, primerPlano, calleNoche, pared, farol, brillo, calido, borroso,
  cajeroDePie, panelRanura, enRanura, rect, txt, txtDecorado, centro, K, lin, caido, llevar, sostiene, fondoFijo,
} from '@libreria/personajes2d/index.js';

const senor = crear({ base: 'hombre', nombre: 'senor' });
const cajera = crear({ base: 'mujer', nombre: 'cajera', peinado: 'mono', lentes: false, colores: { ropa: '#3446E8', ropaOsc: '#1E2A9C', puno: '#2A38C4' } });

/* Billete inventado (180 × 84, como el de la librería): sin país, sin moneda y sin retrato.
   Lo falso se ve en el papel: número corrido, borde torcido y tinta que chorrea. `sello` 0..1 estampa FALSO. */
const falso = (x, y, e, rot = 0, sello = 0) => g(x, y, e, `
  ${rect(-90, -42, 180, 84, K.verde, `rx="8" ${lin}`)}
  <g transform="rotate(-3)">${rect(-76, -30, 152, 60, 'none', `rx="5" stroke="${K.verdeOsc}" stroke-width="4"`)}</g>
  <circle r="23" fill="${K.verdeOsc}"/><circle cx="4" cy="3" r="23" fill="none" stroke="#F2552C" stroke-width="2" opacity=".7"/>
  ${txt('100', 0, 8, 22, K.verde, centro)}
  ${txtDecorado('100', -56, -12, 13, K.verdeOsc, centro)}${txtDecorado('10', 54, 24, 13, K.verdeOsc, centro)}
  <path d="M 46 -30 v 15 M 54 -30 v 27 M 62 -30 v 11 M -48 29 v 9" stroke="${K.verdeOsc}" stroke-width="5" stroke-linecap="round"/>
  ${sello > 0 ? g(0, 0, 1 + (1 - sello) * 1.2, rect(-66, -24, 132, 48, K.naranja, `rx="8" stroke="${K.blanco}" stroke-width="4"`) + txt('FALSO', 0, 13, 38, K.blanco, centro), -9, `opacity="${Math.min(1, sello * 2)}"`) : ''}`, rot);

/* Ventanilla: sala de oficina, rótulo, vidrio y mostrador. La empleada queda detrás; el cliente, a la izquierda. */
const sala = fondoFijo({ lugar: 'oficina', hora: 'dia', cosas: [] }, 0.35);
const rotulo = rect(330, 90, 350, 110, K.azul, `rx="14" ${lin}`) + txt('BANCO', 505, 168, 72, K.blanco, centro);
const vidrio = rect(352, 236, 340, 480, '#8FD3FF', 'opacity=".13"') + rect(340, 224, 364, 22, K.metalOsc, lin) + rect(340, 224, 18, 190, K.metalOsc, lin) + rect(686, 224, 18, 490, K.metalOsc, lin) + '<path d="M 560 262 L 480 470 M 610 262 L 560 392" stroke="#fff" stroke-width="9" opacity=".16" stroke-linecap="round"/>';
const mostrador = rect(322, 742, 460, 330, '#5B3B2A', lin) + rect(300, 704, 490, 46, '#B98452', `rx="8" ${lin}`) + rect(366, 790, 330, 210, '#6E4934', 'rx="10"');

const mira = { mano: { dir: [0.6, -0.5, 0.4], pulgar: [-0.3, -0.7, 0.6], cierre: 0.35 } };

export const PLANOS = {
  beat_01: [
    // El billete asoma por la ranura y la mano lo toma por el borde.
    { en: 'inicio', svg: (t) => {
      const sale = sv(t, 0, 0.42), llega = golpe(t, 0.1, 0.34), tira = sv(t, 0.62, 1.1), y = mz(330, 500, sale) + tira * 60;
      const papel = actor('billete', falso(360, y, 2.3, 0));
      return panelRanura(brillo(360, 420, 330, 0.5) + enRanura(sostiene(senor, papel, { x: 360, y: y + 40 + (1 - llega) * 620, medio: 200, e: 2.7, manos: [1] })), { nombre: 'cajero' });
    } },
    // De pie ante el cajero: contento con su billete.
    { en: 'acaba', svg: (t) => {
      const sube = sv(t, 0, 0.45);
      const con = { meta: [-92, -150, 96], polo: [-1, 0.5, -0.3], ...mira, objeto: { svg: falso(0, -30, 0.62, 90), agarre: 'pinza', plano: 'camara' } };
      const pose = { guinada: -28, brazos: [{ ...mezclar(caido(-1), con, mz(0.6, 1, sube)), objeto: con.objeto }, caido(1)], cabeza: { gira: -10, cabecea: 12, mx: -0.5, my: 0.5, ojo: parpadea(t, 0.7), boca: 'sonrisa' } };
      return calleNoche(860) + farol(500, -40, 300, 1080) + brillo(230, 430, 300) + cajeroDePie(196, 1000, 1.0, { etiqueta: 'Tu retiro', saldo: '100' }) + actor('senor', cuerpo(senor, pose, { x: 510, y: 1014, e: 1.06, t }));
    } },
    // Lo mira de cerca, y al oír «falso» se le cae la cara.
    { en: 'un', svg: (t, v) => {
      const f = v.s('falso'), susto = golpe(t, f, 0.25), s = sv(t, f, f + 0.16);
      return borroso(pared, 14) + brillo(360, 900, 560) + primerPlano(senor, { cabecea: mz(12, -3, s), my: mz(0.75, 0.1, s), ojo: mz(0.85, 1.35, susto) * parpadea(t, 0.25), ceja: s, boca: ['calma', 'abierta', s], sudor: s, luz: 0.8 }, { y: 345 - 14 * susto, e: 2.17, giro: mz(-4, 2, s), nombre: 'senor' })
        + sostiene(senor, actor('billete', falso(360 + temblor(t, 3) * s, 710, 2.5, mz(-3, 0, s), sv(t, f, f + 0.14))), { x: 360, y: 730, medio: 216, e: 2.2 });
    } },
    // Ventanilla: el billete pasa de su mano a la de la empleada.
    { en: 'Si', svg: (t, v) => {
      const a = v.s('entregas'), da = sv(t, 0, a + 0.1), toma = sv(t, a - 0.1, a + 0.3), suelta = a + 0.42, tras = t >= suelta, lleva = sv(t, suelta, suelta + 0.6);
      const objeto = (r, k = 1) => ({ svg: falso(r * 64 * k, 0, 0.74 * k, 0, 1), agarre: 'pinza', plano: 'camara' });
      const manoEl = { meta: [mz(70, 110, da), mz(-96, -128, da), 60], mundo: true, polo: [-0.2, 1, -0.4], mano: { dir: [1, -0.05, 0.1], pulgar: [0, -1, 0.3], cierre: 0.3 } };
      const manoElla = { meta: [mz(-80, -46, toma) + 16 * lleva, mz(-90, -210, toma) + 34 * lleva, 60], mundo: true, polo: [0.2, 1, -0.4], mano: { dir: [-1, -0.05, 0.1], pulgar: [0, -1, 0.3], cierre: 0.3 } };
      const el = tras ? mezclar(manoEl, { ...manoEl, meta: [84, -70, 60] }, sv(t, suelta + 0.1, suelta + 0.6)) : { ...manoEl, objeto: objeto(1) };
      const ella = tras ? { ...manoElla, objeto: objeto(-1, 1.13) } : manoElla;
      return sala + rotulo + calido(520, 420, 340, 0.5)
        + actor('cajera', cuerpo(cajera, { guinada: -52, brazos: [ella, caido(1)], cabeza: { gira: 6, cabecea: 8, mx: -0.4, my: 0.4, ojo: parpadea(t, 0.9), boca: 'seria' } }, { x: 556, y: 1030, e: 0.92, t, fase: 2, sombra: false }))
        + vidrio + mostrador
        + actor('senor', cuerpo(senor, { guinada: 52, brazos: [caido(-1), el], cabeza: { gira: -8, cabecea: 6, mx: 0.5, my: 0.3, ojo: parpadea(t, 1.3), ceja: 0.7, boca: 'seria' } }, { x: 196, y: 1016, e: 1.04, t }));
    } },
    // Manos vacías.
    { en: 'puedes', svg: (t, v) => {
      const p = sv(t, 0, 0.35), cae = sv(t, v.s('perder'), v.s('perder') + 0.5);
      const palma = (l) => ({ meta: [l * mz(120, 104, cae), mz(-150, -112, cae), 92], polo: [l, 0.7, -0.2], mano: { dir: [l * 0.92, -0.12, 0.4], pulgar: [l * 0.2, -0.6, -0.75], cierre: 0.12, abre: 0.6 } });
      return borroso(sala + rotulo, 6) + actor('senor', cuerpo(senor, { guinada: 0, incl: 5 * cae, brazos: [-1, 1].map((l) => llevar(l, caido(l), palma(l), p)), cabeza: { cabecea: mz(0, 14, cae), my: mz(0.1, 0.7, cae), ojo: mz(1.15, 0.9, cae) * parpadea(t, 0.6), ceja: 1, boca: ['abierta', 'seria', cae], sudor: 1 } }, { x: 360, y: 1440, e: 1.65, t }));
    } },
  ],
};
