---
name: catalogo-video-skills
description: Busca localmente en el catálogo curado de 710 skills abiertas de video (awesome-claude-video-skills) por categoría, palabra clave o estrellas sin gastar búsquedas web.
---

# Catálogo local de Video Skills (`awesome-claude-video-skills`)

El catálogo completo (710 repositorios y skills clasificadas en 10 categorías) vive en `reglas/catalogo_video_skills.json`.

## Uso rápido desde CLI
```bash
# Ver categorías disponibles y top general
npm run skills:buscar -- --top=15

# Filtrar por categoría (explainer, motion, shorts, story, editing, promo, general, craft, avatar, music)
npm run skills:buscar -- --categoria=explainer --top=12

# Buscar por palabra clave (ej. blender, manim, 3d, subtitle, typography, paper)
npm run skills:buscar -- --texto=manim --top=10

# Solo las skills locales de este repo (.agents/skills): con --texto también aparecen
# como [local] al final de cualquier búsqueda por palabra clave
npm run skills:buscar -- --locales
npm run skills:buscar -- --locales --texto=guion
```

## Criterio de curación en VIDEOCODE
- **Nunca** instales repositorios masivos sin auditar: VIDEOCODE ya cubre TTS (`Qwen3-TTS`), alineación (`faster_whisper`), mezcla (`mezcla_pro`) y render HTML/Canvas/Three.js.
- Prioriza únicamente skills que aporten **dirección visual, curvas de animación, gráficos vectoriales/Manim, shaders Three.js o flujos 3D en Blender**.
