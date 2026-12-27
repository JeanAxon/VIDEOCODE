---
name: vc-guion
description: Estación 1 de VIDEOCODE: idear, redactar, auditar y compilar el guion hablado (borrador_guion.md → guion.json) con mapa de retención, variantes de gancho puntuadas y metadatos de proyecto.json, sin tocar audio ni gráficos. Úsala cuando el usuario pida idear, escribir, corregir, auditar o re-auditar un guion de VIDEOCODE, elegir un gancho entre variantes o preparar un proyecto nuevo en Fase A. Combina siempre con voz-canal.
---

# Estación 1: Guion Viral — VIDEOCODE

Redacta y compila un guion hablado listo para TTS y retención, **sin cargar ni aplicar reglas visuales ni de render**. Combina siempre esta skill con `voz-canal`.

> **Por qué esta estación manda:** el guion fija el techo de vistas y retención; ninguna estación posterior rescata un guion débil. La evidencia del canal lo confirma: retención (`ρ=+0.83`) filtra el primer lote y compartidos+comentarios deciden el Día 2 (`cuenta_congelada` 97.6k · 32.1 % ret · 8.9 guard/1k; `cajero_familiar_fallecido` 29.7 % ret murió en 5.6k con 0 comentarios). Un guion aprobado aquí es barato; un guion rehecho tras renderizar es el coste más caro de la fábrica (casos de 7–9 rondas de corrección en `APRENDIZAJES.md`).

## Jerarquía de fuentes (si hay conflicto, gana la de arriba)

1. `reglas/limites_duros.json` — límites numéricos únicos. Nunca copies rangos de memoria ni de esta skill.
2. `reglas/GUIA_BORRADOR_GUION.md` — formato Fase A/B y reglas narrativas vigentes.
3. Skill `voz-canal` — voz, tono y lista negra.
4. Esta skill — procedimiento, mapa de retención y orden de trabajo.
5. `references/retencion-y-ganchos.md` y `references/auditoria-fase-a.md` — investigación externa calibrada y manual de corrección por código. Sus cifras externas son **direccionales**, nunca límites: el perfil vigente de `limites_duros.json` manda sobre cualquier benchmark de TikTok/Reels/Shorts.

## Contrato de entrada y salida

| | |
|---|---|
| **Entrada** | Tema o idea · perfil activo en `limites_duros.json` · `proyectos/<id>/proyecto.json` (o se crea en el paso 0) |
| **Salida** | `proyectos/<id>/borrador_guion.md` + `guion.json` + metadatos de `proyecto.json` completos |
| **Definición de hecho** | `compilar:guion --solo-auditar` sin errores duros ni avisos de los códigos marcados 🔴 en `references/auditoria-fase-a.md`, y `npm run pre:vuelo -- --proyecto=<id>` en verde. `pre:vuelo` verde **no** es Compuerta 1 completa: esa la cierra `vc-audio` con `qa_guion_audio.json` aprobado. No declares «guion terminado» antes de ambos. |

## Flujo paso a paso

### Paso 0 — Preflight (0 tokens, antes de escribir una sola frase)

```bash
npm run ideas -- --tema="sustantivo_singular"   # opcional; 10 ángulos puntuados
npm run lazo                                   # refresca RENDIMIENTO.md y muestra la orden del lote
```

1. Confirma el perfil en `limites_duros.json` (`perfiles.<perfil>`): duración, palabras, gancho, pausas. Si el id está en `proyectosLegados` y no trae `usarReglasNuevas: true`, conserva su perfil histórico y **no** lo reevalúes con las reglas nuevas.
2. **Receta del gancho.** `npm run receta` dice cuándo encaja cada una. Si el dueño nombró una: `npm run receta -- --proyecto=<id> --receta=<esa> --confirmado-en-chat`; si pidió azar, `--azar`. Si no dijo nada, `--encaja="<receta>: <motivo>; <receta>: <motivo>"` con las 2 o 3 que van con este tema, de más a menos: el programa decide contando también resultados. Dile cuál salió y por qué, sin parar. Imprime qué pasa en los beats 1 a 3.
   Lee `RENDIMIENTO.md` (orden del lote, causa a corregir y video cuya estructura se copia) y las primeras ~40 líneas de `APRENDIZAJES.md`. Cumple esa orden y registra la predicción **antes de escribir**; sin ella `pre:vuelo` falla:
   `npm run lazo -- --predecir --proyecto=<id> --tipo=formula|cambio|exploratorio --retencion=<pct> --causa=<tema|gancho|mitad|cierre|ninguna> --cambio="<el único cambio que se prueba>"`
   Las causas con «?» son hipótesis. No repitas un arquetipo ya muerto sin decir qué cambia.
