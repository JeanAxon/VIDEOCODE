// Ilustraciones editoriales prácticas y creativas para `cuenta_congelada`.
// Cada componente ilustra literalmente lo que narra el beat (cero repetición monótona,
// cero emojis, 100 % SVG vectorial determinista con trazo editorial #101828).
import { objeto, lim, mezcla, FUENTE, FUENTE_MONO } from '@libreria/papel2d/index.js';
import { C, svgCopo } from './hielada.js';

const T = C.tinta;

// ---------------------------------------------------------------- ACTO 1 (Beats 1–4)

/** Recibo rojo escupido por el cajero: "RECHAZADO · $0" (Beat 02). 220×160. */
export function crearReciboRechazado(padre) {
  const html = `<svg width="220" height="160" viewBox="0 0 220 160">
    <path d="M16 10 H204 V142 L188 130 L172 144 L156 130 L140 144 L124 130 L108 144 L92 130 L76 144 L60 130 L44 144 L28 130 L16 142 Z"
      fill="#FFF5F4" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="28" y="24" width="164" height="36" rx="8" fill="${C.rojo}" stroke="${T}" stroke-width="4"/>
    <text x="110" y="49" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="#FFF">RECHAZADO</text>
    <text x="110" y="92" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="30" fill="${T}">$0.00</text>
    <text x="110" y="116" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="14" fill="#7A2E28">CUENTA BLOQUEADA</text>
  </svg>`;
  return objeto(padre, html, 220, 160, { sombra: 6 });
}

/** Urna/caja legal transparente "MASA HEREDITARIA" con cinta amarilla policial/legal (Beat 04). 520×340. */
export function crearUrnaHerencia(padre) {
  const html = `<div style="width:520px;height:340px;position:relative;font-family:${FUENTE}">
    <svg width="520" height="340" viewBox="0 0 520 340">
      <!-- Base de pedestal legal -->
      <rect x="30" y="276" width="460" height="48" rx="12" fill="${C.azul}" stroke="${T}" stroke-width="6"/>
      <text x="260" y="308" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="23" letter-spacing="2" fill="#FFF">MASA HEREDITARIA</text>
      <!-- Caja de vidrio blindado -->
      <rect x="52" y="34" width="416" height="246" rx="22" fill="rgba(228,246,253,0.72)" stroke="${T}" stroke-width="7"/>
      <!-- Reflejos del vidrio -->
      <path d="M90 42 L135 42 L95 272 L56 272 Z" fill="rgba(255,255,255,0.55)"/>
      <path d="M150 42 L168 42 L128 272 L110 272 Z" fill="rgba(255,255,255,0.4)"/>
      <!-- Fajo de billetes y monedas adentro -->
      <g transform="translate(132 108)">
        <rect x="0" y="42" width="256" height="96" rx="14" fill="${C.verde}" stroke="${T}" stroke-width="6"/>
        <rect x="14" y="22" width="228" height="96" rx="14" fill="#22C86E" stroke="${T}" stroke-width="6"/>
        <rect x="104" y="22" width="48" height="96" fill="${C.ambar}" stroke="${T}" stroke-width="5"/>
        <text x="128" y="80" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="38" fill="${T}">$</text>
        <text x="128" y="128" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="#FFF">$12.400</text>
      </g>
      <!-- Balanza de la ley arriba -->
      <g transform="translate(260 34)">
        <circle cx="0" cy="0" r="28" fill="${C.ambar}" stroke="${T}" stroke-width="6"/>
        <path d="M-14 6 L14 6 M0 -12 L0 10 M-11 -4 L11 -4" stroke="${T}" stroke-width="4" stroke-linecap="round"/>
      </g>
    </svg>
    <!-- Cinta amarilla cruzada (aparece con qCinta) -->
    <div class="cinta" style="position:absolute;left:-14px;top:128px;width:548px;height:46px;background:${C.ambar};border:5px solid ${T};border-radius:8px;transform:rotate(-8deg);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:22px;letter-spacing:.12em;color:${T};box-shadow:0 6px 0 rgba(16,24,40,.22);opacity:0">SIN DUEÑO LEGAL · EN ESPERA</div>
  </div>`;
  const obj = objeto(padre, html, 520, 340);
  const elCinta = obj.el.querySelector('.cinta');
  obj.ponerCinta = (q) => {
    if (!elCinta) return;
    elCinta.style.opacity = String(lim(q));
    elCinta.style.transform = `rotate(-8deg) scale(${mezcla(1.5, 1, lim(q)).toFixed(3)})`;
  };
  return obj;
}

// ---------------------------------------------------------------- ACTO 2 (Beats 5–8)

