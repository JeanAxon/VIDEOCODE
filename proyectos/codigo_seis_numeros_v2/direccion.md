# Dirección — `codigo_seis_numeros_v2` (Estudio 3D con rótulos)

**Metáfora maestra:** una **llave física de latón con seis tambores numerados (`4-8-2-9-1-7`)** es la única llave de la puerta de tu WhatsApp: cada vez que cruza de tu teléfono a otro, un candado rojo cierra tu sesión y tu propia foto se acopla como careta en la pantalla del ladrón, hasta que tu chip forja una llave nueva y colocas tu propio candado de dos pasos.

**Estilo confirmado por el dueño:** «Estudio 3D con rótulos» (`estudio_3d` + `3d_con_rotulos_2d`, skill `vc-estudio3d`). Modo: **Pesado** (todo en automático, manteniendo el acabado PBR/escultórico de los objetos que ya existen en el canal).

> **Nota técnica de API:** en Estudio 3D cada beat se compone con `componerEscena3D` y 2 a 4 planos de `planosCamara` creados mediante `construirPlanoCine3D` (`PLANOS_CINE_3D` de `@libreria/estudio3d/index.js`). `componerEscenaCine` y `npm run partitura` pertenecen al motor 2D `escenas/2` (`libreria/papel2d/cine.js`) y no aplican a proyectos Estudio 3D (además aún no existe `utileria/anclasPalabras.js` porque falta sintetizar la voz). La partitura por palabra de los 15 beats queda verificada en `storyboard.md` para sincronizarla con `audio_tiempos.json` en la estación de escenas.

---

## Diagnóstico de la muestra y corrección del fondo claro

Al revisar `salida/codigo_seis_numeros_v2/muestras/comparacion.png` y `muestras/drama_persona/proyecto.js`:
1. **Por qué se veía beige claro:** `oscurecerSalaNocturna(sala.grupo, 0.36)` solo multiplicó `material.color`, pero `crearEscenarioSalaHogar3D` usa paredes y piso claros con `map`/luz ambiental que, sumados a `keyInt: 1.75`, `hemiInt: 0.6`, `luzRostro: 2.0` y `toneMappingExposure: 1.02`, devolvieron la escena a tono crema diurno.
2. **Por qué chocaba la composición:** `pedestal` (`x: 0.38, z: -0.45`) y `pedExtrano` (`x: 0.36, z: -0.18`) quedaron encimados en línea de cámara.

**Receta obligatoria de noche/tensión (aplicar en todos los beats):**
- **Base óptica:** `crearEntornoEstudioPMREM(renderizador, { oscuro: true })`, `toneMapping: THREE.ACESFilmicToneMapping`, `toneMappingExposure: 0.96`, `shadowMap.type: THREE.PCFSoftShadowMap`.
- **Materiales de sala (reemplazar en `escenario_sala_nocturna`):** paredes gris-pizarra azulado (`#111b2c`–`#182538`, `roughness: 0.88`, `metalness: 0.04`), zócalos `#0d1523`, piso nogal oscuro satinado (`#1f1916`, `roughness: 0.58`), ventana con cielo nocturno `#08111f` y bruma azul tenue. Ningún plano de pared debe superar luminancia sRGB `0.18`.
- **Luces:** look base `LOOKS_CINE_3D.noir_electrico` ajustado: `fondoHex: 0x0b1220`, `nieblaHex: 0x0f192d`, `keyInt: 1.05` (lámpara cálida `#ffcb85` concentrada en personaje y mesa, no en la pared), `hemiInt: 0.32` (`#315494` cielo / `#0c1322` suelo), `rimInt: 1.85` (`#38bdf8` cian lateral/trasero para recortar siluetas y metales PBR). En los picos de alerta (Beats 02, 06, 09, 12) cambiar a `LOOKS_CINE_3D.alerta_dramatica` con `rimColor: 0xef4444` y mantener sombras azul-índigo legibles (nunca negro absoluto ni lavado blanco).
- **Cierre cálido (Beat 15):** la lámpara de la sala de los papás sube suavemente a `#ffcf8a` (conservando el fondo nocturno `#111b2c`), pasando de frío/tensión a resguardo familiar.
- **Separación de pedestales/teléfonos (anti-solape):** mínimo `0.70 m` entre centros en eje X cuando aparezcan dos teléfonos en cuadro (`tú` en `-0.48 m`, `extraño` en `+0.48 m`, o profundidad escalonada `z = -0.15` vs `-0.95` con ángulo lateral).

