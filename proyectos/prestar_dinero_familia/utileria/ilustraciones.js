// Ilustraciones SVG vectoriales del proyecto prestar_dinero_familia.
// Trazos 5-6 px en tinta #151821, colores de la paleta C. Cero emojis, cero Math.random.
import { objeto } from '@libreria/papel2d/index.js';
import { C } from './sobre.js';

const T = C.tinta;
const trazo = `stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;

function svg(padre, w, h, contenido) {
  const obj = objeto(padre, `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" xmlns="http://www.w3.org/2000/svg">${contenido}</svg>`, w, h, { sombra: 8 });
  obj.el.style.display = 'none';
  return obj;
}

/* 1. Sobre kraft abierto con billetes y lazo/corazón partido. */
export function crearSobrePartido(padre) {
  const w = 380, h = 390;
  const obj = svg(padre, w, h, `
    <rect x="40" y="150" width="300" height="190" rx="18" fill="${C.papelKraft}" ${trazo}/>
    <path d="M40 160 L190 265 L340 160" fill="${C.oroClaro}" ${trazo}/>
    <rect x="92" y="104" width="196" height="96" rx="10" fill="${C.verdeClaro}" ${trazo}/>
    <rect x="110" y="120" width="160" height="16" rx="8" fill="${C.verde}"/>
    <rect x="110" y="148" width="120" height="12" rx="6" fill="${C.verde}" opacity=".7"/>
    <circle cx="260" cy="168" r="18" fill="${C.oro}"/>
  `);
  // Dos mitades del lazo que el beat separa en la fractura.
  const lazoIzq = svg(padre, 92, 92, `
    <path d="M46 24 C26 8 4 26 16 46 C22 56 38 64 46 70 C46 70 66 58 70 46 C74 32 60 16 46 24 Z" fill="${C.rojo}" stroke="${T}" stroke-width="5"/>
  `);
  const lazoDer = svg(padre, 92, 92, `
    <path d="M46 24 C66 8 88 26 76 46 C70 56 54 64 46 70 C46 70 26 58 22 46 C18 32 32 16 46 24 Z" fill="${C.rojo}" stroke="${T}" stroke-width="5"/>
  `);
  return { obj, lazoIzq, lazoDer };
}

/* 2. Calendario con VIERNES marcado. */
export function crearCalendarioViernes(padre) {
  const w = 420, h = 410;
  const obj = svg(padre, w, h, `
    <rect x="40" y="30" width="340" height="350" rx="20" fill="${C.blanco}" ${trazo}/>
    <rect x="40" y="30" width="340" height="82" rx="20" fill="${C.rojo}" ${trazo}/>
    <text x="210" y="86" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="34" fill="${C.blanco}">CALENDARIO</text>
    <g ${trazo}>
      <rect x="72" y="140" width="60" height="54" rx="8" fill="${C.oroClaro}"/>
      <rect x="156" y="140" width="60" height="54" rx="8" fill="${C.oroClaro}"/>
      <rect x="240" y="140" width="60" height="54" rx="8" fill="${C.oroClaro}"/>
      <rect x="72" y="218" width="60" height="54" rx="8" fill="${C.oroClaro}"/>
      <rect x="156" y="218" width="60" height="54" rx="8" fill="${C.oroClaro}"/>
      <rect x="240" y="218" width="60" height="54" rx="8" fill="${C.oro}"/>
      <rect x="72" y="296" width="60" height="54" rx="8" fill="${C.oroClaro}"/>
      <rect x="156" y="296" width="60" height="54" rx="8" fill="${C.oroClaro}"/>
      <rect x="240" y="296" width="60" height="54" rx="8" fill="${C.oroClaro}"/>
    </g>
    <text x="270" y="256" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="16" fill="${T}">VIERNES</text>
  `);
  return { obj };
}

