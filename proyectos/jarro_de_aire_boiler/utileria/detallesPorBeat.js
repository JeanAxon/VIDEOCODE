// utileria/detallesPorBeat.js — 22 carteles técnicos compactos (uno por beat) ubicados en banda superior
// despejada o márgenes laterales verificados para no tapar nunca los diagramas hidráulicos.
import { objeto, lim, mezcla, ease, tramo } from '@libreria/papel2d/index.js';
import { PALETA } from './casaHidraulica.js';
import { PIEZAS, ponerEnMundo } from './camaraContinua.js';

function crearPanelBase(padre, ancho, alto, innerSvg) {
  const svg = `<svg viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" style="overflow:visible">${innerSvg}</svg>`;
  return objeto(padre, svg, ancho, alto, { sombra: 0 });
}

function capsulaSvg(w, h, acento = PALETA.aguaBrillo) {
  return `
    <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="${Math.round((h - 4) / 2)}" fill="#161C29" fill-opacity="0.93" stroke="#0F141F" stroke-width="2.5"/>
    <rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="${Math.round((h - 8) / 2)}" fill="none" stroke="${acento}" stroke-width="1.8" opacity="0.92"/>`;
}

function pulsoHUD(t, duracion, ini = 0.24) {
  return tramo(t, ini, ini + 0.48, ease.back) * (1 - tramo(t, duracion - 0.34, duracion - 0.04, ease.inOut));
}