---

## Enfoque propio

- **Diferencia frente a videos recientes (`desenchufas_tus_aparatos_todos` y `empleado_del_mes`):**
  - `desenchufas_tus_aparatos_todos` es una casa en corte frontal iluminada por cables desde el zócalo, casi sin caras (predominan manos). `empleado_del_mes` es comedia 2D de oficina en múltiples escenarios con humor corporal.
  - **`codigo_seis_numeros_v2`** es un **thriller doméstico nocturno de escala mesa-rostro**: combina actuación cercana de rostros (`crearPersonajeEstudio3D`) con **maqueta física PBR en primer plano** (latón cepillado, acero, aluminio biselado, vidrio de bóveda y nano-SIM), alternando el cuarto oscuro de tu casa con un set de escritorio oscuro de alta precisión donde ocurren los mecanismos invisibles del robo.
- **Qué se siente y qué plano lo cuenta:**
  - **Gancho (Beat 01 · alarma inmediata):** plano `PM_ACCION` → `HOLANDES_TENSION` sobre la llave de latón volando → `DOLLY_ZOOM_SHOCK` en el candado rojo cayendo y el rostro de `tú` en `panico`.
  - **Giro doble (Beat 06 · intrusión silenciosa; Beat 11 · alivio inesperado):** en Beat 06 un plano lento `PG_ESTABLECIMIENTO` a `03:17` junto a la cama revela que ni siquiera tocaste el teléfono; en Beat 11 `ORBITA_REVELACION` gira 120° detrás del calendario de 7 días para mostrar que el extraño **ya fue expulsado** al otro lado del cristal.
  - **Cierre (Beat 15 · calma y protección):** plano medio cálido con `papás` leyendo el aviso, encuadre espejo del inicio pero con el candado verde en tu teléfono y la llave de latón apagada e inútil frente a ti.
- **Piezas nuevas propias:** 10 piezas PBR/escultóricas detalladas más abajo (bóveda de chats cifrados, marco-careta de foto de perfil, contestador/buzón de voz, bandeja de correo muerta, chip nano-SIM en bandeja, calendario flip de 7 días, escudo/llave de dos pasos, red de cadena de nodos y 2 escenarios nocturnos propios) + 10 pantallas nuevas de teléfono.

---

## El mundo y los escenarios (medidas en metros, suelo `y = 0`)

Tres zonas conectadas dentro de la misma noche (misma dirección de luz de ventana y misma paleta azul-pizarra):

| Zona | Uso (beats) | Dimensiones y contenido fijo |
|---|---|---|
| **1. Sala nocturna (`escenario_sala_nocturna`)** | 01, 02, 03, 04, 08, 10, 14, 15 | `4.8 × 3.2 × 2.8 m`, paredes `#111b2c`. Ventana trasera con noche urbana (`x = -1.2, z = -1.55`). Escritorio PBR o pedestales en primer plano (`z = -0.35`, separados `≥ 0.70 m`). Lámpara de pie/mesa cálida (`2700K`) a la izquierda (`x = -1.35`). Sin pared frontal para cámara 9:16. |
| **2. Mesa de mecanismo oscuro (`crearPlataformaEstudio` + `crearMesaEscritorioPBR`)** | 05, 07, 09, 11, 12, 13 (y cortes macro en 01, 04, 10) | Disco radial `#0d1524` (radio `4.2 m`) + mesa de madera oscura PBR (`ancho 3.4 m, fondo 1.15 m, altura 0.78 m`). Todos los objetos mecánicos (llave, candado, bóveda, buzón, bandeja de correo, SIM, calendario, escudo) se apoyan con `0 mm` de flotación en `y = 0.78 m`. |
| **3. Recámara de madrugada (`escenario_cuarto_madrugada`)** | 06 | Esquina nocturna con cama (`crearCama`, ropa `#1b2940`), almohada (`crearAlmohada`), buró oscuro (`x = 0.65, y = 0..0.62`), despertador (`crearDespertador` marcando `03:17`) y celular boca arriba vibrando tenue junto a él. |

