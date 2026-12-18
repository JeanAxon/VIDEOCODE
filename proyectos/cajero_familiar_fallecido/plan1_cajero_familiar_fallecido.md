# TAREA ACOTADA — COMPUERTA 1 (`cajero_familiar_fallecido`)

Ejecuta únicamente la **Compuerta 1** del nuevo proyecto `cajero_familiar_fallecido` (perfil `stupy_doo`, estilo Papel 2D Cinético).
**NO** generes todavía la Fase 2 ni archivos de beats (`beat_XX.js`/`.html`), ni corras `esqueleto:beat`, `ver:beats`, `mezcla` ni `render`.

## 1. Archivos mínimos a inspeccionar primero (no escanees todo el repo)
1. `package.json` (nombres exactos de scripts npm para `pre:vuelo`, `audio`, `anclas:palabras`, `auditoria_qa`).
2. `reglas/limites_duros.json` (perfil `stupy_doo`, límites de palabras, duración, WPM, `sfx_por_beat`, `formula_curva_sfx_crescendo`, volumen de música).
3. `reglas/PLANTILLA_PLAN_MAESTRO.md` (solo para respetar la estructura exacta de encabezados de Fase 1 / Fase 2).
4. `proyectos/dinero_banco_quiebra/proyecto.json` y `proyectos/dinero_banco_quiebra/guion.json` (molde exacto de esquema, campos y configuración de Qwen3-TTS / `fondo_adictivo_v1`).
5. `libreria/audio/sfx/catalogo_sfx.json` (fuente única de los 76 WAV reales).

## 2. Reglas técnicas obligatorias
- **Idioma:** 100% español en rutas, claves, JSON y comentarios.
- **Encoding y shell (Windows):** Usa `npm.cmd` si PowerShell bloquea `npm.ps1`. **Nunca** escribas ni edites archivos con `Get-Content | Set-Content` (evitar mojibake UTF-8); escribe UTF-8 limpio.
- **Guion cerrado:** Copia el texto exacto de los 21 beats de la Fase 1 de abajo **sin modificar ninguna palabra** (preserva `formula_estructura_gancho`, `conectores_giro` = 1.86% y `cierre_ritual` con `"ya puedes"`).
- **Audio y música:**
  - Voz: Qwen3-TTS (`velocidadVoz` inicial ~1.08–1.12, siguiendo `dinero_banco_quiebra`). Si tras TTS el WPM queda fuera de `175–208` o la duración fuera de `136–177 s`, ajusta con `atempo` sin re-sintetizar TTS.
  - Música única oficial: `fondo_adictivo_v1` a `-10 dB` (si `reglas/limites_duros.json` impone otro techo duro, respeta el límite duro y repórtalo). Prohibido generar scripts de música local.
  - **Fuente única de duraciones:** `salida/cajero_familiar_fallecido/audio_tiempos.json`. Nunca sobrescribas `proyecto.json` desde audio.
- **Diseño de SFX en `guion.json`:**
  - Usa **exclusivamente** nombres/rutas reales presentes en `libreria/audio/sfx/catalogo_sfx.json`. Para los archivos dentro de `banco_cc0/`, incluye siempre la ruta relativa explícita (ej. `banco_cc0/boom_profundo_01`).
  - Liga cada SFX a un evento visual concreto de la columna *Acción visual clave* (no al texto narrado).
  - Cumple `sfx_por_beat` (`3.5–6.5`, apunta a ~4.3–5.0 de promedio) y `formula_curva_sfx_crescendo` según `reglas/limites_duros.json`.
  - Evita relleno artificial en escalera (espaciados uniformes repetitivos) y controla la repetición máxima permitida para que `pre:vuelo` pase en limpio.

## 3. Entregables de escritura en disco
1. Crear `proyectos/cajero_familiar_fallecido/PLAN_MAESTRO_cajero_familiar_fallecido.md` (o la ruta exacta que indique `reglas/PLANTILLA_PLAN_MAESTRO.md`) guardando íntegra la **Fase 1** de abajo y dejando una sección vacía `## Fase 2: Dirección Técnica (pendiente tras Compuerta 1)` al final para anexarla en el Paso 4.
2. Crear `proyectos/cajero_familiar_fallecido/proyecto.json` (perfil `stupy_doo`, `720x1280`, `30 fps`, música `fondo_adictivo_v1`, estilo Papel 2D Cinético).
3. Crear `proyectos/cajero_familiar_fallecido/guion.json` con los 21 beats exactos y sus eventos SFX validados contra `catalogo_sfx.json`.

## 4. Secuencia de comandos de Compuerta 1
Ejecuta en este orden y corrige únicamente lo necesario si alguna puerta falla:
1. `pre:vuelo` para `cajero_familiar_fallecido` (debe quedar en verde antes de lanzar TTS).
2. `audio` para `cajero_familiar_fallecido`.
3. `anclas:palabras` para `cajero_familiar_fallecido`.
4. `auditoria_qa` con `--solo-guion-audio` para `cajero_familiar_fallecido` (verifica que todas las puertas de guion, ritmo, WPM, SFX y audio pasen en verde).

