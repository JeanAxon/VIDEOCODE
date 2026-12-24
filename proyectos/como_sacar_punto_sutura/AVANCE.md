# Avance — como_sacar_punto_sutura

## Referencia original
- URL: https://www.facebook.com/reel/1711005394004661 ("How One Tiny Snip Slides a Stitch Out of Your Knee", DeepLook, ~29.8 s, animación 3D médica/anatómica de corte transversal de piel, sutura azul, tijeras y pinzas).
- Carpeta local: `Referencias/fb_reel_1711005394004661/`

## Decisiones del dueño
- **2026-12-23 · Estación A (Guion):** Solicitó extender el guion original con pura información clínica útil hasta superar 1:30. **Aprobado** el guion de 13 beats (~104.8 s, 298 palabras, perfil `stupy_doo`) en `guion.json`.
- **2026-12-23 · Estación B0 (Estilo):** El dueño eligió **`3D anatómico con rótulos`** (`anatomico_3d`: `3d_procedural` + `3d_con_rotulos_2d`), fiel al corte transversal 3D de DeepLook con rótulos 2D claros. *(Nota: pendiente que el dueño selle `npm run estilo:elegir -- --proyecto=como_sacar_punto_sutura --propuesta=anatomico_3d` en su terminal interactiva antes de `npm run cerrar`).*
- **2026-12-23 · Estación B (Dirección y Storyboard):** El dueño aprobó el storyboard (`direccion.md`, `storyboard.md`) y las 6 piezas 3D + rótulos 2D (`piel_corte`, `lazo_azul`, `instrumental`, `biologia_fx`, `rodilla_completa`, `rotulos_2d`), y confirmó representar «pus» en Beat 13 de forma anatómica estilizada/sutil.
- **2026-12-23 · Estación D — Tanda 1 (Beats 01–06):** El dueño aprobó los styleframes 3D detallados (`ver_beats.png`, riqueza 100, variedad 0.902) y autorizó pasar a construir Tanda 2 (Beats 07–13) con el mismo nivel de detalle 3D.
- **2026-12-23 · Estación D — Cambio a Plano Secuencia 3D Continuo:** Al revisar Tanda 2, el dueño pidió pasar **todo el video (Beats 01–13) a un verdadero plano secuencia 3D continuo** (un solo consultorio + paciente 3D completo armado correctamente siguiendo los precedentes anatómicos de `video-3d-procedural-remotion` / `@libreria/estudio3d`, con cámara viajando continuamente sin cortes bruscos y *cutaway* in situ en la rodilla). Sin cambios al guion ni al audio.
- **2026-12-23 · Compuerta de Styleframes Aprobada (Beats 01–13):** El dueño aprobó ambas hojas de contacto del plano secuencia 3D continuo (`ver_beats_tanda1.png` y `ver_beats_tanda2.png`) y autorizó continuar con el cierre y render en Google Colab T4.
- **2026-12-23 · Cierre y Render Final (`npm run cerrar`):** **LISTO** en intento 1 (99.6 s, 1080×1920, todas las auditorías previas y post-render en verde: `pre_vuelo`, `contraste`, `ver_beats`, `mezcla`, `preview`, `qa` 35/35, `ritmo`, `render`, `estetica`, `auditar_video`, `mezcla_final`, `audio` y `colab apagado`). Video final: `salida/como_sacar_punto_sutura/como_sacar_punto_sutura.mp4`. Pendiente revisión visual/escucha del dueño y Estación E (Publicación).
