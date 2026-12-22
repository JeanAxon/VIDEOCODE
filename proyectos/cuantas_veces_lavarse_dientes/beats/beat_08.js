// beat_08 — Lente microscópico de laboratorio: maduración de la placa bacteriana entre 12 y 24 horas
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, titularEditorial, SUBTITULO_S2, montarEscenarioDental, conCamara,
  dibujarEtiqueta, dibujarOndaChoque, ease, tramo, lim, mezcla, hash01,
} from '../utileria/escenaDental.js';

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: PALETA.fondoOscuro,
  titular: titularEditorial('La placa tarda 12 a 24 horas', '12 a 24 horas'),
  bomba: false,
  velos: false,
  subtitulos: SUBTITULO_S2,
  transicion: { entra: 'X2', sale: 'X3' },
  construir({ capas, ctx }) {
    const esc = montarEscenarioDental(capas, { semilla: 808, acentoFondo: PALETA.dorado });
    const fx = crearFXPantalla(null, { ctx });
    const microbios = Array.from({ length: 26 }, (_, i) => ({
      ang: hash01(81 + i * 13) * Math.PI * 2,
      dist: 30 + hash01(97 + i * 19) * 145,
      r: 8 + hash01(113 + i * 23) * 14,
      vel: 0.8 + hash01(131 + i * 29) * 1.6,
    }));
    return { esc, fx, microbios };
  },
  render({ esc, fx, microbios }, t, { tBomba, duracion }) {
    const { ch, cam } = esc.actualizarBase(t, {
      tImpacto: tBomba,
      colorHalo: t >= tBomba ? PALETA.naranja : PALETA.turquesa,
      zoomExtra: tramo(t, 0, duracion, ease.out) * 0.045,
    });

    const pCiclo = tramo(t, 0.25, duracion - 0.55, ease.inOut);
    const horas = Math.round(mezcla(0, 24, pCiclo));
    const pMadura = tramo(pCiclo, 0.45, 1.0, ease.out);

    conCamara(ch, cam, (c) => {
      // Lente circular de microscopio (estética clínica totalmente distinta a diente centrado)
      c.save();
      c.translate(360, 540);
      c.shadowColor = 'rgba(3,8,28,0.65)';
      c.shadowBlur = 32;
      const gLen = c.createRadialGradient(0, 0, 20, 0, 0, 205);
      gLen.addColorStop(0, horas < 12 ? '#0D3B5E' : '#3B1828');
      gLen.addColorStop(1, '#061126');
      c.fillStyle = gLen;
      c.beginPath(); c.arc(0, 0, 202, 0, Math.PI * 2); c.fill();
      c.shadowColor = 'transparent';

      // Clip interior del microscopio
      c.save();
      c.beginPath(); c.arc(0, 0, 196, 0, Math.PI * 2); c.clip();

      // Retícula microscópica
      c.strokeStyle = 'rgba(114,239,221,0.16)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-200, 0); c.lineTo(200, 0);
      c.moveTo(0, -200); c.lineTo(0, 200);
      c.arc(0, 0, 110, 0, Math.PI * 2);
      c.stroke();

      // Microbios que al inicio flotan sueltos (turquesa) y después de 12h se agrupan en colonia densa (ámbar/coral)
      const pts = microbios.map((m, i) => {
        const dAct = mezcla(m.dist, m.dist * 0.48, pMadura);
        const aAct = m.ang + t * 0.35 * m.vel;
        return {
          x: Math.cos(aAct) * dAct,
          y: Math.sin(aAct) * dAct,
          r: m.r * (1 + pMadura * 0.45),
          i,
        };
      });

      // Red de biofilm conectando colonias cuando madura
      if (pMadura > 0.15) {
        c.strokeStyle = `rgba(255, 159, 28, ${(pMadura * 0.55).toFixed(2)})`;
        c.lineWidth = 4;
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          if (Math.hypot(a.x - b.x, a.y - b.y) < 110) {
            c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
          }
        }
      }

      for (const p of pts) {
        c.fillStyle = pMadura > 0.4 ? (p.i % 2 === 0 ? PALETA.naranja : PALETA.coral) : PALETA.turquesa;
        c.strokeStyle = '#FFFFFF';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
      c.restore();

      // Aro exterior graduado del microscopio
      c.strokeStyle = horas < 12 ? PALETA.turquesa : PALETA.naranja;
      c.lineWidth = 9;
      c.beginPath(); c.arc(0, 0, 204, 0, Math.PI * 2); c.stroke();
      c.restore();

      // Línea de tiempo horizontal 0h — 12h — 24h abajo
      c.save();
      c.fillStyle = 'rgba(7,18,46,0.9)';
      c.strokeStyle = 'rgba(255,255,255,0.22)';
      c.lineWidth = 2.5;
      c.beginPath(); c.roundRect(86, 772, 548, 54, 16); c.fill(); c.stroke();
      c.fillStyle = horas < 12 ? PALETA.turquesa : PALETA.coral;
      c.beginPath(); c.roundRect(98, 784, Math.max(20, 524 * pCiclo), 30, 10); c.fill();
      c.fillStyle = '#FFFFFF';
      c.font = '800 22px "Plus Jakarta Sans", sans-serif';
      c.textAlign = 'center';
      c.fillText(`${horas} HORAS · ${horas < 12 ? 'REMOVIBLE' : 'PLACA MADURA'}`, 360, 800);
      c.restore();

      dibujarOndaChoque(c, { x: 360, y: 540, t, tImpacto: tBomba, color: PALETA.naranja, radioMax: 245 });
      dibujarEtiqueta(c, {
        x: 360, y: 310, texto: 'MICROSCOPIO · BIOFILM', ancho: 310,
        borde: horas < 12 ? PALETA.turquesa : PALETA.dorado,
        op: tramo(t, 0.12, 0.45, ease.out),
      });
    });

    const pFl = tramo(t, tBomba, tBomba + 0.24, ease.out);
    if (pFl > 0 && pFl < 1) fx.flash(pFl, { inicio: 0, duracion: 1, intensidad: 0.16 });
  },
});