// 1. Beat 01: Portada gancho en f0 («NO ESTÁ DE ADORNO» señalando el jarro) + paso a RED -> DIRECTA
export function crearDetalleLlaveCalle(padre) {
  const gancho = crearPanelBase(
    padre,
    274,
    56,
    `
    ${capsulaSvg(274, 56, PALETA.calienteBrillo)}
    <circle cx="28" cy="28" r="11" fill="${PALETA.caliente}" stroke="${PALETA.blanco}" stroke-width="1.6"/>
    <text x="28" y="33" text-anchor="middle" fill="${PALETA.blanco}" font-family="Montserrat, sans-serif" font-weight="900" font-size="15">?</text>
    <text x="48" y="25" fill="${PALETA.calienteBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="13.5">NO ESTÁ DE ADORNO</text>
    <text x="48" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11.5">7 PIEZAS OCULTAS</text>
    <path class="flecha-gancho" d="M 238 28 L 256 28 M 249 22 L 258 28 L 249 34" fill="none" stroke="${PALETA.tecnicoBrillo}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
  );
  const diana = crearPanelBase(
    padre,
    72,
    72,
    `
    <circle class="diana-ext" cx="36" cy="36" r="28" fill="none" stroke="${PALETA.caliente}" stroke-width="3.6" stroke-dasharray="9 6"/>
    <circle cx="36" cy="36" r="18" fill="none" stroke="${PALETA.tecnicoBrillo}" stroke-width="2.6"/>
    <circle cx="36" cy="36" r="5" fill="${PALETA.caliente}"/>`
  );
  const obj = crearPanelBase(
    padre,
    248,
    56,
    `
    ${capsulaSvg(248, 56, PALETA.aguaBrillo)}
    <circle class="pulso-red" cx="30" cy="28" r="11" fill="none" stroke="${PALETA.aguaBrillo}" stroke-width="2.2" stroke-dasharray="5 3"/>
    <circle cx="30" cy="28" r="4.5" fill="${PALETA.aguaBrillo}"/>
    <text x="52" y="34" fill="${PALETA.blanco}" font-family="Montserrat, sans-serif" font-weight="900" font-size="16" letter-spacing="0.8">RED</text>
    <path class="flecha-red" d="M 96 28 L 132 28 M 124 22 L 134 28 L 124 34" fill="none" stroke="${PALETA.tecnicoBrillo}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="145" y="34" fill="${PALETA.tecnicoBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="16" letter-spacing="0.8">DIRECTA</text>`
  );
  const aro = obj.el.querySelector('.pulso-red');
  const flecha = obj.el.querySelector('.flecha-red');
  const flechaGancho = gancho.el.querySelector('.flecha-gancho');
  const dianaExt = diana.el.querySelector('.diana-ext');
  return {
    obj,
    gancho,
    diana,
    actualizar(t, { duracion = 5, cam = null } = {}) {
      const qPortada = 1 - tramo(t, 0.16, 0.76, ease.out);
      gancho.poner({
        x: 422,
        y: 222 - (1 - qPortada) * 28 + Math.sin(t * 3.0) * 2.0,
        s: mezcla(0.86, 1.0, qPortada),
        op: qPortada,
      });
      if (flechaGancho) {
        flechaGancho.setAttribute('transform', `translate(${(Math.sin(t * 7.5) * 3.5).toFixed(1)} 0)`);
      }
      if (cam) {
        ponerEnMundo(diana, cam, PIEZAS.jarroPunta[0], PIEZAS.jarroPunta[1] - 18, {
          escala: 1.2 + 0.14 * Math.sin(t * 6.0),
          op: qPortada,
          r: (t * 36) % 360,
          seguirZoom: 0.35,
        });
      } else {
        diana.poner({ x: 610, y: 299, s: 1.0, op: qPortada });
      }
      if (dianaExt) {
        dianaExt.setAttribute('opacity', (0.75 + 0.25 * Math.sin(t * 8.0)).toFixed(2));
      }

      const q = tramo(t, 1.10, 1.55, ease.back) * (1 - tramo(t, duracion - 0.34, duracion - 0.04, ease.inOut));
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.2) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      if (aro) {
        const sc = 1 + 0.16 * Math.sin(t * 5.2);
        aro.setAttribute('transform', `translate(30 28) scale(${sc.toFixed(2)}) rotate(${((t * 48) % 360).toFixed(1)}) translate(-30 -28)`);
      }
      if (flecha) {
        flecha.setAttribute('transform', `translate(${(Math.sin(t * 6.4) * 3.5).toFixed(1)} 0)`);
      }
    },
  };
}

// 2. Beat 02: Manómetro compacto BAJA PRESIÓN · 2h/24h
export function crearDetallePresionBaja(padre) {
  const obj = crearPanelBase(
    padre,
    274,
    58,
    `
    ${capsulaSvg(274, 58, PALETA.calienteBrillo)}
    <circle cx="32" cy="29" r="17" fill="#1F2736" stroke="${PALETA.blanco}" stroke-width="1.8"/>
    <path d="M 19 31 A 13 13 0 0 1 32 16" fill="none" stroke="${PALETA.caliente}" stroke-width="4" stroke-linecap="round"/>
    <path d="M 32 16 A 13 13 0 0 1 45 31" fill="none" stroke="${PALETA.aguaBrillo}" stroke-width="4" stroke-linecap="round" opacity="0.32"/>
    <g class="aguja-det" transform="translate(32 29) rotate(-52)">
      <line x1="0" y1="2" x2="0" y2="-12" stroke="${PALETA.calienteBrillo}" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="3" fill="${PALETA.blanco}"/>
    </g>
    <text x="58" y="25" fill="${PALETA.calienteBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="14">BAJA PRESIÓN</text>
    <text x="58" y="43" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="13">2h / 24h</text>
    <rect x="142" y="33" width="108" height="10" rx="5" fill="#273144"/>
    <rect class="barra-horas" x="144" y="35" width="24" height="6" rx="3" fill="${PALETA.calienteBrillo}"/>`
  );
  const aguja = obj.el.querySelector('.aguja-det');
  const barra = obj.el.querySelector('.barra-horas');
  return {
    obj,
    actualizar(t, { tBomba = 2.2, duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.4) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      const qCaida = tramo(t, 0.45, tBomba, ease.inOut);
      const ang = mezcla(-12, -62, qCaida) + Math.sin(t * 22) * 4.5;
      aguja?.setAttribute('transform', `translate(32 29) rotate(${ang.toFixed(1)})`);
      const wB = 18 + ((t * 28) % 28);
      barra?.setAttribute('width', wB.toFixed(1));
    },
  };
}

// 3. Beat 03: Cisterna subterránea + cota
export function crearDetalleExcavacionCisterna(padre) {
  const obj = crearPanelBase(
    padre,
    256,
    56,
    `
    ${capsulaSvg(256, 56, PALETA.tecnicoBrillo)}
    <rect x="20" y="15" width="24" height="26" rx="4" fill="#232E42" stroke="${PALETA.aguaBrillo}" stroke-width="1.8"/>
    <rect class="mini-nivel" x="22" y="25" width="20" height="14" rx="2" fill="${PALETA.agua}"/>
    <text x="56" y="26" fill="${PALETA.tecnicoBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="14">CISTERNA</text>
    <text x="56" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">RESERVA BAJO PISO</text>`
  );
  const mini = obj.el.querySelector('.mini-nivel');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.0) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      if (mini) {
        const qLl = ease.out(lim(t / Math.max(1.2, duracion * 0.72), 0, 1));
        const h = mezcla(4, 18, qLl);
        mini.setAttribute('y', (39 - h).toFixed(1));
        mini.setAttribute('height', h.toFixed(1));
      }
    },
  };
}

