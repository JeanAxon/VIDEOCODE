# PLAN MAESTRO — `seguro_beneficiario_olvidado` (el seguro de vida lo cobra quien aparece en el papel, no quien tú quieres)

> **Para el agente IA ejecutor en VIDEOCODE.** Proyecto **nuevo e independiente**. Ubicación: `C:\Users\Jean\Desktop\VIDEOCODE\proyectos\seguro_beneficiario_olvidado\plan.md`.
> **Referencia de audiencia y estructura:** `proyectos/cuenta_congelada/` (el único reel del canal que despegó). **No tocar** esa carpeta ni copiar su contenido: solo se replica su ADN (§2). Este video **no es una serie ni una "parte 2"**: es un tema distinto que llega al mismo espectador.
> Antes de tocar código lee `APRENDIZAJES.md`, `mapa/INDICE.md`, `reglas/limites_duros.json` (fuente única de límites; si este plan y el JSON chocan, **gana el JSON**), `reglas/ESTUDIO_PAPEL2D.md` y `reglas/API_LIBRERIA.md`. Flujo de **2 compuertas**: guion + audio aprobados antes de animar un solo beat.
>
> **Reglas fijas del autor:** el **guion es el corazón**; voz = `narrador_principal` **sin crear variantes**; música = **pista que ya existe** en `libreria/audio/musica/` (**no generar música**); todo código, rutas, variables y comentarios en español; sin series; sin marcas reales a la vista; todo dato marcado `[V]` se valida o se suaviza antes de cerrar `guion.json`.

---

## 1. Audiencia objetivo y por qué este tema

### 1.1 Quién es el espectador (el mismo de `cuenta_congelada`)

Hispanohablante de **México, Estados Unidos y el resto de Latinoamérica**, adulto, con familia o personas a su cargo, que mira finanzas personales en Facebook para **proteger lo suyo y lo de los suyos** de un trámite o un plazo que nadie le explicó. No busca teoría: busca **una lista que pueda guardar y mandar a un familiar**.

### 1.2 Qué dicen los datos del canal (reporte 28-nov → 5-dic, 14 reels)

* `cuenta_congelada` hizo **94.925 vistas, 686 guardados (7,2 por 1.000), 343 compartidos (3,6 por 1.000), 53,4 s de promedio (32 % visto)**. Prometía **proteger el dinero de tu familia**: despegó por **utilidad guardable y compartible**, no por comentarios (0,40 por 1.000 sin pregunta).
* Su mayor abandono fue en el **segundo 4**: el primer enunciado debe contener el gancho y durar ≤ 3 s.
* Los temas de noticia o de anécdota sin utilidad personal se quedaron en ≈ 5.000 vistas. **Empuja la utilidad, no la actualidad.**
* Publicar varios reels el mismo día castiga (los del 3 y 4-dic cayeron en cadena).
* Línea base del canal: mediana ≈ 3.000 vistas; 12.000 ya es «viral».

### 1.3 Por qué el seguro y su beneficiario

Receta ganadora de `cuenta_congelada`: **«dinero de tu familia que se pierde o se desvía por un papel que nadie te explicó» + plazo + lista de pasos + cierre «regalo para tu familia»**. Este tema la repite en un terreno vecino:

| Ingrediente | `cuenta_congelada` | Este proyecto |
|---|---|---|
| Dinero que importa a la familia | Ahorro del fallecido | Seguro de vida y ahorro para el retiro |
| Mecanismo que «nadie te avisa» | La cuenta se congela el mismo día | El dinero va a **quien aparece en el papel**, no a quien tú quieres |
| Consecuencia que duele | El ahorro se evapora por un trámite | Lo cobra una expareja, o llega tarde, o se pierde el plazo |
| Acción concreta | 4 papeles para descongelar | **4 pasos** para revisar y actualizar beneficiarios |
| Regalo final | La lista para la familia | La lista de seguros, cuentas y beneficiarios |

**Diferencia clara con lo ya publicado:** `cuenta_congelada` solo menciona nombrar beneficiarios como la salida final (beats 17–19). Aquí ese punto débil es **todo el video**: el seguro de vida y el retiro, no la cuenta bancaria. No repetir «hielo», «congelador», «cuatro papeles», «POD» ni el ejemplo del cajero.

---

## 2. El ADN de `cuenta_congelada` aplicado a este tema

| Ingrediente de `cuenta_congelada` | Aplicación aquí |
|---|---|
| **Una idea-madre con palabras de un mismo campo** (hielo, congelador) | Campo **imán**: el dinero «se va hacia» el nombre escrito; atrae, polo, imán, limaduras de monedas. Vive en la **locución** y en pantalla (beats 1, 3, 5, 6, 12, 17) |
| **Gancho = hecho que «nadie te avisa»** | «Tu seguro de vida no lo cobra quien tú quieres. Lo cobra quien aparece en un papel viejo.» |
| **Escena concreta antes de explicar** | Beat 2: separarse, rehacer la vida y no cambiar el papel |
| **Pregunta → respuesta inmediata** | Beat 3: «¿Y el testamento lo arregla?» → respuesta en la misma frase |
| **Tensión por etapas** | Gancho → mecanismo → cómo se desvía → plazo → 4 pasos → por país → regalo |
| **Un solo bucle abierto y una sola lista** | Bucle: «el tercero es el que más duele olvidar» (beat 4, se paga en el 15). Lista: **4 pasos** |
| **Cierre = regalo + acción compartible** | Lista de seguros, cuentas y beneficiarios + «comparte con alguien que tenga un seguro» |
| **Frases afirmativas, una idea por beat (~15–25 palabras)** | Máx. un matiz por beat; aviso legal solo en el beat 21 |
| **Por país sin inventar** | México, Estados Unidos y «resto de Latinoamérica: busca la frase exacta en la web de tu institución» |

---

## 3. Verificación de datos (obligatoria antes de cerrar `guion.json`)

El guion evita cifras, plazos concretos y nombres de empresas. Todo lo siguiente se confirma en Fase 0 y, si no se confirma, **se suaviza** la frase (nunca se añaden más «puede/suele»):

