# PLAN MAESTRO EN 2 FASES VERIFICABLES — `cajero_familiar_fallecido`

> **Plantilla canónica universal de producción en VIDEOCODE (`papel2d` / `editorial2d` / `3d` / `hibrido`).**
> **Fuente única de límites duros y perfiles:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No copies umbrales numéricos a mano; el motor resuelve el perfil (`stupy_doo`) desde `guion.json` (`perfil`/`estilo`) y `proyecto.json` (`modo`) y bloquea incumplimientos.
> **Catálogo cerrado de SFX:** [`libreria/audio/sfx/catalogo_sfx.json`](../../libreria/audio/sfx/catalogo_sfx.json).
>
> **Reglas operativas obligatorias:**
> 1. **Contexto mínimo:** lee solo [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) y [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No leas `libreria/*.js` completos ni `utileria/anclasPalabras.js` completo.
> 2. **Dos fases estrictas:** **Fase 1 (Guion y Línea Física)** se congela y aprueba en Compuerta 1 (`0` tokens visuales) antes de abrir **Fase 2 (Dirección Técnica)** y escribir código de `beats/`.
> 3. **Candado real `--visto`:** `estado_plan.mjs --visto=A-B` exige evidencia vigente en `salida/<id>/ver_beats_meta.json`.
> 4. **Respaldos y estado vivo:** no edites `AUTO:ESTADO_PLAN` a mano. Crea snapshot (`scripts/snapshots.mjs crear`) antes de cambios grandes.
> 5. **Escucha humana obligatoria antes de publicar:** `npm run auditar:audio` no sustituye escuchar completo `salida/cajero_familiar_fallecido/mezcla_pro.wav` y revisar fotogramas clave del MP4 final.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 14/12/2026, 16:29:38)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=cajero_familiar_fallecido` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-21`, `--visto=mp4`.

**Progreso:** **8/9 pasos listos** · **Gasto:** 398,723 tokens (estimados) · 27% menos vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C2.5` — QA completo + mezcla pro (`−14 LUFS`) + render MP4
```bash
npm run qa -- --proyecto=cajero_familiar_fallecido && npm run mezcla:pro -- --proyecto=cajero_familiar_fallecido --publicar && npm run render:rapido -- --proyecto=cajero_familiar_fallecido && npm run tokens:runs
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 21 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 8/8 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería | modo:papel2d · index:OK · proyecto.js:OK · utilería:1 · beats:21/21 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 341393f7aa5d) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash 21b81e8190db) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash d3c512e52edc) |
| [x] | C2.4 | Tanda visual beats 19..21 + visión | revisado con visión (hash 692201dc203a) |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 15/15 (80/100) · mezcla_pro:OK · mp4:generado, falta --visto=mp4 |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial y perfil del motor

- **ID / Carpeta:** `cajero_familiar_fallecido` · `proyectos/cajero_familiar_fallecido/`
- **Modo en `proyecto.json`:** `papel2d`
- **Perfil en `guion.json` (`perfil`/`estilo`):** `stupy_doo` (`estilo: "papel2d"`)
- **Resolución:** `720×1280` · `30 fps` *(coherente entre `proyecto.json` e `index.html`)*
- **Concepto visual rector:** *«El Cajero y el Reloj Legal»* (`@libreria/papel2d/index.js`, `entra: null` en `beat_01`)
- **Rigor editorial:** cero marcas reales, aviso informativo al cierre, no asesoría legal.

---

## FASE 1 — Guion y Línea Física *(aprobada y congelada antes de TTS y gráficos)*

> **Regla de congelamiento:** no se crea ningún archivo en `beats/` hasta validar Compuerta 1 en verde.

