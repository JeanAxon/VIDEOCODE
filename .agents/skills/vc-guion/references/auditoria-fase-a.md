# Auditoría Fase A — manual de corrección por código

Lo que emite `npm run compilar:guion -- --proyecto=<id> --solo-auditar` (`scripts/compilar_guion.mjs` → `auditarNarrativaBorrador`). Corrige en este orden: **errores duros → 🔴 retención/prosodia → resto**. Máximo 2 rondas: si algo sigue fallando, recorta/fusiona/cambia el ángulo y dilo; nunca alargues para cuadrar.

## Errores duros (`errores`, bloquean compilación)

| Causa | Arreglo |
|---|---|
| `perfil` inválido en frontmatter | Usa una clave de `limites_duros.json.perfiles` (defecto `stupy_doo`). |
| `voz_perfil` inválido | Elige uno de `PERFILES_VOZ_RECOMENDADOS` en `compilar_guion.mjs` (defecto `reel_qwen3_natural`). |
| `musica_pista` no permitida | Usa una de `limites_duros.json.musica.pistasPermitidas` (videos nuevos: `misterio`; sin escribirla, se pone sola). |
| Beat vacío / sin encabezados `## Beat NN` | Cada beat con texto hablado; el formato exacto está en `GUIA_BORRADOR_GUION.md`. |
| `[emocion: X]` no declarada | Declara `referencias_emocion: {X: <ref>}` en el frontmatter o quita la marca. |

## Avisos narrativos (`avisos_narrativos[].regla`)

### 🔴 Retención y comprensión

- **`jerga_fria_inicio`** (beats 1–3 con jerga de `retencionEngagement.jergaFriaInicio` o país/entidad restrictiva). Arreglo: abre con la escena cotidiana universal; el término de dominio entra después, traducido al instante, o no entra. El alcance por país se aclara en el tramo final, nunca como filtro de los 3 primeros beats.
- **`termino_tecnico_sin_traducir_beat01`** (p. ej. `beneficiario`, `póliza`, `aval` sin pista situacional). Arreglo: añade la pista en la misma frase («si faltas», «en tu cuenta», «a nombre de», «es decir…») o sustituye por palabras comunes.
- **`primera_frase_agil`** (> 16 palabras). Arreglo: parte la frase; la primera debe decir escena+error. Presupuestar ~3.2–7.0 s de Beat 01 completo (≤ 25 palabras, perfil vigente).
- **`reenganches_arco`** (menos de `minReenganchesArco` detectados en beats intermedios). ⚠️ **Trampa:** el detector premia comodines (`ahora viene`, `pero ojo`, `lo que nadie te dice`) y signos `¿?` que la regla editorial prohíbe como apertura y en el texto hablado. No gastes el aviso con un comodín: usa re-enganches declarativos con las palabras que el detector sí reconoce **después** del contenido — «casi nadie sabe el precio de ese silencio», «casi nadie conoce ese golpe doble» — o un contraste/umbral dentro de la frase. Si el aviso persiste con re-enganches declarativos reales, déjalo documentado en la nota de entrega: la regla editorial manda sobre el detector.
- **`disparador_comentarios_medio`** (sin disparador en fracción 0.25–0.88, según perfil). Arreglo: integra uno de los 6 mecanismos de `voz-canal` en un beat medio (prueba de 5 s, fricción de hábito, umbral concreto, A vs B, segundo caso, práctica discutible en casa y oficios). Nunca un CTA obvio.
- **`cta_obvio_comentarios`** («cuéntame en comentarios», «escribe abajo»…). Arreglo: borra el CTA; el disparador va dentro de la historia.
- **`cierre_disclaimer_hablado`** / **`voz_cierre_ritual`** («esto es informativo…», «felicidades», «ya puedes» en el último beat). Arreglo: cierra con el pago + motivo altruista de compartir; el aviso legal va en `descripcionPublicacion.avisoLegal`.

### 🔴 Prosodia TTS (solo puntos)

