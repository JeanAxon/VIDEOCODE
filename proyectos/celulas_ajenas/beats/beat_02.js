// beat_02 — «NO ERA SU MADRE» · Cinematografía Kurzgesagt (familia -> pipetas con gotas -> ADN láser -> chispas)
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { obtenerCapaEditorial, PALETA } from '../utileria/capaEditorial.js';
import {
  dibujarChispasImpacto,
  dibujarPipetaYGota,
  dibujarRayosLuz,
  squashStretch,
} from '../utileria/cineKurzgesagt.js';
import {
  PALETA_K,
  dibujarCelulaKurzgesagt,
  dibujarHeliceADN,
  dibujarPersonajeKurzgesagt,
  dibujarSelloAlerta,
  dibujarTuboEnsayo,
  entradaSalidaCubica,
  lim,
  obtenerMotorKurzgesagt,
  rebotePop,
  suave,
} from '../utileria/motorKurzgesagt.js';

const ancla = ANCLAS.beat_02;

export const beat02 = {
  id: 'beat_02',
  duracion: ancla.duracion,
  actualizar(ctx, tLocal, progreso) {
    const tPrueba = 2.05; // "una prueba de ADN"
    const tJuro = 3.3; // "juró que no era madre"

    const pEntrada = rebotePop(lim(tLocal / 0.52));
    const pPrueba = entradaSalidaCubica(lim((tLocal - tPrueba) / 0.52));
    const pPipeta = lim((tLocal - 2.18) / 0.85);
    const pScan = lim((tLocal - 2.55) / 0.85);
    const pSello = lim((tLocal - tJuro) / 0.34);

    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const editorial = obtenerCapaEditorial(ctx);
    editorial.ocultarTodo();
    editorial.fijarTemaVelo('alerta');

    const motor = obtenerMotorKurzgesagt(ctx);
    const g = motor.iniciarFrame('laboratorio', tLocal, pSello * 0.68);

    // Rayos de luz de laboratorio detrás de la escena
    dibujarRayosLuz(
      g,
      360,
      540,
      520,
      tLocal,
      pSello > 0.1 ? 'rgba(255, 59, 92, 0.09)' : 'rgba(45, 212, 191, 0.08)',
      6
    );

    const shakeX = pSello > 0 && tLocal < tJuro + 0.34 ? Math.sin(tLocal * 74) * 11 * (1 - (tLocal - tJuro) / 0.34) : 0;
    const shakeY = pSello > 0 && tLocal < tJuro + 0.34 ? Math.cos(tLocal * 66) * 7 * (1 - (tLocal - tJuro) / 0.34) : 0;

    g.save();
    g.translate(shakeX, shakeY);

    // === FASE A: Familia con halo cálido + squash & stretch al reaccionar al shock ===
    const escalaFamilia = 1 - pPrueba * 0.3;
    const yFamilia = 640 - pPrueba * 195;
    const rotura = suave(lim((tLocal - tJuro) / 0.42));
    const sqShock = squashStretch(tLocal, tJuro, 0.45, 0.18);

    // Halo cálido familiar que se apaga cuando llega el dictamen negativo
    if (rotura < 0.9) {
      const haloFam = g.createRadialGradient(360, yFamilia - 20, 20, 360, yFamilia - 20, 220);
      haloFam.addColorStop(0, `rgba(255, 209, 102, ${(0.22 * (1 - rotura)).toFixed(3)})`);
      haloFam.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = haloFam;
      g.beginPath();
      g.arc(360, yFamilia - 20, 220, 0, Math.PI * 2);
      g.fill();
    }

    // Líneas de vínculo doradas (se parten con chispas al caer el sello!)
    g.save();
    g.strokeStyle = rotura > 0.15 ? `rgba(255, 59, 92, ${(0.85 * (1 - rotura * 0.55)).toFixed(3)})` : 'rgba(255, 209, 102, 0.78)';
    g.lineWidth = 3.5;
    g.setLineDash([9, 8]);
    g.lineDashOffset = -tLocal * 30;
    const yLinea = yFamilia - 16 * escalaFamilia;
    g.beginPath();
    g.moveTo(210 - rotura * 32, yLinea);
    g.lineTo(310 - rotura * 38, yLinea);
    g.moveTo(410 + rotura * 38, yLinea);
    g.lineTo(510 + rotura * 32, yLinea);
    g.stroke();
    g.setLineDash([]);
    g.restore();

    // Personaje Lydia con reacción squash & stretch al impacto
    g.save();
    g.translate(360, yFamilia);
    g.scale(sqShock.sx, sqShock.sy);
    dibujarPersonajeKurzgesagt(g, {
      x: 0,
      y: 0,
      escala: 0.92 * escalaFamilia * pEntrada,
      t: tLocal,
      tipo: 'adulta',
      colorRopa: '#14B8A6',
      colorRopaSombra: '#0F766E',
      expresion: pSello > 0.1 ? 'sorpresa' : 'serena',
    });
    g.restore();

    dibujarPersonajeKurzgesagt(g, {
      x: 168 - rotura * 34,
      y: yFamilia + 32 * escalaFamilia,
      escala: 0.78 * escalaFamilia * pEntrada,
      t: tLocal + 0.5,
      tipo: 'nino',
      colorRopa: '#38BDF8',
      colorRopaSombra: '#0369A1',
      expresion: pSello > 0.1 ? 'preocupada' : 'serena',
    });
    dibujarPersonajeKurzgesagt(g, {
      x: 552 + rotura * 34,
      y: yFamilia + 32 * escalaFamilia,
      escala: 0.78 * escalaFamilia * pEntrada,
      t: tLocal + 1.2,
      tipo: 'nino',
      colorRopa: '#FB7185',
      colorRopaSombra: '#BE123C',
      expresion: pSello > 0.1 ? 'preocupada' : 'serena',
    });

    // === FASE B: Laboratorio animado con pipetas soltando gotas + tubos + doble hélice escaneada ===
    if (pPrueba > 0.01) {
      const yLab = 720 + (1 - pPrueba) * 180;
      const sqLab = squashStretch(tLocal, tPrueba + 0.12, 0.45, 0.12);
      g.save();
      g.globalAlpha = pPrueba;
      g.translate(360, yLab);
      g.scale(sqLab.sx, sqLab.sy);
      g.translate(-360, -yLab);

      g.fillStyle = 'rgba(12, 20, 40, 0.82)';
      g.strokeStyle = pSello > 0.1 ? 'rgba(255, 59, 92, 0.85)' : 'rgba(56, 189, 248, 0.5)';
      g.lineWidth = 2.8;
      g.beginPath();
      g.roundRect(64, yLab - 150, 592, 312, 26);
      g.fill();
      g.stroke();

      // Tubos de ensayo que se llenan al caer la gota de la pipeta!
      const nivelLlenado = 0.35 + suave(lim((pPipeta - 0.55) / 0.35)) * 0.35;
      dibujarTuboEnsayo(g, 136, yLab - 4, 0.92 * rebotePop(pPrueba), tLocal, {
        colorLiquido: PALETA_K.cianMedio,
        etiqueta: 'LYDIA',
        nivel: nivelLlenado,
      });
      dibujarTuboEnsayo(g, 584, yLab - 4, 0.92 * rebotePop(pPrueba), tLocal + 0.8, {
        colorLiquido: PALETA_K.coral,
        etiqueta: 'HIJOS',
        nivel: nivelLlenado,
      });

      // Pipetas animadas dejando caer gotas brillantes dentro de cada tubo!
      dibujarPipetaYGota(g, 136, yLab - 102, yLab - 18, pPipeta, PALETA_K.cian);
      dibujarPipetaYGota(g, 584, yLab - 102, yLab - 18, lim(pPipeta - 0.08, 0, 1), PALETA_K.coral);

      // Dos hélices de ADN en paralelo escaneadas con láser
      dibujarHeliceADN(g, 285, yLab - 4, 68, 224, tLocal, {
        colorA: PALETA_K.cian,
        colorB: '#93C5FD',
        pares: 11,
        velocidad: 3.1,
        progresoEscaner: pScan,
        errorEnBases: true,
      });
      dibujarHeliceADN(g, 435, yLab - 4, 68, 224, tLocal + 1.1, {
        colorA: PALETA_K.coral,
        colorB: '#FDA4AF',
        pares: 11,
        velocidad: -3.1,
        progresoEscaner: pScan,
        errorEnBases: true,
      });

      // Barra de coincidencia + porcentaje cayendo en tiempo real a 0%
      const pct = Math.round((1 - suave(pScan)) * 50);
      g.fillStyle = pSello > 0.1 ? PALETA_K.rojoAlerta : '#E2E8F0';
      g.font = '900 22px "Segoe UI", system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(`MATCH: ${pct}%`, 360, yLab - 122);

      g.restore();
    }

    // Sello animado con chispas balísticas al golpear en tJuro (3.30 s)
    if (pSello > 0.01) {
      dibujarSelloAlerta(g, 360, 712, '0% COINCIDENCIA', 'PRUEBA DE ADN NEGATIVA', pSello, -8);
      const pChispa = lim((tLocal - tJuro) / 0.72);
      dibujarChispasImpacto(g, 360, 712, pChispa, PALETA_K.rojoAlerta, 22, 23);
    }

    // Micro-células en primer plano con paralaje
    for (let i = 0; i < 10; i++) {
      const cx = 70 + i * 64 + Math.sin(tLocal * 1.8 + i) * 14;
      const cy = 320 + ((i * 85 + tLocal * 26) % 640);
      dibujarCelulaKurzgesagt(g, cx, cy, 3.8 + (i % 2) * 1.6, tLocal, {
        tipo: i % 2 === 0 ? 'propia' : 'eritrocito',
        fase: i,
        opacidad: 0.34,
      });
    }

    g.restore();

    if (pSello > 0) {
      fx.flash(progreso, { inicio: tJuro / ancla.duracion, duracion: 0.065 });
      editorial.mostrarBordeForense(pSello * 0.9, tLocal);
    }

    ctx.hud.mostrarTitularPop('NO ERA SU MADRE', 'blanco', tLocal, 0.1);
    editorial.mostrarBomba('ADN: 0% MATCH', tLocal, tJuro, {
      fondo: PALETA.rojo,
      color: '#FFFFFF',
      duracion: 2.5,
    });
    editorial.mostrarKaraoke(ancla, tLocal);
  },
};