/** Cadena automática práctica: [REGISTRO] → señal → [SERVIDOR BANCO] → interruptor ACTIVA/CONGELADA (Beat 05). 600×380. */
export function crearCadenaBloqueo(padre) {
  const html = `<div style="width:600px;height:380px;position:relative;font-family:${FUENTE}">
    <svg width="600" height="380" viewBox="0 0 600 380">
      <!-- Nodo 1: Registro Civil -->
      <rect x="18" y="34" width="186" height="148" rx="20" fill="#FFF" stroke="${T}" stroke-width="6"/>
      <rect x="18" y="34" width="186" height="44" rx="16" fill="${C.azul}" stroke="${T}" stroke-width="6"/>
      <text x="111" y="63" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="#FFF">REGISTRO</text>
      <rect x="44" y="96" width="134" height="14" rx="7" fill="#D4E4F2"/>
      <rect x="44" y="120" width="96" height="14" rx="7" fill="#D4E4F2"/>
      <circle cx="158" cy="146" r="18" fill="${C.rojo}" stroke="${T}" stroke-width="4"/>
      <text x="158" y="153" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="#FFF">!</text>

      <!-- Cable / flecha de señal -->
      <line x1="208" y1="108" x2="386" y2="108" stroke="${T}" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
      <polygon points="396,108 372,92 372,124" fill="${T}"/>
      <g class="pulso">
        <circle cx="300" cy="108" r="24" fill="${C.rojo}" stroke="${T}" stroke-width="5"/>
        <path d="M294 96 L306 108 L296 108 L308 120" fill="none" stroke="#FFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>

      <!-- Nodo 2: Servidor del Banco -->
      <rect x="396" y="34" width="186" height="148" rx="20" fill="#173552" stroke="${T}" stroke-width="6"/>
      <rect x="416" y="56" width="146" height="28" rx="8" fill="#0E2233" stroke="${T}" stroke-width="4"/>
      <circle cx="436" cy="70" r="6" fill="${C.cianPantalla}"/>
      <circle cx="456" cy="70" r="6" fill="${C.cianPantalla}"/>
      <rect x="416" y="96" width="146" height="28" rx="8" fill="#0E2233" stroke="${T}" stroke-width="4"/>
      <circle cx="436" cy="110" r="6" fill="${C.rojo}"/>
      <text x="489" y="160" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="#FFF">SISTEMA BANCO</text>

      <!-- Interruptor gigante abajo -->
      <g transform="translate(80 226)">
        <rect class="track" x="0" y="0" width="440" height="114" rx="57" fill="${C.verde}" stroke="${T}" stroke-width="7"/>
        <text class="lblEstado" x="255" y="69" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="34" fill="${T}">ACTIVA</text>
        <circle class="perilla" cx="62" cy="57" r="44" fill="#FFF" stroke="${T}" stroke-width="7"/>
      </g>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 600, 380);
  const elTrack = obj.el.querySelector('.track');
  const elPerilla = obj.el.querySelector('.perilla');
  const elLbl = obj.el.querySelector('.lblEstado');
  const elPulso = obj.el.querySelector('.pulso');
  obj.estado = (qSenal, qSwitch) => {
    const qs = lim(qSenal);
    const qw = lim(qSwitch);
    if (elPulso) {
      elPulso.setAttribute('transform', `translate(${mezcla(-80, 75, qs).toFixed(1)} 0)`);
      elPulso.style.opacity = qs > 0.02 && qs < 0.98 ? '1' : '0';
    }
    if (elPerilla) elPerilla.setAttribute('cx', mezcla(62, 378, qw).toFixed(1));
    if (elTrack) elTrack.setAttribute('fill', qw > 0.5 ? C.cian : C.verde);
    if (elLbl) {
      elLbl.textContent = qw > 0.5 ? 'BAJO CERO' : 'ACTIVA';
      elLbl.setAttribute('x', qw > 0.5 ? '185' : '255');
    }
  };
  return obj;
}

/** Escena práctica anti-robo: mano con guante intentando agarrar billetes + escudo de hielo que la frena (Beat 06). 580×360. */
export function crearEscenaEscudo(padre) {
  const html = `<div style="width:580px;height:360px;position:relative;font-family:${FUENTE}">
    <svg width="580" height="360" viewBox="0 0 580 360">
      <!-- Bóveda/ahorros a la derecha -->
      <g transform="translate(360 90)">
        <rect x="0" y="20" width="190" height="170" rx="22" fill="#FFF" stroke="${T}" stroke-width="7"/>
        <rect x="24" y="62" width="142" height="68" rx="12" fill="${C.verde}" stroke="${T}" stroke-width="5"/>
        <text x="95" y="108" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="34" fill="#FFF">$12.400</text>
        <text x="95" y="168" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.azul}">AHORRO FAMILIAR</text>
      </g>

      <!-- Mano desconocida entrando desde la izquierda -->
      <g class="mano">
        <rect x="-20" y="156" width="150" height="58" rx="16" fill="#2D3748" stroke="${T}" stroke-width="6"/>
        <path d="M124 152 H198 C212 152 218 164 210 172 H178 V180 H216 C228 180 228 196 216 196 H178 V204 H206 C218 204 218 220 206 220 H124 Z"
          fill="#4A5568" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
        <rect x="130" y="122" width="84" height="50" rx="8" fill="${C.azul}" stroke="${T}" stroke-width="5" transform="rotate(-12 172 147)"/>
        <text x="172" y="152" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="13" fill="#FFF" transform="rotate(-12 172 147)">TARJETA</text>
      </g>

      <!-- Escudo de hielo gigante cayendo al centro -->
      <g class="escudo" transform="translate(290 180)">
        <path d="M0 -132 L106 -86 V12 C106 82 54 128 0 152 C-54 128 -106 82 -106 12 V-86 Z"
          fill="${C.cian}" stroke="${T}" stroke-width="8" stroke-linejoin="round"/>
        <path d="M0 -106 L82 -70 V10 C82 64 42 102 0 122 C-42 102 -82 64 -82 10 V-70 Z"
          fill="${C.hieloClaro}" stroke="${T}" stroke-width="5"/>
        <g transform="translate(-44 -44)">${svgCopo(C.azul, 5, 88)}</g>
      </g>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 580, 360);
  const elMano = obj.el.querySelector('.mano');
  const elEscudo = obj.el.querySelector('.escudo');
  obj.animar = (qMano, qEscudo) => {
    const qm = lim(qMano);
    const qe = lim(qEscudo);
    if (elMano) {
      const retroceso = qe > 0.3 ? (qe - 0.3) * 45 : 0;
      elMano.setAttribute('transform', `translate(${(mezcla(-140, 26, qm) - retroceso).toFixed(1)} 0)`);
    }
    if (elEscudo) {
      const y = mezcla(-240, 180, qe);
      const sc = mezcla(1.35, 1, qe);
      elEscudo.setAttribute('transform', `translate(290 ${y.toFixed(1)}) scale(${sc.toFixed(3)})`);
      elEscudo.style.opacity = qe > 0.01 ? '1' : '0';
    }
  };
  return obj;
}

