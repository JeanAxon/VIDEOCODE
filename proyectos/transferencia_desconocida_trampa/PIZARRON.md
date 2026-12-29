# PIZARRON — transferencia_desconocida_trampa

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=transferencia_desconocida_trampa`).

- **Título:** Te cae dinero por error y devolverlo puede meterte en un problema
- **De prueba:** fuera del plan del canal y no se publica. Si al dueño le gusta: `npm run prueba -- --proyecto=transferencia_desconocida_trampa --oficial --confirmado-en-chat`
- **Modo:** pesado
- **Estado:** **EN CURSO · audio** · 11 beats · **Estilo:** Los dos lados de la llamada · **Skill visual:** `vc-laboratorio2d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (11 beats, 0 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Los dos lados de la llamada» (`laboratorio_2d` + `laboratorio_con_personajes`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 6/3, crítica 0/3) |
| 3. Audio | ⏳ | Falta sintetizar voz (`audio_tiempos.json`) |
| 4. Escenas | ✅ | 16/11 beats (beats/*.js) |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | De prueba: no se publica |

## Bloqueos y fallos activos
- [direccion] Falta completar "## Crítica visual" en `direccion.md` (0/3 observaciones mirando fotogramas).

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Estilo elegido y voz (2026-12-25):** El dueño eligió «Los dos lados de la llamada» (`dos_lados`) mirando las muestras.
- **Guion APROBADO por el dueño (2026-12-25):** «Apruebo el guion. Lo guardo, paso los controles y siguen la voz y las muestras en Personajes 2D.» Acepta el caso real de una sola fuente.
- **Decisiones del dueño:** 2026-12-25 · Meta: «lo que buscamos es mejorar la retención para que sea de 40 %».

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `audio` · **Modelo recomendado:** `ninguno: es una pregunta al dueño`
- **Skill única a cargar:** `ninguna`
- **Acción exacta:** Preguntar al dueño con `AskUserQuestion`, en una sola ventana, quién lo hace y quién lo revisa: «Paso · transferencia_desconocida_trampa · voz: ¿quién pone la voz?» (Manual: pones tu grabación en una carpeta) y «Revisión · transferencia_desconocida_trampa · voz: ¿quién revisa la voz?» (Manual: la escuchas y la apruebas, o dices qué parte repetir). Opciones exactas `Manual` y `Automático`
- **Lee SOLO:** `proyectos/transferencia_desconocida_trampa/PIZARRON.md`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
