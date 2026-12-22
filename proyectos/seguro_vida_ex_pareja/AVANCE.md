# Entrega final — `seguro_vida_ex_pareja` («El seguro de vida que cobra tu ex»)

- **Fecha:** 2026-12-20
- **Carpeta del proyecto:** `/home/jean/Escritorio/VIDEOCODE/proyectos/seguro_vida_ex_pareja/`
- **Estado:** **COMPLETADO Y RENDERIZADO (`seguro_vida_ex_pareja.mp4`, `2m 39s` / `159.000 s`, `4,770 frames`, `720×1280`, `30 fps`, `50.42 MB`, con `mezcla_pro.wav` a `-14.2 LUFS`).**
- **Video final:** `/home/jean/Escritorio/VIDEOCODE/salida/seguro_vida_ex_pareja/seguro_vida_ex_pareja.mp4`
- **Audio masterizado:** `/home/jean/Escritorio/VIDEOCODE/salida/seguro_vida_ex_pareja/mezcla_pro.wav`
- **Gasto acumulado registrado:** `434,537` tokens (ver `salida/seguro_vida_ex_pareja/gasto_tokens.md`).

## Ajustes finales aplicados tras revisión del gancho
- **Subtítulos (`palabra_sola`):** una sola palabra a la vez (`Bricolage Grotesque` 800, trazo oscuro limpio, sin barra de cristal ni píldora deslizante) en `libreria/papel2d/texto2d.js` e `index.html`.
- **Rig de brazos corregido:** topes anatómicos de hombro/codo y sentido natural del antebrazo en `utileria/personajeComicArticulado.js` y beats `01, 02, 03, 05, 10, 11, 13, 19, 20`.
- **Limpieza de letreros erráticos:** eliminados los recuadros que cruzaban la pantalla en Beat 04 (`NUEVA BODA` / `2 HIJOS`), detenidos los rebotes infinitos en sellos/tarjetas (`19, 20`) y despejada la póliza macro en Beat 01.
- **Auditoría visual post-corrección:** `100/100` riqueza, `0.955` variedad, `0` beats congelados, `0` desbordes DOM.

## Mejoras cinematográficas aplicadas en los 20 beats (Planos Secuencia + Cortes reales de plano)
- **Beat 01 (`TU EX COBRA TODO`):** **Toma 1 (Plano Secuencia)** protagonista sosteniendo acta de boda y testamento que se tachan y caen con gravedad → **Corte a Toma 2 (Plano Detalle Macro oblicuo)** sobre la póliza donde un trazo rojo encierra en vivo `EX PAREJA`.
- **Beat 02 (`LA ASEGURADORA`):** **Toma 1 (Plano Secuencia General)** esposa llegando con el acta → **Corte a Toma 2 (Plano Cenital / Top-Down)** vista desde arriba del escritorio con acta, teclado y pantalla cargando a rojo → **Corte a Toma 3 (Primer Plano / Contraplano)** rostro de la asesora iluminado en rojo quedándose helada.
- **Beat 03 (`OTRO NOMBRE`):** **Toma 1 (Contraplano asesora)** hablando preocupada → **Corte a Toma 2 (Plano Secuencia Detalle)** cheque `$100,000` saliendo del sobre y círculo rojo encerrando `EX NOVIA (HACE 12 AÑOS)` → **Corte a Toma 3 (Primer Plano emocional)** esposa en shock absoluto.
- **Beat 04 (`LA HOJA OLVIDADA`):** **Plano Secuencia con permanencia de objeto**: la hoja del Año 1 se firma en vivo y permanece fija al centro mientras pasan 12 años (`NUEVA BODA`, `2 HIJOS`).
- **Beat 05 (`DE QUIÉN ES CULPA`):** **Toma 1 (Plano Secuencia General)** balanza oscilando entre ambos → **Corte a Toma 2 (Contraplano Ex)** feliz con cheque `$100K` → **Corte a Toma 3 (Contraplano Él)** en shock.
- **Beat 06–09 (Planos Secuencia continuos):** choque físico acta vs póliza ([beat_06.js](beats/beat_06.js)), carril exprés del cheque esquivando la barrera del testamento ([beat_07.js](beats/beat_07.js)), *whip-pan* de 3 puertas metálicas ([beat_08.js](beats/beat_08.js)) y recorrido continuo de cámara por las 4 pólizas girando ([beat_09.js](beats/beat_09.js)).
- **Beat 10 (`HIJO MENOR`):** **Toma 1 (Plano Secuencia)** entrega del cheque al niño → **Corte a Toma 2 (Plano Contrapicado)** cheque gigante cayendo pesado con `BLOQUEADO PARA MENORES`.
- **Beat 11 (`DINERO CONGELADO`):** **Toma 1 (Plano Secuencia)** jaula de hielo + mazo judicial → **Corte a Toma 2 (Primer Plano)** la ex pareja girando la llave dorada frente a cámara.
- **Beat 12 (`CASILLA EN BLANCO`):** lupa recorre casilla vacía → mazo + 4 expedientes apilándose.
- **Beat 13 (`GASTOS NO ESPERAN`):** **Toma 1 (Plano Secuencia)** reloj gigante girando rápido + recibos cayendo → **Corte a Toma 2 (Plano Medio tenso)** confrontación familiar señalándose.
- **Beat 14 (`CINCO MINUTOS`):** barra de `30 AÑOS DE ESFUERZO` se llena en verde y se vacía de golpe hacia `PERSONA EQUIVOCADA` junto a un cronómetro de `5 MIN` corriendo.
- **Beat 15–18 (Los 3 pasos + regla):** pluma dorada palomeando en vivo los 4 renglones (`stroke-dashoffset`) → cuño de goma baja y estampa `ACTUALIZADO` en tinta verde + activa `BENEFICIARIO SUSTITUTO` → billetes fluyendo a través del escudo `FIDEICOMISO` directo a `TUS HIJOS` → brújula/ruleta de vida girando hacia `BODA`, `DIVORCIO`, `NUEVO EMPLEO` y `NUEVO HIJO`.
- **Beat 19–20:** pareja articulada lanzando/recibiendo avión de compartir y cierre ritual cálido presentando los 3 pasos.

