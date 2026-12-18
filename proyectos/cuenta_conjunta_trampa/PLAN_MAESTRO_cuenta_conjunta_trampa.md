# PLAN MAESTRO VIRAL — `cuenta_conjunta_trampa`
> **«Lo que pasa el día que pones tu cuenta de banco a nombre de dos personas»**
>
> **Motor:** VIDEOCODE · Papel 2D Cinético de Estudio (`@libreria/papel2d/index.js`)
> **Formato:** `720×1280` (render maestro `1080×1920` @ 30 fps) · Vertical `9:16` · Duración objetivo: **2:18 – 2:26 (138–146 s · 22 beats)**
> **Idioma y audiencia:** Español neutro panhispánico · Optimizado para **EE. UU. hispano + México** (~60 % de la audiencia comprobada de la cuenta) y extensible a toda Latinoamérica.
> **Aviso editorial obligatorio:** Contenido informativo y educativo; no constituye asesoría legal ni financiera.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 3/12/2026, 19:57:43)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=cuenta_conjunta_trampa` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-22`, `--visto=mp4`.

**Progreso:** **0/9 pasos listos** · **Gasto:** sin medición aún (`npm run tokens:runs` al cerrar cada fase)

### ▶ SIGUIENTE PASO: `C1.1` — Guion y manifiesto (`proyecto.json` + `guion.json`)
```bash
Ver Prompt Compuerta 1 (Fase 1A) en este plan
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [ ] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | falta crear |
| [ ] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | sin audio · sin anclas |
| [ ] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | sin ejecutar |
| [ ] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:no · proyecto.js:no · utilería:0 · beats:0/22 |
| [ ] | C2.1 | Tanda visual beats 1..6 + visión | 0/6 beats en disco |
| [ ] | C2.2 | Tanda visual beats 7..12 + visión | 0/6 beats en disco |
| [ ] | C2.3 | Tanda visual beats 13..18 + visión | 0/6 beats en disco |
| [ ] | C2.4 | Tanda visual beats 19..22 + visión | 0/4 beats en disco |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:no · mezcla_pro:no · mp4:no |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Por qué este tema es una bomba viral (y qué heredamos de los ganadores)

1. **Secuela espiritual perfecta de `cuenta_congelada` (con ángulo y huella 100 % nuevos):** mucha gente que vio `cuenta_congelada` cree que la solución fácil es *"poner a su pareja o a un hijo como cotitular"*. Este video destapa los **3 riesgos legales y bancarios** de hacerlo sin saber la letra del contrato.
2. **Dos golpes de realidad verificables:**
   - En una cuenta indistinta (`O`), cualquiera de los dos puede vaciar el **100 %** sin permiso y para el banco es legal.
   - Si el otro titular sufre un **embargo judicial o deuda fiscal**, un juez puede congelar la cuenta conjunta aunque cada dólar haya salido de tu trabajo.
3. **Debate de pareja explosivo en comentarios:** *"¿En pareja tendrías cuenta de banco conjunta o cada quien su cuenta aparte?"* genera cientos de respuestas espontáneas de ambos bandos.
4. **Huella 100 % original:** concepto visual propio (**«La llave doble»**: petróleo oscuro `#0F2422` + bóveda dividida + dos llaves metálicas + 3 alcancías al final), música nueva (`fondo_llave_v1.wav` en Do menor, 122 BPM) y guion nuevo.

---

## 1. Estrategia especializada de viralidad (Ganchos, Retención, Comentarios y Compartidas)

### 1.1 Ingeniería del Gancho (0.0 s – 4.8 s) — Meta: retención a 3 s ≥ 65 %
- **Frame 0 = Portada sin fundido (`X6_INICIAL`):** Fondo verde petróleo oscuro `#0F2422`. Al centro, una bóveda/tarjeta bancaria dividida en dos con **dos llaves** (dorada y plateada); por un lado salen billetes volando y por el otro apunta un sello rojo `EMBARGO`. Titular arriba: **`CUENTA CONJUNTA`** (`CONJUNTA` en amarillo `#FFD23F`).
- **Frase 1 (choque directo):** *"El día que pones tu cuenta de banco a nombre de dos personas, le das llave completa de tus ahorros... y también a sus deudas."*
- **Ganchos alternativos A/B (solo si 3 s < 55 % a las 2 h, en pieza nueva):**
  - **Gancho B:** *"Muchos abren una cuenta conjunta con su pareja o un hijo para proteger su dinero... y terminan exponiéndolo al doble de riesgo."*
  - **Gancho C:** *"¿Tienes cuenta bancaria a nombre de dos personas? Mira qué pasa si al otro titular lo embargan mañana."*

### 1.2 Arquitectura de Retención (> 2 min · 1 bucle abierto + 4 re-ganchos cada ~22 s)