/* 3. Cuatro reglas en grilla con candado en la cuarta. */
export function crearCuatroReglas(padre) {
  const w = 540, h = 430;
  const obj = svg(padre, w, h, `
    <g ${trazo}>
      <rect x="30" y="30" width="230" height="170" rx="18" fill="${C.blanco}"/>
      <rect x="280" y="30" width="230" height="170" rx="18" fill="${C.blanco}"/>
      <rect x="30" y="225" width="230" height="170" rx="18" fill="${C.blanco}"/>
      <rect x="280" y="225" width="230" height="170" rx="18" fill="${C.oroClaro}"/>
    </g>
    <g font-family="Montserrat,sans-serif" font-weight="900" fill="${T}">
      <text x="60" y="120" font-size="46">1</text>
      <text x="310" y="120" font-size="46">2</text>
      <text x="60" y="315" font-size="46">3</text>
      <text x="310" y="315" font-size="46">4</text>
    </g>
    <rect x="420" y="300" width="66" height="54" rx="10" fill="${C.rojo}" ${trazo}/>
    <path d="M436 300 v-16 a18 18 0 0 1 36 0 v16" ${trazo}/>
    <text x="335" y="360" font-family="Montserrat,sans-serif" font-weight="800" font-size="17" fill="${T}">FRASE ???</text>
  `);
  return { obj };
}

/* 4. Balanza con gota de sudor (pena). */
export function crearBalanzaPena(padre) {
  const w = 560, h = 400;
  const obj = svg(padre, w, h, `
    <line x1="280" y1="80" x2="280" y2="330" ${trazo}/>
    <line x1="120" y1="110" x2="440" y2="110" ${trazo}/>
    <path d="M120 110 l-34 70 h68 z" fill="${C.rojoClaro}" ${trazo}/>
    <path d="M440 110 l-34 70 h68 z" fill="${C.verdeClaro}" ${trazo}/>
    <circle cx="280" cy="90" r="22" fill="${C.oro}" ${trazo}/>
    <rect x="180" y="300" width="200" height="60" rx="14" fill="${C.papelKraft}" ${trazo}/>
    <path d="M300 180 c0 22 16 34 16 54 a16 16 0 0 1 -32 0 c0 -20 16 -32 16 -54 z" fill="${C.azul}" ${trazo}/>
    <text x="280" y="250" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="24" fill="${T}">1 MES</text>
  `);
  return { obj };
}

/* 5. Chat con doble check azul y sello VISTO. */
export function crearChatVisto(padre) {
  const w = 460, h = 410;
  const obj = svg(padre, w, h, `
    <rect x="30" y="40" width="310" height="120" rx="26" fill="${C.blanco}" ${trazo}/>
    <circle cx="80" cy="100" r="14" fill="${C.gris}"/>
    <rect x="108" y="82" width="180" height="14" rx="7" fill="${C.gris}" opacity=".5"/>
    <rect x="108" y="108" width="120" height="12" rx="6" fill="${C.gris}" opacity=".35"/>
    <path d="M300 158 l14 22 l30 -42" fill="none" stroke="${C.azul}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M322 158 l14 22 l30 -42" fill="none" stroke="${C.azul}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="120" y="210" width="310" height="110" rx="26" fill="${C.azulClaro}" ${trazo}/>
    <rect x="152" y="244" width="180" height="12" rx="6" fill="${C.azul}" opacity=".55"/>
    <rect x="152" y="272" width="120" height="10" rx="5" fill="${C.azul}" opacity=".35"/>
  `);
  return { obj };
}

/* 6. Cabeza con engranaje de culpa. */
export function crearCerebroCulpa(padre) {
  const w = 520, h = 410;
  const obj = svg(padre, w, h, `
    <path d="M150 330 C90 300 80 210 120 160 C150 120 200 96 270 100 C350 104 400 150 408 220 C416 290 370 340 320 348 Z" fill="${C.papelKraft}" ${trazo}/>
    <path d="M210 200 a54 54 0 1 1 108 0 a54 54 0 1 1 -108 0" fill="${C.rojoClaro}" stroke="${T}" stroke-width="6"/>
    <g ${trazo}>
      <rect x="240" y="176" width="18" height="48" rx="6" fill="${C.rojo}"/>
      <rect x="240" y="176" width="18" height="48" rx="6" fill="${C.rojo}" transform="rotate(60 249 200)"/>
      <rect x="240" y="176" width="18" height="48" rx="6" fill="${C.rojo}" transform="rotate(120 249 200)"/>
    </g>
    <circle cx="249" cy="200" r="30" fill="${C.oro}" ${trazo}/>
    <g stroke="${C.rojo}" stroke-width="5" fill="none">
      <path d="M140 120 a26 26 0 1 1 -8 38"/>
      <path d="M430 150 a30 30 0 1 0 6 44"/>
    </g>
  `);
  return { obj };
}