/** Cámara de seguridad + teclado PIN + martillo legal (Beat 07: retirar con clave es fraude). 560×360. */
export function crearEscenaFraude(padre) {
  const html = `<div style="width:560px;height:360px;position:relative;font-family:${FUENTE}">
    <svg width="560" height="360" viewBox="0 0 560 360">
      <!-- Cámara de seguridad arriba izquierda -->
      <g transform="translate(46 28)">
        <rect x="0" y="10" width="150" height="68" rx="14" fill="#233042" stroke="${T}" stroke-width="6"/>
        <polygon points="150,24 186,8 186,80 150,64" fill="#3B4D63" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
        <circle class="recDot" cx="32" cy="44" r="10" fill="${C.rojo}"/>
        <text x="54" y="51" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="#FFF">REC</text>
      </g>

      <!-- Pantalla PIN **** -->
      <g transform="translate(56 146)">
        <rect x="0" y="0" width="230" height="154" rx="20" fill="${C.pantalla}" stroke="${T}" stroke-width="7"/>
        <text x="115" y="42" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="16" fill="${C.cianPantalla}">CLAVE DEL FALLECIDO</text>
        <rect x="26" y="60" width="178" height="58" rx="12" fill="#173552" stroke="${C.cianPantalla}" stroke-width="3"/>
        <text x="115" y="104" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="38" letter-spacing="8" fill="#FFF">****</text>
        <text x="115" y="140" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="14" fill="#FF8A7A">REGISTRADO EN CÁMARA</text>
      </g>

      <!-- Mazo de juez a la derecha -->
      <g class="mazo" transform="translate(415 190)">
        <rect x="-12" y="12" width="24" height="122" rx="10" fill="#B4530A" stroke="${T}" stroke-width="6"/>
        <rect x="-74" y="-44" width="148" height="62" rx="16" fill="#D97706" stroke="${T}" stroke-width="6"/>
        <rect x="-56" y="-44" width="20" height="62" fill="${C.ambar}" stroke="${T}" stroke-width="4"/>
        <rect x="36" y="-44" width="20" height="62" fill="${C.ambar}" stroke="${T}" stroke-width="4"/>
        <!-- Base de golpe -->
        <rect x="-78" y="114" width="156" height="24" rx="8" fill="${T}"/>
      </g>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 560, 360);
  const elMazo = obj.el.querySelector('.mazo');
  const elDot = obj.el.querySelector('.recDot');
  obj.golpear = (t, qGolpe) => {
    if (elDot) elDot.style.opacity = Math.sin(t * 10) > 0 ? '1' : '0.25';
    if (elMazo) {
      const ang = mezcla(-42, 0, lim(qGolpe));
      elMazo.setAttribute('transform', `translate(415 190) rotate(${ang.toFixed(1)} 0 90)`);
    }
  };
  return obj;
}

/** Factura ilustrada con ícono real (luz, agua, renta, gastos) y sello VENCIDO (Beat 08). 180×150. */
export function crearFacturaIcono(padre, { tipo = 'luz', titulo = 'LUZ', monto = '$140', color = C.ambar } = {}) {
  const iconos = {
    luz: `<path d="M96 34 L76 66 H94 L84 96 L114 58 H96 Z" fill="${C.ambar}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>`,
    agua: `<path d="M90 34 C90 34 114 64 114 78 C114 91 103 100 90 100 C77 100 66 91 66 78 C66 64 90 34 90 34 Z" fill="${C.cian}" stroke="${T}" stroke-width="4"/>`,
    casa: `<path d="M62 66 L90 40 L118 66 V98 H62 Z" fill="${C.azul}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/><rect x="82" y="76" width="16" height="22" fill="#FFF" stroke="${T}" stroke-width="3"/>`,
    salud: `<rect x="82" y="42" width="16" height="52" rx="4" fill="${C.rojo}" stroke="${T}" stroke-width="4"/><rect x="64" y="60" width="52" height="16" rx="4" fill="${C.rojo}" stroke="${T}" stroke-width="4"/>`,
  };
  const html = `<svg width="180" height="150" viewBox="0 0 180 150">
    <rect x="8" y="8" width="164" height="134" rx="18" fill="#FFF" stroke="${T}" stroke-width="6"/>
    <rect x="8" y="8" width="164" height="26" rx="14" fill="${color}" stroke="${T}" stroke-width="6"/>
    ${iconos[tipo] || iconos.luz}
    <text x="90" y="124" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${T}">${titulo} · ${monto}</text>
  </svg>`;
  return objeto(padre, html, 180, 150, { sombra: 5 });
}

// ---------------------------------------------------------------- ACTO 3 (Beats 9–12)