---

## Elenco (consistente en todo el video, `crearPersonajeEstudio3D`)

| Personaje | Vestuario y rasgos (constantes) | Beats | Emociones clave (`EXPRESIONES_3D`) |
|---|---|---|---|
| `tú` | Camisa turquesa `#2b6f7c`, pantalón `#1b2432`, cabello café `#2a1d17` con copete, piel `#e6b18f` (`altura: 1.78 m`, igual que la muestra elegida) | 01, 02, 03, 04, 05, 06, 09, 10, 11, 12, 13, 14, 15 | `neutral` → `sorpresa` → `panico` → `confundido` → `dormido` → `decepcion` → `determinado` → `alivio` → `feliz` |
| `extrano` | Sudadera/capucha oscura `#0e1420`, pantalón `#0b0f18`, piel en sombra con rim cian/rojo (`altura: 1.82 m`, nunca rostro frontal nítido) | 01, 03, 05, 07, 08, 10, 11, 12 | `smug` / `malvado` (en silueta), `sorpresa` (expulsado en Beat 10–11) |
| `hermana` | Suéter terracota `#b86b3d`, pantalón `#232d3d`, cabello oscuro ondulado | 03, 04 (en pantalla/recuerdo), 14 | `confundido`, `panico` → `alivio` |
| `hijo` | Sudadera verde `#3d7a5a`, pantalón `#1e293b` | 02 | `sorpresa`, `panico` |
| `primo` | Suéter azul acero `#3e5478`, pantalón `#1a2333` | 08 | `confundido`, `sorpresa` |
| `papas` (mamá y papá) | Cárdigan índigo `#2d3f66` y suéter vino apagado `#5c2f3b`, gafas sencillas | 15 | `neutral` → `determinado` → `alivio` |

---

## Reglas de imagen, paleta y rótulos 2D (`3d_con_rotulos_2d`)

1. **Códigos de color fijos (significado único):**
   - **Latón dorado `#e6b64c` / ámbar `#f59e0b`:** código de 6 números temporal (`4-8-2-9-1-7`) y alertas de buzón (`0000` / `1234`) / espera `7 días`.
   - **Rojo alerta `#ef4444`:** sesión cerrada, candado del atacante, correo muerto y peligro de suplantación.
   - **Cian eléctrico `#38bdf8`:** puente de datos, pantalla del extraño, luz de borde nocturna.
   - **Verde esmeralda `#10b981`:** lo que **sí** te protege (bóveda cifrada intacta, llave nueva desde tu chip `7-1-5-3-0-8`, verificación en dos pasos, llamada real a tu hermana, mensaje enviado a papás).
2. **Franjas limpias en 9:16:**
   - **Superior (`y = 56..210`):** un solo rótulo 2D por instante (máximo 5 palabras o los 6 dígitos, `font-size ≥ 28 px` reales, fondo `rgba(8,14,26,0.92)` con borde del color semántico).
   - **Centro (`y = 220..860`):** rostros, teléfonos y objetos PBR héroe. **Nunca** tapar ojos ni bocas con tarjetas 2D.
   - **Inferior (`y > 860`):** reservado a subtítulos del motor.
3. **Veracidad según `investigacion.md`:**
   - Beat 05: mostrar con claridad **0 mensajes antiguos leídos** (la bóveda cifrada rebota al ladrón).
   - Beat 07: mencionar **`0000`** y **`1234`**.
   - Beat 08: pago genérico (`PAGO ENVIADO`) sin bancos ni redes locales (ni Bizum ni SPEI).
   - Beat 09: bandeja `SOPORTE · SIN ATENCIÓN` (sin afirmar que el correo recupera cuentas).
   - Beat 11: los 7 días bloquean **tu** entrada, **no** mantienen dentro al extraño (él ya fue expulsado por tu código nuevo).
   - Beat 13: verificación con **contraseña segura (≥ 8 caracteres, letra + número) + tu correo**, sin presentar solo el PIN antiguo de 6 dígitos como única opción.

