# GUION V2 — construir_terreno_suegros (17 beats · ~340 palabras · ~1:45)

> Reemplaza la sección 2 (guion), 1.2 (retención) y 6.2 (SFX) del PLAN_MAESTRO. El guion vigente vive en `guion.json`; el anterior quedó en `guion_v1_backup.json`.

## Qué cambió y por qué
1. **Gancho en 3 s:** "Pagas cada ladrillo. Y aun así, para la ley esa casa no es tuya." El golpe llega primero; el titular del frame 0 ya dice "terreno de tus suegros".
2. **Remesas desde B02:** "Tú mandas dinero cada mes." La audiencia principal (migrantes) se identifica en los primeros 10 s, no en B15.
3. **Caso concreto (Luis, hipotético):** hilo conductor de B03 a B12. Identificación y compartidos.
4. **Bucle abierto reforzado (B04):** "te lo muestro al final" promete el papel 3 y empuja a ver hasta B13.
5. **Se eliminó la zona redundante** (accesión + juicio): la primera consecuencia llega en B05 (~0:25), no en B07.
6. **B06 corto y con silencio de 0.55 s:** "Basta con que sus suegros falten." Es el pico emocional.
7. **Espejo B10 adelantado** (~0:60 en vez de 1:14) para que los compartidos ocurran antes de la caída de retención.
8. **4 beats de países → 1** (B11). Termina con la idea que se guarda: "solo es tuyo lo que está inscrito a tu nombre".
9. **Precisión legal:** "para la ley", "puede alcanzar", se quitó "usufructo" (figura distinta), y B14 remite al notario según el país.
10. **Loop real:** B17 termina en "recuerda:" y empalma con B01 ("Pagas cada ladrillo...").

## Mapa de beats nuevos → visuales ya hechos (`beats/beat_XX.js` viejos)
| Nuevo | Visual viejo a reutilizar | Bomba | Notas de ajuste visual |
|---|---|---|---|
| 01 | beat_01 | TUYA | Más corto (~4 s): grúa/casa deben engancharse antes |
| 02 | beat_02 | TERRENO | Puede añadirse billete/remesa en fase A |
| 03 | beat_04 | DUEÑO | Personaje = Luis; recibos con X roja |
| 04 | beat_03 | TERCERO | Candado 3 con `???` (bucle) |
| 05 | beat_07 | AFUERA | Sin cambios |
| 06 | beat_08 | FALTEN | Beat corto (~4.4 s) + silencio final |
| 07 | beat_09 | HERENCIA | Sin cambios |
| 08 | beat_10 | PARTE | Sin cambios |
| 09 | beat_11 | EMBARGO | Sin cambios |
| 10 | beat_12 | PRESTADO | Espejo, foco dorado |
| 11 | beat_13 | REGLA | Mapa con pines EE. UU./México/Sudamérica (único beat de países) |
| 12 | beat_17 | DONACIÓN | Sin cambios |
| 13 | beat_18 | SUPERFICIE | Pago del bucle; quitar texto "usufructo" |
| 14 | beat_19 | REGULARIZAR | Sin cambios |
| 15 | beat_20 | PAZ | Sin cambios |
| 16 | beat_21 | FIRMA | Sin cambios |
| 17 | beat_22 | PLEITO | Cierre guardable + pregunta; último frame = Frame 0 |

**Visuales sin uso (archivar o reciclar):** beat_05 (imán/accesión), beat_06 (mazo), beat_14 (México), beat_15 (EE. UU.), beat_16 (Latam).

## Guion completo
| # | Locución |
|---|---|
| 01 | Pagas cada ladrillo. Y aun así, para la ley esa casa no es **tuya**. |
| 02 | Te dicen con cariño: construye arriba, es tuyo. Tú mandas dinero cada mes. Pero todo lo pegado al suelo es del dueño del **terreno**. |
| 03 | Imagina a Luis: ocho años mandando dólares, con todos los recibos del cemento. Pero una factura no te hace **dueño**. |
| 04 | Había tres papeles que lo protegían. El **tercero** casi nadie lo conoce, y te lo muestro al final. |
| 05 | Primer golpe: Luis y su pareja se separan. Sin escritura a su nombre, se queda **afuera** de la casa que pagó. |
| 06 | Pero ni siquiera hace falta pelear. Basta con que sus suegros **falten**. *(silencio 0.55 s)* |
| 07 | Cuando el dueño muere, el terreno entra a la **herencia**, con el segundo piso adentro. Y se reparte entre todos los hermanos. |
| 08 | De pronto un cuñado que nunca puso un ladrillo exige su **parte**, o pide que vendan la casa completa. |
| 09 | Peor aún: si el dueño tiene deudas, un **embargo** puede alcanzar también lo que Luis construyó. |
| 10 | Y miles construyen así, por no incomodar a la familia. Dime algo... ¿conoces a alguien construyendo en terreno **prestado**? |
| 11 | Y no pasa solo en México. En Estados Unidos, Colombia, Perú o Ecuador la **regla** es la misma: solo es tuyo lo que está inscrito a tu nombre. |
| 12 | ¿Cómo se protege Luis? Papel uno: dividir el lote o crear un condominio. Papel dos: una **donación** o compraventa ante notario. |
| 13 | Y el papel tres, el que casi nadie conoce: el derecho de **superficie**. El terreno sigue siendo de ellos, pero la construcción queda a tu nombre. |
| 14 | ¿Y si ya construiste sin papeles? Calma. Reúne tus comprobantes y pregunta a un notario qué figura existe en tu país para **regularizar**. |
| 15 | Ponerlo por escrito no es desconfiar de tus suegros. Es cuidar la **paz** de la familia. |
| 16 | Regla de oro: nunca pongas un ladrillo donde no puedas poner tu **firma**. *(silencio 0.45 s)* |
| 17 | Una charla incómoda hoy evita un **pleito** de diez años. Guarda estos tres papeles. ¿Construirías en terreno de tus suegros, o prefieres rentar? Y antes del próximo ladrillo, recuerda: *(→ loop a B01)* |

## Pendientes tras este cambio
1. Regenerar voz y anclas: `npm run audio` y `npm run anclas:palabras` (los `bomba_riser_hit` ahora usan `enProgreso` provisional; las anclas los recalculan al ms real).
2. Renumerar `beats/` según el mapa y ajustar `proyecto.js`/`proyecto.json` a 17 beats. Reconfigurar `TRANSICIONES` (21 → 16 fronteras) sin repetir tipo seguido.
3. QA de guion: `node scripts/auditoria_qa.mjs --proyecto=construir_terreno_suegros --solo-guion-audio` (vigilar `ritmo_wpm`: ~200 palabras/min es alto; si falla, bajar `velocidadVoz` a ~1.04).
4. Ajustar el copy de publicación (sección 7) y el comentario fijado: el copy debe abrir con "Pagas cada ladrillo. Y aun así, para la ley esa casa no es tuya."
5. El "Estado vivo" del plan quedó desactualizado: re-correr `node scripts/estado_plan.mjs --proyecto=construir_terreno_suegros`.
