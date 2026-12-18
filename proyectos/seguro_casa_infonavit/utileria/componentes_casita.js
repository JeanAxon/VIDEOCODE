// Componentes SVG articulados (actos 3-6) para `seguro_casa_infonavit`.
// Re-exportados desde `utileria/casita.js`. Todo determinista.
import {
  objeto, crearTicket, crearSelloCircular, crearLupa,
  ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '@libreria/papel2d/index.js';

export const C_COMP = {
  rosa: '#E91E75',
  cobalto: '#1F4FBF',
  turquesa: '#12A9A0',
  nopal: '#2E9E4F',
  terracota: '#E8704A',
  rojo: '#E5392E',
  amarillo: '#FFD23F',
  tinta: '#1A1423',
  blanco: '#FFFFFF',
};

const trazoDoble = (d, color, trazo) =>
  `<path d="${d}" fill="none" stroke="${C_COMP.tinta}" stroke-width="${trazo + 3.5}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${trazo}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const SVG_CHECK = (color = C_COMP.nopal, tam = 28) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 30 30" style="display:block">${trazoDoble('M5 16L12 23L26 7', color, 5)}</svg>`;

export const SVG_X = (color = C_COMP.rojo, tam = 28) =>
  `<svg width="${tam}" height="${tam}" viewBox="0 0 30 30" style="display:block">${trazoDoble('M7 7L23 23M23 7L7 23', color, 5)}</svg>`;

/**
 * Teléfono con pantalla gigante y número en JetBrains Mono 58 px (cumple ≥ 54 px del plan).
 * Incluye ondas de timbre animadas y teclado interactivo. 560×440.
 */
export function crearTelefono(padre, { numero = '800 008 3900', etiqueta = 'INFONATEL' } = {}) {
  const html = `<div style="width:560px;height:440px;box-sizing:border-box;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;inset:0;border:7px solid ${C_COMP.tinta};border-radius:34px;background:#221E2E"></div>
    <div style="position:absolute;left:14px;top:14px;width:532px;height:412px;border-radius:24px;background:#FFFDF7;overflow:hidden;border:4px solid ${C_COMP.tinta};box-sizing:border-box">
      <div style="height:68px;background:${C_COMP.turquesa};border-bottom:5px solid ${C_COMP.tinta};display:flex;align-items:center;justify-content:space-between;padding:0 22px">
        <div style="font-weight:900;font-size:26px;color:#fff;letter-spacing:.06em">${etiqueta}</div>
        <div style="display:flex;align-items:center;gap:10px">
          <svg class="ondas" width="44" height="32" viewBox="0 0 44 32" style="display:block">
            <path d="M8 10 Q2 16 8 22" fill="none" stroke="${C_COMP.amarillo}" stroke-width="4" stroke-linecap="round"/>
            <path d="M36 10 Q42 16 36 22" fill="none" stroke="${C_COMP.amarillo}" stroke-width="4" stroke-linecap="round"/>
            <path d="M22 4 C16 4 14 9 14 15 L12 22 L32 22 L30 15 C30 9 28 4 22 4 Z" fill="${C_COMP.amarillo}" stroke="${C_COMP.tinta}" stroke-width="3"/>
          </svg>
        </div>
      </div>
      <!-- Pantalla gigante: JetBrains Mono 58 px (requisito >= 54 px) -->
      <div style="margin:20px 18px 0;padding:18px 10px;border:6px solid ${C_COMP.tinta};border-radius:20px;background:#111827;text-align:center">
        <div style="font-size:14px;font-weight:800;letter-spacing:.18em;color:#7DD3FC;margin-bottom:6px">TELÉFONO OFICIAL</div>
        <div class="num" style="font-family:'JetBrains Mono',monospace;font-weight:800;font-size:58px;line-height:1.05;color:${C_COMP.amarillo};letter-spacing:-.02em;white-space:nowrap">${numero}</div>
      </div>
      <!-- Teclado + botón llamar -->
      <div style="margin:20px 22px 0;display:flex;align-items:center;justify-content:space-between;gap:18px">
        <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px;flex:1">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, '*', 0, '#'].map((k, i) =>
            `<div class="tec" data-i="${i}" style="height:44px;border:4px solid ${C_COMP.tinta};border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-weight:800;font-size:20px;color:${C_COMP.tinta}">${k}</div>`
          ).join('')}
        </div>
        <div class="btnLlamar" style="width:136px;height:96px;border-radius:20px;border:5px solid ${C_COMP.tinta};background:${C_COMP.nopal};display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:20px;letter-spacing:.04em;flex-shrink:0">LLAMAR</div>
      </div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 560, 440);
  const elNum = obj.el.querySelector('.num');
  const elOndas = obj.el.querySelector('.ondas');
  const teclas = Array.from(obj.el.querySelectorAll('.tec'));
  const limpio = String(numero);
  obj.digitos = (q) => {
    if (!elNum) return;
    const qq = lim(q);
    const n = Math.max(1, Math.round(qq * limpio.length));
    elNum.textContent = limpio.slice(0, n);
    const activa = qq < 0.99 ? Math.floor(qq * 12) % 12 : -1;
    teclas.forEach((t, idx) => { t.style.background = idx === activa ? C_COMP.amarillo : '#fff'; });
  };
  obj.timbre = (t) => {
    if (!elOndas) return;
    elOndas.style.transform = `rotate(${(Math.sin(t * 26) * 12).toFixed(2)}deg) scale(${(1 + 0.06 * Math.sin(t * 13)).toFixed(3)})`;
  };
  return obj;
}

/** Cinta de 5 días hábiles L-V con barra regresiva viva y sello CANCELADO. 600×260. */
export function crearSemana5(padre) {
  const dias = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE'];
  const html = `<div style="width:600px;height:260px;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;left:0;top:12px;width:600px;height:224px;border:6px solid ${C_COMP.tinta};border-radius:22px;background:#fff;padding:18px;box-sizing:border-box">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <div style="font-weight:900;font-size:20px;color:${C_COMP.tinta};letter-spacing:.06em">PLAZO PARA SUBIR DOCUMENTOS</div>
        <div style="font-family:'JetBrains Mono',monospace;font-weight:800;font-size:18px;color:${C_COMP.rojo}">5 DÍAS HÁBILES</div>
      </div>
      <div style="height:12px;border:3px solid ${C_COMP.tinta};border-radius:8px;background:#FEE2E2;overflow:hidden;margin-bottom:14px">
        <div class="progreso" style="height:100%;width:100%;background:${C_COMP.rojo}"></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px">
        ${dias.map((d, i) => `
          <div class="dia" data-i="${i}" style="height:106px;border:5px solid ${C_COMP.tinta};border-radius:14px;background:#FFF7E8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px">
            <div style="font-weight:900;font-size:19px;color:${C_COMP.tinta}">${d}</div>
            <div class="chk" style="width:36px;height:36px;border:4px solid ${C_COMP.tinta};border-radius:9px;background:#fff;display:flex;align-items:center;justify-content:center"></div>
          </div>`).join('')}
      </div>
    </div>
    <div class="sello" style="position:absolute;right:20px;top:86px;padding:8px 18px;border:6px solid ${C_COMP.rojo};border-radius:14px;background:rgba(255,255,255,0.96);font-weight:900;font-size:30px;color:${C_COMP.rojo};transform:rotate(-8deg) scale(1.2);opacity:0">SI SE PASA: CANCELADO</div>
  </div>`;
  const obj = objeto(padre, html, 600, 260);
  const chks = Array.from(obj.el.querySelectorAll('.chk'));
  const elProg = obj.el.querySelector('.progreso');
  const elSello = obj.el.querySelector('.sello');
  obj.marcar = (hasta, qBarra = 1) => {
    chks.forEach((c, idx) => {
      const ok = idx < hasta;
      c.innerHTML = ok ? SVG_CHECK(C_COMP.nopal, 24) : '';
      c.style.background = ok ? '#DDF6E4' : '#fff';
    });
    if (elProg) elProg.style.width = `${(lim(1 - qBarra) * 100).toFixed(1)}%`;
  };
  obj.vencer = (q) => {
    if (!elSello) return;
    elSello.style.opacity = String(lim(q));
    elSello.style.transform = `rotate(-8deg) scale(${mezcla(1.35, 1, lim(q)).toFixed(3)})`;
  };
  return obj;
}

/** 4 documentos que entran ordenadamente con rebote y check. 580×420. */
export function crearCuatroDocs(padre) {
  const lista = [
    { num: '1', txt: 'ACTA DE DEFUNCIÓN', color: C_COMP.rosa },
    { num: '2', txt: 'ID DE QUIEN FALLECIÓ', color: C_COMP.cobalto },
    { num: '3', txt: 'TU IDENTIFICACIÓN', color: C_COMP.turquesa },
    { num: '4', txt: 'TU ACTA DE NACIMIENTO', color: C_COMP.nopal },
  ];
  const html = `<div style="width:580px;height:420px;position:relative;font-family:${FUENTE}">
    ${lista.map((d, i) => `
      <div class="doc" data-i="${i}" style="position:absolute;left:20px;top:${10 + i * 98}px;width:540px;height:82px;border:6px solid ${C_COMP.tinta};border-radius:18px;background:#fff;display:flex;align-items:center;padding:0 18px;box-sizing:border-box;gap:14px;opacity:0">
        <div style="width:44px;height:44px;border-radius:12px;border:4px solid ${C_COMP.tinta};background:${d.color};color:#fff;font-weight:900;font-size:24px;display:flex;align-items:center;justify-content:center;flex-shrink:0">${d.num}</div>
        <div style="font-weight:900;font-size:23px;color:${C_COMP.tinta};flex:1">${d.txt}</div>
        <div class="chk" style="width:36px;height:36px;border-radius:10px;border:4px solid ${C_COMP.tinta};background:#F6F6F6;display:flex;align-items:center;justify-content:center"></div>
      </div>`).join('')}
  </div>`;
  const obj = objeto(padre, html, 580, 420);
  const docs = Array.from(obj.el.querySelectorAll('.doc'));
  obj.entrar = (i, q, marcado = false) => {
    const el = docs[i];
    if (!el) return;
    const qq = lim(q);
    el.style.opacity = String(qq);
    el.style.transform = `translateX(${mezcla(-90, 0, qq).toFixed(1)}px) scale(${mezcla(0.86, 1, qq).toFixed(3)})`;
    const chk = el.querySelector('.chk');
    if (chk) {
      chk.innerHTML = marcado ? SVG_CHECK(C_COMP.nopal, 24) : '';
      chk.style.background = marcado ? '#DDF6E4' : '#F6F6F6';
    }
  };
  return obj;
}

/** Ventanilla genérica "CENTRO DE SERVICIO". 500×390. */
export function crearVentanilla(padre) {
  const html = `<div style="width:500px;height:390px;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;left:10px;top:12px;width:480px;height:366px;border:6px solid ${C_COMP.tinta};border-radius:24px;background:#fff;overflow:hidden;box-sizing:border-box">
      <div style="height:70px;background:${C_COMP.turquesa};border-bottom:6px solid ${C_COMP.tinta};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:24px;color:#fff;letter-spacing:.06em">CENTRO DE SERVICIO</div>
      <div style="margin:20px 24px 0;height:164px;border:5px solid ${C_COMP.tinta};border-radius:16px;background:#E8F6F4;position:relative;overflow:hidden">
        <div style="position:absolute;left:24px;bottom:0;width:86px;height:108px;border:5px solid ${C_COMP.tinta};border-bottom:none;border-radius:42px 42px 0 0;background:${C_COMP.cobalto}"></div>
        <div style="position:absolute;left:45px;bottom:92px;width:44px;height:44px;border:5px solid ${C_COMP.tinta};border-radius:50%;background:${C_COMP.amarillo}"></div>
        <div style="position:absolute;right:24px;top:30px;display:flex;flex-direction:column;gap:12px">
          <div style="padding:8px 16px;border:4px solid ${C_COMP.tinta};border-radius:10px;background:#fff;font-weight:900;font-size:20px;color:${C_COMP.nopal}">ORIGINAL ✓</div>
          <div style="padding:8px 16px;border:4px solid ${C_COMP.tinta};border-radius:10px;background:#fff;font-weight:900;font-size:20px;color:${C_COMP.cobalto}">COPIA ✓</div>
        </div>
      </div>
      <div style="margin:18px 24px 0;height:44px;border:5px solid ${C_COMP.tinta};border-radius:12px;background:${C_COMP.amarillo};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;color:${C_COMP.tinta}">VALIDACIÓN EN CITA</div>
    </div>
  </div>`;
  return objeto(padre, html, 500, 390);
}

/** Candado + cadena de eslabones articulados "HIPOTECA" que se abre y libera. 320×340. */
export function crearCandadoHipoteca(padre) {
  const html = `<svg width="320" height="340" viewBox="0 0 320 340" style="display:block;overflow:visible">
    <g class="cadena">
      <rect x="26" y="210" width="46" height="24" rx="12" fill="none" stroke="${C_COMP.tinta}" stroke-width="10"/>
      <rect x="248" y="210" width="46" height="24" rx="12" fill="none" stroke="${C_COMP.tinta}" stroke-width="10"/>
    </g>
    <g class="arco" style="transform-origin:110px 140px">
      <path d="M104 140 V88 A56 56 0 0 1 216 88 V140" fill="none" stroke="${C_COMP.tinta}" stroke-width="26" stroke-linecap="round"/>
      <path d="M104 140 V88 A56 56 0 0 1 216 88 V140" fill="none" stroke="#CBD5E1" stroke-width="14" stroke-linecap="round"/>
    </g>
    <rect x="64" y="132" width="192" height="148" rx="26" fill="${C_COMP.amarillo}" stroke="${C_COMP.tinta}" stroke-width="7"/>
    <rect x="84" y="196" width="152" height="46" rx="12" fill="${C_COMP.tinta}"/>
    <text x="160" y="228" text-anchor="middle" font-size="24" font-weight="900" fill="#fff" font-family="${FUENTE}">HIPOTECA</text>
    <circle cx="160" cy="166" r="14" fill="${C_COMP.tinta}"/>
  </svg>`;
  const obj = objeto(padre, html, 320, 340);
  const elArco = obj.el.querySelector('.arco');
  const elCad = obj.el.querySelector('.cadena');
  obj.abrir = (q) => {
    const qq = lim(q);
    if (elArco) elArco.style.transform = `translateY(${(-qq * 30).toFixed(1)}px) rotate(${(-qq * 28).toFixed(1)}deg)`;
    if (elCad) elCad.style.transform = `translateY(${(qq * 55).toFixed(1)}px)`;
  };
  return obj;
}

/** Casa partida en dos mitades (crédito de pareja). 500×360. */
export function crearCasaMitad(padre) {
  const html = `<svg width="500" height="360" viewBox="0 0 500 360" style="display:block;overflow:visible">
    <g class="izq">
      <polygon points="242,40 46,154 242,154" fill="${C_COMP.nopal}" stroke="${C_COMP.tinta}" stroke-width="7" stroke-linejoin="round"/>
      <rect x="68" y="154" width="174" height="176" fill="#E3F8EA" stroke="${C_COMP.tinta}" stroke-width="7"/>
      <text x="155" y="246" text-anchor="middle" font-size="24" font-weight="900" fill="${C_COMP.nopal}" font-family="${FUENTE}">SE LIQUIDA</text>
    </g>
    <g class="der">
      <polygon points="258,40 454,154 258,154" fill="${C_COMP.terracota}" stroke="${C_COMP.tinta}" stroke-width="7" stroke-linejoin="round"/>
      <rect x="258" y="154" width="174" height="176" fill="#FFF3E8" stroke="${C_COMP.tinta}" stroke-width="7"/>
      <text x="345" y="246" text-anchor="middle" font-size="22" font-weight="900" fill="${C_COMP.tinta}" font-family="${FUENTE}">OTRA PARTE</text>
    </g>
    <line x1="250" y1="24" x2="250" y2="342" stroke="${C_COMP.rojo}" stroke-width="6" stroke-dasharray="10 8"/>
  </svg>`;
  const obj = objeto(padre, html, 500, 360);
  const izq = obj.el.querySelector('.izq');
  const der = obj.el.querySelector('.der');
  obj.separar = (q) => {
    const dx = lim(q) * 20;
    if (izq) izq.style.transform = `translateX(${(-dx).toFixed(1)}px)`;
    if (der) der.style.transform = `translateX(${dx.toFixed(1)}px)`;
  };
  return obj;
}

/** Póliza bancaria con reloj y lupa. 420×380. */
export function crearPoliza(padre) {
  const html = `<div style="width:420px;height:380px;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;left:24px;top:16px;width:360px;height:348px;border:6px solid ${C_COMP.tinta};border-radius:22px;background:#fff;padding:22px;box-sizing:border-box">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid ${C_COMP.tinta};padding-bottom:12px">
        <div style="font-weight:900;font-size:26px;color:${C_COMP.cobalto}">PÓLIZA BANCO</div>
        <div style="padding:4px 10px;border:3px solid ${C_COMP.tinta};border-radius:8px;background:${C_COMP.amarillo};font-weight:900;font-size:14px">REGLAS</div>
      </div>
      <div style="margin-top:20px;display:flex;flex-direction:column;gap:14px">
        <div style="height:18px;width:90%;border-radius:9px;background:#E2E8F0"></div>
        <div style="height:18px;width:76%;border-radius:9px;background:#E2E8F0"></div>
        <div style="height:18px;width:84%;border-radius:9px;background:#E2E8F0"></div>
      </div>
      <div style="margin-top:28px;padding:14px;border:5px solid ${C_COMP.rojo};border-radius:14px;background:#FFF0EE;font-weight:900;font-size:22px;color:${C_COMP.rojo};text-align:center">PLAZO PARA AVISAR</div>
    </div>
  </div>`;
  return objeto(padre, html, 420, 380);
}

/** Ancla "DEUDA" con cadena y tijeras articuladas que cortan la cadena. 240×260. */
export function crearAncla(padre) {
  const html = `<svg width="240" height="260" viewBox="0 0 240 260" style="display:block;overflow:visible">
    <line class="cad" x1="120" y1="0" x2="120" y2="86" stroke="${C_COMP.tinta}" stroke-width="10" stroke-dasharray="12 8"/>
    <circle cx="120" cy="170" r="68" fill="${C_COMP.rojo}" stroke="${C_COMP.tinta}" stroke-width="7"/>
    <text x="120" y="180" text-anchor="middle" font-size="30" font-weight="900" fill="#fff" font-family="${FUENTE}">DEUDA</text>
  </svg>`;
  return objeto(padre, html, 240, 260);
}

/** Alcancía de barro (Afore) con monedas doradas animadas cayendo a la ranura. 380×360. */
export function crearAlcancia(padre) {
  const html = `<svg width="380" height="360" viewBox="0 0 380 360" style="display:block;overflow:visible">
    <g class="moneda1">
      <circle cx="190" cy="40" r="22" fill="${C_COMP.amarillo}" stroke="${C_COMP.tinta}" stroke-width="5"/>
      <text x="190" y="48" text-anchor="middle" font-size="24" font-weight="900" fill="${C_COMP.tinta}" font-family="${FUENTE}">$</text>
    </g>
    <g class="cuerpo">
      <ellipse cx="190" cy="220" rx="132" ry="96" fill="${C_COMP.terracota}" stroke="${C_COMP.tinta}" stroke-width="7"/>
      <rect x="148" y="118" width="84" height="16" rx="8" fill="${C_COMP.tinta}"/>
      <circle cx="316" cy="210" r="24" fill="${C_COMP.terracota}" stroke="${C_COMP.tinta}" stroke-width="7"/>
      <circle cx="128" cy="192" r="10" fill="${C_COMP.tinta}"/>
      <rect x="116" y="302" width="32" height="34" rx="10" fill="${C_COMP.terracota}" stroke="${C_COMP.tinta}" stroke-width="6"/>
      <rect x="232" y="302" width="32" height="34" rx="10" fill="${C_COMP.terracota}" stroke="${C_COMP.tinta}" stroke-width="6"/>
      <rect x="122" y="210" width="136" height="46" rx="12" fill="#FFFDF7" stroke="${C_COMP.tinta}" stroke-width="5"/>
      <text x="190" y="241" text-anchor="middle" font-size="26" font-weight="900" fill="${C_COMP.tinta}" font-family="${FUENTE}">TU AFORE</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 380, 360);
  const elMon = obj.el.querySelector('.moneda1');
  const elCue = obj.el.querySelector('.cuerpo');
  obj.animarMoneda = (t) => {
    const cyc = (t * 1.1) % 1;
    const y = mezcla(-10, 95, ease.in(cyc));
    const op = cyc < 0.85 ? 1 : (1 - (cyc - 0.85) / 0.15);
    if (elMon) {
      elMon.setAttribute('transform', `translate(0, ${y.toFixed(1)})`);
      elMon.style.opacity = String(lim(op));
    }
    const reb = cyc > 0.85 ? 1 + 0.04 * Math.sin(((cyc - 0.85) / 0.15) * Math.PI) : 1;
    if (elCue) elCue.setAttribute('transform', `translate(190, 220) scale(${reb.toFixed(3)}, ${(2 - reb).toFixed(3)}) translate(-190, -220)`);
  };
  return obj;
}

