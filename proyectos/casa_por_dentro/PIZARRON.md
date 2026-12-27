# PIZARRON — casa_por_dentro

> **Estado vivo automático (0 tokens).** Punto único de entrada para retomar el proyecto con cualquier modelo. No edites este archivo a mano (`npm run pizarron -- --proyecto=casa_por_dentro`).

- **Título:** La casa por dentro: quién dejó entrar el agua
- **De prueba:** fuera del plan del canal y no se publica. Si al dueño le gusta: `npm run prueba -- --proyecto=casa_por_dentro --oficial --confirmado-en-chat`
- **Quién hace y quién revisa:** guion: lo hace un agente, lo revisa el dueño · imagenes: lo hace un agente, lo revisa el dueño · voz: lo hace un agente, lo revisa el dueño
- **Estado:** **EN CURSO · escenas** · 14 beats (91.3 s) · **Estilo:** Estudio 3D con rótulos · **Skill visual:** `vc-estudio3d`

## Estaciones
| Estación | Estado | Detalle |
|---|---|---|
| 1. Guion | ✅ | `guion.json` (14 beats, 34 SFX) · `investigacion.md` ✓ |
| 1b. Estilo | ✅ | «Estudio 3D con rótulos» (`estudio_3d` + `3d_con_rotulos_2d`) |
| 2. Dirección | ✅ | `storyboard.md` ✓ · `direccion.md` (enfoque ✓, alt 5/3, crítica 0/3) |
| 3. Audio | ✅ | 91.3 s · QA audio: aprobado · `sonidos.json` ✓ |
| 4. Escenas | ⏳ | 4/14 beats (beats/*.js) · `FICHA_ESCENAS.md` ✓ · faltan: beat_05, beat_06, beat_07, beat_08, beat_09… |
| 5. Cierre | ⬜ | Aún no se ha corrido `npm run cerrar` |
| 6. Publicación | ⬜ | Pendiente (`publicacion.md`) |

## Bloqueos y fallos activos
- Ningún fallo registrado en las compuertas corridas hasta ahora.

## Últimas decisiones del dueño (extracto de AVANCE.md)
- **Dirección aprobada por el dueño, versión recortada (2026-12-25):** Fuera el medidor de fuerza: lo cuenta la propia columna (túneles, grietas, corte macizo).

## Siguiente paso (contexto mínimo obligatorio)
- **Estación:** `escenas` · **Modelo recomendado:** `Opus / Pro (creativo/visual)`
- **Skill única a cargar:** `vc-estudio3d`
- **Acción exacta:** Construir tanda beat_05..beat_08 (4 beats), validar con ver:beats y actualizar FICHA_ESCENAS.md
- **Lee SOLO:** `proyectos/casa_por_dentro/PIZARRON.md`, `proyectos/casa_por_dentro/FICHA_ESCENAS.md`, `proyectos/casa_por_dentro/direccion.md`, `proyectos/casa_por_dentro/storyboard.md`, `proyectos/casa_por_dentro/beats/beat_04.js`
- **PROHIBIDO leer (ahorro de contexto):** `AVANCE.md` completo, `qa_resultados.json` completo, `utileria/anclasPalabras.js`, `libreria/*.js` enteros, respaldos (`.snapshots/`, `piezas_previas/`), beats ya aprobados que no vayas a tocar ni skills de otras estaciones.