/* 7. Silueta con sello EL MALO. */
export function crearEtiquetaMalo(padre) {
  const w = 480, h = 410;
  const obj = svg(padre, w, h, `
    <circle cx="220" cy="130" r="58" fill="${C.papelKraft}" ${trazo}/>
    <path d="M120 360 C120 270 180 220 220 220 C262 220 322 270 322 360 Z" fill="${C.papelKraft}" ${trazo}/>
    <g transform="rotate(-14 300 270)">
      <rect x="180" y="212" width="250" height="110" rx="14" fill="${C.rojo}" stroke="${T}" stroke-width="8"/>
      <text x="305" y="262" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="34" fill="${C.blanco}">EL MALO</text>
      <text x="305" y="300" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="20" fill="${C.blanco}">INTERESADO</text>
    </g>
  `);
  return { obj };
}

/* 8. Polaroid vacaciones con sol y palmera. */
export function crearPostVacaciones(padre) {
  const w = 540, h = 430;
  const obj = svg(padre, w, h, `
    <g transform="rotate(-5 270 215)">
      <rect x="110" y="40" width="320" height="350" rx="10" fill="${C.blanco}" ${trazo}/>
      <rect x="130" y="60" width="280" height="250" fill="${C.azulClaro}" ${trazo}/>
      <circle cx="340" cy="120" r="38" fill="${C.oro}" stroke="${T}" stroke-width="5"/>
      <path d="M150 310 h240" stroke="${C.oro}" stroke-width="10"/>
      <path d="M200 300 C200 260 210 230 240 210" stroke="${C.verde}" stroke-width="10" fill="none"/>
      <path d="M240 210 c-20 -14 -46 -6 -54 8 c20 4 36 8 54 -8 z M240 210 c18 -16 44 -10 52 2 c-18 6 -34 12 -52 -2 z M240 210 c-6 -22 -30 -28 -44 -22 c10 16 24 24 44 22 z" fill="${C.verde}" stroke="${T}" stroke-width="4"/>
      <text x="270" y="370" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="26" fill="${T}">VACACIONES</text>
    </g>
  `);
  return { obj };
}

/* 9. Banco con sello RECHAZADO. */
export function crearBancoRechazo(padre) {
  const w = 560, h = 410;
  const obj = svg(padre, w, h, `
    <rect x="60" y="120" width="440" height="230" rx="6" fill="${C.grisUrbano}" ${trazo}/>
    <path d="M40 120 L280 30 L520 120 Z" fill="${C.azulClaro}" ${trazo}/>
    <g ${trazo}>
      <rect x="110" y="160" width="44" height="150" fill="${C.blanco}"/>
      <rect x="190" y="160" width="44" height="150" fill="${C.blanco}"/>
      <rect x="270" y="160" width="44" height="150" fill="${C.blanco}"/>
      <rect x="350" y="160" width="44" height="150" fill="${C.blanco}"/>
      <rect x="430" y="160" width="44" height="150" fill="${C.blanco}"/>
    </g>
    <g transform="rotate(-12 400 300)">
      <rect x="250" y="250" width="230" height="92" rx="12" fill="${C.rojo}" stroke="${T}" stroke-width="8"/>
      <text x="365" y="312" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="34" fill="${C.blanco}">RECHAZADO</text>
    </g>
  `);
  return { obj };
}

/* 10. Fila de pago: banco, servicios, tú al final. */
export function crearFilaPago(padre) {
  const w = 560, h = 400;
  const obj = svg(padre, w, h, `
    <g ${trazo}>
      <rect x="40" y="90" width="130" height="210" rx="14" fill="${C.azulClaro}"/>
      <rect x="210" y="130" width="130" height="170" rx="14" fill="${C.verdeClaro}"/>
      <rect x="380" y="170" width="140" height="130" rx="14" fill="${C.rojoClaro}"/>
    </g>
    <g font-family="Montserrat,sans-serif" font-weight="900" fill="${T}" text-anchor="middle">
      <text x="105" y="210" font-size="24">#1</text>
      <text x="105" y="250" font-size="17">BANCO</text>
      <text x="275" y="230" font-size="24">#2</text>
      <text x="275" y="270" font-size="16">SERVICIOS</text>
      <text x="450" y="240" font-size="23">#3</text>
      <text x="450" y="278" font-size="15">TÚ</text>
    </g>
    <circle cx="105" cy="150" r="20" fill="${C.oro}" ${trazo}/>
    <circle cx="275" cy="185" r="18" fill="${C.oro}" ${trazo}/>
    <circle cx="450" cy="220" r="16" fill="${C.gris}" ${trazo}/>
  `);
  return { obj };
}

