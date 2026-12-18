// Beat 10 — «CREDIT UNIONS: RESPALDO NCUA» · Acto 3 Menta (Tarjeta Credit Union sin logo FDIC → Escudo oficial NCUA $250K).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import {
  crearEscudoNCUA, crearTarjetaDato, crearParticulasEscudo,
} from '../utileria/componentesUsa.js';

/** Tarjeta Credit Union con insignia ¿Sin FDIC? (280×188). */
function crearTarjetaCU(padre) {
  const html = `<svg width="280" height="188" viewBox="0 0 280 188" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="264" height="172" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="24" y="28" width="54" height="36" rx="8" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="3.5"/>
    <text x="140" y="102" text-anchor="middle" font-weight="900" font-size="27" fill="${C.blanco}">CREDIT UNION</text>
    <rect x="44" y="122" width="192" height="38" rx="10" fill="${C.papel}" stroke="${C.tinta}" stroke-width="4"/>
    <text class="cu-sub" x="140" y="148" text-anchor="middle" font-weight="900" font-size="20" fill="${C.gris}">¿SIN LOGO FDIC?</text>
  </svg>`;
  const obj = objeto(padre, html, 280, 188, { sombra: 9 });
  const sub = obj.el.querySelector('.cu-sub');
  obj.ponerOk = (ok) => {
    if (sub) {
      sub.textContent = ok ? 'PROTEGIDA NCUA' : '¿SIN LOGO FDIC?';
      sub.setAttribute('fill', ok ? C.verde : C.gris);
    }
  };
  return obj;
}

export const beat10 = armarBeat(10, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tTranq = palabra('tranquilo', 0, 3.76);
    const closeup = t < tBomba - 0.16
      ? { tIni: tTranq, tFin: tBomba - 0.20, orig: [360, 560], zoom: 1.12, vuelta: true }
      : { tIni: tBomba, tFin: duracion - 0.28, orig: [455, 555], zoom: 1.16, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tTranq, amp: 0.05 },
        { t: tBomba, amp: 0.08 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 110, acento: C.verde });
    const lluvia = crearParticulasEscudo(capas.medio, { n: 6, semilla: 101 });
    const tarj = crearTarjetaCU(capas.heroe);
    const ncua = crearEscudoNCUA(capas.heroe);
    const dato = crearTarjetaDato(capas.frente, { titulo: 'RESPALDO FEDERAL', valor: '$250,000', sub: 'IGUAL QUE FDIC', color: C.verde, ancho: 274, alto: 144 });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    return { decor, lluvia, tarj, ncua, dato, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tCoop = palabra('cooperativas', 0, 4.56);
    const tDosc = palabra('doscientos', 0, 9.18);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 110, xMax: 610, yMin: 360, alto: 400, vel: 105, op: 0.65 });

    const qEnt = tramo(t, 0.0, 0.42, ease.out);
    const qFaseNcua = tramo(t, tCoop - 0.12, tCoop + 0.44, ease.inOut);
    const qNcua = tramo(t, tBomba - 0.28, tBomba + 0.30, ease.back);
    const qDato = tramo(t, tDosc - 0.20, tDosc + 0.30, ease.back);

    o.tarj.ponerOk(qNcua > 0.4);
    o.tarj.poner({
      x: mezcla(360, 198, qFaseNcua),
      y: mezcla(550, 520, qFaseNcua) + Math.sin(t * 2.1) * 4,
      s: mezcla(1.06, 0.78, qFaseNcua) * qEnt,
      r: mezcla(0, -5, qFaseNcua),
      op: 1,
    });

    o.ncua.poner({
      x: mezcla(620, 492, qFaseNcua),
      y: 544 + Math.cos(t * 2.3) * 5,
      s: 0.42 + 0.56 * lim(qNcua),
      r: 2 + Math.sin(t * 2.0) * 1.4,
      op: lim(qFaseNcua * 1.4),
    });

    o.dato.poner({
      x: 240,
      y: 706 + Math.sin(t * 2.8) * 3,
      s: 0.42 + 0.48 * lim(qDato),
      r: -2,
      op: lim(qDato * 1.5),
    });

    o.anillo.poner(t, tBomba, { x: 492, y: 544, r0: 36, r1: 220, dur: 0.45 });
  },
});
