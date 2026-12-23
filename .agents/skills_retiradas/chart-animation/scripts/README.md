# `scripts/` — utilidades auxiliares (opcionales)

En **VIDEOCODE**, la verificación oficial usa los comandos nativos del proyecto (sin Remotion ni Manim):

```bash
npm run pre:vuelo -- --proyecto=<id>
npm run lint:beats -- --proyecto=<id>
npm run ver:beats -- --proyecto=<id> --beats=1..N   # hoja de styleframes + detector de congelamiento
npm run preview -- --proyecto=<id>                  # hoja de contactos del proyecto
npm run qa -- --proyecto=<id>
npm run render:colab -- --proyecto=<id>             # render final en GPU T4 de Google Colab
npm run auditar:video -- --proyecto=<id>            # hoja_contacto + flashes + similitud + contraste WCAG
npm run colab:apagar
```

Los scripts `.sh` de esta carpeta (`seek-shot.sh`, `contact-sheet.sh`, `probe-mp4.sh`) se conservan únicamente como utilidades locales POSIX opcionales para inspección rápida con `ffmpeg` / `ffprobe` o HTML aislado. Para cualquier proyecto VIDEOCODE, prefiere siempre `npm run ver:beats`, `npm run hoja:contacto` y `npm run auditar:video`.
