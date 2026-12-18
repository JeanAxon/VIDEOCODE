// Beat 19 — «PROTECCIÓN 3: REVISA» · Acto 5 Monto bajo el límite y revisión anual (verde papel).
import { crearAnillo, ease, tramo, mezcla, lim } from '@libreria/papel2d/index.js';
import { armarBeat, C, objeto, poblarFondoPapel, FUENTE, FUENTE_MONO, SVG_CHECK } from '../utileria/quiebra.js';
import { crearListaProteccion, crearCintaLimite, crearPlacaCifra, crearTarjetaFria } from '../utileria/componentesBanco.js';

function crearBarraLimite(padre) {
  const html = `<div style="width:560px;height:184px;box-sizing:border-box;border:7px solid ${C.tinta};border-radius:24px;background:${C.papel};padding:14px 20px;font-family:${FUENTE};position:relative">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
      <div style="font-family:${FUENTE_MONO};font-weight:900;font-size:28px;color:${C.verde}">$12.000 &lt; $32.000</div>
      <div class="selloCub" style="display:flex;align-items:center;gap:14px;padding:4px 14px;border:4px solid ${C.tinta};border-radius:12px;background:${C.verde};color:${C.blanco};font-weight:900;font-size:22px;opacity:0">
        ${SVG_CHECK(C.blanco, 22)}<span>CUBIERTO</span>
      </div>
    </div>
    <svg width="506" height="90" viewBox="0 0 506 90" style="display:block;overflow:visible">
      <rect x="4" y="14" width="498" height="44" rx="14" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5"/>
      <rect class="relleno" x="8" y="18" width="12" height="36" rx="10" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
      <line x1="428" y1="2" x2="428" y2="78" stroke="${C.azul}" stroke-width="6" stroke-dasharray="10 6" stroke-linecap="round"/>
      <rect x="382" y="60" width="96" height="30" rx="8" fill="${C.azul}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="430" y="82" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="21" fill="${C.blanco}">$32K</text>
      <text class="etqMonto" x="98" y="44" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.blanco}">$12K</text>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 560, 184, { sombra: 8 });
  const elRel = obj.el.querySelector('.relleno');
  const elCub = obj.el.querySelector('.selloCub');
  const elEtq = obj.el.querySelector('.etqMonto');
  obj.progreso = (qBarra, qCub) => {
    const p = lim(qBarra);
    const w = Math.max(16, mezcla(16, 198, p));
    if (elRel) elRel.setAttribute('width', w.toFixed(1));
    if (elEtq) elEtq.style.opacity = p > 0.45 ? '1' : '0';
    if (elCub) {
      const c = lim(qCub);
      elCub.style.opacity = String(c);
      elCub.style.transform = `scale(${mezcla(0.7, 1, c).toFixed(3)})`;
    }
  };
  return obj;
}

function crearEngranajeActualiza(padre) {
  const dientes = Array.from({ length: 8 }, (_, i) =>
    `<rect x="-12" y="-66" width="24" height="22" rx="6" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5" transform="rotate(${i * 45})"/>`
  ).join('');
  const html = `<svg width="280" height="224" viewBox="0 0 280 224" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="rueda" transform="translate(140 82)">
      ${dientes}
      <circle cx="0" cy="0" r="48" fill="${C.verde}" stroke="${C.tinta}" stroke-width="6"/>
      <circle cx="0" cy="0" r="24" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="5"/>
      <path d="M-12 -4 A13 13 0 1 1 8 10" fill="none" stroke="${C.tinta}" stroke-width="4.5" stroke-linecap="round"/>
      <polygon points="10,2 18,12 4,14" fill="${C.tinta}"/>
    </g>
    <rect x="20" y="166" width="240" height="48" rx="14" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="140" y="199" text-anchor="middle" font-weight="900" font-size="24" fill="${C.verde}">ACTUALIZA DATOS</text>
  </svg>`;
  const obj = objeto(padre, html, 280, 224, { sombra: 7 });
  const elRueda = obj.el.querySelector('.rueda');
  obj.girar = (deg) => {
    if (elRueda) elRueda.setAttribute('transform', `translate(140 82) rotate(${deg.toFixed(1)})`);
  };
  return obj;
}

function crearBadgeAnual(padre) {
  const html = `<div style="width:276px;height:72px;box-sizing:border-box;border:6px solid ${C.tinta};border-radius:36px;background:${C.verde};display:flex;align-items:center;justify-content:center;gap:14px;padding:0 18px;font-family:${FUENTE}">
    <div style="width:44px;height:44px;border-radius:50%;background:${C.papel};border:4px solid ${C.tinta};display:flex;align-items:center;justify-content:center;flex-shrink:0">${SVG_CHECK(C.verde, 26)}</div>
    <div style="font-weight:900;font-size:26px;color:${C.blanco};white-space:nowrap">CADA AÑO</div>
  </div>`;
  return objeto(padre, html, 276, 72, { sombra: 7 });
}

