# PLAN MAESTRO VIRAL — `cuenta_congelada_v2`
> **«Cuenta bancaria congelada tras la muerte: ¿quién recupera el dinero?»**

**Motor:** VIDEOCODE · Papel 2D Cinético de Estudio (`@libreria/papel2d/index.js`)
**Formato:** `720×1280` (render maestro `1080×1920` @ 30 fps) · Vertical `9:16` · Duración objetivo: **2:10 – 2:22 (130–140 s · 15 beats)**
**Idioma y audiencia:** Español neutro · México y EE. UU. hispano · Optimizado para Facebook Reels
**Aviso editorial obligatorio:** Contenido informativo y educativo; no constituye asesoría legal ni financiera.

> **Regla de oro del repo:** edita `guion.json` y pasa Compuerta 1 en verde **antes** de crear `beats/`. No leas `libreria/*.js` completo; usa `reglas/API_LIBRERIA.md`.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 13/12/2026, 16:36:42)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=cuenta_congelada_v2` · Marca tandas revisadas con visión con `--visto=1-5`, `--visto=6-10`, `--visto=11-15`, `--visto=mp4`.

**Progreso:** **8/8 pasos listos** · **Gasto:** 303,936 tokens (estimados) · 44% menos vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 15 beats · música: fondo_adictivo_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:3 · beats:15/15 |
| [x] | C2.1 | Tanda visual beats 1..5 + visión | revisado con visión (hash 9d0902ff1920) |
| [x] | C2.2 | Tanda visual beats 6..10 + visión | revisado con visión (hash f951bb1f583a) |
| [x] | C2.3 | Tanda visual beats 11..15 + visión | revisado con visión (hash d08e5a6515d5) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 14/14 (80/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Por qué este tema y diagnóstico de bajo engagement

### 0.1 Datos reales de tus reportes (15 nov – 13 dic 2026)

Tu video más exitoso, **«Qué pasa con tu dinero en el banco cuando falleces»** (`dinero_banco_quiebra`), logró **97,477 vistas y 32.1 % de retención**, pero solo **353 comentarios y 701 compartidos** (< 1 % de las vistas). Ese es el patrón de tus proyectos financieros: **muchas vistas, muy poca interacción**.

Los temas de **herencia, cuentas congeladas y seguros** generan preocupación real, pero los videos no logran que la gente comente porque:

1. No hay una **pregunta polarizante ni un espejo emocional** al cierre (solo explicación, sin disparador de opinión).
2. No hay **CTA explícito a mitad del video** estilo Facebook.
3. Los formatos son todos **largos (136–177 s)** y homogéneos; el algoritmo de Reels premia variedad de duración y ganchos distintos.

### 0.2 Qué hereda y qué cambia vs. `cuenta_congelada` (v1)

| Elemento | `cuenta_congelada` (v1) | `cuenta_congelada_v2` (este plan) |
|---|---|---|
| Tema | Cuenta congelada tras fallecimiento | Misma base, nuevo formato y nueva estructura de engagement |
| Beats | 21 | 15 (más ágil, menos relleno) |
| Duración | ~166 s | ~140 s |
| CTA medio | No explícito | Beat 8 o 12: ruptura de cuarta pared + panel «COMPARTIR» |
| Pregunta final | Genérica | Polarizante: «¿Tú tienes testamento o seguro con beneficiario vigente?» |
| Relajación duración | Dentro de 136–177 s | **Propuesta: probar 70–110 s (micro) y 180–220 s (extendido)** |

---

## 1. Relajación de límites duros propuesta (formato de duración)

Los límites duros viven en **`reglas/limites_duros.json`** (fuente única). Hoy exigen:

| Parámetro | Rango actual | Impacto en este proyecto |
|---|---|---|
| `duracion_total` | 136 – 177 s | Bloquea formatos más cortos (< 136 s) y más largos (> 177 s) |
| `palabras_totales` | 436 – 559 | Acompaña la duración |
| `voz.wpmMin..wpmMax` | 175 – 208 | Ritmo de narración |

**Propuesta para este proyecto (y futuros experimentos):**

| Formato | `duracion_total` propuesto | `palabras_totales` propuesto | Uso |
|---|---|---|---|
| **Micro** | 70 – 110 s | 220 – 350 | Gancho rápido, solo 3–4 beats, prueba de 3 s |
| **Estándar** | 136 – 177 s | 436 – 559 | Este proyecto (válido hoy, sin cambios) |
| **Extendido** | 180 – 240 s | 560 – 750 | Explicaciones profundas, más beat CTA |

**Acción requerida:** para habilitar Micro o Extendido, editar `reglas/limites_duros.json` agregando rangos por proyecto o una clave `formatos_permitidos`. Este `guion.json` se deja dentro del rango estándar (~140 s) para que `pre:vuelo` pase hoy; el `PLAN_MAESTRO` documenta la intención de explorar los otros rangos una vez relajados.

---

## 2. Ficha editorial y concepto rector

- **ID / Carpeta:** `cuenta_congelada_v2` · `proyectos/cuenta_congelada_v2/`
- **Concepto visual rector:** *«Cuenta bancaria con hielo y llaves · Trama de papel 2D + candados que se abren y cierran»*
- **Rigor editorial:** cero marcas bancarias reales (usa «TU BANCO», «BANCO RECEPTOR»); aviso informativo al cierre; plazos y trámites marcados `[VERIFICAR]` ante la normativa vigente de cada país.
- **Límites técnicos:** voz, música `-6 dB` (máx permitido en `limites_duros.json` para fondo fuerte y claro), ducking, fades, zonas seguras, congelamiento — ver `reglas/limites_duros.json`.

---

## 3. Estrategia de viralidad (ganchos, retención, comentarios y compartidas)

### 3.1 Gancho (0.0 s – 5.0 s) — Meta: retención a 3 s ≥ 65 %

1. **Disparador personal inmediato:** *«Una persona fallece y su cuenta bancaria queda congelada. El dinero está ahí, pero nadie puede tocarlo.»* — activa miedo y reconocimiento inmediato.
2. **Inversión de creencia:** muchos creen que la familia puede retirar el dinero con la identificación y el acta de defunción. La realidad: se necesita proceso legal.
3. **Frame 0:** cuenta bancaria envuelta en hielo con una llave congelada al lado. Titular gigante: **`CUENTA CONGELADA`** (`CONGELADA` en azul claro `#1D4E89`).
4. **Golpe sonoro:** `pop_titulo` en 0.02 s + `latido_grave` en 1.8 s.

