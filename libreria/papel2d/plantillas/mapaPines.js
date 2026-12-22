// Plantilla 8: `mapa_pines` (@libreria/papel2d/plantillas/mapaPines.js).
// Mapa de América centrado en ZONA_SEGURA con 2–4 pines cayendo con peso y foco secuencial.
import { ease, tramo, llegadaConPeso, respirarSutil, crearAnillo } from '../fx2d.js';
import { COORDS_REGIONES_MAPA } from '../propsFabrica.js';
import {
  crearPropFabrica,
  crearEtiquetaCapsula,
  aplicarEntradaDeclarativa,
  resolverTiempoEvento,
} from './utilesPlantilla.js';

export function plantillaMapaPines({ capas, beat, paleta, sincro }) {
  const cfg = beat.datos || {};
  const pinesCrudos = Array.isArray(cfg.pines) && cfg.pines.length > 0
    ? cfg.pines.slice(0, 4)
    : [
        { region: 'mexico', etiqueta: 'MÉXICO' },
        { region: 'eeuu', etiqueta: 'EE. UU.' },
        { region: 'latam', etiqueta: 'LATAM' },
      ];

  const cxMapa = 360;
  const cyMapa = 545;
  const escalaMapa = 1.02;
  const mapa = crearPropFabrica(capas.heroe, 'mapa_america', { color: paleta.papel }, paleta);

  const items = pinesCrudos.map((p, idx) => {
    const coordLocal = COORDS_REGIONES_MAPA[p.region] || COORDS_REGIONES_MAPA.latam;
    const px = cxMapa + (coordLocal.x - 210) * escalaMapa;
    const py = cyMapa + (coordLocal.y - 240) * escalaMapa;
    const colorPin = p.color || (idx % 2 === 0 ? paleta.alerta : paleta.acento);
    const pin = crearPropFabrica(capas.frente, 'pin', { color: colorPin }, paleta);
    const texto = p.subtexto ? `${p.etiqueta}: ${p.subtexto}` : p.etiqueta || p.region.toUpperCase();
    const tarjeta = crearEtiquetaCapsula(capas.frente, texto, {
      fondo: colorPin,
      color: '#FFFFFF',
      borde: paleta.borde,
      fs: 22,
      anchoMax: 520,
    });
    const fraccionAuto = 0.14 + idx * (0.58 / Math.max(1, pinesCrudos.length));
    const tCaida = resolverTiempoEvento(p.dispararEn || { fraccion: fraccionAuto }, {
      sincro,
      duracion: sincro.duracion,
      tBomba: sincro.tBomba,
      respaldoFraccion: fraccionAuto,
    });
    const anillo = crearAnillo(capas.medio, { color: colorPin, grosor: 6 });
    return { pin, tarjeta, px, py, tCaida, anillo, colorPin };
  });

  return {
    actualizar(t) {
      aplicarEntradaDeclarativa(mapa, t, 0.05, {
        animacion: 'peso',
        x: cxMapa,
        y: cyMapa,
        escala: escalaMapa,
        ampRespirar: 3.5,
      });

      // Determinar qué pin está en foco (el último que ya cayó)
      let idxFoco = -1;
      for (let i = 0; i < items.length; i += 1) {
        if (t >= items[i].tCaida) idxFoco = i;
      }

      for (let i = 0; i < items.length; i += 1) {
        const it = items[i];
        const qIn = llegadaConPeso(tramo(t, it.tCaida, it.tCaida + 0.34, ease.lineal), 0.18);
        const opPin = tramo(t, it.tCaida, it.tCaida + 0.1, ease.out);
        const esFoco = i === idxFoco;

        if (opPin > 0.002) {
          const escalaPin = (esFoco ? 1.1 : 0.85) * (0.4 + 0.6 * qIn);
          it.pin.poner({
            x: it.px,
            y: it.py - 32 - (1 - qIn) * 90 + (esFoco ? respirarSutil(t, 2.2, 4) : 0),
            s: escalaPin,
            op: opPin,
          });
        } else {
          it.pin.poner({ op: 0 });
        }

        // Tarjeta activa en la banda inferior segura (y = 812) para evitar solapes
        if (esFoco) {
          const qT = llegadaConPeso(tramo(t, it.tCaida + 0.05, it.tCaida + 0.32, ease.lineal), 0.12);
          it.tarjeta.poner({
            x: 360,
            y: 812 + respirarSutil(t, 2.6, 2.5),
            s: 0.82 + 0.18 * qT,
            op: tramo(t, it.tCaida + 0.05, it.tCaida + 0.16, ease.out),
          });
        } else {
          it.tarjeta.poner({ op: 0 });
        }

        it.anillo.poner(t, it.tCaida, {
          x: it.px,
          y: it.py,
          r0: 18,
          r1: 115,
          dur: 0.45,
          col: it.colorPin,
        });
      }
    },
  };
}
