# Plan de Acción — `seguro_vida_ex_pareja`

> **Proyecto:** `proyectos/seguro_vida_ex_pareja/`  
> **Tema:** *«Tu ex pareja puede cobrar todo tu seguro de vida hoy mismo aunque lleves diez años casado con otra persona — y el banco se lo entrega legalmente.»*  
> **Nicho objetivo:** Finanzas personales + Pareja/Familia + Herencias (`$0.20–$0.30 / 1k` RPM comprobado en tu canal).  
> **Duración objetivo:** **`145–165 s` (`2:25–2:45 min`)** · `20 beats` · `~460–490 palabras` · `180–190 WPM`.  
> **Presupuesto objetivo de tokens:** `< 450,000 tokens` (menos de la mitad que `trampa_cuenta_conjunta`, reutilizando el rig ya validado).

---

## 1. Lecciones aprendidas de `trampa_cuenta_conjunta` aplicadas desde el día 0

| Error detectado en datos reales | Regla obligatoria para este proyecto |
|---|---|
| **Caída brusca en `0:00–0:08`** (el gancho cerraba la intriga en el segundo 5 y el Beat 02 repetía el cajero en `$0.00`). | **Intriga abierta hasta `0:15–0:20`:** Beat 01 plantea el choque + implica al espectador (*«tú también firmaste ese papel»*) sin revelar todavía la causa. Beat 02 **escala** el conflicto (la viuda frente al escritorio de la aseguradora), nunca repite el Beat 01. |
| **0 comentarios en 3,481 vistas** (el dilema familiar llegaba en el minuto `1:20`, cuando quedaba <15 % de audiencia). | **Disparador de comentarios en el segundo `0:30–0:45` (Beat 05):** postura firme y opinable (*«Muchos dicen que la ex no tiene vergüenza si cobra ese dinero. Pero otros dicen que el culpable fue él por no cambiar un solo papel»*) — **cero preguntas forzadas**. |
| **Audiencia 77.5 % México + 5.9 % EE. UU.** y palabras locales («arriendo», «dólar», «plata») que enfriaron la identificación. | **Español 100 % neutro y universal:** usar *dinero, renta, ahorro, póliza, beneficiario, trabajo, cuenta*; **PROHIBIDO** mencionar países o localismos (*arriendo, plata, dólar, IMSS, Afore, 401k* → decir *ahorro laboral, seguro del trabajo, fondo de retiro*). |
| **Gasto excesivo de tokens (~1.3M)** por iterar 3 estilos visuales (Cómic estático → Editorial 2D descartado → Cómic Pro Articulado). | **Estilo congelado desde el inicio:** `utileria/escenaComicPro.js` y `utileria/personajeComicArticulado.js` ya están copiados en este proyecto con codos IK/FK corregidos, cabello largo en 2 capas y partículas continuas activas en los 20 beats. |
| **Faltó prueba A/B de gancho** antes de invertir en todo el video. | **Prueba A/B barata:** si el primer gancho no supera **>50 % a los 20 s**, se cambian **solo Beats 01–02** usando la caché de audio y video del resto (Beats 03–20 intactos). |

---

## 2. Arquitectura narrativa de alta retención (20 beats · ~2:30 min)

1. **Acto I — Gancho *in medias res* e intriga abierta (`0:00–0:25`, Beats 01–03):**
   - **Beat 01 (`0:00–0:06`):** Afirmación brutal + implicación directa (*«Tu ex pareja puede cobrar todo tu seguro de vida hoy mismo. Aunque lleves diez años casado con otra persona. Y la aseguradora se lo entrega legalmente.»*).
   - **Beat 02 (`0:06–0:14`):** Historia viva sin repetir el Beat 01: esposa actual llega a la aseguradora con el acta de matrimonio y los hijos; la asesora revisa la pantalla y se queda helada.
   - **Beat 03 (`0:14–0:24`):** El giro: la asesora le dice que el cheque de cien mil no está a su nombre — sale el nombre de la ex de hace doce años.
