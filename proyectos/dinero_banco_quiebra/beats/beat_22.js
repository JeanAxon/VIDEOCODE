// Beat 22 — «COMPARA CON CALMA» · Acto 6 Balanza equilibrada y 3 criterios (montos, plazos, calma).
import { crearAnillo, ease, tramo, mezcla, lim } from '@libreria/papel2d/index.js';
import { armarBeat, C, objeto, poblarFondoPapel, FUENTE, FUENTE_MONO, SVG_CHECK, SVG_ESCUDO } from '../utileria/quiebra.js';
import { crearBalanza } from '../utileria/componentesBanco.js';

function crearHaloPlatillo(padre, color) {
  const html = `<svg width="210" height="210" viewBox="0 0 210 210" style="display:block;overflow:visible">
    <circle cx="105" cy="105" r="88" fill="${color}" fill-opacity="0.28" stroke="${color}" stroke-width="5" stroke-dasharray="16 10"/>
  </svg>`;
  return objeto(padre, html, 210, 210, { sombra: 0 });
}

function crearTarjetaUsoDiario(padre) {
  const html = `<div style="width:214px;height:124px;box-sizing:border-box;border:6px solid ${C.tinta};border-radius:18px;background:${C.azulClaro};padding:10px 12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-family:${FUENTE}">
    <div style="display:flex;align-items:center;gap:14px">
      ${SVG_ESCUDO(C.azul, 42)}
      <svg width="56" height="38" viewBox="0 0 56 38" style="display:block">
        <rect x="2" y="2" width="52" height="34" rx="7" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
        <rect x="8" y="10" width="16" height="10" rx="3" fill="${C.papel}" stroke="${C.tinta}" stroke-width="2.5"/>
        <line x1="8" y1="28" x2="46" y2="28" stroke="${C.tinta}" stroke-width="3.5" stroke-linecap="round"/>
      </svg>
    </div>
    <div style="font-weight:900;font-size:22px;color:${C.azul};white-space:nowrap">USO DIARIO</div>
  </div>`;
  return objeto(padre, html, 214, 124, { sombra: 6 });
}

function crearTarjetaFuera(padre) {
  const html = `<div style="width:214px;height:124px;box-sizing:border-box;border:6px solid ${C.tinta};border-radius:18px;background:${C.verdePapel};padding:10px 12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-family:${FUENTE}">
    <svg width="118" height="44" viewBox="0 0 118 44" style="display:block;overflow:visible">
      <rect x="4" y="14" width="76" height="26" rx="10" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect x="10" y="6" width="26" height="12" rx="5" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="3.5"/>
      <circle cx="96" cy="24" r="17" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="96" y="31" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.tinta}">$</text>
    </svg>
    <div style="font-weight:900;font-size:22px;color:${C.verde};white-space:nowrap">PARTE FUERA</div>
  </div>`;
  return objeto(padre, html, 214, 124, { sombra: 6 });
}

function crearPildoraCriterio(padre, { texto, iconoSvg, fondoActivo, colorCirc }) {
  const html = `<div class="pil" style="width:196px;height:72px;box-sizing:border-box;border:6px solid ${C.tinta};border-radius:36px;background:${C.papel};display:flex;align-items:center;gap:14px;padding:0 14px 0 10px;font-family:${FUENTE}">
    <div style="width:46px;height:46px;border-radius:50%;background:${colorCirc};border:4px solid ${C.tinta};display:flex;align-items:center;justify-content:center;flex-shrink:0">${iconoSvg}</div>
    <div style="font-weight:900;font-size:23px;color:${C.tinta};white-space:nowrap">${texto}</div>
  </div>`;
  const obj = objeto(padre, html, 196, 72, { sombra: 6 });
  const elPil = obj.el.querySelector('.pil');
  obj.encender = (q) => {
    if (elPil) elPil.style.background = lim(q) > 0.3 ? fondoActivo : C.papel;
  };
  return obj;
}

const ICONO_MONTO = `<svg width="24" height="24" viewBox="0 0 24 24" style="display:block"><text x="12" y="19" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.tinta}">$</text></svg>`;
const ICONO_PLAZO = `<svg width="26" height="26" viewBox="0 0 26 26" style="display:block"><circle cx="13" cy="13" r="10" fill="none" stroke="${C.blanco}" stroke-width="3"/><path d="M13 7 V13 L18 15" fill="none" stroke="${C.blanco}" stroke-width="3" stroke-linecap="round"/></svg>`;