/** Waffle 10×10: 90 rojos (sin beneficiario) y 10 nopal. 400×400. */
export function crearWaffle100(padre) {
  const celdas = Array.from({ length: 100 }, (_, i) => {
    const x = 22 + (i % 10) * 36;
    const y = 22 + Math.floor(i / 10) * 36;
    return `<circle class="cel" data-i="${i}" cx="${x}" cy="${y}" r="13" fill="#E2E8F0" stroke="${C_COMP.tinta}" stroke-width="3"/>`;
  }).join('');
  const html = `<svg width="400" height="400" viewBox="0 0 400 400" style="display:block;background:#fff;border:6px solid ${C_COMP.tinta};border-radius:22px">${celdas}</svg>`;
  const obj = objeto(padre, html, 400, 400);
  const cels = Array.from(obj.el.querySelectorAll('.cel'));
  obj.llenar = (q) => {
    const limite = Math.round(lim(q) * 100);
    cels.forEach((c, i) => {
      c.setAttribute('fill', i >= limite ? '#E2E8F0' : (i < 90 ? C_COMP.rojo : C_COMP.nopal));
    });
  };
  return obj;
}

/** Dos carriles con 2 figuritas animadas recorriendo cada camino. 600×400. */
export function crearDosCarriles(padre) {
  const html = `<div style="width:600px;height:400px;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;left:12px;top:16px;width:276px;height:368px;border:6px solid ${C_COMP.tinta};border-radius:22px;background:#FFE8E5;padding:16px;box-sizing:border-box">
      <div style="font-weight:900;font-size:20px;color:${C_COMP.rojo};text-align:center;margin-bottom:14px">SIN DESIGNAR</div>
      <div style="display:flex;flex-direction:column;gap:16px;align-items:center">
        <div style="width:220px;padding:10px;border:4px solid ${C_COMP.tinta};border-radius:12px;background:#fff;font-weight:900;font-size:18px;text-align:center">1. IMSS / ISSSTE</div>
        <div style="width:220px;padding:10px;border:4px solid ${C_COMP.tinta};border-radius:12px;background:#fff;font-weight:900;font-size:18px;text-align:center">2. RESOLUCIÓN</div>
        <div style="width:220px;padding:10px;border:4px solid ${C_COMP.tinta};border-radius:12px;background:#fff;font-weight:900;font-size:18px;text-align:center">3. AFORE</div>
      </div>
      <div class="figIzq" style="position:absolute;left:20px;top:76px;width:22px;height:22px;border-radius:50%;border:4px solid ${C_COMP.tinta};background:${C_COMP.rojo}"></div>
    </div>
    <div style="position:absolute;right:12px;top:16px;width:276px;height:368px;border:6px solid ${C_COMP.tinta};border-radius:22px;background:#E2F7E9;padding:16px;box-sizing:border-box">
      <div style="font-weight:900;font-size:20px;color:${C_COMP.nopal};text-align:center;margin-bottom:14px">DESIGNADO</div>
      <div style="margin-top:84px;display:flex;flex-direction:column;align-items:center;gap:14px">
        <div style="width:220px;padding:16px;border:5px solid ${C_COMP.tinta};border-radius:14px;background:${C_COMP.nopal};color:#fff;font-weight:900;font-size:22px;text-align:center">DIRECTO A AFORE</div>
        <div style="font-weight:800;font-size:17px;color:${C_COMP.tinta}">MENOS TRÁMITES</div>
      </div>
      <div class="figDer" style="position:absolute;left:20px;top:76px;width:22px;height:22px;border-radius:50%;border:4px solid ${C_COMP.tinta};background:${C_COMP.nopal}"></div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 600, 400);
  const fI = obj.el.querySelector('.figIzq');
  const fD = obj.el.querySelector('.figDer');
  obj.avanzar = (q) => {
    const qq = lim(q);
    if (fI) fI.style.top = `${mezcla(76, 200, qq * 0.6).toFixed(1)}px`;
    if (fD) fD.style.top = `${mezcla(76, 170, Math.min(1, qq * 1.5)).toFixed(1)}px`;
  };
  return obj;
}

/** App genérica de beneficiarios: Mi Perfil > Modificar datos > Beneficiarios. 420×500. */
export function crearAppBeneficiarios(padre) {
  const filas = ['PERSONA 1 · 40%', 'PERSONA 2 · 30%', 'PERSONA 3 · 30%', 'PERSONA 4 · —', 'PERSONA 5 · —'];
  const html = `<div style="width:420px;height:500px;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;inset:0;border:7px solid ${C_COMP.tinta};border-radius:34px;background:#fff;overflow:hidden;box-sizing:border-box">
      <div style="height:76px;background:${C_COMP.cobalto};border-bottom:5px solid ${C_COMP.tinta};display:flex;flex-direction:column;justify-content:center;padding:0 18px">
        <div style="font-weight:900;font-size:20px;color:#fff">AforeMóvil</div>
        <div style="font-weight:700;font-size:13px;color:#CFE0FF">Mi Perfil › Modificar datos › Beneficiarios</div>
      </div>
      <div style="padding:16px;display:flex;flex-direction:column;gap:12px">
        ${filas.map((f, i) => `
          <div class="fila" data-i="${i}" style="height:64px;border:4px solid ${C_COMP.tinta};border-radius:14px;background:#F8FAFC;display:flex;align-items:center;padding:0 14px;gap:12px">
            <div class="dot" style="width:30px;height:30px;border-radius:50%;border:4px solid ${C_COMP.tinta};background:#E2E8F0"></div>
            <div style="font-weight:900;font-size:19px;color:${C_COMP.tinta}">${f}</div>
          </div>`).join('')}
      </div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 420, 500);
  const filasEl = Array.from(obj.el.querySelectorAll('.fila'));
  obj.agregar = (n) => {
    filasEl.forEach((f, idx) => {
      const ok = idx < n;
      f.style.background = ok ? '#E2F7E9' : '#F8FAFC';
      const dot = f.querySelector('.dot');
      if (dot) dot.style.background = ok ? C_COMP.nopal : '#E2E8F0';
    });
  };
  return obj;
}