**Ganchos alternativos A/B:**
- **B:** *«¿Sabes qué pasa con tu cuenta bancaria cuando mueres? Tu familia no puede tocar el dinero.»*
- **C:** *«¿Tienes testamento o seguro de vida? Si no, tu cuenta quedará congelada y tus herederos esperarán años.»*

### 3.2 Arquitectura de retención (5 actos · re-ganchos cada ~22 s)

| Minuto | Beat | Mecanismo | Texto del re-gancho |
|---|---|---|---|
| 0:00 | B01 | Gancho de choque | «Una persona fallece y su cuenta bancaria queda congelada.» |
| 0:22 | B03 | Mito roto | «Los herederos no pueden simplemente ir al banco y retirar el dinero.» |
| 0:44 | B05 | Escalada | «Si no hay testamento, la herencia puede tardar meses o años.» |
| 1:06 | B07 | Utilidad concreta | «Un poder notarial se cancela al morir el otorgante.» |
| 1:28 | B10 | Espejo emocional / compartidos | «¿Tú tienes testamento o seguro con beneficiario vigente?» |
| 1:50 | B12 | CTA medio | «Si este video te sirvió, compártelo con quien tenga cuenta bancaria.» |
| 2:10 | B15 | Cierre + loop | «Revisa tu banco, tu seguro y tu testamento antes de que sea tarde.» |

### 3.3 Matriz «Una señal, un disparador»

| Señal de Meta | Disparador | Implementación |
|---|---|---|
| **Compartidos** | «Pienso en alguien concreto» + utilidad protectora | Beat 12: panel azul `#1877F2` con botones `ME GUSTA`, `COMENTAR`, `COMPARTIR`; Beat 14: «compártelo con alguien que tenga cuenta bancaria y familia». |
| **Comentarios** | Pregunta de 2 bandos + anécdotas | Beat 13: «¿Tú tienes testamento o seguro con beneficiario vigente?» Beat 14: «Cuéntame abajo si ya revisaste tus beneficiarios». |
| **Guardados** | Referencia accionable | Beat 12: pasos inmediatos (acta de defunción, identificación de herederos, abogado/notario). Beat 15: «revisa tu banco, tu seguro y tu testamento». |
| **Loop** | Empalme Beat 15 → Frame 0 | Último frame regresa a la cuenta congelada con la llave del Frame 0. |

---

## 4. Compuerta 1 — Guion, audio, anclas y QA

### 4.1 Archivos obligatorios

- `proyectos/cuenta_congelada_v2/proyecto.json` (manifiesto) — **creado**
- `proyectos/cuenta_congelada_v2/guion.json` (15 beats, ~440 palabras, ~190 WPM) — **creado**
- `proyectos/cuenta_congelada_v2/index.html` — **creado**