export const beat22 = armarBeat(22, {
  camara: (_t, { palabra, duracion }) => ({
    closeup: {
      tIni: palabra('montos', 0, 5.56) - 0.14,
      tFin: duracion - 0.40,
      orig: [360, 645],
      zoom: 1.13,
      vuelta: true,
    },
  }),
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 223, acento: C.azul });
    const haloIzq = crearHaloPlatillo(capas.medio, C.azul);
    const haloDer = crearHaloPlatillo(capas.medio, C.verde);
    const balanza = crearBalanza(capas.heroe, { izq: 'CUBIERTO', der: 'FUERA' });
    const tarIzq = crearTarjetaUsoDiario(capas.frente);
    const tarDer = crearTarjetaFuera(capas.frente);
    const pMontos = crearPildoraCriterio(capas.frente, {
      texto: 'MONTOS', iconoSvg: ICONO_MONTO, fondoActivo: C.oroRealce, colorCirc: C.oro,
    });
    const pPlazos = crearPildoraCriterio(capas.frente, {
      texto: 'PLAZOS', iconoSvg: ICONO_PLAZO, fondoActivo: C.azulClaro, colorCirc: C.azul,
    });
    const pCalma = crearPildoraCriterio(capas.frente, {
      texto: 'CALMA', iconoSvg: SVG_CHECK(C.blanco, 24), fondoActivo: C.verdePapel, colorCirc: C.verde,
    });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 7 });
    return { decor, haloIzq, haloDer, balanza, tarIzq, tarDer, pMontos, pPlazos, pCalma, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tBanco = palabra('banco', 0, 1.84);
    const tFuera = palabra('fuera', 0, 4.48);
    const tOtra = palabra('otra', 0, 4.00);
    const tMontos = palabra('montos', 0, 5.56);
    const tPlazos = palabra('plazos', 0, 6.44);
    const tCalma = palabra('tranquilidad', 0, 7.20);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.12, 0.65, ease.out);
    const qIzq = tramo(t, tBanco - 0.14, tBanco + 0.34, ease.back);
    const qDer = tramo(t, tOtra - 0.12, tFuera + 0.18, ease.back);
    const qCriterios = tramo(t, tMontos - 0.25, tMontos + 0.25, ease.inOut);

    // Inclinación narrativa: entra ladeada -> baja platillo izq en "banco cubierto" -> equilibra en "otra parte fuera"
    const degBase = mezcla(-12, -9, qIzq);
    const deg = mezcla(degBase, 0, qDer) + Math.sin(t * 2.6) * (3.2 - 1.6 * qDer);

    // Balanza siempre debajo de y=340 (cero solapamiento con bomba COMPARA)
    const balY = mezcla(556, 534, qCriterios) + Math.sin(t * 2.0) * 3;
    const balS = mezcla(0.80, 0.74, qCriterios) * qEnt;
    o.balanza.poner({ x: 360, y: balY, s: balS, op: qEnt });
    o.balanza.inclinar(deg);

    const yPlatIzq = balY - 64 - deg * 2.1;
    const yPlatDer = balY - 64 + deg * 2.1;
    const xPlatIzq = 360 - 134 * (balS / 0.80);
    const xPlatDer = 360 + 134 * (balS / 0.80);

    // Halo y tarjeta izquierda (USO DIARIO) iluminados en "banco cubierto"
    const focoIzq = qIzq * (1 - 0.35 * qDer);
    o.haloIzq.poner({
      x: xPlatIzq,
      y: yPlatIzq,
      s: (0.86 + 0.08 * Math.sin(t * 4.5)) * qIzq,
      r: t * 18,
      op: focoIzq,
    });
    o.tarIzq.poner({
      x: xPlatIzq,
      y: yPlatIzq,
      s: mezcla(0.68, 0.86, qIzq) * (balS / 0.80) * (1 + 0.03 * Math.sin(t * 4) * focoIzq),
      op: Math.max(0.28 * qEnt, qIzq),
    });

    // Halo y tarjeta derecha (PARTE FUERA) equilibrando la balanza
    o.haloDer.poner({
      x: xPlatDer,
      y: yPlatDer,
      s: (0.86 + 0.08 * Math.sin(t * 4.5 + 1)) * qDer,
      r: -t * 18,
      op: qDer * (1 - 0.25 * qCriterios),
    });
    o.tarDer.poner({
      x: xPlatDer,
      y: yPlatDer,
      s: mezcla(0.66, 0.86, qDer) * (balS / 0.80) * (1 + 0.03 * Math.sin(t * 4 + 1) * qDer),
      op: Math.max(0.22 * qEnt, qDer),
    });

    // 3 píldoras claras abajo encendiéndose 1 a 1 en montos / plazos / tranquilidad
    const pils = [
      { obj: o.pMontos, tOn: tMontos, x: 156 },
      { obj: o.pPlazos, tOn: tPlazos, x: 360 },
      { obj: o.pCalma,  tOn: tCalma,  x: 564 },
    ];
    pils.forEach(({ obj, tOn, x }, idx) => {
      const qOn = tramo(t, tOn - 0.08, tOn + 0.24, ease.back);
      const lat = t >= tOn ? 1 + 0.05 * Math.sin((t - tOn) * 10) * Math.exp(-(t - tOn) * 3.5) : 1;
      obj.poner({
        x,
        y: 754 + Math.sin(t * 2.5 + idx) * 2.5,
        s: (0.76 + 0.20 * qOn) * qCriterios * lat,
        op: qCriterios * (0.28 + 0.72 * qOn),
      });
      obj.encender(qOn);
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 515, r0: 55, r1: 220, dur: 0.36, col: C.azul });
  },
});
