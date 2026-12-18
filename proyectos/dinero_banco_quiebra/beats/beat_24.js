// Beat 24 — «GUARDA ESTA LISTA» · Acto 6 Aviso informativo, lista, compartir colchón y cierre tranquilo.
import { crearAnillo, ease, tramo, mezcla, lim } from '@libreria/papel2d/index.js';
import { armarBeat, C, objeto, poblarFondoPapel, FUENTE, SVG_CHECK } from '../utileria/quiebra.js';
import { crearBoveda, crearListaProteccion, crearAvisoLineas, crearColchon } from '../utileria/componentesBanco.js';

function crearAvisoHero(padre) {
  const html = `<div style="width:524px;height:166px;box-sizing:border-box;border:7px solid ${C.tinta};border-radius:24px;background:${C.papel};padding:18px 24px;display:flex;align-items:center;gap:20px;font-family:${FUENTE}">
    <div style="width:74px;height:74px;border-radius:50%;background:${C.azul};border:5px solid ${C.tinta};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:44px;color:${C.blanco};flex-shrink:0">i</div>
    <div style="display:flex;flex-direction:column;gap:6px">
      <div style="font-weight:900;font-size:32px;color:${C.azul};line-height:1.05">INFORMATIVO</div>
      <div style="font-weight:900;font-size:23px;color:${C.tinta};line-height:1.1">NO ES ASESORÍA FINANCIERA</div>
    </div>
  </div>`;
  return objeto(padre, html, 524, 166, { sombra: 8 });
}