### 4.2 Bloque de cierre de Compuerta 1

```bash
npm run pre:vuelo -- --proyecto=cuenta_congelada_v2 && \
npm run audio -- --proyecto=cuenta_congelada_v2 && \
npm run anclas:palabras -- --proyecto=cuenta_congelada_v2 && \
node scripts/auditoria_qa.mjs --proyecto=cuenta_congelada_v2 --solo-guion-audio
```

**Compuerta 1 verde** = `salida/cuenta_congelada_v2/qa_guion_audio.json` con `resumen.estado_general === "aprobado"`.

---

## 5. Compuerta 2 — Producción visual por tandas

### 5.0 Base visual

```bash
npm run esqueleto:beat -- --proyecto=cuenta_congelada_v2 --modo=papel2d --todos
```

Importar `componerBeatPapel2D`, `secuenciaTransiciones`, `crearSincronizadorAnclas`, `aplicarEntrada2D`, `validarCajaSegura`, `crearFXPantalla` desde `@libreria/papel2d/index.js`.

### 5.1 Tandas (6 beats por defecto)

- Tandas de 5 beats (`15 % 5 === 0`):
  - Tanda 1: beats 1..5 → `npm run ver:beats -- --proyecto=cuenta_congelada_v2 --beats=1..5` → `node scripts/estado_plan.mjs --proyecto=cuenta_congelada_v2 --visto=1-5`
  - Tanda 2: beats 6..10 → `npm run ver:beats -- --proyecto=cuenta_congelada_v2 --beats=6..10` → `node scripts/estado_plan.mjs --proyecto=cuenta_congelada_v2 --visto=6-10`
  - Tanda 3: beats 11..15 → `npm run ver:beats -- --proyecto=cuenta_congelada_v2 --beats=11..15` → `node scripts/estado_plan.mjs --proyecto=cuenta_congelada_v2 --visto=11-15`

**Regla de verificación:** abrir `salida/<id>/ver_beats.png` con visión; si los fotogramas 50/75/92 % se ven congelados, rechazar y re-animar.

---

## 6. Cierre, mezcla y render

```bash
npm run pre:vuelo -- --proyecto=cuenta_congelada_v2 && \
npm run qa -- --proyecto=cuenta_congelada_v2 && \
npm run auditar:audio -- --proyecto=cuenta_congelada_v2 && \
npm run mezcla:pro -- --proyecto=cuenta_congelada_v2 --publicar && \
npm run render:rapido -- --proyecto=cuenta_congelada_v2 && \
npm run tokens:runs && npm run aprendizajes
```

**Escucha humana obligatoria:** reproducir completo `salida/cuenta_congelada_v2/mezcla_pro.wav` antes de publicar.

---

## 7. Estrategia de publicación en Facebook Reels

### 7.1 Portada

Exportar Frame 0 en `1080×1920`: cuenta bancaria envuelta en hielo, llave congelada, titular **`CUENTA CONGELADA`**.

### 7.2 Copy principal

```
¿Sabes qué pasa con tu cuenta bancaria cuando mueres? Tu familia no puede tocar el dinero 🏦❄️

Antes de que sea tarde, revisa esto:
✅ ¿Tienes testamento actualizado?
✅ ¿Tu seguro de vida tiene beneficiario vigente?
✅ ¿Sabes que un poder notarial se cancela al fallecer?

Si no, tus herederos podrían esperar años para acceder al dinero.

¿Tú ya tienes testamento o seguro con beneficiario? Cuéntame abajo 👇

Contenido educativo, no asesoría legal.
#Finanzas #Herencia #SeguroDeVida #EducacionFinanciera #Testamento
```

**Reglas:** máximo 3 hashtags; cero cebos tipo «comenta SÍ»; cero enlaces externos.

### 7.3 Primer comentario fijado

> `¿Alguien de tu familia ha tenido una cuenta bancaria congelada tras un fallecimiento? ¿Cuánto tardaron en recuperar el dinero? (sin nombres) 👇`

### 7.4 Metas (2 h / 24 h / 72 h)

- Vistas de 3 s / reproducciones: `≥ 60–65 %`
- Porcentaje promedio de reproducción: `≥ 30–35 %`
- Compartidos + guardados: `≥ 1.5–2.5 %` de vistas
- Comentarios: impulsado por la pregunta de 2 bandos y el comentario fijado

---

## 8. Notas operativas de cierre

- Al terminar el MP4 final, registrar con `node scripts/estado_plan.mjs --proyecto=cuenta_congelada_v2 --visto=mp4`.
