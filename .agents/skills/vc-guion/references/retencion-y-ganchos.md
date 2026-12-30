# Retención y ganchos — investigación calibrada para `vc-guion`

> Fuentes externas (2025–2026) traducidas al perfil real del canal: Reel hablado de duración libre, beats de 14–24 palabras (~4.5–7.5 s), Facebook como plataforma principal. **Ninguna cifra externa es un límite**: `reglas/limites_duros.json` manda. Lo de fuera orienta estructura; lo del canal (`APRENDIZAJES.md`, 36 vídeos) calibra.

## 1. Lo que dice la evidencia externa

| Hallazgo | Fuente | Traducción a VIDEOCODE |
|---|---|---|
| El tiempo medio de atención en vídeo corto cayó a **3.75 s** (2025, −20 % interanual); si no enganchas ahí, el espectador ya está en el siguiente. | Metricool, *State of Short Video 2025* (582k cuentas, 5.7M vídeos) | El Beat 01 debe entregar escena+error+consecuencia en la **primera frase ≤ 16 palabras**, no «presentar el tema». |
| El 90 % de los vídeos flojos falla en los **primeros 3 s**; marco: s1 interruptor de patrón → s2 señal de valor → s3 bloqueo de curiosidad. | HookScores (5,247 vídeos TikTok/Reels/Shorts, 2025) | 3 trabajos en la primera frase: parar el pulgar (escena concreta), decir qué se va a aprender/perder, abrir la pregunta grande. |
| Instagram mide desde ago-2025 el **skip rate en 3 s**; en logs públicos (2.2M plays KuaiRand) solo el 68 % de plays recomendados llegó a 3 s y el quartil que mejor sostuvo 3 s recibió **2.7× impresiones**. | ReelsBot (2026) sobre KuaiRand/VK; anuncio oficial de Instagram | La primera frase es la compuerta algorítmica; se puntúa y se elige entre variantes (rúbrica §3), no se improvisa. |
| **Re-enganche ≠ corte decorativo:** cerrar una mini-pregunta y abrir la siguiente en la misma costura; cada respuesta sin nueva pregunta es una salida. En vídeos cortos: uno en cada costura, cada 5–8 s, nunca > ~10 s sin pregunta nueva; frase breve (en este canal, 7–10 palabras: más corta, la voz la dice plana). | Análisis de rehooks (opus-pro/reel-runbook; Short-form playbook) | Cada beat de 4.5–7.5 s cierra con su mini-pago y abre el siguiente. Máx. ~2 beats seguidos sin re-enganche declarativo. |
| **Micro-pagos:** entregar valor incremental cada 3–8 s; nunca señalar el final antes del pago («wrap-up language is an exit cue»). | Playbooks de retención 2025 | Prohibido «y para cerrar…» antes del último beat; el cierre llega cuando la pregunta grande se paga. |
| **Contrato de promesa:** gancho que promete de más y paga de menos crea un acantilado de retención a mitad y castiga la distribución futura. | Short-form video skill (iart-ai); WATCH framework | La pregunta grande del Beat 01 se responde **entera** en el pago final. Si el pago real es menor que la promesa, se baja la promesa en el gancho, no se infla el pago. |
| **Cierre-bucle:** frase final que empalma con la primera línea fabrica re-vistas (señal fuerte en Shorts/Reels). | WATCH «H»; shorts retention guides | Opcional en este canal: solo si empalma sin romper el motivo de compartir. El cierre compartible tiene prioridad sobre el bucle perfecto. |

## 2. Lo que dice la evidencia del canal (manda sobre lo externo)

- `cuenta_congelada` (97.6k vistas, 32.1 % retención, 354 compartidos, 702 guardados, 50 comentarios): gancho = hecho cotidiano con consecuencia el mismo día, sin jerga. Es el arquetipo a copiar en **estructura**, no en tema.
- `pizza_18_vs_12` (40.8 % retención): contraste visual/geometría verificable en la primera frase.
- **Qué pasa entre los segundos 4 y 10** (2026-12-27): algo le pasa a alguien en ese tramo → 29–38 % (`cajero_billete_falso`, `policoria_dos_pupilas`, `cajero_no_entrego_dinero_v2`); se discute o se explica → 15 % (`mujeres_al_volante`, `cuantas_veces_lavarse_dientes`, `tres_comidas_al_dia`). Son pocos casos. Las recetas que salen de aquí están en `reglas/recetas_gancho.json` (`npm run receta`).
- Vídeos con buena retención pero 0 comentarios y < 1.2 compartidos/1k **mueren en el Día 2** (`cajero_familiar_fallecido`, `olla_express`). Retención filtra; compartidos+comentarios deciden.
- Beats 1–3 con jerga jurídica fría o país excluyente → abandono temprano (`seguro_casa_infonavit` 7.9 %, `dinero_banco_quiebra_v2` 10.2 %).
- **Duración libre** (decisión del dueño, 2026-12-21): sin mínimo ni máximo. Las guías externas que piden «más corto» no la cambian. Cada punto se explica entero y se quita el beat que no aporta nada; ni se comprime ni se estira.