function crearMarcadorGuardar(padre) {
  const html = `<svg width="90" height="114" viewBox="0 0 90 114" style="display:block;overflow:visible">
    <path d="M14 10 H76 A10 10 0 0 1 86 20 V104 L45 78 L4 104 V20 A10 10 0 0 1 14 10 Z"
      fill="${C.oro}" stroke="${C.tinta}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="M27 44 L40 57 L64 31" fill="none" stroke="${C.tinta}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
  return objeto(padre, html, 90, 114, { sombra: 6 });
}

function crearFlechaCompartir(padre) {
  const html = `<svg width="160" height="96" viewBox="0 0 160 96" style="display:block;overflow:visible">
    <path class="trazo" d="M12 66 C48 16 100 16 132 48"
      fill="none" stroke="${C.verde}" stroke-width="11" stroke-linecap="round"
      stroke-dasharray="165" stroke-dashoffset="165"/>
    <polygon class="punta" points="126,28 152,54 116,58" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round" opacity="0"/>
  </svg>`;
  const obj = objeto(padre, html, 160, 96, { sombra: 0 });
  const elT = obj.el.querySelector('.trazo');
  const elP = obj.el.querySelector('.punta');
  obj.trazar = (q) => {
    const p = lim(q);
    if (elT) elT.setAttribute('stroke-dashoffset', String(165 * (1 - p)));
    if (elP) elP.style.opacity = p > 0.72 ? '1' : '0';
  };
  return obj;
}

function crearEtiquetaColchon(padre) {
  const html = `<div style="width:176px;height:46px;box-sizing:border-box;border:5px solid ${C.tinta};border-radius:12px;background:${C.papel};display:flex;align-items:center;justify-content:center;font-family:${FUENTE};font-weight:900;font-size:22px;color:${C.violeta}">COLCHÓN</div>`;
  return objeto(padre, html, 176, 46, { sombra: 5 });
}

function crearLunaCalida(padre) {
  const html = `<svg width="168" height="132" viewBox="0 0 168 132" style="display:block;overflow:visible">
    <path d="M84 16 A46 46 0 1 0 128 84 A35 35 0 1 1 84 16 Z"
      fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <polygon class="est1" points="132,20 137,32 150,33 140,42 143,54 132,47 121,54 124,42 114,33 127,32"
      fill="${C.oro}" stroke="${C.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle class="est2" cx="28" cy="36" r="7" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3"/>
    <circle class="est3" cx="144" cy="96" r="6" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3"/>
  </svg>`;
  const obj = objeto(padre, html, 168, 132, { sombra: 5 });
  const e1 = obj.el.querySelector('.est1');
  const e2 = obj.el.querySelector('.est2');
  const e3 = obj.el.querySelector('.est3');
  obj.brillar = (t) => {
    if (e1) e1.style.opacity = String((0.72 + 0.28 * Math.sin(t * 5)).toFixed(2));
    if (e2) e2.style.opacity = String((0.65 + 0.35 * Math.sin(t * 6 + 1.2)).toFixed(2));
    if (e3) e3.style.opacity = String((0.65 + 0.35 * Math.sin(t * 5.5 + 2.4)).toFixed(2));
  };
  return obj;
}

function crearBadgeTranquilo(padre) {
  const html = `<div style="width:316px;height:80px;box-sizing:border-box;border:6px solid ${C.tinta};border-radius:40px;background:${C.verde};display:flex;align-items:center;justify-content:center;gap:16px;padding:0 22px;font-family:${FUENTE}">
    <div style="width:48px;height:48px;border-radius:50%;background:${C.papel};border:4px solid ${C.tinta};display:flex;align-items:center;justify-content:center;flex-shrink:0">${SVG_CHECK(C.verde, 28)}</div>
    <div style="font-weight:900;font-size:30px;color:${C.blanco};white-space:nowrap">TRANQUILO</div>
  </div>`;
  return objeto(padre, html, 316, 80, { sombra: 8 });
}

export const beat24 = armarBeat(24, {
  fxImpacto: true,
  camara: (_t, { palabra, duracion }) => ({
    closeup: {
      tIni: palabra('dormir', 0, 7.48) - 0.26,
      tFin: duracion,
      orig: [368, 560],
      zoom: 1.12,
      vuelta: false,
    },
  }),
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 245, acento: C.verde });
    const boveda = crearBoveda(capas.medio, { letrero: 'BANCO' });
    const avisoHero = crearAvisoHero(capas.heroe);
    const lista = crearListaProteccion(capas.heroe, { titulo: 'LISTA', filas: ['VERIFICA', 'REPARTE', 'REVISA'] });
    const colchon = crearColchon(capas.heroe);
    const etqColchon = crearEtiquetaColchon(capas.heroe);
    const marcador = crearMarcadorGuardar(capas.frente);
    const flecha = crearFlechaCompartir(capas.frente);
    const luna = crearLunaCalida(capas.frente);
    const badgeTranquilo = crearBadgeTranquilo(capas.frente);
    const avisoPie = crearAvisoLineas(capas.frente, { l1: 'INFORMATIVO', l2: 'NO ES ASESORÍA FINANCIERA' });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    return {
      decor, boveda, avisoHero, lista, colchon, etqColchon,
      marcador, flecha, luna, badgeTranquilo, avisoPie, anillo,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tComp = palabra('compartela', 0, 4.52);
    const tColchon = palabra('colchon', 0, 6.14);
    const tDormir = palabra('dormir', 0, 7.48);
    const tTranquilo = palabra('tranquilo', 0, 7.74);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.12, 0.65, ease.out);
    const qLista = tramo(t, tBomba - 0.14, tBomba + 0.34, ease.back);
    const qComp = tramo(t, tComp - 0.14, tComp + 0.38, ease.inOut);
    const qPaz = tramo(t, tDormir - 0.32, tTranquilo + 0.16, ease.out);

    // Bóveda testigo suave en plano medio
    o.boveda.poner({
      x: 562,
      y: 528 + Math.sin(t * 1.6) * 4,
      s: 0.44 * qEnt,
      op: 0.24 * qEnt * (1 - 0.6 * qComp),
    });
    o.boveda.girar(t * 18);

    // Fase A: aviso grande INFORMATIVO · NO ASESORÍA; en "guarda esta lista" se compacta al pie
    const qAvSale = tramo(t, tBomba - 0.18, tBomba + 0.22, ease.inOut);
    o.avisoHero.poner({
      x: 360,
      y: mezcla(542, 680, qAvSale) + Math.sin(t * 2) * 3,
      s: mezcla(0.98, 0.70, qAvSale) * qEnt,
      op: qEnt * (1 - qAvSale),
    });
    o.avisoPie.poner({
      x: 386,
      y: 778,
      s: 0.74 * qAvSale,
      op: qAvSale * 0.92,
    });

    // Fase B: lista VERIFICA / REPARTE / REVISA + marcador dorado al centro; en "compártela" se corre a izq
    const lX = mezcla(346, 218, qComp);
    const lY = mezcla(546, 530, qComp) + Math.sin(t * 2.0) * 3;
    const lS = mezcla(0.80, 0.62, qComp) * qLista;
    o.lista.poner({ x: lX, y: lY, s: lS, r: -1.5 * qLista, op: qLista });
    o.lista.marcar(0, tramo(t, tBomba - 0.04, tBomba + 0.22, ease.out));
    o.lista.marcar(1, tramo(t, tBomba + 0.26, tBomba + 0.52, ease.out));
    o.lista.marcar(2, tramo(t, tBomba + 0.56, tBomba + 0.84, ease.out));

    const qMark = tramo(t, tBomba + 0.04, tBomba + 0.38, ease.back);
    o.marcador.poner({
      x: mezcla(544, 366, qComp),
      y: mezcla(424, 430, qComp) + Math.sin(t * 3.0) * 3,
      s: mezcla(0.96, 0.72, qComp) * qMark,
      r: 8,
      op: qMark,
    });

    // Fase C1: flecha de compartir hacia el mini-colchón
    const qFle = tramo(t, tComp - 0.04, tComp + 0.44, ease.out);
    o.flecha.poner({ x: 416, y: 526, s: 0.92, op: qFle * (1 - 0.35 * qPaz) });
    o.flecha.trazar(qFle);

    const qCol = tramo(t, tComp + 0.14, tComp + 0.58, ease.back);
    o.colchon.poner({
      x: 548,
      y: 552 + Math.sin(t * 2.4) * 3,
      s: 0.64 * qCol,
      op: qCol * (1 - 0.38 * qPaz),
    });
    o.colchon.levantar(tramo(t, tColchon - 0.12, tColchon + 0.35, ease.out));
    o.etqColchon.poner({
      x: 548,
      y: 634,
      s: 0.88 * qCol,
      op: qCol * (1 - 0.45 * qPaz),
    });

    // Fase C2: luna cálida + estrellas y badge verde TRANQUILO cerrando con paz
    const qLuna = tramo(t, tDormir - 0.34, tDormir + 0.18, ease.back);
    o.luna.poner({
      x: 534,
      y: 412 + Math.sin(t * 2.2) * 3,
      s: 0.96 * qLuna,
      r: -4 + Math.sin(t * 1.8) * 3,
      op: qLuna,
    });
    o.luna.brillar(t);

    const qTranq = tramo(t, tTranquilo - 0.14, tTranquilo + 0.24, ease.back);
    o.badgeTranquilo.poner({
      x: 386,
      y: 682 + Math.sin(t * 2.4) * 2.5,
      s: 0.96 * qTranq,
      op: qTranq,
    });

    o.anillo.poner(t, tBomba, { x: 346, y: 546, r0: 60, r1: 235, dur: 0.36, col: C.verde });
  },
});
