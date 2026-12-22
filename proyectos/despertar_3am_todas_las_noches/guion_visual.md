# Guion Visual Cinematográfico — `despertar_3am_todas_las_noches`

> **Dirección de arte:** *"Nocturno Cinematográfico → Amanecer Sereno"* (Papel 2D Cinético v2 con `componerEscenaCine`, `acabado2d.js`, `camara2d.js`, `acting2d.js`, `vfx2d.js`, `escenariosCine.js` y `propsEstudio.js`).  
> **Protagonista constante (*raccord*):** adulto `casual` (playera pijama `#3A6B8C`, pantalón `#222836`, cabello corto `#231A16`, piel `#F0BD99`).  
> **Regla de oro:** cero síndrome *See-Say* (sin `titular + bomba` repetitivos en beats narrativos); solo texto diegético real (`03:00`, `03:01`, `03:15`, `QUEDAN 3 H 45 M`, reloj de pared y etiquetas de gráfica con contraste WCAG ≥ 4.5:1).  
> **Arco cromático y look de estudio:**
> - **Acto I (Beats 01–05):** `nocturno_cine` → `tecnico_preciso` → `alerta_critica` (`noir_vibrante` / `kurzgesagt_vivo`).
> - **Acto II (Beats 06–10):** `pasado_memoria` → `nocturno_cine` → `alerta_critica` (`editorial_revista` / `noir_vibrante`).
> - **Acto III (Beats 11–16):** `cotidiano_calido` → `alivio_solucion` (`cine_dorado` con `rayosLuz: true`).

---

## Mapa de Beats y Micro-Planos (Prueba del Mudo)