/** Reloj de arena helado gigante con monedas cayendo grano a grano (Beat 09). 340×400. */
export function crearRelojArenaHielo(padre) {
  const html = `<svg width="340" height="400" viewBox="0 0 340 400">
    <!-- Tapas superior e inferior -->
    <rect x="44" y="18" width="252" height="28" rx="12" fill="${C.azul}" stroke="${T}" stroke-width="7"/>
    <rect x="44" y="354" width="252" height="28" rx="12" fill="${C.azul}" stroke="${T}" stroke-width="7"/>
    <!-- Ampolla de vidrio -->
    <path d="M72 46 H268 C268 130 202 182 184 200 C202 218 268 270 268 354 H72 C72 270 138 218 156 200 C138 182 72 130 72 46 Z"
      fill="rgba(228,246,253,0.85)" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
    <!-- Arena / saldo arriba (se vacía) -->
    <polygon class="arriba" points="96,86 244,86 170,188" fill="${C.cian}" stroke="${T}" stroke-width="4"/>
    <!-- Hilo cayendo -->
    <line class="hilo" x1="170" y1="196" x2="170" y2="340" stroke="${C.ambar}" stroke-width="6" stroke-dasharray="10 8"/>
    <!-- Montículo abajo (crece) -->
    <polygon class="abajo" points="170,348 100,348 240,348" fill="${C.ambar}" stroke="${T}" stroke-width="4"/>
    <!-- Moneda cayendo -->
    <g class="moneda" transform="translate(170 240)">
      <circle cx="0" cy="0" r="18" fill="${C.ambar}" stroke="${T}" stroke-width="5"/>
      <text x="0" y="7" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="20" fill="${T}">$</text>
    </g>
    <!-- Símbolo ? congelado -->
    <rect x="116" y="176" width="108" height="44" rx="12" fill="#FFF" stroke="${T}" stroke-width="5"/>
    <text x="170" y="206" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.azul}">SIN USO</text>
  </svg>`;
  const obj = objeto(padre, html, 340, 400);
  const elArr = obj.el.querySelector('.arriba');
  const elAbj = obj.el.querySelector('.abajo');
  const elMon = obj.el.querySelector('.moneda');
  obj.progreso = (p, t) => {
    const q = lim(p);
    if (elArr) {
      const yTop = mezcla(72, 168, q);
      const half = mezcla(78, 12, q);
      elArr.setAttribute('points', `${(170 - half).toFixed(1)},${yTop.toFixed(1)} ${(170 + half).toFixed(1)},${yTop.toFixed(1)} 170,188`);
    }
    if (elAbj) {
      const yTip = mezcla(346, 266, q);
      const half = mezcla(20, 82, q);
      elAbj.setAttribute('points', `170,${yTip.toFixed(1)} ${(170 - half).toFixed(1)},348 ${(170 + half).toFixed(1)},348`);
    }
    if (elMon) {
      const cy = 220 + ((t * 95) % 100);
      elMon.setAttribute('transform', `translate(170 ${cy.toFixed(1)})`);
      elMon.style.opacity = q < 0.96 ? '1' : '0';
    }
  };
  return obj;
}

/** Línea de tiempo práctica 0 → 5 AÑOS → 10 AÑOS con calendario pasando años (Beat 10). 600×340. */
export function crearLineaTiempoAnos(padre) {
  const html = `<div style="width:600px;height:340px;position:relative;font-family:${FUENTE}">
    <svg width="600" height="340" viewBox="0 0 600 340">
      <!-- Calendario grande arriba -->
      <g transform="translate(190 12)">
        <rect x="0" y="16" width="220" height="148" rx="22" fill="#FFF" stroke="${T}" stroke-width="7"/>
        <rect x="0" y="16" width="220" height="46" rx="18" fill="${C.rojo}" stroke="${T}" stroke-width="7"/>
        <rect x="46" y="2" width="22" height="34" rx="8" fill="${T}"/>
        <rect x="152" y="2" width="22" height="34" rx="8" fill="${T}"/>
        <text x="110" y="46" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="#FFF">SIN RECLAMOS</text>
        <text class="anio" x="110" y="132" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="60" fill="${T}">2026</text>
      </g>

      <!-- Barra de progreso de abandono -->
      <rect x="38" y="220" width="524" height="30" rx="15" fill="#E4F1FA" stroke="${T}" stroke-width="6"/>
      <rect class="barra" x="38" y="220" width="40" height="30" rx="15" fill="${C.azul}" stroke="${T}" stroke-width="6"/>

      <!-- 3 hitos -->
      <g transform="translate(56 235)">
        <circle cx="0" cy="0" r="20" fill="${C.cian}" stroke="${T}" stroke-width="6"/>
        <text x="0" y="48" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${T}">BANCO</text>
      </g>
      <g transform="translate(300 235)">
        <circle cx="0" cy="0" r="22" fill="${C.ambar}" stroke="${T}" stroke-width="6"/>
        <text x="0" y="48" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${T}">5 AÑOS</text>
        <text x="0" y="70" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="14" fill="#52657A">INACTIVA</text>
      </g>
      <g transform="translate(544 235)">
        <circle cx="0" cy="0" r="24" fill="${C.rojo}" stroke="${T}" stroke-width="6"/>
        <text x="0" y="48" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${C.rojo}">10 AÑOS</text>
        <text x="0" y="70" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="14" fill="${C.rojo}">AL ESTADO</text>
      </g>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 600, 340);
  const elAnio = obj.el.querySelector('.anio');
  const elBarra = obj.el.querySelector('.barra');
  obj.avanzar = (q) => {
    const p = lim(q);
    if (elAnio) elAnio.textContent = String(Math.round(mezcla(2026, 2036, p)));
    if (elBarra) {
      elBarra.setAttribute('width', mezcla(40, 524, p).toFixed(1));
      elBarra.setAttribute('fill', p > 0.72 ? C.rojo : p > 0.42 ? C.ambar : C.azul);
    }
  };
  return obj;
}

/** Edificio neoclásico del Tesoro del Estado con columnas, frontón y bóveda (Beat 11). 480×400. */
export function crearTesoroClasico(padre) {
  const html = `<svg width="480" height="400" viewBox="0 0 480 400">
    <!-- Frontón triangular clásico -->
    <polygon points="240,18 32,124 448,124" fill="${C.azul}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
    <circle cx="240" cy="84" r="22" fill="${C.ambar}" stroke="${T}" stroke-width="5"/>
    <text x="240" y="92" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${T}">$</text>
    <!-- Friso -->
    <rect x="44" y="124" width="392" height="36" rx="6" fill="#E8F1FA" stroke="${T}" stroke-width="6"/>
    <text x="240" y="149" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" letter-spacing="2" fill="${C.azul}">TESORO DEL ESTADO</text>
    <!-- Cuerpo interior oscuro -->
    <rect x="58" y="160" width="364" height="190" fill="#102944" stroke="${T}" stroke-width="6"/>
    <!-- 4 columnas -->
    <rect x="74" y="160" width="38" height="190" fill="#DCEAF9" stroke="${T}" stroke-width="5"/>
    <rect x="148" y="160" width="38" height="190" fill="#DCEAF9" stroke="${T}" stroke-width="5"/>
    <rect x="294" y="160" width="38" height="190" fill="#DCEAF9" stroke="${T}" stroke-width="5"/>
    <rect x="368" y="160" width="38" height="190" fill="#DCEAF9" stroke="${T}" stroke-width="5"/>
    <!-- Bóveda central redonda -->
    <circle cx="240" cy="260" r="56" fill="#2A4B70" stroke="${T}" stroke-width="7"/>
    <circle cx="240" cy="260" r="34" fill="#173552" stroke="${T}" stroke-width="5"/>
    <path d="M240 232 V288 M212 260 H268" stroke="${C.cianPantalla}" stroke-width="5" stroke-linecap="round"/>
    <!-- Escalinata -->
    <rect x="34" y="348" width="412" height="22" rx="6" fill="#C4DCF0" stroke="${T}" stroke-width="6"/>
    <rect x="18" y="368" width="444" height="22" rx="6" fill="#9BBCE0" stroke="${T}" stroke-width="6"/>
  </svg>`;
  return objeto(padre, html, 480, 400);
}

/** Alcancía / cofre "AHORRO DE TODA UNA VIDA" que se evapora en vapor (Beat 12). 420×320. */
export function crearAlcancíaEvapora(padre) {
  const html = `<svg width="420" height="320" viewBox="0 0 420 320">
    <!-- Silueta punteada que queda cuando desaparece -->
    <ellipse cx="210" cy="186" rx="132" ry="92" fill="none" stroke="${C.azul}" stroke-width="5" stroke-dasharray="12 10" opacity="0.65"/>
    <text class="cero" x="210" y="198" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="52" fill="${C.azul}" opacity="0">$0</text>
    <!-- Alcancía sólida que se evapora -->
    <g class="cuerpo">
      <!-- Patitas -->
      <rect x="122" y="252" width="36" height="40" rx="12" fill="#E8899A" stroke="${T}" stroke-width="6"/>
      <rect x="252" y="252" width="36" height="40" rx="12" fill="#E8899A" stroke="${T}" stroke-width="6"/>
      <!-- Oreja -->
      <path d="M272 96 L310 64 L318 118 Z" fill="#F4A5B4" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
      <!-- Cuerpo -->
      <ellipse cx="210" cy="182" rx="130" ry="90" fill="#F4A5B4" stroke="${T}" stroke-width="7"/>
      <!-- Hocico -->
      <ellipse cx="340" cy="184" rx="28" ry="38" fill="#E8899A" stroke="${T}" stroke-width="6"/>
      <circle cx="334" cy="176" r="5" fill="${T}"/>
      <circle cx="348" cy="176" r="5" fill="${T}"/>
      <!-- Ojo -->
      <circle cx="286" cy="156" r="9" fill="${T}"/>
      <!-- Ranura y moneda -->
      <rect x="176" y="102" width="68" height="12" rx="6" fill="${T}"/>
      <circle cx="210" cy="64" r="28" fill="${C.ambar}" stroke="${T}" stroke-width="6"/>
      <text x="210" y="74" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="30" fill="${T}">$</text>
      <!-- Etiqueta -->
      <rect x="126" y="168" width="136" height="44" rx="12" fill="#FFF" stroke="${T}" stroke-width="5"/>
      <text x="194" y="198" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.verde}">$12.400</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 420, 320);
  const elCuerpo = obj.el.querySelector('.cuerpo');
  const elCero = obj.el.querySelector('.cero');
  obj.evaporar = (q) => {
    const p = lim(q);
    if (elCuerpo) {
      elCuerpo.style.opacity = String((1 - p * 0.92).toFixed(3));
      elCuerpo.setAttribute('transform', `translate(0 ${(-p * 34).toFixed(1)})`);
    }
    if (elCero) elCero.style.opacity = String(lim((p - 0.35) / 0.5).toFixed(3));
  };
  return obj;
}