3. Completa `proyecto.json` **ahora**, no al final (son puertas de QA que hacen perder rondas si se descubren tarde):
   - `ideaCentral`: la única idea que debe quedar clara (una frase).
   - `operacionMental`: 1 operación por cada 45 s como máximo (en 90–130 s: 1–3).
   - `lecturaEnFrio`: ≤ 40 palabras — qué pasa, qué error, qué se pierde — para alguien sin contexto.
   - `lecturaEnFrioRevision`: `{revisor, metodo: humano|segundo_modelo, aprobado: true, fecha}`. No vale un booleano suelto.
   - `rubricaEngagement`: `{nivel: 2|3, disparadorComentarios, razonCompartir, revisor, fecha}` con texto concreto.
   - `arquetipo`: uno de los ids de `scripts/generar_ideas.mjs` (`emergencia_familiar`, `error_irreversible_24h`, `trampa_buena_fe`, `incentivos`, `cifra_oculta`, `error_comun`, `riesgo_evitable`, `documento`, `dos_personas`, `regla_pais`). Es la etiqueta con la que `npm run aprender:panel` agrupa rendimiento; sin ella el vídeo cae en `sin_arquetipo`. Se asigna con `npm run arquetipo -- --proyecto=<id> --arquetipo=<id>`.
   - `descripcionPublicacion`: `{promesa, avisoLegal}` no vacíos. El aviso legal vive aquí, jamás hablado.
4. Crea el registro de hechos en `proyectos/<id>/fuentes.md`: cada cifra, plazo o protocolo con su fuente. Toda cifra `[VERIFICAR]` de `npm run ideas` se resuelve aquí antes de redactar; un dato sin fuente no entra al guion. Si el tema no junta **≥ 3 hechos verificables** (mecanismo, acción o límite), no escribas: vuelve a ideas o cambia el ángulo.

### Paso 1 — Mapa de retención (antes de la prosa)

Escribe primero el esqueleto en los comentarios `> Nota:` de cada beat (no se lee en voz). Cada beat necesita: `tipo` (gancho / mecanismo / prueba / giro / acción / cierre), `pregunta abierta que deja` y `valor nuevo que entrega`. Reglas del mapa:

- **Una sola pregunta grande** abierta en el Beat 01 y cerrada solo en el pago final (contrato de promesa: lo prometido en el gancho se paga entero al final; bait sin pago destruye retención y confianza).
- **Cerrar y abrir en cada costura:** al terminar un beat, una frase breve (7–10 palabras) cierra su mini-pregunta y abre la siguiente. Nunca señales el final antes del pago («y ya para terminar…» es una señal de salida).
- **Beats 01–03: los de la receta elegida.** En el 02 (segundos 4 a 10) pasa algo a la vista, en el mismo lugar; la historia y las cifras, después.
- **Micro-pago por beat:** cada beat (~4.5–7.5 s a 14–24 palabras) entrega un hecho, mecanismo, acción o límite nuevo. Sin beat sin valor nuevo: se fusiona o se elimina.
- **Disparador de comentarios en tramo medio** (fracción 0.25–0.88 de los beats, según `retencionEngagement`): uno de los 6 mecanismos de `voz-canal`, nunca un CTA obvio. En temas de casa y oficios, busca primero una práctica discutible.
- Detalle y fundamentos: `references/retencion-y-ganchos.md`.

### Paso 2 — Gancho: 3 variantes, una elegida con rúbrica

Redacta **3 variantes** del Beat 01 (la misma receta, con otra escena o frase) y puntúalas con la rúbrica 0–2 de `references/retencion-y-ganchos.md` (escena en ≤ 16 palabras · error · consecuencia · segunda persona · sin jerga · curiosidad declarativa). Apoyo 0 tokens para la parte comprobable por máquina:

```bash
npm run gancho -- --texto="<variante A>" --texto="<variante B>" --texto="<variante C>"
```

El script ordena por longitud, segunda persona, jerga/país/comodín y solo-puntos (con límites del perfil vía `limites_duros.json`); lo semántico (escena, error, consecuencia) lo decides tú con la rúbrica — el script lo lista como pendiente humano y no lo finge. Quédate con la ganadora y guarda las otras dos en una nota del borrador: son el repuesto si el usuario pide otro tono. La ganadora debe pasar la **lectura en frío**: alguien sin contexto entiende en los primeros 4 s qué pasa y por qué le importa.

### Paso 3 — Redacción Fase A (`borrador_guion.md`)

Usa la plantilla con mapa de retención por beat: `references/plantilla_borrador.md`.

Narrativa natural con `voz-canal` siempre activa. Reglas duras (resumen operativo; el detalle manda en `GUIA_BORRADOR_GUION.md`):