// 4. Beat 04: Alerta de desborde (con bomba arriba -> se ubica a la izquierda libre)
export function crearDetalleDesborde(padre) {
  const obj = crearPanelBase(
    padre,
    218,
    54,
    `
    ${capsulaSvg(218, 54, PALETA.calienteBrillo)}
    <polygon class="tri-alerta" points="28,14 40,38 16,38" fill="${PALETA.caliente}" stroke="${PALETA.blanco}" stroke-width="1.8" stroke-linejoin="round"/>
    <rect x="26.5" y="22" width="3" height="8" rx="1.5" fill="${PALETA.blanco}"/>
    <circle cx="28" cy="34" r="1.8" fill="${PALETA.blanco}"/>
    <text x="50" y="25" fill="${PALETA.calienteBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="13">SIN CORTE</text>
    <text x="50" y="41" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">DESBORDAMIENTO</text>`
  );
  const tri = obj.el.querySelector('.tri-alerta');
  return {
    obj,
    actualizar(t, { tBomba = 1.6, duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 170, y: 336 + Math.sin(t * 2.8) * 2.5, s: mezcla(0.86, 0.98, q), op: q });
      if (tri) {
        const sc = 1 + 0.12 * Math.sin(t * 9) * (t >= tBomba - 0.3 ? 1 : 0.3);
        tri.setAttribute('transform', `translate(28 28) scale(${sc.toFixed(2)}) translate(-28 -28)`);
      }
    },
  };
}

// 5. Beat 05: Flotador mecánico
export function crearDetalleFlotadorMecanico(padre) {
  const obj = crearPanelBase(
    padre,
    256,
    56,
    `
    ${capsulaSvg(256, 56, PALETA.laton)}
    <rect x="16" y="22" width="8" height="12" rx="2" fill="${PALETA.aguaBrillo}"/>
    <g class="brazo-det" transform="translate(24 28) rotate(24)">
      <line x1="0" y1="0" x2="24" y2="0" stroke="${PALETA.marfil}" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="26" cy="0" r="6" fill="${PALETA.laton}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
    </g>
    <text x="64" y="25" fill="${PALETA.tecnicoBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="14">FLOTADOR</text>
    <text x="64" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">CIERRA ENTRADA</text>`
  );
  const brazo = obj.el.querySelector('.brazo-det');
  return {
    obj,
    actualizar(t, { tBomba = 2.0, duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.1) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      const ang = mezcla(26, -4, tramo(t, 0.4, tBomba + 0.3, ease.out));
      brazo?.setAttribute('transform', `translate(24 28) rotate(${ang.toFixed(1)})`);
    },
  };
}

// 6. Beat 06: Gravedad no sube sola
export function crearDetalleNivelSuelo(padre) {
  const obj = crearPanelBase(
    padre,
    264,
    56,
    `
    ${capsulaSvg(264, 56, PALETA.calienteBrillo)}
    <path d="M 32 40 L 32 18 M 25 26 L 32 17 L 39 26" fill="none" stroke="${PALETA.calienteBrillo}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <line class="bloqueo-x" x1="20" y1="38" x2="44" y2="16" stroke="${PALETA.blanco}" stroke-width="3.0" stroke-linecap="round"/>
    <text x="58" y="25" fill="${PALETA.calienteBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="14">BAJO EL SUELO</text>
    <text x="58" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">NO SUBE SOLA</text>`
  );
  const blq = obj.el.querySelector('.bloqueo-x');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.3) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      if (blq) {
        blq.setAttribute('opacity', (0.65 + 0.35 * Math.sin(t * 8)).toFixed(2));
      }
    },
  };
}