// ---------------------------------------------------------------- ACTO 4 (Beats 13–16)

/** Sol cálido + 4 tarjetas de pasos con íconos distintos (Beat 13). 600×360. */
export function crearCuatroLlavesDeshielo(padre) {
  const pasos = [
    { n: '1', t: 'ACTA', sub: 'DEFUNCIÓN', col: C.azul, x: 24, y: 120 },
    { n: '2', t: 'CUENTAS', sub: 'UBICARLAS', col: C.verde, x: 312, y: 120 },
    { n: '3', t: 'HEREDEROS', sub: 'PROBARLOS', col: C.ambar, x: 24, y: 242 },
    { n: '4', t: 'SOLICITUD', sub: 'FIRMADA', col: C.tinta, x: 312, y: 242 },
  ];
  const cards = pasos.map((p, i) => `
    <g class="paso${i}" transform="translate(${p.x} ${p.y})">
      <rect x="0" y="0" width="264" height="102" rx="20" fill="#FFF" stroke="${T}" stroke-width="6"/>
      <circle cx="46" cy="51" r="28" fill="${p.col}" stroke="${T}" stroke-width="5"/>
      <text x="46" y="61" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="30" fill="#FFF">${p.n}</text>
      <text x="90" y="48" font-family="${FUENTE}" font-weight="900" font-size="23" fill="${T}">${p.t}</text>
      <text x="90" y="74" font-family="${FUENTE}" font-weight="800" font-size="16" fill="#52657A">${p.sub}</text>
    </g>`).join('');
  const html = `<svg width="600" height="360" viewBox="0 0 600 360">
    <!-- Sol derritiendo hielo arriba -->
    <g class="sol" transform="translate(300 54)">
      <circle cx="0" cy="0" r="36" fill="${C.ambar}" stroke="${T}" stroke-width="6"/>
      <path d="M0 -52 V-44 M0 44 V52 M-52 0 H-44 M44 0 H52 M-36 -36 L-30 -30 M30 30 L36 36 M-36 36 L-30 30 M30 -30 L36 -36"
        stroke="${C.ambar}" stroke-width="7" stroke-linecap="round"/>
      <text x="0" y="9" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${T}">+20°</text>
    </g>
    ${cards}
  </svg>`;
  const obj = objeto(padre, html, 600, 360);
  const els = [0, 1, 2, 3].map((i) => obj.el.querySelector(`.paso${i}`));
  obj.mostrarPaso = (i, q) => {
    const el = els[i];
    if (!el) return;
    const p = lim(q);
    el.style.opacity = String(p.toFixed(3));
  };
  return obj;
}

