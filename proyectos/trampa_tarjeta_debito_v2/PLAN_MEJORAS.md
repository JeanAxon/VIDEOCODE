# PLAN DE MEJORA SUSTANCIAL — `trampa_tarjeta_debito_v2`

> **Para el LLM ejecutor.** Este archivo es la fuente de verdad del rediseño de `proyectos/trampa_tarjeta_debito/` (v1, publicado y con bajo rendimiento) como un video NUEVO que convivirá con v1 en la misma cuenta. Léelo entero una sola vez; después trabaja solo con la «Siguiente tarea disponible».
> Escrito el 2026-12-03 a partir de las estadísticas reales de Facebook de v1 (capturas de Jean) y del código de VIDEOCODE.

## 0. PROTOCOLO DE CONTINUIDAD (obligatorio, léelo primero)

1. Este plan sigue el formato de `scripts/plan_mejoras_estado.mjs`. **No edites a mano** el bloque ESTADO ni las casillas si puedes correr el script:
   - Ver siguiente: `node scripts/plan_mejoras_estado.mjs --proyecto=trampa_tarjeta_debito_v2 --siguiente`
   - Marcar: `node scripts/plan_mejoras_estado.mjs --proyecto=trampa_tarjeta_debito_v2 --tarea=ID --estado=en_progreso|hecha|bloqueada --nota="qué hiciste y qué falta"`
   - Cada llamada recalcula el progreso y añade una línea a la BITÁCORA (más reciente arriba). Eso es el «apunte automático»: **al empezar una tarea márcala `en_progreso`, y al terminar `hecha` con una nota concreta** (archivos tocados, decisiones, comandos que fallaron). Si se te acaban los tokens a mitad de tarea, deja primero una nota con `--estado=en_progreso --nota="..."` diciendo exactamente dónde quedaste.
   - Si no puedes ejecutar node, edita la casilla y añade la línea en BITÁCORA con el mismo formato (`- AAAA-MM-DD HH:MM · **ID** · estado · nota`) y recalcula el bloque ESTADO a mano.
2. Antes de nada: lee `AGENTS.md` y `APRENDIZAJES.md` (≈40 líneas), y `reglas/ESTUDIO_PAPEL2D.md`. Corre `npm run pre:vuelo` antes de gastar tokens en agentes.
3. Reglas de ahorro de tokens aprendidas (APRENDIZAJES.md): no reescribas `proyecto.js` completo; usa `node scripts/contexto_beat.mjs <proyecto> <beat>`; render incremental (`--incremental`); divide tareas de más de 8 min; no reintentes a ciegas tras un fallo (lee `.agentmesh/runs/*.json`).
4. **v1 es de solo lectura.** Nunca edites `proyectos/trampa_tarjeta_debito/`. Todo el trabajo va en `proyectos/trampa_tarjeta_debito_v2/`. No ejecutes `npm run consolidar -- --aplicar` mientras convivan (podría tratar v2 como duplicado y archivarlo).
5. Todo código, rutas, variables y comentarios en **español**. Determinismo total (sin `Math.random`, `Date.now`, `performance.now`).
6. Cuando termines una sesión, deja en «Notas de traspaso» (final de este archivo) 3–5 líneas: estado real, decisiones nuevas, problemas abiertos.

