// Beat 18 — «ENVÍALO A TU FAMILIA EN EE. UU.» · Acto 4 Crema (Cierre ritual: checklist útil + envío familiar · Cameo Avatar izq).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import { crearInsigniaUSA, crearParticulasEstrellas } from '../utileria/componentesUsa.js';

/** Tarjeta de cierre accionable con 3 checks SVG limpios + avión de envío (436×292). */
function crearTarjetaCierreUsa(padre) {
  const html = `<svg width="436" height="292" viewBox="0 0 436 292" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="420" height="276" rx="24" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="8" y="8" width="420" height="62" rx="22" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="8" y="48" width="420" height="22" fill="${C.verde}"/>
    <line x1="8" y1="70" x2="428" y2="70" stroke="${C.tinta}" stroke-width="4.5"/>
    <!-- Icono flecha compartir SVG a la izquierda -->
    <path d="M44 26 L62 39 L44 52 V45 C35 45 29 48 25 53 C27 42 34 34 44 33 Z" fill="${C.blanco}"/>
    <text x="234" y="49" text-anchor="middle" font-weight="900" font-size="25" fill="${C.blanco}">GUARDA Y ENVÍA</text>

    <!-- 3 puntos accionables con margen cómodo -->
    <g class="cl-1" opacity="0.3">
      <rect x="24" y="88" width="388" height="46" rx="12" fill="${C.verdeClaro}" stroke="${C.tinta}" stroke-width="3.5"/>
      <circle cx="52" cy="111" r="13" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3"/>
      <path d="M46 111 L50 115 L59 106" fill="none" stroke="${C.blanco}" stroke-width="3.5" stroke-linecap="round"/>
      <text x="76" y="118" font-weight="900" font-size="19" fill="${C.tinta}">1. VERIFICA EN BANKFIND</text>
    </g>
    <g class="cl-2" opacity="0.3">
      <rect x="24" y="146" width="388" height="46" rx="12" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="3.5"/>
      <circle cx="52" cy="169" r="13" fill="${C.azul}" stroke="${C.tinta}" stroke-width="3"/>
      <path d="M46 169 L50 173 L59 164" fill="none" stroke="${C.blanco}" stroke-width="3.5" stroke-linecap="round"/>
      <text x="76" y="176" font-weight="900" font-size="19" fill="${C.tinta}">2. FONDO EN BANCO DIRECTO</text>
    </g>
    <g class="cl-3" opacity="0.3">
      <rect x="24" y="204" width="388" height="46" rx="12" fill="${C.crema}" stroke="${C.tinta}" stroke-width="3.5"/>
      <circle cx="52" cy="227" r="13" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>
      <path d="M46 227 L50 231 L59 222" fill="none" stroke="${C.tinta}" stroke-width="3.5" stroke-linecap="round"/>
      <text x="76" y="234" font-weight="900" font-size="19" fill="${C.tinta}">3. ACTIVA POD + 2 BANCOS</text>
    </g>
    <!-- Micro-nota discreta integrada -->
    <text x="218" y="274" text-anchor="middle" font-weight="800" font-size="16" fill="${C.gris}">Contenido informativo y educativo</text>
  </svg>`;
  const obj = objeto(padre, html, 436, 292, { sombra: 10 });
  obj.ponerChecks = (n) => {
    for (let i = 1; i <= 3; i += 1) {
      const el = obj.el.querySelector(`.cl-${i}`);
      if (el) el.setAttribute('opacity', i <= n ? '1' : '0.28');
    }
  };
  return obj;
}

/** Insignia verde final "REVISA HOY · TRANQUILO" (316×68). */
function crearBadgeTranquilo(padre) {
  const html = `<svg width="340" height="68" viewBox="0 0 340 68" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="328" height="56" rx="28" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5.5"/>
    <circle cx="38" cy="34" r="15" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5"/>
    <path d="M31 34 L36 39 L46 29" fill="none" stroke="${C.verde}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="190" y="41" text-anchor="middle" font-weight="900" font-size="19" fill="${C.blanco}">REVISA HOY · TRANQUILO</text>
  </svg>`;
  return objeto(padre, html, 340, 68, { sombra: 7 });
}

export const beat18 = armarBeat(18, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tPuedes = palabra('puedes', 0, 6.46);
    const closeup = { tIni: tPuedes - 0.14, tFin: duracion - 0.20, orig: [418, 560], zoom: 1.12, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.065 },
        { t: tPuedes, amp: 0.075 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 118, acento: C.verde });
    const lluvia = crearParticulasEstrellas(capas.medio, { n: 7, semilla: 181 });
    const usa = crearInsigniaUSA(capas.heroe, { etiqueta: 'EE. UU.' });
    const lista = crearTarjetaCierreUsa(capas.heroe);
    const badge = crearBadgeTranquilo(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    return { decor, lluvia, usa, lista, badge, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tUsa = palabra('estados', 0, 2.14);
    const tPuedes = palabra('puedes', 0, 6.46);
    const tTranq = palabra('tranquilo', 0, 8.30);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 170, xMax: 630, yMin: 360, alto: 390, vel: 110, op: 0.72 });

    const qEnt = tramo(t, 0.0, 0.45, ease.out);
    const qUsa = tramo(t, tUsa - 0.18, tUsa + 0.34, ease.back);
    const qBadge = tramo(t, tPuedes - 0.16, tPuedes + 0.34, ease.back);
    const checks = t < 2.2 ? 1 : t < 4.5 ? 2 : 3;

    // Centrado en x: 422 para dejar 100 % despejado el cameo avatar (x: 84, y: 782)
    o.usa.poner({
      x: 422,
      y: 394 + Math.sin(t * 2.1) * 3,
      s: 0.76 + 0.20 * lim(qUsa),
      op: lim(qEnt * 1.4),
    });

    o.lista.ponerChecks(checks);
    o.lista.poner({
      x: 422,
      y: 572 + Math.cos(t * 2.0) * 4,
      s: 0.72 + 0.24 * qEnt,
      r: Math.sin(t * 1.6) * 0.9,
      op: 1,
    });

    o.badge.poner({
      x: 422,
      y: 744 + Math.sin(t * 3.0) * 3,
      s: 0.45 + 0.52 * lim(qBadge) + 0.04 * tramo(t, tTranq - 0.1, tTranq + 0.3, ease.out),
      op: lim(qBadge * 1.5),
    });

    o.anillo.poner(t, tPuedes, { x: 422, y: 572, r0: 36, r1: 220, dur: 0.45 });
  },
});