/** 4 fuentes prácticas donde buscar cuentas: App, Correo, Estados, Contratos (Beat 15). 580×260. */
export function crearFuentesBusqueda(padre) {
  const items = [
    { t: 'APP BANCO', col: C.verde, x: 16, y: 12, ico: `<rect x="44" y="20" width="44" height="64" rx="8" fill="${C.pantalla}" stroke="${T}" stroke-width="4"/><rect x="52" y="30" width="28" height="36" rx="4" fill="${C.cianPantalla}"/>` },
    { t: 'CORREO', col: C.azul, x: 302, y: 12, ico: `<rect x="30" y="28" width="72" height="48" rx="8" fill="#FFF" stroke="${T}" stroke-width="4"/><path d="M32 32 L66 56 L100 32" fill="none" stroke="${C.azul}" stroke-width="4.5"/>` },
    { t: 'ESTADOS', col: C.ambar, x: 16, y: 140, ico: `<rect x="38" y="20" width="56" height="64" rx="8" fill="#FFF" stroke="${T}" stroke-width="4"/><line x1="48" y1="40" x2="84" y2="40" stroke="${C.ambar}" stroke-width="5"/><line x1="48" y1="56" x2="84" y2="56" stroke="${T}" stroke-width="4"/><line x1="48" y1="70" x2="72" y2="70" stroke="${T}" stroke-width="4"/>` },
    { t: 'CONTRATOS', col: C.rojo, x: 302, y: 140, ico: `<path d="M36 22 H78 L94 38 V82 H36 Z" fill="#FFF" stroke="${T}" stroke-width="4"/><circle cx="72" cy="64" r="10" fill="${C.rojo}" stroke="${T}" stroke-width="3"/>` },
  ];
  const blocks = items.map((it, i) => `
    <g class="src${i}" transform="translate(${it.x} ${it.y})">
      <rect x="0" y="0" width="262" height="108" rx="20" fill="#FFF" stroke="${T}" stroke-width="6"/>
      <rect x="10" y="10" width="112" height="88" rx="14" fill="${it.col}" opacity="0.18"/>
      ${it.ico}
      <text x="130" y="62" font-family="${FUENTE}" font-weight="900" font-size="21" fill="${T}">${it.t}</text>
    </g>`).join('');
  const html = `<svg width="580" height="260" viewBox="0 0 580 260">${blocks}</svg>`;
  const obj = objeto(padre, html, 580, 260);
  const els = [0, 1, 2, 3].map((i) => obj.el.querySelector(`.src${i}`));
  obj.encender = (i, q) => { if (els[i]) els[i].style.opacity = String(mezcla(0.28, 1, lim(q)).toFixed(3)); };
  return obj;
}

