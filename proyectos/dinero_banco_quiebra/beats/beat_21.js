// Beat 21 — «SI CIERRAN TU BANCO» · Acto 6 Cierre, comprobantes, ruta y agencia pagadora.
import { crearAnillo, ease, tramo, mezcla, lim } from '@libreria/papel2d/index.js';
import { armarBeat, C, objeto, poblarFondoPapel, FUENTE, FUENTE_MONO, SVG_CHECK } from '../utileria/quiebra.js';
import { crearMiniBanco, crearSelloRojo, crearEdificioArticulado, montarDonCarlos } from '../utileria/componentesBanco.js';

function crearCarpetaComprobante(padre, { titulo = 'COMPROBANTES', sub = 'RECIBOS · SALDO', acento = C.azul } = {}) {
  const html = `<svg width="330" height="330" viewBox="0 0 330 330" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M22 46 H134 L158 72 H308 A16 16 0 0 1 324 88 V304 A16 16 0 0 1 308 320 H22 A16 16 0 0 1 6 304 V62 A16 16 0 0 1 22 46 Z"
      fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="24" y="18" width="282" height="278" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="40" y="34" width="250" height="52" rx="12" fill="${acento}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="165" y="69" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">${titulo}</text>
    <rect x="44" y="108" width="218" height="14" rx="7" fill="${C.azulClaro}"/>
    <rect x="44" y="138" width="184" height="14" rx="7" fill="${C.azulClaro}"/>
    <rect x="44" y="168" width="204" height="14" rx="7" fill="${C.azulClaro}"/>
    <rect x="44" y="210" width="174" height="54" rx="12" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="131" y="245" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">${sub}</text>
    <circle cx="256" cy="237" r="30" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="256" y="247" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="30" fill="${C.tinta}">$</text>
  </svg>`;
  return objeto(padre, html, 330, 330, { sombra: 8 });
}

function crearHojaDocumentos(padre) {
  const html = `<svg width="240" height="280" viewBox="0 0 240 280" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="10" width="220" height="260" rx="18" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="26" y="28" width="188" height="44" rx="10" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="120" y="58" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">DOCUMENTOS</text>
    <rect x="30" y="96" width="176" height="14" rx="7" fill="${C.verdePapel}"/>
    <rect x="30" y="128" width="150" height="14" rx="7" fill="${C.verdePapel}"/>
    <rect x="30" y="160" width="166" height="14" rx="7" fill="${C.verdePapel}"/>
    <rect x="30" y="196" width="120" height="44" rx="10" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="90" y="226" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">CÉDULA</text>
  </svg>`;
  return objeto(padre, html, 240, 280, { sombra: 6 });
}

function crearSelloConCheck(padre, { texto = 'GUÁRDALOS', color = C.verde } = {}) {
  const html = `<div style="width:316px;height:86px;box-sizing:border-box;border:7px solid ${color};border-radius:18px;background:${C.papel};display:flex;align-items:center;justify-content:center;gap:14px;padding:0 18px;font-family:${FUENTE}">
    <div style="width:48px;height:48px;border-radius:50%;background:${color};border:4px solid ${C.tinta};display:flex;align-items:center;justify-content:center;flex-shrink:0">${SVG_CHECK(C.blanco, 28)}</div>
    <div style="font-weight:900;font-size:28px;color:${color};white-space:nowrap">${texto}</div>
  </div>`;
  return objeto(padre, html, 316, 86, { sombra: 7 });
}