| Minuto | Beat | Mecanismo de retención | Línea exacta |
|---|---|---|---|
| `0:00` | B01 | **Gancho de choque** | *"Le das llave completa de tus ahorros... y también a sus deudas."* |
| `0:12` | B03 | **Bucle abierto maestro** | *"Antes de compartir una cuenta bancaria hay tres riesgos ocultos, y el tercero golpea incluso a familias que nunca se pelean."* (Riesgo #3 tapado con `???` hasta B10). |
| `0:24` | B04 | **Re-gancho 1 (la letra oculta)** | *"Todo empieza en una sola letra de tu contrato: si dice Y, firman los dos; si dice O, cualquiera manda solo."* |
| `0:50` | B08→B09 | **Re-gancho 2 (escalada)** | *"Te toca contratar abogado y probar que el dinero era tuyo."* |
| `1:00` | B10 | **Pago del bucle abierto** | Se revela el **Riesgo #3**: `HERENCIA Y DEMANDA DE OTROS HERMANOS`. |
| `1:14` | B12 | **Espejo emocional (compartidos)** | Silencio táctico `0.30 s` + 3 siluetas: *"¿Conoces a alguien que comparte cuenta solo por comodidad?"* |
| `1:21` | B13→B14 | **Re-gancho 3 (país MX/EE. UU./Latam)** | *"Ahora mira cómo proteger tu dinero y a tu familia sin correr estos riesgos según tu país."* |
| `1:45` | B17 | **Re-gancho 4 (solución pareja)** | *"¿Y si vives en pareja? La fórmula más sana son tres cuentas..."* |

### 1.3 Matriz «Una Señal, Un Disparador» (cero cebos penalizados por Meta)

| Señal de Meta | Disparador psicológico | Implementación exacta en el video |
|---|---|---|
| **COMPARTIDOS / DM** | «Esto se lo mando a mi pareja o a mis papás» | **Beat 12 (Espejo):** 3 siluetas con llave (`PAREJA`, `PADRES`, `HIJO`) con `?`; la central iluminada en `#FFD23F` + `¿QUIÉN COMPARTE CUENTA POR COMODIDAD?` + silencio `0.30 s`. |
| **COMENTARIOS** | Debate universal de pareja | **Beat 22:** *"¿En pareja tendrías cuenta conjunta o cada quien su cuenta aparte?"* + **Primer comentario fijado:** *"En tu experiencia, ¿tener cuenta de banco conjunta une más a la pareja o termina trayendo problemas? Te leo."* |
| **GUARDADOS** | Esquema de 3 cuentas + guía MX/EE. UU. | **Tarjeta final guardable (Beat 22, visible ≥ 2.5 s):** Esquema **3 CUENTAS (Tuya · Suya · Gastos del mes)** + **Beneficiario / POD** para heredar. |
| **REPETICIONES / LOOP** | Empalme Beat 22 → Frame 0 | En los últimos 6 frames, las dos llaves se separan limpiamente y cortan al encuadre de Frame 0 + `llave_abrir` / `tictac_reloj`. |

---

## 2. Guion maestro completo (22 beats · 476 palabras · ~198 WPM · ~2:22)

> **Regla crítica verificada:** las 22 palabras en **Bomba literal** aparecen **textualmente** en la locución de su beat para `definir_bombas.mjs`.
> **Calibración QA (Fórmula Stupy Doo ≥ 90/100):** `pausaPreSeg: 0.05`, `pausaPostSeg: 0.22` (`0.34` en B12 y B21). Conectores de giro en 12/22 beats (55 %).

| # | Acto | Dur. est. | Pal. | Titular (`TITULO`) | Acento titular | Bomba literal (`BOMBAS`) | Dirección de voz / énfasis | Locución exacta (`guion.json`) |
|---|---|---:|---:|---|---|---|---|---|
| **01** | Gancho | 5.5 s | 22 | `CUENTA CONJUNTA` | `CONJUNTA` | `DEUDAS` | Pausa breve antes de *y también a sus DEUDAS* | *"El día que pones tu cuenta de banco a nombre de dos personas, le das llave completa de tus ahorros... y también a sus deudas."* |
| **02** | Gancho | 5.8 s | 21 | `LA BUENA INTENCIÓN` | `DOBLE` | `DOBLE` | Contraste confianza → alerta en *DOBLE filo* | *"Mucha gente lo hace por confianza con su pareja o con un hijo mayor. Pero sin saberlo, abre una puerta de doble filo."* |
| **03** | Gancho *(Bucle)* | 6.0 s | 21 | `TRES RIESGOS OCULTOS` | `TRES` | `TERCERO` | Tono intrigante en *y el TERCERO golpea...* | *"Antes de compartir una cuenta bancaria hay tres riesgos ocultos, y el tercero golpea incluso a familias que nunca se pelean."* |
| **04** | Gancho | 5.6 s | 20 | `UNA LETRA LO CAMBIA` | `LETRA` | `LETRA` | Preciso en *Y* vs *O* | *"Todo empieza en una sola letra de tu contrato: si dice Y, firman los dos; si dice O, cualquiera manda solo."* |
| **05** | La Trampa | 6.2 s | 22 | `RIESGO 1: VACIAR TODO` | `CIEN` | `CIEN` | Golpe fuerte en *CIEN por ciento* | *"Riesgo uno: en la mayoría de cuentas conjuntas indistintas, cualquiera de los dos puede retirar el cien por ciento del saldo sin pedir permiso."* |
| **06** | La Trampa | 6.0 s | 21 | `EL BANCO NO SE METE` | `LEGAL` | `LEGAL` | Seco en *completamente LEGAL* | *"Si hay una separación o un enojo y el otro vacía la cuenta en cinco minutos, para el banco ese retiro fue completamente legal."* |
| **07** | La Trampa | 6.2 s | 21 | `RIESGO 2: SUS DEUDAS` | `CONGELAR` | `CONGELAR` | Serio en *puede CONGELAR* | *"Riesgo dos: si el otro titular tiene una deuda judicial, una demanda o impuestos atrasados, un juez puede congelar esa cuenta conjunta."* |
| **08** | La Trampa | 6.2 s | 22 | `AUNQUE SEA TU SUELDO` | `PROBAR` | `PROBAR` | Incredulidad en *y PROBAR que era tuyo* | *"Aunque cada dólar que está adentro haya salido de tu propio trabajo, te toca a ti contratar abogado y probar que el dinero era tuyo."* |
| **09** | Daño Oculto | 6.2 s | 21 | `SOBREGIROS Y CARGOS` | `AMBOS` | `AMBOS` | Firme en *cobra la deuda a AMBOS* | *"Además, si el otro deja la cuenta en negativo o genera comisiones por cheques sin fondos, el banco le cobra la deuda a ambos."* |
| **10** | Daño Oculto *(Pago #3)* | 6.6 s | 23 | `RIESGO 3: HERENCIA` | `DEMANDAR` | `DEMANDAR` | Revelación fuerte en *pueden DEMANDAR* | *"Y aquí está el riesgo tres que sorprende a todos: si el padre pone solo a un hijo en la cuenta, al fallecer los demás hermanos pueden demandar."* |
| **11** | Daño Oculto | 6.2 s | 21 | `SALDO EN DISPUTA` | `MITAD` | `MITAD` | Serio en *congelar la MITAD del saldo* | *"Dependiendo del país, el banco puede congelar la mitad del saldo o abrir un conflicto familiar porque ese dinero pertenecía a la herencia."* |
| **12** | Daño Oculto *(Espejo)* | 6.8 s | 22 | `SOLO POR COMODIDAD` | `COMODIDAD` | `COMODIDAD` | **Silencio 0.30 s** antes de la pregunta | *"Poner a alguien en tu cuenta parece el camino más rápido, pero mezcla patrimonios sin escudo. ¿Conoces a alguien que comparte cuenta solo por comodidad?"* |
| **13** | Por País | 5.4 s | 18 | `EN TU PAÍS` | `PROTEGER` | `PROTEGER` | Giro optimista y rápido | *"Ahora mira cómo proteger tu dinero y a tu familia sin correr estos riesgos según tu país."* |
| **14** | Por País *(MX)* | 6.8 s | 23 | `MÉXICO: BENEFICIARIOS` | `MÉXICO` | `BENEFICIARIOS` | Claro en *nómbralos BENEFICIARIOS* | *"En México, si solo quieres que tu familia cobre si faltas, nómbralos beneficiarios en tu cuenta individual; así no tocan tu saldo en vida."* |
| **15** | Por País *(EE. UU.)* | 6.8 s | 24 | `EE. UU.: POD, NO JOINT` | `POD` | `POD` | Nítido en *POD* y *joint account* | *"En Estados Unidos, en lugar de abrir una joint account con tus hijos, agrega un POD en tu cuenta propia: cobran al fallecer sin riesgos antes."* |
| **16** | Por País *(Latam)* | 6.2 s | 21 | `LATAM: DOS FIRMAS` | `FIRMAS` | `DOS FIRMAS` | Seguro en *exija DOS FIRMAS* | *"En el resto de Latinoamérica, si necesitas ayuda para manejar pagos, usa un poder limitado o cuenta mancomunada que exija dos firmas."* |
| **17** | Solución | 6.4 s | 22 | `FÓRMULA DE TRES CUENTAS` | `TRES` | `TRES` | Luminoso y ordenado: 1, 2 y 3 | *"¿Y si vives en pareja? La fórmula más sana son tres cuentas: una tuya, una suya y una conjunta solo para gastos del mes."* |
| **18** | Solución | 6.4 s | 22 | `SOLO GASTOS DEL MES` | `SALVO` | `SALVO` | Alivio en *quedan siempre a SALVO* | *"En la cuenta conjunta ponen únicamente renta, comida y servicios. Así comparten con transparencia, pero sus ahorros grandes quedan siempre a salvo."* |
| **19** | Solución | 6.2 s | 21 | `REVISA TU CONTRATO` | `MANCOMUNADA` | `MANCOMUNADA` | Accionable en *indistinta o MANCOMUNADA* | *"Si ya tienes una cuenta a dos nombres, revisa esta semana si es indistinta o mancomunada y cuánto dinero realmente conviene dejar ahí."* |
| **20** | Solución | 6.0 s | 20 | `ORDEN, NO DESCONFIANZA` | `EMBARGOS` | `EMBARGOS` | Empático y firme | *"Separar tus ahorros no significa querer menos a tu pareja ni a tu familia: significa protegerlos también de errores o embargos externos."* |
| **21** | Cierre Práctico | 6.4 s | 22 | `DOS REGLAS SIMPLES` | `PRESUPUESTO` | `PRESUPUESTO` | Claro + **silencio 0.35 s** al final | *"Recuerda estas dos reglas: para heredar usa beneficiarios, y para pareja usa cuenta conjunta solo con el presupuesto mensual, nunca con todo."* |
| **22** | Cierre + Loop | 9.5 s | 31 | `CUIDA TU LLAVE` | `CLARAS` | `CLARAS` | Cercano en la pregunta de pareja | *"La confianza es hermosa, pero las cuentas claras la mantienen viva. Guarda este esquema de tres cuentas. Y dime: ¿en pareja tendrías cuenta conjunta o cada quien su cuenta aparte?"* |

---

## 3. Dirección de Arte, Paleta, Transiciones y Zonas Seguras

### 3.1 Paleta oficial `C` (`utileria/llave_doble.js`)
| Token | HEX | Uso |
|---|---|---|
| `petroleo` | `#0F2422` | Fondo B01 (portada), B12 (espejo) y B22 (cierre-loop) |
| `cremaBoveda` | `#F4F2EC` | Fondo Acto 1 (B02–B04) y B21 |
| `arenaRoja` | `#FCE6E2` | Fondo B05–B06 |
| `coralAlerta` | `#F8CBC4` | Fondo B07–B08 |
| `grisAcero` | `#E1E7EE` | Fondo Acto 3 (B09–B11) |
| `azulMapa` | `#DCECFB` | Fondo Acto 4 Por País (B13–B16) |
| `esmeraldaSuave` | `#D2F4E5` | Fondo B17–B18 |
| `cremaDorado` | `#FFF3D1` | Fondo B19–B20 |
| `dorado` | `#E0A43B` | Llave 1, escudos, POD |
| `plata` | `#94A3B8` | Llave 2, bóveda metálica |
| `rojo` | `#E5372B` | Embargo, vaciado 100%, sobregiro |
| `amarillo` | `#FFD23F` | Portada, foco espejo, palabra activa karaoke |
| `verde` | `#12B45C` | Fórmula 3 cuentas, beneficiarios, checks SVG |
| `azulLey` | `#1D4E89` | Juez, contrato, ley por país |
| `tinta` | `#101828` | Contornos (`3.5–4.5px`), sombras duras (`4px 6px 0`), texto |
| `blanco` | `#FFFFFF` | Subtítulos, fichas |

### 3.2 Tabla única de `TRANSICIONES` (frontera `n → n+1`, `X5` prohibida, sin repetir tipo)
```js
export const TRANSICIONES = {
  1: { tipo: 'X1', color: C.dorado, dir: 'der' },
  2: { tipo: 'X2', color: C.blanco },
  3: { tipo: 'X3', color: C.amarillo },
  4: { tipo: 'X4', color: C.rojo },
  5: { tipo: 'X1', color: C.tinta, dir: 'izq' },
  6: { tipo: 'X2', color: C.rojo },
  7: { tipo: 'X3', color: C.azulLey },
  8: { tipo: 'X4', color: C.blanco },
  9: { tipo: 'X1', color: C.rojo, dir: 'der' },
  10: { tipo: 'X2', color: C.azulLey },
  11: { tipo: 'X3', color: C.petroleo },
  12: { tipo: 'X1', color: C.azulMapa, dir: 'izq' },
  13: { tipo: 'X2', color: C.blanco },
  14: { tipo: 'X3', color: C.verde },
  15: { tipo: 'X4', color: C.dorado },
  16: { tipo: 'X1', color: C.esmeraldaSuave, dir: 'der' },
  17: { tipo: 'X2', color: C.verde },
  18: { tipo: 'X3', color: C.dorado },
  19: { tipo: 'X1', color: C.cremaDorado, dir: 'izq' },
  20: { tipo: 'X4', color: C.blanco },
  21: { tipo: 'X2', color: C.petroleo },
};
// Beat 1 entra con { tipo: 'X6_INICIAL', foco: [360, 540] }.
```

### 3.3 Zonas seguras estrictas (720×1280 — Facebook Reels)
- **Titular:** `y: 64–236` · **Bomba:** `y: 240–340` · **Héroe:** `x: 36–660, y: 345–845` (nada debajo de `y = 855`) · **Subtítulos karaoke:** `y: 868–958` · **Prohibido UI Reels:** `y > 975` o `x > 664`. **Cero emojis Unicode** (solo SVG).

---

### 3.4 Reglas Duras de Dirección Gráfica Cinematográfica *(ANTI-LETREROS / ANTI-POWERPOINT)*

> **Lección crítica aprendida en `firma_de_aval`:** un video hecho de rectángulos blancos con texto que entran en `0.5 s` y quedan congelados el resto del beat pierde retención. Queda **STRICTAMENTE PROHIBIDO** hacer diapositivas de texto.

1. **PROHIBIDO «cajas-con-texto» como héroe:** cada beat es una **escena física ilustrada en SVG** (bóveda metálica con rueda giratoria y 2 llaves dentadas, vórtice succionando billetes hasta `$0.00`, cadenas judiciales cerrándose sobre un cheque de sueldo, lupa gigante saltando de una letra `Y` a una `O` en relieve, 3 alcancías/cajas blindadas con escudo en la solución). Máximo **2–4 palabras** dentro de un prop.
2. **ADVERTENCIA CRÍTICA DE TIEMPO (`t` está en SEGUNDOS, NO en `0..1`):** en `render(o, t, ctx)`, `t` corre de `0` a `ctx.duracion` (`~5.5–9.5 s`). **NUNCA** termines todas las animaciones en `t = 0.7`. Reparte SIEMPRE **3 fases reales**:
   - **Fase A (`0.0 s → tBomba - 0.25 s`):** acción física inicial viva.
   - **Fase B (`tBomba - 0.10 s → tBomba + 0.90 s`):** **transformación física dramática** sincronizada con `tBomba` + `fxPantalla.flash` / `lineasImpacto` + sacudida.
   - **Fase C (`tBomba + 0.90 s → dur`):** **vida continua hasta el último frame** (rueda de bóveda girando, billetes volando, rejas vibrando, monedas cayendo en alcancías, foco respirando). **Jamás 2 segundos congelados.**
3. **4 capas con parallax OBLIGATORIAS (`fondo`, `medio`, `heroe`, `frente`):**
   - `capas.fondo`: trama de seguridad bancaria/billete desplazándose lento, engranajes de bóveda girando o rayos radiales.
   - `capas.medio`: silueta de banco, balanzas, líneas de seguridad o puertas acorazadas.
   - `capas.heroe`: escena principal grande (**`440–580 px` × `360–440 px`**, nunca mini-íconos perdidos).
   - `capas.frente`: partículas deterministas (`hash01`: billetes, chispas de llave, cristales de hielo, monedas, confeti) + `crearFXPantalla`.
4. **Variedad visual garantizada:** cero layouts repetidos en beats seguidos (B14 México, B15 EE. UU. y B16 Latam son **3 escenas físicas distintas**, nunca la misma tarjeta con texto cambiado).
5. **Puerta de Rechazo en `ver_beats.png`:** si al abrir `ver_beats.png` con visión los fotogramas `50%`, `75%` y `92%` se ven quietos, o si el héroe parece un letrero de texto → **RECHAZAR y re-animar antes de avanzar**.

---

## 4. Biblioteca Ilustrada `utileria/llave_doble.js` (12 props SVG con sub-piezas animables)

> **PROHIBIDO leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos.** Lee únicamente `reglas/API_LIBRERIA.md` (78 líneas). Usa `componerBeatPapel2D`, `secuenciaTransiciones`, `crearSincronizadorAnclas`, `aplicarEntrada2D`, `ZONA_SEGURA` y `crearFXPantalla` sobre los esqueletos `--modo=papel2d`.

Exportar en `utileria/llave_doble.js`: `C`, `FONDO_BEAT`, `BOMBAS`, `TITULO`, `TRANSICIONES`, helper `poblarFondoBoveda(capas, estilo)` (patrón de seguridad animado en `fondo`, escenografía en `medio` y partículas `hash01` en `frente`) y **12 props SVG ilustrados con sub-piezas animables** (tamaño heroico `420–580 px`, contorno negro `4px`, sombra dura):

| Componente | Ilustración física (NO caja de texto) | Sub-partes animables | Uso |
|---|---|---|---|
| `crearBovedaConLlaves` | Puerta circular de bóveda bancaria con **rueda giratoria de 6 radios**, **2 cerraduras** y **2 llaves metálicas (dorada y plateada)** que giran independientemente + fajos de billetes adentro | `.girarRueda(t)`, `.girarLlaves(q1, q2)`, `.abrirPuerta(q)`, `.succionarBilletes(q)`, `.partirEnMitad(q)` | B01, B05, B07, B11, B22 |
| `crearPuertaDobleFilo` | Puerta verde con corazón/manos unidas que **gira en perspectiva 3D-flat (`scaleX`)** revelando su cara trasera roja con doble filo / alerta | `.girar(q)`, `.pulsarAlerta(t)` | B02 |
| `crearTresCajasRiesgo` | 3 cofres/cajas fuertes mini en fila (1 y 2 entreabiertas con íconos; **la #3 sellada con cadenas negras y `???` rojo**) | `.caer(idx, q)`, `.vibrar3(t)`, `.estallar3(q)` | B03, B10 |
| `crearLetrasRelieveYO` | Pergamino de contrato abierto con dos letras gigantes en relieve 3D-flat: **`Y`** (verde, 2 candados) y **`O`** (roja, 1 sola llave) + **lupa metálica que se desplaza físicamente** | `.moverLupa(q)` (salta de Y hacia O), `.resaltarO(q)` | B04, B19 |
| `crearRelojYVentanilla` | Ventanilla bancaria con vidrio, **reloj de manecillas que da una vuelta rápida (`5 MIN`)**, billetes saliendo por la ranura y sello rojo `LEGAL` | `.correrReloj(q)`, `.salirBilletes(t)`, `.sellar(q)` | B06 |
| `crearRejaEmbargo` | Cheque de `TU SUELDO` con billetes verdes sobre los cuales **bajan físicamente 5 barrotes metálicos rojos** + cadena conectada a un mazo de juez | `.bajarRejas(q)`, `.golpearMazo(q)`, `.vibrar(t)` | B07, B08 |
| `crearSobregiroBifurcado` | Pantalla roja `-$450` con **dos tubos/flechas animadas que bombean monedas rojas** hacia dos personajes a izquierda y derecha | `.bombear(t)`, `.crecerSaldo(q)` | B09 |
| `crearEscenaHermanos` | 1 personaje central abrazando la llave dorada rodeado por **3 hermanos con brazos alzados y documentos de demanda** que se acercan por los lados | `.acercarHermanos(q)`, `.alzarDemanda(t)` | B10, B11 |
| `crearPersonajeLlave` | Personaje expresivo sosteniendo una llave brillante (cabeza, torso, brazos articulados, gestos `'confiado'|'sorprendido'|'protegido'`) | `.gesto(tipo)`, `.iluminarFoco(q)`, `.moverBrazo(t)` | B12, B20 |
| `crearEscenaPaisBanco` | **3 escenas icónicas distintas (NO tarjetas repetidas):** `'mx'` = cuenta individual con cinta tricolor ondeando + sobre lacrado `BENEFICIARIOS` bloqueado con candado en vida; `'us'` = tarjeta `JOINT` tachándose con X roja mientras brilla una placa dorada `POD` con escudo + bandera; `'latam'` = mapa Latam + bóveda que exige **2 llaves girando exactamente a la vez** para abrirse | `.animar(t, qGolpe)` (bandera ondea, 2 llaves sincronizadas giran juntas) | B13, B14, B15, B16 |
| `crearTresAlcancías` | **3 cajas fuertes / alcancías ilustradas grandes** (`TUYA` azul, `GASTOS DEL MES` dorada al centro recibiendo íconos de casa/comida/foco, `SUYA` verde) con escudos laterales | `.aparecer(idx, q)`, `.llenarGastos(t)`, `.blindarLaterales(q)` | B17, B18, B21 |
| `crearCierreTresCuentas` | Escudo verde bloqueando flechas rojas `EMBARGOS` + tarjeta guardable ilustrada con el **diagrama visual de 3 alcancías + llave POD/Beneficiario** + banner de debate | `.rebotarFlecha(t)`, `.mostrarEsquema(q)`, `.mostrarPregunta(q)` | B20, B22 |

---

## 5. Storyboard Cinematográfico Beat por Beat (22 beats · 3 Fases Temporales reales + 4 Capas)

> **Regla de oro:** cada beat se programa usando `t` en **SEGUNDOS reales (`0 → dur`)**, poblando las **4 capas** (`fondo`, `medio`, `heroe`, `frente`) con **Fase A / Fase B (`tBomba`) / Fase C viva hasta `dur`**.

- **B01 — `CUENTA CONJUNTA` ★ ESTRELLA (`#0F2422` · Portada Frame 0):**
  - *[Fondo+Medio]* Trama bancaria petróleo oscuro desplazándose + engranaje gigante de bóveda girando lento en `medio`.
  - *[Fase A · 0→tBomba]* Frame 0 ya muestra `crearBovedaConLlaves` (`520 px`) al centro con la llave dorada y la llave plateada insertadas girando la rueda.
  - *[Fase B · `DEUDAS`]* La puerta se entreabre: por la izquierda salen volando billetes verdes y por la derecha entra una cadena roja `SUS DEUDAS` que engancha la manija + `fxPantalla.flash` + sacudida.
  - *[Fase C · tBomba→dur]* La rueda de la bóveda oscila tensa y siguen flotando chispas y billetes en `capas.frente` hasta `dur`. Cámara: `pullBack: true`, `zoom: [1.0, 1.08]`.
- **B02 — `LA BUENA INTENCIÓN` (`#F4F2EC`):**
  - *[Fondo+Medio]* Fondo crema de papel moneda con guilloquis sutil + arco de puerta en `medio`.
  - *[Fase A]* `crearPuertaDobleFilo` muestra su cara frontal verde con dos manos unidas y corazón flotando.
  - *[Fase B · `DOBLE`]* La puerta **gira 180° en perspectiva (`scaleX: 1 → 0 → -1`)** revelando su reverso rojo metálico con doble flecha cortante + chispas.
  - *[Fase C]* El reverso rojo pulsa suave mientras gira una sombra de advertencia hasta `dur`. Cámara: `pan: [[-20,0],[20,0]]`.
- **B03 — `TRES RIESGOS OCULTOS` (`#F4F2EC` · Bucle abierto):**
  - *[Fondo+Medio]* Rayos radiales suaves + estantería de bóveda en `medio`.
  - *[Fase A]* `crearTresCajasRiesgo`: caen 3 cofres blindados en cascada (`0.3s`, `1.1s`, `1.9s`); los 2 primeros muestran llave/mazo, el **#3 cae envuelto en cadenas negras con `???` rojo**.
  - *[Fase B · `TERCERO`]* El cofre #3 crece `1.22×` y tiembla violentamente soltando chispas `?` + `fxPantalla.lineasImpacto`.
  - *[Fase C]* El cofre #3 sigue latiendo con ondas rojas hasta `dur`. Cámara: `punch` en `tBomba`.
- **B04 — `UNA LETRA LO CAMBIA` (`#F4F2EC`):**
  - *[Fondo+Medio]* Líneas de contrato bancario en marca de agua.
  - *[Fase A]* `crearLetrasRelieveYO`: el contrato gigante muestra **`Y`** (verde, 2 candados cerrados) y **`O`** (roja, 1 llave suelta); la lupa metálica empieza inspeccionando la **`Y`**.
  - *[Fase B · `LETRA`]* La lupa **salta rápido hacia la `O`**, que se agranda `1.3×` en rojo vivo con destello mientras el candado se abre solo.
  - *[Fase C]* La lupa oscila suavemente enfocando la `O` roja hasta `dur`. Cámara: `closeup` a la `O`.
- **B05 — `RIESGO 1: VACIAR TODO` (`#FCE6E2`):**
  - *[Fondo+Medio]* Líneas de corriente de succión hacia la izquierda en `medio`.
  - *[Fase A]* `crearBovedaConLlaves` llena hasta arriba de fajos de billetes verdes; una sola llave plateada gira rápido.
  - *[Fase B · `CIEN`]* Se abre un **vórtice/corriente de viento** hacia la izquierda que **aspira físicamente todos los billetes** uno tras otro por toda la pantalla, bajando un contador de `$10,000 → $0.00` + `whip`.
  - *[Fase C]* Una polilla/polvo sale de la bóveda vacía parpadeando `$0.00` hasta `dur`.
- **B06 — `EL BANCO NO SE METE` (`#FCE6E2`):**
  - *[Fondo+Medio]* Fachada interior de sucursal bancaria en `medio`.
  - *[Fase A]* `crearRelojYVentanilla`: por la ventanilla salen billetes mientras el reloj gira a toda velocidad marcando `5 MIN`.
  - *[Fase B · `LEGAL`]* Un brazo mecánico/sello desde la ventanilla estampa `RETIRO 100% LEGAL` en rojo con rebote + sacudida.
  - *[Fase C]* El reloj sigue tictaqueando y el sello vibra en rojo hasta `dur`. Cámara: `roll: { deg: -2.5 }`.
- **B07 — `RIESGO 2: SUS DEUDAS` (`#F8CBC4`):**
  - *[Fondo+Medio]* Columnas de corte judicial en `medio` + rayas de alerta en `fondo`.
  - *[Fase A]* Arriba a la izquierda aparece un mazo de juez golpeando un pagaré rojo del otro titular; abajo está tu bóveda tranquila.
  - *[Fase B · `CONGELAR`]* Una **cadena roja con escarcha/candado** sale disparada desde el mazo hacia tu bóveda, envolviéndola y cerrándola de golpe + `fxPantalla.flash` + sacudida `amp: 9`.
  - *[Fase C]* El candado judicial cuelga balanceándose sobre la bóveda bloqueada hasta `dur`.
- **B08 — `AUNQUE SEA TU SUELDO` (`#F8CBC4`):**
  - *[Fondo+Medio]* Recibos de nómina flotando grises en `fondo`.
  - *[Fase A]* `crearRejaEmbargo`: tu cheque verde brillante `TU SUELDO` entra limpio al centro.
  - *[Fase B · `PROBAR`]* **5 barrotes metálicos rojos caen de golpe** encerrando el cheque mientras al frente cae una torre pesada de carpetas judiciales `ABOGADO + PRUEBAS`.
  - *[Fase C]* Una lupa y un reloj de arena giran junto a las carpetas mientras el cheque queda tras las rejas hasta `dur`.
- **B09 — `SOBREGIROS Y CARGOS` (`#E1E7EE`):**
  - *[Fondo+Medio]* Gráfica de saldo hundido bajo cero en `medio`.
  - *[Fase A]* `crearSobregiroBifurcado`: el saldo cae en picada por debajo de `$0` hasta `-$450` rojo brillante con chispas de alerta.
  - *[Fase B · `AMBOS`]* Dos tuberías/flechas rojas se disparan hacia izquierda y derecha **bombeando fichas de cobro hacia los dos personajes** simultáneamente.
  - *[Fase C]* Las fichas siguen viajando por ambos conductos hasta `dur`. Cámara: `pan: [[20,0],[-20,0]]`.
- **B10 — `RIESGO 3: HERENCIA` ★ ESTRELLA (`#E1E7EE` · Pago del bucle abierto):**
  - *[Fondo+Medio]* Rayos de impacto grises + silueta de testamento en `medio`.
  - *[Fase A]* Regresa el **Cofre #3 encadenado con `???`** del Beat 03 creciendo al centro; sus cadenas se rompen con tensión.
  - *[Fase B · `DEMANDAR`]* El cofre estalla (`fxPantalla.flash` + `lineasImpacto` + sacudida) revelando `crearEscenaHermanos`: el hijo con la llave dorada queda al centro rodeado por **3 hermanos entrando desde los lados con documentos rojos `DEMANDA`**.
  - *[Fase C]* Los 3 documentos de demanda se agitan arriba mientras el hijo central cambia a gesto `'sorprendido'` hasta `dur`.
- **B11 — `SALDO EN DISPUTA` (`#E1E7EE`):**
  - *[Fondo+Medio]* Línea de fractura azul-hielo cruzando el centro del fondo.
  - *[Fase A]* `crearBovedaConLlaves` llena de billetes al centro; aparece una línea punteada vertical exactamente por la mitad.
  - *[Fase B · `MITAD`]* La bóveda **se parte físicamente en dos mitades**: la mitad izquierda se congela en bloque azul `50% CONGELADO` con candado + `foco`.
  - *[Fase C]* Ambas mitades flotan separadas con chispas de escarcha en `frente` hasta `dur`.
- **B12 — `SOLO POR COMODIDAD` ★ ESTRELLA (`#0F2422` · Espejo para COMPARTIDOS):**
  - *[Fondo+Medio]* Escenario oscuro petróleo `#0F2422` con **3 conos de reflector** y partículas flotando.
  - *[Fase A]* 3 `crearPersonajeLlave` (`PAREJA`, `PADRES`, `HIJO`) sosteniendo una llave en sombra tenue con `?` arriba.
  - *[Fase B · `COMODIDAD` + silencio `0.30 s`]* Reflectores laterales se apagan y un **foco dorado `#FFD23F` cae sobre el personaje central**, que levanta su llave mirando a cámara + cartel `¿QUIÉN COMPARTE CUENTA POR COMODIDAD?`.
  - *[Fase C]* El haz dorado respira suave y la llave brilla con destellos hasta `dur`.
- **B13 — `EN TU PAÍS` (`#DCECFB`):**
  - *[Fondo+Medio]* Mapa estilizado de América en relieve de papel (`480 px`) con rutas limpias.
  - *[Fase A]* 3 escudos verdes con llave dorada caen con rebote sobre **México**, **EE. UU.** y **Sudamérica**.
  - *[Fase B · `PROTEGER`]* Ondas verdes de protección se expanden desde los 3 escudos iluminando el continente.
  - *[Fase C]* Los 3 escudos flotan respirando suave hasta `dur`. Cámara: `zoom: [1.02, 1.08]`.
- **B14 — `MÉXICO: BENEFICIARIOS` (`#DCECFB` · Escena propia, NO tarjeta):**
  - *[Fondo+Medio]* Cinta tricolor mexicana ondeando + silueta de banco moderno.
  - *[Fase A]* Una cuenta individual verde cerrada con candado en vida (una mano intenta tocarla y rebota) frente a un sobre lacrado `BENEFICIARIOS`.
  - *[Fase B · `BENEFICIARIOS`]* El sobre se ilumina en verde con escudo y sello `NO TOCAN TU SALDO EN VIDA · COBRAN SI FALTAS` + chispas verdes.
  - *[Fase C]* El candado brilla protegiendo la cuenta mientras ondea la cinta hasta `dur`. Cámara: `pan: [[-18,0],[18,0]]`.
- **B15 — `EE. UU.: POD, NO JOINT` (`#DCECFB` · Escena propia, NO tarjeta):**
  - *[Fondo+Medio]* Bandera estilizada y silueta financiera en `medio`.
  - *[Fase A]* A la izquierda una tarjeta `JOINT ACCOUNT` con 2 llaves enredadas; un brochazo rojo la tacha y la empuja fuera.
  - *[Fase B · `POD`]* Al centro entra una **placa metálica dorada `P.O.D.` (Payable On Death)** encajando como escudo sobre tu cuenta individual + confeti discreto.
  - *[Fase C]* Un destello metálico recorre la placa `POD` hasta `dur`. Cámara: `closeup`.
- **B16 — `LATAM: DOS FIRMAS` (`#DCECFB` · Escena propia, NO tarjeta):**
  - *[Fondo+Medio]* Silueta de Centro y Sudamérica con pines dorados.
  - *[Fase A]* Una bóveda acorazada con **2 cerraduras separadas**; intenta girar una sola llave y la puerta NO se mueve (rebote bloqueado).
  - *[Fase B · `DOS FIRMAS`]* Entran **ambas llaves al mismo tiempo**, giran sincronizadas 90° y la puerta se abre en luz verde `MANCOMUNADA: DOS FIRMAS`.
  - *[Fase C]* Ambas llaves permanecen alineadas brillando en verde hasta `dur`.
- **B17 — `FÓRMULA DE TRES CUENTAS` (`#D2F4E5`):**
  - *[Fondo+Medio]* Rayos esmeralda alegres + estantería de 3 compartimentos en `medio`.
  - *[Fase A]* `crearTresAlcancías`: caen escalonadas con rebote y polvo 3 cajas fuertes ilustradas de colores distintos: **`1. TUYA`** (azul), **`2. SUYA`** (verde), **`3. GASTOS DEL MES`** (dorada al centro).
  - *[Fase B · `TRES`]* Las 3 cajas se iluminan con checks verdes y confeti discreto en `frente`.
  - *[Fase C]* Las 3 cajas flotan ordenadas en equilibrio hasta `dur`. Cámara: `pullBack: true`.
- **B18 — `SOLO GASTOS DEL MES` (`#D2F4E5`):**
  - *[Fondo+Medio]* Cinta transportadora suave hacia la alcancía central.
  - *[Fase A]* `crearTresAlcancías`: fichas ilustradas (`CASA/RENTA`, `BOLSA COMIDA`, `FOCO LUZ`) caen únicamente dentro de la caja central `GASTOS DEL MES`.
  - *[Fase B · `SALVO`]* Dos **escudos verdes blindados** bajan envolviendo las cajas laterales (`TUYA` y `SUYA`) con brillo `AHORROS A SALVO`.
  - *[Fase C]* Siguen cayendo moneditas a `GASTOS` mientras los dos escudos laterales pulsan sólidos hasta `dur`. Cámara: `pan: [[18,0],[-18,0]]`.
- **B19 — `REVISA TU CONTRATO` (`#FFF3D1`):**
  - *[Fondo+Medio]* Escritorio cálido con lámpara de estudio iluminando el contrato.
  - *[Fase A]* `crearLetrasRelieveYO` vuelve en modo revisión; una lupa recorre el contrato verificando `¿Y o O?` y un medidor de saldo.
  - *[Fase B · `MANCOMUNADA`]* Un lápiz verde marca un check gigante sobre `MANCOMUNADA` y ajusta el saldo con un deslizador.
  - *[Fase C]* La lupa hace un ligero recorrido confirmando todo en orden hasta `dur`.
- **B20 — `ORDEN, NO DESCONFIANZA` (`#FFF3D1`):**
  - *[Fondo+Medio]* Sol cálido detrás de una pareja tomados de la mano (`crearPersonajeLlave`).
  - *[Fase A]* Desde afuera disparan dos flechas rojas etiquetadas `ERRORES` y `EMBARGOS EXTERNOS` hacia la pareja.
  - *[Fase B · `EMBARGOS`]* Un **escudo verde curvo** emerge frente a ellos y **hace rebotar las flechas rojas fuera de pantalla** con chispas verdes.
  - *[Fase C]* La pareja sonríe protegida tras el escudo brillante hasta `dur`. Cámara: `punch`.
- **B21 — `DOS REGLAS SIMPLES` (`#F4F2EC`):**
  - *[Fondo+Medio]* Fondo limpio dividido en dos columnas con íconos grandes.
  - *[Fase A]* Izquierda: sobre dorado `BENEFICIARIOS` sellado sobre silueta de herencia; Derecha: caja `GASTOS` con tope verde de presupuesto.
  - *[Fase B · `PRESUPUESTO`]* Una llave dorada cierra un candado verde de tope sobre el presupuesto mensual + **silencio táctico `0.35 s`** al cierre.
  - *[Fase C]* Ambos íconos pulsan limpios y simétricos hasta `dur`. Cámara: `closeup`.
- **B22 — `CUIDA TU LLAVE` ★ ESTRELLA (`#0F2422` · Cierre Guardable + Debate + Loop):**
  - *[Fondo+Medio]* Regresa el petróleo oscuro `#0F2422` del Frame 0 con engranajes suaves y chispas doradas.
  - *[Fase A · 0.0→3.0 s]* Dos llaves brillando limpias sobre cuentas ordenadas (`CONFIANZA + CUENTAS CLARAS`, golpe en `tBomba` `CLARAS`).
  - *[Fase B · 3.0→6.8 s]* `crearCierreTresCuentas`: tarjeta guardable ilustrada con las **3 mini-alcancías + llave POD/Beneficiario** (legible ≥ 2.5 s) + aviso `Informativo, no es asesoría legal ni financiera`.
  - *[Fase C · 6.8→9.5 s]* Banner `#FFD23F` con 2 íconos enfrentados (1 bóveda compartida vs 2 bóvedas separadas): **`¿CUENTA CONJUNTA O CADA QUIEN APARTE?`** → últimos 6 frames regresan al encuadre de Frame 0 (loop).

---

## 6. Ingeniería de audio y tabla exacta de SFX (22 beats · ~123 SFX · ~51.9 SFX/min)

### 6.1 Música de fondo (reutilizar pista existente — 0 scripts nuevos)
- **Pista obligatoria:** `fondo_adictivo_v1` (`libreria/audio/musica/fondo_adictivo_v1.wav`, ya existe en el repo; **NO crear ningún script `generar_fondo_*.py`**).
- **Ducking en `guion.json`:** `pista: "fondo_adictivo_v1"`, `loop: true`, `volumenDb: -12`, `ducking: { threshold: 0.04, ratio: 4.5, attack: 15, release: 220 }`. Silencios tácticos de voz en B12 (`0.30 s`) y cierre de B21 (`0.35 s`).

### 6.2 Tabla exacta de SFX por beat (`libreria/audio/sfx/`)
| Beat | SFX exactos (`nombre @ enSeg / enProgreso`, `volumenDb`) | Cant. |
|---|---|---:|
| **01** | `latido_grave` (0.02s, -6), `pop_titulo` (0.04s, -7), `llave_abrir` (p 0.32, -8), `bomba_riser_hit` (p 0.80, -6), `whoosh_entrada` (p 0.96, -9) | 5 |
| **02** | `pop_titulo` (0.04s, -7), `puerta_boveda` (p 0.36, -8), `bomba_riser_hit` (p 0.74, -7), `clank_metal` (p 0.80, -8), `barrido_papel` (p 0.96, -9) | 5 |
| **03** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.24, -10), `click_ui` (p 0.36, -10), `clank_metal` (p 0.56, -8), `bomba_riser_hit` (p 0.60, -6), `alerta_ping` (p 0.95, -9) | 6 |
| **04** | `pop_titulo` (0.04s, -7), `pagina_voltea` (p 0.28, -9), `bomba_riser_hit` (p 0.36, -7), `solari_flip` (p 0.66, -8), `whoosh_corto` (p 0.96, -9) | 5 |
| **05** | `pop_titulo` (0.04s, -7), `llave_abrir` (p 0.30, -8), `bomba_riser_hit` (p 0.56, -6), `succion_boveda` (p 0.62, -7), `whoosh_entrada` (p 0.96, -9) | 5 |
| **06** | `pop_titulo` (0.04s, -7), `moneda_cae` (p 0.30, -9), `sello_goma` (p 0.76, -8), `bomba_riser_hit` (p 0.80, -7), `barrido_papel` (p 0.96, -9) | 5 |
| **07** | `pop_titulo` (0.04s, -7), `alerta_ping` (p 0.30, -8), `hielo_crujir` (p 0.68, -7), `bomba_riser_hit` (p 0.72, -6), `whoosh_corto` (p 0.96, -9) | 5 |
| **08** | `pop_titulo` (0.04s, -7), `clank_metal` (p 0.32, -8), `pagina_voltea` (p 0.58, -9), `bomba_riser_hit` (p 0.70, -7), `succion_vacio` (p 0.95, -9) | 5 |
| **09** | `pop_titulo` (0.04s, -7), `glitch_error` (p 0.32, -8), `rasgado_ticket` (p 0.56, -9), `bomba_riser_hit` (p 0.82, -7), `whoosh_entrada` (p 0.96, -9) | 5 |
| **10** | `pop_titulo` (0.04s, -7), `llave_abrir` (p 0.30, -7), `clank_metal` (p 0.56, -8), `bomba_riser_hit` (p 0.80, -5), `impacto_suave` (p 0.84, -7), `barrido_papel` (p 0.96, -9) | 6 |
| **11** | `pop_titulo` (0.04s, -7), `hielo_crujir` (p 0.32, -8), `bomba_riser_hit` (p 0.44, -7), `rasgado_ticket` (p 0.68, -8), `whoosh_corto` (p 0.96, -9) | 5 |
| **12** | `pop_titulo` (0.04s, -7), `tictac_reloj` (p 0.54, -11), `alerta_ping` (p 0.74, -9), `bomba_riser_hit` (p 0.86, -7), `whoosh_entrada` (p 0.96, -9) | 5 |
| **13** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.26, -10), `bomba_riser_hit` (p 0.38, -7), `solari_flip` (p 0.64, -8), `anillo_tintineo` (p 0.80, -9), `barrido_papel` (p 0.96, -9) | 6 |
| **14** | `pop_titulo` (0.04s, -7), `tachon_marcador` (p 0.24, -8), `bomba_riser_hit` (p 0.54, -7), `sello_llenado` (p 0.58, -8), `anillo_tintineo` (p 0.82, -9), `whoosh_corto` (p 0.96, -9) | 6 |
| **15** | `pop_titulo` (0.04s, -7), `tachon_marcador` (p 0.24, -8), `bomba_riser_hit` (p 0.52, -7), `sello_goma` (p 0.56, -8), `cierre_feliz` (p 0.84, -9), `barrido_papel` (p 0.96, -9) | 6 |
| **16** | `pop_titulo` (0.04s, -7), `llave_abrir` (p 0.34, -8), `llave_abrir` (p 0.52, -8), `bomba_riser_hit` (p 0.78, -7), `sello_llenado` (p 0.82, -8), `whoosh_entrada` (p 0.96, -9) | 6 |
| **17** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.26, -9), `bomba_riser_hit` (p 0.44, -6), `moneda_cae` (p 0.60, -9), `moneda_cae` (p 0.72, -9), `confeti_pop` (p 0.84, -8), `whoosh_corto` (p 0.96, -9) | 7 |
| **18** | `pop_titulo` (0.04s, -7), `click_ui` (p 0.26, -10), `click_ui` (p 0.38, -10), `sello_llenado` (p 0.58, -8), `bomba_riser_hit` (p 0.82, -6), `cierre_feliz` (p 0.88, -8), `barrido_papel` (p 0.96, -9) | 7 |
| **19** | `pop_titulo` (0.04s, -7), `pagina_voltea` (p 0.28, -9), `tecla_maquina` (p 0.46, -10), `bomba_riser_hit` (p 0.62, -7), `sello_goma` (p 0.76, -8), `click_ui` (p 0.86, -10), `whoosh_entrada` (p 0.96, -9) | 7 |
| **20** | `pop_titulo` (0.04s, -7), `impacto_suave` (p 0.34, -8), `anillo_tintineo` (p 0.56, -9), `bomba_riser_hit` (p 0.78, -7), `cierre_feliz` (p 0.86, -8), `whoosh_corto` (p 0.96, -9) | 6 |
| **21** | `pop_titulo` (0.04s, -7), `sello_llenado` (p 0.36, -8), `bomba_riser_hit` (p 0.68, -7), `llave_abrir` (p 0.76, -8), `barrido_papel` (p 0.95, -9) | 5 |
| **22** | `pop_titulo` (0.04s, -7), `bomba_riser_hit` (p 0.26, -7), `click_ui` (p 0.50, -9), `cierre_feliz` (p 0.66, -8), `tictac_reloj` (p 0.95, -11) | 5 |

