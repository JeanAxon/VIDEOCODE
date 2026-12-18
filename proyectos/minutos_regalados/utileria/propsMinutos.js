// Props SVG articulados y dinámicos para "Minutos regalados".
// Cada prop tiene métodos de animación puros (100 % deterministas, sin Math.random ni Date.now).
import { C, FUENTE, FUENTE_MONO, objeto } from '@libreria/papel2d/index.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

/** Rebote elástico corto al aterrizar un objeto en `t0`. */
export function golpe(t, t0, amp = 0.16) {
  const dt = t - t0;
  if (dt < 0 || dt > 0.65) return 1;
  return 1 + amp * Math.sin(dt * 28) * Math.exp(-dt * 7.5);
}

/** Pulso vivo continuo para evitar sensación estática. */
export function latido(t, freq = 4.2, amp = 0.035) {
  return 1 + Math.sin(t * freq) * amp;
}

/** Sacudida local corta (0.35 s) al recibir un impacto o alerta. */
export function sacudidaLocal(t, t0, amp = 7) {
  const dt = t - t0;
  if (dt < 0 || dt > 0.35) return 0;
  return Math.sin(dt * 54) * amp * (1 - dt / 0.35);
}

/** 1. Reloj de arena (solo para el gancho Beat 01). */
export function crearRelojArenaMinutos(padre, { etiqueta = 'TIEMPO', colorArena = C.violeta } = {}) {
  const html = `<svg width="220" height="310" viewBox="0 0 220 310" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="20" y="12" width="180" height="26" rx="12" fill="${C.tinta}"/>
    <rect x="20" y="232" width="180" height="26" rx="12" fill="${C.tinta}"/>
    <path d="M40 38 H180 L122 135 L180 232 H40 L98 135 Z" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <polygon class="arena-sup" points="54,48 166,48 110,128" fill="${colorArena}"/>
    <polygon class="arena-inf" points="110,224 54,224 166,224" fill="${colorArena}"/>
    <line class="chorro" x1="110" y1="135" x2="110" y2="224" stroke="${colorArena}" stroke-width="6" stroke-linecap="round"/>
    <rect x="38" y="268" width="144" height="34" rx="10" fill="${C.tinta}"/>
    <text x="110" y="292" text-anchor="middle" font-size="20" font-weight="900" fill="#FFFFFF">${etiqueta}</text>
  </svg>`;
  const obj = objeto(padre, html, 220, 310, { sombra: 7 });
  const sup = obj.el.querySelector('.arena-sup');
  const inf = obj.el.querySelector('.arena-inf');
  const ch = obj.el.querySelector('.chorro');
  obj.arena = (q) => {
    const t = clamp01(q);
    const yTop = 48 + (122 - 48) * t;
    const wTop = 56 - (56 - 4) * t;
    sup.setAttribute('points', `${(110 - wTop).toFixed(1)},${yTop.toFixed(1)} ${(110 + wTop).toFixed(1)},${yTop.toFixed(1)} 110,128`);
    const yBot = 224 - (224 - 162) * t;
    const wBot = 6 + (56 - 6) * t;
    inf.setAttribute('points', `110,${yBot.toFixed(1)} ${(110 - wBot).toFixed(1)},224 ${(110 + wBot).toFixed(1)},224`);
    ch.setAttribute('opacity', t > 0.03 && t < 0.97 ? '1' : '0');
  };
  return obj;
}