/** Hoja para la familia con los 5 datos esenciales (teléfonos en mono destacado). 580×440. */
export function crearHoja(padre) {
  const renglones = [
    'NSS (NÚMERO DE SEGURO SOCIAL)',
    'NÚMERO DE CRÉDITO INFONAVIT',
    'NOMBRE DE TU AFORE',
    'INFONATEL: 800 008 3900',
    'SARTEL: 55 1328 5000',
  ];
  const html = `<div style="width:580px;height:440px;position:relative;font-family:${FUENTE}">
    <div style="position:absolute;inset:0;border:7px solid ${C_COMP.tinta};border-radius:22px;background:#FFFDF7;overflow:hidden;box-sizing:border-box">
      <div style="height:74px;background:${C_COMP.nopal};border-bottom:6px solid ${C_COMP.tinta};display:flex;align-items:center;justify-content:space-between;padding:0 22px">
        <div style="font-weight:900;font-size:26px;color:#fff">PARA MI FAMILIA</div>
        <div style="padding:4px 12px;border:3px solid ${C_COMP.tinta};border-radius:10px;background:${C_COMP.amarillo};font-weight:900;font-size:14px;color:${C_COMP.tinta}">GUARDAR</div>
      </div>
      <div style="padding:18px 22px;display:flex;flex-direction:column;gap:12px">
        ${renglones.map((r, i) => `
          <div class="ren" data-i="${i}" style="height:54px;border:4px solid ${C_COMP.tinta};border-radius:12px;background:#fff;display:flex;align-items:center;padding:0 14px;gap:12px;opacity:0.25">
            <div class="chk" style="width:28px;height:28px;border:4px solid ${C_COMP.tinta};border-radius:7px;background:#fff;display:flex;align-items:center;justify-content:center"></div>
            <div style="font-family:${i >= 3 ? "'JetBrains Mono',monospace" : "'Montserrat',sans-serif"};font-weight:900;font-size:${i >= 3 ? 25 : 20}px;color:${C_COMP.tinta}">${r}</div>
          </div>`).join('')}
      </div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 580, 440);
  const rens = Array.from(obj.el.querySelectorAll('.ren'));
  obj.escribir = (cuantos) => {
    rens.forEach((r, idx) => {
      const ok = idx < cuantos;
      r.style.opacity = ok ? '1' : '0.28';
      r.style.background = ok ? '#F0FDF4' : '#fff';
      const chk = r.querySelector('.chk');
      if (chk) chk.innerHTML = ok ? SVG_CHECK(C_COMP.nopal, 20) : '';
    });
  };
  return obj;
}

export function crearSello(padre, { texto = 'AVISO GENERAL', color = C_COMP.cobalto, ancho = 360 } = {}) {
  return crearSelloCircular(padre, { texto, color, ancho });
}

export { crearTicket, crearLupa };
