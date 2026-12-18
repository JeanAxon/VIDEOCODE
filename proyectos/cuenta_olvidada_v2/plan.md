# PLAN MAESTRO — `cuenta_olvidada_v2` («Sobre tu dinero ya corre un reloj»)

> **Para el agente IA ejecutor en VIDEOCODE.** Segunda versión del tema de `cuenta_olvidada`, con el enfoque de `bancos_llaman_v2`. Proyecto independiente: no reutilizar guion, dibujos ni paleta de la versión 1.
> **Referencias (solo lectura):** `proyectos/bancos_llaman_v2/` (`plan_v3.md`, `guion.json`) y `proyectos/bancos_llaman_original/BIBLIA_GRAFICA.md`.
> Antes de empezar lee `APRENDIZAJES.md`, `mapa/INDICE.md`, `reglas/limites_duros.json` y `reglas/API_LIBRERIA.md`.
> **Aviso:** `bancos_llaman_v2` no aparece en el reporte del 15-nov al 13-dic. Su enfoque está **sin probar con datos**.

---

## 1. Qué se compara

| Elemento | V1 `cuenta_olvidada` | V2 (este plan) |
|---|---|---|
| Gancho | Pérdida directa | Situación cotidiana + «nadie te dice» |
| Hilo | Ejemplo de Marta y 3 etapas | Una sola palabra repetida: **EL RELOJ** |
| Extensión | 21 beats, unas 510 palabras | 15 beats, unas 375 palabras |
| Solución | 4 pasos | 2 pasos + 1 regla |
| Cierre | Guardar y contar cuentas | Mandar a alguien + reto a refutar |

Cambian varias cosas a la vez: el resultado dirá **qué paquete funciona mejor**, no cuál elemento lo causó.

---

## 2. GUION (15 beats · unas 375 palabras)

**Regla de voz (obligatoria): solo frases cerradas.** Cada oración es completa y termina en punto o cierra su pregunta. Sin dos puntos, punto y coma, puntos suspensivos, guiones, paréntesis ni fragmentos sueltos.

| # | Titular | `palabraAcento` | Locución |
|---|---|---|---|
| 01 | CAMBIAS DE TRABAJO | RELOJ | Cambias de trabajo y la cuenta de tu antiguo sueldo se queda ahí. Nadie te dice que sobre ese dinero ya corre un reloj. |
| 02 | ES UN RELOJ | RELOJ | No es mala suerte ni un error del sistema. Es un reloj que arranca con tu último depósito o retiro. |
| 03 | NO ES DE GOLPE | LENTA | El banco no se queda con tu dinero de un día para otro. La explicación es más lenta y bastante más incómoda. |
| 04 | VUELVE A CERO | CERO | El reloj empieza en tu propio banco. Cada movimiento tuyo lo devuelve a cero, pero en México las comisiones que te cobran no cuentan. |
| 05 | CUENTA INACTIVA | INACTIVA | Cuando pasa mucho tiempo sin movimiento, tu cuenta queda marcada como inactiva. Algunos bancos limitan la tarjeta y te piden ir a la sucursal. |
| 06 | A LOS 3 AÑOS | GLOBAL | En México, a los tres años el saldo sale de tu cuenta y pasa a una cuenta global del banco. El dinero sigue siendo tuyo, pero ya no está donde siempre. |
| 07 | EL AVISO | NADIE | Pero ahí no termina. Ahora viene la parte que casi nadie conoce. El banco debe avisarte noventa días antes, y ese aviso va al domicilio que tiene registrado. |
| 08 | YA NO REGRESA | BENEFICENCIA | Entonces el reloj sigue corriendo. Si pasan otros tres años y el saldo no supera el tope legal, el dinero va a la beneficencia pública y ya no regresa. |
| 09 | EN EE. UU. | RECLAMARLO | En Estados Unidos el reloj es distinto. Después de tres a cinco años sin actividad, según el estado, el dinero pasa al gobierno estatal y puedes reclamarlo gratis. |
| 10 | ¿Y EN TU PAÍS? | INACTIVAS | En otros países cambian el plazo y el destino. La respuesta está en la web de tu banco, en la información sobre cuentas inactivas. |
| 11 | ¿CUÁNTO LLEVA? | PROBLEMA | ¿Cuánto tiempo lleva tu cuenta sin un movimiento tuyo? Si no lo sabes, entonces ahí está el problema. |
| 12 | PASO 1: MUEVE | DEPÓSITO | Para detener el reloj, haz dos cosas. La primera es hacer hoy un depósito o un retiro pequeño en cada cuenta que quieras conservar. |
| 13 | PASO 2: PREGUNTA | DOMICILIO | La segunda es preguntar a tu banco qué domicilio y qué teléfono tiene registrados. Corrige hoy mismo el dato que esté viejo. |
| 14 | CIÉRRALA BIEN | CONSTANCIA | Y hay una regla que protege tu dinero. La cuenta que ya no uses se cierra con el saldo retirado y una constancia en la mano. |
| 15 | ¿Y LA TUYA? | OLVIDADA | Mándale este video a alguien que haya cambiado de trabajo. Ya puedes preguntarle cuántas cuentas dejó abiertas. Yo creo que hay al menos una olvidada. Demuéstrame en comentarios que me equivoco. |

