# Guion y Guion Visual — `cosas_de_antes` (40 s · 5 beats · 720×1280 @ 30 fps)

**Estilo visual:** Minimalista, fondo oscuro #111111. Texto grande HUD. Gráficos simples 3D con animaciones dinámicas, cambios de plano cada beat, zoom y rotación. Corte seco final.

---

## Beat 01 — ES MENTIRA (0:00–0:03, 3 s)
- **Locución:** "Es mentira que las cosas de antes duraban más. Solo caíste en una trampa mental."
- **Plano:** Frontal centrado, zoom 0.9 → 1.15 con easeOutCubic.
- **Visual:** Fondo oscuro. Texto rojo **ES MENTIRA** pop con escala 0.6→1.0 en 0.1 s, micro-pulso continuo. Sin objetos 3D. Impacto seco (SFX pop_titulo).
- **SFX:** pop_titulo @0.04s.

## Beat 02 — LA LAVADORA (0:03–0:12, 9 s)
- **Locución:** "Todos conocemos la historia de la lavadora de tu abuela que lleva cuarenta años funcionando sin fallar. Y por eso crees que hoy fabrican pura basura."
- **Plano:** 3/4, cámara orbita de derecha (-x) a izquierda (+x) con zoom 1→1.05.
- **Visual:** Caja gris (lavadora) rota en Y (1.2 rad/s). Tambor cilíndrico gira rápido (6 rad/s) en Z simulando centrifugado. Contador HUD **N AÑOS** sube de 0 a 40 sincronizado con el tiempo del beat.
- **SFX:** pop_titulo @0.04s; whoosh_entrada @2s (cambio de plano); impacto_suave @4.5s.

## Beat 03 — EL 1% (0:12–0:25, 13 s)
- **Locución:** "El problema se llama sesgo del superviviente. No ves los millones de aparatos viejos que se dañaron al primer año porque llevan décadas en la basura. Solo ves el uno por ciento que sobrevivió."
- **Plano:** Cenital alto zoom 0.9 → 1.1, lenta aproximación.
- **Visual:** 100 esferas grises aparecen en cascada (0→2 s). A los 3 s colapsan: 99 desaparecen, queda 1 esfera blanca pulsante con anillo rojo giratorio (escala 0→1 en 0.4 s). Texto HUD alterna **100 PUNTOS** → **EL 1%**.
- **SFX:** click_ui en cascada (0–2 s); disco_drop @3s (colapso); alerta_ping @3.2s.

## Beat 04 — EL PRECIO (0:25–0:34, 9 s)
- **Locución:** "Además, esa lavadora de mil novecientos setenta costaba el equivalente a tres meses de sueldo actual. Hoy compras una por una fracción de ese precio, y si hoy pagaras lo mismo que en los setenta, también te duraría cuarenta años."
- **Plano:** Frontal con ligera deriva derecha, zoom 1→1.08.
- **Visual:** Barra/balanza gris inclina ±0.06 rad oscilando. 3 fajos verdes (1970) a la izquierda vs 1 fajo pequeño (hoy) a la derecha. HUD alterna **1970** (primeros 4.5 s) → **HOY**.
- **SFX:** clank_metal @0.04s (balanza); apriete_tuerca @4.5s (cambio de lado).

## Beat 05 — CALIDAD O PRECIO (0:34–0:40, 6 s)
- **Locución:** "La industria no empeoró... simplemente dejamos de querer pagar por cosas eternas. ¿Calidad o precio?"
- **Plano:** Frontal zoom 0.95 → 1.1 con easeOutCubic.
- **Visual:** Texto rojo **CALIDAD** (0–3 s) con pulso, luego **O PRECIO** (3–6 s). Corte seco al terminar la frase (sin fade) para facilitar bucle.
- **SFX:** pop_titulo @0.04s; whoosh_entrada @3s.