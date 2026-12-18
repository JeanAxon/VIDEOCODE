// beat_04 — «VIVEN EN TI HOY» · 4 planos vivos sin tramos estáticos (Lydia caso #1 -> multitud -> cerebro macro -> constelación familiar)
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import {
  dibujarCerebroAnatomicoK,
  dibujarCorazonAnatomicoK,
  dibujarCuerpoHumanoAnatomico,
} from '../utileria/anatomiaKurzgesagt.js';
import {
  dibujarCallout,
  dibujarChispasImpacto,
  dibujarECGVivo,
  dibujarRayosLuz,
  squashStretch,
} from '../utileria/cineKurzgesagt.js';
import {
  PALETA_K,
  bezierCubica,
  dibujarCelulaKurzgesagt,
  dibujarPersonajeKurzgesagt,
  entradaSalidaCubica,
  hash01,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_04;

export const beat04 = {
  id: 'beat_04',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tTacha = 1.65; // "único" -> se tacha con golpe rojo antes del zoom-out!
    const tEquivocas = 2.44; // "pero te equivocas" -> zoom-out a multitud iluminada!
    const tCerebro = 3.6; // "Dentro de tu cerebro" -> corte macro cerebro!
    const tPecho = 4.82; // "y tu pecho" -> split cerebro + tórax!
    const tFamilia = 5.95; // "células de tu familia hoy mismo" -> constelación familiar orbitando!

    const pTacha = rebotePop(lim((tLocal - tTacha) / 0.34));
    const pMultitud = entradaSalidaCubica(lim((tLocal - tEquivocas) / 0.52));
    const pCerebro = entradaSalidaCubica(lim((tLocal - tCerebro) / 0.38));
    const pPecho = entradaSalidaCubica(lim((tLocal - tPecho) / 0.45));
    const pFamilia = entradaSalidaCubica(lim((tLocal - tFamilia) / 0.55));

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('macro');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('espacio_bio', tLocal, 0);

    // === PLANO 1 (0.00 -> 3.80 s): Primer plano Lydia "CASO #1" -> tacha "¿ÚNICO?" -> zoom-out multitud ===
    const alphaPlano1 = 1 - suave(lim((tLocal - tCerebro) / 0.32));
    if (alphaPlano1 > 0.01) {
      g.save();
      g.globalAlpha = alphaPlano1;
      dibujarRayosLuz(g, 360, 620, 480, tLocal, 'rgba(56, 189, 248, 0.09)', 8);

      // Push-in dinámico en 0..1.65 s, luego zoom-out veloz al revelar multitud en 2.44 s
      const escCam = tLocal < tEquivocas
        ? 1.18 - suave(lim(tLocal / 1.65)) * 0.22
        : 0.96 - pMultitud * 0.44;
      g.translate(360, 635);
      g.scale(escCam, escCam);
      g.translate(-360, -635);

      // Anillo de foco científico rotando alrededor del caso #1
      if (pMultitud < 0.7) {
        g.save();
        g.globalAlpha = 1 - pMultitud;
        g.translate(360, 620);
        g.rotate(tLocal * 0.7);
        g.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        g.lineWidth = 4;
        g.setLineDash([28, 16]);
        g.beginPath();
        g.arc(0, 0, 195, 0, Math.PI * 2);
        g.stroke();
        g.setLineDash([]);
        g.restore();
      }

      // Multitud de 14 personas encendiéndose en ondas al decir "pero te equivocas"
      if (pMultitud > 0.02) {
        const coords = [
          [-340, -190], [-170, -210], [170, -210], [340, -190],
          [-380, 10], [-195, -5], [195, -5], [380, 10],
          [-340, 215], [-170, 235], [0, 250], [170, 235], [340, 215], [0, -245],
        ];
        for (let i = 0; i < coords.length; i++) {
          const delay = (i % 5) * 0.06;
          const pPop = rebotePop(lim((tLocal - (tEquivocas + delay)) / 0.4));
          if (pPop <= 0.01) continue;
          const cx = 360 + coords[i][0];
          const cy = 635 + coords[i][1];
          dibujarPersonajeKurzgesagt(g, {
            x: cx,
            y: cy,
            escala: 0.52 * pPop,
            t: tLocal + i * 0.3,
            tipo: 'silueta_bio',
            opacidad: 0.78,
          });
          dibujarCelulaKurzgesagt(g, cx, cy - 10, 10 * pPop, tLocal, { tipo: 'materna', fase: i * 1.1 });
        }
      }

      // Persona central: Lydia en primer plano que se transforma en silueta translúcida al alejarse
      const sqC = squashStretch(tLocal, tEquivocas, 0.42, 0.18);
      g.save();
      g.translate(360, 635);
      g.scale(sqC.sx, sqC.sy);
      dibujarPersonajeKurzgesagt(g, {
        x: 0,
        y: 0,
        escala: 0.94 * rebotePop(lim(tLocal / 0.42)),
        t: tLocal,
        tipo: pMultitud > 0.25 ? 'silueta_bio' : 'adulta',
        colorRopa: '#14B8A6',
        colorRopaSombra: '#0F766E',
        expresion: tLocal > tTacha ? 'sorpresa' : 'serena',
      });
      dibujarCelulaKurzgesagt(g, 0, -14, 15, tLocal, { tipo: 'materna', fase: 0 });
      g.restore();

      g.restore();

      // Etiqueta "CASO ÚNICO" que aparece a 0.35 s, se tacha en rojo a 1.65 s y explota en "CASI TODOS" a 2.44 s
      if (tLocal < tEquivocas + 0.1) {
        dibujarCallout(g, 430, 565, 515, 455, '¿CASO ÚNICO?', PALETA_K.cian, lim((tLocal - 0.25) / 0.3));
        if (pTacha > 0.01) {
          g.save();
          g.strokeStyle = PALETA_K.rojoAlerta;
          g.lineWidth = 7;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(510, 440);
          g.lineTo(510 + 145 * lim(pTacha, 0, 1), 470);
          g.moveTo(655, 440);
          g.lineTo(655 - 145 * lim(pTacha, 0, 1), 470);
          g.stroke();
          dibujarChispasImpacto(g, 580, 455, lim((tLocal - tTacha) / 0.55), PALETA_K.rojoAlerta, 12, 40);
          g.restore();
        }
      } else {
        dibujarChispasImpacto(g, 360, 620, lim((tLocal - tEquivocas) / 0.6), PALETA_K.oro, 18, 41);
        dibujarCallout(g, 360, 560, 485, 415, 'EN CASI TODOS', PALETA_K.oro, pMultitud);
      }
    }

    // === PLANO 2 (3.60 -> 4.82 s): MACRO CEREBRO ===
    // === PLANO 3 (4.82 -> 5.95 s): SPLIT CEREBRO + PECHO ===
    // === PLANO 4 (5.95 -> 7.67 s): CONSTELACIÓN FAMILIAR ENVIANDO CÉLULAS A AMBOS ÓRGANOS ===
    if (pCerebro > 0.01) {
      g.save();
      g.globalAlpha = pCerebro;
      dibujarRayosLuz(g, 360, 580, 500, tLocal, 'rgba(168, 85, 247, 0.10)', 7);

      // Push-in sutil adicional en el clímax familiar (tFamilia) para que el cierre nunca se congele
      const escClimax = 1 + pFamilia * 0.1;
      g.translate(360, 610);
      g.scale(escClimax, escClimax);
      g.translate(-360, -610);

      const escCer = 1.54 - pPecho * 0.66;
      const yCer = 590 - pPecho * 170;
      const sqCer = squashStretch(tLocal, tCerebro, 0.4, 0.14);

      g.save();
      g.translate(360, yCer);
      g.scale(sqCer.sx, sqCer.sy);
      dibujarCerebroAnatomicoK(g, 0, 0, escCer, tLocal, { mostrarSinapsis: true });
      g.restore();

      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + tLocal * 0.9;
        const rad = (70 + hash01(i * 5.1) * 82) * (1 - pPecho * 0.34);
        dibujarCelulaKurzgesagt(g, 360 + Math.cos(ang) * rad, yCer + Math.sin(ang) * rad * 0.72, 3.8 + (i % 3) * 1.2, tLocal, {
          tipo: 'materna',
          fase: i,
        });
      }

      dibujarCallout(g, 455 - pPecho * 55, yCer - 32, 535, yCer - 70, 'CEREBRO', PALETA_K.violetaClaro, pCerebro);

      if (pPecho > 0.01) {
        const yPecho = 755 + (1 - pPecho) * 160;
        g.save();
        g.globalAlpha = pPecho;

        // Puente luminoso vertical cerebro <-> corazón
        g.strokeStyle = 'rgba(255, 209, 102, 0.62)';
        g.lineWidth = 4;
        g.setLineDash([8, 8]);
        g.lineDashOffset = tLocal * 62;
        g.beginPath();
        g.moveTo(360, yCer + 82);
        g.lineTo(360, yPecho - 52);
        g.stroke();
        g.setLineDash([]);

        for (let k = 0; k < 6; k++) {
          const u = ((tLocal * 0.95 + k / 6) % 1 + 1) % 1;
          const py = yPecho - 52 - u * (yPecho - 52 - (yCer + 82));
          dibujarCelulaKurzgesagt(g, 360 + Math.sin(tLocal * 5 + k) * 12, py, 4.5, tLocal, { tipo: 'materna', fase: k * 1.7 });
        }

        dibujarCuerpoHumanoAnatomico(g, 360, yPecho + 28, 0.78, tLocal, {
          opacidad: 0.88,
          mostrarOrganos: true,
          mostrarCostillas: true,
          mostrarVasos: false,
        });
        dibujarCorazonAnatomicoK(g, 368, yPecho + 26, 0.62, tLocal, { bpm: 84, brilloDorado: 0.95 });
        dibujarCallout(g, 412, yPecho + 20, 530, yPecho - 20, 'PECHO', PALETA_K.oro, pPecho);

        // PLANO 4 (5.95 s): Siluetas doradas de tu FAMILIA aparecen a ambos lados enviando ríos celulares!
        if (pFamilia > 0.01) {
          const famL = { x: 112, y: 560 };
          const famR = { x: 608, y: 560 };
          dibujarPersonajeKurzgesagt(g, { x: famL.x, y: famL.y, escala: 0.42 * rebotePop(pFamilia), t: tLocal, tipo: 'mama_luz', opacidad: pFamilia });
          dibujarPersonajeKurzgesagt(g, { x: famR.x, y: famR.y, escala: 0.42 * rebotePop(pFamilia), t: tLocal + 0.6, tipo: 'mama_luz', opacidad: pFamilia });

          for (let j = 0; j < 8; j++) {
            const u = ((tLocal * 0.9 + j / 8) % 1 + 1) % 1;
            const ptL = bezierCubica({ x: famL.x + 28, y: famL.y }, { x: 220, y: 515 }, { x: 280, y: 470 }, { x: 350, y: yCer }, u);
            const ptR = bezierCubica({ x: famR.x - 28, y: famR.y }, { x: 500, y: 630 }, { x: 440, y: 710 }, { x: 372, y: yPecho + 26 }, u);
            dibujarCelulaKurzgesagt(g, ptL.x, ptL.y, 4.2, tLocal, { tipo: 'materna', fase: j });
            dibujarCelulaKurzgesagt(g, ptR.x, ptR.y, 4.2, tLocal, { tipo: 'materna', fase: j + 4 });
          }
        }

        dibujarECGVivo(g, 120, 922, 480, 34, tLocal, 84, PALETA_K.oro, pPecho * 0.88);
        g.restore();
      }
      g.restore();
    }

    fx.flash(progreso, { inicio: tEquivocas / ancla.duracion, duracion: 0.045 });
    fx.flash(progreso, { inicio: tCerebro / ancla.duracion, duracion: 0.045 });

    ctx.hud.mostrarTitularPop('VIVEN EN TI HOY', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('CEREBRO + PECHO', tLocal, tCerebro, {
      fondo: PALETA.dorado,
      color: '#0B1020',
      duracion: 2.8,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