<!-- ESTADO:INICIO -->
Progreso: [###################-] 28/30 tareas (93%)
Siguiente tarea disponible: **P2** — Medición post-publicación a 3 h, 24 h y 72 h y decisión
Pendientes: 2 · En progreso: 0 · Hechas: 28 · Bloqueadas: 0
<!-- ESTADO:FIN -->

## 1. TAREAS (formato del script: no cambies el patrón `- [ ] **ID** — título [dep: X]`)

- [x] **P0** — Diagnóstico de métricas de v1 y redacción de este plan
- [x] **G0.1** — Leer contexto obligatorio y correr pre-vuelo [dep: P0]
- [x] **G0.2** — Crear proyecto v2 aislado (estructura clonada, id y título nuevos) [dep: G0.1]
- [x] **G0.3** — Inspeccionar v1 (0:00–0:12) con ver_beats y anotar qué provoca la caída del segundo 7 [dep: G0.1]
- [x] **D1** — Verificar hechos y escribir guion.json v2 [dep: G0.2]
- [x] **D2** — Decidir y documentar excepciones QA (duración, palabras, ritual de cierre) [dep: D1]
- [x] **A1** — Voz v2 claramente distinta de v1 [dep: D1]
- [x] **A2** — Música nueva registrada en catalogo.json [dep: D1]
- [x] **A3** — Mapa de SFX v2 (risers escasos, silencios, variedad) dentro de guion.json [dep: D1]
- [x] **A4** — Generar audio y anclas de palabras [dep: A1, A2, A3]
- [x] **V1** — Sistema visual v2 (paleta, componentesV2.js, regla del primer fotograma) [dep: G0.2, D1]
- [x] **B01** — Beat 01 gancho: cuenta en cero [dep: A4, V1]
- [x] **B02** — Beat 02 investigación y dinero ausente [dep: B01]
- [x] **B03** — Beat 03 pantalla dividida débito vs crédito [dep: B02]
- [x] **B04** — Beat 04 retenciones (hotel, auto, gasolinera) [dep: B03]
- [x] **B05** — Beat 05 sin historial (recortable) [dep: B04]
- [x] **B06** — Beat 06 giro: el crédito no es el enemigo [dep: B05]
- [x] **B07** — Beat 07 escudo y pago total [dep: B06]
- [x] **B08** — Beat 08 regla 1: separa cuentas [dep: B07]
- [x] **B09** — Beat 09 regla 2: tarjeta virtual [dep: B08]
- [x] **B10** — Beat 10 regla 3: apaga y alerta [dep: B09]
- [x] **B11** — Beat 11 cierre con loop [dep: B10]
- [x] **Q1** — Pre-vuelo, auditoria_qa y auditoria visual sin hallazgos altos [dep: B11]
- [x] **Q2** — Revisión visual por actos con ver_beats [dep: B11]
- [x] **Q3** — Mezcla pro y medición de loudness [dep: Q1]
- [x] **Q4** — Render final, comprobación de primer fotograma y loop [dep: Q2, Q3]
- [x] **Q5** — Prueba de diferenciación con v1 (checklist de originalidad) [dep: Q4]
- [x] **P1** — Paquete de publicación (caption, hashtags, primer fotograma, orden de subida) [dep: Q5]
- [ ] **P2** — Medición post-publicación a 3 h, 24 h y 72 h y decisión [dep: P1]
- [ ] **S1** — Opcional: Parte 2 como video aparte con las 3 reglas ampliadas [dep: P2]

## 2. DIAGNÓSTICO DE v1 (datos reales, Facebook Insights, captura a ~5 h de publicado)

| Métrica | v1 | Lectura |
|---|---:|---|
| Visualizaciones / espectadores | 2.970 / 2.426 | Facebook sí lo distribuye (curva por encima de «tu contenido típico») |
| Reproducciones de 3 s | 1.049 (≈35 % de las vistas) | **Gancho flojo**: la mayoría desliza antes de entender |
| Tiempo promedio de reproducción | 20 s de 2:26 (≈14 %) | Retención muy baja |
| Reproducciones de 1 minuto | 309 (≈10 %) | Solo 1 de cada 10 llega al minuto |
| Pico de abandono | marca 0:07 | Algo en 0:03–0:08 expulsa a la audiencia |
| Seguidores vs no seguidores | 21 (0,7 %) / 2.842 (99,3 %) | Audiencia 100 % fría: nadie viene por «la marca» |
| Tráfico | Reels 98,9 % | Solo juega en el algoritmo de Reels |
| Países | MX 32,6 · US 30,6 · CO 7,8 · EC 5,5 · PE 3,9 · AR 3,1 | Un tercio en EE. UU.: mensajes demasiado locales fallan |
| Reacciones / comentarios / compartidos / clics | 42 / 1 / 3 / 10 | Compartidos ≈0,1 %: sin «motivo para enviarlo» |
| Seguidores nuevos | 0 | Cierre sin motivo para seguir |
| Duración | 2:26 publicado (proyecto.json dice 132 s) | Manifiesto desactualizado; v2 debe sincronizar duraciones |

**Hipótesis de causa (a validar con v2, no son hechos):**
- **H1 Duración:** 2:26 para una audiencia fría. Con ~10 % llegando al minuto, el CTA del final (2:18+) lo ve casi nadie.
- **H2 Gancho:** el arranque habla del «error más caro» sin mostrar una pérdida concreta. Revisar en G0.3 qué pasa visualmente en 0:00–0:08.
- **H3 Premisa del motor:** la «Fórmula Stupy Doo» (136–177 s, ~478 palabras) viene de videos de referencia de otro canal; **no está validada en esta cuenta**. v1 ni siquiera la cumple (≈400 palabras, ≈165 WPM estimado).
- **H4 Monotonía:** `bomba_riser_hit` suena en los 18 beats a posiciones similares y cada beat abre con tarjeta-título; el patrón se vuelve predecible.
- **H5 Sin ganchos de compartir/seguir:** nada que se pueda reenviar a alguien concreto antes del final, y nada que justifique seguir la página.
- **H6 Mezcla (verificar, no asumir):** música a −10 dB con ducking `ratio 1.4` es suave; comprobar con `mezcla_pro` que la voz domina.

## 3. DECISIONES ESTRATÉGICAS DE v2 (no reabrir sin datos nuevos)

1. **Duración objetivo 58–68 s** (11 beats de 4–6,5 s). Es un experimento deliberado contra la fórmula de 136–177 s: v1 es el grupo largo, v2 el corto. Si pasa de 68 s, recortar primero B05 y luego la frase final de B04.
2. **Gancho = pérdida concreta en el fotograma 0**: celular con notificación `COBRO −$1.200 · 03:14 AM` y saldo cayendo a `$0`. Nada de portada-título estática. Rotular `EJEMPLO` pequeño (≥24 px) en la primera cifra: no se inventan cifras reales.
3. **Un solo argumento principal**: «con débito el dinero perdido es tuyo; con crédito es del banco» + reglas prácticas. Se eliminan «falsa seguridad» genérica, «cargo doble» y «protecciones ocultas» (duplican o diluyen). El cargo doble puede ir a S1.
4. **Título sin absolutos.** Prohibido «NUNCA deberías…». Título interno: *«Si pagas todo con débito, esto puede costarte caro»*.
5. **Afirmaciones seguras para MX/US/CO/EC/PE/AR:** usar «suele», «en muchos bancos», sin porcentajes ni plazos legales. Todo dato nuevo se marca `[VERIFICAR]` hasta confirmarlo (AGENTS.md, regla 12). No es asesoría financiera: lo dice el caption.
6. **CTA doble y temprano:** un empujón de compartir en B07 (pregunta implícita «¿a quién le pasa esto?») y un cierre corto en B11. Evitar fórmulas tipo «comenta SÍ/NO» o «comparte para…»: pueden clasificarse como cebo de interacción. Una pregunta genuina es suficiente.
7. **Loop:** el último fotograma debe empatar con el primero (notificación + saldo), para estimular repetición.

## 4. CONVIVENCIA CON v1 Y ORIGINALIDAD ANTE EL ALGORITMO

**Qué dice Meta (revisado 2026-12-03):** prioriza contenido original y reduce el alcance del contenido duplicado o con ediciones menores (bordes, subtítulos, cambio de velocidad); si detecta videos duplicados, reduce la distribución de las copias. Sus textos hablan sobre todo de reusar el trabajo de *otros* creadores y aclaran que compartir el mismo contenido en tus propias páginas está permitido; no está documentado cómo trata una re-versión muy parecida de un video propio en la misma cuenta. **Criterio conservador:** v2 debe ser una producción nueva, no una variante de v1. Fuentes: about.fb.com/news/2026/03/rewarding-original-creators-on-facebook y creators.facebook.com/blog/combating-unoriginal-content.

| Capa | v1 (no repetir) | v2 (obligatorio) |
|---|---|---|
| Guion | 18 beats, abre con «error más caro de tu vida», «FALSA SEGURIDAD» | 11 beats nuevos; abre con una escena de pérdida; ninguna frase de 6+ palabras seguidas igual que v1 |
| Estructura | Concepto → 3 trampas → crédito → 3 reglas | Pérdida → comparación lado a lado → retenciones → giro → escudo → 3 reglas → loop |
| Voz | `narrador_principal`, ritmo ≈165 WPM | Perfil/semilla/ritmo distintos (A1), ≈175–185 WPM, entonación más cortante |
| Música | `fondo_adictivo_v1` a −10 dB | Pista nueva (A2) con tensión → resolución, nivel −20/−17 dB bajo la voz |
| SFX | 5 por beat, riser en todos | Risers solo en 3 momentos; silencios de 0,25–0,4 s antes de revelaciones; ≥70 % de nombres/posiciones distintos |
| Visual | Fondo durazno, tarjeta naranja, titulares-tarjeta en cada beat | Acto oscuro (pérdida) → acto claro (solución); celular POV, calendario, pantalla dividida; titular solo en 5 beats |
| Primer fotograma | Portada de título con tarjeta | Notificación de cobro + saldo cayendo |
| Duración | 2:26 | 58–68 s |
| Metadatos | Caption/hashtags de v1 (`#credito #bancos #Seguridad #finanzas #TARJETAS`) | Caption nuevo, 3–5 hashtags distintos, título nuevo |
| Publicación | — | Subida nueva (no editar v1), sin el mismo archivo ni recortes del render de v1 |

**Reglas duras:** (a) no reutilizar ningún clip renderizado ni el WAV de voz/mezcla de v1; (b) no «maquillar» v1 (nuevo borde, nuevos subtítulos, otra velocidad) y llamarlo v2; (c) no borrar v1 para «hacer espacio» sin datos; (d) tras publicar, mirar en Facebook → Soporte si aparece riesgo de penalización de recomendación (Meta lo muestra ahí) y anotarlo en la bitácora.

## 5. GUION v2 (propuesta lista para `guion.json`; el LLM puede mejorar la redacción, no la estructura)

Tono: cercano, directo, sin jerga. Un solo enunciado por idea. Total ≈190 palabras. Verificar conteo real con `auditoria_qa` (D1).

| Beat | Titular (≤3 palabras) | Texto hablado | Dur. objetivo |
|---|---|---|---:|
| 01 | ¿TU CUENTA EN CERO? | «Te despiertas y tu cuenta de débito está en cero por un cobro que nunca hiciste.» | 4,4 s |
| 02 | (sin titular) | «Reclamas y el banco abre una investigación, pero mientras tanto, tu dinero no está.» | 5,0 s |
| 03 | DÉBITO VS CRÉDITO | «Con una tarjeta de crédito, ese mismo cobro suele quedar en disputa, y el dinero en juego es del banco, no tuyo.» | 6,2 s |
| 04 | (sin titular) | «Y hay más. Hoteles, autos de alquiler y gasolineras bloquean un depósito, y con débito te congelan saldo real por días.» | 6,5 s |
| 05 | SIN HISTORIAL | «Además, si solo usas débito, para el sistema financiero casi no existes, porque no construyes historial.» | 5,0 s |
| 06 | ¿EL ENEMIGO? | «Entonces, ¿el crédito es el enemigo? No. El error es usarlo como dinero extra.» | 5,0 s |
| 07 | EL ESCUDO | «Úsalo como escudo: paga solo lo que ya tienes en tu cuenta y liquida el total cada mes.» | 5,8 s |
| 08 | 1. SEPARA | «¿Sin crédito? Primero: separa una cuenta solo para gastos diarios y deja tus ahorros aparte.» | 5,0 s |
| 09 | 2. VIRTUAL | «Segundo: para comprar por internet usa una tarjeta virtual con límite bajo. Si la clonan, la borras en segundos.» | 5,6 s |
| 10 | 3. APAGA + ALERTA | «Tercero: apaga las compras online y en el extranjero cuando no las uses, y activa alertas por cada cobro.» | 5,6 s |
| 11 | ¿TE PASÓ? | «¿Te han hecho un cobro doble o te vaciaron la cuenta? Cuéntalo abajo, y mándaselo a quien paga todo con débito.» | 5,8 s |

Notas: `duracionMinSeg` de cada beat ≥ duración real de voz; `pausaPreSeg` 0,06–0,10, `pausaPostSeg` 0,25–0,40 (QA: pausa máxima ≤0,62 y media 0,37–0,47). El gancho debe quedar entre 3,2 y 6,9 s (regla `duracion_gancho`). Las palabras «pero/entonces» deben sumar ≥1,2 % (la propuesta tiene 3).

## 6. INGENIERÍA DE AUDIO v2

**Voz (A1).** Inspeccionar `scripts/tts_qwen3.py` y `libreria/audio/voces/narrador_principal.json` para ver qué se puede variar (referencia, semilla, velocidad, temperatura). Crear perfil `narrador_v2` con referencia/semilla distintas y ritmo 175–185 WPM; si el motor solo admite la voz actual, cambiar al menos semilla y ritmo y rehacer la prosodia (frases más cortas, acento en la palabra de pérdida: «cero», «investigación», «congelan»). Escuchar y descartar tomas con artefactos. Registrar el perfil en `guion.json → voz`.

**Música (A2).** Generar pista propia con un script tipo `scripts/generar_fondo_hielo.py` (nombre sugerido `fondo_tension_v1`, loop limpio). Estructura: Acto 1 (B01–B05) tonalidad menor, pulso grave de ≈100 BPM, sin melodía, sube 1–2 dB hacia B04; **corte a silencio de 0,3 s justo antes de la revelación de B03 y de B07**; Acto 2 (B06–B10) cambio a mayor ≈112 BPM con plucks cálidos; B11 desvanece y deja el último golpe para el loop. Registrar en `libreria/audio/catalogo.json` (`archivo`, `bpm`, `loop`, `volumenDb`). Nivel de mezcla: −20 a −17 dB bajo la voz; ducking `threshold 0.12`, `ratio ≥ 3`, `attack 30`, `release 250`; `fadeInSeg 0.2`, `fadeOutSeg 0.8`.

**SFX (A3).** Catálogo disponible (`libreria/audio/sfx/`, 38 archivos): `alerta_ping, glitch_error, succion_vacio, tictac_reloj, sello_goma, latido_grave, pagina_voltea, puerta_boveda, bomba_riser_hit, cierre_feliz, click_ui, clank_metal, hielo_crujir, whoosh_corto, whoosh_entrada, tachon_marcador, odometro_rodar, solari_flip, anillo_tintineo, sello_llenado, confeti_pop, llave_abrir, moneda_cae, pop_titulo, impacto_suave, barrido_papel, rasgado_ticket, succion_boveda, tecla_maquina`. Reglas: 3,5–6,5 SFX por beat y 37–66 SFX/min (QA); ≥50 % de beats con SFX en ≤0,25 s; **`bomba_riser_hit` solo en B03, B07 y B11**; no repetir el mismo SFX en dos beats seguidos; cada golpe visual cae en [−0,10 s, +0,03 s] del SFX; el último SFX del beat deja ≥0,2 s de aire antes del siguiente.

| Beat | SFX sugeridos (nombre @ progreso del beat) |
|---|---|
| 01 | alerta_ping @0.02 · glitch_error @0.50 (palabra «cero») · succion_vacio @0.62 |
| 02 | tictac_reloj @0.30 · sello_goma @0.55 («investigación») · latido_grave @0.82 |
| 03 | pagina_voltea @0.04 · sello_goma @0.36 («disputa») · puerta_boveda @0.52 («banco») · bomba_riser_hit @0.58 · cierre_feliz @0.86 |
| 04 | click_ui @0.04 · clank_metal @0.25 · clank_metal @0.45 (cada comercio) · hielo_crujir @0.68 («congelan») · whoosh_corto @0.95 |
| 05 | tachon_marcador @0.35 · odometro_rodar @0.55 · glitch_error @0.78 |
| 06 | pop_titulo @0.04 · tachon_marcador @0.52 («No») · whoosh_entrada @0.85 |
| 07 | anillo_tintineo @0.18 · sello_llenado @0.40 · bomba_riser_hit @0.58 («escudo») · confeti_pop @0.82 |
| 08 | solari_flip @0.10 · llave_abrir @0.45 · clank_metal @0.75 |
| 09 | click_ui @0.30 · tecla_maquina @0.52 · rasgado_ticket @0.80 («borras») |
| 10 | click_ui @0.25 · click_ui @0.45 · alerta_ping @0.75 |
| 11 | pop_titulo @0.05 · alerta_ping @0.30 · whoosh_corto @0.62 · bomba_riser_hit @0.78 · impacto_suave @0.95 |

Los niveles (`volumenDb`) arrancan en −9…−6 dB para golpes y −12…−9 dB para ambientales; ajustar con `mezcla_pro`. Los `pan` varían (−0,5…+0,5) sin repetir lado dos veces seguidas.

**Masterización (Q3).** `npm run mezcla:pro -- --proyecto=trampa_tarjeta_debito_v2 --publicar`: objetivo −14 LUFS, ≤ −1,5 dBTP. Verificar que la voz se entiende sin subtítulos con música a −18 dB y con el celular a volumen medio (la mayoría ve sin auriculares).

## 7. DIRECCIÓN VISUAL v2 (Papel 2D Cinético, 720×1280, 30 fps)

Zonas seguras (`reglas/ESTUDIO_PAPEL2D.md`): titular y 64–236 · bomba y 240–340 · héroe x 36–674, y 290–856 · subtítulos y 872–960 · prohibido y > 980 o x > 674. Tipografía principal ≥40 px, secundaria ≥26, etiquetas ≥24. Subtítulos karaoke siempre activos.

**Sistema (V1).** Acto 1 (B01–B05, pérdida): paleta `editorial_oscuro` con rojo alerta y amarillo; Acto 2 (B06–B07, giro): transición X1 a `editorial_crema`; Acto 3 (B08–B10, reglas): `fintech_vivo` (verdes y azules); B11: vuelve a oscuro para empatar con B01. Rotar transiciones X1–X6 y cámaras K1–K9 sin repetir dos seguidas. Titular solo en B01, B03, B06, B07 y reglas (B08–B10): el resto lleva palabra clave animada en subtítulo.

**Componentes.** Crear `utileria/componentesV2.js` (NO copiar `componentesDebito.js` recoloreado: la estructura debe verse distinta). Reutilizables de v1 solo como base de lógica: `crearNotifAlerta`, `crearTarjetaCredito`, `crearTarjetaVirtual`, `crearEscudo`, `crearAppMovil`, `crearCableCortado`, `crearAvionPapel`, `crearBurbujaComentario`, `crearMedidorScore`, `crearStickerRetencion`. Nuevos a crear: `crearCelularPOV` (celular grande con banner entrante y barra de saldo), `crearCalendarioTachado` (días que se tachan con lupa «INVESTIGACIÓN»), `crearPantallaDividida` (DÉBITO | CRÉDITO con saldos y sello), `crearBarraSaldoBloqueado` (saldo total con tramos «BLOQUEADO»), `crearSiluetaInvisible` (figura punteada ante una puerta de banco).

**Primer fotograma:** debe comunicar la pérdida sin cubiertas (usar entrada `X6_INICIAL` que no tape el fotograma 0). Nunca >2 s de plano estático; cada 2–3 s un cambio visual (corte, zoom, sello, contador).

## 8. DIRECCIÓN BEAT A BEAT (usar `node scripts/generar_esqueleto_beat.mjs --proyecto=trampa_tarjeta_debito_v2 --beat=beat_NN` y rellenar)

- **B01 (0–4,4 s).** Fondo oscuro. Fotograma 0: celular a x 360, y ≈520 con banner `COBRO −$1.200 · 03:14 AM` ya visible y pegatina `EJEMPLO`. Contador de saldo rueda `$1.850 → $0` sincronizado con «cero» (`tiempoPalabra(ANCLAS,1,'cero')`). Bomba: `$0` en rojo. Sacudida corta en el golpe. Salida: X1 rojo.
- **B02 (4,4–9,4 s).** `crearCalendarioTachado`: los días se tachan uno a uno mientras una lupa «INVESTIGACIÓN» barre; la tarjeta débito gris permanece con `$0`. Pegatina `SEMANAS` con tictac. Sin riser. Cámara K lenta hacia el calendario.
- **B03 (9,4–15,6 s).** `crearPantallaDividida`: izquierda DÉBITO (`$0`, rojo); derecha CRÉDITO (saldo intacto, sello `EN DISPUTA`). En «banco» la bóveda absorbe el cobro del lado derecho. Titular `DÉBITO VS CRÉDITO`. Aquí va el primer riser (revelación).
- **B04 (15,6–22,1 s).** Tres pegatinas (hotel, auto, gasolinera) caen una por una sobre `crearBarraSaldoBloqueado`; cada una tapa un tramo del saldo con candado. En «congelan» el tramo se cubre de hielo. Sin titular.
- **B05 (22,1–27,1 s, recortable).** `crearMedidorScore` con aguja atascada en «SIN SCORE» y silueta punteada frente a la puerta del banco. Si el video pasa de 68 s, eliminar este beat y su texto.
- **B06 (27,1–32,1 s).** Pattern interrupt: cambio a paleta clara. Tarjeta de crédito con etiqueta «ENEMIGO» que se tacha; aparece pegatina `DINERO EXTRA` tachada con rojo en «No». Titular `¿EL ENEMIGO?`.
- **B07 (32,1–37,9 s).** `crearEscudo` con check animado; flujo cuenta → tarjeta → `PAGO TOTAL` en el calendario (casilla marcada). Segundo riser en «escudo». Aquí el espectador piensa «a quién se lo envío»: dejar medio segundo de aire visual tras el golpe.
- **B08 (37,9–42,9 s).** Dos billeteras: `AHORROS` (candado) y `GASTOS` (conectada a la tarjeta); `crearCableCortado` corta el enlace de ahorros. Titular `1. SEPARA`.
- **B09 (42,9–48,5 s).** `crearTarjetaVirtual`: CVV rueda, etiqueta `LÍMITE BAJO`; en «borras» el botón `BORRAR ✕` se pulsa y la tarjeta se disuelve en confeti. Titular `2. VIRTUAL`.
- **B10 (48,5–54,1 s).** `crearAppMovil`: toggles de compras online y extranjero pasan a rojo (apagado), alertas a verde; notificación `COBRO` emerge. Titular `3. APAGA + ALERTA`.
- **B11 (54,1–59,9 s).** Dos `crearBurbujaComentario` aparecen (ejemplos ficticios etiquetados como tales), `crearAvionPapel` vuela hacia un avatar «AMIGO». En los últimos 0,5 s la escena vuelve a la composición exacta del fotograma 0 de B01 (loop). Último SFX corto, sin cola larga.

Cada beat: ancla golpes visuales a `ANCLAS.beat_NN.sfx`; una idea por beat; máximo 3 textos principales; contraste fuerte. Tras cada acto (B01–B05, B06–B07, B08–B11) correr `npm run ver:beats -- --proyecto=trampa_tarjeta_debito_v2 --beats=A..B` y abrir `salida/trampa_tarjeta_debito_v2/ver_beats.png` para corregir solapes y márgenes.

## 9. CHECKLISTS

**Q1 (técnico):** ☐ `npm run pre:vuelo` verde · ☐ `node scripts/auditoria_qa.mjs --proyecto=trampa_tarjeta_debito_v2` revisada (las alertas de duración total y palabras totales son esperadas, ver D2) · ☐ pausa máxima ≤0,62 s · ☐ SFX/min 37–66 · ☐ ≥50 % de cortes con SFX · ☐ conectores ≥1,2 % · ☐ sin `Math.random/Date.now`.

**D2 (excepciones QA documentadas):** `duracion_total` (136–177 s) y `palabras_totales` (436–559) fallarán a propósito por H3. Anotar en la bitácora que es intencional y NO alargar el video para satisfacerlas. `ritmo_wpm` (175–208) sí debe pasar. Decidir si se añade una frase de cierre que cumpla el regex `felicidades|ya puedes` (solo si suena natural; si no, aceptar la alerta).

**Q5 (originalidad, todo debe cumplirse):** ☐ comparar guiones de v1 y v2 con ventanas de 5 palabras: <10 % de coincidencia · ☐ voz y música con archivos y perfiles distintos · ☐ ≥70 % de combinaciones SFX/posición distintas · ☐ fotogramas 0, 25 %, 50 % y 75 % visualmente distintos (otra paleta, otro héroe) · ☐ duración distinta en >30 % · ☐ título, caption y hashtags distintos · ☐ no se reutilizó ningún clip/audio renderizado de v1.

**P1 (publicación):** caption de 1–2 líneas con la pérdida concreta y una pregunta real; aclarar «Información general: varía según tu banco y país»; 3–5 hashtags distintos de v1; elegir como miniatura el fotograma de la notificación; subir como video nuevo, sin editar ni borrar v1; esperar a que v1 termine su prueba de distribución (≥72 h) antes de publicar para no competir entre sí y poder comparar limpio; tras subir, revisar Soporte → riesgo de penalización.

**P2 (medición, comparar contra la tabla de §2):** a 3 h, 24 h y 72 h registrar vistas, reproducciones de 3 s (%), tiempo promedio / duración (%), compartidos por 1.000 vistas, seguidores nuevos, % de espectadores que llegan al CTA. **Metas de trabajo (hipótesis, no promesas):** 3 s ≥ 50 %; tiempo promedio ≥ 45 % de la duración (≈28 s); compartidos ≥ 0,4 %; ≥1 seguidor nuevo por cada 500 vistas. Si el gancho sigue <45 %, iterar solo B01 en un tercer video (no tocar el resto); si la retención media cae en B05–B06, recortar; si no mejora nada, la causa probable es el tema/ángulo, no la forma.

## 10. PREGUNTAS ABIERTAS PARA JEAN (no bloquean; asumir por defecto lo indicado)

1. ¿Prefieres que v2 mencione un país concreto? *Por defecto: no (neutro).*
2. ¿Se publicará v2 en otra página o en la misma? *Por defecto: la misma, ≥72 h después de v1.*
3. ¿Hay otras plataformas (TikTok, Shorts, Instagram) donde v1 rindió distinto? Ese dato cambiaría H1–H3. *Por defecto: solo Facebook.*

## 11. BITÁCORA (más reciente arriba; la rellena el script y cada modelo)

<!-- BITACORA:INICIO -->
- 2026-12-03 15:25 · **P1** · hecha · Paquete de publicacion listo en proyectos/trampa_tarjeta_debito_v2/PAQUETE_PUBLICACION.md + miniatura_fotograma0.png. Listo para subir tras >=72 h desde v1; siguiente paso manual: P2.
- 2026-12-03 15:25 · **Q5** · hecha · Originalidad vs v1 verificada: 0% coincidencia 5-palabras, voz/musica distintas (narrador_v2 + fondo_tension_v1), 85.4% SFX/posiciones distintos, duracion -50.1% (65.93 s vs 132 s), paleta/heroe/titulo/hashtags distintos.
- 2026-12-03 15:25 · **Q4** · hecha · Render final listo: salida/trampa_tarjeta_debito_v2/trampa_tarjeta_debito_v2.mp4 (65.93 s, 1978 frames, 16.10 MB). Comprobados miniatura_fotograma0.png y loop_ultimo_fotograma.png: empate exacto sin cubiertas.
- 2026-12-03 15:21 · **Q4** · en_progreso · Renderizando video final MP4 con render_video.mjs.
- 2026-12-03 15:21 · **Q3** · hecha · mezcla_pro --publicar OK: -14.2 LUFS, -1.8 dBTP, LRA 1.8 LU (sha256 4db472771879ae1c).
- 2026-12-03 15:21 · **Q2** · hecha · Revisados beats 1..5 y 6..11 con ver_beats.png: corregido bug de comillas en FUENTE_MONO/FUENTE y margenes de B01/B02; recaptura 1..5 y 6..11 sin solapes ni recortes.
- 2026-12-03 15:21 · **Q1** · hecha · pre:vuelo OK (0 errores) y auditoria_qa OK en todas las puertas tecnicas (182.9 WPM, pausa max 0.46 s, gancho 4.2 s, 43.7 SFX/min, 100% cortes con SFX, conectores 1.49%); solo 3 excepciones documentadas en D2.
- 2026-12-03 15:19 · **Q3** · en_progreso · Ejecutando mezcla_pro --publicar (-14 LUFS, <= -1.5 dBTP).
- 2026-12-03 15:17 · **Q2** · en_progreso · Capturando Acto 1 (beats 1..5) con ver_beats.
- 2026-12-03 15:17 · **Q1** · en_progreso · Corriendo pre-vuelo y auditoria_qa.
- 2026-12-03 15:17 · **B11** · hecha · Implementado B11 en Papel 2D v2 con sincronia a anclasPalabras y rotacion X1-X6.
- 2026-12-03 15:17 · **B10** · hecha · Implementado B10 en Papel 2D v2 con sincronia a anclasPalabras y rotacion X1-X6.
- 2026-12-03 15:17 · **B09** · hecha · Implementado B09 en Papel 2D v2 con sincronia a anclasPalabras y rotacion X1-X6.
- 2026-12-03 15:17 · **B08** · hecha · Implementado B08 en Papel 2D v2 con sincronia a anclasPalabras y rotacion X1-X6.
- 2026-12-03 15:17 · **B07** · hecha · Implementado B07 en Papel 2D v2 con sincronia a anclasPalabras y rotacion X1-X6.
- 2026-12-03 15:17 · **B06** · hecha · Implementado B06 en Papel 2D v2 con sincronia a anclasPalabras y rotacion X1-X6.
- 2026-12-03 15:17 · **B05** · hecha · Implementado B05 en Papel 2D v2 con sincronia a anclasPalabras y rotacion X1-X6.
- 2026-12-03 15:17 · **B04** · hecha · Implementado B04 en Papel 2D v2 con sincronia a anclasPalabras y rotacion X1-X6.
- 2026-12-03 15:17 · **B03** · hecha · Implementado B03 en Papel 2D v2 con sincronia a anclasPalabras y rotacion X1-X6.
- 2026-12-03 15:17 · **B02** · hecha · Implementado B02 en Papel 2D v2 con sincronia a anclasPalabras y rotacion X1-X6.
- 2026-12-03 15:17 · **B01** · hecha · Implementado B01 en Papel 2D v2 con sincronia a anclasPalabras y rotacion X1-X6.
- 2026-12-03 15:17 · **A4** · hecha · Generado audio narrador_v2 (11 beats, 65.93 s, ~194 WPM, mezcla -14.7 LUFS), anclasPalabras.js y proyecto.json sincronizado.
- 2026-12-03 15:04 · **V1** · hecha · Creado sistema visual v2 (PALETA_V2 por actos y utileria/componentesV2.js con 10 componentes originales y regla del primer fotograma).
- 2026-12-03 15:04 · **V1** · en_progreso · Creando sistema visual v2 (PALETA_V2 y utileria/componentesV2.js) mientras termina A4.
- 2026-12-03 15:01 · **A4** · en_progreso · Ejecutando generar_audio.mjs y generar_anclas_palabras.mjs para trampa_tarjeta_debito_v2.
- 2026-12-03 15:01 · **A3** · hecha · Mapa de 48 SFX en guion.json (~48 SFX/min), risers solo en B03/B07/B11, 0 repeticiones consecutivas, pan alternado, 100% beats con SFX <=0.25 s.
- 2026-12-03 15:01 · **A2** · hecha · Creado scripts/generar_fondo_tension.py y generado libreria/audio/musica/fondo_tension_v1.wav (62 s, Dm 100 BPM -> F 112 BPM, cortes silencio 0.30 s, bolsillo vocal M/S); registrado en catalogo.json.
- 2026-12-03 15:01 · **A1** · hecha · Creado perfil narrador_v2 (libreria/audio/voces/narrador_v2.wav/.json, -1.8 st, tempo 1.10x, presencia 3.2 kHz) y registrado en catalogo.json.
- 2026-12-03 15:01 · **D2** · hecha · Excepciones QA documentadas: duracion_total (~60s vs 136-177s) y palabras_totales (201 vs 436-559) son intencionales por H3; cierre usa pregunta genuina sin formula 'felicidades/ya puedes'.
- 2026-12-03 15:01 · **D1** · hecha · Escrito guion.json v2 (11 beats, 201 palabras, 0% coincidencia 5-palabras vs v1, afirmaciones neutras MX/US/CO/EC/PE/AR, conectores 2.49%).
- 2026-12-03 14:58 · **D1** · en_progreso · Verificando hechos y redactando guion.json v2 con <10% solapamiento con v1.
- 2026-12-03 14:58 · **G0.3** · hecha · Inspeccionado v1 beats 1..2 con ver_beats.png: beat 1 abre lento (tarjeta naranja generica en fondo durazno,  llega tarde y se congela al final); en seg 7 beat 2 reinicia misma paleta/tarjeta con  (rompe continuidad), arranca explicacion abstracta (FALSA SEGURIDAD) y apila elementos solapados.
- 2026-12-03 14:57 · **G0.3** · en_progreso · Inspeccionando v1 beats 1..2 (0:00-0:14) con ver_beats.
- 2026-12-03 14:57 · **G0.2** · hecha · Creados index.html, proyecto.json (11 beats, id y titulo nuevos), proyecto.js y carpetas beats/ y utileria/.
- 2026-12-03 14:57 · **G0.2** · en_progreso · Inspeccionando v1 para clonar estructura limpia en v2
- 2026-12-03 14:57 · **G0.1** · hecha · Leidos AGENTS.md, APRENDIZAJES.md y ESTUDIO_PAPEL2D.md; pre:vuelo OK (0 errores, solo avisos esperados).
- 2026-12-03 14:56 · **G0.1** · en_progreso · Iniciando lectura de contexto obligatorio y pre-vuelo
- 2026-12-03 · **P0** · hecha · Diagnóstico de métricas de v1 (capturas de Facebook) y redacción de este plan; carpeta v2 creada solo con este archivo (aún sin proyecto.json, beats ni guion). Siguiente: G0.1.

## 12. NOTAS DE TRASPASO (añade 3–5 líneas al cerrar cada sesión)

- 2026-12-03 · Claude (chat): v1 intacto. `proyectos/trampa_tarjeta_debito_v2/` contiene solo este plan; G0.2 debe clonar la estructura de v1 (`index.html`, `proyecto.js`, `proyecto.json`, `guion.json`, `beats/`, `utileria/`), cambiar `id`/`titulo`/`descripcion`/`duracionSeg` en `proyecto.json`, vaciar `beats/` y regenerar esqueletos. Los datos de v1 salen de las capturas de Facebook; el análisis visual de 0:00–0:08 de v1 aún no se hizo (G0.3).
- 2026-12-03 · Antigravity: Producción completa terminada hasta P1 (28/30 tareas hechas; v1 intacto). Video final en `salida/trampa_tarjeta_debito_v2/trampa_tarjeta_debito_v2.mp4` (65.93 s, 182.9 WPM, −14.2 LUFS, −1.8 dBTP) con voz propia `narrador_v2`, música original `fondo_tension_v1.wav`, 11 beats Papel 2D v2 revisados con `ver_beats.png`, 0 % coincidencia de 5 palabras con v1 y loop exacto verificado. Paquete de publicación y plantilla P2 en `proyectos/trampa_tarjeta_debito_v2/PAQUETE_PUBLICACION.md` + `miniatura_fotograma0.png`; solo quedan `P2` (medición post-publicación a 3/24/72 h) y `S1` (opcional).
