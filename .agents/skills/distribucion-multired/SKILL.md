---
name: distribucion-multired
description: Genera el paquete de publicación multired (Facebook Reels, TikTok, YouTube Shorts, Instagram Reels), el comentario fijado del minuto 1, el aviso legal en descripción y piezas derivadas de texto/carrusel a partir de un proyecto de VIDEOCODE, respetando el calendario editorial de 1 publicación por día. Úsala antes o después del render final de un video.
---

# Distribución Multired — VIDEOCODE

Convierte un proyecto listo (`proyectos/<id>/`) en un paquete completo de publicación (`proyectos/<id>/publicacion.md`) adaptado a cada red, sin inventar cifras y respetando la voz del canal (`voz-canal`) y el calendario editorial (máximo 1 Reel/día).

## 1. Paso 1 sin gastar tokens: generar borrador base desde el proyecto

Ejecuta siempre primero el CLI oficial para extraer automáticamente los metadatos reales (`proyecto.json`, `guion.json`, `audio_tiempos.json` y fecha en `salida/_calendario_publicacion.json`):

```bash
npm run paquete:publicacion -- --proyecto=<id>
```

Opciones útiles:
- `--fecha=YYYY-MM-DD`: verifica o muestra la fecha objetivo frente al calendario editorial (1 publicación/día).
- `--forzar`: sobrescribe `proyectos/<id>/publicacion.md` si ya existía.
- `--forzar-qa`: genera el paquete aunque no se supere la compuerta `qaPublicacion`; queda registrado en `salida/_agente/forzados.jsonl`.

**Compuerta `qaPublicacion` (reglas/limites_duros.json):** antes de escribir el paquete, el CLI exige `salida/<id>/qa_resultados.json` en modo `completo`, `estado_general` en `aprobado` o `alerta` (alerta sin fallos no bloquea) y las reglas críticas `saturacion_visual` y `contraste_visual` presentes y sin `fallo`. Si no se supera, sale con código 1, lista los motivos y **no escribe** `publicacion.md`.

Si el proyecto aún no tiene fecha asignada en el calendario, planifícalo antes de publicar:

```bash
npm run calendario -- --planificar=<id> --fecha=YYYY-MM-DD
```

## 2. Paso 2: afinar cada red con `voz-canal`

Edita `proyectos/<id>/publicacion.md` manteniendo **una sola idea central** y cero cifras inventadas. Adapta el formato a lo que premia cada plataforma:

### Facebook Reels (prioridad principal de VIDEOCODE)
- **Copy:** 2–3 líneas directas con el gancho cotidiano + promesa real (sin spam de hashtags: máx. 3–4 relevantes).
- **Aviso legal:** al final de la descripción, separado por una línea en blanco (`descripcionPublicacion.avisoLegal`).
- **Comentario fijado (minuto 1 — obligatorio):** 1–2 líneas que activen respuesta real (brecha por país, dilema A vs B o experiencia familiar). Nunca «¿qué opinas?».
- **Portada:** confirmar que `frame_0.png` muestre el titular y el héroe limpios (sin iris negro).

### TikTok
- **Copy:** 1–2 líneas ultra directas con palabra clave buscable (SEO de TikTok) + 3–5 hashtags específicos del tema (evitar `#fyp`/`#viral` genéricos).
- **Comentario fijado:** refuerza el dilema o una aclaración práctica corta que invite a debatir.

### YouTube Shorts
- **Título (≤ 70 caracteres ideal, máx. 100):** claro, buscable y con contraste concreto; sin relleno.
- **Descripción:** promesa + 2–3 bullets con el dato/acción clave del video + aviso legal al final + 2–3 hashtags.
- **Comentario fijado:** pregunta práctica o seguimiento que invite a guardar/volver.

### Instagram Reels
- **Copy:** gancho fuerte en la primera línea (antes del «más…») + micro-resumen escaneable de 2–3 puntos + motivo para enviarlo por DM a familia/pareja + aviso legal + 3–5 hashtags de nicho.

## 3. Paso 3: piezas derivadas (reutilización multiformato)

Desde el mismo `guion.json` (sin inventar datos nuevos), incluye en `proyectos/<id>/publicacion.md`:
1. **Post corto de texto (Facebook / Threads / X):** gancho en 1 frase + mecanismo en 3 líneas cortas + cierre con dilema.
2. **Esqueleto de carrusel (5–6 láminas):** Portada (gancho), Problema (Beat 01–02), Mecanismo (tramo medio), Qué hacer (acción concreta) y Cierre compartible.

## 4. Reglas obligatorias antes de publicar

1. **Cadencia estricta:** máximo **1 Reel/día** (`npm run calendario -- --listar`). Subir varios el mismo día canibaliza el alcance.
2. **Compuertas:** no publiques si falta `qa_guion_audio.json`, `qa_resultados.json` o la escucha humana final de `mezcla_pro.wav`, ni si hay fallos. Con alertas sí se publica, pero **siempre se indican**: enuméralas (regla y motivo) en tu respuesta al usuario y en una sección `## Alertas de QA` al final de `publicacion.md`, fuera de los copys.
3. **Ubicación estricta:** el paquete se guarda siempre dentro del proyecto en `proyectos/<id>/publicacion.md` (nunca suelto en la raíz ni en carpetas externas).
4. **Cero promesas falsas:** cada dato del copy debe existir textualmente en `guion.json` o `proyecto.json`.

## Créditos de sonido

Si existe `salida/<id>/creditos_sonido.txt`, copia su contenido al final de la descripción de cada red: son sonidos con licencia CC BY y nombrar al autor es obligatorio.