/* 11. Sobre que se convierte en regalo. */
export function crearSobreRegalo(padre) {
  const w = 460, h = 400;
  const obj = svg(padre, w, h, `
    <rect x="70" y="120" width="320" height="230" rx="16" fill="${C.papelKraft}" ${trazo}/>
    <path d="M70 130 L230 250 L390 130" fill="${C.oroClaro}" ${trazo}/>
    <rect x="110" y="60" width="240" height="70" rx="10" fill="${C.blanco}" ${trazo}/>
    <text x="230" y="108" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="24" fill="${T}">PRÉSTAMO</text>
    <path d="M230 120 v-40 M190 92 c-18 -18 -40 -4 -30 14 c8 14 30 10 40 14 c10 -4 32 0 40 -14 c10 -18 -12 -32 -30 -14 z" fill="${C.rojo}" ${trazo}/>
  `);
  return { obj };
}

/* 12. Tarjeta + aval encadenados. */
export function crearTarjetaAval(padre) {
  const w = 540, h = 410;
  const obj = svg(padre, w, h, `
    <g transform="rotate(-6 230 200)">
      <rect x="70" y="120" width="320" height="200" rx="20" fill="${C.azul}" ${trazo}/>
      <rect x="100" y="160" width="90" height="60" rx="8" fill="${C.oro}"/>
      <rect x="100" y="250" width="200" height="14" rx="7" fill="${C.blanco}" opacity=".8"/>
      <text x="380" y="230" text-anchor="end" font-family="JetBrains Mono,monospace" font-weight="800" font-size="22" fill="${C.blanco}">TARJETA</text>
    </g>
    <g transform="rotate(7 370 280)">
      <rect x="290" y="230" width="200" height="140" rx="10" fill="${C.blanco}" ${trazo}/>
      <text x="390" y="300" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="34" fill="${C.rojo}">AVAL</text>
      <path d="M320 330 c20 -20 60 20 90 -4" stroke="${C.tinta}" stroke-width="5" fill="none"/>
    </g>
    <g stroke="${C.rojo}" stroke-width="8" fill="none">
      <path d="M250 300 q30 40 0 80 q-30 -40 0 -80" />
      <path d="M300 300 q30 40 0 80 q-30 -40 0 -80" />
    </g>
  `);
  return { obj };
}

/* 13. Medidor de historial crediticio roto. */
export function crearHistorialRoto(padre) {
  const w = 520, h = 410;
  const obj = svg(padre, w, h, `
    <path d="M60 300 A200 200 0 0 1 460 300" fill="none" stroke="${C.gris}" stroke-width="36" stroke-linecap="round"/>
    <path d="M60 300 A200 200 0 0 1 220 110" fill="none" stroke="${C.verde}" stroke-width="36" stroke-linecap="round"/>
    <path d="M260 116 A200 200 0 0 1 460 300" fill="none" stroke="${C.rojo}" stroke-width="36" stroke-linecap="round"/>
    <line x1="260" y1="300" x2="390" y2="170" stroke="${T}" stroke-width="10" stroke-linecap="round"/>
    <circle cx="260" cy="300" r="22" fill="${C.oro}" ${trazo}/>
    <text x="260" y="360" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="30" fill="${C.rojo}">HISTORIAL</text>
  `);
  return { obj };
}

/* 14. Escudo de límites. */
export function crearEscudoLimites(padre) {
  const w = 540, h = 400;
  const obj = svg(padre, w, h, `
    <path d="M270 40 L460 110 V230 C460 310 380 360 270 380 C160 360 80 310 80 230 V110 Z" fill="${C.verdeClaro}" ${trazo}/>
    <path d="M270 100 L400 146 V230 C400 286 344 320 270 336 C196 320 140 286 140 230 V146 Z" fill="${C.verde}" opacity=".22" stroke="${T}" stroke-width="5"/>
    <path d="M200 230 l50 50 l100 -110" stroke="${C.verde}" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  `);
  return { obj };
}