| Afirmación del guion | Estado | Qué hacer |
|---|---|---|
| El seguro de vida lo cobra el **beneficiario designado**, no se reparte según el testamento (beats 1, 3, 5, 6) | General y ampliamente aceptado; el detalle varía por país `[V]` | Confirmar en una fuente oficial o de la autoridad de seguros de México y de EE. UU.; si hay matices, mantener «normalmente» o «casi nunca» en el beat 3 |
| Si nadie aparece en el papel o el beneficiario ya murió, el dinero **tarda más y puede terminar en un juicio** (beat 8) | `[V]` | Confirmar; si no, dejar solo «tarda más» |
| Un beneficiario menor **necesita un adulto que lo represente** (beat 9) | `[V]` | Confirmar; suavizar a «puede necesitar» |
| **Hay un plazo para reclamar** el seguro (beats 10–11) | Existe por ley en muchos países; **no citar cifra en voz** `[V]` | Confirmar que existe en México y EE. UU.; **prohibido decir cuántos años** |
| Existen **beneficiarios suplentes / sustitutos** (beat 16) | `[V]` | Confirmar el término en cada país; si no es universal, decir «un segundo nombre» |
| Cambiar al beneficiario **suele ser un trámite simple** y se puede repetir (beat 17) | `[V]` | Confirmar que es gratuito o de bajo costo con la institución; mantener «suele» |
| En México, **seguro y ahorro para el retiro (Afore)** piden beneficiarios (beat 18) | `[V]` | Confirmar; usar «Afore» solo como término genérico, **sin logotipo ni marca** |
| En EE. UU., el nombre del formulario **manda sobre el testamento** en seguro y cuentas de retiro (beat 19) | `[V]` | Confirmar; si hay excepciones relevantes, mantener la frase en general y añadir «normalmente» |

**Prohibido en el guion:** cifras de plazos, montos o porcentajes de familias afectadas; nombres de aseguradoras o bancos; promesas («te garantiza»); afirmar que la aseguradora «debe buscar» a la familia. **Imágenes:** 100 % animación papel 2D, sin fotos.

---

## 4. Blindaje anti-duplicado (huella propia para Facebook)

Voz y música son las del canal, así que la huella distinta se logra con **guion, imagen, tipografía, paleta y estructura**:

| Dimensión | Decisión fija | A evitar |
|---|---|---|
| **ID de proyecto** | `seguro_beneficiario_olvidado` | — |
| **Metáfora visual** | **EL IMÁN DEL NOMBRE**: el dinero (monedas de papel) es atraído por el nombre escrito en la línea BENEFICIARIO; un imán de herradura rojo se posa sobre la línea. Los 4 pasos son **mover el imán** al nombre correcto. | Hielo, línea roja, sobres, tickets, colcha de parches, venda/revelado |
| **Paleta de fondos por acto** | A1 Gancho (1–4): **mostaza claro `#F6E3A1`** · A2 Mecanismo (5–9): **coral claro `#F7CBBE`** · A3 Plazo (10–12): **menta `#CFE9D6`** · A4 Los 4 pasos (13–17): **azul cielo `#CDE3F2`** · A5 Países y cierre (18–21): **crema `#F3EAD7`** | Violetas (prohibido `X5`), `#C9EDF6`, `#FFF1A8` |
| **Acentos** | Tinta `#1B1A17`, rojo imán `#D2392B`, oro monedas `#D9A21B`, verde confirmado `#2E8B57`, azul tinta `#264E86`, amarillo karaoke `#FFE14D` | — |
| **Tipografía** | Titulares y bombas en **peso 900** + cifras en mono 800. Elegir de `libreria/fuentes/` **una familia que no hayan usado `cuenta_congelada` (Inter), `trampa_deuda_heredada` (Poppins), `buffett_rolls_royce` (Montserrat) ni Rubik**; registrarla en `utileria/fuentes.js` sin tocar `@libreria/papel2d`. Si no hay ninguna libre, reportarlo. | Repetir tipografía de otro video |
| **Música** | `stupy_doo_audio_2_original` (pista existente permitida por `limites_duros.json`); si no está permitida, `stupy_doo_audio_1_original`. | `fondo_adictivo_v1` (ya usada en otros dos proyectos de la semana), generar música |
| **Estructura** | 21 beats · motor `@libreria/papel2d/index.js` + utilería propia `utileria/iman.js`. Transición `X5` **prohibida**. | Reutilizar `hielada.js`, `revelado.js`, `colcha.js`, `buzon.js`, `contrato.js`, `linea_roja.js` |

---

## 5. GUION MAESTRO (el corazón del video)

### 5.1 Reglas de redacción y Compuerta 1 (umbrales de `limites_duros.json` y del QA)

* **Una idea por beat, ≤ 25 palabras** (el beat 21 es la excepción: cierre). Sin frecuencias sin fuente («casi nadie», «siempre», «la mayoría»).
* **Presupuesto: 436–559 palabras (límite duro); objetivo del motor ≈ 478.** Este guion suma **485**. Si hay que añadir, **después del beat 9**. Números y plazos **no se dicen en voz**.
* **Beat 1:** 18 palabras; audio de 3,2–6,9 s; **primer enunciado («Tu seguro de vida no lo cobra quien tú quieres») ≤ 3 s** y la bomba `cobra` cae en ≤ 2,8 s. Si el TTS lo pasa de 3 s, **no acelerar la voz**: el texto ya viene partido en dos enunciados; si aun así pasa, acortar a «Tu seguro de vida no lo cobra quien quieres.».
* **`velocidadVoz: 1.10`** (límite 0,98–1,12). WPM esperado ≈ 178 (rango 175–208) y duración ≈ 160 s (rango 136–177). Si el WPM sale < 175, subir a 1,12 antes que quitar texto (recortar palabras **baja** el WPM). Si la duración pasa de 177 s, bajar `pausaPostSeg` de los beats de relleno, no quitar palabras.
* **Pausas:** media 0,37–0,47 s, máx. 0,62 s (§7.4). **No usar `duracionMinSeg`** (genera silencios muertos; la referencia lo usaba, aquí no).
* **Conectores literales «pero» / «entonces»: 7** (1,4 %; la puerta exige ≥ 1,2 %): beats 4, 7, 8, 10, 11 (dos) y 17. No quitarlos al pulir.
* **Cierre ritual:** el beat 21 contiene literal **«ya puedes»**.
* **Cada bomba es una palabra literal de la locución** y cae dentro de su frase (columna «Bomba»).
* **SFX:** 4–6 por beat, promedio ≤ 6,2, densidad 36,8–66,4 SFX/min, y **1 SFX en los primeros 0,25 s de cada beat**.
* **Pronunciación (probar en Fase 0):** «Afore», «beneficiario», «aseguradora», «suplente». Si el TTS tropieza, cambiar solo esa palabra y revalidar.