1. **Duración libre y sustancia:** no hay mínimo ni máximo. El video dura lo que el tema necesite. Cada beat aporta algo útil y nunca se estira con relleno.
2. **Pausas con intención:** marca en el texto, justo después de una palabra, `[pausa larga]` antes de la sorpresa o tras la revelación o el chiste (una por cada 60 palabras como mucho, nunca en el gancho), `[pausa]` para que se entienda un dato y `[seguido]` tras un punto, con prisa o discusión. No se leen; sin marca, la voz respira normal. A mitad de frase, antes de «el», «de» o «que», nunca después. Ej.: «Era una de las dos [pausa larga] y resulta que son las dos.»
3. **Solo puntos:** ni comas, ni dos puntos, ni `¿?` ni `¡!`, ni guiones. **Prohibido borrar comas dejando cláusulas pegadas:** cada idea en su frase corta cerrada con punto (**≤ 14 palabras**) para que Qwen3-TTS respire. Ojo al promedio: la puerta QA `palabras_por_frase` exige promedio **10.7–15.9** (`limites_duros.json.palabrasPorFrase`); todo frases de 6–8 palabras pasa esta regla y falla la puerta por cortas — apunta a promedio **11–14** (auditor Fase A: `promedio_palabras_por_frase`). Los números se escriben como se dicen en voz («dos rebanadas», «el mismo día»); nada de símbolos, emojis ni abreviaturas en el texto hablado. **Ninguna frase de menos de 7 palabras** (2026-12-27): la voz del canal (`voz_propia`) las dice planas, sin subir ni rematar. Complétala o únela a la de al lado; el auditor avisa con `frase_corta_plana`.
4. **Gancho Beat 01–03:** situación cotidiana + error + consecuencia en segunda persona, con la forma de la receta. Cero jerga jurídica/técnica fría y cero país excluyente sin aclarar. Todo término de dominio se traduce al instante con palabras comunes o se mueve después de la escena.
5. **Anti-receta:** prohibido repetir el mismo molde en todos los beats y prohibidas las aperturas comodín («ahora viene lo que casi nadie entiende», «pero ojo», «en este video vas a aprender…»). Cada beat abre con sujeto + verbo + hecho/consecuencia/acción. Los re-enganches son declarativos y sutiles, con contenido dentro de la frase, nunca anuncios vacíos.
6. **Voz personal de principio a fin:** segunda persona como chisme a un conocido («si haces esto, pasa esto», imperativo hablado ocasional). Prohibido el tono impersonal de manual («se recomienda», «evítense») y el narrador frío en tercera persona.
7. **Conectores literales** `pero`/`entonces` ≥ 1.2 % de las palabras (puerta `conectores_giro`): úsalos como giro real entre frases, no como relleno.
8. **Cierre:** motivo altruista concreto para compartir en familia/pareja. Prohibido el cierre ritual («felicidades», «ya puedes») y prohibido el disclaimer legal hablado.
9. **Sin SFX a mano:** el borrador va sin efectos sonoros; `compilar:guion` genera `sfx: []`. Los SFX nacen en Compuerta 2 ligados a elementos animados reales.
10. **Sin silencios artificiales:** omite `duracionMinSeg` en `guion.json` salvo necesidad estricta (genera huecos de 1.5–2 s invisibles al QA global).

### Paso 4 — Auditar y corregir por código (máx. 2 rondas)

```bash
npm run compilar:guion -- --proyecto=<id> --solo-auditar
```

Corrige siguiendo `references/auditoria-fase-a.md` (qué significa cada `regla`, cómo se arregla sin crear otro aviso). Orden de trabajo: primero errores duros, luego 🔴 (`puntuacion_solo_puntos`, `frase_sin_separar_por_puntos`, `promedio_palabras_por_frase`, `jerga_fria_inicio`, `voz_*`), luego el resto. **Trampa conocida del detector:** `reenganches_arco` premia frases comodín y signos `¿?` que la regla editorial prohíbe como apertura; satisfácelo con re-enganches declarativos con contenido («…casi nadie conoce ese golpe doble hasta que lo sufre»), nunca añadiendo un comodín para silenciar el aviso. Si tras 2 rondas el guion sigue fallando, no alargues: recorta, fusiona beats o cambia el ángulo, y dilo explícitamente.

### Paso 5 — Compilar y validar (0 tokens)

```bash
npm run compilar:guion -- --proyecto=<id>
npm run pre:vuelo -- --proyecto=<id>
```

### Paso 6 — Entrega a Estación 2 (`vc-audio`)

- `borrador_guion.md`, `guion.json`, `fuentes.md` y `proyecto.json` completo en `proyectos/<id>/`.
- `pre:vuelo` en verde (evidencia, no afirmación: pega la salida).
- Nota de entrega de 3 líneas: gancho elegido y por qué, disparador de comentarios y en qué beat, qué quedó `[VERIFICAR]` si algo.

## Errores caros que esta skill evita (evidencia del canal)

- Reescribir el proyecto entero en vez de editar el bloque fallido → rondas de corrección de 5.6M tokens estimados.
- Confiar en `pre:vuelo` como si probara el guion hablado: detecta sintaxis/imports/JSON, no prosa. Lo que prueba el texto es `--solo-auditar` + lectura en frío registrada.
- Inventar cifras de `generar_ideas.mjs` sin pasar por `fuentes.md`: cada `[VERIFICAR]` sin resolver es un error de hecho esperando a la primera ronda de comentarios.

## Referencias de esta skill (carga bajo demanda)

- `references/retencion-y-ganchos.md` — investigación externa (0–3 s, re-enganches en costuras, micro-pagos, cierre-bucle) calibrada al perfil 90–130 s del canal, con rúbrica de variantes de gancho.
- `references/auditoria-fase-a.md` — manual de corrección código por código de `compilar_guion` + puertas de `proyecto.json`.
