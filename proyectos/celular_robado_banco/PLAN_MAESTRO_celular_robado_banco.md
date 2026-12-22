# PLAN MAESTRO EN 2 FASES VERIFICABLES — `celular_robado_banco`

> **Plantilla canónica universal de producción en VIDEOCODE (`papel2d`).**
> **Fuente única de límites duros y perfiles:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json).
> **Catálogo cerrado de SFX:** [`libreria/audio/sfx/catalogo_sfx.json`](../../libreria/audio/sfx/catalogo_sfx.json).

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 18/12/2026, 08:12:21)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=celular_robado_banco` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-21`, `--visto=mp4`.

**Progreso:** **8/9 pasos listos** · **Gasto:** 344,119 tokens (estimados) · 37% menos vs. `cuenta_congelada` (545,827)

### ▶ SIGUIENTE PASO: `C2.5` — QA completo + mezcla pro (`−14 LUFS`) + render MP4
```bash
npm run qa -- --proyecto=celular_robado_banco && npm run mezcla:pro -- --proyecto=celular_robado_banco --publicar && npm run render:rapido -- --proyecto=celular_robado_banco && npm run tokens:runs
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 21 beats · música: fondo_tension_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 8/8 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería | modo:papel2d · index:OK · proyecto.js:OK · utilería:1 · beats:21/21 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 1e83020a17eb) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash f9fe4d441da0) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash 439f078f674a) |
| [x] | C2.4 | Tanda visual beats 19..21 + visión | revisado con visión (hash b951b01715b6) |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 17/18 (60/100) · mezcla_pro:OK · mp4:generado, falta --visto=mp4 |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial y perfil del motor

- **ID / Carpeta:** `celular_robado_banco` · `proyectos/celular_robado_banco/`
- **Modo en `proyecto.json`:** `papel2d`
- **Perfil en `guion.json` (`perfil`/`estilo`):** `stupy_doo` / `papel2d`
- **Resolución:** `720×1280` · `30 fps`
- **Concepto visual rector:** *«El smartphone desbloqueado como bóveda portátil expuesta: de la calle y el robo de códigos SMS/SIM hasta blindarlo con 4 candados físicos y digitales»*.
- **Rigor editorial:** rutas reales verificadas de iOS y Android en español; cero promesas de reembolso automático; aviso legal solo en descripción del Reel (no hablado al final).

---

## FASE 1 — Guion y Línea Física *(CONGELADA Y APROBADA EN COMPUERTA 1)*

### 1.1 Resumen cuantitativo contra `reglas/limites_duros.json`
- **Perfil activo:** `stupy_doo`
- **Total de beats:** `21`
- **Conteo real de palabras:** `513` (`38` frases)
- **Duración real TTS (`velocidadVoz: 1.12`):** `167.07 s` (`5012` frames a `30 fps`, `184.2 WPM`)
- **Música oficial:** `fondo_tension_v1` (`libreria/audio/musica/fondo_tension_v1.wav`, `-9 dB`, ducking `threshold 0.03`, `ratio 4.6`)
- **SFX:** `104` eventos (`4.95` SFX/beat · `37.4` SFX/min · curva crescendo `1.37×` con aterrizaje suave · `0` inexistentes · `0` repetidos > 4)
- **Compuerta 1 (`qa_guion_audio.json`):** `estado_general === "aprobado"`, `8/8` puertas, `0` fallos, `0` alertas, `Ret/Eng: 100/100`.

### 1.2 Guion cerrado y línea física (`antes → después`)

| Beat | Duración | Titular | Estado físico ANTES | Cambio / acción en beat | Estado físico DESPUÉS |
|---|---:|---|---|---|---|
| `beat_01` | 6.87 s | `CELULAR ROBADO` | Portada: smartphone desbloqueado con alerta de cuenta vaciándose | Arrebato en calle, pantalla iluminada, saldo desplomándose | Celular en manos ajenas, saldo en alerta |
| `beat_02` | 7.93 s | `PANTALLA ENCENDIDA` | Celular encendido capturado | Mano evita bloqueo, abre buzón de correo y llegan códigos OTP | Códigos drenando la bóveda |
| `beat_03` | 7.20 s | `¿EL BANCO RESPONDE?` | Cliente acude a ventanilla/banco | Sello rojo `RECHAZADO` cae sobre el reclamo | Reclamo negado en mesa |
| `beat_04` | 7.13 s | `¿POR QUÉ RECHAZAN?` | Pantalla de sistema del banco | Radar verde valida `DISPOSITIVO AUTORIZADO + SMS OK` | Operación marcada válida |
| `beat_05` | 7.87 s | `TODO PARECE TUYO` | Servidores bancarios verificando | Checklist verde (sin hackeo externo) + silueta espejada de aprobación | Banco registra autorización propia |
| `beat_06` | 8.43 s | `CADENA EN 2 PASOS` | Pantalla abierta | Paso 1: mensajes → Paso 2: enlace «Restablecer clave» en correo | Llave maestra obtenida |
| `beat_07` | 8.33 s | `PRÉSTAMO EN 2 TOQUES` | App bancaria abierta | Ahorros a `$0` + tarjeta `PRÉSTAMO PREAPROBADO` en 2 toques | Deuda nueva cargada |
| `beat_08` | 8.77 s | `LA TRAMPA DEL CHIP` | Teléfono bloqueado (candado cerrado) | Bandeja expulsada → chip SIM dorado vuela a otro teléfono | Segundo equipo recibe SMS |
| `beat_09` | 7.20 s | `SIM SIN CANDADO` | Chip SIM desnudo sin PIN | Puerta metálica de códigos se abre sola en el teléfono ajeno | Cuenta vulnerable vía SIM |
| `beat_10` | 7.70 s | `CÓDIGO EN PANTALLA` | Pantalla bloqueada intacta | Notificación SMS gigante muestra `482 910` visible sobre el candado | Ladrón lee código sin desbloquear |
| `beat_11` | 7.47 s | `¿QUIÉN RESPONDE?` | Debate abierto (disparador comentarios) | Balanza tensa: `BANCO` vs `USUARIO` con votos y pregunta | Dilema vivo para comentarios |
| `beat_12` | 6.97 s | `BLÍNDALO EN 1 MINUTO` | Calendario de meses de espera | Reloj de 60 s barre la espera y cierra bóveda blindada | Transición al blindaje práctico |
| `beat_13` | 7.37 s | `CANDADO 1: PIN SIM` | Celular listo para blindaje | Cuatro ranuras de escudo; Candado #1 encaja sobre el chip SIM | SIM protegida con PIN |
| `beat_14` | 8.70 s | `RUTA IPHONE Y ANDROID` | Tarjeta SIM marcada | Doble panel limpio: ruta iPhone (`Datos móviles > PIN SIM`) y Android (`Seguridad > Bloqueo SIM`) | Interruptores activados en verde |
| `beat_15` | 9.70 s | `CANDADO 2: NOTIFICACIONES` | Notificación mostrando código `482 910` | Interruptor tapa el texto a `Contenido oculto` (iPhone/Android) | Pantalla bloqueada ciega |
| `beat_16` | 7.40 s | `CANDADO 3: CORREO APARTE` | Correo principal dentro del móvil | Sobre bancario blindado sale del celular hacia bóveda separada | Recuperación aislada |
| `beat_17` | 8.57 s | `CANDADO 4: LÍMITE Y HUELLA` | Límite alto abierto | Control deslizante baja límite diario + escáner de huella/rostro en verde | App doblemente sellada |
| `beat_18` | 7.70 s | `PRIMEROS 10 MINUTOS` | Cronómetro `10:00` en marcha | Paso 1: corte de señal con operadora → Paso 2: bloqueo en banco | Línea y cuentas frenadas |
| `beat_19` | 9.13 s | `IMEI Y DENUNCIA` | Equipo desconectado | Sello `IMEI BLOQUEADO` + acta de denuncia firmada con expediente | Evidencia formal armada |
| `beat_20` | 8.07 s | `CAMBIA POR PAÍS` | Expediente formal | Mapa estilizado América (México, EE. UU., LatAm) con relojes/escudos distintos | Contexto regional claro |
| `beat_21` | 8.57 s | `ACTÍVALOS HOY` | Mapa desvaneciéndose | Celular blindado con 4 candados verdes + burbuja de compartir a familia | Cierre emocional compartible |

---

## FASE 2 — Dirección Técnica *(Papel 2D Cinético de Estudio)*

### 2.0 Paleta cromática y dirección visual (5 actos con plano secuencia 2D)
- **Acto 1 — Robo y alerta (`beats 1–3`):** fondo carbón nocturno `#090D16`, acento rojo alerta `#FF453A` y ámbar `#FFB020`.
- **Acto 2 — Sistema bancario y cadena de robo (`beats 4–7`):** fondo azul profundo fintech `#081222`, acento cian `#38BDF8` y coral `#F97316`.
- **Acto 3 — Trampa SIM / pantalla y debate (`beats 8–12`):** fondo borgoña oscuro `#140A12`, acento carmesí `#F43F5E` y oro `#F5B82E`.
- **Acto 4 — Los 4 candados (`beats 13–17`):** fondo esmeralda oscuro `#071612`, acento verde blindaje `#22C55E` y menta `#34D399`.
- **Acto 5 — Primeros 10 min, país y cierre (`beats 18–21`):** fondo índigo `#0A1320` → cierre esmeralda luminoso `#071612`.
- **Ancla de permanencia:** línea fina de progreso en `y: 842` con mini-smartphone/escudo viajando por los 5 hitos de acto.