### 5.2 Guion de 21 beats

> Actos: **Gancho 1–4 · Mecanismo 5–9 · Plazo 10–12 · Los 4 pasos 13–17 · Países y cierre 18–21.**
> `[V]` = ver §3. Las palabras en MAYÚSCULAS son las bombas (énfasis, no gritos); en `guion.json → texto` van en minúsculas normales.

| # | Acto | Titular | Bomba | Locución (para `guion.json → texto`) | Palabras |
|---|---|---|---|---|---|
| **01** | Gancho | ¿QUIÉN COBRA TU SEGURO? | `cobra` | Tu seguro de vida no lo COBRA quien tú quieres. Lo cobra quien aparece en un papel viejo. | 18 |
| **02** | Gancho | TU EX COBRA | `ex` | Imagina que te separas, rehaces tu vida y nunca cambias ese papel. El día que faltes, el seguro lo cobra tu EX. | 22 |
| **03** | Gancho | EL TESTAMENTO NO MANDA | `directo` | ¿Y el testamento lo arregla? Casi nunca, porque ese dinero no pasa por el testamento. Va DIRECTO a la persona escrita en el papel. `[V]` | 24 |
| **04** | Gancho | 4 PASOS, HOY | `cuatro` | **Pero** puedes arreglarlo hoy mismo, con CUATRO pasos simples. Y el tercero es el que más duele olvidar. | 18 |
| **05** | Mecanismo | ASÍ FUNCIONA | `beneficiario` | Primero, entiende cómo funciona: cuando firmas un seguro, escribes un nombre. Esa persona es el BENEFICIARIO, y la aseguradora le paga a él. `[V]` | 23 |
| **06** | Mecanismo | MANDA LO ESCRITO | `escrito` | Pesa lo ESCRITO hoy, no lo que querías al firmar. Si el papel dice un nombre, el dinero sigue ese nombre. | 23 |
| **07** | Mecanismo | LA VIDA CAMBIA, EL PAPEL NO | `cambia` | **Entonces** la vida CAMBIA y el papel no. Te casas, te separas, nace un hijo, muere un familiar, y el nombre sigue igual. | 23 |
| **08** | Mecanismo | SIN NOMBRE, JUICIO | `nadie` | **Pero** no es solo una expareja. Si NADIE aparece en el papel, el dinero tarda más y puede terminar en un juicio. `[V]` | 22 |
| **09** | Mecanismo | SI EL BENEFICIARIO ES MENOR | `menor` | Y si el beneficiario es un MENOR, no cobra solo: necesita un adulto que lo represente, y eso también toma tiempo. `[V]` | 21 |
| **10** | Plazo | EL PLAZO CORRE | `plazo` | **Pero** el seguro tampoco se cobra solo. Hay un PLAZO para reclamar, y si la familia ignora la póliza, ese plazo corre en silencio. `[V]` | 24 |
| **11** | Plazo | CUANDO YA ES TARDE | `tarde` | **Entonces** pasa lo peor: el dinero existe, **pero** nadie lo reclama a tiempo, y la familia se entera cuando ya es TARDE. | 22 |
| **12** | Plazo | SE ARREGLA ANTES | `antes` | Por eso se arregla ANTES, no después. Son cuatro pasos y los haces tú, hoy, con tu aseguradora o tu banco. | 21 |
| **13** | Pasos | PASO 1: JUNTA TODO | `junta` | Paso uno: JUNTA todo lo que paga si faltas. Seguro de vida, ahorro para el retiro, cuentas del banco y el seguro del trabajo. | 24 |
| **14** | Pasos | PASO 2: COMPRUEBA EL NOMBRE | `comprueba` | Paso dos: pide a cada institución quién aparece hoy como beneficiario, y COMPRUEBA si ese nombre sigue siendo el que quieres. | 21 |
| **15** | Pasos | PASO 3: CÁMBIALO | `cámbialo` | Paso tres, el que más duele olvidar: CÁMBIALO cuando cambie tu vida. Matrimonio, separación, un hijo o la muerte de alguien son motivo para actualizarlo. | 25 |
| **16** | Pasos | PASO 4: UN SUPLENTE | `suplente` | Paso cuatro: pon porcentajes si son varios, y nombra también a un SUPLENTE. Así, si uno falta, el dinero no queda en el aire. `[V]` | 24 |
| **17** | Pasos | LO CARO ES NO HACERLO | `caro` | **Pero** ojo: cambiar el nombre suele ser un trámite simple, y puedes repetirlo cuando cambie tu vida. Lo CARO es no hacerlo. `[V]` | 22 |
| **18** | Países | MÉXICO: TU AFORE | `Afore` | En México, tu AFORE y tu seguro también piden beneficiarios, y se actualizan con la institución. Verifica quién aparece hoy. `[V]` | 20 |
| **19** | Países | EE. UU.: EL FORMULARIO MANDA | `manda` | En Estados Unidos, el seguro de vida y las cuentas de retiro funcionan igual: el nombre del formulario MANDA sobre el testamento. `[V]` | 22 |
| **20** | Países | RESTO DE LATINOAMÉRICA | `beneficiarios` | En el resto de Latinoamérica cambia por país y por institución. Busca en la web de tu aseguradora la frase actualizar BENEFICIARIOS. | 22 |
| **21** | Cierre | DEJA TU LISTA | `camino` | El mejor regalo para tu familia no es dejarles dinero, es dejarles el CAMINO claro: una lista con tus seguros, tus cuentas y sus beneficiarios. **Ya puedes** empezar hoy mismo. Comparte este video con alguien que tenga un seguro. Informativo, no es asesoría legal. | 44 |
| | | | | **TOTAL** | **485** |