| Beat | Modo | Emoción / Look | Micro-planos (corte seco) | Cámara | Prueba del mudo |
|---|---|---|---|---|---|
| **01** | `narrativo` | `nocturno_cine` / `noir_vibrante` | **PG** habitación 3 AM con despertador `03:00` → **PD** ojo abriéndose y reloj pasando a `03:01` con mano hacia el celular | `dolly` → `pushIn` + sacudida sutil | Despierta solo en cuarto oscuro a las 3 AM y estira la mano al celular brillante. |
| **02** | `narrativo` | `tension_urbana` / `editorial_revista` | **PM** protagonista en la cama mirando colchón/cabeza con nubes de estrés tachadas → **PD** reloj biológico interno latiendo dentro del pecho | `tracking` → `dollyZoom` | No es el colchón ni el estrés de afuera: se enciende un reloj interno en el cuerpo. |
| **03** | `infografico` | `tecnico_preciso` / `kurzgesagt_vivo` | **PG** gráfica de ciclos de 90 min en panel editorial cel-shaded → **PD** zoom a la franja `2–4 AM` donde la curva sube a sueño ligero | `dolly` → `pushIn` | La onda del sueño baja y sube cada 90 min; de 2 a 4 AM toca la zona ligera. |
| **04** | `hibrido` | `cotidiano_calido` → `alerta_critica` | **PM** cocina nocturna con plato de dona/azúcar y copa de vino → **PD** curva de glucosa subiendo y desplomándose con alerta | `revealVertical` → `holandes` | Cena dulce o vino antes de dormir provoca un pico seguido de un bajón nocturno. |
| **05** | `infografico` | `alerta_critica` / `noir_vibrante` | **PG** barras cel-shaded de `CORTISOL` y `ADRENALINA` disparándose → **PR** protagonista sentado en la cama con ojos muy abiertos | `holandes` → `pushIn` + sacudida | Dos hormonas suben de golpe y lo despiertan de inmediato en la cama. |
| **06** | `hibrido` | `pasado_memoria` / `editorial_revista` | **PM** balanza cel-shaded `3:00 AM` (mente acelerada) vs `4:00 AM` (esperando el alba) con protagonista pensativo en tercio izq. | `dolly` → `pushIn` | Comparación clara entre despertar acelerado a las 3 AM o quieto a las 4 AM. |
| **07** | `hibrido` | `nocturno_cine` / `noir_vibrante` | **PG** habitación oscura con ventana y cielo pre-alba → **PD** curva ascendente de cortisol desde `3:00 AM` hasta `5:00 AM` | `tracking` → `dolly` | El reloj biológico ya empieza a subir cortisol antes de que salga el sol. |
| **08** | `narrativo` | `alerta_critica` / `noir_vibrante` | **OTS** hombro en primer plano mirando el smartphone que estalla luz azul (`03:02`) → **PD** rostro bañado en luz cian con cronómetro `00:02` | `ots` → `dollyZoom` + sacudida | En 2 segundos agarra el celular y la pantalla azul le golpea la cara en lo oscuro. |
| **09** | `hibrido` | `nocturno_cine` / `noir_vibrante` | **PM** haz de luz azul del teléfono golpeando ojo/silueta cerebral (melatonina cayendo) → **PR** globo diegético `"QUEDAN 3 H 45 M"` y gesto de angustia | `pushIn` → `holandes` | La luz engaña al cerebro como sol y las cuentas mentales disparan alerta. |
| **10** | `narrativo` | `tension_urbana` / `noir_vibrante` | **PG** plano inclinado en habitación: protagonista mirando el techo mientras la manecilla avanza → **PD** tensión visual entre cama y nube de angustia | `holandes` → `camaraEnMano` | Se queda quieto mirando el techo con la mente tensa mientras pasan los minutos. |
| **11** | `narrativo` | `alivio_solucion` / `cine_dorado` | **PM** habitación con luz cálida de prueba: mano girando el despertador contra la pared → **PG** celular boca abajo sobre escritorio lejos de la cama | `tracking` → `dolly` | Acción física doble: voltea el reloj hacia la pared y aleja el teléfono de la cama. |
| **12** | `narrativo` | `cotidiano_calido` / `cine_dorado` | **PG** cocina cálida con reloj de pared marcando 3 h antes → **PD** plato equilibrado (proteína + fibra) sustituyendo el azúcar nocturno | `revealVertical` → `pushIn` | Cena nutritiva temprano y fuera el dulce de la noche. |
| **13** | `hibrido` | `calle_atardecer` → `alerta_critica` | **PM** mesa nocturna con copa de vino y sueño cayendo rápido → **PD** la misma copa parte la noche en alarma roja y despierta al protagonista | `dolly` → `holandes` + sacudida | El alcohol relaja primero, pero a mitad de la madrugada rompe el descanso. |
| **14** | `narrativo` | `cotidiano_calido` / `cine_dorado` | **PG** protagonista saliendo tranquilo hacia rincón de lectura con lámpara ámbar tenue → **PM** sentado en sillón leyendo libro de papel | `tracking` → `pushIn` | Al no dormir tras 20 min, se levanta a luz tenue y lee papel hasta sentir sueño. |
| **15** | `infografico` | `alivio_solucion` / `cine_dorado` | **PG** habitación al amanecer dorado con 3 bloques editoriales escalonados (`GLUCOSA ESTABLE`, `SIN PANTALLA`, `CAMA = SUEÑO`) + check animado | `dolly` → `pushIn` | Tres hábitos simples encendidos uno a uno con luz de mañana y calma. |
| **16** | `narrativo` | `alivio_solucion` / `cine_dorado` | **PG** misma habitación del Beat 01 ahora bañada en rayos dorados del amanecer, protagonista descansado → **PM** gesto amable enviando el video desde celular cálido | `dolly` → `pushIn` | Cierre circular: la noche de estrés se convierte en descanso tranquilo y compartir. |

## Transiciones entre beats
- **Beat 01:** `entra: null` (portada frame 0 limpia al 100%) → `sale: { tipo: 'X7', color: '#2B4C7E' }`.
- **Cambio de Acto I → II (Beat 05 → 06):** `X8` diagonal editorial (`#1A2639` / `#F2A93B`).
- **Cambio de Acto II → III (Beat 10 → 11):** `X7` *light leak* cálido dorado (`#FFD27D`) marcando el giro hacia la solución.
- **Resto de beats:** alternancia sutil de `X7`, `X8`, `X3`, `X1` y `false` (corte seco dentro de la misma habitación para continuidad).
