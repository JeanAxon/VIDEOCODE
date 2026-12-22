# Estudio 3D Animado — `@libreria/estudio3d/index.js`

> Biblioteca modular 3D determinista de VIDEOCODE para crear videos animados 3D (y 2D en mundo 3D) con estética pulida, iluminación cinematográfica, personajes articulados, vehículos, pistas paramétricas y VFX volumétricos.
> **Reglas globales:** 720×1280 (9:16), 30 fps, 100 % en español, **0 `Math.random` / `Date.now` / `performance.now` / `requestAnimationFrame`**.

---

## 1. Arquitectura de módulos (`libreria/estudio3d/`)

| Módulo | Exportaciones principales | Rol |
|---|---|---|
| `nucleo.js` | `crearRng`, `lim`, `mezcla`, `tramo`, `curvas`, `squashStretch`, `oscilar`, `interpolarVec3` | Matemáticas deterministas, curvas elásticas/resorte y preservación de volumen. |
| `materiales3d.js` | `PALETAS_3D`, `crearTexturaPintada`, `agregarTinta`, `crearMaterialEstilizado` | 10 texturas pintadas Canvas 2D (512×512), contornos *inverted-hull* (`silueta`) y `aristas`. |
| `personaje3d.js` | `crearPersonajeEstudio3D`, `EXPRESIONES_3D`, `ANIMACIONES_PERSONAJE`, `ASPECTO_DEFECTO` | Rig jerárquico 3D completo + modo `hibrido_2d3d` (suelas exactas en `y=0`, paridad de altura), 16 expresiones con boca emocional y mezcla (`expresionAnterior`/`mezclaExpresion`), 13 animaciones con mezcla determinista (`animacionAnterior`/`mezclaAnimacion`). |
| `camaraCine.js` | `crearCamaraCine`, `sacudidaImpacto`, `crearTransicionCine`, `encuadrarSeguro9x16`, `convertirCamara2Da3D`, `convertirCamara3Da2D`, `sincronizarCapa2D` | Secuenciador de planos (`fijo`, `deslizar`, `orbita`, `grua`, `perseguir`, `pov`, `plano2d`, `camara_2d`, `transicion_2d_3d`, `transicion_3d_2d`), proyección 3D→2D sin lag (`proyectar2D`), `transicionSeg`/`enlazado`, y puente dolly-zoom 2D↔3D. |
| `escenarios3d.js` | `aplicarIluminacionCine`, `crearDomoCielo3D`, `crearTerrenoOndulado`, `crearArbolEstilizado`, `crearNoria3D`, `crearCarpaFeria3D`, `crearEscenario3D` | Iluminación 3 puntos, cielos pintados día/noche/atardecer, terreno orgánico y arquitectura de feria. |
| `escenariosCotidianos3d.js` | `LOOKS_CINE_3D`, `aplicarLookCine3D`, `PLANOS_CINE_3D`, `construirPlanoCine3D`, `crearEscenarioCalleUrbana3D`, `crearEscenarioOficina3D`, `crearEscenarioSalaHogar3D`, `crearEfectosAtmosfera3D`, `crearSombraContacto3D` | 4 looks de iluminación 3 puntos + rim light, 8 planos 3D, texturas PBR + bump, efectos volumétricos y 3 escenarios cotidianos. |
| `mundoVivo3d.js` | `crearNubes3D`, `crearViento3D`, `aplicarVientoObjeto`, `crearAguaCorriente3D`, `crearCicloSolar3D`, `animarVehiculoConRuedas`, `crearPerro3D`, `crearBandadaPajaros3D` | Cinemática ambiental y fauna 3D: nubes, viento, agua corriente, ciclo solar, vehículos con rodadura real sin patinaje, perro y pájaros. |
| `fisicaEstudio3d.js` | `auditarColisiones3D`, `separarSinTraspasar3D`, `apoyarSobreSuperficie3D`, `simularChoque3D`, `crearObjetoRompible3D` | Anti-interpenetración AABB, apoyo exacto en superficies, choques con fricción y fractura física con escombros persistentes. |
| `vfx3d.js` | `crearSistemaChispas3D`, `crearNubeHumo3D`, `crearExplosionHongo3D`, `crearConfeti3D`, `crearEstelaLuminosa3D`, `crearLineasAccion3D` | Partículas, humo, explosión en nube de hongo con escombros, confeti y plasma sobre curvas. |
| `animacion3d.js` | `animarEnCurva`, `fisicaProyectil`, `animarResorte`, `animarReboteCaida`, `animarDeformacionEscala` | Física analítica determinista, trayectorias parabólicas, resortes y rebotes. |
| `props3d.js` | `crearVehiculo3D`, `crearPistaParametrica3D`, `crearLetrero3D`, `crearPropEscena3D` | Vehículos 3D (sedán clásico, hot-rod, camioneta, carrito), pistas en celosía, letreros y props. |
| `compositor3d.js` | `componerEscena3D` | Fábrica declarativa de beats 3D compatible 100 % con `@motor/timeline` y scrub aleatorio. |
| `index.js` | *(re-exporta todo)* | Punto de entrada único `@libreria/estudio3d/index.js`. |