- **`puntuacion_solo_puntos`** (comas, `:`, `;`, `¿? ¡!`, paréntesis, guiones… en texto hablado). Arreglo: reescribe esa cláusula como frase(s) cortas con punto. Las listas van como frases seguidas cerradas con punto.
- **`frase_sin_separar_por_puntos`** (frase > 14 palabras, o inciso pegado tipo «algo que…», o subordinada larga «cuando/si/aunque…» ≥ 12 palabras). Arreglo: parte en el límite semántico, no a la fuerza:
  - ❌ «Cuando el dueño real reporta el robo su banco revierte ese abono.»
  - ✅ «El dueño real reporta el robo. Su banco revierte ese abono. Entonces pierdes lo que mandaste.»
- **`beat_largo_riesgo_tts_y_ritmo`** (> 26 palabras) / **`beat_muy_largo`** (> 40) / **`frase_muy_larga`** (> 26). Arreglo: parte en 2 beats ágiles (ideal 14–24 palabras); el segundo beat hereda la pregunta abierta del primero.
- **`promedio_palabras_por_frase`** (promedio fuera de `limites_duros.json.palabrasPorFrase`, 10.7–15.9; es la misma puerta que el QA completo evalúa como `palabras_por_frase`). Caso típico: todas las frases ≤ 14 palabras pero de 6–8 → promedio bajo el mínimo. Arreglo si va corto: completa sujeto+verbo+consecuencia en algunas frases sin pasar de 14. Si va largo: parte las frases más largas con punto. Objetivo al redactar: promedio 11–14.
- **`frase_corta_plana`** (frase de menos de `palabrasPorFrase.minPorFrase`, 7 palabras). La voz del canal la dice sin subir ni rematar. Arreglo: añade sujeto, verbo o consecuencia, o únela a la frase vecina sin pasar de 14 («Tú. Cada mes.» → «Ese turno lo pagas tú cada mes sin darte cuenta.»).
- **`coma_pausa_tts`** (legado: comas residuales). Con la regla «solo puntos» vigente, cualquier coma ya cae en `puntuacion_solo_puntos`; resuelve por esa vía.

### Voz de canal

- **`voz_apertura_comodin`**: el beat abre con «ahora viene lo que…», «pero ojo», «en este video», «aprende cómo»… Arreglo: borra el anuncio; primera palabra útil = sujeto/verbo del hecho o la consecuencia.
- **`voz_tono_impersonal`** («se recomienda», «evítense», «las familias deben»…). Arreglo: segunda persona directa, imperativo hablado si toca («hazme caso y revisa…»).

## Puertas de `proyecto.json` (las descubre el QA completo; adelántalas aquí)

Sin esto, `pre:vuelo` puede pasar y la Compuerta 1 fallar igual. Checklist en el Paso 0 de la skill: `ideaCentral`, `operacionMental` (≤ 1/45 s), `lecturaEnFrio` ≤ 40 palabras, `lecturaEnFrioRevision` como objeto con revisor/método/fecha/aprobado, `rubricaEngagement` nivel ≥ 2 con textos concretos, `descripcionPublicacion.{promesa,avisoLegal}`.

Relación con las reglas QA más fallidas del canal (`palabras_por_frase`, `conectores_giro`, `formula_*` en 13 proyectos): no se arreglan tras TTS. `palabras_por_frase` se previene con frases ≤ 14 palabras desde el borrador; `conectores_giro` exige `pero`/`entonces` literales ≥ 1.2 % usados como giro real.

## Verificación (evidencia, no afirmación)

```bash
npm run compilar:guion -- --proyecto=<id> --solo-auditar   # 0 errores duros, 🔴 resueltos
npm run compilar:guion -- --proyecto=<id>                  # genera guion.json
npm run pre:vuelo -- --proyecto=<id>                       # verde antes de vc-audio
```

Ejemplo de sección de salida esperada: `metricas {beats, palabrasTotales, duracionEstimadaSeg, reenganchesDetectados}` dentro del perfil vigente. Si `duracionEstimadaSeg` < 90 en perfil `stupy_doo`, el guion **no** está listo aunque compile: añade sustancia verificable (paso 0, `fuentes.md`), no palabras.