### 1.1 Resumen cuantitativo contra `reglas/limites_duros.json`
- **Perfil activo:** `stupy_doo` · **Estilo:** Papel 2D Cinético (`@libreria/papel2d/index.js`, `entra: null` en `beat_01`)
- **Total de beats:** `21`
- **Conteo real de palabras:** `484` · **Conectores giro:** `9` (5 `"pero"`, 4 `"entonces"` = `1.86%`) · **Cierre ritual:** `"ya puedes"` (`beat_21`) · **Resolución:** desde `beat_16` (`75.0%`)
- **Música oficial:** `fondo_adictivo_v1` de `libreria/audio/musica/fondo_adictivo_v1.wav` (`volumenDb: -10`, ducking y fades dentro de `reglas/limites_duros.json`; cero scripts generadores locales)
- **Voz:** `narrador_principal` (Qwen3-TTS `Qwen/Qwen3-TTS-12Hz-0.6B-Base`), oraciones completas en cada beat, `velocidadVoz` en rango `[voz.velocidadMin..voz.velocidadMax]` de `reglas/limites_duros.json`.
- **SFX:** `104` eventos en `guion.json` (`~4.95` SFX/beat), todos verificados en `libreria/audio/sfx/catalogo_sfx.json`, máximo `4` usos por SFX, con curva crescendo (`clímax 60–90%` > `inicio 0–20%` y aterrizaje en `90–100%`).

### 1.2 Guion cerrado y línea física (`Acción visual clave`)

| Beat | Titular | Pal. | Guion exacto (TTS) | Acción visual clave (Línea Física) |
|---|---|---:|---|---|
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

### 1.3 Cierre obligatorio de Compuerta 1 (0 tokens visuales)

```bash
npm run pre:vuelo -- --proyecto=cajero_familiar_fallecido && npm run audio -- --proyecto=cajero_familiar_fallecido && npm run anclas:palabras -- --proyecto=cajero_familiar_fallecido && node scripts/auditoria_qa.mjs --proyecto=cajero_familiar_fallecido --solo-guion-audio
```

- [ ] `pre:vuelo` sin errores ni avisos de repetición o escalera de SFX.
- [ ] `qa_guion_audio.json` aprobado (`resumen.estado_general === "aprobado"`, `reglas_fallo === 0`).

---

## FASE 2 — Dirección Técnica *(Papel 2D Cinético aterrizado al motor)*

> **Compuerta 1 aprobada.** Todos los beats usan `@libreria/papel2d/index.js`, duraciones reales de `salida/cajero_familiar_fallecido/audio_tiempos.json` y sincronía exacta con los SFX de `ANCLAS`.

### 2.1 Parámetros globales y paletas por acto
- **Motor:** `@libreria/papel2d/index.js` · `720×1280` · `30 fps` · `160.633 s` (`4819` frames) · 4 capas con parallax (`fondo`, `medio`, `heroe`, `frente`) · 3 fases en segundos por beat · `entra: null` en `beat_01`.
- **Paletas:** Acto 1 (`beat_01`–`05`: `#F6F1E7`, `#181A1F`, `#1E8E5A`, `#D93829`, `#E59A1A`) · Acto 2 (`beat_06`–`11`: `#EFF2F7`, `#1E4D7B`, `#D93829`, `#E6B422`) · Acto 3 (`beat_12`–`15`: `#EFE8DC`, `#3A82A8`, `#C62828`, `#6D4424`) · Acto 4 (`beat_16`–`21`: `#F1F7F3`, `#1B7F4C`, `#D49B1A`, `#1877F2`).
- **Zonas seguras (`720×1280`):** Titular en `y: 110–235`, bomba en `y: 240–340`, metáfora protagonista en `x: 60–660` / `y: 350–845` (dentro de `265–885`), subtítulos karaoke (`crearSubtitulos`) en `y: 872–960` / `935–1075`, cero elementos críticos en `y > 1110` o `x > 650`.

### 2.2 Dirección por beat (`3 Fases (s)` + Metáfora SVG ligada a SFX reales)