---

## Alternativas (frases clave)

| Frase | Idea A | Idea B | Idea C | Elegida y por qué |
|---|---|---|---|---|
| "Mandas ese código de seis números y tu WhatsApp se cierra ese minuto." | Un SMS gigante se pone rojo en la pantalla | La llave de latón de 6 tambores vuela de tu teléfono al del extraño; cae un candado rojo y tu cara se encoge de golpe | Dos íconos de chat se intercambian con flecha | **B:** mantiene la metáfora física PBR y el impacto emocional en los primeros 3 s |
| "El ladrón no puede leer tus conversaciones viejas... pero sí roba tu foto y tus grupos familiares." | Una lista de texto con palomita y tache | El extraño forcejea con una bóveda blindada de cristal llena de burbujas viejas y no saca nada; luego despega tu marco-careta y un racimo de 3 grupos | Dos pantallas lado a lado con íconos planos | **B:** contrasta al instante lo blindado vs. lo expuesto sin leer |
| "La llamada llega de madrugada y cae directo a tu buzón sin avisarte." | Un reloj girando sobre fondo negro | Esquina de recámara a las `03:17`: tú dormido, el teléfono apenas vibra y una onda roja se cuela directo al contestador con clave `0000` | Un ícono de buzón vibrando en el centro | **B:** se siente vulnerable y real; prepara la clave de fábrica del Beat 07 |
| "Pero casi nadie sabe que él ya salió con tu código nuevo." | Un rótulo verde que dice "Expulsado" | La cámara orbita detrás del calendario de `7 DÍAS` y muestra el teléfono del extraño ya bloqueado en rojo y su silueta apartándose | Dos barras de tiempo comparadas | **B:** sorpresa visual espacial que resuelve el mito de los 7 días en una sola toma |
| "Mándaselo hoy a tus papás antes de que les escriban con tu cara." | Botón grande de compartir flotando | Encuadre espejo del Beat 01 pero con luz cálida: tus papás reciben el video con candado verde en su mesa mientras la llave vieja cae inerte | Pantalla final con texto de consejo | **B:** cierra la metáfora de la llave y el arco emocional familiar sin sonar a anuncio |

---

## Piezas 3D (inventario reutilizado vs. nuevas de alta calidad para `piezas.json`)

### A. Reutilizadas (ya existen y tienen alta calidad verificada)
| Origen | Exportaciones a usar | Dónde |
|---|---|---|
| `proyectos/codigo_seis_numeros_v2/muestras/mecanismo_llave/piezas_estafa.js` | `crearEntornoEstudioPMREM`, `crearPlataformaEstudio`, `crearTelefonoProcedural`, `crearLlaveSeisDigitos`, `crearCandadoMecanico`, `crearMesaEscritorioPBR`, `crearPedestalTelefono`, `crearPuenteDatos3D` (con `oscurecerSalaNocturna` reforzado en `escenarios_noche.js`) | Todos los beats (llave, candado, teléfonos, mesa, pedestales, puente de datos) |
| `@libreria/estudio3d/index.js` | `crearPersonajeEstudio3D`, `crearEscenarioSalaHogar3D` (re-tintado oscuro), `aplicarLookCine3D`, `componerEscena3D`, `construirPlanoCine3D`, `crearEfectosAtmosfera3D`, `crearSombraContacto3D` | Elenco, dirección de cámara (8 planos), looks, atmósfera y compositor |
| `proyectos/cuenta_congelada_definitivo/utileria/papeles.js` | `crearSobre`, `crearBilletes`, `crearBillete`, `crearHumo`, `crearRetrato` | Beats 02, 08 (billetes), Beat 09 (pila de sobres), Beat 09 (polvo/humo) |
| `proyectos/cuenta_congelada_definitivo/utileria/mano.js` | `crearMano` (`POSES_MANO`) | Inserciones macro cuando un dedo pulsa tecla/código o sostiene el chip SIM (Beats 07, 10, 13) |
| `proyectos/piezas_directo/utileria/dormitorio.js` | `crearCama`, `crearCojin`, `crearAlmohada` | Beat 06 (`escenario_cuarto_madrugada`, re-tintados a paleta nocturna `#1b2940`) |
| `proyectos/piezas_directo/utileria/mostrador.js` | `crearDespertador` | Beat 06 (ajustar carátula `CanvasTexture` a `03:17`) |
| `proyectos/lavar_el_pollo/utileria/prop_b18.js` | `crearTimbre` | Beats 06 y 14 (ondas sutiles de llamada/vibración) |

