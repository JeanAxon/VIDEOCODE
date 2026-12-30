# PIZARRON — tres_cocos

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=tres_cocos`).

- **Título:** Tres cocos y tres recetas: aceite, leche y galletas
- **De prueba:** fuera del plan del canal y no se publica. Si al dueño le gusta: `npm run prueba -- --proyecto=tres_cocos --oficial --confirmado-en-chat`
- **Modo:** pesado
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño · publicacion: lo hace un agente, lo revisa un control automático
- **Estado:** **PUBLICADO el 2026-12-25** · 11 beats (52.6 s) · **Estilo:** Laboratorio 2D · **Skill visual:** `vc-laboratorio2d`
- **Gasto acumulado:** 47.7 M tokens (~29.4 USD API) · recargado 0.5 M

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (11 beats, 51 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Laboratorio 2D» (`laboratorio_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 0/3) |
| 3. Audio | ✅ | 52.6 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ✅ | 11/11 beats (escenas.json (escenas/2)) · `FICHA_ESCENAS.md` ✓ |
| 5. Cierre | ✅ | MP4 cerrado (`salida/tres_cocos/tres_cocos.mp4`) |
| 6. Publicación | ⬜ | De prueba: no se publica |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `publicado` · **Modelo recomendado:** `ninguno: no se lanzan agentes`
- **Skill única a cargar:** `vc-aprender (solo si hay capturas sin leer)`
- **Acción exacta:** No hay nada que producir. Cuando el video deje de crecer, el dueño deja sus capturas en `rendimiento/` y se corre `npm run rendimiento`
- **Lee SOLO:** `proyectos/tres_cocos/PIZARRON.md`, `proyectos/tres_cocos/guion.json`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