// 7. Beat 07: Bomba centrífuga
export function crearDetalleBombaCentrifuga(padre) {
  const obj = crearPanelBase(
    padre,
    254,
    56,
    `
    ${capsulaSvg(254, 56, PALETA.aguaBrillo)}
    <circle cx="32" cy="28" r="15" fill="#1F2736" stroke="${PALETA.aguaBrillo}" stroke-width="2.2"/>
    <g class="rotor-det" transform="translate(32 28)">
      <path d="M 0 -10 L 3 -2 L 10 0 L 3 2 L 0 10 L -3 2 L -10 0 L -3 -2 Z" fill="${PALETA.tecnicoBrillo}"/>
      <circle cx="0" cy="0" r="3" fill="${PALETA.tinta}"/>
    </g>
    <text x="58" y="25" fill="${PALETA.aguaBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="14">BOMBA</text>
    <text x="58" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">IMPULSA DIRECTO</text>`
  );
  const rotor = obj.el.querySelector('.rotor-det');
  return {
    obj,
    actualizar(t, { tBomba = 1.8, duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.5) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      const vel = 240 + 460 * tramo(t, tBomba - 0.3, tBomba + 0.5, ease.out);
      rotor?.setAttribute('transform', `translate(32 28) rotate(${((t * vel) % 360).toFixed(1)})`);
    },
  };
}

// 8. Beat 08: Ciclos continuos de bomba
export function crearDetalleCiclosBomba(padre) {
  const obj = crearPanelBase(
    padre,
    272,
    56,
    `
    ${capsulaSvg(272, 56, PALETA.calienteBrillo)}
    <text x="20" y="24" fill="${PALETA.calienteBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="13">ARRANQUE CONTINUO</text>
    <polyline class="onda-on" points="20,42 36,42 38,31 54,31 56,42 74,42 76,31 94,31 96,42 114,42 116,31 134,31 136,42 154,42 156,31 174,31 176,42" fill="none" stroke="${PALETA.tecnicoBrillo}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    <rect x="190" y="29" width="60" height="14" rx="7" fill="${PALETA.caliente}"/>
    <text x="220" y="40" text-anchor="middle" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="900" font-size="10">DESGASTE</text>`
  );
  const onda = obj.el.querySelector('.onda-on');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.6) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      onda?.setAttribute('stroke-dasharray', '14 8');
      onda?.setAttribute('stroke-dashoffset', (-(t * 46) % 220).toFixed(1));
    },
  };
}

// 9. Beat 09: Tinaco en azotea
export function crearDetalleTinacoAzotea(padre) {
  const obj = crearPanelBase(
    padre,
    264,
    56,
    `
    ${capsulaSvg(264, 56, PALETA.aguaBrillo)}
    <rect x="20" y="16" width="22" height="24" rx="4" fill="#232E42" stroke="${PALETA.blanco}" stroke-width="1.8"/>
    <rect class="tin-mini" x="22" y="22" width="18" height="16" rx="2" fill="${PALETA.agua}"/>
    <text x="54" y="25" fill="${PALETA.aguaBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="14">TINACO EN TECHO</text>
    <text x="54" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">RESERVA ELEVADA</text>`
  );
  const mini = obj.el.querySelector('.tin-mini');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.2) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      if (mini) {
        const h = mezcla(8, 17, 0.5 + 0.5 * Math.sin(t * 2.2));
        mini.setAttribute('y', (38 - h).toFixed(1));
        mini.setAttribute('height', h.toFixed(1));
      }
    },
  };
}