### B. Extensión de pantallas en `utileria/pantallas_extra.js` (mismo acabado `CanvasTexture` que `piezas_estafa.js`)
Sin modificar `piezas_estafa.js` (se conservan `'sms_codigo'`, `'bloqueado'`, `'extrano_nombre'` intactos), agregar generador de 10 modos nuevos: `'chat_hijo_urgente'`, `'chat_hermana_error'`, `'grupos_familiares'`, `'llamada_madrugada'`, `'pago_enviado'`, `'codigo_nuevo_sim'`, `'espera_siete_dias'`, `'ajustes_dos_pasos'`, `'llamada_hermana'`, `'chat_papas_enviado'`.

### C. Piezas 3D NUEVAS PBR/escultóricas (obligatorio incluir en `piezas.json`)
Todas con biseles (`ExtrudeGeometry` con `bevelEnabled: true`), `CanvasTexture` procedural determinista (0 imágenes externas), materiales `MeshStandardMaterial` calibrados para `PMREM` oscuro (`metalness`/`roughness` físicos) y apoyo exacto en `y = 0` o superficie de mesa (`0 mm` de flotación).

| # | ID para `piezas.json` | Medidas (m) | Rasgos escultóricos y PBR que la hacen reconocible | Beat héroe (seg est.) |
|---|---|---|---|---|
| 1 | `escenario_sala_nocturna` | `4.8 × 3.2 × 2.8` | Reconstrucción nocturna de `crearEscenarioSalaHogar3D`: paredes pizarra azul `#111b2c`, duela nogal oscuro `#1f1916`, ventana con ciudad nocturna, lámpara cálida regulable (cero beige claro) | `beat_01` (0.8 s) |
| 2 | `boveda_chats_cifrados` | `0.58 × 0.48 × 0.42` | Caja fuerte de acero cepillado con bordes biselados, volante/manija moleteada, puerta gruesa con cristal templado mostrando burbujas de chats antiguos adentro y emblema verde de cifrado | `beat_05` (2.2 s) |
| 3 | `marco_foto_perfil` | `0.38 × 0.46 × 0.04` | Marco de aluminio anodizado con retratos de `tú`/`hermana` (render o canvas estilizado limpio) desmontable como **careta magnética** que se acopla al teléfono del extraño | `beat_05` (6.4 s) |
| 4 | `escenario_cuarto_madrugada` | `3.6 × 3.0 × 2.6` | Esquina de recámara nocturna reutilizando `crearCama`, `crearAlmohada` y `crearDespertador` (`03:17`) + buró nogal oscuro con celular boca arriba y cortina traslúcida azul noche | `beat_06` (4.6 s) |
| 5 | `contestador_buzon_voz` | `0.54 × 0.28 × 0.34` | Buzón de voz PBR (aluminio oscuro `#182230`, rejilla perforada, pantalla LED con forma de onda grabada, botones numéricos iluminados `0-0-0-0` / `1-2-3-4` y ranura vulnerable con piloto rojo/ámbar) | `beat_07` (3.2 s) |
| 6 | `red_cadena_nodos` | `2.20 × 0.90 × 1.10` | Maqueta en abanico de 4 pedestales mini con marcos de avatar y arcos `crearPuenteDatos3D` que se encienden en dominó: `Hermana → Tú → Hijo → Primo` | `beat_08` (2.5 s) |
| 7 | `bandeja_correo_muerta` | `0.58 × 0.34 × 0.44` | Bandeja metálica de correo de oficina (`SOPORTE · SIN ATENCIÓN`) con ranura atascada, pila creciente de `crearSobre`, LED apagado y ligera malla/polvo en la esquina | `beat_09` (5.0 s) |
| 8 | `chip_sim_con_bandeja` | `0.32 × 0.44 × 0.03` | Escala macro de escritorio: bandeja eyectora de acero cepillado + tarjeta nano-SIM biselada con contactos dorados grabados (`CanvasTexture` de pistas) + alfiler extractor | `beat_10` (3.4 s) |
| 9 | `calendario_siete_dias` | `0.62 × 0.56 × 0.24` | Calendario flip mecánico de anillas de acero sobre base oscura PBR, 7 placas gruesas `DÍA 1`..`DÍA 7` que giran una a una + soporte superior para candado ámbar | `beat_11` (2.1 s) |
| 10 | `llave_dos_pasos_escudo` | `0.56 × 0.64 × 0.14` | Escudo/cerradura definitiva en aluminio, cristal zafiro y núcleo esmeralda `#10b981`, ranura con 8+ bloques alfanuméricos (`K9m2·x7P4`) y ranura lateral para cápsula de correo propio | `beat_13` (5.4 s) |