/** Árbol familiar de herederos + solicitud firmada (Beat 16). 580×330. */
export function crearArbolHerederos(padre) {
  const html = `<svg width="580" height="330" viewBox="0 0 580 330">
    <!-- Árbol de herederos a la izquierda -->
    <g transform="translate(20 20)">
      <rect x="0" y="0" width="248" height="290" rx="22" fill="#FFF" stroke="${T}" stroke-width="6"/>
      <rect x="0" y="0" width="248" height="44" rx="18" fill="${C.ambar}" stroke="${T}" stroke-width="6"/>
      <text x="124" y="30" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${T}">3. HEREDEROS</text>
      <!-- Titular arriba -->
      <circle cx="124" cy="96" r="24" fill="#CBD5E1" stroke="${T}" stroke-width="5"/>
      <text x="124" y="103" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="16" fill="${T}">TIT.</text>
      <!-- Líneas del árbol -->
      <path d="M124 120 V158 M52 158 H196 M52 158 V192 M124 158 V192 M196 158 V192" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
      <!-- 3 herederos -->
      <circle cx="52" cy="214" r="22" fill="${C.verde}" stroke="${T}" stroke-width="5"/>
      <circle cx="124" cy="214" r="22" fill="${C.verde}" stroke="${T}" stroke-width="5"/>
      <circle cx="196" cy="214" r="22" fill="${C.verde}" stroke="${T}" stroke-width="5"/>
      <text x="124" y="268" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="16" fill="${C.azul}">PARENTESCO PROBADO</text>
    </g>

    <!-- Solicitud firmada a la derecha -->
    <g transform="translate(296 20)">
      <rect x="0" y="0" width="264" height="290" rx="22" fill="#FFF" stroke="${T}" stroke-width="6"/>
      <rect x="0" y="0" width="264" height="44" rx="18" fill="${C.verde}" stroke="${T}" stroke-width="6"/>
      <text x="132" y="30" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${T}">4. SOLICITUD</text>
      <!-- 3 líneas de firma animadas -->
      <line x1="28" y1="116" x2="236" y2="116" stroke="#CBD5E1" stroke-width="4"/>
      <path class="f0" d="M36 106 Q70 82 104 106 T176 100" fill="none" stroke="${C.azul}" stroke-width="5" stroke-linecap="round" stroke-dasharray="180" stroke-dashoffset="180"/>
      <line x1="28" y1="176" x2="236" y2="176" stroke="#CBD5E1" stroke-width="4"/>
      <path class="f1" d="M36 166 Q76 144 114 166 T186 160" fill="none" stroke="${C.azul}" stroke-width="5" stroke-linecap="round" stroke-dasharray="180" stroke-dashoffset="180"/>
      <line x1="28" y1="236" x2="236" y2="236" stroke="#CBD5E1" stroke-width="4"/>
      <path class="f2" d="M36 226 Q72 204 110 226 T182 220" fill="none" stroke="${C.azul}" stroke-width="5" stroke-linecap="round" stroke-dasharray="180" stroke-dashoffset="180"/>
      <text x="132" y="270" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="16" fill="${C.verde}">FIRMADA POR TODOS</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 580, 330);
  const firmas = [0, 1, 2].map((i) => obj.el.querySelector(`.f${i}`));
  obj.ponerFirma = (i, q) => { if (firmas[i]) firmas[i].setAttribute('stroke-dashoffset', ((1 - lim(q)) * 180).toFixed(1)); };
  return obj;
}

// ---------------------------------------------------------------- ACTOS 5–6 (Beats 17–21)

/** Comparativa visual dividida: SIN PREVENIR (CONGELADA) vs CON PREVENCIÓN (LIBRE) (Beat 17). 600×360. */
export function crearComparativaHieloLibre(padre) {
  const html = `<svg width="600" height="360" viewBox="0 0 600 360">
    <!-- Lado izquierdo: congelada -->
    <g transform="translate(14 24)">
      <rect x="0" y="0" width="268" height="312" rx="24" fill="#D5ECF7" stroke="${T}" stroke-width="6"/>
      <rect x="0" y="0" width="268" height="52" rx="20" fill="${C.rojo}" stroke="${T}" stroke-width="6"/>
      <text x="134" y="34" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="21" fill="#FFF">SIN PREVENIR</text>
      <g transform="translate(88 76)">${svgCopo(C.azul, 5, 92)}</g>
      <text x="134" y="216" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${T}">CONGELADA</text>
      <rect x="34" y="236" width="200" height="44" rx="12" fill="#FFF" stroke="${T}" stroke-width="4"/>
      <text x="134" y="265" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="19" fill="${C.rojo}">MESES O AÑOS</text>
    </g>

    <!-- Lado derecho: protegida -->
    <g class="ladoLibre" transform="translate(318 24)">
      <rect x="0" y="0" width="268" height="312" rx="24" fill="#E4FAEE" stroke="${T}" stroke-width="6"/>
      <rect x="0" y="0" width="268" height="52" rx="20" fill="${C.verde}" stroke="${T}" stroke-width="6"/>
      <text x="134" y="34" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="21" fill="${T}">PROTEGIDA</text>
      <!-- Escudo con check verde -->
      <path d="M134 74 L182 94 V136 C182 168 158 188 134 198 C110 188 86 168 86 136 V94 Z" fill="${C.verde}" stroke="${T}" stroke-width="6"/>
      <path d="M114 134 L128 148 L156 118" fill="none" stroke="#FFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="134" y="230" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="23" fill="${T}">NUNCA SE CONGELA</text>
      <rect x="34" y="246" width="200" height="42" rx="12" fill="#FFF" stroke="${T}" stroke-width="4"/>
      <text x="134" y="274" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="19" fill="${C.verde}">COBRO DIRECTO</text>
    </g>

    <!-- VS al centro -->
    <circle cx="300" cy="180" r="28" fill="${T}"/>
    <text x="300" y="189" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="#FFF">VS</text>
  </svg>`;
  const obj = objeto(padre, html, 600, 360);
  const elDer = obj.el.querySelector('.ladoLibre');
  obj.revelarDerecha = (q) => { if (elDer) elDer.style.opacity = String(lim(q).toFixed(3)); };
  return obj;
}

/** Diagrama práctico México: Bandera + 3 beneficiarios con % (50/25/25) + Juzgado tachado → Cobro directo (Beat 18). 600×360. */
export function crearFlujoMexico(padre) {
  const html = `<svg width="600" height="360" viewBox="0 0 600 360">
    <!-- Insignia bandera México en pastilla blanca (sin sombra sucia en texto) -->
    <g transform="translate(24 10)">
      <rect x="0" y="0" width="552" height="64" rx="16" fill="#FFF" stroke="${T}" stroke-width="6"/>
      <rect x="14" y="10" width="68" height="44" rx="8" fill="#FFF" stroke="${T}" stroke-width="4"/>
      <rect x="16" y="12" width="21" height="40" rx="5" fill="#006847"/>
      <rect x="59" y="12" width="21" height="40" rx="5" fill="#CE1126"/>
      <circle cx="48" cy="32" r="7" fill="#8B5A2B"/>
      <text x="100" y="42" font-family="${FUENTE}" font-weight="900" font-size="26" fill="${T}">MÉXICO · CONTRATO BANCARIO</text>
    </g>

    <!-- 3 beneficiarios con porcentajes -->
    <g transform="translate(24 88)">
      <rect x="0" y="0" width="174" height="110" rx="18" fill="#FFF" stroke="${T}" stroke-width="6"/>
      <text x="87" y="42" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="34" fill="${C.verde}">50%</text>
      <text x="87" y="76" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${T}">ESPOSA/O</text>
    </g>
    <g transform="translate(213 88)">
      <rect x="0" y="0" width="174" height="110" rx="18" fill="#FFF" stroke="${T}" stroke-width="6"/>
      <text x="87" y="42" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="34" fill="${C.verde}">25%</text>
      <text x="87" y="76" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${T}">HIJO/A 1</text>
    </g>
    <g transform="translate(402 88)">
      <rect x="0" y="0" width="174" height="110" rx="18" fill="#FFF" stroke="${T}" stroke-width="6"/>
      <text x="87" y="42" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="34" fill="${C.verde}">25%</text>
      <text x="87" y="76" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${T}">HIJO/A 2</text>
    </g>

    <!-- Abajo: Juzgado tachado VS Flecha directa en semanas -->
    <g class="sinJuicio" transform="translate(24 226)">
      <rect x="0" y="0" width="236" height="106" rx="18" fill="#FFE6E4" stroke="${T}" stroke-width="6"/>
      <text x="118" y="48" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.rojo}">JUICIO LARGO</text>
      <text x="118" y="80" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="17" fill="#7A2E28">NO SE NECESITA</text>
      <line x1="18" y1="18" x2="218" y2="88" stroke="${C.rojo}" stroke-width="8" stroke-linecap="round"/>

      <path d="M254 53 H304" stroke="${T}" stroke-width="8" stroke-linecap="round"/>
      <polygon points="316,53 292,37 292,69" fill="${T}"/>

      <rect x="320" y="0" width="232" height="106" rx="18" fill="${C.verde}" stroke="${T}" stroke-width="6"/>
      <text x="436" y="48" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${T}">EN SEMANAS</text>
      <text x="436" y="80" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="17" fill="#FFF">COBRO DIRECTO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 600, 360);
  const elSJ = obj.el.querySelector('.sinJuicio');
  obj.mostrarCierre = (q) => { if (elSJ) elSJ.style.opacity = String(lim(q).toFixed(3)); };
  return obj;
}

