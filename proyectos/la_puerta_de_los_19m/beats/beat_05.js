// Beat 05 — "SIN CAPITAL" / "OBSESIÓN" · Acto 2 Origen.
// Secuencia cinematográfica multi-fase:
// Fase A: Birrete universitario cae y se parte/tacha con sello "SIN FONDOS"; pila de libros
//         (libros_codigo.jpg) entra y se desliza hacia atrás como inalcanzable.
// Fase B/C ("pero..."): Cae una lámpara de escritorio articulada que enciende un cono de luz
//           cálida, aparece un monitor CRT retro 1990s donde 6 líneas de código verde se
//           escriben progresivamente mientras el medidor "ENFOQUE NOCTURNO" sube con pulsos
//           hasta 100% y estallan 8 chispas rojas en tBomba.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearRecorteImagen, objeto, ease, tramo, mezcla, lim, hash01, FUENTE, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

const LINEAS_CODIGO = [
  '> gcc -O2 net_socket.c -o core',
  'struct pkt { int id; char msg[64]; };',
  'while (connected) {',
  '  read(fd, buf, sizeof(buf));',
  '  send_ack(fd, 0); // 03:42 AM',
  '} /* COMPILADO: 0 ERRORES */',
];

function crearMitadBirrete(padre, lado) {
  const clip = lado === 'izq'
    ? 'polygon(0 0, 52% 0, 47% 32%, 53% 66%, 48% 100%, 0 100%)'
    : 'polygon(52% 0, 100% 0, 100% 100%, 48% 100%, 53% 66%, 47% 32%)';
  const html = `<div style="width:240px;height:170px;clip-path:${clip}">
    <svg width="240" height="170" viewBox="0 0 240 170" style="display:block">
      <polygon points="120,18 224,68 120,118 16,68" fill="${C.tinta}" stroke="${C.blanco}" stroke-width="4"/>
      <path d="M62 90 V134 C62 150 178 150 178 134 V90" fill="#2A323B" stroke="${C.tinta}" stroke-width="5"/>
      <line x1="204" y1="72" x2="204" y2="136" stroke="${C.oro}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="204" cy="140" r="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>
    </svg>
  </div>`;
  return objeto(padre, html, 240, 170, { sombra: 8 });
}