---

## Desglose de los 15 beats (2 a 4 planos cinematográficos cada uno)

Duración estimada total: ~140 s (15 beats, 46 planos, ~1 plano cada 3 s / 1 acción cada 1.5–2.2 s). Se recalcula al milisegundo al recibir `audio_tiempos.json`.

| Beat | Zona y look | Planos (`PLANOS_CINE_3D`) | Se ve / Pasa / Se mide / Se siente |
|---|---|---|---|
| **01** | Sala nocturna · `noir_electrico` | 3: `PM_ACCION` → `HOLANDES_TENSION` → `DOLLY_ZOOM_SHOCK` | Llave `4-8-2-9-1-7` sale por puente cian al teléfono del extraño; candado rojo cierra tu sesión; `tú` pasa a `panico`. Rótulo: `CÓDIGO · 6 NÚMEROS` → `SESIÓN CERRADA`. Alarma inmediata (3 cambios en primeros 3 s). |
| **02** | Sala nocturna · `alerta_dramatica` | 3: `PP_EMOCION` → `OTS_CONFRONTACION` → `HOLANDES_TENSION` | `hijo` recibe `'chat_hijo_urgente'` + fajo `crearBilletes`; corte a `tú` intentando entrar en su teléfono `'bloqueado'`, candado rojo rebotando. Angustia impotente. |
| **03** | Sala nocturna → red · `noir_electrico` | 3: `PP_EMOCION` → `ORBITA_REVELACION` → `PM_ACCION` | `tú` (`confundido`) mira el número de `hermana`; cámara orbita y revela la `red_cadena_nodos`: `hermana` ya tenía un candado rojo y la misma llave salió de ella antes. Intriga. |
| **04** | Mesa oscura · `noir_electrico` | 3: `PM_ACCION` → `CONTRAPICADO_HEROE` → `OTS_CONFRONTACION` | Burbuja `'chat_hermana_error'` en teléfono izquierdo; se despega y revela la **llave oficial de latón** (`llave_seis_digitos`) encajando en el cilindro del teléfono derecho. Rótulo: `LLAVE OFICIAL`. Desengaño. |
| **05** | Mesa oscura · `noir_electrico` | 4: `PG_ESTABLECIMIENTO` → `PM_ACCION` → `PP_EMOCION` → `HOLANDES_TENSION` | `extrano` empuja la `boveda_chats_cifrados` (verde, 0 mensajes salen); se rinde, gira hacia `marco_foto_perfil` + 3 iconos `'grupos_familiares'`, los despega y se los lleva. Claridad tensa. |
| **06** | Cuarto de madrugada · `alerta_dramatica` | 3: `PG_ESTABLECIMIENTO` → `PM_ACCION` → `HOLANDES_TENSION` | Despertador `03:17`, `tú` dormido (`dormido`), celular vibra tenue (`crearTimbre`) en `'llamada_madrugada'`; tras pausa dramática el haz rojo se desvía directo al `contestador_buzon_voz`. Vulnerabilidad silenciosa. |
| **07** | Mesa oscura · `alerta_dramatica` | 3: `CONTRAPICADO_HEROE` → `PP_EMOCION` → `DOLLY_ZOOM_SHOCK` | Macro del `contestador_buzon_voz`: teclado resalta `0000` y `1234` (rótulo alterno). La silueta de `extrano` pulsa `1-2-3-4`, se abre la tapa y la onda sonora emite la llave `4-8-2-9-1-7`. Alerta práctica. |
| **08** | Sala nocturna + red · `noir_electrico` | 3: `ORBITA_REVELACION` → `OTS_CONFRONTACION` → `PP_EMOCION` | `red_cadena_nodos` se extiende a 3 contactos; `marco_foto_perfil` de `tú` se acopla al teléfono del extraño; `primo` mira tu cara (`'pago_enviado'`) y empuja `crearBilletes` sin llamar. Dolor de cadena. |
| **09** | Mesa oscura · `alerta_dramatica` | 3: `PG_ESTABLECIMIENTO` → `PM_ACCION` → `PP_EMOCION` | Lluvia de `crearSobre` vuela al escritorio y se apila en `bandeja_correo_muerta` (`SOPORTE · SIN ATENCIÓN`). LED gris/rojo muerto, polvo y sellos quietos. Rótulo: `BANDEJA SIN ATENCIÓN`. Frustración. |
| **10** | Sala / mesa · `noir_electrico` | 3: `PM_ACCION` → `CONTRAPICADO_HEROE` → `DOLLY_ZOOM_SHOCK` | `tú` (`determinado`) coloca `chip_sim_con_bandeja` sobre la mesa; emerge una **llave nueva verde-latón** (`7-1-5-3-0-8`), entra en tu teléfono y una onda verde corre por el puente y **expulsa** a `extrano` (`sorpresa`). Alivio activo. |
| **11** | Mesa oscura · `noir_electrico` | 3: `PM_ACCION` → `ORBITA_REVELACION` → `PP_EMOCION` | Frente: tu pantalla `'espera_siete_dias'` + `calendario_siete_dias` con candado ámbar. Giro orbital de 120° (`ORBITA_REVELACION`): detrás, el teléfono del `extrano` está en `'bloqueado'` rojo y vacío. Rótulo: `ÉL YA SALIÓ`. Revelación. |
| **12** | Mesa oscura · `alerta_dramatica` | 3: `HOLANDES_TENSION` → `PG_ESTABLECIMIENTO` → `PP_EMOCION` | Las 7 placas del `calendario_siete_dias` caen rápido en abanico (`DÍA 1` → `DÍA 7`); mientras no pides tu llave nueva, la `red_cadena_nodos` repite tu careta entre tu familia. Rótulo: `NO ESPERES 7 DÍAS`. Urgencia. |
| **13** | Mesa oscura · `noir_electrico` | 3: `PM_ACCION` → `CONTRAPICADO_HEROE` → `PP_EMOCION` | Teléfono en `'ajustes_dos_pasos'` junto a `llave_dos_pasos_escudo`: encajan los 8+ bloques de contraseña (`K9m2·x7P4`) y la cápsula de tu correo propio; el escudo se ilumina verde y `candado_mecanico` verde se cierra firme. Seguridad. |
| **14** | Mesa → sala nocturna · `noir_electrico` | 3: `PM_ACCION` → `OTS_CONFRONTACION` → `PP_EMOCION` | Mano cambia clave del `contestador_buzon_voz` (piloto pasa de rojo a verde apagado); corte a `tú` y `hermana` en llamada real (`'llamada_hermana'`, `crearTimbre` verde) ambos en `alivio`. Control recuperado. |
| **15** | Sala nocturna cálida · `noir_electrico` (lámpara `2700K` cálida) | 3: `PM_ACCION` → `ORBITA_REVELACION` → `PG_ESTABLECIMIENTO` | La llave de latón vieja reposa inerte sobre la mesa junto al candado verde de tu teléfono; `tú` toca enviar (`'chat_papas_enviado'`), cámara abre hacia `papas` viendo el mensaje tranquilos bajo luz cálida. Rótulo: `MÁNDALO HOY`. Resguardo. |