| Beat | Dur. | `entra` | Bomba / Etiqueta | 3 Fases (s) + Metáfora SVG ligada a SFX reales |
|---|---|---|---|---|
| `beat_01` | `6.867 s` | `null` | `¡TRAMPA!` | F1 (`0.00–1.51`): Frame 0 limpio 100 % (cajero 2D, billetes `$5,000`, tarjeta, titular `¿SACAR SU DINERO?`, bomba `¡TRAMPA!` rebota en `pop_titulo@0.04s`). F2 (`1.51–5.56`): Botón se pulsa (`click_suave_01@1.51s`), billetes `$5,000` salen completos con monedas (`moneda_cae@3.02s`). F3 (`5.56–6.87`): Bomba con mecha encendida detrás del ticket detona halo rojo (`bomba_riser_hit@5.56s`). |
| `beat_02` | `7.500 s` | `deslizaIzq` | `SIN AVISO` | F1 (`0.00–2.55`): Banco 2D dormido con `Zzz` (`pop_entrada_01@0.04s`). F2 (`2.55–5.78`): Mano entra haciendo señal `SHH` (`whoosh_aire_01@2.55s`). F3 (`5.78–7.50`): Billetes caen hacia corona floral sobria `FUNERAL` (`papel_01@5.78s`). |
| `beat_03` | `7.767 s` | `cortePapel` | `FALSA CALMA` | F1 (`0.00–1.71`): Hospital 2D sin vigilancia bancaria (`ui_abrir_01@0.04s`). F2 (`1.71–4.97`): Sello verde `SIN ALERTA` (`sello_goma@1.71s`). F3 (`4.97–7.77`): Hoja se rasga en diagonal (`rasgado_ticket@4.97s`) revelando reflector rojo (`interruptor_01@6.91s`). |
| `beat_04` | `7.700 s` | `empujeAbajo` | `30 SEG` | F1 (`0.00–1.39`): Panel de cajero + nota amarilla `****` (`pop_01@0.04s`). F2 (`1.39–4.77`): Tarjeta encaja en ranura (`encaje_pvc@1.39s`) y marca 4 dígitos. F3 (`4.77–7.70`): Cronómetro `00:00→00:30` (`tick_cuenta_01@4.77s`) y sale fajo con palomita verde (`ui_confirmar_01@6.70s`). |
| `beat_05` | `7.933 s` | `zoomCorte` | `REC ●` | F1 (`0.00–3.49`): Borde superior revela lente oculta (`pop_titulo@0.04s`) + LED `REC ●` (`alerta_ping@1.27s`). F2 (`3.49–5.95`): Flash congela silueta en Polaroid (`obturador_01@3.49s`). F3 (`5.95–7.93`): Estampa `14:22:08` (`tecla_maquina@5.95s`) y huella dactilar roja (`impacto_suave@7.14s`). |
| `beat_06` | `8.367 s` | `deslizaDer` | `3 ALERTAS` | F1 (`0.00–1.76`): Banco con `?` y megáfono (`pop_entrada_01@0.04s`). F2 (`1.76–5.69`): Entran 3 fichas (`whoosh_entrada@1.76s`) que giran a `1`, `2`, `3` (`solari_flip@4.35s`). F3 (`5.69–8.37`): Despliegan iconos (`pop_01@5.69s`) y luces de sirena rojas (`alerta_ping@7.45s`). |
| `beat_07` | `8.800 s` | `deslizaIzq` | `ALERTA #1` | F1 (`0.00–4.22`): Hoja `ACTA DE DEFUNCIÓN` abre (`ui_abrir_01@0.04s`, `pagina_voltea@1.41s`). F2 (`4.22–5.72`): Sello rojo oficial (`sello_goma@4.22s`). F3 (`5.72–8.80`): 3 cables conectan a `PENSIÓN`, `FISCO`, `BANCO` (`whoosh_corto_01@5.72s`) encendiendo nodo bancario (`click_ui@8.01s`). |
| `beat_08` | `8.800 s` | `empujeArriba` | `ALERTA #2` | F1 (`0.00–4.49`): Carpeta `SEGURO DE VIDA` y hojas de póliza (`ui_activar_01@0.04s`, `papel_01@2.11s`). F2 (`4.49–6.86`): Tijeras cortan tarjeta en dos (`rasgado_ticket@4.49s`). F3 (`6.86–8.80`): Campana roja repica (`anillo_tintineo@6.86s`) y bloquea escritorio bancario (`impacto_madera_01@8.01s`). |
| `beat_09` | `8.367 s` | `cortePapel` | `ALERTA #3` | F1 (`0.00–4.43`): Dos siluetas frente a estado de cuenta (`pop_01@0.04s`, `barrido_papel@1.51s`). F2 (`4.43–6.61`): Lupa agranda y marca en rojo `-$5,000` (`tachon_marcador@4.43s`). F3 (`6.61–8.37`): Grieta parte la hoja entre siluetas (`babilonia_vidrio_roto@6.61s`) con pulso rojo (`latido_grave@7.70s`). |
| `beat_10` | `6.700 s` | `deslizaIzq` | `INCONSISTENCIA` | F1 (`0.00–3.28`): Expediente dividido `ACTA` vs `CAJERO` (`pop_titulo@0.04s`, `pagina_pasar_01@1.07s`). F2 (`3.28–4.96`): Odómetros fijan `11:10 AM` vs `02:22 PM` (`odometro_rodar@3.28s`). F3 (`4.96–6.70`): Cinta roja cruza ambas horas (`whoosh_corto@4.96s`) con sello `INCONSISTENCIA` (`glitch_error@6.03s`). |
| `beat_11` | `8.500 s` | `empujeAbajo` | `RASTRO TOTAL` | F1 (`0.00–4.42`): Smartphone con `TRANSFERIR` (`ui_abrir_01@0.04s`) vibra (`telefono_vibra@1.53s`). F2 (`4.42–7.82`): Pulsa botón (`click_ui@4.42s`) y brotan chinchetas `IP`, `GPS` (`tick_01@5.78s`) y `TU NOMBRE`. F3 (`7.82–8.50`): Marco rojo encierra el rastro (`boom_profundo_01@7.82s`). |
| `beat_12` | `7.200 s` | `cortePapel` | `EXPIRADO` | F1 (`0.00–3.46`): Llave y hoja `AUTORIZACIÓN` (`pop_entrada_01@0.04s`, `llave_abrir@1.44s`). F2 (`3.46–5.40`): Reloj de pulso hace tictac y se detiene (`tictac_reloj@3.46s`). F3 (`5.40–7.20`): Papel se rasga (`rasgado_ticket@5.40s`) con sello `EXPIRADO` (`sello_goma@6.55s`). |
| `beat_13` | `7.233 s` | `zoomCorte` | `CONGELADA` | F1 (`0.00–2.03`): Bóveda se cierra sobre el fajo (`ui_activar_01@0.04s`, `puerta_boveda@1.01s`). F2 (`2.03–5.57`): Escarcha/candado hielo (`hielo_crujir@2.03s`) + balanza legal (`clank_metal@4.20s`). F3 (`5.57–7.23`): Monedas repartidas entre herederos (`moneda_cae@5.57s`) y cierre hermético (`succion_boveda@6.65s`). |
| `beat_14` | `9.100 s` | `empujeArriba` | `3 RIESGOS` | F1 (`0.00–2.73`): Carpeta `EXPEDIENTE` (`pop_titulo@0.04s`) golpeada por mazo (`impacto_madera_01@1.46s`). F2 (`2.73–6.92`): Abre expediente (`barrido_papel@2.73s`) y saltan `DEVOLVER 100%` (`solari_flip@5.46s`) y `BLOQUEO` (`puerta_golpe_cara@6.92s`). F3 (`6.92–9.10`): Sello diagonal `DENUNCIA` (`bomba_riser_hit@8.37s`). |
| `beat_15` | `7.433 s` | `deslizaDer` | `SIN FACTURA` | F1 (`0.00–2.30`): Factura en blanco con `?` y firmas vacías (`pop_01@0.04s`, `papel_01@1.12s`). F2 (`2.30–5.72`): Marcador rojo tacha firmas vacías (`tachon_marcador@2.30s`) y entra flecha de devolución (`whoosh_entrada@4.53s`). F3 (`5.72–7.43`): Billetes regresan (`whoosh_rapido_01@5.72s`) a bóveda judicial (`puerta_boveda@6.91s`). |
| `beat_16` | `6.867 s` | `deslizaIzq` | `PASO 1` | F1 (`0.00–4.05`): Cambio a paleta verde/dorada (`ui_abrir_01@0.04s`, `whoosh_aire_02@0.96s`); abre contrato `BENEFICIARIO` (`pagina_voltea@1.99s`). F2 (`4.05–5.29`): Pluma marca y firma casilla (`pluma_firma@4.05s`). F3 (`5.29–6.87`): Candado se abre limpio (`llave_abrir@5.29s`) con brillo (`brillo_cristal_01@6.39s`). |
| `beat_17` | `6.933 s` | `empujeAbajo` | `PASO 2 · 72H` | F1 (`0.00–2.22`): Alcancía/sobre `72 HORAS` (`pop_entrada_01@0.04s`) recibe monedas (`moneda_cae@1.04s`). F2 (`2.22–5.41`): Se aparta de la bóveda (`whoosh_corto_01@2.22s`) y ajusta escudo dorado (`apriete_tuerca@4.30s`). F3 (`5.41–6.93`): Sello `CUENTA ACTIVA` (`ui_confirmar_01@5.41s`) + destello (`remate_exito_01@6.45s`). |
| `beat_18` | `6.867 s` | `deslizaIzq` | `PASO 3` | F1 (`0.00–3.09`): Mano detiene tarjeta ante cajero (`ui_activar_01@0.04s`, `impacto_suave@1.10s`). F2 (`3.09–5.36`): Notificación pasa en ventanilla (`pagina_pasar_01@3.09s`) con sello verde (`sello_goma@4.26s`). F3 (`5.36–6.87`): Facturas archivadas en carpeta `REEMBOLSO` (`babilonia_pergamino_sello@5.36s`, `sello_llenado@6.39s`). |
| `beat_19` | `7.000 s` | `empujeArriba` | `COMPARTE` | F1 (`0.00–3.22`): Chat `GRUPO FAMILIA` (`click_suave_01@0.04s`) recibe tarjeta de video (`alerta_ping@1.05s`). F2 (`3.22–5.81`): Escudo verde baja (`whoosh_aire_01@3.22s`) y detiene grieta familiar (`clank_metal@4.34s`). F3 (`5.81–7.00`): Factura `ABOGADO $$$` se dobla y sale (`papel_01@5.81s`). |
| `beat_20` | `8.100 s` | `cortePapel` | `¿A o B?` | F1 (`0.00–4.94`): Pantalla dual se enciende (`interruptor_01@0.04s`); balanza muestra `A: SACAR HOY` vs `B: ESPERAR MESES` (`escoba_barrido@1.78s`). F2 (`4.94–6.88`): Ambos botones pulsan alternados (`click_ui@4.94s`). F3 (`6.88–8.10`): Flecha vibra hacia comentarios (`telefono_vibra@6.88s`). |
| `beat_21` | `6.600 s` | `empujeAbajo` | `+ SEGUIR` | F1 (`0.00–4.22`): Botón `+ SEGUIR` cambia a `SIGUIENDO ✓` (`ui_confirmar_01@0.04s`, `brillo_cristal_01@1.58s`). F2 (`4.22–5.87`): Reloj desacelera hasta detenerse (`tictac_reloj@4.22s`). F3 (`5.87–6.60`): Carpeta `TU FAMILIA` cerrada con candado verde luminoso (`cierre_feliz@5.87s`). |

