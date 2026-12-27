// Beats 1 a 5: la costumbre de aguantarse. Menos cortes y planos sostenidos en los golpes.
import { crear, cuerpo, actor, cam, fondoFijo, sentar, mezclar, caminar, dedo, manoEscribe, borroso, sv, golpe, txt } from '@libreria/personajes2d/index.js';
import { empleado, jefe } from './elenco.js';
import { aguantarSentado, aguantarDePie } from './aguantar.js';
import { DEFS, vineta, bacteria, liquido, escritorio, portatil, papeles, cartel, relojPared, estrella, puertaBano, garrafon, silla } from './mobiliario.js';
import { nota, sobre, monitor, mes, botella, planta, vejigaFondo, mesita, compuerta, aparece } from './objetos.js';

const oficina = (hora, velo, extra = {}) => fondoFijo({ lugar: 'oficina', hora, camara: { horizonte: 500 }, cosas: [], ...extra }, velo);
const TARDE = oficina('atardecer', 0.32, { cosas: [{ tipo: 'estante', x: -1.5, z: 5.2 }] });
const PASILLO = oficina('atardecer', 0.42, { suelo: { tipo: 'cuarto', pared: '#5E6C9A', piso: '#3A4468' } });
const PASILLO_NOCHE = oficina('noche', 0.3, { suelo: { tipo: 'cuarto', pared: '#5E6C9A', piso: '#3A4468' } });
const SALA = oficina('atardecer', 0.45, { suelo: { tipo: 'cuarto', pared: '#4F6C78', piso: '#33454F' } });
const COCINETA = oficina('dia', 0.22, { suelo: { tipo: 'cuarto', pared: '#7FA39A', piso: '#4C6660' } });
const NEGRO = '<rect x="-60" y="-60" width="840" height="1400" fill="#0A0D1C"/>';
const cielo = (hora) => fondoFijo({ lugar: 'plaza', hora, cosas: [], suelo: 'plaza', ciudad: { z: 60, alto: 34, cantidad: 12, semilla: 4 }, camara: { horizonte: 900, alto: 12 } }, 0);
const CIELOS = [cielo('atardecer'), cielo('noche')];
const lienzo = (c) => DEFS + c + vineta;
const tiembla = (t, f, a) => Math.sin(t * f) * a;
const APURO = { boca: 'dientes', ceja: 1, sudor: 1, ojo: 1 };
const bano = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e}) translate(-500 -800)">${puertaBano(500, 370, 130, 430)}${cartel(565, 300, 'BAÑO', { w: 176, fondo: '#1F7A4D', tinta: '#F4FFE9', tam: 40 })}</g>`;
const mesaLarga = (y, h = 700) => `<rect x="-60" y="${y + 20}" width="840" height="${h}" fill="#4A2C1C"/><path d="M-60 ${y + 60}H780M150 ${y + 60}V1300M570 ${y + 60}V1300" stroke="#38200F" stroke-width="5"/><rect x="-60" y="${y}" width="840" height="30" fill="url(#emMesa)" stroke="#0B1020" stroke-width="5"/><rect x="-60" y="${y + 5}" width="840" height="5" fill="#D79A68" opacity=".7"/>`;

const COLEGAS = [
  { base: 'mujer', peinado: 'mono', colores: { ropa: '#6B7FA8', ropaOsc: '#495A80' } }, { base: 'hombre', peinado: 'fade', prenda: 'chaqueta', colores: { ropa: '#556277', ropaOsc: '#394457' } },
  { base: 'mujer', peinado: 'bob', lentes: true, colores: { ropa: '#7B6C94', ropaOsc: '#55486C' } }, { base: 'abuelo', prenda: 'chaqueta', accesorio: undefined, colores: { ropa: '#5E6F6C', ropaOsc: '#40504D' } },
].map((f) => crear(f));