---

## Crítica visual

| Fotograma | Qué está flojo | Qué cambié |
|---|---|---|
| `beat_05` (`05_2.5.jpg`), `beat_08` (`08_3.jpg`), `beat_10` (`10_3.jpg`), `beat_12` (`12_3.jpg`) | Recorte lateral en plano 9:16: en `05` se cortaban el marco de perfil y el teléfono del extraño; en `08` `primo` apenas asomaba por la derecha; en `10` se cortaban `SESIÓN CERRADA` y `extrano` y la tarjeta SIM tapaba la llave nueva; en `12` se cortaba el calendario `DÍA 7` a la izquierda y la hoja abatible tapaba el retrato `TÚ`. | Abrí distancias/FOV (`2.34–2.76 m`, `54–56°`), compacté la `red_cadena_nodos` (`0.54`) y `primo`/`telPrimo` en `08`, bajé el chip SIM (`0.58`) y elevé la llave verde en `10`, y subí la tarima trasera (`depth: 0.24`) en `12`. Recaptura limpia sin recortes ni solapes. |
| `beat_06` (`06_3.jpg`) y `beat_11` (`11_3.5.jpg` → `11_5.8.jpg`) | En `06` la cabeza de `tu` dormido quedaba cortada en el borde izquierdo junto al buró; en `11` la órbita a `3.5 s` recortaba el teléfono izquierdo y el rótulo `ÉL YA SALIÓ` aparecía antes de mostrar la pantalla roja trasera. | Reencuadré `PG_ESTABLECIMIENTO` en `06` (`x=-0.24..-0.10, z=2.68..2.48, fov=56°`) con leve giro hacia cámara (`0.35`); amplié radio de `ORBITA_REVELACION` en `11` (`2.46 m, fov=56°`) y retrasé `ÉL YA SALIÓ` a `3.75 s`. `11_5.8` ya revela completo el teléfono `SESIÓN CERRADA` y a `extrano` derrotado. |
| `beat_07` (`07_3.jpg` / `07_3.9.jpg`), `beat_13` (`13_3.5.jpg`) y `beat_14` (`14_1.35.jpg` / `14_4.jpg`) | En `07` el contestador recortaba botones izquierdos y la mano flotaba 25 cm adelante del teclado; en `13` la manga cruzaba y tapaba la mitad derecha de `K9m2·x7P4` y se cortaba la cápsula `@ CORREO PROPIO`; en `14` la luz verde teñía caras con gesto tenso y las mangas de `07`/`13` dejaban borde cortado dentro de cuadro. | Calculé coordenadas exactas de las teclas del contestador (`07`, `14`) y bloques del escudo (`13`); reorienté `mano` desde abajo-derecha (`13`/`14`) con manga extendida (`1.35 * escala`) fuera de cuadro; abrí `CONTRAPICADO_HEROE` en `13` (`z=1.88..1.78`) y equilibré relleno cálido/expresiones `alivio` en `14`. |
| `beat_15` (`15_4.5.jpg` → `15_6.5.jpg`) | En `15` se recortaban los hombros exteriores de `tu` y `papa`, y el borde inferior del teléfono quedaba muy cerca de la franja de subtítulos (`y=860 px`). | Acerqué al elenco (`±0.44 m`), alejé cámara (`z=2.42..2.68 m, fov=56°`) y bajé el objetivo (`y=0.88..0.90`). Recaptura `15_6.5` muestra a los tres completos bajo luz cálida y `chat_papas_enviado` despejado. |
