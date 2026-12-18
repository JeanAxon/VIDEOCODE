// beat_18 — «EL CANDADO 3» ★ ESTRELLA (Pago del bucle abierto: llave dorada abre Candado #3 + flash)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, svgEl, crearGrupoPapel, posicionarGrupo,
  poblarFondoAval, crearTresCandadosFisicos,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[18];

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[18],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(17, { semilla: 17 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoAval(capas, 'solucion', { semilla: 1818, particulaColor: C_AVAL.amarillo });
    const candados = crearTresCandadosFisicos(capas);
    candados.items[0].g.style.opacity = '0';
    candados.items[1].g.style.opacity = '0';

    // Llave dorada
    const gLlave = crearGrupoPapel(capas.frente, 160, 585);
    svgEl('circle', { cx: -35, cy: 0, r: 24, fill: C_AVAL.amarillo, stroke: C_AVAL.tinta, 'stroke-width': 4 }, gLlave);
    svgEl('rect', { x: -12, y: -8, width: 78, height: 16, rx: 6, fill: C_AVAL.amarillo, stroke: C_AVAL.tinta, 'stroke-width': 4 }, gLlave);
    svgEl('rect', { x: 42, y: 8, width: 12, height: 16, fill: C_AVAL.amarillo, stroke: C_AVAL.tinta, 'stroke-width': 3 }, gLlave);

    const gCartel = crearGrupoPapel(capas.frente, 360, 745);
    svgEl('rect', { x: -240, y: -32, width: 480, height: 64, rx: 14, fill: C_AVAL.verde, stroke: C_AVAL.tinta, 'stroke-width': 4 }, gCartel);
    const tc = svgEl('text', { x: 0, y: 9, 'text-anchor': 'middle', fill: C_AVAL.blanco, 'font-family': 'Montserrat, sans-serif', 'font-weight': '900', 'font-size': 21 }, gCartel);
    tc.textContent = 'LIBERACIÓN + GARANTÍA';

    const fx = crearFXPantalla(null, { ctx });
    return { amb, candados, gLlave, gCartel, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.48;
    o.amb.animar(t);
    const it3 = o.candados.items[2];
    const pLlave = tramo(t, 0.2, Math.max(1.2, tb - 0.15), ease.suave);
    const abierto = t >= tb - 0.1;
    const pAbrir = tramo(t, tb - 0.1, tb + 0.45, ease.rebote);
    if (abierto) {
      it3.cuerpo.setAttribute('fill', C_AVAL.amarillo);
      it3.txt.setAttribute('fill', C_AVAL.tinta);
      it3.txt.textContent = '3';
      it3.sub.textContent = 'LIBRE';
      o.candados.abrirCandado(2, pAbrir);
    }
    posicionarGrupo(it3.g, { x: 360, y: 550, s: 1.35 + (abierto ? 0.04 * Math.sin(t * 10) : 0), op: 1 });
    posicionarGrupo(o.gLlave, { x: 140 + 185 * pLlave, y: 575, s: 1, r: abierto ? 90 : 0, op: abierto ? Math.max(0, 1 - pAbrir) : 1 });
    posicionarGrupo(o.gCartel, { x: 360, y: 745, s: pAbrir, op: pAbrir });
    o.fx.flash(t / duracion, { inicio: tb / duracion, duracion: 0.06 });
    o.fx.lineasImpacto(t / duracion, { inicio: tb / duracion, duracion: 0.18 });
  },
});
