// Beat 20 — «EL PÁNICO SÍ RETIRA» · Acto 6 Quiebras raras vs pánico, retiro en horas y filas.
import { crearAnillo, ease, tramo, mezcla, lim } from '@libreria/papel2d/index.js';
import { armarBeat, C, objeto, poblarFondoPapel, FUENTE, FUENTE_MONO, hash01 } from '../utileria/quiebra.js';
import { crearMegafono, crearFilaMarcas, crearMiniBanco, montarDonCarlos, montarPersonaFam } from '../utileria/componentesBanco.js';

function crearGraficaRaras(padre) {
  const html = `<div style="width:470px;height:244px;box-sizing:border-box;border:7px solid ${C.tinta};border-radius:24px;background:${C.papel};padding:14px 20px;font-family:${FUENTE}">
    <div style="display:flex;align-items:center;justify-content:space-between">
      <div style="font-weight:900;font-size:26px;color:${C.azul}">QUIEBRAS</div>
      <div style="padding:4px 14px;border:4px solid ${C.tinta};border-radius:12px;background:${C.verde};color:${C.blanco};font-weight:900;font-size:22px">RARAS</div>
    </div>
    <svg width="416" height="148" viewBox="0 0 416 148" style="display:block;margin-top:10px;overflow:visible">
      <line x1="16" y1="130" x2="404" y2="130" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
      <line x1="16" y1="130" x2="16" y2="14" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
      <line x1="20" y1="54" x2="400" y2="54" stroke="${C.azulClaro}" stroke-width="3" stroke-dasharray="10 8"/>
      <line x1="20" y1="92" x2="400" y2="92" stroke="${C.azulClaro}" stroke-width="3" stroke-dasharray="10 8"/>
      <path class="curva" d="M22 114 C96 112 162 118 228 110 C292 104 344 114 396 108"
        fill="none" stroke="${C.verde}" stroke-width="10" stroke-linecap="round"
        stroke-dasharray="400" stroke-dashoffset="400"/>
      <circle class="pto" cx="396" cy="108" r="11" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4" opacity="0"/>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 470, 244, { sombra: 8 });
  const elCurva = obj.el.querySelector('.curva');
  const elPto = obj.el.querySelector('.pto');
  obj.dibujar = (q) => {
    const p = lim(q);
    if (elCurva) elCurva.setAttribute('stroke-dashoffset', String(400 * (1 - p)));
    if (elPto) elPto.style.opacity = p > 0.78 ? '1' : '0';
  };
  return obj;
}

function crearRelojHoras(padre) {
  const html = `<svg width="204" height="214" viewBox="0 0 204 214" style="display:block;overflow:visible;font-family:${FUENTE}">
    <circle cx="102" cy="82" r="72" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
    <circle cx="102" cy="82" r="58" fill="${C.blanco}" stroke="${C.rojo}" stroke-width="5" stroke-dasharray="14 8"/>
    <g class="agujaH" transform="translate(102 82)">
      <line x1="0" y1="0" x2="0" y2="-32" stroke="${C.tinta}" stroke-width="7" stroke-linecap="round"/>
    </g>
    <g class="agujaM" transform="translate(102 82)">
      <line x1="0" y1="0" x2="0" y2="-48" stroke="${C.rojo}" stroke-width="6" stroke-linecap="round"/>
    </g>
    <circle cx="102" cy="82" r="8" fill="${C.tinta}"/>
    <rect x="20" y="160" width="164" height="44" rx="12" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="102" y="191" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">EN HORAS</text>
  </svg>`;
  const obj = objeto(padre, html, 204, 214, { sombra: 7 });
  const elH = obj.el.querySelector('.agujaH');
  const elM = obj.el.querySelector('.agujaM');
  obj.girar = (angM) => {
    if (elM) elM.setAttribute('transform', `translate(102 82) rotate(${angM.toFixed(1)})`);
    if (elH) elH.setAttribute('transform', `translate(102 82) rotate(${(angM / 5).toFixed(1)})`);
  };
  return obj;
}

function crearBilleteVolador(padre, col = C.verde) {
  const html = `<svg width="96" height="52" viewBox="0 0 96 52" style="display:block;overflow:visible">
    <rect x="4" y="4" width="88" height="44" rx="10" fill="${col}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="12" y="11" width="72" height="30" rx="6" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3"/>
    <text x="48" y="34" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.tinta}">$</text>
  </svg>`;
  return objeto(padre, html, 96, 52, { sombra: 4 });
}

function crearSignoAlerta(padre) {
  const html = `<svg width="50" height="50" viewBox="0 0 50 50" style="display:block;overflow:visible">
    <circle cx="25" cy="25" r="21" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="25" y="35" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${C.blanco}">!</text>
  </svg>`;
  return objeto(padre, html, 50, 50, { sombra: 4 });
}

export const beat20 = armarBeat(20, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara: (_t, { palabra, duracion }) => ({
    closeup: {
      tIni: palabra('horas', 0, 6.12) - 0.12,
      tFin: duracion - 0.38,
      orig: [330, 635],
      zoom: 1.15,
      vuelta: true,
    },
  }),
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 201, acento: C.rojo });
    const marcas = crearFilaMarcas(capas.medio);
    const banco = crearMiniBanco(capas.medio, { letrero: 'BANCO', colorTecho: C.azul });
    const grafica = crearGraficaRaras(capas.heroe);
    const megafono = crearMegafono(capas.heroe);
    const reloj = crearRelojHoras(capas.heroe);
    const carlos = montarDonCarlos(capas.heroe);
    const pers2 = montarPersonaFam(capas.heroe, { color: C.azul, bufanda: false });
    const pers3 = montarPersonaFam(capas.heroe, { color: C.violeta, bufanda: false });
    const pers4 = montarPersonaFam(capas.heroe, { color: C.verde, bufanda: false });
    const billetes = Array.from({ length: 6 }, (_, i) =>
      crearBilleteVolador(capas.frente, i % 2 === 0 ? C.verde : C.oro)
    );
    const alertas = Array.from({ length: 4 }, () => crearSignoAlerta(capas.frente));
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    const anilloOnda2 = crearAnillo(capas.frente, { color: C.ambar, grosor: 6 });
    return {
      decor, marcas, banco, grafica, megafono, reloj,
      carlos, pers2, pers3, pers4, billetes, alertas, anillo, anilloOnda2,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tQuiebras = palabra('quiebras', 0, 1.86);
    const tRaras = palabra('raras', 0, 2.54);
    const tRumor = palabra('rumor', 0, 5.18);
    const tRetira = palabra('retira', 0, 5.38);
    const tPrecio = palabra('precio', 0, 6.98);
    const tFilas = palabra('filas', 0, 7.31);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.12, 0.65, ease.out);
    const qPanico = tramo(t, tBomba - 0.14, tBomba + 0.30, ease.back);
    const qRumor = tramo(t, tRumor - 0.14, tRumor + 0.34, ease.inOut);
    const qFila = tramo(t, tPrecio - 0.55, tFilas + 0.10, ease.out);

    // Fase A: gráfica tranquila "QUIEBRAS: RARAS"; en pánico se aparta y al rumor desaparece
    const qGrafSal = tramo(t, tRumor - 0.15, tRumor + 0.25, ease.out);
    o.grafica.poner({
      x: mezcla(324, 186, qPanico),
      y: mezcla(526, 408, qPanico) + Math.sin(t * 1.8) * 3,
      s: mezcla(0.92, 0.44, qPanico) * qEnt,
      r: -2 * qPanico,
      op: qEnt * (1 - qGrafSal),
    });
    o.grafica.dibujar(tramo(t, tQuiebras - 0.1, tRaras + 0.45, ease.out));

    // Banco pasa de fondo derecho a plano izquierdo expulsando dinero en "rumor retira dinero"
    const bx = mezcla(mezcla(540, 526, qPanico), 160, qRumor);
    const by = mezcla(mezcla(702, 622, qPanico), 500, qRumor);
    const bs = mezcla(0.56, 0.64, qRumor) * qEnt;
    o.banco.poner({ x: bx, y: by + Math.sin(t * 2.2) * 3, s: bs, op: qEnt });

    // Fase B: explosión del megáfono rojo en "pánico"; luego se compacta arriba en "rumor"
    const dtB = Math.max(0, t - tBomba);
    const pulsoMeg = 1 + 0.08 * Math.sin(dtB * 14) * Math.exp(-dtB * 2.6);
    o.megafono.poner({
      x: mezcla(256, 360, qRumor),
      y: mezcla(572, 418, qRumor) + Math.sin(t * 5) * 4,
      s: mezcla(0.94, 0.50, qRumor) * qPanico * pulsoMeg,
      r: -6 + Math.sin(t * 9) * 3,
      op: qPanico,
    });
    o.megafono.sonar(t, qPanico);

    // Fase C1: reloj rápido EN HORAS + billetes saliendo disparados del banco hacia afuera
    const qReloj = tramo(t, tRumor - 0.08, tRetira + 0.30, ease.back);
    o.reloj.poner({
      x: 554,
      y: 472 + Math.sin(t * 4) * 3,
      s: 0.82 * qReloj,
      r: 3 * Math.sin(t * 7) * qReloj,
      op: qReloj,
    });
    o.reloj.girar(Math.max(0, t - tRumor) * 520);

    const qBill = tramo(t, tRetira - 0.08, tRetira + 0.25, ease.out);
    o.billetes.forEach((b, i) => {
      const ciclo = ((Math.max(0, t - tRetira + 0.1) * 1.35 + i / 6) % 1);
      const sx = 225 + ciclo * (340 + hash01(200 + i) * 90);
      const sy = 500 + (hash01(220 + i) - 0.5) * 120 * ciclo - Math.sin(ciclo * Math.PI) * 36;
      const opB = qBill * Math.sin(ciclo * Math.PI);
      b.poner({
        x: sx,
        y: sy,
        s: 0.82,
        r: -18 + ciclo * 42 + (i % 2 ? 12 : -12),
        op: opB,
      });
    });

    // Fase C2: marcas de fila + Don Carlos y 3 personas más en fila larga con signos ! rojos
    o.marcas.poner({ x: 344, y: 774, s: 0.94 * qFila, op: qFila });
    o.marcas.pulsar(t);

    const personas = [o.carlos, o.pers2, o.pers3, o.pers4];
    const xs = [132, 248, 364, 480];
    personas.forEach((p, idx) => {
      const qP = tramo(t, tPrecio - 0.50 + idx * 0.14, tPrecio - 0.12 + idx * 0.14, ease.back);
      const salto = qP > 0.2 ? Math.abs(Math.sin(t * 11 + idx * 1.2)) * 7 : 0;
      p.poner({
        x: xs[idx],
        y: 702 - salto,
        s: 0.58 * qP,
        op: qP,
      });
      p.gesto({ giro: 8 - idx * 2, senalar: qP * 0.85, modo: 'alerta' });

      const qAl = tramo(t, tFilas - 0.35 + idx * 0.08, tFilas + 0.02 + idx * 0.08, ease.back);
      o.alertas[idx].poner({
        x: xs[idx] + 4,
        y: 592 + Math.sin(t * 14 + idx) * 4,
        s: 0.86 * qAl,
        r: Math.sin(t * 12 + idx) * 8,
        op: qAl,
      });
    });

    o.anillo.poner(t, tBomba, { x: 280, y: 560, r0: 55, r1: 250, dur: 0.38, col: C.rojo });
    o.anilloOnda2.poner(t, tBomba + 0.12, { x: 280, y: 560, r0: 45, r1: 270, dur: 0.42, col: C.ambar });
  },
});
