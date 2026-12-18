// Beat 11 — "EL INCISO" · Acto 3 WhatsApp.
// Secuencia multi-fase articulada:
// Fase A ("Junto a su excompañero Brian Acton"): entran Jan y Brian con línea conectora EX-YAHOO trazándose en vivo.
// Fase B ("a quien por cierto Facebook también había rechazado"): Jan retrocede/atenúa, foco circular ilumina a Brian,
//         baja tarjeta expediente "(SÍ, A ÉL TAMBIÉN)" con logo FB tachado con trazo rojo animado.
// Fase C ("enviar mensajes sin pagar SMS"): ticket "SMS $0.20" se rasga en dos mitades parabólicas mientras
//         3 burbujas verdes de chat vuelan entre dos mini-teléfonos encendiendo doble check SVG.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearStickerSVG, objeto, ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

function crearMiniTelefono(padre, etiqueta, colorBarra) {
  const html = `<svg width="96" height="128" viewBox="0 0 96 128" style="display:block;overflow:visible">
    <rect x="6" y="4" width="84" height="120" rx="18" fill="${C.tinta}" stroke="${C.blanco}" stroke-width="3"/>
    <rect x="14" y="18" width="68" height="86" rx="8" fill="#F8FAFC"/>
    <rect x="14" y="18" width="68" height="18" rx="4" fill="${colorBarra}"/>
    <circle cx="48" cy="114" r="5" fill="#475569"/>
    <rect class="linea-msg-1" x="22" y="44" width="40" height="12" rx="5" fill="#CBD5E1"/>
    <rect class="linea-msg-2" x="28" y="62" width="46" height="12" rx="5" fill="${C.verde}" opacity="0.25"/>
    <rect class="linea-msg-3" x="22" y="80" width="44" height="12" rx="5" fill="${C.verde}" opacity="0.25"/>
    <text x="48" y="31" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="11" fill="${C.blanco}">${etiqueta}</text>
  </svg>`;
  const obj = objeto(padre, html, 96, 128, { sombra: 6 });
  const l2 = obj.el.querySelector('.linea-msg-2');
  const l3 = obj.el.querySelector('.linea-msg-3');
  obj.encender = (nivel) => {
    if (l2) l2.setAttribute('opacity', nivel >= 1 ? '1' : '0.25');
    if (l3) l3.setAttribute('opacity', nivel >= 2 ? '1' : '0.25');
  };
  return obj;
}