---

## 2. Ejemplo mínimo con `componerEscena3D`

```js
import {
  componerEscena3D,
  crearPersonajeEstudio3D,
  crearVehiculo3D,
  crearExplosionHongo3D,
} from '@libreria/estudio3d/index.js';

export const beat01 = componerEscena3D({
  id: 'beat_01',
  duracion: 5.0,
  atmosfera: 'dia_soleado',
  escenario: { preset: 'feria_dia' },
  construir(ctx, { grupo }) {
    const heroe = crearPersonajeEstudio3D({
      modo: '3d_completo', vestuario: 'overol', gorro: 'gorra', accesorio: 'mazo',
    });
    heroe.grupo.position.set(0, 0, 3.5);
    grupo.add(heroe.grupo);
    return { heroe };
  },
  planosCamara: [
    { t0: 0, t1: 5.0, tipo: 'deslizar', desdePos: [-2, 2.6, 10], hastaPos: [1.5, 2.8, 8.5], desdeObj: [0, 2, 2], hastaObj: [0, 2, 2] },
  ],
  actualizar(ctx, t, p, { elementos }) {
    elementos.heroe.actualizar({ animacion: 'martillar', expresion: 'feliz', t, progreso: p, camara: ctx.camara });
  },
});
```

---

## 3. Puente de cámara 2D ↔ 3D y garantías deterministas

- **0 frames de desfase:** `camaraCine` actualiza siempre `cam.updateMatrixWorld(true)` y normaliza `cam.zoom` antes de devolver estado; `componerEscena3D` ejecuta `camaraCine` **antes** de `actualizar()`, de modo que `proyectar2D`, los billboards `hibrido_2d3d` y las capas 2D leen siempre la cámara del frame vigente.
- **Equivalencia 2D ↔ 3D sin saltos:** `convertirCamara2Da3D({ x, y, zoom })` y `convertirCamara3Da2D({ pos, objetivo, fov })` mapean encuadres 2D (720×1280) y 3D en ambas direcciones; `transicion2Da3D` ejecuta un dolly-zoom compensado (`d = altoVisible / (2 · tan(fov/2))`) sincronizando `elementoCapa2D` (`sincronizarCapa2D`).
- **Mezcla pura de poses y expresiones:** `personaje.actualizar({ animacion, animacionAnterior, mezclaAnimacion, expresion, expresionAnterior, mezclaExpresion, t })` cuantiza el caché facial a `1/60` antes de pintar, garantizando 100 % determinismo ante scrub aleatorio.

## 4. Proyectos de verificación

- Demo funcional en WebGL: `proyectos/_pruebas/demo_estudio3d/` (`npm run preview -- --proyecto=_pruebas/demo_estudio3d`).
- Auditoría 2D↔3D, paridad híbrida y 16 expresiones: `proyectos/_pruebas/auditoria_estudio3d/` (`npm run preview -- --proyecto=_pruebas/auditoria_estudio3d`).
