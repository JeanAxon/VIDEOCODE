// Beat 09: Llamada entrante de pánico con ondas de sirena y mano frenada antes de presionar ENVIAR.
import { tramo, ease, llegadaConPeso, respirarSutil } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_TRAMPA,
  montarBeatPlanoSecuencia,
  poblarFondoTrampa,
  grupoPapel,
  ponerGrupo,
  svgEl,
  textoSvg,
  dibujarSmartphone,
} from '../utileria/escenaTrampa.js';

export const beat09 = montarBeatPlanoSecuencia({
  numero: 9,
  anclas: ANCLAS,
  fondo: C_TRAMPA.borgonaFondo,
  titular: { texto: 'PRESIÓN PARA QUE NO PIENSES', palabraAcento: 'PRESIÓN', colorAcento: C_TRAMPA.carmesi },
  bomba: { texto: 'NO TRANSFIERAS', fondo: C_TRAMPA.rojo, color: C_TRAMPA.blanco },
  construir({ capas, ctx }) {
    const fondo = poblarFondoTrampa(capas, 9, { semilla: 909 });
    const fx = crearFXPantalla(null, { ctx });

    // Ondas de alarma en medio
    const gOndas = grupoPapel(capas.medio, 360, 595);
    const ondas = [150, 210, 270].map((r) =>
      svgEl('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: C_TRAMPA.carmesi, 'stroke-width': 5, opacity: '0.35' }, gOndas)
    );

    const gCel = grupoPapel(capas.heroe, 360, 595);
    const cel = dibujarSmartphone(gCel, { tituloApp: 'LLAMADA ENTRANTE', colorPantalla: '#1E0B14', ancho: 278, alto: 452 });

    // Icono de teléfono sonando
    const gIcono = svgEl('g', { transform: 'translate(0, -68)' }, cel.pantalla);
    svgEl('circle', { cx: 0, cy: 0, r: 54, fill: C_TRAMPA.carmesi }, gIcono);
    svgEl('path', {
      d: 'M -22 -18 C -24 6, -6 24, 18 22 L 24 10 L 8 2 L 2 8 C -4 4, -8 0, -12 -6 L -6 -12 L -14 -24 Z',
      fill: C_TRAMPA.blanco,
    }, gIcono);

    textoSvg(cel.pantalla, 'URGENCIA', { x: 0, y: 26, fs: 30, color: C_TRAMPA.ambarClaro, peso: 900 });
    textoSvg(cel.pantalla, 'O DEMANDA', { x: 0, y: 62, fs: 24, color: C_TRAMPA.rojoClaro, peso: 800 });

    // Botón rojo colgar brillante abajo
    const gColgar = svgEl('g', { transform: 'translate(0, 134)' }, cel.pantalla);
    svgEl('rect', { x: -96, y: -28, width: 192, height: 56, rx: 28, fill: C_TRAMPA.rojo, stroke: C_TRAMPA.blanco, 'stroke-width': 3 }, gColgar);
    textoSvg(gColgar, 'CORTAR', { x: 0, y: 10, fs: 26, color: C_TRAMPA.blanco, peso: 900 });

    return { fondo, fx, ondas, gCel, gIcono, gColgar };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.45, llegadaConPeso);
    const ring = Math.sin(t * 32) * 5.5;
    ponerGrupo(o.gCel, { x: 360 + ring * 0.6, y: 595 + respirarSutil(t, 2, 4), s: 0.92 + 0.08 * pIn, r: ring * 0.55, op: 1 });
    o.gIcono.setAttribute('transform', `translate(0, -68) rotate(${(Math.sin(t * 28) * 14).toFixed(1)})`);

    const pulsoBtn = 1 + Math.sin(t * 6) * 0.06;
    o.gColgar.setAttribute('transform', `translate(0, 134) scale(${pulsoBtn.toFixed(3)})`);

    o.ondas.forEach((aro, i) => {
      const c = (t * 0.95 + i * 0.33) % 1;
      aro.setAttribute('r', (145 + c * 180).toFixed(1));
      aro.setAttribute('opacity', ((1 - c) * 0.45).toFixed(3));
    });

    const pFx = tramo(t, tBomba - 0.05, tBomba + 0.28);
    if (pFx > 0 && pFx < 1 && tBomba < duracion * 0.85) {
      o.fx.vigneta(0.45 + pFx * 0.15);
    }
  },
});