// 10. Beat 10: Columna de presión por gravedad
export function crearDetalleColumnaPresion(padre) {
  const obj = crearPanelBase(
    padre,
    260,
    56,
    `
    ${capsulaSvg(260, 56, PALETA.aguaBrillo)}
    <path class="flecha-grav" d="M 30 14 L 30 39 M 23 31 L 30 40 L 37 31" fill="none" stroke="${PALETA.aguaBrillo}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="52" y="25" fill="${PALETA.aguaBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="14">POR GRAVEDAD</text>
    <text x="52" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">BAJA SIN BOMBA</text>`
  );
  const fg = obj.el.querySelector('.flecha-grav');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.3) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      fg?.setAttribute('transform', `translate(0 ${(Math.sin(t * 5) * 2.8).toFixed(1)})`);
    },
  };
}

// 11. Beat 11: Flotador eléctrico tinaco -> cable -> bomba
export function crearDetalleFlotadorElectrico(padre) {
  const obj = crearPanelBase(
    padre,
    274,
    56,
    `
    ${capsulaSvg(274, 56, PALETA.cable)}
    <rect x="20" y="18" width="22" height="20" rx="5" fill="${PALETA.cable}" stroke="${PALETA.blanco}" stroke-width="1.6"/>
    <circle class="led-sen" cx="31" cy="28" r="4" fill="${PALETA.tecnicoBrillo}"/>
    <line class="cable-pulso" x1="46" y1="28" x2="72" y2="28" stroke="${PALETA.tecnicoBrillo}" stroke-width="2.6" stroke-dasharray="4 4"/>
    <text x="80" y="25" fill="#4AE8AF" font-family="Montserrat, sans-serif" font-weight="900" font-size="13">ELECTRONIVEL</text>
    <text x="80" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">LLENA Y APAGA</text>`
  );
  const led = obj.el.querySelector('.led-sen');
  const cable = obj.el.querySelector('.cable-pulso');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.2) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      led?.setAttribute('opacity', (0.45 + 0.55 * Math.sin(t * 8)).toFixed(2));
      cable?.setAttribute('stroke-dashoffset', (-(t * 26) % 40).toFixed(1));
    },
  };
}

// 12. Beat 12: Bomba trabajando en seco (con bomba arriba -> margen derecho libre)
export function crearDetalleBombaEnSeco(padre) {
  const obj = crearPanelBase(
    padre,
    208,
    54,
    `
    ${capsulaSvg(208, 54, PALETA.calienteBrillo)}
    <circle class="pulso-cal" cx="28" cy="27" r="11" fill="${PALETA.caliente}" stroke="${PALETA.blanco}" stroke-width="1.6"/>
    <path d="M 28 20 L 28 29 M 28 33 L 28 34" stroke="${PALETA.blanco}" stroke-width="2.8" stroke-linecap="round"/>
    <text x="48" y="24" fill="${PALETA.calienteBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="13">EN SECO</text>
    <text x="48" y="40" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">SE QUEMA</text>`
  );
  const cal = obj.el.querySelector('.pulso-cal');
  return {
    obj,
    actualizar(t, { tBomba = 1.8, duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 534, y: 344 + Math.sin(t * 2.7) * 2.4, s: mezcla(0.86, 0.98, q), op: q });
      if (cal) {
        const sc = 1 + 0.14 * Math.sin(t * 10) * (t >= tBomba - 0.2 ? 1 : 0.35);
        cal.setAttribute('transform', `translate(28 27) scale(${sc.toFixed(2)}) translate(-28 -27)`);
      }
    },
  };
}

// 13. Beat 13: Flotador de seguridad en cisterna
export function crearDetalleSeguroCisterna(padre) {
  const obj = crearPanelBase(
    padre,
    274,
    56,
    `
    ${capsulaSvg(274, 56, PALETA.cable)}
    <path d="M 30 14 L 42 19 L 42 30 C 42 37 30 42 30 42 C 30 42 18 37 18 30 L 18 19 Z" fill="#1F2E2A" stroke="#4AE8AF" stroke-width="2"/>
    <path class="paloma-seg" d="M 24 28 L 28 33 L 37 23" fill="none" stroke="#4AE8AF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="54" y="25" fill="#4AE8AF" font-family="Montserrat, sans-serif" font-weight="900" font-size="13">SEGURO EN CISTERNA</text>
    <text x="54" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">CORTA CORRIENTE</text>`
  );
  const pal = obj.el.querySelector('.paloma-seg');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.2) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      pal?.setAttribute('opacity', (0.75 + 0.25 * Math.sin(t * 6)).toFixed(2));
    },
  };
}

