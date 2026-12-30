# Operación detallada: Colab, modos de producción, pruebas y versiones

> Referencia detallada extraída de `AGENTS.md` para mantener el contexto raíz compacto. Leer bajo demanda cuando se configure un video nuevo, pruebas, versiones o ejecución en Colab/local.

## 1. Google Colab T4 y permisos locales

- **Todo lo pesado va siempre a Colab:** voz, render, capturas, auditorías con navegador, mezcla, QA y exportes (`scripts/en_colab.mjs` sube lo que cambió y trae resultados; `npm run cerrar` corre entero en Colab).
- **Script propio con navegador o render:** `npm run colab:correr -- --proyecto=<id> -- node <script> <opciones>`. En código nuevo, el navegador se abre solo con `abrirNavegador()` de `scripts/equipo_local.mjs`.
- **Fotos mientras dibujas:** solo con `npm run fotos -- --proyecto=<id> --fotos="04:3.1,04:palabra,13:2..4x6"`. Pide de una vez todos los momentos; mira primero la `hoja` y abre completas solo las fotos que haya que juzgar (las piezas del banco, vistas y recortes siempre completas). Opciones: `--limpio`, `--recorte`, `--escala`, `--pagina=banco|muestras/<x>`, `--codigo`.
- **Colab ocupado = gráfica dedicada local sin preguntar** (permiso permanente del dueño, 2026-12-27; voz incluida). Si una orden se detiene y da `npm run permiso:local -- --colab-ocupado -- <orden>`, córrela y dilo al entregar. `npm run audio` no hace cola (déjala en Colab por el modelo grande; si sale en la PC, dilo al entregar).
- **Colab falla / sin GPU:** pregunta al dueño en el chat y, si acepta, corre `npm run permiso:local -- --confirmado-en-chat --motivo="<por qué no sirve Colab y cuánto cargará la PC>" -- <orden>` (vale solo para esa orden).
- **Solo gráfica dedicada NVIDIA en local:** la integrada está bloqueada siempre (`scripts/gpu_dedicada.mjs`). El Chromium de VIDEOCODE lleva candado (`npm run candado`); nunca lo quites ni uses el Chrome del dueño. Tras tocar el guardián, corre `npm run probar:candado`.
- **Paralelismo CPU:** la CPU es el cuello de botella (no la T4). Los scripts que recorren fotogramas usan `abrirProyecto()` y `repartir()` de `scripts/paginas_paralelas.mjs`, nunca un bucle con una sola página.
- **Copia local autorizada (Telegram):** `npm run telegram` comprime con NVIDIA videos >50 MB solo para enviarlos al teléfono.
- **Apagado:** al terminar, `npm run colab:apagar` (nunca apagues sesiones de otros proyectos).

## 2. Todo desde el chat (sin ventanas emergentes)

- `zenity` y `xdg-open` están desactivados. Toda pregunta, muestra, revisión o aprobación se hace únicamente en el chat.
- No preguntes lo que el dueño ya indicó o aprobó; regístralo directo:
  - `npm run paso:elegir -- --proyecto=<id> --paso=<paso|todos> --quien=<auto|manual> [--revisa=<auto|manual>]`
  - `npm run modo:elegir -- --proyecto=<id> --modo=<pesado|rapido|chat> [--estilo="<nombre>"]`
  - `npm run estilo:elegir -- --proyecto=<id> --estilo="<nombre>"`
  - `npm run revisar -- --proyecto=<id> --paso=<guion|voz|publicacion> --aprobar`
  - `npm run reparto:permitir -- --proyecto=<id> --estacion=<est> --motivo="..."`
- En un video nuevo en **Pesado** (`preguntarPasos: true` en `reglas/reparto.json`), antes de `guion`, `imagenes`, `voz` y `publicacion`, pregunta en el chat quién hace y quién revisa (`Manual` o `Automático`) si aún no lo indicó.
- Lo manual lo hace, lo ve y lo aprueba él (`npm run manual`); ningún agente trabaja ni aplican compuertas automáticas en ese paso.

## 3. Modos de producción (tres)

Si el dueño pide un video sin nombrar el modo, pregúntalo una sola vez con estas tres opciones:

- **Flash** (velocidad): única pregunta si no lo dijo: **¿3D o 2D?** (recomienda 3D). 3D → `vc-directo` en chat nuevo; 2D → `vc-auto`. Sin preguntas en medio hasta el MP4.
- **Pesado** (calidad): `vc-producir-video`, con reparto obligatorio por estación, muestras de estilo (`vc-estilo`) y compuertas (`reglas/COMPUERTAS.md`). Crea piezas y estilos nuevos para la biblioteca.
- **Automático**: elige el mejor para ese video y explica en una frase cuál y por qué antes de empezar:
  - Pesado si pide estilo nuevo, faltan piezas principales reutilizables (`npm run piezas:inventario -- --buscar=<x>`), requiere actuación/detalle que Flash no logra, o un error de contenido haría daño (salud, leyes, dinero).
  - Flash si las piezas existen, la idea se cuenta con pocas escenas o importa velocidad/lote (3D por defecto, 2D si es todo cifras, listas o esquemas).

### Mínimo de calidad (igual en los tres)
Datos verificados con fuente abierta; una historia con gancho en 3 s; textos legibles y caras sin tapar; nada flota, se atraviesa ni se congela; voz completa y entendible; controles propios del modo sin avisos graves; hojas o fotogramas del MP4 mirados a tamaño completo.

### Videos de prueba, versiones y marca
- **De prueba** (se combina con cualquier modo, sin mirar `npm run cola`, sin cupo/predicción/reparto ni publicación):
  - 3D: `npm run directo -- --proyecto=<id> --paso=nuevo --prueba --idea="..."`
  - 2D: `npm run auto -- --tema="..." --prueba`
  - Pesado/existente: `npm run prueba -- --proyecto=<id>`
  - Pasar a oficial solo si el dueño dice que le gusta: `npm run prueba -- --proyecto=<id> --oficial --confirmado-en-chat`.
  - Apartar a pruebas: `npm run cola -- --a-pruebas=<id> --confirmado-en-chat`.
- **Otra versión sin perder el original:** `npm run version:nueva -- --proyecto=<id> --nota="<qué corregir>"` (nunca copiar carpetas a mano).
- **Marca del dueño:** el motor la aplica automáticamente (`scripts/marca.mjs`); no dibujarla ni preguntarla. Cambiar solo si lo pide: `npm run marca -- --proyecto=<id> --modo=<objetos|agua|ambas|ninguna>`.
- **Voz y fondo por defecto (2026-12-29):** voz Stupy Doo (`narrador_principal`) y fondo Stupy Doo (`stupy_doo_audio_1_original`). Salen solos; no los preguntes ni escribas `musica.json` salvo petición explícita.