### 2.3 Generación de esqueletos y producción visual por tandas

```bash
npm run esqueleto:beat -- --proyecto=cajero_familiar_fallecido --modo=papel2d --todos
```

Tandas verificadas en disco (`ver:beats` + inspección visual + `estado_plan --visto=A-B`):
- Tanda 1: `1..6` (`--visto=1-6`)
- Tanda 2: `7..12` (`--visto=7-12`)
- Tanda 3: `13..18` (`--visto=13-18`)
- Tanda 4: `19..21` (`--visto=19-21`)

---

## 3. Cierre, Auditoría Completa, Mezcla Pro y Render Final

```bash
npm run pre:vuelo -- --proyecto=cajero_familiar_fallecido && npm run qa -- --proyecto=cajero_familiar_fallecido && npm run auditar:audio -- --proyecto=cajero_familiar_fallecido && npm run mezcla:pro -- --proyecto=cajero_familiar_fallecido --publicar && npm run render:rapido -- --proyecto=cajero_familiar_fallecido && npm run tokens:runs && npm run aprendizajes
```

### Verificación final y escucha humana obligatoria previa a publicación
- [ ] Revisar visualmente en el MP4 final la hoja de contacto y cortes clave (cero solapes, cero recortes, cero frames vacíos).
- [ ] Reproducir completo `salida/cajero_familiar_fallecido/mezcla_pro.wav` y `salida/cajero_familiar_fallecido/cajero_familiar_fallecido.mp4`.
- [ ] Al confirmar el MP4 final, ejecutar: `node scripts/estado_plan.mjs --proyecto=cajero_familiar_fallecido --visto=mp4`.