/** 2. Calculadora animada con pantalla LCD y tecla activa. */
export function crearCalculadora(padre, { color = C.azulMarca } = {}) {
  const html = `<svg width="280" height="360" viewBox="0 0 280 360" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="14" y="14" width="252" height="332" rx="28" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="34" y="34" width="212" height="78" rx="14" fill="#D9F99D" stroke="${C.tinta}" stroke-width="6"/>
    <text class="lcd" x="230" y="88" text-anchor="end" font-family="${FUENTE_MONO}" font-size="38" font-weight="900" fill="${C.tinta}">+0h</text>
    <g class="teclas">
      <rect class="t0" x="38" y="136" width="58" height="48" rx="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
      <text x="67" y="169" text-anchor="middle" font-size="24" font-weight="900" fill="${C.tinta}">1</text>
      <rect class="t1" x="111" y="136" width="58" height="48" rx="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
      <text x="140" y="169" text-anchor="middle" font-size="24" font-weight="900" fill="${C.tinta}">2</text>
      <rect class="t2" x="184" y="136" width="58" height="48" rx="10" fill="${C.naranja}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="213" y="169" text-anchor="middle" font-size="26" font-weight="900" fill="${C.tinta}">+</text>
      <rect class="t3" x="38" y="200" width="58" height="48" rx="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
      <text x="67" y="233" text-anchor="middle" font-size="24" font-weight="900" fill="${C.tinta}">5</text>
      <rect class="t4" x="111" y="200" width="58" height="48" rx="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
      <text x="140" y="233" text-anchor="middle" font-size="24" font-weight="900" fill="${C.tinta}">8</text>
      <rect class="t5" x="184" y="200" width="58" height="112" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="213" y="266" text-anchor="middle" font-size="30" font-weight="900" fill="#FFFFFF">=</text>
      <rect class="t6" x="38" y="264" width="131" height="48" rx="10" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="103" y="296" text-anchor="middle" font-size="20" font-weight="900" fill="${C.tinta}">DEUDA</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 280, 360, { sombra: 9 });
  const lcd = obj.el.querySelector('.lcd');
  const teclas = [0, 1, 2, 3, 4, 5, 6].map((i) => obj.el.querySelector(`.t${i}`));
  const baseFill = ['#FFFFFF', '#FFFFFF', C.naranja, '#FFFFFF', '#FFFFFF', C.rojo, C.amarillo];
  obj.pantalla = (texto, activo = false) => {
    lcd.textContent = texto;
    lcd.setAttribute('fill', activo ? C.rojo : C.tinta);
  };
  obj.tecla = (idx) => {
    teclas.forEach((el, i) => {
      el.setAttribute('fill', i === idx ? C.verde : baseFill[i]);
    });
  };
  return obj;
}

/** 3. Laptop + plato de comida: "EN LÍNEA" interrumpe tu comida. */
export function crearLaptopComida(padre, { color = C.cielo } = {}) {
  const html = `<svg width="360" height="300" viewBox="0 0 360 300" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Laptop -->
    <rect x="20" y="24" width="210" height="145" rx="16" fill="${C.pizarra}" stroke="${C.tinta}" stroke-width="7"/>
    <rect class="pantalla" x="34" y="38" width="182" height="112" rx="8" fill="${color}"/>
    <circle class="punto-estado" cx="54" cy="58" r="10" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3"/>
    <text class="txt-estado" x="72" y="64" font-size="16" font-weight="900" fill="${C.tinta}">EN LINEA</text>
    <rect class="alerta-box" x="48" y="80" width="154" height="52" rx="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4" opacity="0"/>
    <text class="alerta-txt" x="125" y="112" text-anchor="middle" font-size="17" font-weight="900" fill="${C.rojo}" opacity="0">URGENTE</text>
    <path d="M8 172 H242 L256 196 H-6 Z" fill="#E2E8F0" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <!-- Plato de comida al lado -->
    <circle cx="272" cy="196" r="72" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="7"/>
    <circle cx="272" cy="196" r="46" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
    <text x="272" y="202" text-anchor="middle" font-size="17" font-weight="900" fill="${C.tinta}">COMIDA</text>
    <!-- Tenedor y cuchillo -->
    <rect x="184" y="150" width="10" height="88" rx="4" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
    <rect x="348" y="150" width="10" height="88" rx="4" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
  </svg>`;
  const obj = objeto(padre, html, 360, 300, { sombra: 8 });
  const box = obj.el.querySelector('.alerta-box');
  const txt = obj.el.querySelector('.alerta-txt');
  const punto = obj.el.querySelector('.punto-estado');
  const pant = obj.el.querySelector('.pantalla');
  obj.alerta = (q) => {
    const on = clamp01(q);
    box.setAttribute('opacity', on.toFixed(2));
    txt.setAttribute('opacity', on.toFixed(2));
    punto.setAttribute('fill', on > 0.5 ? C.rojo : C.verde);
    pant.setAttribute('fill', on > 0.5 ? '#FECACA' : color);
  };
  return obj;
}

/** 4. Reloj analógico de pared con zona roja de minutos robados. */
export function crearRelojMuro(padre, { etiqueta = 'HORARIO', colorZona = C.rojo } = {}) {
  const html = `<svg width="280" height="310" viewBox="0 0 280 310" style="display:block;overflow:visible;font-family:${FUENTE}">
    <circle cx="140" cy="136" r="118" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="9"/>
    <circle cx="140" cy="136" r="98" fill="#F8FAFC" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="6 10"/>
    <path class="zona-roja" d="M140 136 L140 38 A98 98 0 0 1 140 38 Z" fill="${colorZona}" opacity="0.45"/>
    <line class="manecilla-h" x1="140" y1="136" x2="140" y2="76" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round"/>
    <line class="manecilla-m" x1="140" y1="136" x2="140" y2="52" stroke="${C.rojo}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="140" cy="136" r="11" fill="${C.tinta}"/>
    <rect x="48" y="264" width="184" height="36" rx="10" fill="${C.tinta}"/>
    <text x="140" y="289" text-anchor="middle" font-size="20" font-weight="900" fill="#FFFFFF">${etiqueta}</text>
  </svg>`;
  const obj = objeto(padre, html, 280, 310, { sombra: 8 });
  const mh = obj.el.querySelector('.manecilla-h');
  const mm = obj.el.querySelector('.manecilla-m');
  const zr = obj.el.querySelector('.zona-roja');
  obj.marcar = (angHoraDeg, angMinDeg, angZonaDeg = 0) => {
    const rh = (angHoraDeg - 90) * (Math.PI / 180);
    const rm = (angMinDeg - 90) * (Math.PI / 180);
    mh.setAttribute('x2', (140 + Math.cos(rh) * 58).toFixed(1));
    mh.setAttribute('y2', (136 + Math.sin(rh) * 58).toFixed(1));
    mm.setAttribute('x2', (140 + Math.cos(rm) * 84).toFixed(1));
    mm.setAttribute('y2', (136 + Math.sin(rm) * 84).toFixed(1));
    const clamped = Math.max(1, Math.min(350, angZonaDeg));
    const rz = (clamped - 90) * (Math.PI / 180);
    const x2 = (140 + Math.cos(rz) * 96).toFixed(1);
    const y2 = (136 + Math.sin(rz) * 96).toFixed(1);
    const large = clamped > 180 ? 1 : 0;
    zr.setAttribute('d', `M140 136 L140 40 A96 96 0 ${large} 1 ${x2} ${y2} Z`);
  };
  return obj;
}

/** 5. Recibo de nómina con 5 días que se tachan a $0. */
export function crearReciboNomina(padre, { titulo = 'RECIBO SEMANAL', colorCab = C.rojo } = {}) {
  const dias = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES'];
  const filas = dias.map((d, i) => {
    const y = 104 + i * 44;
    return `
      <text x="34" y="${y}" font-family="${FUENTE_MONO}" font-size="18" font-weight="800" fill="${C.tinta}">${d}</text>
      <text class="val-${i}" x="246" y="${y}" text-anchor="end" font-family="${FUENTE_MONO}" font-size="18" font-weight="900" fill="${C.verde}">+1h</text>
      <line class="tachon-${i}" x1="28" y1="${y - 6}" x2="28" y2="${y - 6}" stroke="${C.rojo}" stroke-width="5" stroke-linecap="round"/>
    `;
  }).join('');
  const html = `<svg width="280" height="360" viewBox="0 0 280 360" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M12 12 H268 V338 L244 322 L220 338 L196 322 L172 338 L148 322 L124 338 L100 322 L76 338 L52 322 L28 338 L12 326 Z"
      fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="24" y="24" width="232" height="44" rx="8" fill="${colorCab}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="140" y="53" text-anchor="middle" font-size="18" font-weight="900" fill="#FFFFFF">${titulo}</text>
    ${filas}
    <line x1="28" y1="302" x2="252" y2="302" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="6 6"/>
    <text class="total-txt" x="140" y="325" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="19" font-weight="900" fill="${C.rojo}">TOTAL: $0.00</text>
  </svg>`;
  const obj = objeto(padre, html, 280, 360, { sombra: 8 });
  const tachones = dias.map((_, i) => obj.el.querySelector(`.tachon-${i}`));
  const vals = dias.map((_, i) => obj.el.querySelector(`.val-${i}`));
  obj.tachar = (p) => {
    const q = clamp01(p);
    dias.forEach((_, i) => {
      const local = clamp01((q - i * 0.16) / 0.22);
      const x2 = 28 + (250 - 28) * local;
      tachones[i].setAttribute('x2', x2.toFixed(1));
      vals[i].textContent = local > 0.6 ? '$0' : '+1h';
      vals[i].setAttribute('fill', local > 0.6 ? C.rojo : C.verde);
    });
  };
  return obj;
}

/** 6. Reloj checador con tarjeta deslizable. */
export function crearChecador(padre, { color = C.cielo } = {}) {
  const html = `<svg width="280" height="330" viewBox="0 0 280 330" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="tarjeta" transform="translate(0, 0)">
      <rect x="76" y="10" width="128" height="120" rx="10" fill="#FEF3C7" stroke="${C.tinta}" stroke-width="6"/>
      <text x="140" y="42" text-anchor="middle" font-size="16" font-weight="900" fill="${C.tinta}">ENTRADA</text>
      <text class="hora-tarj" x="140" y="76" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="24" font-weight="900" fill="${C.rojo}">--:--</text>
    </g>
    <rect x="28" y="106" width="224" height="204" rx="22" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="64" y="96" width="152" height="16" rx="6" fill="${C.tinta}"/>
    <rect x="64" y="144" width="152" height="66" rx="12" fill="#0F172A" stroke="${C.tinta}" stroke-width="5"/>
    <text class="lcd" x="140" y="187" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="28" font-weight="900" fill="${C.verde}">09:00</text>
    <text x="140" y="256" text-anchor="middle" font-size="20" font-weight="900" fill="${C.tinta}">CHECADOR</text>
  </svg>`;
  const obj = objeto(padre, html, 280, 330, { sombra: 8 });
  const tarj = obj.el.querySelector('.tarjeta');
  const ht = obj.el.querySelector('.hora-tarj');
  const lcd = obj.el.querySelector('.lcd');
  obj.registrar = (yDesp, txtTarj, txtLcd = '09:00') => {
    tarj.setAttribute('transform', `translate(0, ${yDesp.toFixed(1)})`);
    ht.textContent = txtTarj;
    lcd.textContent = txtLcd;
  };
  return obj;
}

/** 7. Caja de regalo "TU TIEMPO" que se abre hacia la empresa. */
export function crearCajaRegaloTiempo(padre, { color = C.rosa } = {}) {
  const html = `<svg width="280" height="290" viewBox="0 0 280 290" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="44" y="114" width="192" height="154" rx="16" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="122" y="114" width="36" height="154" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="64" y="170" width="152" height="44" rx="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <text x="140" y="200" text-anchor="middle" font-size="20" font-weight="900" fill="${C.tinta}">TU TIEMPO</text>
    <g class="tapa" transform="translate(0, 0) rotate(0 140 114)">
      <rect x="32" y="72" width="216" height="46" rx="12" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
      <rect x="122" y="72" width="36" height="46" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      <circle cx="116" cy="54" r="20" fill="none" stroke="${C.rojo}" stroke-width="10"/>
      <circle cx="164" cy="54" r="20" fill="none" stroke="${C.rojo}" stroke-width="10"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 280, 290, { sombra: 8 });
  const tapa = obj.el.querySelector('.tapa');
  obj.abrir = (q) => {
    const t = clamp01(q);
    tapa.setAttribute('transform', `translate(${(-18 * t).toFixed(1)}, ${(-36 * t).toFixed(1)}) rotate(${(-18 * t).toFixed(1)} 140 114)`);
  };
  return obj;
}

