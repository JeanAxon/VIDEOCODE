# Captura segura del render 2D (mediciones del 2026-12-24)

`"capturaSegura": true` en `proyecto.json`. Colab T4 (2 CPU), 1080×1920, 2 procesos, `trueno_cuenta_segundos`.
Muestra: fotogramas 5-30, 58-97, 518-540 y, a la vez, 573-661 (178). "Malas" = alguna zona muy distinta de una
referencia tomada con un solo proceso, sin prisa, en PNG y con doble foto.

| Variante | Imágenes/s | Malas |
|---|---|---|
| Playwright, GPU, 1 foto (sin captura segura) | 5,8 | 16 |
| Playwright, composición por CPU, 1 foto | 1,6 | 36 |
| Playwright, composición por CPU, 2 fotos (captura segura anterior, video completo) | 1,2 | 0 |
| Chromium completo, escala nativa, CPU, 2 fotos (muestra de 60) | 1,1 | 0 |
| Chromium completo, escala nativa, GPU, 2 fotos | 6,7 | 74 |
| headless-shell, escala nativa, GPU, 1 foto | 11,2 | 0 |
| headless-shell, escala nativa, GPU, 2 fotos | 6,5 | 0 |
| headless-shell, igual, 2 fotos en PNG | < 1,8 (cortada a los 100 s) | — |
| headless-shell, igual, 3 procesos / 4 procesos | 7,4 / 6,8 | 0 / 0 |
| headless-shell, igual, 2 procesos con un navegador cada uno | 8,2 | 0 |
| headless-shell con `beginFrame`, 2 navegadores (muestra de 60) | 7,0 | 0 |
| headless-shell, 2 fotos con repintado, un navegador | 6,3 | 0 |
| **Elegida: lo anterior con un navegador por proceso, video completo, 2 veces** | **4,6 y 4,8** | **0 y 0 de 1.146** |

El video completo pasó de 986 s a 257 y 246 s. Va más lento que la muestra porque además codifica el MP4.

## Por qué cambiaba la primera foto

La página se abría a escala 1,5 emulada. `pagina.screenshot` pasaba la superficie de 720×1280 a 1080×1920 en cada
foto y Chrome repintaba todas las baldosas; a veces la foto salía antes de acabar, con baldosas negras o de otro sitio.
Con la escala nativa (`--force-device-scale-factor`) y la foto pedida por CDP, la superficie no cambia de tamaño.

## Qué no tocar

- **El Chromium completo con GPU sigue dañando** aunque la escala sea nativa. Si falta `chrome-headless-shell`, el
  render usa Chromium completo por CPU, que es lento pero limpio.
- **Dos fotos seguidas sin repintar no prueban nada por CDP**: con Chromium completo salieron iguales en los 74
  fotogramas malos. Por eso se repinta entre ambas.
- La GPU redondea distinto al repintar (hasta 5 niveles de 255). `scripts/comparar_fotos.mjs` tolera 8.
- Una foto sin `--force-device-scale-factor` sale a 720×1280: el render se detiene si la medida no es la pedida.
- Última red: `npm run auditar:fotogramas` revisa el MP4. No ve daños que duren más de 3 fotogramas seguidos ni
  todos los cuadros pequeños en zonas muy oscuras; en el video dañado real marcó 134 fotogramas y en el limpio, 0.
