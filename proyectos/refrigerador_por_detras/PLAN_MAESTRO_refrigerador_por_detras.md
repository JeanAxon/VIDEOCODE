# PLAN MAESTRO EN 2 FASES VERIFICABLES — `refrigerador_por_detras`

> **Documento de producción en VIDEOCODE (`papel2d` · perfil `stupy_doo`).**
> **Fuente única de límites duros y perfiles:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No copies umbrales numéricos a mano; el motor resuelve el perfil (`stupy_doo`) desde `guion.json` (`perfil`) y `proyecto.json` (`modo`) y bloquea incumplimientos.
> **Catálogo cerrado de SFX:** [`libreria/audio/sfx/catalogo_sfx.json`](../../libreria/audio/sfx/catalogo_sfx.json).
> **Lectura previa obligatoria en Fase 2:** [`AGENTS.md`](../../AGENTS.md) → [`APRENDIZAJES.md`](../../APRENDIZAJES.md) → [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) → [`reglas/ESTUDIO_PAPEL2D.md`](../../reglas/ESTUDIO_PAPEL2D.md).

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 15/12/2026, 00:39:02)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=refrigerador_por_detras` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-22`, `--visto=mp4`.

**Progreso:** **9/9 pasos listos** · **Gasto:** 810,975 tokens (estimados) · 49% más vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 22 beats · música: stupy_doo_audio_1_original |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 8/8 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería | modo:papel2d · index:OK · proyecto.js:OK · utilería:1 · beats:22/22 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 009688e4269d) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash 52cec7c5459a) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash b9fa1096b288) |
| [x] | C2.4 | Tanda visual beats 19..22 + visión | revisado con visión (hash be43c0b5b193) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 19/19 (60/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial y perfil del motor

- **ID / Carpeta:** `refrigerador_por_detras` · `proyectos/refrigerador_por_detras/`
- **Modo en `proyecto.json`:** `papel2d`
- **Perfil en `guion.json` (`perfil`):** `stupy_doo`
- **Estilo visual:** Plano secuencia 2D continuo en Modo B oscuro (`#0C0E13`, `@libreria/papel2d/index.js`, `entra: null` en `beat_01`, loop perfecto `f0 === fFinal`)
- **Resolución:** `720×1280` · `30 fps`
- **Concepto visual rector:** *«Corte transversal 2D continuo de un refrigerador doméstico visto de perfil y por detrás sobre lienzo `#0C0E13`: flujo del refrigerante en bucle cerrado (`evaporador → compresor → condensador → tubo capilar`) y cuidados prácticos para evitar sobrecarga eléctrica.»*
- **Total de beats:** 22 (`1-6`, `7-12`, `13-18`, `19-22`)

---

## FASE 1 — Guion y Línea Física *(congelada antes de TTS y Fase 2)*

### 1.1 Resumen cuantitativo contra `reglas/limites_duros.json`
- **Perfil activo:** `stupy_doo`
- **Total de beats:** `22`
- **Palabras cerradas:** `468`
- **Frases cerradas:** `39` (`12.00` palabras/frase; cero oraciones partidas entre beats)
- **Conectores de giro (`pero` / `entonces`):** `15` (`3.21 %`)
- **Cierre ritual:** `"Felicidades, ya puedes"` en `beat_22`
- **Pausas:** `0.08 + 0.36 s` (`0.44 s`) en 18 beats y `0.08 + 0.40 s` (`0.48 s`) en beats `6, 11, 16, 21` (media `0.447 s`, máx `0.48 s`)
- **Música oficial:** `stupy_doo_audio_1_original` (`libreria/audio/musica/stupy_doo_audio_1_original.wav`) a `-8 dB` (ducking `threshold: 0.03`, `ratio: 4.8`, `attack: 15 ms`, `release: 240 ms`, `fadeInSeg: 0.35`, `fadeOutSeg: 0.65`)
- **Voz:** `Qwen/Qwen3-TTS-12Hz-0.6B-Base` (`narrador_principal`, `sintetizarPorFrase: true`, `pausaEntreFrasesSeg: 0.18`, `nivelarRitmoPorBeat: true`, `wpmObjetivoBeat: 192`, `velocidadMaxBeat: 1.12`)
- **Curva SFX crescendo (`103` SFX totales, `4.68` SFX/beat):** tramo 0–20 % (`beat_01`–`beat_04`: 12 SFX, 3/beat) → tramo 20–60 % (`beat_05`–`beat_13`: 43 SFX, 4–5/beat) → tramo 60–90 % (`beat_14`–`beat_20`: 40 SFX, 5–6/beat) → tramo 90–100 % (`beat_21`–`beat_22`: 8 SFX, 4/beat). Todo SFX inicial de beat en `enSeg: 0.04` y máximo 4 usos globales por archivo.

### 1.2 Guion cerrado y línea física (Fase 1 aprobada)

| Beat | Pausas | Titular · Acento | Pal. | Guion exacto (TTS · solo frases cerradas) | Acción visual clave (Línea Física) |
|---:|---:|---|---:|---|---|
| `beat_01` | `0.08+0.36` | `QUEMA PARA ENFRIAR` · `ENFRIAR` | 16 | Si tocas la espalda de tu refrigerador, quema bastante, pero ese calor mantiene fría tu comida. | Frame 0 (`entra: null`): primer plano dual (interior azul `-18 °C` vs rejilla trasera bermellón `+55 °C`); mano retrocede al sentir ondas rojas de calor. |
| `beat_02` | `0.08+0.36` | `NO FABRICA FRÍO` · `FRÍO` | 21 | Mucha gente cree que el refrigerador fabrica frío adentro. Pero en física el frío no se crea, solo se roba calor. | Paneo suave al interior del refrigerador: sello tachado sobre «FÁBRICA DE FRÍO» mientras partículas naranjas de calor salen de los alimentos. |
| `beat_03` | `0.08+0.36` | `CALOR ATRAPADO` · `ATRAPADO` | 20 | Si metes comida tibia en una caja cerrada, el calor queda atrapado. Entonces necesitas un mensajero que lo saque afuera. | Zoom-in a un plato tibio dentro de la caja cerrada: flechas rojas rebotan sin salida hasta que aparece un conducto vacío listo para el mensajero. |
| `beat_04` | `0.08+0.36` | `EL LÍQUIDO MENSAJERO` · `MENSAJERO` | 23 | Ese mensajero es un líquido refrigerante que hierve incluso bajo cero. Al evaporarse, roba calor igual que el alcohol frío en tu piel. | Primer plano de tramo transparente: gota líquida azul hierve a `-25 °C` convirtiéndose en vapor y jalando flechas rojas de calor (mini-icono de gota en piel). |
| `beat_05` | `0.08+0.36` | `EL EVAPORADOR` · `EVAPORADOR` | 22 | Entonces pasas ese líquido helado por un tubo oculto detrás del congelador. Ese serpentín es el evaporador y absorbe el calor interno. | Paneo ascendente detrás del congelador: se ilumina el serpentín del evaporador lleno de líquido azul que succiona el calor naranja de los alimentos. |
| `beat_06` | `0.08+0.40` | `SE VUELVE GAS` · `GAS` | 22 | Mientras recorre el congelador, el líquido absorbe calor y se vuelve gas. Pero ese gas ya está lleno y no enfría más. | Cámara sigue el serpentín hacia abajo: el azul denso se vuelve burbujas de gas tibio saturado y el termómetro interno se detiene. |
| `beat_07` | `0.08+0.36` | `NO PUEDES TIRARLO` · `TIRARLO` | 21 | Podrías soltar ese gas afuera y meter líquido nuevo cada hora, pero gastarías una fortuna recargando tu refrigerador todos los días. | Alejamiento leve mostrando un escape abierto con billetes volando junto al gas perdido; un tache rojo cierra la fuga. |
| `beat_08` | `0.08+0.36` | `NO SALE SI ESTÁ FRÍO` · `FRÍO` | 20 | Entonces debes expulsar ese calor hacia tu cocina para reusarlo. Pero el calor no sale si el gas sigue frío. | Paneo hacia el tubo exterior: termómetro del gas (`10 °C`) choca contra el aire del cuarto (`24 °C`) y las flechas de calor rebotan hacia adentro. |
| `beat_09` | `0.08+0.36` | `EL COMPRESOR` · `COMPRESOR` | 21 | Aquí entra esa bola negra que zumba abajo de tu refrigerador. Es el compresor, y aplasta ese gas con enorme presión. | Descenso directo al compartimento inferior trasero: corte del compresor negro mostrando su pistón comprimiendo el gas con vibración y zumbido visual. |
| `beat_10` | `0.08+0.36` | `PRESIÓN ES CALOR` · `CALOR` | 21 | Cuando comprimes cualquier gas en poco espacio, su temperatura sube de golpe. Entonces sale ardiendo, mucho más caliente que tu cocina. | Primerísimo plano de la cámara del pistón: moléculas apretadas cambian de azul-gris a bermellón intenso (`+65 °C`) y el termómetro sube al tope. |
| `beat_11` | `0.08+0.40` | `LA REJILLA TRASERA` · `REJILLA` | 22 | Entonces sube por esa rejilla negra que cubre toda la espalda. Como supera el calor del cuarto, suelta toda su energía afuera. | Tilt-up continuo siguiendo el tubo rojo por todo el zigzag trasero del refrigerador mientras ondas bermellón escapan libremente hacia el aire de la cocina. |
| `beat_12` | `0.08+0.36` | `EL CONDENSADOR` · `CONDENSADOR` | 22 | Esa rejilla se llama condensador y quema porque bota todo el calor hacia afuera mientras el gas vuelve a ser líquido tibio. | Paneo descendente por la rejilla: en la mitad baja el gas caliente cede su brillo rojo y se condensa otra vez en líquido denso anaranjado-tibio. |
| `beat_13` | `0.08+0.36` | `AÚN VIENE TIBIO` · `TIBIO` | 22 | Ya casi completas el ciclo entero, pero falta resolver un problema. Ese líquido sigue tibio y bajo presión, incapaz de enfriar nada. | Acercamiento al fondo del condensador: el líquido sale a `35 °C` y alta presión (manómetro en rojo), con alerta de que así arruinaría el congelador. |
| `beat_14` | `0.08+0.36` | `EL TUBO CAPILAR` · `CAPILAR` | 21 | Entonces lo empujas por un tubito de cobre delgado como cabello. Ese freno es el tubo capilar y desploma la presión. | Zoom-in extremo al tubo capilar en espiral de cobre: el flujo se estrecha al mínimo y el manómetro de presión cae de golpe. |
| `beat_15` | `0.08+0.36` | `FRÍO DE GOLPE` · `GOLPE` | 23 | Al salir hacia el tubo ancho del congelador, la presión cae de golpe. Entonces el líquido se hiela y vuelve a absorber calor. | Cámara sigue el chorro al salir del capilar hacia el evaporador ancho: expansión súbita con cristales de hielo azules y escarcha instantánea (`-25 °C`). |
| `beat_16` | `0.08+0.40` | `CICLO CERRADO` · `CERRADO` | 22 | Así el mismo refrigerante circula por años sin gastarse nunca. Cuando el termostato siente frío suficiente, apaga el compresor para ahorrar luz. | Gran alejamiento mostrando el circuito completo (azul izquierda ↔ rojo derecha) girando en bucle perfecto; el termostato hace clic y el compresor descansa. |
| `beat_17` | `0.08+0.36` | `NO LO PEGUES` · `PEGUES` | 22 | Pero si pegas el refrigerador a la pared, ese calor queda atrapado. Entonces el motor trabaja doble y sube tu recibo eléctrico. | Paneo al hueco trasero: el muro se cierra a `0 cm` atrapando nube roja ardiente; el motor se esfuerza y el medidor de luz gira rápido; luego se separa `10 cm`. |
| `beat_18` | `0.08+0.36` | `LIMPIA EL POLVO` · `POLVO` | 22 | Lo mismo pasa cuando el polvo tapa la rejilla trasera, y limpiarla cada año evita que el compresor se sobrecaliente y queme. | Acercamiento a la rejilla cubierta de pelusa gris aislando el calor; brocha/aspiradora 2D limpia los tubos y el motor baja su temperatura a verde. |
| `beat_19` | `0.08+0.36` | `SIN OLLAS CALIENTES` · `CALIENTES` | 22 | Y si metes ollas calientes, sobrecargas de golpe el evaporador. El motor arranca forzado y el vapor crea hielo que tapa ductos. | Paneo al interior: olla humeante llena la cámara de vapor blanco que se congela en bloques de escarcha bloqueando los ductos internos. |
| `beat_20` | `0.08+0.36` | `PRUEBA DEL BILLETE` · `BILLETE` | 21 | También prueba el empaque de tu puerta apretando un billete. Si sale fácil, entra calor constante y pierdes dinero cada mes. | Primer plano del borde izquierdo de la puerta: mano jala billete atrapado en la goma; al resbalar libre, entran flechas naranjas de calor por la rendija. |
| `beat_21` | `0.08+0.40` | `¿CUÁNTO DEJASTE?` · `ESPACIO` | 21 | Envía esto a quien mete comida caliente al refri y dime en comentarios: ¿cuántos centímetros de espacio dejaste atrás del tuyo? | Plano medio lateral con regla amarilla midiendo la separación trasera (`0 · 5 · 10 cm`) + tarjeta de compartir e icono de comentarios. |
| `beat_22` | `0.08+0.36` | `YA CONOCES EL CICLO` · `CICLO` | 21 | Felicidades, ya puedes cuidar tu refrigerador y bajar tu recibo de luz. Sígueme para entender el siguiente aparato de tu casa. | Plano general celebratorio con los 4 nodos iluminados (`EVAPORADOR → COMPRESOR → CONDENSADOR → CAPILAR`) + botón `+ SEGUIR` → últimos `1.25 s` zoom-in exacto al Frame 0 (`f0`). |

### 1.3 Cierre obligatorio de Compuerta 1 (0 tokens visuales)

```bash
npm run pre:vuelo -- --proyecto=refrigerador_por_detras && npm run audio -- --proyecto=refrigerador_por_detras && npm run anclas:palabras -- --proyecto=refrigerador_por_detras && node scripts/auditoria_qa.mjs --proyecto=refrigerador_por_detras --solo-guion-audio
```

---

## FASE 2 — Dirección Técnica *(Rescate Visual · Contrato 2.0 en `@libreria/papel2d`)*

### 2.0 Contrato verificable de dirección visual
1. **Base 2D/2.5D editorial (`papel2d`) sin Three.js:** ilustraciones icónicas limpias en Modo B oscuro (`#0C0E13`, brillo `< 0.20`, contraste `<= 0.25`, marfil `#EAE5D9` para trazos/acentos claros en lugar de `#FFFFFF`), máximo **`2–3` elementos activos por beat**.
2. **Progresión espacial obligatoria:**
   - **Frame 0 (Ancla cotidiana):** refrigerador real de dos puertas reconocible en `< 0.5 s` dentro de una cocina oscura limpia (`entra: null`, `bomba: false`), que gira en 2D para enseñar su espalda caliente.
   - **Puente espacial (`beat_03`):** carcasa sólida se vuelve translúcida en **rayos X** para ubicar dónde vive el evaporador detrás del congelador respecto a la comida.
   - **Escenas limpias + *Match Cuts*:** metáforas dedicadas (`04` alcohol en piel, `07` fuga de billetes, `08` choque térmico) y macros (`10`, `13`–`15`) sin tuberías ni diagramas ajenos detrás.
   - **Retorno a lo sólido (`beat_17..21`):** regreso al refrigerador sólido cotidiano para los 4 trucos de cuidado y encuesta final, cerrando en `beat_22` (`5.75→7.00 s`) con el refrigerador cerrándose en el **Frame 0 exacto** (`loop_diff_hero < 0.02`).
3. **Economía de texto y cero micro-widgets HUD:** máximo **`2` capas de texto simultáneas** (Titular `<= 620 px` + Karaoke `y: 872..960`), más sello `bomba` breve solo en beats **`10, 15, 17, 20`** (`tBomba <= 0.85 * duracion`). Prohibido crear tarjetitas HUD informativas con texto pequeño.
4. **Higiene técnica:** `componerBeatPapel2D(..., { velos: true })` con velos únicamente en `esc.ui.velos` (`zIndex: 15`, cero velos en `capas.medio` o `capas.frente`), curvas `anticiparSalida`, `llegadaConPeso` y `respirarSutil`, `crearFXPantalla` únicamente en los **`9` beats** originales (`1, 4, 9, 10, 14, 15, 17, 19, 22`) y cero constructores con prefijo `crear*` en utilerías compartidas.
5. **Compuerta 1 intocable:** no modificar `proyecto.json`, `guion.json`, `salida/refrigerador_por_detras/audio_tiempos.json` (`160.267 s` / `4808` frames), `mezcla.wav` ni `utileria/anclasPalabras.js`.

### 2.1 Inventario cerrado de piezas y utilería (`utileria/escenaRefri.js`)
- **Constructores compartidos (sin prefijo `crear*`):**
  - `PALETA_REFRI`: paleta cerrada Modo B (`#0C0E13`, cocina `#131620`, acero/esmalte pizarra `#3E4554` / `#525B6E`, herraje `#C8C4B8`, frío `#1E4BFF`, hielo `#48C6FF`, calor `#E64522`, tibio `#F28C28`, cobre `#D9822B`, billete/ok `#2ECC71`, técnico `#D4E137`, tinta `#090B0F`).
  - `titularEditorial(texto, opts)`: titular Montserrat 900 con autoajuste `<= 600 px` dentro de `banda: 'titular'`.
  - `dibujarCocinaBase(capaFondo, opts)`: ambiente de cocina oscuro despejado (zócalo, pared limpia y motas deterministas suaves sin ruido visual).
  - `dibujarRefriSolido(capaHeroe, opts)`: rig 2.5D del refrigerador real con giro continuo frontal (`0`) ↔ perfil (`0.5`) ↔ espalda (`1.0` con rejilla condensadora y nicho del compresor), apertura de puerta, polvo removible y billete de empaque.
  - `dibujarRefriRayosX(capaHeroe, opts)`: rig alineado en rayos X (carcasa fantasma + interior/plato/olla + evaporador + compresor + condensador + tubo capilar + ciclo completo).
  - `aplicarFocoZona(rx, zona, intensidadFoco)`: spotlight que resalta `1` componente al `100 %` y atenúa el resto al `15–20 %`.
  - `dibujarManoTermica(capaHeroe, opts)`: mano/antebrazo editorial limpia para contacto térmico (`beat_01`), alcohol en piel (`beat_04`) y tirón de billete (`beat_20`).
- **Migración ordenada:** durante el piloto (`beats 1, 3, 4`) conviven sin romper `pre:vuelo` respecto al resto (`02, 05..22`), los cuales migrarán por tandas antes de retirar `sistemaRefrigerador.js` / `detallesPorBeat.js` / `camaraContinua.js`.

### 2.2 Tabla obligatoria de dirección por beat (`720×1280` · `30 fps` · `4808` frames)

| Beat | Escena | Foco único (`100 %`; resto `15–20 %`) | Transición | Acción física muda (entra → cambia → sale en `1 s` sin audio) | Ritmo (`fx2d`) | Dur. / FX / Bomba / Hitos `audio_tiempos.json` |
|---|---|---|---|---|---|---|
| `beat_01` | `exterior` | Refrigerador 2 puertas sólido en cocina → espalda caliente y mano | `giro_2d` *(entra `null`)* | Frame 0 sólido en cocina; refri gira en 2D exponiendo rejilla trasera roja; mano se acerca y retrocede de golpe al sentir calor | `anticiparSalida` + golpe `2.18 s` + `llegadaConPeso` + `respirarSutil` | `5.600 s` · FX `flash@2.18` · Sin bomba · `pop_entrada@0.04`, `vapor_silbido@2.18`, `whoosh_rapido@4.30` |
| `beat_02` | `exterior` / `metafora` | Puerta abierta + símbolo «fábrica de frío» tachado | `corte` | Puerta superior entreabierta deja ver aire frío; entra sello grande «FÁBRICA DE FRÍO», tachón firme lo anula (`4.32 s`) y flechas de calor salen de la comida | `anticiparSalida` + impacto tachón + `respirarSutil` | `7.067 s` · Sin FX · Sin bomba · `whoosh_aire@0.04`, `tachon_marcador@4.32`, `sello_goma@5.78` |
| `beat_03` | `rayos_x` | Carcasa sólida → rayos X con plato tibio y evaporador vacío | `rayos_x` | Plato tibio entra y puerta cierra; carcasa se vuelve translúcida; ondas rojas rebotan atrapadas (`3.06 s`) hasta iluminar el conducto evaporador vacío | `llegadaConPeso` + transición `rayos_x` + rebote + `respirarSutil` | `7.133 s` · Sin FX · Sin bomba · `puerta_boveda@0.04`, `impacto_suave@3.06`, `ui_abrir@5.36` |
| `beat_04` | `metafora` | Brazo/piel grande con gota de alcohol azul hirviendo | `match_cut` | Escena limpia sin refri: gota azul cae sobre piel cálida, hierve en vapor (`2.16 s`) succionando flechas de calor rojas y hace *match cut* a cápsula refrigerante | `llegadaConPeso` + ebullición `2.16 s` + `anticiparSalida` match cut | `7.267 s` · FX `flash@2.16` · Sin bomba · `pop_gota@0.04`, `burbujas_gas@2.16`, `succion_vacio@4.66` |
| `beat_05` | `rayos_x` | Serpentín del evaporador tras congelador (`100 %`; resto `16 %`) | `match_cut` | Cápsula refrigerante entra al serpentín del evaporador; líquido helado llena los codos succionando estelas de calor naranja desde los alimentos | `anticiparSalida` + llenado continuo + `respirarSutil` | `7.467 s` · Sin FX · Sin bomba · `whoosh_aire@0.04`, `agua_chorro@2.14`, `encaje_pvc@4.98`, `succion_boveda@5.66` |
| `beat_06` | `rayos_x` | Tramo inferior del evaporador pasando de azul líquido a gas tibio | `camara` | Flujo azul denso se llena de burbujas naranja al absorber calor (`3.48 s`), el gas saturado estanca el flujo y deja de enfriar | `tramo` continuo + pulso saturación + `respirarSutil` | `6.933 s` · Sin FX · Sin bomba · `whoosh_corto@0.04`, `burbuja_02@3.48`, `tick_cuenta@4.98`, `tick_01@5.90` |
| `beat_07` | `metafora` | Válvula de escape soltando gas y billetes/monedas perdidos | `corte` | Escena limpia: válvula abierta escupe nube de gas que se transforma en billetes volando y monedas (`4.40–4.88 s`), cerrada por gran tache rojo (`6.18 s`) | `anticiparSalida` + `llegadaConPeso` tache + `respirarSutil` | `7.467 s` · Sin FX · Sin bomba · `puerta_metal@0.04`, `aire_ventilacion@1.00`, `barrido_papel@4.40`, `moneda@4.88`, `tachon@6.18` |
| `beat_08` | `metafora` | Choque frontal de dos bloques térmicos: gas frío vs cocina tibia | `corte` | Escena limpia: gas frío (`10 °C`) choca contra masa térmica de cocina (`24 °C`); flechas de calor intentan cruzar la barrera y rebotan atrás (`4.58 s`) | `anticiparSalida` + choque elástico + `respirarSutil` | `6.333 s` · Sin FX · Sin bomba · `whoosh_corto@0.04`, `pop@1.70`, `odometro@2.42`, `impacto_suave@4.58`, `glitch@5.58` |
| `beat_09` | `rayos_x` → `macro` | Compresor negro inferior vibrando y aplastando el gas (`100 %`) | `camara` | Base del refri (`15 %`) acerca a la bola negra del compresor; zumba con ondas sonoras (`1.50 s`) y aplasta el flujo de golpe (`4.40 s`) | `llegadaConPeso` + vibración `1.50 s` + golpe `4.40 s` | `6.900 s` · FX `lineasImpacto@4.40` · Sin bomba · `whoosh_entrada@0.04`, `telefono_vibra@1.50`, `clank@3.52`, `boom@4.40`, `latido@5.54` |
| `beat_10` | `macro` | Corte interno limpio de cámara de pistón + termómetro gigante | `camara` | Escena macro: pistón comprime moléculas azules; el volumen se aplasta pasando de azul a bermellón ardiente (`5.20 s`) mientras la columna del termómetro sube al tope | `anticiparSalida` + compresión + `llegadaConPeso` + `respirarSutil` | `7.900 s` · FX `flash@5.20` · Bomba `ARDE A +65 °C@5.20` · `obturador@0.04`, `succion@0.48`, `odometro@2.92`, `bomba_riser_hit@5.20`, `alerta@6.54` |
| `beat_11` | `rayos_x` / `exterior` | Rejilla trasera completa irradiando ondas de calor al cuarto | `giro_2d` | Espalda del refri con la rejilla condensadora al `100 %`; el flujo rojo sube por el zigzag y libera grandes ondas térmicas al aire más fresco (`5.62 s`) | `llegadaConPeso` + irradiación rítmica + `respirarSutil` | `7.533 s` · Sin FX · Sin bomba · `cimientos@0.04`, `encaje_pvc@1.18`, `vapor_silbido@3.78`, `aire_vent@5.62`, `whoosh@6.40` |
| `beat_12` | `rayos_x` | Tramo bajo del condensador cambiando gas rojo a líquido tibio | `camara` | Siguiendo la rejilla hacia abajo, las ondas rojas ceden intensidad y el gas rojo se condensa en gotas gruesas ámbar-naranja acumuladas abajo (`6.56 s`) | `tramo` descenso + condensación + `respirarSutil` | `7.767 s` · Sin FX · Sin bomba · `pop_titulo@0.04`, `whoosh_corto@1.08`, `agua_chorro@3.20`, `pop_gota@5.56`, `sello@6.56` |
| `beat_13` | `macro` | Base del condensador con aguja de manómetro gigante en zona roja | `corte` | Macro limpia de salida inferior + manómetro de gran escala: el líquido llega a `35 °C` y la aguja sube temblando hasta tope rojo de alta presión (`5.46 s`) | `anticiparSalida` aguja + pulso rojo + `respirarSutil` | `8.267 s` · Sin FX · Sin bomba · `whoosh_aire@0.04`, `alerta_ping@2.92`, `tick_cuenta@4.60`, `latido@5.46`, `glitch@6.24` |
| `beat_14` | `macro` | Espiral de cobre estrecha del tubo capilar frenando presión | `match_cut` | El flujo grueso entra en la espiral estrecha de cobre; el cuello de botella desploma súbitamente el manómetro a baja presión (`5.90 s`) | `anticiparSalida` + caída rápida `llegadaConPeso` + `respirarSutil` | `7.267 s` · FX `flash@5.90` · Sin bomba · `obturador@0.04`, `apriete_tuerca@1.72`, `solari_flip@5.30`, `disco_drop@5.90`, `succion@6.52` |
| `beat_15` | `macro` → `rayos_x` | Boquilla capilar ensanchándose al evaporador con congelamiento | `camara` | Chorro fino desemboca en tubo ancho; expansión explosiva pinta cristales de hielo cian y escarcha instantánea (`5.00 s`) rumbo al congelador | `anticiparSalida` + estallido `llegadaConPeso` + `respirarSutil` | `7.133 s` · FX `lineasImpacto@5.00` · Bomba `HIELA A -25 °C@5.00` · `whoosh@0.04`, `boom@2.66`, `vapor@3.00`, `hielo_crujir@5.00`, `brillo@5.48`, `succion@5.96` |
| `beat_16` | `resumen` | Circuito completo del refrigerador en rayos X + clic termostato | `rayos_x` | Vista completa del refri en rayos X con las 4 fases circulando en equilibrio; termostato hace clic verde (`6.10 s`) y apaga en calma el motor | `llegadaConPeso` + circulación armónica + desaceleración | `8.300 s` · Sin FX · Sin bomba · `whoosh@0.04`, `agua@1.50`, `tictac@2.04`, `ui_confirmar@4.14`, `interruptor@6.10`, `ui_cerrar@7.30` |
| `beat_17` | `exterior` | Perfil sólido del refri pegado a `0 cm` de pared + medidor luz | `giro_2d` | Regreso al refri sólido de perfil: pared se cierra a `0 cm` (`1.72 s`), atrapa nube roja atrás y dispara el disco del medidor eléctrico; se desliza a `10 cm` (`7.30 s`) | `llegadaConPeso` pared + sacudida + desliz `anticiparSalida` | `8.067 s` · FX `lineasImpacto@1.72` · Bomba `CALOR ATRAPADO@1.72` · `whoosh@0.04`, `golpe_cara@1.72`, `latido@3.18`, `odometro@5.52`, `alerta@6.60`, `cimientos@7.30` |
| `beat_18` | `exterior` | Espalda sólida del refri cubierta de polvo → barrido de brocha | `giro_2d` | Espalda real opaca bajo manto espeso de pelusa gris que encierra el calor; gran brocha cruza de lado a lado (`3.32 s`) limpiando los tubos hasta brillo limpio | `anticiparSalida` brocha + barrido `llegadaConPeso` + `respirarSutil` | `6.967 s` · Sin FX · Sin bomba · `click@0.04`, `viento_arena@1.56`, `escoba_barrido@3.32`, `succion@4.02`, `ui_activar@5.36`, `brillo@6.32` |
| `beat_19` | `exterior` → `rayos_x` | Puerta sólida abierta con olla caliente → hielo tapando ductos | `rayos_x` | Puerta real abre e ingresa gran olla metálica humeante (`0.86 s`); tras cerrar, rayos X muestran vapor congelándose en bloques sobre ductos (`6.12 s`) | `llegadaConPeso` olla + golpe escarcha + `respirarSutil` | `7.700 s` · FX `lineasImpacto@6.12` · Sin bomba · `puerta_metal@0.04`, `clank@0.86`, `telefono@4.44`, `vapor@5.52`, `hielo_crujir@6.12`, `sello@6.76` |
| `beat_20` | `exterior` | Borde real izquierdo de puerta + goma mordiendo un billete verde | `corte` | Primer plano nítido de la goma de puerta prensando un billete verde (`2.34 s`); mano jala, billete resbala fácil (`3.18 s`) y salen flechas de aire frío + monedas | `anticiparSalida` tirón + desliz `ease.out` + `respirarSutil` | `7.133 s` · Sin FX · Bomba `SALE SIN FRENO@3.18` · `pop_titulo@0.04`, `papel@2.34`, `barrido_papel@3.18`, `aire@4.24`, `moneda@5.72` |
| `beat_21` | `exterior` | Perfil sólido del refri frente a pared con gran regla amarilla `0–10 cm` | `corte` | Perfil del refri real separado del muro; regla visual clara mide `0 · 5 · 10 cm` marcando la distancia óptima (`4.50 s`) con pulso sutil en la franja libre | `llegadaConPeso` regla + desplazamiento `respirarSutil` | `7.067 s` · Sin FX · Sin bomba · `ui_abrir@0.04`, `pop_entrada@0.52`, `click_ui@3.02`, `tick_cuenta@4.50` |
| `beat_22` | `resumen` → `exterior` | Circuito rayos X sano en calma → carcasa sólida cerrando al Frame 0 | `rayos_x` | Refri en rayos X con flujo azul/rojo equilibrado (`1.78 s`); entre `5.75 s` y `7.000 s` vuelve su carcasa sólida de cocina al encuadre exacto de `beat_01` Frame 0 | `llegadaConPeso` + transición `5.75→7.00` a `f0` | `7.000 s` · FX `flash@1.78` · Sin bomba · `cierre_feliz@0.04`, `remate_exito@1.78`, `pop@4.10`, `whoosh_entrada@5.75` |

### 2.3 Mapa cerrado de SFX (`103` eventos reales en `audio_tiempos.json`)
Todos los beats mantienen exactamente los `103` eventos WAV validados en Compuerta 1 (`audio_tiempos.json`), música `stupy_doo_audio_1_original` a `-8 dB` y alineación `anclasPalabras.js` intacta.

### 2.4 Ejecución y validación por tandas (`rescate visual`)
1. **Piloto (beats `1, 3, 4`):** `npm.cmd run pre:vuelo`, `npm.cmd run lint:beats`, `npm.cmd run ver:beats -- --proyecto=refrigerador_por_detras --beats=1,3,4` e inspección con visión de `ver_beats.png`.
2. **Tandas siguientes (Partes 2–5):** completar beats restantes, retirar utilería legacy, validar `1..22` completo (incluido `loop_diff_hero < 0.02`), `qa`, `mezcla:pro --publicar`, `render:rapido` e inspección del MP4 final.
