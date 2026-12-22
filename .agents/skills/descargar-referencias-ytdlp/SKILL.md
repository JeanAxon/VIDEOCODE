---
name: descargar-referencias-ytdlp
description: Descarga videos, audios y metadatos de referencia (YouTube, Facebook Reels, TikTok, Instagram) con yt-dlp hacia Referencias/<nombre>/ y actualiza el índice de referencias de VIDEOCODE sin gastar tokens.
---

# Descargar referencias con `yt-dlp` en VIDEOCODE

Usa siempre el comando CLI oficial del proyecto en lugar de invocar `yt-dlp` suelto:

```bash
npm run descargar:referencia -- --url="https://..." --nombre="canal_tema"
```

## Opciones útiles
- `--calidad=720` o `--calidad=1080` (por defecto `1080`): limita altura máxima del MP4.
- `--solo-audio`: descarga únicamente el audio en formato `WAV` sin video.
- `--sin-wav`: omite la extracción automática de `audio.wav` (48 kHz PCM) desde el MP4.
- `--sin-indice`: omite regenerar `salida/_agente/referencias_indice.json` al terminar.

## Qué genera automáticamente
1. `Referencias/<nombre>/video.mp4`
2. `Referencias/<nombre>/video.info.json` (título, vistas, likes, duración, descripción)
3. `Referencias/<nombre>/video.jpg` (miniatura)
4. `Referencias/<nombre>/audio.wav` (listo para transcripción o análisis de ritmo/LUFS)
5. Actualiza `salida/_agente/referencias_indice.json` (`npm run referencias:indice`).

## Regla de tokens
No envíes videos crudos ni frames sueltos al contexto de otros agentes; consulta primero `salida/_agente/referencias_indice.json` y extrae solo las muestras necesarias.