// 14. Beat 14: Retorno de columna e ingreso de aire
export function crearDetalleRetornoAire(padre) {
  const obj = crearPanelBase(
    padre,
    272,
    56,
    `
    ${capsulaSvg(272, 56, PALETA.calienteBrillo)}
    <path class="flecha-cae" d="M 30 16 L 30 39 M 23 32 L 30 40 L 37 32" fill="none" stroke="${PALETA.aguaBrillo}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <circle class="burb-mini" cx="46" cy="24" r="4" fill="${PALETA.vapor}"/>
    <text x="60" y="25" fill="${PALETA.calienteBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="13">COLUMNA CAE</text>
    <text x="60" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">ENTRA AIRE A BOMBA</text>`
  );
  const fc = obj.el.querySelector('.flecha-cae');
  const bm = obj.el.querySelector('.burb-mini');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.3) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      fc?.setAttribute('transform', `translate(0 ${(Math.sin(t * 5) * 2.5).toFixed(1)})`);
      bm?.setAttribute('cy', (34 - ((t * 18) % 18)).toFixed(1));
    },
  };
}

// 15. Beat 15: Válvula check pichancha (con bomba arriba -> margen derecho libre)
export function crearDetallePichancha(padre) {
  const obj = crearPanelBase(
    padre,
    208,
    54,
    `
    ${capsulaSvg(208, 54, PALETA.tecnicoBrillo)}
    <rect x="18" y="15" width="22" height="24" rx="5" fill="#232B3D" stroke="${PALETA.laton}" stroke-width="1.8"/>
    <line class="compuerta-det" x1="22" y1="24" x2="36" y2="24" stroke="${PALETA.aguaBrillo}" stroke-width="3" stroke-linecap="round"/>
    <text x="50" y="24" fill="${PALETA.tecnicoBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="13">PICHANCHA</text>
    <text x="50" y="40" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11.5">1 SOLO SENTIDO</text>`
  );
  const comp = obj.el.querySelector('.compuerta-det');
  return {
    obj,
    actualizar(t, { tBomba = 2.0, duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 540, y: 356 + Math.sin(t * 2.4) * 2.4, s: mezcla(0.86, 0.98, q), op: q });
      const ang = mezcla(-34, 0, tramo(t, tBomba - 0.15, tBomba + 0.35, ease.out));
      comp?.setAttribute('transform', `translate(22 24) rotate(${ang.toFixed(1)}) translate(-22 -24)`);
    },
  };
}

// 16. Beat 16: Boiler acoplado a la bajada fría
export function crearDetalleAcopleBoiler(padre) {
  const obj = crearPanelBase(
    padre,
    262,
    56,
    `
    ${capsulaSvg(262, 56, PALETA.calienteBrillo)}
    <rect x="20" y="14" width="20" height="28" rx="5" fill="${PALETA.marfil}" stroke="${PALETA.tinta}" stroke-width="1.6"/>
    <path class="flama-mini" d="M 30 39 Q 25 32 30 27 Q 35 32 30 39 Z" fill="${PALETA.flama}"/>
    <text x="52" y="25" fill="${PALETA.aguaBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="13">FRÍA <tspan fill="${PALETA.calienteBrillo}">→ BOILER</tspan></text>
    <text x="52" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">SALE CALIENTE</text>`
  );
  const fl = obj.el.querySelector('.flama-mini');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.1) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      fl?.setAttribute('transform', `translate(30 39) scale(${(1 + 0.18 * Math.sin(t * 14)).toFixed(2)}) translate(-30 -39)`);
    },
  };
}