## 3. Rúbrica de variantes de gancho (elige 1 de 3, puntúa 0–2)

| Criterio (0–2) | 2 = sí | 0 = no |
|---|---|---|
| Escena cotidiana con sujeto+verbo en la 1.ª frase (≤ 16 palabras) | «Tu cuenta se congela el mismo día en que faltas» | «Los trámites bancarios sucesorios son complejos» |
| Error concreto atribuible al espectador | «Si sacas dinero de esa cuenta…» | «Existen errores frecuentes» |
| Consecuencia/pérdida inmediata y personal | «…y nadie te lo avisa» | Abstracto o a largo plazo |
| Segunda persona / tú directo | Sí en la primera frase | Tercera persona impersonal |
| Cero jerga fría y cero país excluyente en beats 1–3 | Sin términos de dominio o traducidos al instante | «Beneficiario», «Infonavit», «FDIC»… en crudo |
| Curiosidad **declarativa** (bucle, contraste o umbral, sin comodín ni «en este video…») | Abre pregunta con contenido | Anuncia sin decir («ahora viene lo que…») |
| Titular en pantalla: la frase funciona sin audio (leyenda del beat) | Se entiende en silencio | Depende del tono de voz |

**Umbral:** ganadora con ≥ 11/14 y ningún 0 en escena/consecuencia. Si ninguna variante llega, no compiles: reescribe variantes cambiando de arquetipo (`npm run ideas`).

### Ejemplos calibrados

- ✅ `cuenta_congelada` Beat 01: «Cuando alguien fallece su cuenta del banco se congela el mismo día y nadie te lo avisa.» → escena, consecuencia inmediata, universal, sin jerga.
- ✅ `pizza_18_vs_12` Beat 01: «En la pizza el tamaño sí importa.» → contraste verificable en 6 palabras (+ escena en la frase siguiente).
- ❌ «En este video vas a aprender cómo funcionan los procesos sucesorios.» → meta, impersonal, sin escena: violación compuesta (`voz_apertura_comodin` + `primera_frase_agil`).
- ❌ «Pero ojo. Esto es lo que casi nadie entiende.» → comodín que quema el arranque; la frase siguiente debe decir el hecho, sin preámbulo.

## 4. Mapa de beats recomendado (los beats que pida el tema)

| Tramo | Trabajo |
|---|---|
| Beat 01 | Escena + error + consecuencia; abrir la pregunta grande. |
| Beats 02–03 | Los de la receta elegida: algo pasa a la vista y luego el porqué, en palabras comunes. |
| Primer tercio | Primer micro-pago (prueba de 5 s o cifra-umbral verificable). |
| Tramo medio (25–88 %) | Disparador de comentarios integrado + re-enganche fuerte en la costura del 50 %: cerrar una mini-pregunta y abrir la mayor («eso era lo fácil; lo caro viene ahora» — siempre con contenido después). |
| Último tercio | Escalar stakes → acción concreta del espectador (qué hacer, en qué orden) → pago de la pregunta grande. |
| Último beat | Pago + motivo altruista de compartir en familia. Nada después del pago. |

## 5. Fuentes consultadas (dic-2026)

- Metricool — *The State of Short Video Report 2025* (watch time 3.75 s).
- HookScores — *Why 90% of Videos Fail in the First 3 Seconds* (2025); marco s1/s2/s3.
- ReelsBot — *Video hooks: the first 3 seconds of a short, in data* (2026): skip rate IG 3 s, KuaiRand survival curves.
- Hootsuite — *YouTube Shorts: everything you need to know in 2025*: retención/replays como señal.
- reel-runbook (opus-pro) — `hooks-and-rehooks.md`: cerrar-y-abrir, tiempos por costura.
- iart-ai/tiktok-video-skills — `short-form-video`: contrato de retención, una idea por vídeo, Hook→Setup→Body→Payoff.
- Evidencia interna: `APRENDIZAJES.md`, `reglas/limites_duros.json`, CSVs de `Reportes de rendimiento/` (36 vídeos, nov–dic 2026).