2. **Acto II — Por qué pasa y primer disparador de comentarios (`0:24–1:05`, Beats 04–08):**
   - **Beat 04:** La trampa del papel olvidado del primer trabajo / primer banco (nadie vuelve a abrir esa hoja).
   - **Beat 05 (`~0:38` — Disparador #1 de comentarios):** Debate moral temprano sin preguntas: *«Muchos dicen que la ex no tiene corazón si cobra ese cheque. Pero la realidad es que el error fue no actualizar una sola hoja.»*
   - **Beat 06:** Por qué **el acta de matrimonio nueva NO borra** al beneficiario anterior (contrato de seguro ≠ herencia).
   - **Beat 07:** Por qué **ni siquiera un testamento** suele cambiar al beneficiario del seguro (el seguro paga directo por fuera de la herencia).
   - **Beat 08:** La segunda trampa oculta: no es solo el seguro de vida — pasa igual con el **seguro del trabajo, la cuenta bancaria y el fondo de retiro**.
3. **Acto III — Otras 2 trampas que nadie te dice (`1:05–1:45`, Beats 09–14):**
   - **Beat 09–10:** **Trampa #2 — Poner a un hijo menor de edad como beneficiario directo:** el dinero queda congelado bajo control judicial o de un tutor (que muchas veces termina siendo tu ex pareja).
   - **Beat 11–12:** **Trampa #3 — Dejar el espacio de beneficiario en blanco o fallecido:** el cheque cae en juicio de sucesión durante meses o años mientras la familia necesita pagar gastos hoy.
   - **Beat 13–14 (`~1:35` — Disparador #2 de comentarios):** Los gastos del funeral y la renta no esperan a un juez; la pelea familiar empieza el mismo día.
4. **Acto IV — Solución práctica en 3 pasos + compartidos (`1:45–2:32`, Beats 15–20):**
   - **Beat 15:** Paso 1 — Lista de los **4 lugares** que debes revisar hoy (seguro de vida, seguro del trabajo, cuentas bancarias, fondo de retiro).
   - **Beat 16:** Paso 2 — Pedir actualización de beneficiarios con **acuse firmado o comprobante digital** y nombrar **beneficiario sustituto** (respaldo).
   - **Beat 17:** Paso 3 — Si tus hijos son menores, cómo evitar que el dinero quede atrapado o en manos equivocadas (fideicomiso / tutor designado / adulto de confianza según las reglas de tu región).
   - **Beat 18:** Regla de revisión anual (cada cumpleaños o cambio de estado civil: boda, divorcio o nacimiento).
   - **Beat 19 (Disparador #3 de compartidos):** *«Envíale esto hoy a tu pareja antes de que sea tarde. Y guárdalo para revisar tus cuatro papeles este fin de semana.»*
   - **Beat 20 (Cierre ritual):** *«Felicidades ya puedes revisar tus beneficiarios hoy y proteger de verdad a tu familia. Esto es informativo verifica siempre las reglas exactas de tu aseguradora y tu región.»*

---

## 3. Protocolo de ejecución (2 Compuertas obligatorias — cero desperdicio de tokens)

### Fase 0 — Aprobación humana del guion (0 tokens de render)
1. Revisar [borrador_guion.md](borrador_guion.md) y elegir el gancho principal (`H1`, `H2` o `H3`).
2. Verificar **cero comas en frases largas**, **cero nombres de países**, **cero localismos** y frases cortas con punto para `sintetizarPorFrase: true`.

### Compuerta 1 — Guion + Audio + Mezcla Pro (antes de tocar `beats/*.js`)
1. Compilar `guion.json` cumpliendo `reglas/limites_duros.json` (`velocidadVoz: 1.06`, `pausaPreSeg: 0.14`, `pausaPostSeg: 0.20`, SFX variados sin repetir >4×).
2. Ejecutar:
   ```bash
   npm run pre:vuelo -- --proyecto=seguro_vida_ex_pareja
   npm run audio -- --proyecto=seguro_vida_ex_pareja
   npm run anclas:palabras -- --proyecto=seguro_vida_ex_pareja
   npm run mezcla:pro -- --proyecto=seguro_vida_ex_pareja
   npm run auditar:audio -- --proyecto=seguro_vida_ex_pareja
   ```
3. Confirmar **4/4 PASS** en `auditar:audio` (`-14.2 LUFS`, `0` cortes de voz, `180–190 WPM`, duración `145–165 s`).

### Compuerta 2 — Styleframes + Animación Cómic Pro Articulado + Render
1. Crear `proyecto.js` y construir primero **Beats 01–04** (los 25 segundos críticos de retención) usando `utileria/escenaComicPro.js` y `utileria/personajeComicArticulado.js`.
2. **Compuerta visual con el usuario:** capturar `npm run ver:beats -- --proyecto=seguro_vida_ex_pareja --beats=1..4` y renderizar **solo la muestra de Beats 01–04** (~2 min) para aprobar gancho, ritmo y actuación antes de construir los Beats 05–20.
3. Construir Beats 05–20 en tandas de 5 (`6..10`, `11..15`, `16..20`), validando cada tanda con `ver:beats` (`100/100` riqueza, `0` congelados, `0` desbordes de texto).
4. Render final completo con `mezcla_pro.wav` + escucha humana completa antes de publicar.

---

## 4. Metas de publicación y prueba A/B en Facebook
- **Meta a 3 s:** `> 75 %` (vs `66 %` en `trampa_cuenta_conjunta`).
- **Meta a 20 s:** `> 50 %` (vs `39.6 %`).
- **Meta tiempo promedio:** `> 48 s` (vs `35 s`).
- **Meta comentarios:** `> 15` en las primeras 24 h (vs `0`).
- **Si a las 4 horas el abandono en `0:00–0:10` supera 40 %:** no rehacer el video entero; renderizar solo Beats 01–02 con la variante `H2` o `H3` del borrador y publicar la prueba A/B.