/** 8. Smartphone nocturno con notificaciones acumulándose. */
export function crearTelefonoNoche(padre, { color = '#475569' } = {}) {
  const html = `<svg width="260" height="380" viewBox="0 0 260 380" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="24" y="12" width="212" height="356" rx="34" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="38" y="42" width="184" height="296" rx="18" fill="#334155" stroke="${C.tinta}" stroke-width="4"/>
    <text x="130" y="84" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="30" font-weight="900" fill="#FFFFFF">21:15</text>
    <g class="n1" opacity="0">
      <rect x="48" y="106" width="164" height="58" rx="12" fill="#FFFFFF" stroke="${C.rojo}" stroke-width="4"/>
      <text x="62" y="130" font-size="14" font-weight="900" fill="${C.rojo}">JEFE</text>
      <text x="62" y="150" font-size="14" font-weight="800" fill="${C.tinta}">¿Me envías eso?</text>
    </g>
    <g class="n2" opacity="0">
      <rect x="48" y="176" width="164" height="58" rx="12" fill="#FFFFFF" stroke="${C.naranja}" stroke-width="4"/>
      <text x="62" y="200" font-size="14" font-weight="900" fill="${C.naranja}">GRUPO OFICINA</text>
      <text x="62" y="220" font-size="14" font-weight="800" fill="${C.tinta}">Urge para mañana</text>
    </g>
    <g class="n3" opacity="0">
      <rect x="48" y="246" width="164" height="58" rx="12" fill="${C.rojo}" stroke="#FFFFFF" stroke-width="3"/>
      <text x="130" y="281" text-anchor="middle" font-size="16" font-weight="900" fill="#FFFFFF">SÁBADO · 3 MSJ</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 260, 380, { sombra: 10 });
  const ns = [1, 2, 3].map((i) => obj.el.querySelector(`.n${i}`));
  obj.notifs = (p) => {
    const q = clamp01(p);
    ns.forEach((el, i) => {
      el.setAttribute('opacity', clamp01((q - i * 0.25) / 0.2).toFixed(2));
    });
  };
  return obj;
}

/** 9. Burbuja de chat gigante (21:00 — Trabajo real). */
export function crearBurbujaChat(padre, { hora = '21:00', texto = '¿Lo revisas hoy?', color = C.verde } = {}) {
  const html = `<svg width="360" height="220" viewBox="0 0 360 220" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M26 24 H334 A18 18 0 0 1 352 42 V154 A18 18 0 0 1 334 172 H82 L32 204 L46 172 H26 A18 18 0 0 1 8 154 V42 A18 18 0 0 1 26 24 Z"
      fill="#FFFFFF" stroke="${C.tinta}" stroke-width="8" stroke-linejoin="round"/>
    <rect x="28" y="42" width="108" height="32" rx="10" fill="${color}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="82" y="64" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="18" font-weight="900" fill="${C.tinta}">${hora}</text>
    <text x="32" y="122" font-size="28" font-weight="900" fill="${C.tinta}">${texto}</text>
    <path class="check" d="M294 138 L306 150 L328 124" fill="none" stroke="${C.violeta}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
  </svg>`;
  const obj = objeto(padre, html, 360, 220, { sombra: 8 });
  const chk = obj.el.querySelector('.check');
  obj.leido = (on) => {
    chk.setAttribute('opacity', on ? '1' : '0');
  };
  return obj;
}

/** 10. Hoja de horas / tabla que marca 0:00. */
export function crearHojaHoras(padre, { color = C.violeta } = {}) {
  const html = `<svg width="310" height="280" viewBox="0 0 310 280" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="12" y="14" width="286" height="252" rx="18" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="12" y="14" width="286" height="54" rx="14" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <text x="155" y="49" text-anchor="middle" font-size="20" font-weight="900" fill="#FFFFFF">HOJA DE HORAS</text>
    <line x1="190" y1="68" x2="190" y2="266" stroke="${C.tinta}" stroke-width="4"/>
    <line x1="12" y1="132" x2="298" y2="132" stroke="${C.tinta}" stroke-width="3" opacity="0.3"/>
    <line x1="12" y1="198" x2="298" y2="198" stroke="${C.tinta}" stroke-width="3" opacity="0.3"/>
    <text x="32" y="108" font-size="18" font-weight="800" fill="${C.tinta}">CHAT NOCHE</text>
    <text x="32" y="174" font-size="18" font-weight="800" fill="${C.tinta}">FIN SEMANA</text>
    <text x="32" y="240" font-size="18" font-weight="800" fill="${C.tinta}">SUELDO EXTRA</text>
    <text class="c1" x="244" y="108" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="22" font-weight="900" fill="${C.rojo}">0:00</text>
    <text class="c2" x="244" y="174" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="22" font-weight="900" fill="${C.rojo}">0:00</text>
    <text class="c3" x="244" y="240" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="22" font-weight="900" fill="${C.rojo}">$0</text>
  </svg>`;
  const obj = objeto(padre, html, 310, 280, { sombra: 8 });
  const cs = [1, 2, 3].map((i) => obj.el.querySelector(`.c${i}`));
  obj.marcarCero = (p) => {
    const q = clamp01(p);
    cs.forEach((el, i) => {
      el.setAttribute('opacity', clamp01((q - i * 0.2) / 0.2).toFixed(2));
    });
  };
  return obj;
}

/** 11. Portapapeles con sello animado "SIN REGISTRO". */
export function crearPortapapeles(padre, { titulo = 'HORAS EXTRA', color = C.naranja } = {}) {
  const html = `<svg width="270" height="330" viewBox="0 0 270 330" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="20" y="34" width="230" height="280" rx="18" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="38" y="54" width="194" height="240" rx="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="85" y="12" width="100" height="36" rx="10" fill="${C.tinta}"/>
    <text x="135" y="92" text-anchor="middle" font-size="20" font-weight="900" fill="${C.tinta}">${titulo}</text>
    <line x1="58" y1="124" x2="212" y2="124" stroke="${C.tinta}" stroke-width="4" opacity="0.35"/>
    <line x1="58" y1="156" x2="196" y2="156" stroke="${C.tinta}" stroke-width="4" opacity="0.35"/>
    <g class="sello" opacity="0" transform="translate(135, 224) scale(1.6) rotate(-10)">
      <rect x="-82" y="-30" width="164" height="60" rx="10" fill="none" stroke="${C.rojo}" stroke-width="7"/>
      <text x="0" y="8" text-anchor="middle" font-size="18" font-weight="900" fill="${C.rojo}">SIN REGISTRO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 270, 330, { sombra: 8 });
  const sello = obj.el.querySelector('.sello');
  obj.sellar = (q) => {
    const t = clamp01(q);
    const sc = 1.6 - 0.6 * t;
    sello.setAttribute('opacity', t.toFixed(2));
    sello.setAttribute('transform', `translate(135, 224) scale(${sc.toFixed(2)}) rotate(-10)`);
  };
  return obj;
}

