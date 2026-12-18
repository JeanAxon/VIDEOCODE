// Beat 06 — "LIBROS PRESTADOS" · Acto 2 Origen.
// Secuencia multi-fase articulada:
// - Fase A ("librería de segunda mano, compraba"): Mostrador + billete verde vuela de mano a caja registradora y cae libro usado con rebote físico.
// - Fase B ("los devoraba día y noche"): Disco cielo Sol↔Luna gira físicamente cambiando la iluminación ambiental, 6 páginas con código vuelan en arcos parabólicos continuos y marcador CAP 1 → CAP 12 avanza velozmente.
// - Fase C ("los devolvía para comprar el siguiente"): Libro viejo se desliza a la izquierda, sale billete de reembolso en arco y entra por la derecha el tomo VOL. 2.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearRecorteImagen, objeto, ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

function reboteAterrizaje(p) {
  const q = lim(p);
  if (q < 0.62) {
    const u = q / 0.62;
    return u * u;
  }
  const u = (q - 0.62) / 0.38;
  return 1 - Math.sin(u * Math.PI) * 0.14 * (1 - u * 0.5);
}

export const beat06 = crearBeat(6, {
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.oro });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.oro, n: 7 });

    // Luz ambiental día/noche en fondo (cambia con la rotación real del disco cielo)
    const luzNoche = objeto(capas.fondo, `<div style="width:608px;height:440px;border-radius:26px;background:radial-gradient(circle at 50% 24%, rgba(30,58,138,0.44), rgba(15,23,42,0.52));position:relative;overflow:hidden">
      <svg width="608" height="440" viewBox="0 0 608 440" style="display:block">
        <circle cx="88" cy="54" r="3.5" fill="#FEF08A" opacity="0.85"/>
        <circle cx="164" cy="36" r="2.5" fill="#FFFFFF" opacity="0.7"/>
        <circle cx="468" cy="48" r="3.5" fill="#FEF08A" opacity="0.85"/>
        <circle cx="534" cy="82" r="2.5" fill="#FFFFFF" opacity="0.7"/>
        <circle cx="118" cy="112" r="2.5" fill="#FFFFFF" opacity="0.65"/>
        <circle cx="512" cy="140" r="3" fill="#FEF08A" opacity="0.7"/>
      </svg>
    </div>`, 608, 440, { sombra: 0 });

    const luzDia = objeto(capas.fondo, `<div style="width:608px;height:440px;border-radius:26px;background:radial-gradient(circle at 50% 22%, rgba(255,225,77,0.34), rgba(247,227,181,0.08))"></div>`, 608, 440, { sombra: 0 });

    // Disco cielo Sol↔Luna con ventana semicircular tipo reloj astronómico
    const discoCielo = objeto(capas.medio, `<div style="width:206px;height:118px;position:relative;overflow:hidden;border-radius:108px 108px 14px 14px;border:5px solid ${C.tinta};background:#DBEAFE;box-sizing:border-box">
      <div class="cielo-bg" style="position:absolute;inset:0;background:linear-gradient(180deg,#7DD3FC 0%,#FEF3C7 100%)"></div>
      <div class="rueda-dn" style="position:absolute;left:50%;top:102px;width:160px;height:160px;margin-left:-80px;margin-top:-80px;transform-origin:50% 50%">
        <svg width="160" height="160" viewBox="0 0 160 160" style="display:block;overflow:visible">
          <g transform="translate(80,24)">
            <circle cx="0" cy="0" r="20" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="4"/>
            <g stroke="${C.oro}" stroke-width="4" stroke-linecap="round">
              <line x1="0" y1="-30" x2="0" y2="-24"/>
              <line x1="0" y1="24" x2="0" y2="30"/>
              <line x1="-30" y1="0" x2="-24" y2="0"/>
              <line x1="24" y1="0" x2="30" y2="0"/>
              <line x1="-21" y1="-21" x2="-17" y2="-17"/>
              <line x1="17" y1="17" x2="21" y2="21"/>
              <line x1="21" y1="-21" x2="17" y2="-17"/>
              <line x1="-17" y1="17" x2="-21" y2="21"/>
            </g>
          </g>
          <g transform="translate(80,136)">
            <path d="M8 -18 A19 19 0 1 0 18 14 A14 14 0 1 1 8 -18 Z" fill="#FDE68A" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
            <circle cx="-18" cy="-8" r="3" fill="#FFFFFF"/>
            <circle cx="20" cy="-4" r="2.5" fill="#FFFFFF"/>
          </g>
        </svg>
      </div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:14px;background:${C.tinta}"></div>
    </div>`, 206, 118, { sombra: 6 });
    const ruedaDN = discoCielo.el.querySelector('.rueda-dn');
    const cieloBg = discoCielo.el.querySelector('.cielo-bg');
    discoCielo.girar = (grados, factorNoche) => {
      if (ruedaDN) ruedaDN.style.transform = `rotate(${grados.toFixed(2)}deg)`;
      if (cieloBg) {
        cieloBg.style.background = factorNoche > 0.5
          ? 'linear-gradient(180deg,#0F172A 0%,#1E3A8A 100%)'
          : 'linear-gradient(180deg,#7DD3FC 0%,#FEF3C7 100%)';
      }
    };

    // Marcador de progreso CAP 1 → CAP 12
    const marcadorCap = objeto(capas.medio, `<div style="width:176px;height:78px;box-sizing:border-box;background:${C.blanco};border:5px solid ${C.tinta};border-radius:16px;padding:8px 12px;display:flex;flex-direction:column;justify-content:center;gap:6px;font-family:${FUENTE}">
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <span style="font-size:12px;font-weight:800;color:${C.gris};letter-spacing:.08em">PROGRESO</span>
        <span class="cap-num" style="font-family:${FUENTE_MONO};font-size:21px;font-weight:900;color:${C.tinta}">CAP 1</span>
      </div>
      <div style="width:100%;height:14px;background:#E2E8F0;border:3px solid ${C.tinta};border-radius:99px;overflow:hidden;box-sizing:border-box">
        <div class="cap-bar" style="width:8%;height:100%;background:${C.oro};border-radius:99px"></div>
      </div>
    </div>`, 176, 78, { sombra: 6 });
    const elCapNum = marcadorCap.el.querySelector('.cap-num');
    const elCapBar = marcadorCap.el.querySelector('.cap-bar');
    marcadorCap.progreso = (p) => {
      const q = lim(p);
      const cap = Math.max(1, Math.min(12, Math.round(1 + q * 11)));
      if (elCapNum) elCapNum.textContent = `CAP ${cap}`;
      if (elCapBar) {
        elCapBar.style.width = `${(8 + q * 92).toFixed(1)}%`;
        elCapBar.style.background = cap >= 12 ? C.verde : C.oro;
      }
    };

    // Mostrador de librería
    const mostrador = objeto(capas.medio, `<svg width="584" height="62" viewBox="0 0 584 62" style="display:block">
      <rect x="4" y="4" width="576" height="22" rx="8" fill="#B47B44" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="16" y="26" width="552" height="32" rx="6" fill="#8C5A2B" stroke="${C.tinta}" stroke-width="5"/>
      <line x1="40" y1="42" x2="170" y2="42" stroke="#6E4420" stroke-width="4" stroke-linecap="round"/>
      <line x1="240" y1="42" x2="390" y2="42" stroke="#6E4420" stroke-width="4" stroke-linecap="round"/>
      <line x1="440" y1="42" x2="540" y2="42" stroke="#6E4420" stroke-width="4" stroke-linecap="round"/>
    </svg>`, 584, 62, { sombra: 6 });

    // Caja registradora articulada (con cajón y pantalla)
    const caja = objeto(capas.medio, `<svg width="144" height="118" viewBox="0 0 144 118" style="display:block;overflow:visible">
      <rect x="34" y="6" width="76" height="26" rx="6" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="4"/>
      <text class="caja-txt" x="72" y="24" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="14" fill="${C.verde}">$12.00</text>
      <path d="M18 36 L126 36 L136 82 L8 82 Z" fill="#475569" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="28" y="46" width="18" height="10" rx="3" fill="${C.papel}"/>
      <rect x="52" y="46" width="18" height="10" rx="3" fill="${C.papel}"/>
      <rect x="76" y="46" width="18" height="10" rx="3" fill="${C.papel}"/>
      <rect x="100" y="46" width="16" height="10" rx="3" fill="${C.oro}"/>
      <rect x="28" y="62" width="18" height="10" rx="3" fill="${C.papel}"/>
      <rect x="52" y="62" width="18" height="10" rx="3" fill="${C.papel}"/>
      <rect x="76" y="62" width="40" height="10" rx="3" fill="${C.verde}"/>
      <g class="caja-cajon">
        <rect x="6" y="82" width="132" height="30" rx="6" fill="#334155" stroke="${C.tinta}" stroke-width="5"/>
        <circle cx="72" cy="97" r="5" fill="${C.oro}" stroke="${C.tinta}" stroke-width="2.5"/>
      </g>
    </svg>`, 144, 118, { sombra: 6 });
    const elCajaTxt = caja.el.querySelector('.caja-txt');
    const elCajon = caja.el.querySelector('.caja-cajon');
    caja.estado = (txt, abierto) => {
      if (elCajaTxt && elCajaTxt.textContent !== txt) elCajaTxt.textContent = txt;
      if (elCajon) elCajon.setAttribute('transform', `translate(0 ${(lim(abierto) * 7).toFixed(1)})`);
    };

    // Libro usado principal (VOL. 1)
    const libroUsado = crearRecorteImagen(capas.heroe, {
      archivo: 'libros_codigo.jpg', w: 204, h: 196, cinta: true, etiqueta: 'VOL. 1',
    });

    // Siguiente tomo VOL. 2 que entra por la derecha en Fase C
    const libroVol2 = objeto(capas.heroe, `<svg width="204" height="196" viewBox="0 0 204 196" style="display:block">
      <rect x="12" y="10" width="180" height="176" rx="14" fill="#1D4ED8" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="12" y="10" width="32" height="176" rx="10" fill="#1E3A8A" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="58" y="34" width="114" height="58" rx="10" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="115" y="72" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.tinta}">&lt;/&gt;</text>
      <rect x="60" y="114" width="110" height="40" rx="10" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="115" y="142" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.tinta}">VOL. 2</text>
      <rect x="20" y="150" width="16" height="12" rx="3" fill="${C.oro}"/>
    </svg>`, 204, 196, { sombra: 8 });

    // 6 páginas con líneas de código disparadas en arcos continuos
    const snippets = ['if(x)', 'for()', '{ }', 'int*', '0x1F', 'ret;'];
    const hojas = snippets.map((cod, i) =>
      objeto(capas.frente, `<svg width="76" height="56" viewBox="0 0 76 56" style="display:block">
        <rect x="4" y="4" width="68" height="48" rx="6" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="13" y="22" font-family="${FUENTE_MONO}" font-weight="800" font-size="13" fill="${i % 2 === 0 ? C.azulFb : C.verdeOsc}">${cod}</text>
        <line x1="13" y1="32" x2="58" y2="32" stroke="${C.gris}" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="13" y1="41" x2="46" y2="41" stroke="${C.oro}" stroke-width="3.5" stroke-linecap="round"/>
      </svg>`, 76, 56, { sombra: 4 })
    );

    // Mano estilizada en el borde izquierdo del mostrador
    const mano = objeto(capas.frente, `<svg width="92" height="64" viewBox="0 0 92 64" style="display:block">
      <path d="M6 26 L44 26 L62 18 C70 15 78 21 75 28 L66 34 L76 36 C82 38 82 46 74 48 L44 50 L6 48 Z" fill="#F1C27D" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="2" y="22" width="18" height="30" rx="5" fill="#1E293B" stroke="${C.tinta}" stroke-width="4"/>
    </svg>`, 92, 64, { sombra: 5 });

    // Billete verde articulado (compra en Fase A, reembolso en Fase C)
    const billete = objeto(capas.frente, `<svg width="118" height="62" viewBox="0 0 118 62" style="display:block">
      <rect x="4" y="4" width="110" height="54" rx="10" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="12" y="11" width="94" height="40" rx="6" fill="none" stroke="${C.verdeOsc}" stroke-width="3" stroke-dasharray="6 4"/>
      <circle cx="59" cy="31" r="15" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="59" y="38" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="21" fill="${C.tinta}">$</text>
    </svg>`, 118, 62, { sombra: 6 });

    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 7 });
    const anilloVol2 = crearAnillo(capas.frente, { color: C.verde, grosor: 7 });

    return {
      particulas, luzNoche, luzDia, discoCielo, marcadorCap,
      mostrador, caja, libroUsado, libroVol2, hojas, mano, billete, anillo, anilloVol2,
    };
  },
  render(o, t, { tBomba, palabra }) {
    animarParticulas(o.particulas, t);

    const tCompraba = palabra('compraba', 2.0);
    const tDevoraba = palabra('devoraba', tBomba);
    const tTerminarlos = palabra('terminarlos', 5.94);
    const tDevolvia = palabra('devolvia', 6.74);
    const tSiguiente = palabra('siguiente', 8.06);

    const qBase = tramo(t, 0.08, 0.48, ease.out);
    o.mostrador.poner({ x: 360, y: 760, s: 1, op: qBase });

    // Fase A: billete vuela de mano a caja (1.2..2.25s) y libro cae sobre el mostrador (2.05..2.85s)
    const pPago = tramo(t, tCompraba - 0.75, tCompraba + 0.15, ease.inOut);
    const pLibroCae = tramo(t, tCompraba + 0.05, tCompraba + 0.78, (u) => u);
    const yLibroA = mezcla(425, 636, reboteAterrizaje(pLibroCae));
    const golpeLibro = tramo(t, tCompraba + 0.5, tCompraba + 0.72, (u) => Math.sin(u * Math.PI));

    // Fase B: disco cielo Sol↔Luna gira 2 ciclos completos (720°), alternando iluminación día/noche
    const qDiscoIn = tramo(t, tDevoraba - 0.45, tDevoraba - 0.05, ease.back);
    const pCicloDN = tramo(t, tDevoraba - 0.1, tDevolvia - 0.15, (u) => u);
    const angDisco = pCicloDN * 720;
    const factorNoche = 0.5 - 0.5 * Math.cos((angDisco * Math.PI) / 180);
    o.discoCielo.girar(angDisco, factorNoche);
    o.discoCielo.poner({ x: 380, y: 446, s: mezcla(0.7, 1.0, qDiscoIn), op: qDiscoIn });

    // Iluminación ambiental sincronizada con el giro físico del disco cielo
    o.luzNoche.poner({ x: 360, y: 580, s: 1, op: qDiscoIn * factorNoche * 0.92 });
    o.luzDia.poner({ x: 360, y: 580, s: 1, op: qDiscoIn * (1 - factorNoche) * 0.85 });

    // Marcador CAP 1 → CAP 12 corriendo velozmente durante Fase B
    const qCapIn = tramo(t, tDevoraba - 0.35, tDevoraba + 0.05, ease.back);
    const pCap = tramo(t, tDevoraba, tTerminarlos + 0.35, ease.inOut);
    o.marcadorCap.progreso(pCap);
    o.marcadorCap.poner({ x: 162, y: 446, s: mezcla(0.75, 1.0, qCapIn), op: qCapIn });

    // Fase C: libro viejo se desliza a la izquierda, sale billete de reembolso, entra VOL. 2 por la derecha
    const pDevolver = tramo(t, tDevolvia - 0.12, tDevolvia + 0.78, ease.inOut);
    const pReembolso = tramo(t, tDevolvia + 0.15, tDevolvia + 0.95, ease.inOut);
    const pVol2 = tramo(t, tSiguiente - 0.48, tSiguiente + 0.25, ease.back);

    // Caja registradora: abre cajón en pago y en reembolso
    const cajonPago = tramo(t, tCompraba - 0.05, tCompraba + 0.45, (u) => Math.sin(u * Math.PI));
    const cajonDev = tramo(t, tDevolvia + 0.05, tDevolvia + 0.65, (u) => Math.sin(u * Math.PI));
    const txtCaja = t >= tDevolvia ? '-$12.00' : t >= tCompraba - 0.1 ? '$12.00' : '$0.00';
    o.caja.estado(txtCaja, Math.max(cajonPago, cajonDev));
    o.caja.poner({
      x: 562,
      y: 678 - Math.max(cajonPago, cajonDev) * 4,
      s: 1 + Math.max(cajonPago, cajonDev) * 0.04,
      op: qBase,
    });

    // Mano entrega en Fase A y recibe reembolso en Fase C
    const qManoA = tramo(t, 0.35, 0.75, ease.out) * (1 - tramo(t, tCompraba + 0.35, tCompraba + 0.75, ease.in));
    const qManoC = tramo(t, tDevolvia + 0.1, tDevolvia + 0.45, ease.out);
    const xMano = t >= tDevolvia ? mezcla(84, 114, pReembolso) : mezcla(88, 128, pPago);
    o.mano.poner({ x: xMano, y: 696, s: 1, r: t >= tDevolvia ? -4 : 6, op: Math.max(qManoA, qManoC) });

    // Libro usado (VOL. 1): cae con rebote en Fase A, palpita al devorarlo en Fase B, desliza a la izquierda en Fase C
    const devorando = t >= tDevoraba && t < tDevolvia;
    const pulsoLec = devorando ? Math.sin((t - tDevoraba) * 14) : 0;
    const xLibro1 = mezcla(322, 92, pDevolver);
    const sxLibro1 = 1 + golpeLibro * 0.1 + (devorando ? Math.abs(pulsoLec) * 0.04 : 0);
    const syLibro1 = 1 - golpeLibro * 0.09 + (devorando ? -Math.abs(pulsoLec) * 0.03 : 0);
    const opLibro1 = tramo(t, tCompraba + 0.04, tCompraba + 0.16, ease.out) * (1 - tramo(t, tDevolvia + 0.45, tDevolvia + 0.78, ease.in));
    o.libroUsado.poner({
      x: xLibro1,
      y: yLibroA + (devorando ? -Math.abs(pulsoLec) * 6 : 0),
      sx: sxLibro1,
      sy: syLibro1,
      r: mezcla(-3, -10, pDevolver) + (devorando ? pulsoLec * 3.5 : 0),
      op: opLibro1,
    });

    // Siguiente tomo VOL. 2 entrando por la derecha sobre el mostrador
    const xVol2 = mezcla(615, 326, pVol2);
    const yVol2 = 636 - Math.sin(lim(pVol2) * Math.PI) * 24;
    o.libroVol2.poner({
      x: xVol2,
      y: yVol2,
      s: mezcla(0.84, 1.0, lim(pVol2)),
      r: mezcla(12, -2, lim(pVol2)),
      op: tramo(t, tSiguiente - 0.5, tSiguiente - 0.28, ease.out),
    });

    // 6 páginas con código saliendo en arcos parabólicos continuos durante Fase B
    const activoHojas = t >= tDevoraba - 0.15 && t < tDevolvia + 0.1;
    o.hojas.forEach((h, i) => {
      const periodo = 1.05;
      const u = ((t - tDevoraba + i * (periodo / 6)) % periodo + periodo) % periodo / periodo;
      const lado = i % 2 === 0 ? 1 : -1;
      const alcance = 175 + (i % 3) * 34;
      const xH = 322 + lado * u * alcance;
      const yH = 576 - (4 * u * (1 - u)) * (118 + (i % 3) * 18) + u * 26;
      const giroHoja = Math.cos(u * Math.PI * 2.5 + i);
      const opH = activoHojas ? Math.sin(u * Math.PI) : 0;
      h.poner({
        x: xH,
        y: yH,
        sx: Math.max(0.28, Math.abs(giroHoja)) * 0.92,
        sy: 0.92,
        r: lado * (u * 135 - 24),
        op: opH,
      });
    });

    // Billete verde: Fase A (mano → caja) y Fase C (caja → reembolso en arco hacia izquierda)
    if (t < tDevolvia) {
      const opBillA = tramo(t, tCompraba - 0.85, tCompraba - 0.62, ease.out) * (1 - tramo(t, tCompraba + 0.08, tCompraba + 0.25, ease.in));
      const xB = mezcla(142, 548, pPago);
      const yB = mezcla(688, 668, pPago) - Math.sin(pPago * Math.PI) * 125;
      o.billete.poner({ x: xB, y: yB, s: 0.92, r: mezcla(-18, 16, pPago), op: opBillA });
    } else {
      const opBillC = tramo(t, tDevolvia + 0.12, tDevolvia + 0.26, ease.out) * (1 - tramo(t, tDevolvia + 0.9, tDevolvia + 1.15, ease.in));
      const xB = mezcla(545, 162, pReembolso);
      const yB = mezcla(670, 692, pReembolso) - Math.sin(pReembolso * Math.PI) * 138;
      o.billete.poner({ x: xB, y: yB, s: 0.95, r: mezcla(20, -14, pReembolso), op: opBillC });
    }

    o.anillo.poner(t, tBomba, { x: 322, y: 630, r0: 46, r1: 225, dur: 0.36, col: C.oro });
    o.anilloVol2.poner(t, tSiguiente, { x: 326, y: 636, r0: 42, r1: 195, dur: 0.35, col: C.verde });
  },
});