/* 15. Dos frascos: gastos cerrados y lo que puedes perder. */
export function crearReglaSobrante(padre) {
  const w = 540, h = 410;
  const obj = svg(padre, w, h, `
    <g ${trazo}>
      <rect x="70" y="110" width="180" height="250" rx="24" fill="${C.blanco}"/>
      <rect x="100" y="80" width="120" height="46" rx="10" fill="${C.gris}"/>
      <rect x="300" y="150" width="170" height="210" rx="24" fill="${C.oroClaro}"/>
      <rect x="330" y="120" width="110" height="44" rx="10" fill="${C.verde}"/>
    </g>
    <text x="160" y="250" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="16" fill="${T}">GASTOS</text>
    <text x="160" y="276" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="16" fill="${T}">DE VIDA</text>
    <text x="385" y="250" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="15" fill="${T}">PUEDES</text>
    <text x="385" y="276" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="15" fill="${T}">PERDER</text>
    <circle cx="160" cy="320" r="30" fill="${C.rojo}" ${trazo}/>
    <rect x="140" y="290" width="40" height="30" rx="6" fill="${C.rojo}" ${trazo}/>
  `);
  return { obj };
}

/* 16. Pagaré con monto, fecha y firma. */
export function crearPagareEscrito(padre) {
  const w = 520, h = 420;
  const obj = svg(padre, w, h, `
    <rect x="50" y="40" width="420" height="340" rx="14" fill="${C.blanco}" ${trazo}/>
    <rect x="50" y="40" width="420" height="66" rx="14" fill="${C.azul}" ${trazo}/>
    <text x="260" y="84" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="26" fill="${C.blanco}">ACUERDO</text>
    <g font-family="JetBrains Mono,monospace" font-weight="700" font-size="18" fill="${T}">
      <text x="90" y="170">MONTO: $ _______</text>
      <text x="90" y="220">FECHA: ____/____</text>
      <text x="90" y="270">PLAZO: _______</text>
    </g>
    <path d="M90 330 c30 -24 60 18 90 -6 c26 -20 52 18 78 0" stroke="${C.azul}" stroke-width="5" fill="none"/>
    <text x="260" y="360" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="14" fill="${C.gris}">FIRMA</text>
  `);
  return { obj };
}

/* 17. Tarjeta y firma tachadas (jamás aval). */
export function crearNoAval(padre) {
  const w = 540, h = 410;
  const obj = svg(padre, w, h, `
    <g transform="rotate(-5 220 200)">
      <rect x="70" y="120" width="300" height="190" rx="18" fill="${C.azul}" ${trazo}/>
      <rect x="100" y="158" width="86" height="56" rx="8" fill="${C.oro}"/>
      <rect x="100" y="250" width="180" height="12" rx="6" fill="${C.blanco}" opacity=".8"/>
    </g>
    <g transform="rotate(6 380 250)">
      <rect x="300" y="200" width="190" height="150" rx="10" fill="${C.blanco}" ${trazo}/>
      <text x="395" y="270" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="30" fill="${C.rojo}">AVAL</text>
    </g>
    <g stroke="${C.rojo}" stroke-width="16" stroke-linecap="round">
      <path d="M120 140 L400 320"/>
      <path d="M400 140 L120 320"/>
    </g>
  `);
  return { obj };
}

/* 18. Candado + frase del no / tarjeta final. */
export function crearCandadoFraseYCierre(padre, { modo = 'candado' } = {}) {
  const w = 580, h = 440;
  if (modo === 'candado') {
    const obj = svg(padre, w, h, `
      <rect x="150" y="180" width="280" height="220" rx="26" fill="${C.oroClaro}" ${trazo}/>
      <path d="M210 180 v-58 a80 80 0 0 1 160 0 v58" fill="none" stroke="${T}" stroke-width="16"/>
      <circle cx="290" cy="280" r="26" fill="${C.oro}" ${trazo}/>
      <rect x="278" y="296" width="24" height="44" rx="10" fill="${C.oro}" ${trazo}/>
      <text x="290" y="420" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="22" fill="${T}">POLÍTICA</text>
    `);
    return { obj };
  }
  const obj = svg(padre, w, h, `
    <rect x="60" y="70" width="460" height="300" rx="22" fill="${C.blanco}" ${trazo}/>
    <text x="290" y="150" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="30" fill="${T}">«TENGO POR</text>
    <text x="290" y="200" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="46" fill="${C.oro}">POLÍTICA</text>
    <text x="290" y="252" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="28" fill="${T}">NO MEZCLAR DINERO</text>
    <text x="290" y="296" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="28" fill="${T}">CON LA FAMILIA»</text>
  `);
  return { obj };
}