**Cuadro de control:** palabras 485 (436–559 ✓) · conectores literales 7 (1,4 %) · «ya puedes» en beat 21 ✓ · duración esperada ≈ 160 s (136–177 ✓) · WPM esperado ≈ 178 (175–208 ✓, **verificar con audio real**) · sin cifras, sin marcas, sin fechas.

### 5.3 Cómo provoca guardados y compartidos (diseño intencional)

| Palanca | Dónde | Mecanismo |
|---|---|---|
| **Guardado por utilidad** | Beats 13–16, 21 + comentario fijado | **Cuatro pasos** numerados y una lista final: es algo que se guarda para hacerlo después |
| **Compartido por identidad** | Beats 2, 21 | «Mándaselo a quien tenga un seguro»: se comparte para decirle algo a otra persona sin decírselo |
| **Giro que engancha** | Beats 1–3 | El espectador cree que su testamento manda; el video le demuestra lo contrario en 15 s |
| **Bucle abierto** | Beat 4 → 15 | «El tercero es el que más duele olvidar» se paga en el beat 15 |
| **Miedo concreto, no morbo** | Beat 2 | Una escena cotidiana (la ex que cobra), sin imágenes de muerte |
| **Expectativa realista** | §10 | Comentarios en este nicho: 0–0,4 por 1.000. **La meta principal son guardados y compartidos.** |


---

## 6. DIRECCIÓN VISUAL (papel 2D, 720×1280, 30 fps)

### 6.1 Concepto: EL IMÁN DEL NOMBRE
El dinero son **monedas y billetes de papel** que flotan sueltos. En la hoja de la póliza hay una línea `BENEFICIARIO: ______` y sobre ella un **imán de herradura rojo**: el dinero **siempre vuela hacia el nombre escrito**, sin importar lo que el dueño quiera. El video enseña a **mover el imán**: junta (1/4), comprueba (2/4), cámbialo (3/4), suplente (4/4). Cada paso lleva contador `1/4 … 4/4` arriba. Iconos fijos que se repiten: **hoja con línea de nombre** (el papel), **imán rojo**, **moneda de papel**, **reloj de arena** (el plazo). Personajes: siluetas planas genéricas, sin rasgos étnicos, diferenciadas por color y accesorio; etiquetas de texto (`TÚ`, `EX`, `HIJO`) en vez de nombres propios. **Nada de imágenes de muerte**: quien «falta» se vuelve un contorno punteado.

### 6.2 Reglas de encuadre y técnica (obligatorias)
* Zona segura 720×1280: **Titular** y 64–236 · **Bomba** y 240–340 · **Héroe** x 36–674, y 340–856 · **Subtítulos karaoke** y 872–960 · prohibido `y > 980` o `x > 674`. Nada bajo `y=860`.
* **Fotograma 0 = portada viva** en `beat_01.js` (`entra: null`, sin `X6_INICIAL`): titular asentado en ≤ 0,35 s, héroe visible al 100 %.
* **Cero congelamientos:** 4 capas activas por beat (fondo con movimiento continuo, medio, héroe articulado SVG, frente) y **3 fases reales**: A entrada · B impacto en `tBomba` ± `[-0,10 s, +0,03 s]` con `crearFXPantalla` · C vivo hasta el final. ≥ 25 % de beats con FX de pantalla.
* Determinismo: sin `Date.now`, `performance.now`, `Math.random`, `requestAnimationFrame` ni CSS `transition`. Sin emojis ni símbolos raros (salen como tofu): checks, cruces, flechas y relojes en SVG.
* **Sin marcas a la vista:** aseguradora, banco y «Afore» genéricos, sin logotipos ni nombres comerciales. Sin banderas ni mapas reales (los países se señalan con rótulo de texto).
* Tabla única `TRANSICIONES` en `utileria/iman.js` (salida del beat n y entrada del n+1 emparejadas). **Sin `X5`.**
* **Textos y números en pantalla** siempre legibles (≥ 54 px para titular/bomba; contadores `1/4…4/4` ≥ 44 px). No mostrar plazos en años ni cifras de dinero reales.
* Franja fija `Informativo · No es asesoría legal` durante todo el beat 21.

### 6.3 Plano a plano (21 beats)