function crearBurbujaChat(padre, texto) {
  const html = `<div style="width:150px;height:44px;box-sizing:border-box;background:${C.verde};border:4px solid ${C.tinta};border-radius:16px 16px 16px 4px;padding:0 10px;display:flex;align-items:center;justify-content:space-between;font-family:${FUENTE}">
    <span style="font-weight:900;font-size:15px;color:${C.tinta};letter-spacing:.02em">${texto}</span>
    <svg width="26" height="18" viewBox="0 0 26 18" style="display:block;flex-shrink:0">
      <path class="chk1" d="M2 10 L7 15 L15 4" fill="none" stroke="${C.azulFb}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="26" stroke-dashoffset="26"/>
      <path class="chk2" d="M9 10 L14 15 L23 4" fill="none" stroke="${C.azulFb}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="26" stroke-dashoffset="26"/>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 150, 44, { sombra: 5 });
  const c1 = obj.el.querySelector('.chk1');
  const c2 = obj.el.querySelector('.chk2');
  obj.marcar = (p) => {
    const q = lim(p);
    if (c1) c1.style.strokeDashoffset = String(26 * (1 - lim(q * 1.4)));
    if (c2) c2.style.strokeDashoffset = String(26 * (1 - lim((q - 0.25) * 1.4)));
  };
  return obj;
}

export const beat11 = crearBeat(11, {
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.azulFb });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.verde, n: 7 });

    // Foco circular sobre Brian en Fase B
    const focoBrian = objeto(capas.medio, `<svg width="310" height="310" viewBox="0 0 310 310" style="display:block">
      <circle cx="155" cy="155" r="146" fill="rgba(255,225,77,0.34)" stroke="${C.rojo}" stroke-width="5" stroke-dasharray="14 10"/>
      <circle cx="155" cy="155" r="108" fill="rgba(255,255,255,0.45)"/>
    </svg>`, 310, 310, { sombra: 0 });

    // Línea conectora EX-YAHOO entre Jan y Brian
    const conector = objeto(capas.medio, `<svg width="240" height="64" viewBox="0 0 240 64" style="display:block;overflow:visible">
      <line class="trazo-con" x1="12" y1="32" x2="228" y2="32" stroke="${C.moradoYahoo}" stroke-width="6" stroke-linecap="round" stroke-dasharray="220" stroke-dashoffset="220"/>
      <circle class="nodo-izq" cx="12" cy="32" r="8" fill="${C.moradoYahoo}" stroke="${C.tinta}" stroke-width="3" opacity="0"/>
      <circle class="nodo-der" cx="228" cy="32" r="8" fill="${C.moradoYahoo}" stroke="${C.tinta}" stroke-width="3" opacity="0"/>
      <g class="placa-yahoo" opacity="0">
        <rect x="54" y="12" width="132" height="40" rx="12" fill="${C.moradoYahoo}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="120" y="38" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.blanco}" letter-spacing="1">EX-YAHOO</text>
      </g>
    </svg>`, 240, 64, { sombra: 0 });
    const trazoCon = conector.el.querySelector('.trazo-con');
    const nodoIzq = conector.el.querySelector('.nodo-izq');
    const nodoDer = conector.el.querySelector('.nodo-der');
    const placaYahoo = conector.el.querySelector('.placa-yahoo');
    conector.trazar = (p) => {
      const q = lim(p);
      if (trazoCon) trazoCon.style.strokeDashoffset = String(220 * (1 - q));
      if (nodoIzq) nodoIzq.setAttribute('opacity', q > 0.05 ? '1' : '0');
      if (nodoDer) nodoDer.setAttribute('opacity', q > 0.9 ? '1' : '0');
      if (placaYahoo) placaYahoo.setAttribute('opacity', q > 0.45 ? String(lim((q - 0.45) * 2.5)) : '0');
    };

    const jan = crearStickerSVG(capas.heroe, { archivo: 'jan_koum_ceo.svg', w: 205, h: 240 });
    const brian = crearStickerSVG(capas.heroe, { archivo: 'brian_acton.svg', w: 205, h: 240 });

    // Tarjeta expediente del inciso con logo FB y tachón rojo animado
    const expediente = objeto(capas.frente, `<div style="width:296px;height:78px;box-sizing:border-box;background:${C.tinta};border:4px solid ${C.blanco};border-radius:16px;padding:6px 14px;display:flex;align-items:center;justify-content:center;gap:12px;font-family:${FUENTE}">
      <div style="position:relative;width:44px;height:44px;flex-shrink:0">
        <div style="width:44px;height:44px;border-radius:10px;background:${C.azulFb};color:#fff;font-weight:900;font-size:30px;display:flex;align-items:center;justify-content:center">f</div>
        <svg width="52" height="52" viewBox="0 0 52 52" style="position:absolute;left:-4px;top:-4px;overflow:visible">
          <line class="x-fb-1" x1="6" y1="6" x2="46" y2="46" stroke="${C.rojo}" stroke-width="7" stroke-linecap="round" stroke-dasharray="60" stroke-dashoffset="60"/>
          <line class="x-fb-2" x1="46" y1="6" x2="6" y2="46" stroke="${C.rojo}" stroke-width="7" stroke-linecap="round" stroke-dasharray="60" stroke-dashoffset="60"/>
        </svg>
      </div>
      <span style="color:${C.amarillo};font-weight:900;font-size:20px;letter-spacing:.02em;white-space:nowrap">(SÍ, A ÉL TAMBIÉN)</span>
    </div>`, 296, 78, { sombra: 8 });
    const xFb1 = expediente.el.querySelector('.x-fb-1');
    const xFb2 = expediente.el.querySelector('.x-fb-2');
    expediente.tachar = (p) => {
      const q = lim(p);
      if (xFb1) xFb1.style.strokeDashoffset = String(60 * (1 - lim(q * 2)));
      if (xFb2) xFb2.style.strokeDashoffset = String(60 * (1 - lim((q - 0.45) * 2)));
    };

    // Ticket SMS $0.20 dividido en dos mitades para rasgado físico parabólico
    const smsIzq = objeto(capas.frente, `<svg width="106" height="62" viewBox="0 0 106 62" style="display:block">
      <path d="M12 4 H98 L92 16 L100 28 L92 40 L98 58 H12 Q4 58 4 50 V12 Q4 4 12 4 Z" fill="#FEE2E2" stroke="${C.rojo}" stroke-width="5"/>
      <text x="50" y="39" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.rojo}">SMS</text>
    </svg>`, 106, 62, { sombra: 5 });
    const smsDer = objeto(capas.frente, `<svg width="106" height="62" viewBox="0 0 106 62" style="display:block">
      <path d="M8 4 H94 Q102 4 102 12 V50 Q102 58 94 58 H8 L14 40 L6 28 L14 16 Z" fill="#FEE2E2" stroke="${C.rojo}" stroke-width="5"/>
      <text x="56" y="39" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.rojo}">$0.20</text>
    </svg>`, 106, 62, { sombra: 5 });

    // Mini-teléfonos y 3 burbujas verdes de chat
    const telIzq = crearMiniTelefono(capas.heroe, 'JAN', C.verdeOsc);
    const telDer = crearMiniTelefono(capas.heroe, 'BRIAN', C.verde);
    const burbujas = [
      crearBurbujaChat(capas.frente, 'HOLA'),
      crearBurbujaChat(capas.frente, 'SIN SMS'),
      crearBurbujaChat(capas.frente, 'GRATIS'),
    ];

    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    const anilloVerde = crearAnillo(capas.frente, { color: C.verde, grosor: 6 });
    return {
      particulas, focoBrian, conector, jan, brian, expediente,
      smsIzq, smsDer, telIzq, telDer, burbujas, anillo, anilloVerde,
    };
  },
  render(o, t, { tBomba, palabra }) {
    animarParticulas(o.particulas, t);
    const tBrian = palabra('brian', 1.2);
    const tFb = palabra('facebook', 2.98);
    const tDecidio = palabra('decidio', 5.38);
    const tEnviar = palabra('enviar', 7.3);
    const tPagar = palabra('pagar', 8.42);

    // Fase A: Entrada de Jan, Brian y trazado EX-YAHOO
    const qJan = tramo(t, 0.06, 0.48, ease.back);
    const qBrian = tramo(t, Math.max(0.25, tBrian - 0.25), tBrian + 0.22, ease.back);
    const qCon = tramo(t, tBrian + 0.05, tBrian + 0.72, ease.out);

    // Fase B: Inciso sobre Brian (enfoque + expediente + tachón rojo)
    const qIncIn = tramo(t, tFb - 0.28, tFb + 0.16, ease.out);
    const qIncOut = tramo(t, tDecidio - 0.12, tDecidio + 0.26, ease.inOut);
    const focoAct = qIncIn * (1 - qIncOut);
    const qTachon = tramo(t, tBomba - 0.12, tBomba + 0.28, ease.out);

    // Fase C: Personajes suben un poco para dar espacio a teléfonos + SMS rasgado
    const qFaseC = tramo(t, tDecidio, tDecidio + 0.45, ease.out);

    // Posición y estado de Jan (se atenúa y retrocede en Fase B)
    const janX = mezcla(mezcla(40, 185, qJan), 160, focoAct);
    const janY = mezcla(550, 488, qFaseC) - 36 * (1 - qJan) * qJan;
    const janS = mezcla(mezcla(0.95, 0.84, focoAct), 0.78, qFaseC);
    const janOp = qJan * mezcla(1, 0.28, focoAct);
    o.jan.poner({ x: janX, y: janY, s: janS, r: mezcla(-8, -2.5, qJan) - 3 * focoAct, op: janOp });

    // Posición y estado de Brian (protagonista con foco en Fase B + micro-golpe en tBomba)
    const dtGolpe = Math.max(0, t - tBomba);
    const sacBrian = dtGolpe < 0.22 ? Math.sin(dtGolpe * 58) * 7 * (1 - dtGolpe / 0.22) : 0;
    const brianX = mezcla(mezcla(680, 535, qBrian), 495, focoAct) + sacBrian;
    const brianY = mezcla(550, 488, qFaseC) - 36 * (1 - qBrian) * qBrian;
    const brianS = mezcla(mezcla(0.95, 1.05, focoAct), 0.78, qFaseC);
    o.brian.poner({ x: brianX, y: brianY, s: brianS, r: mezcla(8, 2.2, qBrian) + sacBrian * 0.4, op: qBrian });

    // Línea conectora EX-YAHOO
    o.conector.trazar(qCon);
    o.conector.poner({
      x: 360,
      y: mezcla(540, 488, qFaseC),
      s: mezcla(0.96, 0.84, qFaseC),
      op: qCon * mezcla(1, 0.18, focoAct),
    });

    // Foco circular y expediente en Fase B
    o.focoBrian.poner({
      x: brianX,
      y: brianY,
      s: mezcla(0.55, 1.02, focoAct),
      r: t * 18,
      op: focoAct,
    });
    o.expediente.tachar(qTachon);
    o.expediente.poner({
      x: 492,
      y: mezcla(362, 400, qIncIn) - 24 * qIncOut,
      s: mezcla(0.82, 0.96, qIncIn),
      r: 1.8 - qTachon * 1.2,
      op: focoAct,
    });

    // Fase C: Ticket SMS $0.20 aparece y se rasga en 2 mitades parabólicas
    const qSmsIn = tramo(t, tDecidio + 0.15, tDecidio + 0.55, ease.back);
    const tRasga = Math.min(tEnviar + 0.15, tPagar - 0.15);
    const qRasga = tramo(t, tRasga, tRasga + 0.75, ease.in);
    const caida = qRasga * qRasga * 145;
    const opSms = qSmsIn * (1 - tramo(t, tRasga + 0.42, tRasga + 0.78, ease.out));
    o.smsIzq.poner({
      x: 158 - qRasga * 52,
      y: mezcla(790, 725, qSmsIn) + caida - qRasga * 24,
      s: 0.92,
      r: -3 - qRasga * 34,
      op: opSms,
    });
    o.smsDer.poner({
      x: 260 + qRasga * 52,
      y: mezcla(790, 725, qSmsIn) + caida - qRasga * 18,
      s: 0.92,
      r: 3 + qRasga * 36,
      op: opSms,
    });

    // Mini-teléfonos izquierdo y derecho en Fase C
    const qTel = tramo(t, tDecidio + 0.35, tDecidio + 0.78, ease.back);
    o.telIzq.poner({ x: mezcla(40, 122, qTel), y: 716, s: 0.95, r: -4, op: qTel });
    o.telDer.poner({ x: mezcla(680, 598, qTel), y: 716, s: 0.95, r: 4, op: qTel });

    // 3 burbujas verdes disparadas en arco parabólico de izquierda a derecha con doble check SVG
    let recibidas = 0;
    const yDest = [656, 712, 766];
    o.burbujas.forEach((b, i) => {
      const tIni = tEnviar - 0.15 + i * 0.48;
      const qVuelo = tramo(t, tIni, tIni + 0.52, ease.out);
      const qCheck = tramo(t, tIni + 0.44, tIni + 0.72, ease.out);
      if (qVuelo > 0.92) recibidas += 1;
      const arcoY = -Math.sin(qVuelo * Math.PI) * (54 - i * 10);
      const xDest = 360 + (i - 1) * 44;
      b.marcar(qCheck);
      b.poner({
        x: mezcla(155, xDest, qVuelo),
        y: mezcla(716, yDest[i], qVuelo) + arcoY,
        s: mezcla(0.35, 0.96, qVuelo),
        r: (1 - qVuelo) * -12 + (i % 2 ? 2 : -2),
        op: tramo(t, tIni, tIni + 0.12, ease.out),
      });
    });
    o.telIzq.encender(recibidas);
    o.telDer.encender(recibidas);

    o.anillo.poner(t, tBomba, { x: 495, y: 520, r0: 45, r1: 210, dur: 0.38, col: C.rojo });
    o.anilloVerde.poner(t, tEnviar + 0.4, { x: 598, y: 716, r0: 32, r1: 120, dur: 0.36, col: C.verde });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.05], rot: [-0.28, 0.28], punch: [{ t: tBomba, amp: 0.075 }], sacudidas: [[tBomba, 0.14, 8]] }),
});