**Total SFX:** `123 SFX` en `~142 s` = **`~51.9 SFX/min`** (crescendo en B14–B19, aterrizaje B21–B22).

---

## 7. Publicación en Facebook Reels (Copy, Portada y Primer Comentario)

### 7.1 Portada manual (`salida/cuenta_conjunta_trampa/portada_frame_0.png`, 1080×1920)
- Frame 0 exacto: fondo `#0F2422`, bóveda doble + dos llaves + titular `CUENTA CONJUNTA` (`CONJUNTA` en `#FFD23F`).

### 7.2 Copy principal
```text
El día que pones tu cuenta de banco a nombre de dos personas, le das llave completa de tus ahorros... y también a sus deudas 🔑🏦

Antes de abrir una cuenta conjunta, mira los 3 riesgos ocultos (el 3º sorprende incluso a familias sin peleas) 👇

✅ Para heredar: usa beneficiario o POD, no cotitular
✅ En pareja: fórmula de 3 cuentas (tuya, suya y solo gastos del mes)
✅ Revisa si tu contrato dice «Y» (dos firmas) u «O» (una sola firma)

¿En pareja tendrías cuenta de banco conjunta o cada quien su cuenta aparte?

Contenido educativo e informativo, no es asesoría legal ni financiera.

#FinanzasEnPareja #Bancos #EducacionFinanciera
```