| # | Fondo | Héroe / acción | Cámara y FX | Texto en pantalla |
|---|---|---|---|---|
| **01** | Mostaza | **Frame 0:** hoja de póliza grande con la línea `BENEFICIARIO: ______`; imán rojo sobre la línea; monedas suspendidas en el aire apuntando al imán. En `tBomba` (`cobra`) todas las monedas **salen disparadas al imán** con destello | Empuje lento 100→106 %; flash a los 0,04 s y en `cobra` | `¿QUIÉN COBRA TU SEGURO?` |
| **02** | Mostaza | Silueta `TÚ` (azul) con su póliza vieja amarillenta; a su lado una silueta con etiqueta `EX`. El papel **no cambia** mientras la vida de `TÚ` sigue. En «faltes» `TÚ` pasa a **contorno punteado** y el imán manda las monedas a `EX` | Paneo suave; sello `EX` en la bomba | `TU EX COBRA` |
| **03** | Mostaza | Dos caminos: uno largo con un rollo `TESTAMENTO` donde las monedas **no entran**; otro corto y recto hasta el imán por donde **pasan todas**. Un cartel `NO MANDA AQUÍ` sobre el rollo | Travelling por el camino directo; punch en `directo` | `EL TESTAMENTO NO MANDA` |
| **04** | Mostaza | Tablero de 4 casillas numeradas 1–4; se iluminan 1, 2 y 4; la **3 queda con `?` y marco rojo pulsando** | Rebote por casilla; punch en `cuatro` | `4 PASOS, HOY` |
| **05** | Coral | Mano escribe un nombre en la línea; el imán **se enciende**; un tubo de monedas va de una aseguradora genérica al nombre escrito | Empuje al papel; flash al cerrarse el circuito | `ASÍ FUNCIONA` |
| **06** | Coral | Burbuja con «lo que querías» (silueta querida) **tachada con un trazo suave**; el imán mira al nombre realmente escrito y las monedas lo siguen | Zoom a la línea del nombre | `MANDA LO ESCRITO` |
| **07** | Coral | Línea de vida con iconos que pasan (anillos, ruptura, bebé, silla vacía); el papel **se amarillea** y el imán sigue clavado en el mismo nombre | Paneo a lo largo de la línea | `LA VIDA CAMBIA, EL PAPEL NO` |
| **08** | Coral | Hoja con la línea **vacía** (o un nombre en contorno punteado); el imán sin polo; monedas que dan vueltas y se apilan ante una puerta con un mazo `JUICIO` | Pausa en la pila; sacudida suave en `nadie` | `SIN NOMBRE, JUICIO` |
| **09** | Coral | Silueta pequeña (`MENOR`) con una moneda gigante que no puede cargar; llega una silueta adulta con sello `ADULTO` y el reloj de arena empieza a caer | Plano medio; reloj vivo | `SI EL BENEFICIARIO ES MENOR` |
| **10** | Menta | Reloj de arena grande + calendario sin números; la póliza guardada en un **cajón** que se cierra; sello `PLAZO` en la bomba | Zoom out lento; ticks del reloj | `EL PLAZO CORRE` |
| **11** | Menta | Cajón cerrado en la sombra; tres siluetas (familia) miran hacia otro lado; el reloj termina de caer y cae sello rojo `TARDE` | Viñeta suave (brillo medio > 0,55); punch en `tarde` | `CUANDO YA ES TARDE` |
| **12** | Menta | El imán gira hacia una tarjeta que dice `ANTES`; las cuatro casillas del beat 4 se **iluminan en cadena** | Rebote por casilla | `SE ARREGLA ANTES` |
| **13** | Azul | **Paso 1/4:** sobre la mesa se juntan cuatro objetos: póliza, alcancía de retiro, tarjeta bancaria, maletín del trabajo; un círculo los reúne | Barrido de izquierda a derecha | `PASO 1/4 · JUNTA TODO` |
| **14** | Azul | **Paso 2/4:** lupa sobre la línea de beneficiario; una ventanilla genérica devuelve un papelito con un nombre; check verde / cruz roja | Barrido de lupa | `PASO 2/4 · COMPRUEBA EL NOMBRE` |
| **15** | Azul | **Paso 3/4:** línea de vida del beat 7; en cada evento un **lápiz tacha y reescribe** el nombre y el imán se desplaza al nombre nuevo | Seguimiento del lápiz; punch en `cámbialo` | `PASO 3/4 · CÁMBIALO` |
| **16** | Azul | **Paso 4/4:** barra de porcentajes sobre la moneda; un `SUPLENTE` en la banca; si un nombre se vuelve contorno, el suplente se levanta y recibe el imán | Zoom a la banca | `PASO 4/4 · UN SUPLENTE` |
| **17** | Azul | Lápiz que borra y reescribe en un segundo; etiqueta `SIMPLE`; cartel `LO CARO ES NO HACERLO`; las monedas vuelven al nombre correcto | Flip rápido; punch en `caro` | `LO CARO ES NO HACERLO` |
| **18** | Crema | Rótulo `MÉXICO`; alcancía genérica `AFORE` + póliza con línea de beneficiario; check verde sobre ambas | Empuje suave | `MÉXICO: TU AFORE` |
| **19** | Crema | Rótulo `EE. UU.`; balanza donde el `FORMULARIO` pesa más que el `TESTAMENTO` y el imán se inclina hacia el formulario | Balanceo vivo | `EE. UU.: EL FORMULARIO MANDA` |
| **20** | Crema | Barra de búsqueda de aseguradora genérica; se teclea `actualizar beneficiarios` y aparece un resultado con check | Zoom a la barra; tecleo letra a letra | `RESTO DE LATINOAMÉRICA` |
| **21** | Crema | Lista sobre una mesa con tres columnas `SEGUROS · CUENTAS · BENEFICIARIOS`; siluetas de familia alrededor; botón de compartir; franja legal fija | Zoom out lento; corte al negro 0,3 s | `DEJA TU LISTA` |

**Portada de Facebook:** frame 0 exacto (hoja con imán y monedas en el aire, titular `¿QUIÉN COBRA TU SEGURO?`, fondo mostaza).

### 6.4 Calidad gráfica y colocación (bloqueante por acto)

1. **Antes de dibujar:** leer `reglas/ESTUDIO_PAPEL2D.md` y `reglas/API_LIBRERIA.md`. Cada héroe se construye con formas simples y reconocibles (SVG articulado). **Prueba de silueta:** debe reconocerse a 1/4 de tamaño en un móvil.
2. **Colocación:** todo dentro de la zona segura; titular, bomba y subtítulos **nunca** se superponen con el héroe ni entre sí; el héroe es lo más grande del cuadro.
3. **Consistencia:** la misma hoja, el mismo imán y la misma silueta `TÚ` en todos los beats; los recurrentes (hoja, imán, moneda, reloj de arena, lápiz) se crean **una sola vez** en `utileria/iman.js` y se reutilizan.
4. **Animación coherente:** el imán pivota sobre su base, las monedas siguen curvas (no rectas) hacia el nombre, nada atraviesa otra pieza ni parpadea entre capas.
5. **Revisión por acto:** tras `ver:beats`, abrir `ver_beats.png` con visión y comprobar beat por beat y en tres momentos (fotograma 0, bomba, final): zona segura, nada tapado, objetos reconocibles, texto legible y sin símbolos rotos. Si falla, **se corrige ese beat antes de seguir**.
6. **Planes de simplificación** (usar el simple desde el primer intento si el complejo falla dos veces): **01–02** siluetas planas de dos colores y monedas como círculos; **03** dos líneas rectas en vez de caminos con escenografía; **07** tres iconos grandes en vez de cuatro; **15** lápiz como línea con punta; **19** balanza como un trazo con dos platillos.
7. **Revisión final del MP4:** verlo completo a tamaño de móvil; revisión humana obligatoria de los **primeros 3 s**.

---

## 7. INGENIERÍA DE AUDIO