/** 12. Balanza desequilibrada: mucho trabajo vs poco pago. */
export function crearBalanza(padre, { color = C.azulMarca } = {}) {
  const html = `<svg width="360" height="300" viewBox="0 0 360 300" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="168" y="64" width="24" height="206" rx="8" fill="${C.tinta}"/>
    <rect x="96" y="254" width="168" height="26" rx="12" fill="${C.tinta}"/>
    <g class="brazo" transform="rotate(0 180 76)">
      <rect x="34" y="68" width="292" height="16" rx="8" fill="${color}" stroke="${C.tinta}" stroke-width="5"/>
      <!-- Plato izquierdo (trabajo pesado) -->
      <line x1="54" y1="84" x2="54" y2="158" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="14" y="158" width="80" height="20" rx="8" fill="${C.tinta}"/>
      <rect x="22" y="114" width="64" height="44" rx="8" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="54" y="143" text-anchor="middle" font-size="16" font-weight="900" fill="#FFFFFF">HORAS</text>
      <!-- Plato derecho (pago mínimo) -->
      <line x1="306" y1="84" x2="306" y2="158" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="266" y="158" width="80" height="20" rx="8" fill="${C.tinta}"/>
      <circle cx="306" cy="138" r="20" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="306" y="145" text-anchor="middle" font-size="20" font-weight="900" fill="${C.tinta}">$</text>
    </g>
    <circle cx="180" cy="76" r="16" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="5"/>
  </svg>`;
  const obj = objeto(padre, html, 360, 300, { sombra: 8 });
  const brazo = obj.el.querySelector('.brazo');
  obj.inclinar = (deg) => {
    brazo.setAttribute('transform', `rotate(${deg.toFixed(2)} 180 76)`);
  };
  return obj;
}