## Validación sin GPU (`npm run pre:vuelo`)
- **0** errores de sintaxis · **0** imports rotos · **0** JSON inválidos · **0** fallos de `lint_beats`.

## Mejoras Fintech / Vidrio Líquido y tipografía moderna integradas (actualización VIDEOCODE)
- **Tipografía editorial local (`Outfit` + `Plus Jakarta Sans`):** cargada desde `/libreria/fuentes/` en `index.html` y aplicada a todos los documentos, cheques y tarjetas en `utileria/escenaComicPro.js`.
- **Notificaciones Vidrio Líquido (`crearNotificacionVidrioDOM` de `@libreria/estudioFintech.js`):** integradas en zona segura sobre los subtítulos en los Beats 02 (`SISTEMA DE PÓLIZAS · ALERTA`), 03 (`ASEGURADORA · $100,000`), 11 (`CONTROL JUDICIAL · BLOQUEO`) y 16 (`CONFIRMACIÓN DIGITAL · 100% OK`).
- **Nuevos SFX Fintech (`libreria/audio/sfx/`):** `vidrio_notificacion`, `vidrio_toque`, `vuelo_whoosh_fintech`, `metal_abanico` y `holograma_impacto` sincronizados en `guion.json`.
- **Nuevas funciones de movimiento (`@motor/camaraPlanos.js`):** integradas `calcularActitudOrganica` (respiración orgánica y balanceo sutil de cámara en mano) + `impulsoAmortiguado` (rebote físico amortiguado en cada golpe/`tBomba`) directamente en `montarCamaraBeat` y activas en los 14 beats de cámara cinematográfica.
- **Nota sobre módulos 3D nuevos (`vfxMovimiento.js`, `estudioFintech.js` 3D):** se dejaron reservados para proyectos 3D/híbridos puros; en este video narrativo 2D se integró exactamente lo que eleva el valor de producción sin saturar ni romper el estilo Novela Gráfica.

## Antes de publicar en Facebook
- **Escucha humana final obligatoria** de `seguro_vida_ex_pareja.mp4` / `mezcla_pro.wav` para validar pronunciación, ritmo y niveles antes de subir.