export const beat05 = crearBeat(5, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.rojo });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.rojo, n: 8 });

    // Capa medio: Cono de luz cálida de la lámpara + pila de libros que se aleja
    const conoLuz = objeto(capas.medio, `<svg width="560" height="400" viewBox="0 0 560 400" style="display:block">
      <defs>
        <linearGradient id="b5Luz" x1="20%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stop-color="${C.amarillo}" stop-opacity="0.55"/>
          <stop offset="65%" stop-color="${C.amarillo}" stop-opacity="0.2"/>
          <stop offset="100%" stop-color="${C.amarillo}" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <polygon points="118,32 548,388 18,388" fill="url(#b5Luz)"/>
    </svg>`, 560, 400, { sombra: 0 });

    const libros = crearRecorteImagen(capas.medio, {
      archivo: 'libros_codigo.jpg',
      w: 224,
      h: 224,
      etiqueta: 'SIN LIBROS PROPIOS',
    });

    // Capa héroe: Birrete en 2 mitades + sello SIN FONDOS + Lámpara articulada + Monitor CRT 1990s
    const birreteIzq = crearMitadBirrete(capas.heroe, 'izq');
    const birreteDer = crearMitadBirrete(capas.heroe, 'der');

    const selloFondos = objeto(capas.heroe, `<div style="width:270px;height:68px;box-sizing:border-box;border:6px solid ${C.rojo};border-radius:14px;background:rgba(255,255,255,0.95);display:flex;align-items:center;justify-content:center;font-family:${FUENTE}">
      <div style="border:2.5px dashed ${C.rojo};border-radius:8px;padding:4px 16px;font-weight:900;font-size:28px;letter-spacing:.06em;color:${C.rojo};white-space:nowrap">SIN FONDOS</div>
    </div>`, 270, 68, { sombra: 6 });

    const lampara = objeto(capas.heroe, `<svg width="160" height="170" viewBox="0 0 160 170" style="display:block;overflow:visible">
      <line x1="26" y1="158" x2="54" y2="82" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round"/>
      <line x1="54" y1="82" x2="108" y2="48" stroke="${C.tinta}" stroke-width="9" stroke-linecap="round"/>
      <circle cx="54" cy="82" r="9" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
      <g class="cabeza-lamp">
        <path d="M90 30 L132 18 L148 64 L96 76 Z" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
        <ellipse cx="122" cy="70" rx="22" ry="7" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="3.5"/>
      </g>
      <rect x="8" y="150" width="54" height="14" rx="6" fill="${C.tinta}"/>
    </svg>`, 160, 170, { sombra: 6 });
    const gCabLamp = lampara.el.querySelector('.cabeza-lamp');
    lampara.inclinar = (deg) => {
      if (gCabLamp) gCabLamp.setAttribute('transform', `rotate(${deg.toFixed(1)} 108 48)`);
    };

    const monitor = objeto(capas.heroe, `<div style="width:416px;height:272px;box-sizing:border-box;background:#D6CFC2;border:6px solid ${C.tinta};border-radius:20px;padding:14px 16px 26px;position:relative;font-family:${FUENTE_MONO}">
      <div style="width:100%;height:196px;box-sizing:border-box;background:#0C1612;border:5px solid ${C.tinta};border-radius:12px;padding:12px 14px;overflow:hidden;position:relative">
        <div style="font-size:11px;font-weight:800;color:#22C55E;opacity:0.75;letter-spacing:.1em;margin-bottom:6px;display:flex;justify-content:space-between">
          <span>TTY0 // LINUX 1996</span>
          <span class="led-cod" style="color:#4ADE80">RUN</span>
        </div>
        <pre class="codigo-crt" style="margin:0;font-family:${FUENTE_MONO};font-size:14.5px;line-height:1.45;font-weight:700;color:#4ADE80;white-space:pre-wrap;text-shadow:0 0 8px rgba(74,222,128,0.55)"></pre>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;padding:0 6px">
        <div style="font-family:${FUENTE};font-weight:900;font-size:13px;letter-spacing:.12em;color:${C.gris}">CRT-90s</div>
        <div style="display:flex;gap:8px;align-items:center">
          <div style="width:14px;height:14px;border-radius:50%;background:${C.rojo};border:2.5px solid ${C.tinta}"></div>
          <div style="width:14px;height:14px;border-radius:50%;background:${C.verde};border:2.5px solid ${C.tinta}"></div>
        </div>
      </div>
    </div>`, 416, 272, { sombra: 10 });
    const preCod = monitor.el.querySelector('.codigo-crt');
    const textoFull = LINEAS_CODIGO.join('\n');
    monitor.escribir = (p, t) => {
      if (!preCod) return;
      const n = Math.floor(lim(p) * textoFull.length);
      const cursor = Math.floor(t * 7) % 2 === 0 ? '_' : ' ';
      preCod.textContent = textoFull.slice(0, n) + (n > 0 ? cursor : '');
    };

    // Capa frente: Medidor ENFOQUE NOCTURNO + 8 chispas rojas explosivas en tBomba
    const barra = objeto(capas.frente, `<div style="width:520px;height:64px;box-sizing:border-box;background:${C.blanco};border:6px solid ${C.tinta};border-radius:18px;padding:6px;position:relative;overflow:hidden;font-family:${FUENTE}">
      <div class="relleno-ob" style="height:100%;width:0%;background:${C.oro};border-radius:10px"></div>
      <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 18px">
        <span style="font-weight:900;font-size:21px;color:${C.tinta};text-shadow:0 1px 0 #fff">ENFOQUE NOCTURNO</span>
        <span class="pct-ob" style="font-family:${FUENTE_MONO};font-weight:900;font-size:26px;color:${C.tinta};text-shadow:0 1px 0 #fff">0%</span>
      </div>
    </div>`, 520, 64, { sombra: 6 });
    const rel = barra.el.querySelector('.relleno-ob');
    const pct = barra.el.querySelector('.pct-ob');
    barra.nivel = (p) => {
      const q = lim(p);
      if (rel) {
        rel.style.width = `${(q * 100).toFixed(1)}%`;
        rel.style.background = q > 0.72 ? C.rojo : C.oro;
      }
      if (pct) pct.textContent = `${Math.round(q * 100)}%`;
    };

    const chispasRojas = Array.from({ length: 8 }, (_, i) => {
      const tam = 18 + (i % 3) * 6;
      return objeto(capas.frente, `<svg width="${tam}" height="${tam}" viewBox="0 0 24 24" style="display:block">
        <path d="M12 1 L15 9 L23 12 L15 15 L12 23 L9 15 L1 12 L9 9 Z" fill="${i % 2 ? C.rojo : C.amarillo}" stroke="${C.tinta}" stroke-width="2"/>
      </svg>`, tam, tam, { sombra: 0 });
    });

    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return {
      particulas, conoLuz, libros, birreteIzq, birreteDer, selloFondos,
      lampara, monitor, barra, chispasRojas, anillo,
    };
  },
  render(o, t, { tBomba, palabra, duracion }) {
    animarParticulas(o.particulas, t);
    const tLibros = palabra('libros', 2.4);
    const tPero = palabra('pero', 4.2);

    // Fase A: Birrete cae, sello SIN FONDOS lo golpea y se parte en 2 mitades
    const qBir = tramo(t, 0.06, 0.42, ease.back);
    const tGolpeF = 0.92;
    const qSello = tramo(t, tGolpeF, tGolpeF + 0.2, ease.out);
    const tParte = Math.min(tLibros - 0.15, 1.85);
    const dtParte = Math.max(0, t - tParte);
    const opBir = qBir * (1 - tramo(t, tParte + 0.35, tParte + 0.65, ease.out));

    const yBir = mezcla(370, 505, qBir) + dtParte * dtParte * 520;
    o.birreteIzq.poner({ x: 360 - dtParte * 250, y: yBir, s: 1, r: -3 - dtParte * 42, op: opBir });
    o.birreteDer.poner({ x: 360 + dtParte * 250, y: yBir, s: 1, r: -3 + dtParte * 42, op: opBir });
    o.selloFondos.poner({
      x: 360,
      y: 530 - dtParte * 40,
      s: mezcla(1.9, 0.96, qSello),
      r: -7,
      op: tramo(t, tGolpeF, tGolpeF + 0.08, ease.out) * (1 - tramo(t, tParte + 0.25, tParte + 0.5, ease.out)),
    });

    // Libros entran y se deslizan hacia atrás/izquierda como inalcanzables antes de "pero"
    const qLibEnt = tramo(t, tLibros - 0.35, tLibros + 0.12, ease.back);
    const qLibAleja = tramo(t, tLibros + 0.35, tPero + 0.1, ease.inOut);
    const opLib = qLibEnt * (1 - tramo(t, tPero - 0.1, tPero + 0.28, ease.out));
    o.libros.ponerFiltro(`saturate(${(1 - qLibAleja * 0.85).toFixed(2)}) brightness(${(1 - qLibAleja * 0.22).toFixed(2)})`);
    o.libros.poner({
      x: mezcla(360, 155, qLibAleja),
      y: mezcla(580, 520, qLibAleja),
      s: mezcla(1.0, 0.56, qLibAleja) * mezcla(0.5, 1, qLibEnt),
      r: mezcla(2, -12, qLibAleja),
      op: opLib,
    });

    // Fase B/C: Lámpara de escritorio cae, enciende cono de luz cálida, aparece monitor CRT
    const qLamp = tramo(t, tPero - 0.08, tPero + 0.28, ease.back);
    o.lampara.inclinar(mezcla(-22, 8, qLamp));
    o.lampara.poner({
      x: 136,
      y: mezcla(340, 466, qLamp),
      s: 0.96,
      op: qLamp,
    });

    // Encendido eléctrico con 2 micro-pulsos rápidos y luego luz plena cálida
    const dtLuz = t - (tPero + 0.1);
    let parpadeo = 0;
    if (dtLuz > 0) {
      if (dtLuz < 0.07) parpadeo = 0.85;
      else if (dtLuz < 0.13) parpadeo = 0.2;
      else if (dtLuz < 0.2) parpadeo = 0.95;
      else parpadeo = 1;
    }
    o.conoLuz.poner({ x: 356, y: 568, s: 1, op: parpadeo });

    // Monitor CRT retro 1990s entra y escribe código verde progresivamente
    const qMon = tramo(t, tPero + 0.04, tPero + 0.4, ease.back);
    const pCod = tramo(t, tPero + 0.2, Math.max(tBomba + 0.45, duracion - 0.2), ease.linear);
    o.monitor.escribir(pCod, t);
    o.monitor.poner({
      x: 410,
      y: mezcla(760, 562, qMon),
      s: mezcla(0.68, 0.96, qMon),
      r: mezcla(5, 0, qMon),
      op: qMon,
    });

    // Medidor ENFOQUE NOCTURNO sube con pulsos rítmicos hasta 100% en tBomba
    const pObRaw = tramo(t, tPero + 0.08, tBomba + 0.1, ease.out);
    const pulsoBar = pObRaw > 0.05 && pObRaw < 0.99 ? Math.sin(t * 18) * 0.025 : 0;
    o.barra.nivel(lim(pObRaw + pulsoBar));
    const escalaPulso = t >= tBomba ? 1 + Math.max(0, Math.exp(-(t - tBomba) * 7) * 0.07) : 1;
    o.barra.poner({ x: 360, y: 754, s: 0.98 * escalaPulso, op: qMon });

    // 8 chispas rojas en arcos parabólicos estallando en tBomba ("OBSESIÓN")
    o.chispasRojas.forEach((ch, i) => {
      const dt = t - (tBomba - 0.02 + (i % 3) * 0.04);
      const vida = 0.72;
      if (dt <= 0 || dt > vida) {
        ch.poner({ x: -100, y: -100, op: 0 });
        return;
      }
      const ang = -Math.PI + ((i + 0.5) / 8) * Math.PI * 2;
      const vel = 210 + hash01(i * 23) * 140;
      const x = 380 + Math.cos(ang) * vel * dt;
      const y = 580 + Math.sin(ang) * vel * dt + 260 * dt * dt;
      ch.poner({
        x: Math.max(62, Math.min(658, x)),
        y: Math.max(368, Math.min(792, y)),
        s: 1.2 - (dt / vida) * 0.6,
        r: dt * 290,
        op: 1 - dt / vida,
      });
    });

    o.anillo.poner(t, tBomba, { x: 380, y: 580, r0: 60, r1: 260, dur: 0.4, col: C.rojo });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.06],
    rot: [0.3, -0.35],
    punch: [{ t: tBomba, amp: 0.085 }],
    sacudidas: [[tBomba, 0.16, 10]],
  }),
});