/** 13. Trituradora de papel destruyendo "1 HORA EXTRA". */
export function crearTrituradora(padre, { color = '#CBD5E1' } = {}) {
  const html = `<svg width="280" height="320" viewBox="0 0 280 320" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="hoja" transform="translate(0, 0)">
      <rect x="64" y="10" width="152" height="120" rx="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
      <text x="140" y="54" text-anchor="middle" font-size="20" font-weight="900" fill="${C.rojo}">1 HORA EXTRA</text>
      <text x="140" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="${C.tinta}">SIN REGISTRO</text>
    </g>
    <rect x="24" y="108" width="232" height="132" rx="20" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="52" y="100" width="176" height="16" rx="6" fill="${C.tinta}"/>
    <text x="140" y="180" text-anchor="middle" font-size="19" font-weight="900" fill="${C.tinta}">TRITURADORA</text>
    <g class="tiras" opacity="0">
      <rect x="74" y="240" width="16" height="62" rx="4" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
      <rect x="106" y="240" width="16" height="72" rx="4" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
      <rect x="138" y="240" width="16" height="58" rx="4" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
      <rect x="170" y="240" width="16" height="68" rx="4" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="4"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 280, 320, { sombra: 8 });
  const hoja = obj.el.querySelector('.hoja');
  const tiras = obj.el.querySelector('.tiras');
  obj.triturar = (q) => {
    const t = clamp01(q);
    hoja.setAttribute('transform', `translate(0, ${(t * 82).toFixed(1)})`);
    tiras.setAttribute('opacity', clamp01((t - 0.2) / 0.4).toFixed(2));
  };
  return obj;
}

/** 14. Calendario festivo donde una etiqueta gris "1X NORMAL" tapa el "2X". */
export function crearCalendarioFestivo2X(padre, { colorCab = C.rojo } = {}) {
  const html = `<svg width="260" height="300" viewBox="0 0 260 300" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="14" y="30" width="232" height="252" rx="22" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="14" y="30" width="232" height="64" rx="18" fill="${colorCab}" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="52" y="10" width="22" height="42" rx="9" fill="${C.tinta}"/>
    <rect x="186" y="10" width="22" height="42" rx="9" fill="${C.tinta}"/>
    <text x="130" y="72" text-anchor="middle" font-size="24" font-weight="900" fill="#FFFFFF">FESTIVO</text>
    <text x="130" y="176" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="72" font-weight="900" fill="${C.verde}">2X</text>
    <g class="etiqueta" opacity="0" transform="translate(130, 168) scale(1.4) rotate(-6)">
      <rect x="-92" y="-32" width="184" height="64" rx="12" fill="#E2E8F0" stroke="${C.tinta}" stroke-width="6"/>
      <text x="0" y="9" text-anchor="middle" font-size="22" font-weight="900" fill="${C.rojo}">1X NORMAL</text>
    </g>
    <text x="130" y="256" text-anchor="middle" font-size="18" font-weight="900" fill="${C.tinta}">PAGO DE LEY</text>
  </svg>`;
  const obj = objeto(padre, html, 260, 300, { sombra: 8 });
  const etq = obj.el.querySelector('.etiqueta');
  obj.tapar = (q) => {
    const t = clamp01(q);
    etq.setAttribute('opacity', t.toFixed(2));
    etq.setAttribute('transform', `translate(130, 168) scale(${(1.4 - 0.4 * t).toFixed(2)}) rotate(-6)`);
  };
  return obj;
}

/** 15. Libro de la Ley que se abre mostrando "2X PAGO DOBLE". */
export function crearLibroLey(padre, { color = C.azulMarca } = {}) {
  const html = `<svg width="340" height="250" viewBox="0 0 340 250" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="16" y="24" width="308" height="206" rx="16" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="30" y="36" width="136" height="180" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="174" y="36" width="136" height="180" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <text x="98" y="94" text-anchor="middle" font-size="22" font-weight="900" fill="${C.tinta}">LA LEY</text>
    <line x1="48" y1="120" x2="148" y2="120" stroke="${C.tinta}" stroke-width="4" opacity="0.4"/>
    <line x1="48" y1="146" x2="148" y2="146" stroke="${C.tinta}" stroke-width="4" opacity="0.4"/>
    <line x1="48" y1="172" x2="128" y2="172" stroke="${C.tinta}" stroke-width="4" opacity="0.4"/>
    <text class="doble" x="242" y="132" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="56" font-weight="900" fill="${C.verde}" opacity="0">2X</text>
    <text class="sub" x="242" y="170" text-anchor="middle" font-size="18" font-weight="900" fill="${C.tinta}" opacity="0">DOBLE</text>
  </svg>`;
  const obj = objeto(padre, html, 340, 250, { sombra: 8 });
  const dbl = obj.el.querySelector('.doble');
  const sub = obj.el.querySelector('.sub');
  obj.revelar = (q) => {
    const t = clamp01(q);
    dbl.setAttribute('opacity', t.toFixed(2));
    sub.setAttribute('opacity', t.toFixed(2));
  };
  return obj;
}

/** 16. Billetera abierta donde el dinero se escapa ($0). */
export function crearBilleteraVacia(padre, { color = '#92400E' } = {}) {
  const html = `<svg width="280" height="240" viewBox="0 0 280 240" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="24" y="54" width="232" height="164" rx="22" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="164" y="106" width="102" height="60" rx="14" fill="#FDE68A" stroke="${C.tinta}" stroke-width="6"/>
    <circle cx="196" cy="136" r="10" fill="${C.tinta}"/>
    <text class="saldo" x="96" y="148" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="44" font-weight="900" fill="#FFFFFF">$0</text>
  </svg>`;
  const obj = objeto(padre, html, 280, 240, { sombra: 8 });
  return obj;
}

/** 17. Megáfono "RECLAMA" con ondas animadas. */
export function crearMegafono(padre, { color = C.naranja } = {}) {
  const html = `<svg width="320" height="240" viewBox="0 0 320 240" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M40 96 L194 34 V206 L40 144 Z" fill="${color}" stroke="${C.tinta}" stroke-width="8" stroke-linejoin="round"/>
    <rect x="52" y="142" width="32" height="66" rx="10" fill="${C.tinta}"/>
    <path class="o1" d="M222 80 Q248 120 222 160" fill="none" stroke="${C.rojo}" stroke-width="9" stroke-linecap="round" opacity="0"/>
    <path class="o2" d="M254 54 Q292 120 254 186" fill="none" stroke="${C.verde}" stroke-width="9" stroke-linecap="round" opacity="0"/>
  </svg>`;
  const obj = objeto(padre, html, 320, 240, { sombra: 8 });
  const o1 = obj.el.querySelector('.o1');
  const o2 = obj.el.querySelector('.o2');
  obj.ondas = (t) => {
    const a = (Math.sin(t * 7) + 1) * 0.5;
    const b = (Math.sin(t * 7 - 1.2) + 1) * 0.5;
    o1.setAttribute('opacity', (0.3 + 0.7 * a).toFixed(2));
    o2.setAttribute('opacity', (0.2 + 0.8 * b).toFixed(2));
  };
  return obj;
}

/** 18. Carpeta de evidencias con 3 comprobantes que entran. */
export function crearCarpetaEvidencia(padre, { color = C.amarillo } = {}) {
  const html = `<svg width="300" height="280" viewBox="0 0 300 280" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="24" y="42" width="252" height="218" rx="18" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <g class="doc1" transform="translate(0, -40)" opacity="0">
      <rect x="46" y="34" width="120" height="90" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
      <text x="106" y="72" text-anchor="middle" font-size="16" font-weight="900" fill="${C.tinta}">CHATS</text>
    </g>
    <g class="doc2" transform="translate(0, -40)" opacity="0">
      <rect x="134" y="44" width="120" height="90" rx="8" fill="#DCFCE7" stroke="${C.tinta}" stroke-width="5"/>
      <text x="194" y="82" text-anchor="middle" font-size="16" font-weight="900" fill="${C.tinta}">RECIBOS</text>
    </g>
    <path d="M18 112 H282 V246 A18 18 0 0 1 264 264 H36 A18 18 0 0 1 18 246 Z" fill="${color}" stroke="${C.tinta}" stroke-width="8"/>
    <rect x="64" y="156" width="172" height="52" rx="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <text x="150" y="190" text-anchor="middle" font-size="22" font-weight="900" fill="${C.rojo}">EVIDENCIA</text>
  </svg>`;
  const obj = objeto(padre, html, 300, 280, { sombra: 8 });
  const d1 = obj.el.querySelector('.doc1');
  const d2 = obj.el.querySelector('.doc2');
  obj.archivar = (p) => {
    const q1 = clamp01(p * 2);
    const q2 = clamp01((p - 0.35) * 2);
    d1.setAttribute('opacity', q1.toFixed(2));
    d1.setAttribute('transform', `translate(0, ${(-40 + 40 * q1).toFixed(1)})`);
    d2.setAttribute('opacity', q2.toFixed(2));
    d2.setAttribute('transform', `translate(0, ${(-40 + 40 * q2).toFixed(1)})`);
  };
  return obj;
}

/** 19. Checklist interactivo de 3 pasos con checkmarks SVG animados. */
export function crearChecklistPasos(padre, { color = C.verde } = {}) {
  const pasos = ['1. REGISTRA', '2. HABLA', '3. EXIGE'];
  const filas = pasos.map((txt, i) => {
    const y = 78 + i * 74;
    return `
      <rect x="30" y="${y - 32}" width="44" height="44" rx="10" fill="#F8FAFC" stroke="${C.tinta}" stroke-width="5"/>
      <path class="chk-${i}" d="M40 ${y - 10} L50 ${y + 2} L68 ${y - 22}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
      <text x="92" y="${y - 2}" font-size="26" font-weight="900" fill="${C.tinta}">${txt}</text>
    `;
  }).join('');
  const html = `<svg width="320" height="290" viewBox="0 0 320 290" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="14" width="300" height="262" rx="22" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="8"/>
    ${filas}
  </svg>`;
  const obj = objeto(padre, html, 320, 290, { sombra: 9 });
  const chks = [0, 1, 2].map((i) => obj.el.querySelector(`.chk-${i}`));
  obj.marcar = (q1, q2, q3) => {
    [q1, q2, q3].forEach((v, i) => {
      chks[i].setAttribute('opacity', clamp01(v).toFixed(2));
    });
  };
  return obj;
}

/** 20. Escudo / trofeo final de tiempo recuperado. */
export function crearEscudoTiempo(padre, { color = C.verde } = {}) {
  const html = `<svg width="280" height="310" viewBox="0 0 280 310" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M140 16 L246 58 V152 C246 226 140 292 140 292 C140 292 34 226 34 152 V58 Z"
      fill="${color}" stroke="${C.tinta}" stroke-width="8" stroke-linejoin="round"/>
    <circle cx="140" cy="144" r="62" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <text x="140" y="160" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="52" font-weight="900" fill="${C.tinta}">100%</text>
    <text x="140" y="242" text-anchor="middle" font-size="20" font-weight="900" fill="${C.tinta}">TU TIEMPO</text>
  </svg>`;
  return objeto(padre, html, 280, 310, { sombra: 9 });
}

/** 21. Contador acumulado de horas regaladas (odómetro narrativo). */
export function crearContadorAcumulado(padre, { etiqueta = 'ACUMULADO', valorInicial = '0.0H', color = C.rojo } = {}) {
  const html = `<svg width="250" height="106" viewBox="0 0 250 106" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="238" height="94" rx="16" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="18" y="16" width="214" height="24" rx="6" fill="${color}"/>
    <text x="125" y="34" text-anchor="middle" font-size="14" font-weight="900" fill="#FFFFFF">${etiqueta}</text>
    <text class="val" x="125" y="82" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="38" font-weight="900" fill="${C.tinta}">${valorInicial}</text>
  </svg>`;
  const obj = objeto(padre, html, 250, 106, { sombra: 7 });
  const val = obj.el.querySelector('.val');
  obj.valor = (txt, alerta = false) => {
    val.textContent = txt;
    val.setAttribute('fill', alerta ? C.rojo : C.tinta);
  };
  return obj;
}

/** 22. Ficha de persona / caso (Laura). */
export function crearFichaPersona(padre, { nombre = 'LAURA', sub = 'CONTRATO 40H', color = C.cielo } = {}) {
  const html = `<svg width="240" height="260" viewBox="0 0 240 260" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="14" width="220" height="234" rx="20" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="10" y="14" width="220" height="54" rx="16" fill="${color}" stroke="${C.tinta}" stroke-width="7"/>
    <text x="120" y="49" text-anchor="middle" font-size="22" font-weight="900" fill="${C.tinta}">${nombre}</text>
    <circle cx="120" cy="116" r="30" fill="${C.durazno}" stroke="${C.tinta}" stroke-width="5"/>
    <path d="M74 184 C74 154 166 154 166 184 Z" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="26" y="198" width="188" height="34" rx="8" fill="#F1F5F9" stroke="${C.tinta}" stroke-width="4"/>
    <text class="sub" x="120" y="221" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="16" font-weight="900" fill="${C.tinta}">${sub}</text>
  </svg>`;
  const obj = objeto(padre, html, 240, 260, { sombra: 8 });
  const s = obj.el.querySelector('.sub');
  obj.estado = (txt, rojo = false) => {
    s.textContent = txt;
    s.setAttribute('fill', rojo ? C.rojo : C.tinta);
  };
  return obj;
}

/** 23. Bloque apilable de horas perdidas (para sumar torres en Beats 5, 7, 9, 13). */
export function crearBloqueHoras(padre, { etiqueta = '+2.5H', sub = 'SEMANAL', color = C.naranja } = {}) {
  const html = `<svg width="240" height="76" viewBox="0 0 240 76" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="228" height="64" rx="14" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="26" y="47" font-family="${FUENTE_MONO}" font-size="28" font-weight="900" fill="#FFFFFF">${etiqueta}</text>
    <text x="214" y="45" text-anchor="end" font-size="16" font-weight="900" fill="${C.tinta}">${sub}</text>
  </svg>`;
  return objeto(padre, html, 240, 76, { sombra: 6 });
}

/** 24. Bitácora propia (cuaderno de registro diario). */
export function crearBitacora(padre, { color = C.amarillo } = {}) {
  const html = `<svg width="250" height="300" viewBox="0 0 250 300" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="22" y="14" width="214" height="272" rx="16" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="22" y="14" width="214" height="50" rx="14" fill="${color}" stroke="${C.tinta}" stroke-width="7"/>
    <text x="129" y="47" text-anchor="middle" font-size="20" font-weight="900" fill="${C.tinta}">BITÁCORA</text>
    <g class="l1" opacity="0">
      <text x="44" y="106" font-family="${FUENTE_MONO}" font-size="18" font-weight="900" fill="${C.tinta}">08:45  ENTRADA</text>
      <line x1="44" y1="118" x2="210" y2="118" stroke="${C.tinta}" stroke-width="3" opacity="0.25"/>
    </g>
    <g class="l2" opacity="0">
      <text x="44" y="156" font-family="${FUENTE_MONO}" font-size="18" font-weight="900" fill="${C.tinta}">12:30  COMIDA</text>
      <line x1="44" y1="168" x2="210" y2="168" stroke="${C.tinta}" stroke-width="3" opacity="0.25"/>
    </g>
    <g class="l3" opacity="0">
      <text x="44" y="206" font-family="${FUENTE_MONO}" font-size="18" font-weight="900" fill="${C.rojo}">21:00  WHATSAPP</text>
      <line x1="44" y1="218" x2="210" y2="218" stroke="${C.tinta}" stroke-width="3" opacity="0.25"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 250, 300, { sombra: 8 });
  const ls = [1, 2, 3].map((i) => obj.el.querySelector(`.l${i}`));
  obj.anotar = (p) => {
    const q = clamp01(p);
    ls.forEach((el, i) => el.setAttribute('opacity', clamp01((q - i * 0.25) / 0.2).toFixed(2)));
  };
  return obj;
}

/** 25. Correo de confirmación de horas extra. */
export function crearCorreoConfirmacion(padre, { color = C.verde } = {}) {
  const html = `<svg width="270" height="220" viewBox="0 0 270 220" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="14" width="250" height="192" rx="18" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7"/>
    <path d="M14 26 L135 112 L256 26" fill="none" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="34" y="118" width="202" height="44" rx="10" fill="#DCFCE7" stroke="${C.tinta}" stroke-width="4"/>
    <text x="135" y="146" text-anchor="middle" font-size="16" font-weight="900" fill="${C.tinta}">CONFIRMAR HORA EXTRA</text>
    <g class="enviado" opacity="0" transform="translate(196, 54) rotate(-8)">
      <rect x="-56" y="-20" width="112" height="40" rx="10" fill="${color}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="7" text-anchor="middle" font-size="16" font-weight="900" fill="${C.tinta}">ENVIADO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 270, 220, { sombra: 8 });
  const env = obj.el.querySelector('.enviado');
  obj.enviar = (q) => {
    env.setAttribute('opacity', clamp01(q).toFixed(2));
  };
  return obj;
}

