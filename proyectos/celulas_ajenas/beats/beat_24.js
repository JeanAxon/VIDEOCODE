// beat_24 — «¿EMOCIÓN O ESCALOFRÍO?» · Cierre ritual triunfal -> pantalla dividida interactiva ME EMOCIONA vs ESCALOFRÍOS
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import { dibujarCorazonAnatomicoK } from '../utileria/anatomiaKurzgesagt.js';
import {
  dibujarChispasImpacto,
  dibujarRayosLuz,
  squashStretch,
} from '../utileria/cineKurzgesagt.js';
import {
  PALETA_K,
  dibujarCelulaKurzgesagt,
  dibujarPersonajeKurzgesagt,
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_24;

/** Icono vectorial de rayo eléctrico (escalofrío) sin emojis Unicode. */
function dibujarRayoEscalofrio(g, cx, cy, escala, color = PALETA_K.cian) {
  g.save();
  g.translate(cx, cy);
  g.scale(escala, escala);
  g.fillStyle = color;
  g.strokeStyle = '#E0F2FE';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(8, -48);
  g.lineTo(-26, 6);
  g.lineTo(-2, 6);
  g.lineTo(-14, 48);
  g.lineTo(28, -8);
  g.lineTo(2, -8);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}

export const beat24 = {
  id: 'beat_24',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tDebate = 3.1; // "Dime en comentarios: saber esto, ¿te emociona o te da escalofríos?"
    const tEmociona = 5.25; // "¿te emociona"
    const tEscalo = 6.15; // "o te da escalofríos?"

    const pDeb = entradaSalidaCubica(lim((tLocal - tDebate) / 0.45));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('macro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, 0);

    // === PLANO 1 (0.00 -> 3.30 s): CIERRE RITUAL TRIUNFAL ("Felicidades, ya puedes decir que tu familia vive en ti") ===
    const alphaP1 = 1 - suave(lim((tLocal - tDebate) / 0.34));
    if (alphaP1 > 0.01) {
      g.save();
      g.globalAlpha = alphaP1;
      dibujarRayosLuz(g, 360, 590, 540, tLocal, 'rgba(255, 209, 102, 0.16)', 10);

      // Familia luminosa unida (Mamá, Tú, Hijos) alrededor del corazón dorado
      dibujarPersonajeKurzgesagt(g, {
        x: 185,
        y: 660,
        escala: 0.72 * rebotePop(lim(tLocal / 0.45)),
        t: tLocal,
        tipo: 'adulta',
        colorRopa: '#F59E0B',
        colorRopaSombra: '#B45309',
        expresion: 'calida',
      });
      dibujarPersonajeKurzgesagt(g, {
        x: 535,
        y: 660,
        escala: 0.72 * rebotePop(lim((tLocal - 0.12) / 0.45)),
        t: tLocal + 0.5,
        tipo: 'nino',
        colorRopa: '#38BDF8',
        colorRopaSombra: '#0369A1',
        expresion: 'calida',
      });

      dibujarCorazonAnatomicoK(g, 360, 575, 1.32 * rebotePop(lim(tLocal / 0.48)), tLocal, {
        bpm: 76,
        brilloDorado: 1,
      });

      for (let i = 0; i < 20; i++) {
        const ang = (i / 20) * Math.PI * 2 + tLocal * 0.85;
        dibujarCelulaKurzgesagt(g, 360 + Math.cos(ang) * 195, 590 + Math.sin(ang) * 165, 4.8 + (i % 3) * 1.4, tLocal, {
          tipo: i % 3 === 0 ? 'materna' : i % 3 === 1 ? 'propia' : 'gemela',
          fase: i,
        });
      }

      dibujarChispasImpacto(g, 360, 575, lim(tLocal / 0.85), PALETA_K.oro, 22, 240);

      // Placa triunfal
      g.fillStyle = 'rgba(15, 23, 42, 0.9)';
      g.strokeStyle = PALETA_K.oro;
      g.lineWidth = 3;
      g.beginPath();
      g.roundRect(145, 795, 430, 56, 16);
      g.fill();
      g.stroke();
      g.fillStyle = PALETA_K.oro;
      g.font = '900 24px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('TU FAMILIA VIVE EN TI', 360, 823);
      g.restore();
    }

    // === PLANO 2 (3.10 -> 7.37 s): DEBATE INTERACTIVO EN PANTALLA DIVIDIDA (ME EMOCIONA vs ESCALOFRÍOS) ===
    if (pDeb > 0.01) {
      g.save();
      g.globalAlpha = pDeb;
      dibujarRayosLuz(g, 360, 590, 520, tLocal, 'rgba(168, 85, 247, 0.12)', 8);

      const sqEmo = squashStretch(tLocal, tEmociona, 0.48, 0.18);
      const sqEsc = squashStretch(tLocal, tEscalo, 0.48, 0.18);
      const activoEmo = tLocal >= tEmociona && tLocal < tEscalo;
      const activoEsc = tLocal >= tEscalo;

      // Tarjeta IZQUIERDA: ME EMOCIONA (dorado cálido + corazón anatómico)
      g.save();
      g.translate(195, 600);
      g.scale(sqEmo.sx * (activoEmo ? 1.07 : 1), sqEmo.sy * (activoEmo ? 1.07 : 1));
      g.fillStyle = activoEmo ? 'rgba(180, 83, 9, 0.42)' : 'rgba(15, 23, 42, 0.84)';
      g.strokeStyle = PALETA_K.oro;
      g.lineWidth = activoEmo ? 6 : 3.5;
      g.beginPath();
      g.roundRect(-142, -175, 284, 350, 28);
      g.fill();
      g.stroke();

      dibujarCorazonAnatomicoK(g, 0, -45, 0.96, tLocal, { bpm: 84, brilloDorado: 1 });
      g.fillStyle = PALETA_K.oro;
      g.font = '900 26px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText('ME EMOCIONA', 0, 96);
      g.fillStyle = '#F8FAFC';
      g.font = '700 15px "Segoe UI", system-ui, sans-serif';
      g.fillText('OPCIÓN 1', 0, 132);
      g.restore();

      // Tarjeta DERECHA: ESCALOFRÍOS (violeta-cian + rayo vectorial)
      g.save();
      g.translate(525, 600);
      g.scale(sqEsc.sx * (activoEsc ? 1.07 : 1), sqEsc.sy * (activoEsc ? 1.07 : 1));
      g.fillStyle = activoEsc ? 'rgba(88, 28, 135, 0.52)' : 'rgba(15, 23, 42, 0.84)';
      g.strokeStyle = PALETA_K.cian;
      g.lineWidth = activoEsc ? 6 : 3.5;
      g.beginPath();
      g.roundRect(-142, -175, 284, 350, 28);
      g.fill();
      g.stroke();

      dibujarRayoEscalofrio(g, 0, -45, 1.42, PALETA_K.cian);
      g.fillStyle = PALETA_K.cian;
      g.font = '900 26px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText('ESCALOFRÍOS', 0, 96);
      g.fillStyle = '#F8FAFC';
      g.font = '700 15px "Segoe UI", system-ui, sans-serif';
      g.fillText('OPCIÓN 2', 0, 132);
      g.restore();

      // Insignia "VS" brillante en el centro
      g.fillStyle = '#0F172A';
      g.strokeStyle = PALETA_K.oro;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(360, 600, 34, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#FFFFFF';
      g.font = '900 24px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('VS', 360, 600);

      // Llamado a comentarios abajo
      g.fillStyle = 'rgba(15, 23, 42, 0.9)';
      g.strokeStyle = 'rgba(255, 209, 102, 0.65)';
      g.lineWidth = 2.5;
      g.beginPath();
      g.roundRect(145, 815, 430, 48, 14);
      g.fill();
      g.stroke();
      g.fillStyle = PALETA_K.blanco;
      g.font = '800 19px "Segoe UI", system-ui, sans-serif';
      g.fillText('COMENTA TU RESPUESTA ABAJO', 360, 839);

      if (tLocal >= tEmociona && tLocal < tEmociona + 0.65) {
        dibujarChispasImpacto(g, 195, 560, (tLocal - tEmociona) / 0.65, PALETA_K.oro, 16, 241);
      }
      if (tLocal >= tEscalo && tLocal < tEscalo + 0.65) {
        dibujarChispasImpacto(g, 525, 560, (tLocal - tEscalo) / 0.65, PALETA_K.cian, 16, 242);
      }
      g.restore();
    }

    fx.flash(progreso, { inicio: tDebate / ancla.duracion, duracion: 0.05 });

    ctx.hud.mostrarTitularPop('¿EMOCIÓN O ESCALOFRÍO?', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('COMENTA AHORA', tLocal, tDebate, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 3.5,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
