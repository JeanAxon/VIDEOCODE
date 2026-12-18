# Plan de Beats — `dinero_banco_fallecido`

> **VIGENTE (2026-11-30): la dirección de arte está en `direccion_arte_v2.md` (concepto TURNO). Reemplaza el "Concepto visual" y la tabla de intención por beat de este archivo. Guion, audio, duración y reglas de calidad siguen vigentes. La PALETA GENERAL también se redefinió en `direccion_arte_v2.md` (sección "Paleta v2.1"): los colores amarillo/azul de Pichincha de la sección de abajo aplican SOLO a la tarjeta de cuenta.**

**Título:** ¿Qué pasa con tu dinero del banco cuando mueres? Tu familia no siempre cobra primero
**Formato:** short vertical `720×1280`, `30 fps`, 27 beats (~165 s; mínimo exigido por el autor: 150 s), ~526 palabras. Modo A claro (`FORMULA_STUPY_DOO.md` + `reglas/ESTILO.md`): brillo 0.55–0.75, contraste ≤ 0.25, NUNCA la zona 0.40–0.50.
**Audiencia:** ecuatorianos, pero debe entenderse en México, resto de Latinoamérica y EE. UU. Ejemplo central = cuenta estilo Banco Pichincha.

## Paleta (colores de Banco Pichincha, pedidos por el autor)

Amarillo, azul, negro y blanco. Valores aproximados; ajustar para cumplir brillo/contraste del Modo A:

| Rol | Hex orientativo |
|---|---|
| Fondo principal | blanco / crema mate `#F4F1E6` (sin gris intermedio) |
| Amarillo (protagonista: saldo, monedas, titulares clave) | `#FFD600` |
| Azul (UI de la cuenta, candado, flechas técnicas) | `#1F4E9C` |
| Tinta de contornos y texto | `#141414` |
| Blanco (tarjetas, callouts) | `#FFFFFF` |
| Rojo de alerta (solo bloqueo, deudas, error; uso mínimo) | `#E5392E` |

## Concepto visual

Un **diorama 3D toon** con una **tarjeta/pantalla de cuenta bancaria** estilo app (inspirada en Banco Pichincha) como protagonista. Elementos recurrentes:

- Saldo grande en amarillo (`$12.000`) que cambia según la acción (bloqueo, descuento de deudas, viaje al Estado).
- Candado azul que cae sobre la cuenta (beat 5).
- Una **fila / "lista de cobro"** donde la familia NO va primero (beats 1, 11): deudas e impuesto antes que los herederos.
- Notaría con sello (beats 9, 20), documentos que vuelan a la mesa.
- Reloj/calendario que pasa hojas de 5 y 10 años (beats 14–15).
- Bóveda azul con letrero "ESTADO" a la que viaja el saldo (beat 16).
- Mapa simple con pines México / EE. UU. / Latinoamérica (beats 22–25).

**Logos de bancos (decisión del autor, 2026-11-30): SÍ se incluyen.** Bancos: Pichincha, Guayaquil, BBVA, Banorte, Banamex. El autor colocará los archivos en `proyectos/dinero_banco_fallecido/assets/logos/` (`pichincha`, `guayaquil`, `bbva`, `banorte`, `banamex`; PNG con fondo transparente o SVG). Cargarlos como textura/imagen desde esa carpeta. Si un archivo aún no existe, usar un marcador con el nombre del banco en texto y dejar el punto anotado en el tablero. No modificar, recolorear ni deformar los logos; mostrarlos solo para identificar al banco que se menciona. Agregar al final (beat 27) una línea discreta: "Marcas de sus respectivos dueños; video informativo".

## Intención visual por beat (los agentes completan cámara, guías y utilería)

| Beat | Movimiento | Intención visual |
|---|---|---|
| 01 | M0 Gancho | Cuenta con saldo; fila de cobro con la silueta de la familia NO en primer lugar. Titular fuerte. |
| 02 | M1 Giro | El banco (edificio) levanta las manos "no me lo quedo"; sombra de una bóveda misteriosa con "?" |
| 03 | M2 | Tarjeta de cuenta "Banco Pichincha — Don Carlos — $12.000", etiqueta "EJEMPLO FICTICIO" |
| 04 | M2 | Familia en cajero con tarjeta y clave |
| 05 | M2 | Candado azul cae sobre la cuenta; saldo se congela; papel "faltan documentos" |
| 06 | M2 | Tarjeta con sello rojo "herencia"; todos los herederos alrededor |
| 07 | M2 | Silueta hijo/cónyuge/hermano con "?"; el banco pide documento de heredero |
| 08 | M3 | Tres documentos (partida, cédulas, carta con varias firmas), marcador "hasta $1.500" |
| 09 | M3 | Escritura de posesión efectiva con sello de notaría + comprobante de impuesto a la herencia |
| 10 | M3 | Comparativa: Pichincha $1.500 vs Banco Guayaquil $500 (barras simples) |
| 11 | M3 | Agencia en persona; fila de cobro: deudas primero, luego herederos |
| 12 | M3 | Cuenta olvidada acumulando polvo/telarañas; signo de pregunta sobre el banco |
| 13 | M3 | Banco con prohibido ("no puede pasar a utilidades"), saldo intacto |
| 14 | M4 | Calendario pasando hojas; la cuenta se aclara/desvanece |
| 15 | M4 | Dos relojes: 5 años (saldo pequeño = cuarto de sueldo) y 10 años (saldo mayor) |
| 16 | M4 | Saldo viaja en arco a bóveda azul "ESTADO / Cuenta Única del Tesoro"; la familia mira vacía |
| 17 | M5 | Checklist 1: partida de defunción (Registro Civil) |
| 18 | M5 | Checklist 2: lupa sobre bancos, certificación de saldos |
| 19 | M5 | Checklist 3: varias manos firmando la misma carta |
| 20 | M5 | Checklist 4: notario con sello, límite $1.500 |
| 21 | M5 | Checklist 5: reloj de arena; "pocos días" vs "meses" |
| 22 | M5 | Pin México; tarjetas BBVA / Banorte / Banamex con casilla "beneficiarios" |
| 23 | M5 | Beneficiario cobra directo (sin juicio); lupa CONDUSEF |
| 24 | M5 | Pin EE. UU.; etiqueta POD; certificado de defunción + ID |
| 25 | M6 | Mapa Latinoamérica; lupa sobre página del banco "fallecimiento del titular" |
| 26 | M6 | Lista de bancos que alguien entrega a la familia (regalo) |
| 27 | M6 Aterrizaje | Pantalla limpia: "Informativo — consulta a un notario o abogado"; CTA compartir. Música baja, fade 1.2 s |

## Reglas de calidad a cumplir (resumen)

- Fórmula Stupy Doo: ≥ 85/100; WPM 175–208; pausa máxima ≤ 0.62 s; gancho (beat 1) 3.2–6.9 s; SFX/min 36.8–66.4 (objetivo ~48), con crescendo 60–90 % y aterrizaje 90–100 %.
- Zona segura Shorts: titular HUD solo en el tercio superior, sin texto en el tercio inferior ni borde derecho.
- Ningún plano estático > 2 s; no repetir encuadre > 2 beats; arrancar cada flecha/guía y matarla dentro de su beat.
- Sin `Date.now()`, `performance.now()` ni `Math.random()` en animaciones.
- Logos de bancos permitidos solo desde `assets/logos/`, sin alterarlos, con el aviso de marcas en el beat 27.
- Todos los datos legales deben coincidir con `fuentes.md`.