### 7.3 Primer comentario fijado (a los 1–2 min)
> `En tu experiencia, ¿tener cuenta de banco conjunta une más a la pareja o termina trayendo problemas? Te leo 👇`

---

## 8. Flujo obligatorio de 2 Compuertas (ahorro 60–70 % de tokens · medición exacta)

> **Reglas duras:** (1) Lee **solo** `reglas/API_LIBRERIA.md` + esqueletos `--modo=papel2d`; **PROHIBIDO** leer `libreria/*.js` o `utileria/` de proyectos viejos. (2) **No escribas beats ni archivos visuales hasta pasar Compuerta 1 (`--solo-guion-audio`) en verde.** (3) Programa en **tandas de 5–6 beats continuando la MISMA sesión** (caché de contexto, < 8 min/tanda). (4) Corre **`npm run tokens:runs` al cerrar CADA fase** para medir gasto exacto vs. **`545,827` tokens de `cuenta_congelada`**.

### COMPUERTA 1 — Guion, Voz y QA sin navegador *(0 tokens visuales)*
- **Fase 1A (< 3 min):** correr `npm run pre:vuelo` → crear solo `proyectos/cuenta_conjunta_trampa/proyecto.json` y `guion.json` usando la pista existente `fondo_adictivo_v1` (**NO crear scripts de música ni archivos visuales**) → `npm run pre:vuelo -- --proyecto=cuenta_conjunta_trampa --solo-sintaxis` → `node scripts/estado_plan.mjs --proyecto=cuenta_conjunta_trampa` → `npm run tokens:runs`.
- **Paso Local en Terminal (0 tokens · sin agente):**
  ```bash
  npm run audio -- --proyecto=cuenta_conjunta_trampa
  npm run anclas:palabras -- --proyecto=cuenta_conjunta_trampa
  node scripts/auditoria_qa.mjs --proyecto=cuenta_conjunta_trampa --solo-guion-audio
  node scripts/estado_plan.mjs --proyecto=cuenta_conjunta_trampa
  ```