export const PLANOS_01_05 = {
  beat_01: [
    { en: 'inicio', svg: (t, v) => {
      const k = v.s('ejemplar'), ll = v.s('Llevas'), pega = sv(t, k - 0.35, k), fuera = sv(t, k + 0.3, k + 0.62), ap = sv(t, ll, ll + 0.6);
      const cara = { boca: ['sonrisa', 'dientes', ap], ceja: 0.2 + ap * 0.7, sudor: 0.4 + ap * 0.6, ojo: 1, my: -0.5 * ap };
      return lienzo(cam(TARDE + actor('reloj', relojPared(560, 215, 84, 2 + 4 * sv(t, ll, ll + 0.95))) + silla(360, 930)
        + actor('tu', cuerpo(empleado, aguantarSentado(t, 2, { guinada: 10, arriba: 'mesa', ...cara }), { x: 360 + tiembla(t, 26, 1.5), y: 930, e: 0.95, sombra: false }))
        + escritorio(622, { x0: 60, x1: 660, alto: 290 }) + papeles(135, 622, 12) + papeles(585, 622, 6) + portatil(340, 622, 0.84)
        + (t > k ? actor('estrella', estrella(368, 345, 34 * (1.6 - 0.6 * sv(t, k, k + 0.2)), -8)) : '')
        + (t > k - 0.36 && fuera < 1 ? dedo(jefe, 368 + (1 - pega) * 460 + fuera * 480, 347) : ''), 1 + 0.07 * sv(t, ll, ll + 0.9), 360, 420));
    } },
    { en: 'aguantando', svg: (t, v) => {
      const g = v.s('ganas');
      const pose = mezclar(aguantarDePie(t, 2, { guinada: 24 }), aguantarDePie(t, 3, { guinada: 24 }), sv(t, g - 0.2, g + 0.15));
      return lienzo(cam(PASILLO + actor('puerta', bano(500, 850, 1.18)) + garrafon(420, 880, t)
        + actor('tu', cuerpo(empleado, { ...pose, cabeza: { ...APURO, gira: 24, mx: 0.8 } }, { x: 205 + tiembla(t, 30, 3), y: 935 - Math.abs(tiembla(t, 9, 1)) * 9 * sv(t, g, g + 0.2), e: 0.95 })), 1 + sv(t, 0, 2) * 0.07, 330, 620));
    } },
    { en: 'Tu', svg: (t, v) => {
      const sube = sv(t, 0, 0.35), palmada = Math.max(0, Math.sin((t - 0.45) * 9)) * (t > 0.45 ? 1 : 0);
      const toca = { meta: [-128, -262 - (1 - palmada) * 44, 78], polo: [-1, 0.2, -0.2], mano: { dir: [-0.5, 0.75, 0.3], pulgar: [0.4, 0, 1], cierre: 0.15, abre: 0.4 } };
      const orgullo = { guinada: 0, incl: 0, piernas: [{}, {}], brazos: [toca, { flex: -12, abd: 34, giro: 40, dobla: 88, mano: { cierre: 0.8, abre: 0 } }], cabeza: { boca: 'sonrisa', ceja: 0.1, cabecea: 12, mx: -0.5, my: 0.8 } };
      return lienzo(TARDE + '<path d="M420 -60L20 1100H820z" fill="#FFE2A0" opacity=".2"/>'
        + actor('jefe', cuerpo(jefe, orgullo, { x: 440, y: 1290 + (1 - sube) * 520, e: 1.32, sombra: false }))
        + actor('tu', cuerpo(empleado, { ...aguantarSentado(t, 3, { guinada: 0, arriba: 'mesa' }), incl: 4 + palmada * 6, cabeza: { ...APURO, my: -1, cabecea: palmada * 10 } }, { x: 230 + tiembla(t, 34, 2), y: 1090 + palmada * 20, e: 0.9, sombra: false }))
        + mesaLarga(800) + papeles(560, 800, 11) + portatil(230, 800, 0.8));
    } },
    { en: 'Tu#2', quieta: true, svg: (t, v) => {
      const p = 0.5 + 0.5 * Math.sin(t * 14);
      return lienzo('<rect x="-60" y="-60" width="840" height="1400" fill="#16060C"/>' + `<circle cx="360" cy="640" r="600" fill="url(#emRojo)" opacity="${0.28 + p * 0.16}"/>`
        + actor('tu', cuerpo(empleado, { ...aguantarDePie(t, 3, { guinada: 14 }), cabeza: { ...APURO, my: 1, cabecea: 8 } }, { x: 345 + tiembla(t, 46, 3), y: 945, e: 1.02 }))
        + `<circle cx="352" cy="650" r="${96 + p * 34}" fill="url(#emRojo)"/>`);
    } },
  ],

  beat_02: [
    { en: 'inicio', svg: (t, v) => {
      const f = v.s('falta'), so = v.s('solo'), alza = sv(t, 0.15, 0.75) * (1 - sv(t, so - 0.1, so + 0.5)), ping = aparece(t, f), mira = sv(t, f, f + 0.25);
      const pie = { guinada: 40, incl: 16, piernas: [{ flex: 4, abd: 2, dobla: 14, pie: 0 }, { flex: 30, abd: 2, dobla: 26, pie: 8 }], brazos: [{ flex: 16, abd: 14, dobla: 34 }, { flex: 34, abd: 12, dobla: 40 }] };
      const pose = mezclar(aguantarSentado(t, 2, { guinada: 28 }), pie, alza);
      return lienzo(cam(PASILLO + actor('puerta', bano(585, 830, 0.95)) + silla(330, 925)
        + actor('tu', cuerpo(empleado, { ...pose, cabeza: { boca: ['dientes', 'seria', mira], ceja: 0.8, sudor: 0.7, ojo: 1, gira: 20 - mira * 88, mx: 0.6 - mira * 1.4 } }, { x: 340 + alza * 66, y: 925, e: 0.9 }))
        + escritorio(660, { x0: -40, x1: 250, alto: 260 }) + monitor(120, 520, 220, 170)
        + (ping > 0 ? actor('correo', sobre(120, 505, 0.72 * (1.35 - 0.35 * ping) + (t > so ? Math.max(0, Math.sin((t - so) * 7)) * 0.08 : 0))) : ''), 1.02, 330, 600));
    } },
    { en: 'Piensas', svg: (t, v) => {
      const es = v.s('esperar'), no = v.s('no'), a = sv(t, 0.3, 0.95), b = sv(t, es - 0.05, es + 0.75), activa = t < es + 0.85;
      const primera = t < es - 0.15, px = primera ? 215 + a * 190 : 215 + b * 270, py = primera ? 520 : 604, sale = sv(t, es + 0.85, es + 1.15);
      return lienzo(NEGRO + borroso(TARDE, 14) + `<g transform="rotate(-2 360 500)">${monitor(400, 330, 860, 720, sobre(470, 230, 1.05))}</g>`
        + actor('nota', nota('BAÑO', { x: 340, y: 550, e: 1.12 + golpe(t, no) * 0.05, a, b }))
        + (sale < 1 ? `<g transform="translate(${sale * 460} ${sale * 380})">${manoEscribe(empleado, px, py, t, { activo: activa ? 1 : 0 })}</g>` : ''));
    } },
    { en: 'Por', svg: (t, v) => {
      const q = v.s('quedas'), s = v.s('sentado'), filas = [q - 0.1, q + 0.3, s + 0.1];
      const luces = filas.map((k, i) => { const on = t < k, y = 95 + i * 78, w = 90 + i * 34; return [-1, 0, 1].map((c) => `<path d="M${360 + c * (w + 60) - w / 2} ${y}h${w}l${c * 6 + 8} 24h${-w - 16}z" fill="${on ? '#F2F7FF' : '#39426A'}" stroke="#0B1020" stroke-width="4"/>`).join('') + (on ? `<rect x="-60" y="-60" width="840" height="1400" fill="#BFD4FF" opacity=".05"/>` : ''); }).join('');
      const sombra = filas.reduce((n, k) => n + sv(t, k, k + 0.08), 0) / 3;
      const sale = (c, x, lado, i) => cuerpo(c, caminar(t * 1.1 + i * 0.4, { guinada: lado * 80 }), { x: x + lado * t * 230, y: 880, e: 0.52 });
      return lienzo(cam(PASILLO_NOCHE + `<g>${luces}</g>` + escritorio(700, { x0: 20, x1: 180, alto: 130 }) + escritorio(700, { x0: 540, x1: 700, alto: 130 }) + sale(COLEGAS[0], 200, -1, 0) + sale(COLEGAS[1], 530, 1, 1)
        + `<rect x="-60" y="-60" width="840" height="1400" fill="#060817" opacity="${sombra * 0.72}"/>` + `<path d="M360 330L190 890H530z" fill="#FFE2A0" opacity="${0.1 + sombra * 0.16}"/>` + `<path d="M360 -60V310" stroke="#0B1020" stroke-width="6"/><path d="M318 336Q322 300 360 300T402 336z" fill="#D8432F" stroke="#0B1020" stroke-width="5"/>`
        + silla(360, 880).replace('<rect', '<rect opacity="0"') + actor('tu', cuerpo(empleado, aguantarSentado(t, 1, { guinada: 0, arriba: 'mesa', boca: 'seria', ceja: 0.8, sudor: 0.5, ojo: 0.9 }), { x: 360, y: 880, e: 0.56 }))
        + escritorio(698, { x0: 220, x1: 500, alto: 170 }) + portatil(350, 698, 0.5), 1.12 - 0.1 * v.p, 360, 640)).replace('<g>', '<g data-vc-actor="luces">');
    } },
  ],

  beat_03: [
    { en: 'inicio', svg: (t, v) => {
      const n = [0, v.s('otro'), v.s('ese#2') - 0.1, v.s('ese#2') + 0.12];
      const SITIOS = [[360, 610, 1.35, 0], [250, 420, 1.12, -9], [480, 320, 1.02, 8], [270, 200, 0.92, -6]];
      const lista = SITIOS.map(([x, y, e, r], i) => { const k = i ? aparece(t, n[i], 0.25) : 1; if (k <= 0) return ''; const o = SITIOS[Math.max(0, i - 1)]; return sobre(o[0] + (x - o[0]) * k, o[1] + (y - o[1]) * k, e * (0.4 + 0.6 * k), { giro: r * k, sello: String(i + 1), abre: i < 3 ? aparece(t, (n[i + 1] ?? 9) - 0.25) : 0 }); });
      return lienzo(NEGRO + monitor(360, 440, 780, 860) + `<g data-vc-actor="correo">${lista.reverse().join('')}</g>` + nota('BAÑO', { x: 618, y: 770, e: 0.52, giro: 5 }));
    } },
    { en: 'ese#2', svg: (t) => {
      const quieto = (g) => ({ ...sentar({ guinada: g, brazos: 'mesa' }), cabeza: { boca: 'seria', parpado: 0.45, ceja: 0 } });
      return lienzo(cam(SALA + cartel(360, 190, 'REUNIÓN', { w: 330, fondo: '#F4F0E4', tinta: '#20274B', tam: 54 })
        + [95, 228, 492, 625].map((x, i) => cuerpo(COLEGAS[i], quieto(i < 2 ? 28 : -28), { x, y: 900, e: 0.72 })).join('')
        + actor('tu', cuerpo(empleado, { ...aguantarSentado(t * 1.35, 3, { guinada: 4, arriba: 'mesa' }), incl: 4, ladeo: 0, cabeza: { boca: 'sonrisa', ceja: 0.7, sudor: 1, ojo: 1 } }, { x: 360 + tiembla(t, 32, 2), y: 920, e: 0.8, sombra: false }))
        + `<rect x="10" y="650" width="700" height="30" rx="8" fill="url(#emMesa)" stroke="#0B1020" stroke-width="5"/><path d="M50 680V905M670 680V905" stroke="#3A2216" stroke-width="22"/>` + papeles(170, 650, 3) + papeles(555, 650, 3), 1 + 0.06 * sv(t, 0, 1.6), 360, 740));
    } },
    { en: 'Cuando', svg: (t, v) => {
      const h = v.s('hora'), p = sv(t, 0.25, v.s('noche') + 0.1);
      return lienzo(CIELOS[0] + `<g opacity="${p}">${CIELOS[1]}</g>` + `<path d="M-60 -60H780V1400H-60zM50 110V800H670V110z" fill="#2A3356" fill-rule="evenodd" stroke="#0B1020" stroke-width="6"/><path d="M360 110V800M50 455H670" stroke="#0B1020" stroke-width="24"/><path d="M360 110V800M50 455H670" stroke="#46527E" stroke-width="13"/><rect x="24" y="796" width="672" height="30" rx="6" fill="#46527E" stroke="#0B1020" stroke-width="5"/>`
        + actor('ventanal', relojPared(525, 235, 100, 6 + 4 * p))
        + actor('tu', cuerpo(empleado, { guinada: 165 - sv(t, h, h + 0.4) * 45, incl: 3, piernas: [{}, {}], brazos: [{}, {}], cabeza: { gira: 0, cabecea: -10, boca: ['calma', 'abierta', sv(t, h, h + 0.4)], ceja: 0.8, ojo: 1 } }, { x: 225, y: 1130, e: 1.05, t })));
    } },
    { en: 'Tu', quieta: true, svg: (t, v) => {
      const na = v.s('nada'), n = sv(t, na - 0.3, na + 0.05), sale = sv(t, 0, 0.55);
      const hombros = (l) => ({ meta: [l * 168, -150, 74], polo: [l * 0.6, 1, -0.2], mano: { dir: [l * 0.9, -0.25, 0.35], pulgar: [l * 0.2, -0.3, -1], cierre: 0.05, abre: 0.6 } });
      const suelto = (l) => ({ meta: [l * 92, 6, 26], polo: [l * 0.5, 0.1, -1], mano: { cierre: 0.4, abre: 0.2 } });
      const anda = caminar(t * 1.5, { guinada: -30 });
      const pose = mezclar({ ...anda, brazos: [suelto(-1), suelto(1)] }, { guinada: 0, incl: 0, torsion: 0, piernas: [{ flex: 2, abd: 5, dobla: 4, pie: 0 }, { flex: 2, abd: 5, dobla: 4, pie: 0 }], brazos: [mezclar(suelto(-1), hombros(-1), n), mezclar(suelto(1), hombros(1), n)] }, sale);
      return lienzo(PASILLO_NOCHE + bano(500, 850, 1.18) + actor('tu', cuerpo(empleado, { ...pose, cabeza: { boca: 'sonrisa', ceja: 0.35 * n, ojo: 0.75 + 0.25 * n, ladea: n * 9 } }, { x: 480 - sale * 210, y: 935, e: 0.95 })));
    } },
  ],

  beat_04: [
    { en: 'inicio', svg: (t, v) => {
      const a = v.s('piensas'), z = v.s('días') + 0.15, n = 1 + 29 * Math.min(1, Math.max(0, (t - a) / (z - a))), fin = sv(t, z, z + 0.3);
      const i = Math.min(29, Math.floor(n)), mx = 320 - 186 + (i % 6) * 74.5, my = 430 - 132 + Math.floor(i / 6) * 86;
      const x = 560 + (mx - 320) * 0.18, e = 0.95;
      const alto = { meta: [Math.max(-190, (mx - x) / e), (my - 660) / e, 60], polo: [-0.6, 0.6, -0.4], mano: { dir: [-0.7, -0.6, 0.2], pulgar: [0, -0.5, 1], cierre: 0.5, abre: 0.1, senala: 1 } };
      const bajo = { flex: -10, abd: 36, giro: 40, dobla: 92, mano: { cierre: 0.8, abre: 0 } };
      const pose = mezclar({ guinada: -38, incl: 2, brazos: [alto, bajo], piernas: [{}, {}] }, { guinada: 0, incl: -4, brazos: [bajo, bajo], piernas: [{ abd: 6 }, { abd: 6 }] }, 0);
      const orgullo = { guinada: 0, incl: -4, brazos: [bajo, bajo], piernas: [{ abd: 6 }, { abd: 6 }] };
      return lienzo(cam(PASILLO + actor('calendario', mes(300, 400, t < a ? 1 : n)) + actor('tu', cuerpo(empleado, { ...(fin > 0.5 ? orgullo : pose), cabeza: { boca: 'sonrisa', ojo: 1, ceja: fin * -0.1, cabecea: fin * -8 } }, { x: fin > 0.5 ? 585 : x, y: 985, e })), 1.04 - 0.04 * v.p, 360, 520));
    } },
    { en: 'Hasta', svg: (t, v) => {
      const b = v.s('botella'), po = v.s('porque'), g = v.s('ganas'), pone = aparece(t, b, 0.2), listo = sv(t, po - 0.1, po + 0.25), seca = sv(t, v.s('agua'), g + 0.2);
      const reposo = { flex: 30, abd: 14, giro: 18, dobla: 70, mano: { cierre: 0.3, abre: 0.2 } };
      const pega = { meta: [-150, -96, 110], polo: [-1, 0.4, -0.2], mano: { dir: [-0.8, 0.1, 0.4], pulgar: [0, -1, 0.2], cierre: 0.3, abre: 0.3 } };
      const sien = { meta: [104, -318 + Math.sin(t * 13) * 5, 52], polo: [1, 0.9, 0], mano: { dir: [-0.62, -0.75, 0], pulgar: [0, -0.3, 1], cierre: 0.9, abre: 0, senala: 1 } };
      const izq = pone > 0 && listo < 0.5 ? pega : reposo;
      return lienzo(cam(COCINETA + actor('tu', cuerpo(empleado, { guinada: 0, incl: 2, piernas: [{}, {}], brazos: [izq, listo > 0.4 ? sien : reposo], cabeza: { boca: 'sonrisa', ceja: -0.15 * listo, ojo: 1, parpado: 0.3 * listo, mx: listo > 0.4 ? 0 : -0.8, ladea: listo * 6 } }, { x: 350, y: 1210, e: 1.12, sombra: false }))
        + mesaLarga(810) + actor('botella', botella(150, 818, 1.16)) + (pone > 0 ? actor('nota', nota('AGUA', { x: 165, y: 660, e: 0.72 * (1.4 - 0.4 * pone), giro: -5 })) : '')
        + actor('planta', planta(560, 818, 0.95, 0.12 + seca * 0.88, sv(t, g, g + 0.75))), 1 + 0.03 * v.p, 360, 560));
    } },
  ],

  beat_05: [
    { en: 'inicio', svg: (t, v) => {
      const o = v.s('orinar'), sa = v.s('sacar'), ba = v.s('bacterias'), abre = sv(t, sa - 0.25, sa + 0.1), nivel = 640 + 150 * sv(t, sa, v.dur);
      const COLOR = ['#C0392B', '#2F6FD0', '#D98A1E', '#7A3FA0', '#C0392B'];
      const van = COLOR.map((c, i) => {
        const k = sv(t, ba - 0.35 + i * 0.2, ba + 0.55 + i * 0.2), x0 = 90 + i * 88, y0 = nivel - 34 + (i % 2) * 34;
        if (k >= 1) return '';
        return bacteria(t, { x: x0 + (560 - x0) * k, y: y0 + (520 - y0) * k - Math.sin(k * 3.14) * 70, e: 0.82 * (1 - k * 0.72), corbata: c, maletin: true, mira: 1, semilla: i * 1.7, giro: k * 40 });
      }).join('');
      return lienzo(cam(vejigaFondo(t) + actor('compuerta', compuerta(560, 500, 0.62, abre)) + cartel(560, 310, 'SALIDA', { w: 216, fondo: abre > 0.5 ? '#1F7A4D' : '#1D2330', tinta: '#F4FFE9', tam: 44 }) + relojPared(150, 250, 74, 5 + sv(t, o, sa)) 
        + actor('vejiga', liquido(t, nivel, 9 + abre * 8)) + actor('bacterias', van), 1.03, 360, 560));
    } },
    { en: 'Tú', quieta: true, svg: (t, v) => {
      const ir = v.s('ir'), ellas = v.s('ellas'), fin = v.s('quedaron') + 0.45, cierra = 1 - sv(t, 0.05, 0.35), cae = sv(t, ir - 0.3, ir), aleja = sv(t, ellas - 0.35, ellas + 0.2);
      const q = Math.min(t, fin), z = 1.75 - 0.75 * aleja, cel = Math.sin(Math.max(0, t - ir) * 9) * 7 * Math.exp(-Math.max(0, t - ir) * 4);
      const GENTE = [[120, 690, '#C0392B', 0.95], [310, 740, '#2F6FD0', 1.05], [500, 750, '#7A3FA0', 1.05], [640, 690, '#D98A1E', 0.9]];
      return lienzo(cam(vejigaFondo(q) + actor('compuerta', compuerta(360, 390, 0.82, cierra) + (cae > 0 ? `<g transform="translate(0 ${(1 - cae) * -420})">${cartel(360, 390, 'CERRADO', { w: 330, fondo: '#B3261E', tinta: '#fff', tam: 60, giro: -5 + cel })}</g>` : ''))
        + `<g opacity="${aleja}">${liquido(q, 800, 5)}${actor('bacterias', GENTE.map(([x, y, c, e], i) => bacteria(q, { x, y, e, corbata: c, taza: true, mira: 0, semilla: i * 1.3 })).join(''))}${mesita(215, 815, 1)}${mesita(570, 825, 1)}</g>`, z, 360, 390 + 170 * aleja));
    } },
  ],
};
