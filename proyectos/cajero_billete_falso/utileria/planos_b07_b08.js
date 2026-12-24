// Tomas 25 a 32 · beats 7 y 8: el dilema, la tienda, la multa y la cárcel (lo que podría pasar).
import { mz, sv, ida, golpe, parpadea, temblor, actor, cuerpo, primerPlano, caminar, brillo, calido, borroso, cam, g, rect, elipse, txt, centro, K, lin, cajeroDePie } from '@libreria/personajes2d/index.js';
import { senor, tendero } from './elenco.js';
import { billeteK, multa, barrotes, BARRAS } from './piezas.js';
import { cieloBanco, fachada, tienda, mostrador, sueloPublico, registradora, frasco, placaFaro, mesaArriba } from './lugares.js';
import { abraza, deLado } from './manos.js';
import { pose, manoEn, colocar, pulgarEncima, brazoEncima, VACIA, reposo, muestra, pasar, tiendeCerca, manoAbierta, agarraBarra } from './poses.js';

/** Fachada de la tienda: toldo, puerta y vitrina. x = centro, y = suelo. */
const tiendaCalle = (x, y) => rect(x - 260, y - 640, 520, 640, '#C9695A', lin) + rect(x - 260, y - 660, 520, 34, '#8F4438', lin) + rect(x - 150, y - 588, 300, 84, K.papel, `rx="12" ${lin}`) + txt('TIENDA', x, y - 528, 62, K.renglon, centro)
  + rect(x - 150, y - 340, 150, 250, '#FFE2A0', lin) + rect(x + 20, y - 340, 130, 340, '#5B3B2A', lin) + rect(x + 36, y - 322, 98, 180, '#FFE2A0', lin) + `<circle cx="${x + 132}" cy="${y - 150}" r="8" fill="${K.ambar}"/>` + [[-136, 60, K.verde], [-92, 84, K.naranja], [-48, 66, K.azul]].map(([d, h, c]) => rect(x + d, y - 92 - h, 34, h, c, `rx="6" ${lin}`)).join('')
  + Array.from({ length: 6 }, (_, i) => `<path d="M ${x - 186 + i * 62} ${y - 440} h 62 v 84 a 31 26 0 0 1 -62 0 Z" fill="${i % 2 ? K.blanco : K.verde}" ${lin}/>`).join('');
const paso = (c) => ({ ...c, cabeza: { ...(c.cabeza || {}) } });

/** La celda, vista desde fuera: ladrillos, ventanuco y suelo. */
const celda = rect(-60, -60, 840, 1060, '#232B50') + [80, 200, 320, 440, 560, 680, 800].map((y, i) => `<path d="M -60 ${y} H 780 M ${100 + (i % 2) * 120} ${y} v 120 M ${340 + (i % 2) * 120} ${y} v 120 M ${580 + (i % 2) * 120} ${y} v 120" stroke="#1A2142" stroke-width="7"/>`).join('') + rect(276, 90, 168, 96, '#0B0E1E', lin) + rect(-60, 920, 840, 480, '#3A4468', `${lin} data-vc-superficie="suelo"`);