### 2.1 Inventario cerrado de utilería (`utileria/escenaCelular.js`)
- `poblarFondoCelular(capas, num, opts)`: fondo vivo 4 capas (nebulosas de paralaje, retícula fintech, partículas deterministas, decoradores por estilo).
- `montarBeatPlanoSecuencia(cfg)`: envoltorio sobre `componerBeatPapel2D` con cámara continua `crearPlanoSecuencia2D` (cero cortinillas opacas) y velos protectores en `ui.velos`.
- Primitivas SVG articuladas (`dibujar*`, nunca alias `crear*`):
  - `dibujarSmartphone(padre, opts)`: chasis 2.5D con pantalla encendida/bloqueada, app bancaria, notificación SMS o candado.
  - `dibujarTarjetaSim(padre, opts)`: chip SIM dorado con contactos metálicos, bandeja eyectora y estado con/sin PIN.
  - `dibujarCandadoEscudo(padre, opts)`: candado/escudo blindado con arco articulable (abierto/cerrado) y brillo.
  - `dibujarSobreCorreo(padre, opts)`: sobre de correo electrónico con solapa, insignia OTP y estado expuesto/aislado.
  - `dibujarBancoEdificio(padre, opts)`: fachada editorial de banco con columnas y estado alerta/sello.
  - `dibujarSelloPapel(padre, opts)`: sello estampable de goma (`RECHAZADO`, `APROBADO`, `IMEI BLOQUEADO`).
  - `dibujarBalanzaDebate(padre, opts)`: balanza animable para el dilema `BANCO` vs `USUARIO`.
  - `dibujarHuellaBiometrica(padre, opts)`: escáner biométrico con línea de barrido determinista.

### 2.2 Compuerta de Styleframes (OBLIGATORIA antes de animar)
1. Generar primero la utilería visual (`utileria/escenaCelular.js`) y los **styleframes iniciales** de las escenas clave de Tanda 1 (`beats 1..6`) con `ver:beats` y mostrarlos al usuario para aprobar estética, proporciones, tipografía y metáforas visuales.
2. Solo tras la aprobación o ajustes del usuario, animar completas las Fases A/B/C de cada tanda (1–6, 7–12, 13–18, 19–21), aprobando cada tanda con `ver:beats` + `estado_plan.mjs --visto=A-B`.

---

## 3. Cierre, Auditoría Completa, Mezcla Pro y Render Final

```bash
npm run pre:vuelo -- --proyecto=celular_robado_banco && npm run qa -- --proyecto=celular_robado_banco && npm run auditar:audio -- --proyecto=celular_robado_banco && npm run mezcla:pro -- --proyecto=celular_robado_banco --publicar && npm run render:rapido -- --proyecto=celular_robado_banco && npm run tokens:runs && npm run aprendizajes
```