- **Fase 1B (solo si `salida/cuenta_conjunta_trampa/qa_guion_audio.json` no está en verde):** ajustar pausas/SFX en `guion.json` hasta Stupy Doo `≥ 88/100`. Cerrar con `npm run tokens:runs`.

### COMPUERTA 2 — Esqueletos, 4 Tandas de 5–6 Beats + Visión + Render *(misma sesión)*
- **Fase 2.0 (Base visual):** leer **solo** `reglas/API_LIBRERIA.md` → `npm run esqueleto:beat -- --proyecto=cuenta_conjunta_trampa --modo=papel2d --todos` → crear `utileria/llave_doble.js`, `index.html` y `proyecto.js` → `npm run pre:vuelo -- --proyecto=cuenta_conjunta_trampa --solo-sintaxis` → `npm run tokens:runs`.
- **4 tandas cortas en la MISMA sesión (`Gemini 4 Hydrogen` o `nemotron-3.5-super-vl-free`; prohibido `deepseek-v4.1-flash-free`):**
  - **Tanda 2.1 (`1..6` · estrella B01):** implementar → `npm run pre:vuelo -- --proyecto=cuenta_conjunta_trampa --solo-sintaxis` → `npm run ver:beats -- --proyecto=cuenta_conjunta_trampa --beats=1..6` → **abrir `ver_beats.png` con visión** → corregir → `npm run tokens:runs`.
  - **Tanda 2.2 (`7..12` · estrellas B10 y B12):** mismo ciclo con `--beats=7..12` → `npm run tokens:runs`.
  - **Tanda 2.3 (`13..18`):** mismo ciclo con `--beats=13..18` → `npm run tokens:runs`.
  - **Tanda 2.4 (`19..22` · estrella B22):** mismo ciclo con `--beats=19..22` → `npm run tokens:runs`.