### 7.1 Voz (sin variaciones)
* `voz.perfil: "narrador_principal"`, `velocidadVoz: 1.10`. **No crear variantes, clones ni perfiles nuevos.**
* La dirección se logra solo con **texto y pausas**: beats 1–3 secos y firmes; beat 4 con pausa antes de «Y el tercero…»; beat 7 ritmo creciente en la lista (casas, separas, hijo, muere); beats 10–11 tono llano que baja en «tarde»; beats 13–16 didácticos, una pausa corta tras «Paso uno/dos/tres/cuatro»; beat 21 cálido, el aviso legal llano.

### 7.2 Música (pista existente, no se genera ninguna)
* **Pista:** `stupy_doo_audio_2_original` (alternativa: `stupy_doo_audio_1_original`), siempre dentro de `musica.pistasPermitidas` de `limites_duros.json`.

```json
"musica": {
  "pista": "stupy_doo_audio_2_original",
  "loop": true,
  "volumenDb": -14,
  "fadeInSeg": 0.3,
  "fadeOutSeg": 0.6,
  "ducking": { "threshold": 0.03, "ratio": 5.0, "attack": 12, "release": 220 }
}
```
(`volumenDb` −18…−10 ✓ · `threshold` 0,02–0,05 ✓ · `ratio` 3,8–6,0 ✓ · `attack` 5–25 ms ✓ · `release` 150–320 ms ✓ · fades ✓.)

### 7.3 Coreografía de SFX (solo `libreria/audio/sfx/`)
Reglas: **1 SFX ≤ 0,25 s en cada beat** (`pop_titulo` @0,04 s); `bomba_riser_hit` **en `tBomba − 0,02 s`** (reposicionar tras `anclas:palabras`); transiciones con `whoosh_*`/`barrido_papel`/`pagina_voltea` a `enProgreso ≈ 0,97`. Niveles guía: título −7 · bomba −7 · trans −9 · ui −10/−11 · ambiente −12 · sello/impacto −8. Variación sin crear audio: `tonoSt` (±3) y `pan` (±0,3–0,5) en repeticiones.

| # | SFX (nombre @ posición, dB) |
|---|---|
| 01 | pop_titulo@0,04s −7 · moneda_cae@p0,20 −10 · bomba_riser_hit@B −7 · confeti_pop@B+0,03 −9 · whoosh_entrada@p0,97 −9 |
| 02 | pop_titulo@0,04s −7 · pagina_voltea@p0,30 −10 · bomba_riser_hit@B −7 · sello_goma@B+0,03 −8 · moneda_cae@p0,85 −10 · whoosh_corto@p0,97 −9 |
| 03 | pop_titulo@0,04s −7 · barrido_papel@p0,30 −9 · bomba_riser_hit@B −7 · tachon_marcador@p0,70 −9 · whoosh_entrada@p0,97 −9 |
| 04 | pop_titulo@0,04s −7 · click_ui@p0,20 −11 · click_ui@p0,32 −11 · bomba_riser_hit@B −7 · alerta_ping@p0,80 −9 · whoosh_corto@p0,97 −9 |
| 05 | pop_titulo@0,04s −7 · tecla_maquina@p0,25 −11 · bomba_riser_hit@B −7 · anillo_tintineo@B+0,03 −10 · moneda_cae@p0,80 −10 · barrido_papel@p0,97 −9 |
| 06 | pop_titulo@0,04s −7 · tachon_marcador@p0,35 −9 · bomba_riser_hit@B −7 · clank_metal@p0,75 −9 · whoosh_corto@p0,97 −9 |
| 07 | pop_titulo@0,04s −7 · pagina_voltea@p0,25 −10 · pagina_voltea@p0,40 −10 · bomba_riser_hit@B −7 · tictac_reloj@p0,70 −11 · whoosh_entrada@p0,97 −9 |
| 08 | pop_titulo@0,04s −7 · moneda_cae@p0,30 −10 · bomba_riser_hit@B −7 · impacto_suave@B+0,03 −8 · puerta_boveda@p0,80 −8 · rasgado_ticket@p0,97 −9 |
| 09 | pop_titulo@0,04s −7 · moneda_cae@p0,30 −10 · bomba_riser_hit@B −7 · sello_goma@p0,70 −8 · tictac_reloj@p0,85 −11 · whoosh_corto@p0,97 −9 |
| 10 | pop_titulo@0,04s −7 · tictac_reloj@p0,25 −11 · solari_flip@p0,40 −9 · bomba_riser_hit@B −7 · clank_metal@p0,75 −9 · whoosh_entrada@p0,97 −9 |
| 11 | pop_titulo@0,04s −7 · latido_grave@p0,30 −11 · tictac_reloj@p0,50 −11 · bomba_riser_hit@B −7 · sello_goma@B+0,03 −8 · barrido_papel@p0,97 −9 |
| 12 | pop_titulo@0,04s −7 · bomba_riser_hit@B −7 · click_ui@p0,45 −11 · click_ui@p0,55 −11 · click_ui@p0,65 −11 · confeti_pop@p0,82 −10 · whoosh_corto@p0,97 −9 |
| 13 | pop_titulo@0,04s −7 · moneda_cae@p0,30 −10 · bomba_riser_hit@B −7 · sello_llenado@B+0,03 −9 · click_ui@p0,80 −11 · pagina_voltea@p0,97 −9 |
| 14 | pop_titulo@0,04s −7 · click_ui@p0,25 −11 · bomba_riser_hit@B −7 · anillo_tintineo@p0,70 −10 · sello_goma@p0,82 −8 · whoosh_corto@p0,97 −9 |
| 15 | pop_titulo@0,04s −7 · tachon_marcador@p0,30 −9 · tecla_maquina@p0,45 −11 · bomba_riser_hit@B −7 · anillo_tintineo@p0,75 −10 · whoosh_entrada@p0,97 −9 |
| 16 | pop_titulo@0,04s −7 · click_ui@p0,30 −11 · bomba_riser_hit@B −7 · moneda_cae@B+0,04 −10 · cierre_feliz@p0,88 −10 · whoosh_corto@p0,97 −9 |
| 17 | pop_titulo@0,04s −7 · tachon_marcador@p0,25 −9 · tecla_maquina@p0,40 −11 · bomba_riser_hit@B −7 · moneda_cae@p0,85 −10 · whoosh_entrada@p0,97 −9 |
| 18 | pop_titulo@0,04s −7 · click_ui@p0,30 −11 · bomba_riser_hit@B −7 · anillo_tintineo@p0,60 −10 · cierre_feliz@p0,90 −10 · barrido_papel@p0,97 −9 |
| 19 | pop_titulo@0,04s −7 · clank_metal@p0,30 −9 · bomba_riser_hit@B −7 · sello_goma@B+0,03 −8 · impacto_suave@p0,80 −8 · pagina_voltea@p0,97 −9 |
| 20 | pop_titulo@0,04s −7 · tecla_maquina@p0,30 −11 · tecla_maquina@p0,40 −11 · bomba_riser_hit@B −7 · click_ui@p0,65 −11 · anillo_tintineo@p0,85 −10 · whoosh_corto@p0,97 −9 |
| 21 | pop_titulo@0,04s −7 · tecla_maquina@p0,25 −11 · bomba_riser_hit@B −7 · sello_goma@p0,62 −8 · confeti_pop@p0,78 −9 · cierre_feliz@p0,85 −9 |

