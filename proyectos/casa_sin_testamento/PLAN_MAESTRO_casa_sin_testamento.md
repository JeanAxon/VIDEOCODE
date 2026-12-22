# PLAN MAESTRO EN 2 FASES VERIFICABLES — `casa_sin_testamento`

> **Plantilla canónica de producción en VIDEOCODE (`papel2d`, perfil `stupy_doo`).**
> **Fuente única de límites duros y perfiles:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json).
> **Catálogo cerrado de SFX:** [`libreria/audio/sfx/catalogo_sfx.json`](../../libreria/audio/sfx/catalogo_sfx.json).

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 17/12/2026, 23:38:13)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=casa_sin_testamento` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-21`, `--visto=mp4`.

**Progreso:** **9/9 pasos listos** · **Gasto:** 810,055 tokens (estimados) · 48% más vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 21 beats · música: fondo_casita_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 8/8 · Stupy Doo 100/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería | modo:papel2d · index:OK · proyecto.js:OK · utilería:1 · beats:21/21 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash e378fffbb928) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash 6a6d770d9083) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash c558f0f29b1e) |
| [x] | C2.4 | Tanda visual beats 19..21 + visión | revisado con visión (hash 2f5697c847b0) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 17/18 (80/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial y perfil del motor

- **ID / Carpeta:** `casa_sin_testamento` · `proyectos/casa_sin_testamento/`
- **Modo:** `papel2d` · **Perfil:** `stupy_doo` · **Resolución:** `720×1280` · `30 fps`
- **Título de Reel (1 línea):** `Qué pasa con la casa de tus padres si fallecen sin testamento (y el error que divide hermanos).`
- **Comentario fijado (minuto 1):** `¿En tu familia ya hablaron de qué pasa con la casa o todavía es tema prohibido? 👇`
- **Concepto visual rector:** *«La casa familiar de papel recortado y las escrituras sobre la mesa»* — ancla cotidiana desde Frame 0 (`entra: null`), dividida en pedazos/candados cuando no hay testamento, transferida peligrosamente a un solo hermano y protegida con escudo de usufructo vitalicio.
- **Rigor editorial:** sin marcas reales, sin cifras inventadas, aviso informativo corto solo en la descripción del Reel (no hablado en `beat_21`).

---

## FASE 1 — Guion y Línea Física *(Compuerta 1 · 0 tokens visuales)*

### 1.1 Resumen cuantitativo contra `reglas/limites_duros.json`
- **Perfil activo:** `stupy_doo`
- **Total de beats:** `21`
- **Conteo real de palabras:** `489` · **Frases:** `33` · **Conectores (`pero`/`entonces`):** `8` (`1.64 %`)
- **Duración estimada pre-TTS:** `~155 s` (`velocidadVoz: 1.1`, pausas `0.34–0.42 s`)
- **Música oficial:** `fondo_casita_v1` (`libreria/audio/musica/fondo_casita_v1.wav`, `volumenDb: -9`, ducking `0.03 / 4.6 / 15 / 230`, fades `0.3 / 0.5`)
- **SFX:** `104` total (`4.95/beat`, máx. `3` repeticiones por SFX, curva crescendo `60–90 %` y aterrizaje `90–100 %`)

### 1.2 Guion cerrado y línea física (`antes → después`)

| Beat | Titular | Palabras | Estado físico ANTES | Cambio / acción en beat | Estado físico DESPUÉS |
|---|---|---:|---|---|---|
| `beat_01` | `CASA BLOQUEADA` | 17 | Casa familiar sobre mesa con escrituras en Frame 0 (`entra: null`) | Cae sello/candado sobre el techo y la casa queda suspendida | Casa bloqueada en el aire |
| `beat_02` | `NADIE PUEDE VENDER` | 23 | Escritura abierta sobre la mesa con siluetas de hermanos | Sello `BLOQUEADA` cae sobre venta e hipoteca | Escritura congelada sobre la mesa |
| `beat_03` | `¿SE LA QUEDA EL ESTADO?` | 22 | Escritura congelada frente a edificio público | El edificio se aparta (`NO`), pero surge grieta roja entre hermanos | Tensión familiar encendida |
| `beat_04` | `¿POR QUÉ SE TRABA?` | 23 | Casa completa de frente | Tijera/regla legal corta la casa en 4 bloques iguales | Casa fragmentada en copropiedad |
| `beat_05` | `UN SOLO NO FRENA TODO` | 24 | 4 piezas de casa alineadas | 3 piezas empujan verde, 1 bloquea con muro rojo `NO` | Obra detenida en seco |
| `beat_06` | `AÑOS DE JUICIO` | 25 | Bloqueo familiar | Expedientes, reloj girando y monedas saliendo del techo | Casa encogida bajo carpetas de juzgado |
| `beat_07` | `GASTOS QUE NO ESPERAN` | 25 | Casa bajo expedientes | Recibos de agua, luz e impuesto caen sobre una sola silueta | Un hermano cargando la pila solo |
| `beat_08` | `LA SALIDA PELIGROSA` | 23 | Escritura familiar intacta | Pluma tacha a todos y deja un solo nombre en el título | Escritura con 1 único titular |
| `beat_09` | `CONFIANZA SIN PAPEL` | 25 | Apretón de manos arriba, contrato abajo | El contrato absorbe la casa al lado de ese único titular | Propiedad 100 % en patrimonio individual |
| `beat_10` | `¿QUÉ PASA SI FALTA?` | 26 | Titular único sosteniendo la casa | Tres alertas (divorcio, deuda, falta) + pregunta abierta al espectador | Casa tambaleando en balanza |
| `beat_11` | `HEREDEROS AJENOS` | 28 | Casa en patrimonio del hijo | La casa cruza una puerta hacia familia política y acreedores | Casa fuera del alcance de padres y hermanos |
| `beat_12` | `PADRES SIN CONTROL` | 27 | Padres mayores frente a su casa | La puerta se cierra y el llavero cambia de manos | Padres fuera de control de su hogar |
| `beat_13` | `¿CÓMO SE EVITA?` | 23 | Escena caótica en gris | Barrido limpio abre 3 tarjetas ordenadas sobre la mesa | Ruta de 3 pasos despejada |
| `beat_14` | `PASO 1: TESTAMENTO` | 24 | Tarjeta Paso 1 abierta | Pluma firma testamento sellado junto a balanza de bajo costo | Testamento claro y reversible |
| `beat_15` | `PASO 2: USUFRUCTO` | 23 | Escritura de donación | Se inserta cláusula destacada `USUFRUCTO VITALICIO` con llave dorada | Donación blindada |
| `beat_16` | `DUEÑOS HASTA EL FINAL` | 22 | Cláusula de usufructo activa | Escudo cubre la casa y rebota sellos de venta/desalojo | Padres protegidos dentro de su casa |
| `beat_17` | `PASO 3: ESCRITURAS` | 25 | Carpeta de escrituras | Lupa revisa inscripción registral y tacha hipoteca vieja cancelada | Escritura limpia e inscrita |
| `beat_18` | `CAMBIA POR PAÍS` | 16 | Escritura limpia | Se despliega mapa de América con 3 pines iluminados | Transición geográfica lista |
| `beat_19` | `MÉXICO Y EE. UU.` | 25 | Mapa enfocado al norte | Tarjeta septiembre (`MX`) + escritura de transferencia (`EE. UU.`) | Dos mecanismos comparados |
| `beat_20` | `RESTO DE LATAM` | 23 | Mapa de Centro y Sudamérica | Pines múltiples + icono de notaría local | Invitación orgánica por país |
| `beat_21` | `PROTEGE A TU FAMILIA` | 25 | Casa familiar iluminada y entera | Llaves y carpeta ordenada al centro + invitación a compartir en familia | Cierre emocional limpio |

### 1.3 Cierre obligatorio de Compuerta 1 (0 tokens visuales)

```bash
npm run pre:vuelo -- --proyecto=casa_sin_testamento && npm run audio -- --proyecto=casa_sin_testamento && npm run anclas:palabras -- --proyecto=casa_sin_testamento && node scripts/auditoria_qa.mjs --proyecto=casa_sin_testamento --solo-guion-audio
```

---

## FASE 2 — Dirección Técnica *(abrir solo tras Compuerta 1 verde)*

- Modo `papel2d` (`@libreria/papel2d/index.js`), 4 capas activas, `entra: null` en `beat_01`, máximo 2–3 props activos por beat, sin micro-widgets HUD.
- **Compuerta de Styleframes obligatoria:** validar primero los frames iniciales con el usuario antes de animar cada tanda.
