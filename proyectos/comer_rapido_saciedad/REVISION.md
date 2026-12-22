# Revisión — `comer_rapido_saciedad`

Revisión del 2026-12-21 sobre el MP4 renderizado (`salida/comer_rapido_saciedad/comer_rapido_saciedad.mp4`, 120.7 s, 720×1280, 30 fps), la hoja de contacto, los 16 beats y las auditorías.

## Veredicto

El **guion, la voz y la mezcla están bien**; lo que hace que el video se vea pésimo es la **Estación 3 (visual)**: usa el estilo `editorial2d` ya retirado y acumula oscuridad artificial, un solo decorado reciclado y rótulos mal jerarquizados. El QA antiguo lo aprobó (19/19) porque mide rangos numéricos, no calidad estética; la compuerta nueva de ritmo visual sí lo tumba.

## Problemas encontrados (con evidencia)

1. **Estilo obsoleto.** `proyecto.json` usa `modo/perfil: editorial2d` (retirado el 2026-12-21; el repo exige `papel2d`/`stupy_doo` para 2D nuevos). Los beats importan `@libreria/editorial2d/index.js`.
2. **Oscuridad artificial en capas.** Casi todos los beats bajan todo el mundo a `opacity 0.32–0.40` (`beat_01.js:51`, `beat_03.js:44`, `beat_08.js:46`…) y encima se aplica `postproceso: optica_cine` (viñeta negra gigante + velo sepia). Resultado: cocina apagada, caras y comida casi ilegibles. `qa_resultados.json` lo registra como `modo_visual: oscuro_intermedio` (brillo 0.365 / contraste 0.22) y aun así lo aprueba.
3. **Un solo decorado para 16 beats.** Todos los beats construyen `construirMundoMesa` (`utileria/mesa.js`): la misma cocina y los mismos dos comensales con la misma pose; solo cambia el zoom de cámara. No hay variedad de planos ni metáforas visuales; los conceptos (estómago, cerebro, hormonas, barras del estudio) son stickers planos de 26–34 px puestos encima del personaje, tapándole la cara (beats 2, 3, 7, 8, 10).
4. **Jerarquía y legibilidad rotas.** Rótulos de 26–34 px en un frame de 720×1280 (deberían ser ≥44–54 px); texto oscuro sobre fondo rojo oscuro («HORMONAS», beat 3); etiquetas que se pisan entre sí o con el cuerpo («HAMBRe OTRA VEZ», «RECUERDO DÉBIL», beats 7 y 8); el subtítulo karaoke con borde negro grueso tapa la acción.
5. **Frame 0 flojo.** La portada es la cocina quieta con una etiqueta amarilla «7 MINUTOS» de bajo contraste; no se lee el conflicto del gancho sin audio.
6. **Ritmo en rojo.** `salida/comer_rapido_saciedad/ritmo_visual.json` (generado después del render): `ok: false`, 27 fallos — 0 cambios en los primeros 3 s, 0 planos por beat (se exigen 2–4 con `componerEscenaCine`), tramos de hasta 7.5 s sin nada nuevo. La compuerta actual bloquearía este render.

## Lo que se conserva

- `guion.json` / `borrador_guion.md`: 16 beats, 353 palabras, 175.5 WPM, gancho y arco aprobados (`retencion_engagement` 100/100).
- Voz Qwen3-TTS, anclas de palabras y SFX: `qa_guion_audio.json` aprobado 5/5 y `mezcla_pro.wav` a −14.2 LUFS / −1.8 dBTP. No hace falta re-sintetizar voz.
- `fuentes.md`, `publicacion.md` y el comentario fijado.

## Plan propuesto: rehecer la Estación 3 en `papel2d`

1. Snapshot del proyecto antes de tocar nada.
2. `guion_visual.md` con tabla de micro-planos (PG/PM/POV/PR) y Prueba del Mudo.
3. `proyecto.json` → `modo: papel2d`, `perfil: stupy_doo`, `tema: editorial_crema`, `postproceso: ninguno`.
4. `utileria/` nueva: personajes/props SVG con volumen cel-shading, escenarios por tramo (no una sola cocina), atmósferas por emoción, DoF.
5. Beats con 2–4 planos (`componerEscenaCine`), 3 fases (entrada → golpe → consecuencia viva), paleta clara por acto, titulares ≥44 px, sin solapes, portada limpia con `entra: null`.
6. Compuerta de styleframes (beats 1–5) para aprobación antes de animar; luego tandas 6–10 y 11–16 con `ver:beats` y visión.
7. `ritmo` en verde → QA → render en Colab T4 (previa autorización) → regenerar hoja de contacto y exportes.