- **Fase 2.5 (Cierre, Render y Benchmark real):**
  ```bash
  npm run pre:vuelo
  npm run qa -- --proyecto=cuenta_conjunta_trampa
  npm run mezcla:pro -- --proyecto=cuenta_conjunta_trampa --publicar
  npm run render:rapido -- --proyecto=cuenta_conjunta_trampa
  npm run tokens:runs && npm run aprendizajes && node scripts/actualizar_mapa.mjs
  ```
  Reportar consumo exacto acumulado vs. **`545,827` tokens de `cuenta_congelada`**.

### Prompts listos para pegar (Compuerta 1 y Compuerta 2)
- **Compuerta 1 (Fase 1A):** *"Lee el bloque AUTO al inicio y las secciones 2, 6 y 8 de `proyectos/cuenta_conjunta_trampa/PLAN_MAESTRO_cuenta_conjunta_trampa.md`. PROHIBIDO leer `libreria/` o `utileria/` de proyectos viejos, PROHIBIDO crear scripts de música (usa `fondo_adictivo_v1`) y PROHIBIDO crear archivos visuales todavía. Crea solo `proyecto.json` y `guion.json`, corre `npm run pre:vuelo -- --proyecto=cuenta_conjunta_trampa --solo-sintaxis`, `node scripts/estado_plan.mjs --proyecto=cuenta_conjunta_trampa` y `npm run tokens:runs`."*
- **Compuerta 2 (por tanda, misma sesión — CON PUERTA ANTI-POWERPOINT):** *"Lee ÚNICAMENTE `reglas/API_LIBRERIA.md` y `proyectos/cuenta_conjunta_trampa/PLAN_MAESTRO_cuenta_conjunta_trampa.md` (secciones 3.4, 4, 5 y 8). PROHIBIDO leer archivos fuente de `libreria/` o `utileria/` de proyectos viejos. Confirma que `salida/cuenta_conjunta_trampa/qa_guion_audio.json` está en verde. Implementa SOLO la tanda de beats `X..Y` sobre los esqueletos `--modo=papel2d` respetando las 5 Reglas Duras de Dirección Gráfica (3.4): (a) CERO cajas-con-texto como héroe, solo escenas físicas ilustradas de `utileria/llave_doble.js` a escala `440–580 px`; (b) puebla SIEMPRE las 4 capas `fondo`, `medio`, `heroe` y `frente`; (c) recuerda que `t` en `render(o, t, ctx)` está en SEGUNDOS reales (`0 → dur`), repartiendo Fase A, transformación física en `tBomba` (Fase B) y vida continua hasta `dur` (Fase C). Corre `npm run ver:beats -- --proyecto=cuenta_conjunta_trampa --beats=X..Y`, ABRE `salida/cuenta_conjunta_trampa/ver_beats.png` con visión y RECHAZA/re-anima cualquier beat donde los frames 50%/75%/92% se vean congelados o parezcan un letrero. Cierra la tanda con `npm run tokens:runs` comparando contra los 545,827 tokens de `cuenta_congelada`."*

---

## 9. Checklist de aceptación final
- [ ] Frame 0 descubierto (`X6_INICIAL`), portada limpia `CUENTA CONJUNTA`, gancho completo en `≤ 5.5 s`.
- [ ] 22/22 bombas ancladas literalmente en `anclasPalabras.js`.
- [ ] Bucle abierto en B03 (Riesgo #3 `???`) y pago en B10 (`DEMANDAR`).
- [ ] Espejo de 3 siluetas en B12 + silencio `0.30 s`; tarjeta guardable ≥ 2.5 s + pregunta de pareja en B22.
- [ ] Todos los actos verificados con visión en `ver_beats.png`, cero emojis tofu, zona segura respetada.
- [ ] QA Stupy Doo `≥ 88/100`, mezcla `−14.0 ± 1.0 LUFS` / `≤ −1.5 dBTP`, `ffprobe` video = audio, prueba sin sonido superada.