// 17. Beat 17: Burbujas y vapor hacia la regadera
export function crearDetalleBurbujasVapor(padre) {
  const obj = crearPanelBase(
    padre,
    264,
    56,
    `
    ${capsulaSvg(264, 56, PALETA.calienteBrillo)}
    <rect x="18" y="14" width="24" height="28" rx="6" fill="#2A1E24" stroke="${PALETA.calienteBrillo}" stroke-width="1.6"/>
    <circle class="burb-d1" cx="25" cy="34" r="3.2" fill="${PALETA.vapor}"/>
    <circle class="burb-d2" cx="34" cy="26" r="4" fill="${PALETA.vapor}"/>
    <text x="54" y="25" fill="${PALETA.calienteBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="13">VAPOR EN TUBO</text>
    <text x="54" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">ESCUPE Y QUEMA</text>`
  );
  const b1 = obj.el.querySelector('.burb-d1');
  const b2 = obj.el.querySelector('.burb-d2');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.7) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      b1?.setAttribute('cy', (38 - ((t * 26) % 20)).toFixed(1));
      b2?.setAttribute('cy', (38 - (((t + 0.35) * 22) % 20)).toFixed(1));
    },
  };
}

// 18. Beat 18: Jarro de aire (con bomba arriba -> margen izquierdo libre)
export function crearDetalleJarroDeAire(padre) {
  const obj = crearPanelBase(
    padre,
    218,
    54,
    `
    ${capsulaSvg(218, 54, PALETA.tecnicoBrillo)}
    <path d="M 24 41 L 24 20 Q 24 14 31 14 Q 38 14 38 20 L 38 24" fill="none" stroke="${PALETA.aguaBrillo}" stroke-width="3.2" stroke-linecap="round"/>
    <circle class="humo-j" cx="38" cy="30" r="3" fill="${PALETA.vapor}"/>
    <text x="50" y="24" fill="${PALETA.tecnicoBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="13">JARRO DE AIRE</text>
    <text x="50" y="40" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11.5">LIBERA PRESIÓN</text>`
  );
  const humo = obj.el.querySelector('.humo-j');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 175, y: 344 + Math.sin(t * 2.4) * 2.4, s: mezcla(0.86, 0.98, q), op: q });
      if (humo) {
        const y = 32 - ((t * 18) % 16);
        humo.setAttribute('cy', y.toFixed(1));
        humo.setAttribute('opacity', (1 - ((32 - y) / 16)).toFixed(2));
      }
    },
  };
}

// 19. Beat 19: Vasos comunicantes
export function crearDetalleVasosComunicantes(padre) {
  const obj = crearPanelBase(
    padre,
    274,
    56,
    `
    ${capsulaSvg(274, 56, PALETA.tecnicoBrillo)}
    <rect x="18" y="16" width="12" height="24" rx="2" fill="#232E42" stroke="${PALETA.blanco}" stroke-width="1.5"/>
    <rect x="40" y="16" width="12" height="24" rx="2" fill="#232E42" stroke="${PALETA.blanco}" stroke-width="1.5"/>
    <rect x="20" y="24" width="8" height="14" fill="${PALETA.agua}"/>
    <rect x="42" y="24" width="8" height="14" fill="${PALETA.agua}"/>
    <line class="linea-nivel" x1="15" y1="24" x2="55" y2="24" stroke="${PALETA.tecnicoBrillo}" stroke-width="2" stroke-dasharray="4 3"/>
    <text x="66" y="25" fill="${PALETA.tecnicoBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="13">MISMO NIVEL</text>
    <text x="66" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">SUPERAR AL TINACO</text>`
  );
  const ln = obj.el.querySelector('.linea-nivel');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.1) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      ln?.setAttribute('stroke-dashoffset', (-(t * 18) % 28).toFixed(1));
    },
  };
}