## 5. Formato exacto de respuesta al terminar
Devuélveme **únicamente un resumen compacto** listo para pegar de vuelta en mi sesión de diseño de Fase 2:
1. **Estado de compuertas** (`pre:vuelo`, `audio`, `anclas:palabras`, `auditoria_qa --solo-guion-audio`): PASS/FAIL + métricas reales (palabras, duración total exacta en s, WPM real, `velocidadVoz`/`atempo` aplicado, promedio `sfx_por_beat`, estado de `formula_curva_sfx_crescendo`, volumen final de `fondo_adictivo_v1`).
2. **Tabla de tiempos reales** leída de `salida/cajero_familiar_fallecido/audio_tiempos.json`:
   `beat_id | inicio_s | fin_s | duracion_s | palabras | sfx_asignados (nombre@tiempo_rel_s)`
3. **Ruta exacta** donde quedó guardado `PLAN_MAESTRO_cajero_familiar_fallecido.md` y cualquier advertencia menor si existiera.

---

## FASE 1 APROBADA — `cajero_familiar_fallecido` (Guion y Línea Física)

- **Perfil:** `stupy_doo` · **Estilo:** Papel 2D Cinético (`@libreria/papel2d/index.js`, `entra: null` en `beat_01`)
- **Beats:** 21 · **Palabras:** 484 · **Conectores giro:** 9 (5 `"pero"`, 4 `"entonces"` = 1.86%) · **Cierre ritual:** `"ya puedes"` (`beat_21`) · **Resolución:** desde `beat_16` (75.0%)

