// Beat 06 (L6) — Regla 3: Solo lo que entiendes + Burbuja puntocom 1999 + Re-gancho (~24 s)
import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { PALETA_BUFFETT, easeOutQuart } from '../utileria/paleta.js';
import { ocultarTodosLosProps } from '../utileria/estadoEscena.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat06 = {
  id: 'beat_06',
  duracion: 24.0,
  actualizar(ctx, tLocal, progreso) {
    ocultarTodosLosProps(ctx);

    const { tablero, mesaCotidiana, burbujaPuntocom, buffett, fxChispas, editorial } = ctx.objetos;
    if (tablero && tablero.grupo) tablero.grupo.visible = true;

    ctx.configurarEntorno({
      fondoHex: PALETA_BUFFETT.fondoRegla3,
      luzSolColor: 0xfffdf5,
      luzSolIntensidad: 1.5,
      luzHemiIntensidad: 0.72,
      mostrarCesped: false,
    });

    const escPill = 0.90 + 0.10 * progresoTramo(progreso, 0.0, 0.05, easing.easeOutBack);
    editorial.fijarProgresoVida(mezclar(0.50, 0.68, progreso), true);
    editorial.fijarRegla(3, 'LO QUE ENTIENDES', escPill);

    // 4 actos visuales:
    // 0.00..0.28: MesaCotidiana — caja negra '?' empujada fuera
    // 0.28..0.58: Anexo D — Burbuja puntocom 1999 se infla y estalla
    // 0.58..0.88: MesaCotidiana — refrescos, chocolate y cartera aterrizan 1-2-3 + Buffett asiente + sello verde
    // 0.88..1.00: Re-gancho "LA 4 ES LA QUE LO HIZO MILLONARIO"

    let camPos = new THREE.Vector3(3.8, 6.8, 6.8);
    let camObj = new THREE.Vector3(0.0, 0.95, 0.0);
    let zoom = 1.18;
    let flashOp = 0;

    if (progreso < 0.28) {
      mesaCotidiana.grupo.visible = true;
      mesaCotidiana.grupo.position.set(0, 0, 0);
      const empujar = progresoTramo(progreso, 0.12, 0.26, easing.easeInOutCubic);
      mesaCotidiana.actualizar(tLocal, { empujarCaja: empujar, mostrarClaros: 0 });

      zoom = mezclar(1.16, 1.28, easeOutQuart(progreso / 0.28));
      editorial.fijarEtiqueta('SI NO LO ENTIENDES, NO ENTRES', {
        fondoHex: '#E5372B',
        textoHex: '#FFFFFF',
        topPx: 225,
        rotDeg: -2,
        tamPx: 30,
      });
    } else if (progreso < 0.58) {
      burbujaPuntocom.grupo.visible = true;
      burbujaPuntocom.grupo.position.set(0, 0, 0);
      const inflar = progresoTramo(progreso, 0.28, 0.48, easing.lineal);
      const estallido = progresoTramo(progreso, 0.49, 0.58, easing.lineal);
      burbujaPuntocom.actualizar(tLocal, { inflar, estallido });

      if (progreso >= 0.49 && progreso <= 0.515) flashOp = 0.75;
      const sacudida = progreso > 0.49 && progreso < 0.54 ? Math.sin(progreso * 360) * 0.08 : 0;

      camPos.set(0.0 + sacudida, 2.4, 8.2);
      camObj.set(0.0, 1.45, 0.0);
      zoom = mezclar(1.12, 1.32, easeOutQuart((progreso - 0.28) / 0.30));

      editorial.fijarEtiqueta(progreso < 0.49 ? 'AÑOS 90 · FIEBRE DE INTERNET' : 'LA BURBUJA ESTALLÓ', {
        fondoHex: progreso < 0.49 ? '#FFD23F' : '#E5372B',
        textoHex: progreso < 0.49 ? '#14161A' : '#FFFFFF',
        topPx: 225,
        rotDeg: progreso < 0.49 ? 2 : -3,
        tamPx: 32,
      });
    } else {
      mesaCotidiana.grupo.visible = true;
      mesaCotidiana.grupo.position.set(0, 0, 0);
      const claros = progresoTramo(progreso, 0.58, 0.82, easing.lineal);
      mesaCotidiana.actualizar(tLocal, { empujarCaja: 1.0, mostrarClaros: claros });

      buffett.grupo.visible = true;
      const entB = progresoTramo(progreso, 0.60, 0.68, easing.easeOutBack);
      buffett.grupo.position.set(0.0, 0, -1.65);
      buffett.grupo.scale.setScalar(0.88 * Math.max(0.001, entB));
      buffett.actualizar(tLocal, { animado: true, intensidad: 0.75 });

      fxChispas.actualizar(tLocal, 0.85, { x: 0, y: 1.35, z: 0.1 });

      camPos.set(3.6, 6.6, 6.8);
      camObj.set(0.0, 1.0, 0.0);
      zoom = mezclar(1.16, 1.32, easeOutQuart((progreso - 0.58) / 0.42));

      if (progreso < 0.88) {
        editorial.fijarEtiqueta('LO ENTIENDES = ENTRAS ✔', {
          fondoHex: '#1FA463',
          textoHex: '#FFFFFF',
          topPx: 225,
          rotDeg: 2,
          tamPx: 34,
        });
      } else {
        // Re-gancho Anexo D -> Regla 4
        editorial.fijarEtiqueta('PERO LA 4 LO HIZO MILLONARIO', {
          fondoHex: '#FFD23F',
          textoHex: '#14161A',
          topPx: 225,
          rotDeg: -2,
          tamPx: 32,
          escala: 0.88 + 0.12 * progresoTramo(progreso, 0.88, 0.93, easing.easeOutBack),
        });
      }
    }

    ctx.camaraRig.posicion.copy(camPos);
    ctx.camaraRig.objetivo.copy(camObj);
    ctx.camaraRig.zoom = zoom;
    ctx.camaraRig.derivaSutil(tLocal, 0.45);
    ctx.camaraRig.aplicar();

    const whipOut = progresoTramo(progreso, 0.96, 1.0, easing.lineal);
    editorial.fijarEfectoPantalla({
      desaturacion: 0,
      flashColor: '#FFFFFF',
      flashOpacidad: flashOp,
      whipProgreso: whipOut,
    });
    editorial.actualizarSubtitulosKaraoke(tLocal, ANCLAS.beat_06?.palabras || []);
  },
};