// 20. Beat 20: Comparador 2do piso vs planta baja
export function crearDetalleDobleRegadera(padre) {
  const obj = crearPanelBase(
    padre,
    274,
    56,
    `
    ${capsulaSvg(274, 56, PALETA.aguaBrillo)}
    <text x="22" y="24" fill="${PALETA.calienteBrillo}" font-family="JetBrains Mono, monospace" font-weight="900" font-size="12">2P</text>
    <rect x="44" y="16" width="46" height="8" rx="4" fill="#2A3244"/>
    <rect class="bar-2p" x="44" y="16" width="14" height="8" rx="4" fill="${PALETA.calienteBrillo}"/>
    <text x="22" y="42" fill="${PALETA.aguaBrillo}" font-family="JetBrains Mono, monospace" font-weight="900" font-size="12">1P</text>
    <rect x="44" y="34" width="46" height="8" rx="4" fill="#2A3244"/>
    <rect class="bar-1p" x="44" y="34" width="42" height="8" rx="4" fill="${PALETA.aguaBrillo}"/>
    <text x="104" y="25" fill="${PALETA.calienteBrillo}" font-family="Montserrat, sans-serif" font-weight="900" font-size="13">CHORRO DÉBIL</text>
    <text x="104" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">ALTURA CORTA</text>`
  );
  const b2 = obj.el.querySelector('.bar-2p');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.2) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      b2?.setAttribute('width', (13 + Math.sin(t * 6) * 2.5).toFixed(1));
    },
  };
}

// 21. Beat 21: Elevar base del tinaco +2 m
export function crearDetalleAlturaTinaco(padre) {
  const obj = crearPanelBase(
    padre,
    264,
    56,
    `
    ${capsulaSvg(264, 56, PALETA.cable)}
    <path class="flecha-sube" d="M 30 40 L 30 17 M 23 24 L 30 16 L 37 24" fill="none" stroke="#4AE8AF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="52" y="25" fill="#4AE8AF" font-family="Montserrat, sans-serif" font-weight="900" font-size="13">ELEVAR TINACO</text>
    <text x="52" y="42" fill="${PALETA.blanco}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">+ PRESIÓN EN BAÑO</text>`
  );
  const fs = obj.el.querySelector('.flecha-sube');
  return {
    obj,
    actualizar(t, { duracion = 6 } = {}) {
      const q = pulsoHUD(t, duracion);
      obj.poner({ x: 360, y: 246 + Math.sin(t * 2.2) * 2.4, s: mezcla(0.88, 1.0, q), op: q });
      fs?.setAttribute('transform', `translate(0 ${(-Math.sin(t * 5) * 2.5).toFixed(1)})`);
    },
  };
}

// 22. Beat 22: 5 nodos dorados confirmando el circuito completo antes del zoom-in loop
const PUNTOS_SISTEMA = [
  PIEZAS.cisterna,
  PIEZAS.bomba,
  PIEZAS.tinaco,
  PIEZAS.pichancha,
  PIEZAS.jarroPunta,
];

export function crearDetalleCircuitoCompleto(padre) {
  const nodos = PUNTOS_SISTEMA.map(() =>
    crearPanelBase(
      padre,
      58,
      58,
      `
      <circle class="aro-ext" cx="29" cy="29" r="22" fill="none" stroke="${PALETA.tecnico}" stroke-width="2.8" stroke-dasharray="5 5" opacity="0.9"/>
      <circle cx="29" cy="29" r="12" fill="none" stroke="${PALETA.tinta}" stroke-width="2.4"/>
      <circle cx="29" cy="29" r="6" fill="${PALETA.tecnico}"/>`
    )
  );

  return {
    nodos,
    actualizar(t, { cam, tBomba = 2.5, duracion = 6.7 } = {}) {
      const tLoop = Math.min(1.25, duracion * 0.25);
      const fadeLoop = 1 - tramo(t, duracion - tLoop, duracion - 0.35, ease.inOut);
      for (let i = 0; i < nodos.length; i++) {
        const [wx, wy] = PUNTOS_SISTEMA[i];
        const ini = 0.25 + i * 0.32;
        const qIn = tramo(t, ini, ini + 0.45, ease.back);
        const op = lim(qIn) * fadeLoop;
        const pulso = 1 + 0.14 * Math.sin(t * 5.2 - i * 1.1) * tramo(t, tBomba - 0.3, tBomba + 0.3, ease.out);
        ponerEnMundo(nodos[i], cam, wx, wy, {
          escala: mezcla(0.45, 0.95, qIn) * pulso,
          op,
          r: (t * 48 * (i % 2 === 0 ? 1 : -1)) % 360,
          seguirZoom: 0.45,
        });
      }
    },
  };
}