function crearRutaPunteada(padre) {
  const html = `<svg width="360" height="140" viewBox="0 0 360 140" style="display:block;overflow:visible">
    <path class="camino" d="M20 112 C110 112 150 38 326 42"
      fill="none" stroke="${C.azul}" stroke-width="11" stroke-linecap="round"
      stroke-dasharray="16 14"/>
    <path class="tapa" d="M20 112 C110 112 150 38 326 42"
      fill="none" stroke="${C.azulClaro}" stroke-width="4" stroke-linecap="round"
      stroke-dasharray="360" stroke-dashoffset="360"/>
    <polygon class="flecha" points="316,22 350,42 316,62" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round" opacity="0"/>
  </svg>`;
  const obj = objeto(padre, html, 360, 140, { sombra: 0 });
  const elCam = obj.el.querySelector('.camino');
  const elTapa = obj.el.querySelector('.tapa');
  const elFle = obj.el.querySelector('.flecha');
  obj.trazar = (q, t) => {
    const p = lim(q);
    if (elCam) {
      elCam.style.opacity = p > 0.02 ? '1' : '0';
      elCam.setAttribute('stroke-dashoffset', String(-(t * 36) % 30));
    }
    if (elTapa) elTapa.setAttribute('stroke-dashoffset', String(360 * (1 - p)));
    if (elFle) elFle.style.opacity = p > 0.65 ? '1' : '0';
  };
  return obj;
}

function crearPlacaAgencia(padre) {
  const html = `<div style="width:280px;height:56px;box-sizing:border-box;border:5px solid ${C.tinta};border-radius:14px;background:${C.azul};display:flex;align-items:center;justify-content:center;font-family:${FUENTE}">
    <div style="font-weight:900;font-size:22px;color:${C.blanco};white-space:nowrap">AGENCIA PAGADORA</div>
  </div>`;
  return objeto(padre, html, 280, 56, { sombra: 6 });
}