/** Formulario bancario EE. UU. con casilla [✓] POD + ecuación visual Acta + ID = Dinero (Beat 19). 600×360. */
export function crearFormularioPOD(padre) {
  const html = `<svg width="600" height="360" viewBox="0 0 600 360">
    <!-- Tarjeta de formulario POD -->
    <rect x="24" y="14" width="552" height="162" rx="22" fill="#FFF" stroke="${T}" stroke-width="6"/>
    <rect x="24" y="14" width="552" height="46" rx="18" fill="${C.azul}" stroke="${T}" stroke-width="6"/>
    <!-- Estrellas/barras minimalistas EE. UU. -->
    <rect x="44" y="25" width="44" height="24" rx="4" fill="#B22234" stroke="#FFF" stroke-width="2"/>
    <rect x="44" y="25" width="20" height="13" fill="#3C3B6E"/>
    <text x="104" y="45" font-family="${FUENTE}" font-weight="900" font-size="20" fill="#FFF">ESTADOS UNIDOS · BANK FORM</text>

    <!-- Casilla POD -->
    <rect x="48" y="84" width="58" height="58" rx="14" fill="#FFF7E6" stroke="${T}" stroke-width="6"/>
    <path class="chk" d="M60 114 L74 128 L98 98" fill="none" stroke="${C.verde}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="80" stroke-dashoffset="80"/>
    <text x="126" y="112" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${T}">POD (Payable on Death)</text>
    <text x="126" y="142" font-family="${FUENTE}" font-weight="800" font-size="18" fill="#52657A">PAGADERO AL FALLECIMIENTO</text>

    <!-- Fórmula práctica abajo: ACTA + ID → COBRO -->
    <g class="ecuacion" transform="translate(24 206)">
      <!-- Acta -->
      <rect x="0" y="0" width="154" height="126" rx="18" fill="#FFF" stroke="${T}" stroke-width="6"/>
      <rect x="28" y="18" width="98" height="14" rx="6" fill="${C.azul}"/>
      <rect x="28" y="42" width="76" height="10" rx="5" fill="#CBD5E1"/>
      <circle cx="114" cy="66" r="14" fill="${C.ambar}" stroke="${T}" stroke-width="3"/>
      <text x="77" y="108" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${T}">ACTA</text>

      <text x="180" y="76" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="38" fill="${T}">+</text>

      <!-- Credencial ID vectorial -->
      <rect x="206" y="0" width="154" height="126" rx="18" fill="#FFF" stroke="${T}" stroke-width="6"/>
      <rect x="224" y="22" width="44" height="48" rx="8" fill="${C.cian}" stroke="${T}" stroke-width="4"/>
      <circle cx="246" cy="40" r="10" fill="#FFF"/>
      <rect x="278" y="28" width="64" height="10" rx="5" fill="${T}"/>
      <rect x="278" y="48" width="48" height="10" rx="5" fill="#CBD5E1"/>
      <text x="283" y="108" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${T}">ID OFICIAL</text>

      <text x="386" y="76" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="38" fill="${T}">=</text>

      <!-- Dinero directo -->
      <rect x="412" y="0" width="140" height="126" rx="18" fill="${C.verde}" stroke="${T}" stroke-width="6"/>
      <text x="482" y="64" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="40" fill="#FFF">$$$</text>
      <text x="482" y="104" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${T}">COBRA YA</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 600, 360);
  const elChk = obj.el.querySelector('.chk');
  const elEc = obj.el.querySelector('.ecuacion');
  obj.animar = (qChk, qEc) => {
    if (elChk) elChk.setAttribute('stroke-dashoffset', ((1 - lim(qChk)) * 80).toFixed(1));
    if (elEc) elEc.style.opacity = String(lim(qEc).toFixed(3));
  };
  return obj;
}

/** Tarjeta de resultado oficial del buscador (Beat 20: lo que realmente verás al buscar). 560×132. */
export function crearResultadoBuscador(padre) {
  const html = `<svg width="560" height="132" viewBox="0 0 560 132">
    <rect x="6" y="6" width="548" height="120" rx="20" fill="#FFF" stroke="${T}" stroke-width="6"/>
    <text x="28" y="38" font-family="${FUENTE}" font-weight="800" font-size="16" fill="${C.verde}">tubanco.com › ayuda › sucesiones</text>
    <text x="28" y="72" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.azul}">Trámite por fallecimiento del titular</text>
    <text x="28" y="102" font-family="${FUENTE}" font-weight="700" font-size="17" fill="#52657A">Requisitos, documentos y formulario oficial paso a paso...</text>
  </svg>`;
  return objeto(padre, html, 560, 132, { sombra: 6 });
}