**Comentario fijado:** «Muchos creen que el banco se queda con el dinero de un día para otro. En México hay plazos y un aviso previo. Cuenta aquí si alguna vez recuperaste una cuenta vieja.»

**Gancho B (opcional):** «Tienes una cuenta que ya no usas y crees que ahí tu dinero está quieto. Sobre ese dinero ya corre un reloj.»

---

## 3. Datos (art. 61 de la Ley de Instituciones de Crédito)

* México: 3 años sin depósitos ni retiros → cuenta global, con aviso 90 días antes al domicilio registrado. Las comisiones no cuentan como movimiento. Otros 3 años y hasta el tope legal → beneficencia pública. [Texto oficial](https://www.diputados.gob.mx/LeyesBiblio/pdf/LIC.pdf).
* EE. UU.: 3 a 5 años según el estado; reclamable ([HelpWithMyBank](https://helpwithmybank.gov/help-topics/bank-accounts/opening-closing-inactive-bank-accounts/inactive-accounts/inactive-unclaimed.html)) y la búsqueda es gratis ([NAUPA](https://unclaimed.org/can-i-really-search-for-free/)).
* `[V]` El límite a la tarjeta depende del banco: mantener «algunos».
* **No decir el monto del tope** (salario mínimo o UMA cambia mucho la cifra).

---

## 4. Audio

```json
"voz": {
  "motor": "qwen3tts", "perfil": "narrador_principal", "idioma": "es",
  "velocidadVoz": 1.0, "nivelarRitmoPorBeat": true,
  "wpmObjetivoBeat": 190, "velocidadMaxBeat": 1.06
},
"musica": {
  "pista": "fondo_adictivo_v1",
  "archivo": "libreria/audio/musica/fondo_adictivo_v1.wav",
  "loop": true, "volumenDb": -8,
  "fadeInSeg": 0.3, "fadeOutSeg": 0.6,
  "ducking": { "threshold": 0.03, "ratio": 4.5, "attack": 15, "release": 220 }
}
```
* Completar en `voz` los campos de modelo y referencia igual que en `bancos_llaman_v2/guion.json`.
* Pausas `0.08 / 0.34`; beat 15 `0.08 / 0.42`.
* SFX: `pop_titulo` @0,04 s en cada beat, 3 a 6 más anclados a palabras tras `anclas:palabras`. Propios: `tictac_reloj` (hilo del video), `moneda_cae`, `puerta_boveda` (08), `sello_goma`, `confeti_pop` (15).
* **Extensión:** quedan unas 375 palabras, por debajo del rango `palabras_totales` (436–559) y quizá de `duracion_total`. Es intencional, como en `bancos_llaman_v2`, cuyo estado registra sus puertas en verde. Si el QA bloquea, **consultar al autor**; no rellenar.

---

## 5. Gráfico (Papel 2D Cinético, `@libreria/papel2d/index.js`)

**Metáfora: EL RELOJ.** Un reloj de pared de papel cuyas manecillas avanzan hacia el dinero. Cada movimiento lo regresa a cero.
**Testigo (618, 276):** mini reloj que avanza por acto. **Avatar** en primer plano, cambiando de costado por acto. Lienzo 720×1280, 30 fps, héroe ≥ 55 % del ancho.

| Acto | Beats | Testigo | Fondo | Avatar |
|---|---|---|---|---|
| 1 El reloj | 1–3 | en cero | `#C6E4FF` | izquierda |
| 2 Tu banco | 4–6 | 3 años | `#C4F2E8` | derecha |
| 3 El aviso | 7–8 | rojo | `#FFD9C7` | izquierda |
| 4 ¿Y tú? | 9–11 | parpadea `?` | `#FFF0C2` | derecha |
| 5 Qué hacer | 12–15 | regresa a cero | `#B9F2D4` | izquierda |

| # | Héroe y entrada por palabra |
|---|---|
| 01 | Caja de oficina y tarjeta que queda atrás; en `reloj` corte seco al reloj gigante. Frame 0 legible en miniatura |
| 02 | Reloj arranca al decir `último` |
| 03 | Cajón de banco que se entreabre despacio |
| 04 | Manecilla regresa a cero con `movimiento`; la moneda de comisión no la mueve |
| 05 | Tarjeta con sello `INACTIVA` |
| 06 | El saldo viaja a una caja `CUENTA GLOBAL` |
| 07 | Sobre que llega a una casa vacía; contador `90 DÍAS` |
| 08 | Puerta `BENEFICENCIA` que se cierra. **Plano héroe**, quieto ≥ 2 s |
| 09 | Pantalla de búsqueda con sello `GRATIS` |
| 10 | Teléfono con la búsqueda `cuentas inactivas` |
| 11 | Calendario que pasa hojas y `?` gigante |
| 12 | Moneda que entra y regresa el reloj; tarjeta `PASO 1` quieta ≥ 3 s |
| 13 | Ficha de datos que se corrige; tarjeta `PASO 2` quieta ≥ 3 s |
| 14 | Constancia estampada y reloj que desaparece |
| 15 | Caja de comentarios y botón de compartir; texto pequeño `Informativo, no es asesoría` |

Sin marcas, sin emojis en SVG, sin `Math.random`, `Date.now` ni `requestAnimationFrame`. Prohibida la transición `X5`.

---

## 6. Ejecución (desde `C:\Users\Jean\Desktop\VIDEOCODE`)

```bash
npm run pre:vuelo -- --proyecto=cuenta_olvidada_v2
npm run audio -- --proyecto=cuenta_olvidada_v2
npm run anclas:palabras -- --proyecto=cuenta_olvidada_v2
node proyectos/cuenta_olvidada_v2/utileria/definir_bombas.mjs
node scripts/auditoria_qa.mjs --proyecto=cuenta_olvidada_v2 --solo-guion-audio
# Solo con la Compuerta 1 en verde
npm run esqueleto:beat -- --proyecto=cuenta_olvidada_v2 --modo=papel2d --todos
npm run ver:beats -- --proyecto=cuenta_olvidada_v2 --beats=1..5   # revisar con visión; repetir 6..10 y 11..15
node scripts/estado_plan.mjs --proyecto=cuenta_olvidada_v2 --visto=1-5
npm run qa -- --proyecto=cuenta_olvidada_v2
npm run mezcla:pro -- --proyecto=cuenta_olvidada_v2 --publicar
npm run render:rapido -- --proyecto=cuenta_olvidada_v2
npm run tokens:runs
npm run aprendizajes
```
Antes de `pre:vuelo`, crear `proyecto.json`, `proyecto.js`, `index.html`, `guion.json`, `beats/` y `utileria/` siguiendo la forma de `bancos_llaman_v2`. Escucha humana obligatoria antes de publicar.

---

## 7. Publicación y medición

* **Portada:** reloj gigante con `CAMBIAS DE TRABAJO`.
* **Descripción:** `La cuenta de tu antiguo sueldo tiene un reloj corriendo. Cómo detenerlo. Informativo, no es asesoría financiera. #banco #trabajo #dinero`
* Publicar **al menos 72 h** después de la versión 1 (o antes), a la misma hora, un solo reel ese día, con otra portada y otro copy.
* Medir a 2 h, 24 h y 72 h: segundos promedio vistos, % visto (las duraciones difieren), guardados y compartidos por 1.000 vistas.
* Una versión «gana» si al menos duplica a la otra en vistas y la supera en % visto. Con menos de 2.000 vistas no concluir.

## 8. Estado

- [ ] Estructura y `guion.json`
- [ ] Compuerta 1
- [ ] Beats 1–5 · 6–10 · 11–15
- [ ] QA, mezcla, render, escucha humana
- [ ] Publicar y comparar con V1