export const beat21 = armarBeat(21, {
  camara: (_t, { palabra, duracion }) => ({
    closeup: {
      tIni: palabra('proceso', 0, 6.84) - 0.16,
      tFin: duracion - 0.38,
      orig: [410, 575],
      zoom: 1.15,
      vuelta: true,
    },
  }),
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 212, acento: C.azul });
    const banco = crearMiniBanco(capas.medio, { letrero: 'TU BANCO', colorTecho: C.azul });
    const hojaDocs = crearHojaDocumentos(capas.medio);
    const ruta = crearRutaPunteada(capas.medio);
    const cartelCierre = crearSelloRojo(capas.heroe, { texto: 'CIERRE', color: C.rojo });
    const carpeta = crearCarpetaComprobante(capas.heroe, { titulo: 'COMPROBANTES', sub: 'RECIBOS · SALDO', acento: C.azul });
    const agencia = crearEdificioArticulado(capas.heroe, { letrero: 'PAGADORA' });
    const placaAgencia = crearPlacaAgencia(capas.heroe);
    const carlos = montarDonCarlos(capas.heroe);
    const selloGuardalos = crearSelloConCheck(capas.frente, { texto: 'GUÁRDALOS', color: C.verde });
    const selloOficial = crearSelloConCheck(capas.frente, { texto: 'OFICIAL', color: C.azul });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 7 });
    const anilloOfi = crearAnillo(capas.frente, { color: C.azul, grosor: 7 });
    return {
      decor, banco, hojaDocs, ruta, cartelCierre, carpeta, agencia, placaAgencia,
      carlos, selloGuardalos, selloOficial, anillo, anilloOfi,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tCierre = palabra('cierre', 0, 1.04);
    const tConserva = palabra('conserva', 0, 2.12);
    const tDocs = palabra('documentos', 0, 3.72);
    const tAcercate = palabra('acercate', 0, 4.74);
    const tPagadora = palabra('pagadora', 0, 5.66);
    const tProceso = palabra('proceso', 0, 6.84);
    const tOficial = palabra('oficial', 0, 7.16);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.12, 0.65, ease.out);
    const qFaseB = tramo(t, tConserva - 0.14, tConserva + 0.36, ease.inOut);
    const qFaseC = tramo(t, tAcercate - 0.16, tAcercate + 0.38, ease.inOut);

    // Fase A: banco con cartel CIERRE; en Fase B se aparta a izq y en Fase C sale
    const opBanco = qEnt * (1 - qFaseC);
    const bX = mezcla(360, 134, qFaseB);
    const bY = mezcla(550, 456, qFaseB);
    const bS = mezcla(1.02, 0.50, qFaseB) * qEnt;
    o.banco.poner({ x: bX, y: bY, s: bS, op: opBanco });

    const qCierre = tramo(t, tCierre - 0.08, tCierre + 0.24, ease.back);
    o.cartelCierre.poner({
      x: bX,
      y: bY + 6,
      s: mezcla(1.0, 0.48, qFaseB) * qCierre,
      r: -7,
      op: qCierre * (1 - qFaseC),
    });

    // Fase B: carpeta COMPROBANTES + hoja DOCUMENTOS suben al centro con sello GUÁRDALOS
    const qCarp = tramo(t, tConserva - 0.06, tConserva + 0.36, ease.back);
    const cX = mezcla(390, 158, qFaseC);
    const cY = mezcla(542, 444, qFaseC) + Math.sin(t * 2.2) * 3;
    const cS = mezcla(0.90, 0.44, qFaseC) * qCarp;
    o.carpeta.poner({ x: cX, y: cY, s: cS, r: -2 + Math.sin(t * 2) * 1.5, op: qCarp });

    const qHoja = tramo(t, tDocs - 0.12, tDocs + 0.30, ease.back);
    o.hojaDocs.poner({
      x: mezcla(518, 224, qFaseC),
      y: mezcla(558, 456, qFaseC),
      s: mezcla(0.76, 0.36, qFaseC) * qHoja,
      r: 8,
      op: qHoja * (1 - qFaseC * 0.45),
    });

    const qGuarda = tramo(t, tBomba - 0.10, tBomba + 0.28, ease.back);
    o.selloGuardalos.poner({
      x: mezcla(396, 166, qFaseC),
      y: mezcla(682, 528, qFaseC),
      s: mezcla(0.94, 0.50, qFaseC) * qGuarda,
      r: -4,
      op: qGuarda,
    });

    // Fase C: ruta punteada animada conecta a Don Carlos con el edificio AGENCIA PAGADORA
    const qAg = tramo(t, tAcercate - 0.04, tPagadora + 0.12, ease.back);
    o.agencia.poner({ x: 526, y: 544 + Math.sin(t * 2.0) * 3, s: 0.78 * qAg, op: qAg });
    o.placaAgencia.poner({ x: 526, y: 716, s: 0.90 * qAg, op: qAg });

    const qRuta = tramo(t, tAcercate + 0.10, tPagadora + 0.25, ease.out);
    o.ruta.poner({ x: 318, y: 656, s: 0.96, op: qRuta });
    o.ruta.trazar(qRuta, t);

    const qPaso = tramo(t, tAcercate, tPagadora + 0.85, ease.out);
    const salto = qPaso > 0.04 && qPaso < 0.96 ? Math.abs(Math.sin(t * 10)) * 7 : 0;
    o.carlos.poner({
      x: mezcla(118, 266, qPaso),
      y: 696 - salto,
      s: 0.66 * qFaseC,
      op: qFaseC,
    });
    o.carlos.gesto({ giro: 8, senalar: qRuta * 0.85, modo: 'feliz' });

    // Sello azul OFICIAL con check cae en "proceso oficial"
    const qOfi = tramo(t, tProceso - 0.08, tOficial + 0.20, ease.back);
    o.selloOficial.poner({
      x: 374,
      y: 586 + Math.sin(t * 3) * 2.5,
      s: mezcla(1.3, 0.94, qOfi),
      r: -5,
      op: qOfi,
    });

    o.anillo.poner(t, tBomba, { x: 396, y: 640, r0: 55, r1: 230, dur: 0.36, col: C.verde });
    o.anilloOfi.poner(t, tOficial, { x: 374, y: 586, r0: 50, r1: 225, dur: 0.36, col: C.azul });
  },
});