Promedio ≈ 5,4 SFX/beat. **Nunca** tapar con un SFX una palabra clave (`ex`, `plazo`, `tarde`, `caro`): moverlo ≥ 0,2 s. Verificar con `auditoria_qa` la densidad por minuto.

### 7.4 Pausas
| Beat | pausaPreSeg | pausaPostSeg | Total |
|---|---|---|---|
| 01 | 0,05 | 0,25 | 0,30 |
| 04 *(bucle abierto)* | 0,08 | 0,45 | 0,53 |
| 11 *(el golpe «tarde»)* | 0,08 | 0,50 | 0,58 |
| 15 *(el paso que duele)* | 0,10 | 0,45 | 0,55 |
| 21 | 0,08 | 0,10 | 0,18 |
| Resto (16 beats) | 0,08 | 0,32 | 0,40 |
Media ≈ 0,41 s (rango 0,37–0,47 ✓) · máx. 0,58 s (límite 0,62 ✓). **No usar `duracionMinSeg`.**

### 7.5 Mezcla y entrega
* `npm run mezcla:pro -- --proyecto=seguro_beneficiario_olvidado --publicar` → **−14 LUFS** (límite −16,5…−12,5), **pico real ≤ −1,5 dBTP** (límite ≤ −1,0), voz sobre música **≥ 6 dB**, sin solapamiento de subtítulos > 0,015 s.
* Escuchar de verdad `mezcla_pro.wav` en auriculares, altavoz de móvil y mono. Revisar los **primeros 3 s** como espectador frío: ¿se entiende «tu seguro no lo cobra quien tú quieres» sin explicación?

---

## 8. Pipeline de ejecución (2 compuertas, desde `C:\Users\Jean\Desktop\VIDEOCODE`)

### Fase 0 — Preparación (0 tokens visuales)
1. Leer `APRENDIZAJES.md`, `mapa/INDICE.md`, `reglas/limites_duros.json`, `reglas/ESTUDIO_PAPEL2D.md`, `reglas/API_LIBRERIA.md`.
2. **Verificar** todos los `[V]` (§3). Si un dato no se confirma, **sustituir por una frase más general**.
3. Probar la pronunciación del TTS de «Afore», «beneficiario», «aseguradora» y «suplente».
4. Crear en esta carpeta la estructura base copiando la **forma** (no el contenido) de `proyectos/cuenta_congelada/`: `proyecto.json`, `proyecto.js`, `index.html` (720×1280), `guion.json`, `beats/`, `utileria/` (`iman.js`, `fuentes.js`, `definir_bombas.mjs`). `proyecto.json` con `audio.volumenDb: -14`.
5. No leer ni escribir dentro de otros proyectos salvo consulta de estructura.

### Compuerta 1 — Guion y audio en verde (bloqueante)
```bash
npm run pre:vuelo -- --proyecto=seguro_beneficiario_olvidado
npm run audio -- --proyecto=seguro_beneficiario_olvidado
npm run anclas:palabras -- --proyecto=seguro_beneficiario_olvidado
node proyectos/seguro_beneficiario_olvidado/utileria/definir_bombas.mjs
node scripts/auditoria_qa.mjs --proyecto=seguro_beneficiario_olvidado --solo-guion-audio
```
No pasar a Compuerta 2 hasta confirmar en `qa_guion_audio.json`: duración total **136–177 s** · WPM **175–208** (si < 175, subir `velocidadVoz` a 1,12, **no** recortar palabras) · beat 1 dura 3,2–6,9 s y su primer enunciado termina antes de 3 s · sin doble `atempo` · `estado_general === "aprobado"`.

### Compuerta 2 — Arte, revisión por actos, mezcla y render
```bash
npm run esqueleto:beat -- --proyecto=seguro_beneficiario_olvidado --modo=papel2d --todos
# Implementar utileria/iman.js, utileria/fuentes.js y beats/beat_01.js .. beat_21.js
npm run ver:beats -- --proyecto=seguro_beneficiario_olvidado --beats=1..4     # abrir ver_beats.png con visión y aplicar §6.4 (bloqueante por acto)
node scripts/estado_plan.mjs --proyecto=seguro_beneficiario_olvidado --visto=1-4
# Repetir por actos: 5..9, 10..12, 13..17, 18..21
npm run pre:vuelo -- --proyecto=seguro_beneficiario_olvidado
npm run qa -- --proyecto=seguro_beneficiario_olvidado
npm run auditar:audio -- --proyecto=seguro_beneficiario_olvidado
npm run mezcla:pro -- --proyecto=seguro_beneficiario_olvidado --publicar
npm run render:rapido -- --proyecto=seguro_beneficiario_olvidado
npm run tokens:runs
npm run aprendizajes
```
Escucha humana obligatoria y revisión del MP4 final antes de subir.

---

## 9. Publicación en Facebook