export const beat19 = armarBeat(19, {
  camara: (_t, { palabra, duracion }) => ({
    closeup: {
      tIni: palabra('saldos', 0, 6.40) - 0.18,
      tFin: duracion - 0.42,
      orig: [360, 608],
      zoom: 1.15,
      vuelta: true,
    },
  }),
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 190, acento: C.verde });
    const placa = crearPlacaCifra(capas.medio, { etiqueta: 'LÍMITE', cifra: '$32.000', colorCifra: C.azul });
    const tarjeta = crearTarjetaFria(capas.medio, { banco: 'TU BANCO', saldo: '$12.000', etiqueta: 'SEGURO' });
    const barra = crearBarraLimite(capas.heroe);
    const engranaje = crearEngranajeActualiza(capas.heroe);
    const lista = crearListaProteccion(capas.heroe, { titulo: 'REVISA', filas: ['SALDOS', 'DOCUMENTOS', 'BENEFICIARIOS'] });
    const cinta = crearCintaLimite(capas.frente, { texto: 'LÍMITE' });
    const badgeAnual = crearBadgeAnual(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 7 });
    const anilloCheck = crearAnillo(capas.frente, { color: C.oro, grosor: 6 });
    return { decor, placa, tarjeta, barra, engranaje, lista, cinta, badgeAnual, anillo, anilloCheck };
  },
  render(o, t, { palabra, tBomba }) {
    const tMontos = palabra('montos', 0, 2.10);
    const tCub = palabra('cubierto', 0, 3.22);
    const tAct = palabra('actualiza', 0, 4.18);
    const tRevisa = palabra('revisa', 0, 5.98);
    const tSaldos = palabra('saldos', 0, 6.40);
    const tDocs = palabra('documentos', 0, 7.10);
    const tBenef = palabra('beneficiarios', 0, 7.90);
    const tCada = palabra('cada', 0, 9.28);
    const tAno = palabra('ano', 0, 9.56);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.12, 0.68, ease.out);
    const qFase2 = tramo(t, tAct - 0.16, tAct + 0.42, ease.inOut);
    const qFase3 = tramo(t, tRevisa - 0.16, tRevisa + 0.40, ease.inOut);

    // Fase 1: barra $12.000 < $32.000 al centro; en Fase 2 sube a plano secundario superior sin rozar la bomba
    const barraY = mezcla(550, 418, qFase2) + Math.sin(t * 2.1) * 3;
    const barraS = mezcla(0.92, 0.48, qFase2) * qEnt;
    o.barra.poner({ x: 360, y: barraY, s: barraS, op: qEnt * mezcla(1, 0.85, qFase2) });
    o.barra.progreso(
      tramo(t, tMontos - 0.15, tBomba + 0.15, ease.out),
      tramo(t, tCub - 0.1, tCub + 0.3, ease.back)
    );

    // Cinta LÍMITE visible debajo de la bomba durante Fase 1, sale suave al pasar a Fase 2
    const qCintaEnt = tramo(t, tBomba - 0.14, tBomba + 0.28, ease.back);
    const qCintaOp = qCintaEnt * (1 - qFase2);
    o.cinta.poner({
      x: 360,
      y: 404,
      s: 0.78 * qCintaEnt * (1 + 0.03 * Math.sin(t * 5)),
      op: qCintaOp,
    });

    // Tarjeta ($12.000) y placa ($32.000) refuerzan la Fase 1 y se retiran limpiamente en Fase 2
    const opApoyo1 = qEnt * (1 - qFase2);
    o.tarjeta.poner({ x: 218, y: 718 + qFase2 * 40, s: 0.46 * qEnt, r: -1.5, op: opApoyo1 });
    o.placa.poner({ x: 504, y: 718 + qFase2 * 40, s: 0.66 * qEnt, op: opApoyo1 });

    // Fase 2: engranaje verde gira en primer plano y luego se aloja al costado en Fase 3
    const qEngEnt = tramo(t, tAct - 0.10, tAct + 0.34, ease.back);
    const engX = mezcla(360, 606, qFase3);
    const engY = mezcla(610, 500, qFase3) + Math.sin(t * 2.6) * 4;
    const engS = mezcla(0.95, 0.42, qFase3) * qEngEnt;
    o.engranaje.poner({ x: engX, y: engY, s: engS, op: qEngEnt });
    o.engranaje.girar(Math.max(0, t - tAct) * (150 - 70 * qFase3));

    // Fase 3: lista REVISA entra grande al centro y marca 1 a 1 en saldos / documentos / beneficiarios
    const qLista = tramo(t, tRevisa - 0.14, tRevisa + 0.34, ease.back);
    const p1 = tramo(t, tSaldos - 0.06, tSaldos + 0.20, ease.out);
    const p2 = tramo(t, tDocs - 0.06, tDocs + 0.20, ease.out);
    const p3 = tramo(t, tBenef - 0.06, tBenef + 0.20, ease.out);
    const golpeCheck =
      0.035 * Math.sin(Math.max(0, t - tSaldos) * 14) * Math.exp(-Math.max(0, t - tSaldos) * 6) +
      0.035 * Math.sin(Math.max(0, t - tDocs) * 14) * Math.exp(-Math.max(0, t - tDocs) * 6) +
      0.045 * Math.sin(Math.max(0, t - tBenef) * 14) * Math.exp(-Math.max(0, t - tBenef) * 5);

    o.lista.poner({
      x: 332,
      y: 616 + Math.sin(t * 2.0) * 3,
      s: 0.74 * qLista * (1 + golpeCheck),
      r: -1 * qLista,
      op: qLista,
    });
    o.lista.marcar(0, p1);
    o.lista.marcar(1, p2);
    o.lista.marcar(2, p3);

    // Badge anual CADA AÑO entra en palabra('cada') / palabra('ano')
    const qAnual = tramo(t, tCada - 0.05, tAno + 0.22, ease.back);
    o.badgeAnual.poner({
      x: 458,
      y: 774 + Math.sin(t * 3.0) * 2.5,
      s: 0.94 * qAnual,
      r: -2,
      op: qAnual,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 404, r0: 55, r1: 230, dur: 0.36, col: C.verde });
    o.anilloCheck.poner(t, tBenef, { x: 332, y: 660, r0: 45, r1: 210, dur: 0.36, col: C.oro });
  },
});