| Beat | Titular | Pal. | Guion exacto (TTS) | Acción visual clave (Línea Física) |
|---|---|---|---|---|
| `beat_01` | `¿SACAR SU DINERO?` | 24 | Si sacas cinco mil dólares con la tarjeta de tu familiar recién fallecido, el cajero entrega el dinero, pero entonces activas una bomba legal. | Frame 0 limpio (`entra: null`): cajero expulsando billetes `$5,000` y tarjeta; pegatina bomba `¡TRAMPA!` salta y una mecha roja se enciende detrás del recibo. |
| `beat_02` | `EL GRAN MITO` | 25 | Mucha gente cree que si nadie avisa al banco, el sistema jamás se entera y ese efectivo sirve sin problema para pagar el funeral rápido. | Mano hace gesto de silencio sobre un edificio bancario dormido (`Zzz`) mientras los billetes caen hacia una corona fúnebre simplificada. |
| `beat_03` | `EL CAJERO NO SABE` | 24 | Y en parte tienen razón, porque el banco no tiene espías vigilando hospitales, pero esa falsa calma es exactamente lo que te deja expuesto. | Edificio de hospital sin cámaras del banco (sello verde `SIN ALERTA`), que se rasga en diagonal revelando un reflector rojo apuntando al titular. |
| `beat_04` | `EL RETIRO FÁCIL` | 25 | Tú llegas al cajero automático con el plástico y la clave anotada, sacas los billetes en treinta segundos y crees que resolviste toda la emergencia. | Tarjeta entra en ranura, nota adhesiva con 4 asteriscos (`****`), cronómetro avanza `00:30` y sale un fajo limpio con palomita verde. |
| `beat_05` | `EL RELOJ YA CORRE` | 24 | Entonces la máquina graba tu rostro en cámara frontal, sella el minuto exacto de la operación y crea una huella imposible de borrar después. | Lente oculta en el borde superior del cajero parpadea con `REC ●`, congela una silueta en marco fotográfico y estampa hora `14:22:08` + huella dactilar. |
| `beat_06` | `¿QUIÉN DA EL AVISO?` | 24 | Seguro te preguntas quién le lleva el chisme al banco si toda tu familia guarda silencio absoluto; existen tres alertas que delatan el fallecimiento. | Silueta del banco con megáfono de interrogación; se despliegan tres fichas numeradas `1`, `2`, `3` con luces de sirena en papel recortado. |
| `beat_07` | `ALERTA 1: REGISTRO` | 24 | La primera ocurre cuando el Registro Civil emite el acta de defunción y cruza datos automáticos con seguridad social, pensiones y bases fiscales oficiales. | Documento oficial `ACTA DE DEFUNCIÓN` recibe sello rojo y lanza tres cables de conexión directa hacia nodos de pensión, gobierno y banco. |
| `beat_08` | `ALERTA 2: SEGUROS` | 23 | La segunda se dispara apenas alguien reclama un seguro de vida, cancela una deuda pendiente o solicita bloquear tarjetas para frenar cobros mensuales. | Póliza `SEGURO DE VIDA` y tijeras cortando una tarjeta de crédito activan una campana de alarma roja sobre el escritorio del banco. |
| `beat_09` | `ALERTA 3: LA FAMILIA` | 25 | Pero la más frecuente nace dentro de tu propia familia, cuando otro heredero revisa los estados de cuenta y descubre que faltan miles de dólares. | Dos siluetas familiares frente a un estado de cuenta; una lupa agranda una línea en rojo `-$5,000` y una grieta parte la hoja por la mitad. |
| `beat_10` | `EL CRUCE FATAL` | 24 | En ese instante el banco cruza dos marcas de tiempo: la hora exacta de muerte en el acta frente al minuto de tu retiro. | Pantalla dividida tipo expediente: izquierda `ACTA 11:10 AM`, derecha `CAJERO 02:22 PM`; una cinta roja une ambas horas con sello `INCONSISTENCIA`. |
| `beat_11` | `PEOR EN LA APP` | 24 | Y si en lugar del cajero usaste la aplicación bancaria para transferirte el saldo, entonces dejaste dirección de red, ubicación y cuenta destino exacta. | Teléfono con botón `TRANSFERIR` emite tres etiquetas flotantes clavadas con chincheta: `IP`, pin de mapa `GPS` y tarjeta con tu nombre. |
| `beat_12` | `EL PERMISO MUERE` | 25 | Tal vez pienses que tu familiar te dio su clave en vida con confianza, pero legalmente cualquier autorización o poder muere en el mismo segundo. | Llave y papel de `AUTORIZACIÓN` entregados en mano se parten por la mitad con sello `EXPIRADO` al detenerse un reloj de pulso. |
| `beat_13` | `HERENCIA CONGELADA` | 24 | Desde ese momento el saldo ya no pertenece a quien posee la tarjeta, sino a toda la masa hereditaria sujeta a reglas de sucesión. | Bóveda con candado de hielo se cierra sobre el fajo de billetes, repartiéndolo en una balanza legal entre varias siluetas de herederos. |
| `beat_14` | `EL PLEITO LEGAL` | 24 | Si un hermano, un acreedor o el banco impugna ese movimiento, entonces enfrentas devolución obligatoria, bloqueo de herencia y posible denuncia por disposición indebida. | Mazo judicial golpea una carpeta `EXPEDIENTE`; salen tres etiquetas en cascada: `DEVOLVER 100%`, `BLOQUEO` y `DENUNCIA`. |
| `beat_15` | `¿Y SI ERA EL FUNERAL?` | 24 | Incluso si pagaste el ataúd con buena intención, sin facturas válidas ni acuerdo escrito de todos los herederos, el juez puede obligarte a reintegrarlo. | Factura en blanco con signo de interrogación y casillas de firma vacías; una flecha roja devuelve los billetes hacia la bóveda judicial. |
| `beat_16` | `PASO 1: BENEFICIARIO` | 17 | Cómo evitarlo desde hoy: primero, registra beneficiarios directos en cada cuenta bancaria para cobrar sin juicios interminables. | Cambio de paleta a tono resolutivo (verde/dorado): contrato bancario con casilla `BENEFICIARIO` marcada con pluma y candado que se abre limpio. |
| `beat_17` | `PASO 2: FONDO VIVO` | 20 | Segundo, guarda un fondo de emergencia o seguro funerario a nombre de alguien vivo para cubrir los primeros tres días. | Alcancía/sobre rotulado `72 HORAS` separado de la bóveda principal, con escudo protector y etiqueta `CUENTA ACTIVA`. |
| `beat_18` | `PASO 3: FACTURA TODO` | 20 | Y si ya ocurrió, no vacíes la cuenta; avisa al banco y guarda cada factura funeraria para pedir reembolso legal. | Mano frena la tarjeta antes del cajero, entrega notificación formal en ventanilla y archiva facturas selladas dentro de carpeta `REEMBOLSO`. |
| `beat_19` | `ENVÍALO A TU FAMILIA` | 21 | Envía este video al grupo de tu familia hoy, porque un retiro impulsivo puede romper hermanos y vaciar ahorros en abogados. | Burbuja de chat `FAMILIA` recibiendo tarjeta de video compartido, mientras un escudo detiene una fractura entre siluetas y una factura de abogado. |
| `beat_20` | `¿TÚ QUÉ HARÍAS?` | 21 | Pero dime en comentarios: si urge pagar el funeral, ¿sacarías el efectivo antes de avisar o esperarías meses al trámite bancario? | Balanza polarizada con dos botones grandes de papel recortado: `A: SACAR HOY` vs. `B: ESPERAR MESES`, vibrando hacia la caja de comentarios. |
| `beat_21` | `PROTEGE TU DINERO` | 22 | Sígueme para destapar la siguiente trampa bancaria; hoy ya puedes proteger a tu familia antes de que el reloj juegue en contra. | Botón `SEGUIR` pulsado con destello limpio, carpeta familiar blindada con candado verde y reloj detenido en calma. |