* **Descripción (frase corta tipo búsqueda, sin pregunta ni emojis, como la de `cuenta_congelada`):**
```text
Quién cobra tu seguro de vida: el beneficiario del papel, no el del testamento. Los 4 pasos para revisar y actualizar tus beneficiarios hoy.
#segurodevida #beneficiarios #finanzaspersonales #herencia #afore #educacionfinanciera #familia #dinero
```
* **Comentario fijado (a los 2 minutos de subir), para guardar:** `Los 4 pasos: 1) Junta lo que paga si faltas: seguro de vida, ahorro para el retiro, cuentas y seguro del trabajo. 2) Pide a cada institución quién aparece hoy como beneficiario. 3) Cámbialo cuando cambie tu vida: matrimonio, separación, hijos. 4) Pon porcentajes y un suplente. Guarda este comentario. Informativo, no es asesoría legal.`
* **Hora y cadencia:** **08:00 (hora de la página)**, como `cuenta_congelada`, y **subirlo solo**: ningún otro reel en las 24 h siguientes (máx. 1 reel/día). El video es atemporal: no hay prisa, se publica con el QA en verde.
* **No re-subir** el mismo archivo si se estanca. Un segundo intento es un archivo distinto (variante de gancho B o C, §10) con miniatura distinta, mínimo 48 h después.
* Primera hora: responder cada comentario con un dato útil corto.

---

## 10. Criterios de éxito, control y plan B

| Métrica | `cuenta_congelada` (referencia) | Meta de `seguro_beneficiario_olvidado` |
|---|---|---|
| Vistas a las 48 h | 94.925 (acumulado) | **Piso ≥ 3.000 · bueno ≥ 6.000 · éxito ≥ 12.000** |
| Segundos promedio vistos | 53,4 | **≥ 40** |
| % visto promedio | 32,1 % | **≥ 26 %** |
| Pasan 3 s | ≈ 46,5 % | **≥ 52 %** |
| Pico de abandono | 0:04 | **Fuera de 0:00–0:10** |
| Compartidos / 1.000 vistas | 3,6 | **≥ 3,5** |
| Guardados / 1.000 vistas | 7,2 | **≥ 7,0** (los 4 pasos son el eje: debe igualar a la referencia) |
| Comentarios / 1.000 vistas | 0,40 | **≥ 0,3** (extra, no criterio de fracaso) |

**Lectura temprana:** a las **3 h**, si impresiones < 600 y promedio visto < 12 s → el problema es el **arranque o la portada**, no el tema; anotar qué se ve en los primeros 3 s. Comparar de nuevo a las **18 h y 48 h**.

**Variantes de gancho para un segundo archivo (si el primero se estanca):**
* **B (escena):** «Te separaste hace años y nunca cambiaste un papel. Hoy, ese papel decide quién cobra tu seguro.»
* **C (pregunta):** «¿Sabes quién aparece como beneficiario de tu seguro de vida? Casi seguro que no lo has revisado.» *(si se usa, quitar «casi seguro»: es frecuencia sin fuente)*

**Plan B:** si a las 48 h hay **< 3.000 vistas** y promedio visto < 20 s con el arranque ya corregido: no re-subir; producir un archivo distinto con la variante B y portada distinta. Si también se estanca, el ángulo «seguro y beneficiarios» se declara agotado para este canal y el siguiente proyecto vuelve a **«dinero tuyo que se pierde por un trámite que nadie te explica» con un tema distinto (otro producto financiero)** conservando plazo + lista de pasos + cierre «regalo para tu familia».

---

## 11. Riesgos y controles

1. **Consejo legal o financiero:** el video es informativo; el aviso del beat 21 y de la descripción es obligatorio. Nunca «hazlo así sí o sí» ni promesas de cobro.
2. **Datos por país:** lo que cambia entre países (plazos, términos, quién cobra) se dice en general; todo lo concreto está en §3 con `[V]`. Si no se confirma, se suaviza.
3. **Sensibilidad por fallecimiento:** sin imágenes de muerte (contorno punteado), sin humor sobre el tema, sin dramatizar el beat 2.
4. **Solapamiento con `cuenta_congelada`:** no repetir «hielo», «congelador», «cuatro papeles», «POD», el cajero ni su estructura de países; aquí el eje es el seguro y el retiro.
5. **Marcas:** sin logotipos de aseguradoras, bancos ni de «Afore»; ilustraciones genéricas.
6. **Cifras:** no hay cifras en pantalla ni en voz; no inventarlas al animar.
7. **Calidad gráfica:** dibujos rotos o mal colocados. Control: §6.4, revisión por acto y planes de simplificación.
8. **Utilidad real:** los pasos son generales (revisar y actualizar beneficiarios); no recomiendan productos, aseguradoras ni montos.

---

## 12. Ciclo de aprendizaje con los reportes de rendimiento

1. Tras publicar, el autor deja el CSV nuevo en `Reportes de rendimiento\`. Se mide a las **3 h, 18 h y 48 h**.
2. El agente lee el CSV más reciente, localiza el reel por su descripción (columna `Título`), calcula la tabla de §10 y la **anota en §13**.
3. Compara con `cuenta_congelada` y decide con el plan B de §10.
4. Solo cuando una hipótesis se confirme en **2 o más videos**, añadir **una línea** en el bloque manual de `APRENDIZAJES.md`. Hipótesis a probar con este video:
   * **El mismo espectador responde a un tema vecino** (seguro y beneficiarios) con la misma receta de utilidad.
   * Lista de 4 pasos con contador visible frente a lista sin contador.
   * Primer enunciado ≤ 3 s: mirar el pico de abandono.
   * Publicar solo, a las 08:00, frente a publicar en grupo.

---

## 13. NOTAS (append-only, con fecha)

- _2026-12-05 · Creación._ Plan creado para captar la misma audiencia que `cuenta_congelada` (hispanohablantes de México, EE. UU. y Latinoamérica que protegen el dinero de su familia). Tema: el seguro de vida y el ahorro para el retiro los cobra el beneficiario escrito, no el del testamento. Guion de 21 beats y 485 palabras, 7 conectores, «ya puedes» en el beat 21. Metáfora visual EL IMÁN DEL NOMBRE. Pendiente: verificar los `[V]` de §3 en Fase 0 y medir la duración real del primer enunciado del beat 1.