export default {
  beat_07: [
    { n: 25, titulo: '¿Banco o tienda?', foto: ['entregan', 0.2], en: 'inicio', svg: (t, v) => {
      const a = Math.min(1, golpe(t, 0, 0.4)), f = 0.804 + (t - v.s('entregan') - 0.2) * 0.55; // empieza a media zancada: en la zancada abierta las dos manos se juntaban ante el vientre
      const izq = cieloBanco + rect(-60, 600, 840, 800, '#B8BDCB') + actor('banco', g(-22, 84, 0.54, fachada())) + cuerpo(senor, paso(caminar(f, { guinada: -38 })), { x: 200 - t * 20, y: 1000, e: 0.82 });
      const der = rect(-60, -60, 840, 1400, '#F2A65A') + rect(-60, -60, 840, 500, '#E97F5B', 'opacity=".45"') + rect(-60, 690, 840, 700, '#8C6A78') + tiendaCalle(545, 700) + cuerpo(senor, paso({ ...caminar(f + 0.5, { guinada: 38 }), cabeza: { gira: -16, mx: -0.4, ceja: 0.7, boca: 'seria', sudor: 0.6 } }), { x: 530 + t * 20, y: 1000, e: 0.82 });
      return `<clipPath id="cbfIzq"><path d="M -60 -60 H 372 L 348 1340 H -60 Z"/></clipPath><clipPath id="cbfDer"><path d="M 372 -60 H 780 V 1340 H 348 Z"/></clipPath><g clip-path="url(#cbfIzq)">${g(-(1 - a) * 300, 0, 1, actor('senor', izq))}</g><g clip-path="url(#cbfDer)">${g((1 - a) * 300, 0, 1, der)}</g><path d="M 372 -60 L 348 1340" stroke="${K.blanco}" stroke-width="14"/>`;
    } },
    { n: 26, titulo: 'Hizo lo correcto y perdió', foto: ['recuperen', 0.1], en: 'aunque', svg: (t, v) => {
      // Camina, se detiene en «nunca» para mirar atrás y con «dinero» se va, cada vez más pequeño. La zancada también se detiene.
      const n = v.s('nunca'), alto = n + 0.08, sigue = v.s('dinero') - 0.3, u = Math.max(0, t - sigue), para = ida(t, n, n + 0.2, sigue - 0.05, sigue + 0.2);
      const fase = 0.784 * (1 - (1 - Math.min(1, t / alto)) ** 1.35) + 0.95 * u * Math.min(1, u / 0.3), p = 0.514 * (1 - (1 - Math.min(1, t / alto)) ** 1.35) + 0.72 * u * Math.min(1, u / 0.3), x = 330 + 230 * Math.min(p, 0.514) + 90 * Math.max(0, p - 0.514), y = mz(1050, 1000, p), e = mz(1.0, 0.7, p);
      return cieloBanco + rect(-60, 600, 840, 800, '#B8BDCB') + actor('banco', g(-40, 60, 0.74, fachada({ luz: 0.4 }))) + rect(-60, -60, 840, 1400, '#5A3A7A', 'opacity=".34"') + rect(-60, 600, 840, 900, '#E9875B', 'opacity=".14"')
        + `<path d="M ${x - 20} ${y - 6} L ${x - 420} ${y + 60} L ${x - 380} ${y + 110} L ${x + 30} ${y + 8} Z" fill="#1A1430" opacity=".4"/>` + actor('senor', cuerpo(senor, pose(senor, { ...caminar(fase, { guinada: 62 }), incl: 10, cabeza: { cabecea: mz(27, 10, para), gira: -70 * para, my: 0.8, ceja: 1, boca: 'seria' } }, reposo(-1, 62), reposo(1, 62), t), { x, y, e }));
    } },
    { n: 27, titulo: 'Lo esconde entre otros', foto: ['pasan', 0.32], en: 'Otros', svg: (t, v) => {
      // El tendero atiende detrás del mostrador, con los estantes a su espalda; él está delante y mira hacia otro lado.
      const d = sv(t, v.s('pasan') - 0.1, v.s('pasan') + 0.35), mira = sv(t, v.s('pasan') - 0.1, v.s('pasan') + 0.1), bx = mz(254, 296, d), by = mz(648, 634, d);
      // Primero mira los billetes: el número del falso se enciende un instante y él lo mete entre los otros dos; luego los empuja, aparta la cara y el tendero alarga la mano.
      const mete = 1 - sv(t, 0.4, 0.74), delata = ida(t, 0.06, 0.24, 0.56, 0.7), toma = sv(t, v.s('pasan') + 0.36, v.s('tienda') + 0.22);
      const p = pose(senor, { guinada: 34, incl: 3, cabeza: { gira: mz(4, -40, mira), cabecea: mz(12, 3, mira), mx: mz(0.45, -0.85, mira), my: mz(0.8, 0.2, mira), ojo: 1.05 * parpadea(t, 0.2), ceja: 0.9, boca: 'seria', sudor: mz(0.35, 1, mira) } }, reposo(-1, 34), { ...tiendeCerca(1), objeto: VACIA }, t), c = colocar(senor, p, { x: 0, y: 1000, e: 1.08 }, 1, bx, by);
      const pt = pose(tendero, { guinada: -30, cabeza: { cabecea: 10, mx: -0.5, my: 0.6, ojo: parpadea(t, 0.7), ceja: 0.3, boca: 'sonrisa' } }, manoAbierta(-1), reposo(1, -30), t, 2), ct = colocar(tendero, pt, { x: 0, y: 1000, e: 1.14, sombra: false }, -1, 496 - 46 * toma, 668);
      return tienda + rect(-60, -60, 840, 1400, '#0A0E26', 'opacity=".22"') + actor('tendero', cuerpo(tendero, pt, ct)) + mostrador(716) + sueloPublico(1080) + frasco(664, 722, 0.86) + actor('senor', cuerpo(senor, p, c))
        + actor('billete', billeteK(bx + 62, by + 16, 0.84, 24, { numero: 'F2 716 904' }) + billeteK(bx + 66 + 74 * mete, by + 2 - 26 * mete, 0.84, 7 - 14 * mete, { enciende: delata }) + billeteK(bx + 64, by - 12, 0.84, -10, { numero: 'R5 093 662' })) + pulgarEncima(senor, p, c, 1);
    } },
    { n: 28, titulo: 'Quien pierde tiene cara', foto: ['tendero', 0.2], en: 'para', svg: (t, v) => {
      const m = sv(t, v.s('pierda') - 0.05, v.s('pierda') + 0.35), arriba = sv(t, v.s('tendero') - 0.05, v.s('tendero') + 0.2), c = { x: 500, y: 1500, e: 1.9, sombra: false };
      // Entra mirando al cliente, con confianza; baja los ojos al billete, se le apaga la sonrisa y al final la mano también cede.
      const ve = sv(t, 0.14, 0.4), cede = sv(t, v.s('tendero') + 0.24, v.s('tendero') + 0.66), alta = muestra(-1), mano = pasar(alta, { ...alta, ante: [-0.62, -0.44, 0.44], mano: { ...alta.mano, dir: [-0.32, -0.84, 0.3] } }, cede);
      const p = pose(tendero, { guinada: -8, cabeza: { gira: mz(mz(-16, -10, ve), 4, arriba), cabecea: mz(mz(0, 12, ve), 2, arriba) + 6 * cede, mx: mz(mz(-0.5, -0.6, ve), 0, arriba), my: mz(mz(0, 0.7, ve), -0.05, arriba), ojo: mz(1, 1.12, m) * parpadea(t, 0.26), ceja: mz(0.2, 1, m), boca: ['sonrisa', 'seria', m] } }, { ...mano, objeto: VACIA }, reposo(1, -8), t), [x, y] = manoEn(tendero, p, c, -1);
      return borroso(tienda, 6) + calido(360, 300, 460, 0.5 * (1 - m)) + actor('tendero', cuerpo(tendero, p, c)) + actor('billete', billeteK(x, y - 58, 1.7, -5)) + pulgarEncima(tendero, p, c, -1);
    } },
  ],
  beat_08: [
    { n: 29, titulo: 'Ahora el daño lo hace él', foto: 0.75, en: 'inicio', svg: (t, v) => {
      // El tendero alarga la mano y agarra. Tira en «gastarlo» y otra vez al final; él no lo suelta y el billete vuelve.
      const g1 = v.s('gastarlo'), llega = golpe(t, 0, 0.26), jala = ida(t, g1 - 0.02, g1 + 0.1, g1 + 0.16, g1 + 0.32), otra = ida(t, 0.82, 0.93, 1.0, 1.16), x = 353.3 - 40 * jala - 52 * otra + temblor(t, 2) * (1 + 1.5 * (jala + otra)), rot = 3 - 5 * jala - 6 * otra;
      return cam(mesaArriba('#B98452', '#A37142') + g(110, 250, 1.5, monedas) + g(610, 690, 1.3, monedas) + abraza(tendero, deLado(-1, { abre: 0.2 + 0.4 * (1 - Math.min(1, llega)) }), x - 196 - 300 * (1 - llega), 446, 2.9, abraza(senor, deLado(1), x + 196, 456, 2.9, actor('billete', billeteK(x, 440, 2.45, rot)))), 1 + 0.07 * sv(t, 0.8, 1.2), 360, 440);
    } },
    { n: 30, titulo: 'Sabe que es delito', foto: ['delito', 0.3], en: 'sabes', svg: (t, v) => {
      const d = sv(t, v.s('delito') - 0.05, v.s('delito') + 0.15), k = 0.5 + 0.5 * Math.sin((t - v.s('delito')) * 11 + 1.2), gira = sv(t, 0, 0.5), suda = sv(t, v.s('falso'), v.s('delito')), vuelve = sv(t, v.s('delito') + 0.36, v.s('delito') + 0.56); // con las luces encima, los ojos vuelven a nosotros
      return borroso(tienda, 14) + rect(-60, -60, 840, 1400, '#060818', `opacity="${(0.25 + 0.35 * d).toFixed(2)}"`) + primerPlano(senor, { gira: -34 * gira, cabecea: 7, mx: -0.7 * gira + 1.1 * vuelve, my: 0.35 - 0.3 * vuelve, ojo: mz(0.95, 1.2, d) * parpadea(t, 0.3, v.s('delito') + 0.42), ceja: 1, boca: ['seria', 'dientes', d * 0.7], sudor: mz(0.25, 1, suda), luz: 0.2 }, { x: 370, y: 420, e: mz(2.42, 2.6, sv(t, 0, v.s('delito') + 0.15)), giro: -3, nombre: 'senor' })
        + `<radialGradient id="cbfRojo"><stop offset="0" stop-color="#FF2F2F" stop-opacity=".8"/><stop offset="1" stop-color="#FF2F2F" stop-opacity="0"/></radialGradient>` + elipse(mz(760, 30, sv(t, v.s('delito') - 0.05, v.s('delito') + 0.24)), 420, 430, 640, 'url(#cbfRojo)', `opacity="${(d * (0.45 + 0.55 * k)).toFixed(2)}"`) + `<radialGradient id="cbfAzul"><stop offset="0" stop-color="#3E6BFF" stop-opacity=".75"/><stop offset="1" stop-color="#3E6BFF" stop-opacity="0"/></radialGradient>` + elipse(700, 420, 400, 620, 'url(#cbfAzul)', `opacity="${(d * (1 - 0.45 * k)).toFixed(2)}"`);
    } },
    { n: 31, titulo: 'La multa se vuelve reja', foto: ['multa', 0.35], foto2: ['cárcel', 0.32], titulo2: 'Los renglones, barrotes', en: 'Puedes', svg: (t, v) => {
      const cae = golpe(t, -0.12, 0.42), mece = 5 * Math.sin(t * 11) * (1 - sv(t, 0.1, 0.95)), s = sv(t, v.s('multa') - 0.05, v.s('multa') + 0.12), p = sv(t, v.s('o'), v.s('cárcel') + 0.3);
      return rect(-60, -60, 840, 1400, '#1A2142') + (p > 0.55 ? `<g opacity="${sv(p, 0.55, 0.9).toFixed(2)}">${celda}</g>` : '') + brillo(360, 380, 480, 0.6) + `<g transform="rotate(${mece.toFixed(2)} 360 60)">${g(0, (1 - cae) * -700, 1, actor('multa', multa(p, { sello: s })))}</g>`;
    } },
    { n: 32, titulo: 'Engañado y tras la reja', foto: ['engañaran', 0.25], en: 'aunque', svg: (t, v) => {
      // La cara queda en el hueco ancho de la reja; cada puño rodea uno de los dos barrotes de ese hueco.
      const b = sv(t, v.s('primero'), v.s('primero') + 0.4), en = v.s('engañaran'), par = t < en - 0.04 ? 0.35 : 0.75 + 0.25 * Math.sin((t - en) * 12), tira = ida(t, 0.02, 0.14, 0.18, 0.32) + ida(t, 0.32, 0.42, 0.46, 0.6), sacude = 11 * Math.sin(t * 38) * tira, xs = BARRAS.map((x, i) => (i === 2 || i === 3 ? x + sacude : x)); // tira dos veces y los dos barrotes vibran en sus puños
      const p = pose(senor, { guinada: 0, incl: 3 * b + 20 * tira, cabeza: { cabecea: mz(-2, 18, b) + 9 * tira, mx: mz(0, 0.4, sv(t, en - 0.05, en + 0.15)) * (1 - b), my: mz(0.2, 0.9, b), ojo: parpadea(t, v.s('primero') + 0.2) * (1 - 0.55 * Math.min(1, tira)), ceja: mz(1, -0.6, Math.min(1, tira)), boca: ['seria', 'dientes', Math.min(1, tira)] } }, agarraBarra(-1, ''), agarraBarra(1, ''), t);
      const c0 = { x: 360, y: 1140, e: 1.2 }, abre = manoEn(senor, p, c0, 1, 'puno')[0] - manoEn(senor, p, c0, -1, 'puno')[0], c = colocar(senor, p, { ...c0, e: 1.2 * 220 / abre }, -1, xs[2], 640, 'puno');
      return celda + brillo(664, 720, 200, par) + actor('senor', cuerpo(senor, p, c)) + barrotes(xs)
        + brazoEncima('cbfPunoI', senor, p, c, -1, { desde: 1.3, radio: 24, dedos: 50 }) + brazoEncima('cbfPunoD', senor, p, c, 1, { desde: 1.3, radio: 24, dedos: 50 })
        + actor('cajero', cajeroDePie(664, 1000, 0.46, { etiqueta: 'Gracias', saldo: '100', lejos: true }) + placaFaro(664, 612, 0.44, par));
    } },
  ],
};
const monedas = `<g><ellipse cx="6" cy="10" rx="36" ry="34" fill="#05060D" opacity=".3"/><circle r="34" fill="${K.ambar}" ${lin}/><circle r="23" fill="none" stroke="${K.ambarOsc}" stroke-width="5"/></g>${g(54, 30, 0.8, `<circle r="34" fill="${K.ambar}" ${lin}/><circle r="23" fill="none" stroke="${K.ambarOsc}" stroke-width="5"/>`)}`;
