# Dirección de arte v2 — `dinero_banco_fallecido`

**Nombre del concepto:** **TURNO** — neo-brutalismo fintech en papel recortado.
**Estado:** reemplaza el "Concepto visual" y la tabla de intención por beat de `plan_beats.md`. Se conservan el guion, el audio, la duración, la paleta de marca y las reglas de calidad.

## Por qué cambiar (diagnóstico de la v1, visto en `beats/beat_01_preview.png`)

1. Fondo gris-beige apagado y una "plataforma" circular que no aporta nada: parece plantilla.
2. Todo es pequeño: personajes y tarjeta ocupan el centro y sobran 40 % de vacío arriba y abajo. En un short, el protagonista tiene que llenar el cuadro.
3. Texto pisado en la tarjeta (`BANCO PICHINCHA` choca con `CUENTA DE AHORROS`) y etiquetas ilegibles sobre las cabezas.
4. Sin jerarquía: el saldo, el candado, los papeles y la fila de cobro pesan igual.
5. El 3D toon genérico no comunica "banco"; lo que SÍ es reconocible es la UI de una app bancaria y la **fila de turnos** de la agencia.
6. La paleta corporativa del banco (amarillo y azul) usada como paleta general resulta fría y poco atractiva: no sostiene la retención. Pasa a ser solo la de la tarjeta.

## Idea central: la fila de turnos

El guion arranca con "tu familia no siempre es la primera en cobrar". Lo traducimos en un objeto que todos conocen: **el ticket de turno del banco**. Hilo conductor visual de los 27 beats:

- Beat 1: sale un ticket "TU TURNO" y pasan primero otros: **1 DEUDAS · 2 IMPUESTO · 3 FAMILIA**.
- Beat 11: se paga primero el turno 1 (el saldo baja en un odómetro).
- Beats 12–16: aparece un turno misterioso al final de la fila que se come el saldo: **ESTADO** (bóveda **violeta**).
- Beats 17–21: los 5 pasos son tickets numerados 1/5 … 5/5 que se sellan.
- Beat 27: el último ticket se rompe y cierra con el aviso legal.

## Paleta v2.1 — diseñada para retención (REEMPLAZA a la paleta anterior)

**Decisión del autor:** el amarillo y el azul de Banco Pichincha son SOLO para representar la tarjeta de cuenta. La paleta general del video es otra, pensada para llamar la atención y sostener la retención. Una pieza de marca (la tarjeta, con su logo real) sobre fondos de otro color resalta como objeto protagonista.

**Fondos pastel vivos que cambian por acto** (cada cambio es una interrupción de patrón cada ~20–30 s; el brillo medio se mantiene en 0.55–0.75):

| Acto | Beats | Fondo | Valor orientativo |
|---|---|---|---|
| 1. Gancho y bloqueo | 1–7 | Durazno vivo | `#FFC9A8` |
| 2. Trámites | 8–11 | Lila | `#CDBEFF` |
| 3. El giro del Estado | 12–16 | Menta | `#A8EBCB` |
| 4. Los 5 pasos | 17–21 | Cielo | `#A9D8FF` |
| 5. Otros países | 22–25 | Rosa chicle | `#FFB3C7` |
| 6. Cierre | 26–27 | Vuelve al durazno del gancho | `#FFC9A8` |

**Acentos con significado fijo** (alto croma, siempre con contorno de tinta):

| Rol | Valor | Significa |
|---|---|---|
| Verde billete | `#19D46B` | DINERO (billetes de dólar, saldo, odrómetro). El verde se entiende en todo el mundo y Ecuador usa el dólar |
| Violeta eléctrico | `#5B2EFF` | ESTADO / lo desconocido. El ticket IMPUESTO ya sale violeta en el beat 1 para anticipar al ESTADO del beat 16 |
| Rojo coral | `#FF3B30` | PELIGRO: bloqueo, deudas, PROHIBIDO (≤ 8 % del cuadro) |
| Naranja ámbar | `#FF9F1C` | FAMILIA / calidez (turno 3, siluetas, firmas) |
| Tinta azul-negra | `#14121F` | contornos de 5 px, sombras duras, texto |
| Blanco | `#FFFFFF` | documentos, tickets, chips de bancos |

**La tarjeta de cuenta** es la única pieza en colores de marca: amarillo `#FFDD00` y azul marino `#0F265C` con el logo real de Pichincha. Los demás bancos van en chips blancos con su propio logo.

Reglas: máximo 2 acentos por plano (más la tarjeta si aparece); un fondo por acto, nunca degradados grises; medir el brillo medio de cada beat y mantenerlo en 0.55–0.75 (nunca 0.40–0.50), oscureciendo el fondo un paso si hace falta; contraste de tinta siempre alto en texto y contornos.

## Lenguaje gráfico

- **Bloques de color a sangre** (fondo pastel del acto más planos de color con bordes duros, ángulos de 6–10°) en vez de escenario 3D. Fondo con grano de papel al 5 % y trama de puntos (halftone) muy suave.
- **Stickers recortados:** todo objeto lleva contorno de tinta de 5 px y **sombra dura desplazada** (8 px abajo-derecha, tinta al 100 %, sin desenfoque).
- **Escala heroica:** el objeto protagonista ocupa 60–80 % del ancho útil. Prohibido el vacío > 25 % del cuadro sin función.
- **Tipografía:** titular HUD en el tercio superior, sans negra ultra gruesa, MAYÚSCULAS, máx. 2 líneas, con la **palabra bomba** en un bloque de color que entra con rebote (verde si es dinero, violeta si es Estado, rojo coral si es peligro, ámbar si es familia). Cifras en la misma familia, extra negra. Números de turno en monoespaciada.
- **Una sola palabra/cifra "bomba" por beat** con animación cinética (golpe de escala 1.25 → 1 con rebote, 6–8 frames).
- **Tono respetuoso:** es un tema de duelo. Nada de calaveras, ataúdes ni humor negro. Don Carlos se representa con un retrato enmarcado con moño negro, tratado con calidez.

## Componentes a construir (utilería reutilizable)

1. `tarjetaCuenta` v2 (la única pieza en amarillo/azul de Pichincha): tarjeta tipo app, 78 % del ancho; encabezado con el **logo real** (`assets/logos/pichincha.svg`), retrato/avatar, "Cuenta de ahorros", saldo con odómetro. Rejilla estricta: ningún texto puede solapar a otro.
2. `ticketTurno`: ticket con muesca, número gigante y rótulo: 1 DEUDAS (rojo coral), 2 IMPUESTO (violeta), 3 FAMILIA (naranja ámbar), ESTADO (violeta intenso).
3. `sello`: sello de goma que cae con rebote y deja marca (POSESIÓN EFECTIVA, HERENCIA, POD, PROHIBIDO).
4. `bovedaEstado`: bóveda **violeta eléctrico** con letrero y rueda; anima apertura, succión y cierre.
5. `familiaRecortes`: 3–4 siluetas de papel (sin rostro, formas redondeadas), cada una de 35–45 % del alto del cuadro en planos medios.
6. `billetes`: fajos y billetes verdes de dólar (`#19D46B`) con "$" y contorno de tinta, apilables y con rebote; pueden convivir con algún disco-moneda, pero el verde es el color del dinero.
7. `documentoSticker`: hoja con 3 líneas de texto falsas, esquina doblada y firma animada.
8. `chipBanco`: píldora blanca con el logo real y nombre en texto.
9. `mapaPuntos`: Latinoamérica y EE. UU. en puntos, con pines que caen.

## Cámara y movimiento

- Cámara casi ortográfica 2.5D con **parallax por capas** (fondo, bloque, objeto, primer plano) y deriva constante; un dolly o rotación de ±4° por beat.
- Cada beat usa **3 escalas**: plano general (0–25 %), plano medio con la acción (25–80 %), primerísimo plano en la cifra o el sello (80–100 %).
- Estructura de beat: **entrada** (0–0.35 s) → **acción sincronizada con la palabra clave** → **mantenimiento con deriva** → **salida** en transición. Ningún plano estático > 1.5 s.
- **Transiciones** (rotar, no repetir seguidas): rasgado de ticket, barrido de bloque de color, sello que cubre la pantalla, pasar de página, cortinilla de bóveda.
- Sincronía con SFX: cada sello = `impacto_suave`/`sello_llenado` en el frame de contacto; bloqueo = `alerta_ping` + `clank_metal`; monedas = `anillo_tintineo`.

## Dirección por beat

| Beat | Imagen principal | Palabra bomba |
|---|---|---|
| 01 | Dispensador de turnos escupe "TU TURNO"; detrás, saldo gigante; pasan los turnos 1 DEUDAS y 2 IMPUESTO antes que el 3 FAMILIA | COBRAR |
| 02 | Fachada del banco levanta las manos "NO"; la sombra de una bóveda azul asoma con un "?" | ALGUIEN MÁS |
| 03 | Tarjeta de cuenta sube; logo Pichincha; odómetro 0 → 12.000; sello "EJEMPLO FICTICIO" | $12.000 |
| 04 | Cajero automático de papel; mano mete la tarjeta; teclea PIN | CLAVE |
| 05 | Pantalla del cajero se pone roja, candado azul cae, saldo congelado con escarcha | BLOQUEADA |
| 06 | Tarjeta se corta en porciones iguales; sello "HERENCIA" | DE TODOS |
| 07 | Tres fichas (hijo, cónyuge, hermano) con "?"; llega el sello "HEREDERO" solo con papeles | HEREDERO |
| 08 | Tres documentos vuelan a una carpeta; barra "hasta $1.500" verde | UNA CARTA |
| 09 | La barra rebasa la línea de $1.500; notario con sello gigante | POSESIÓN EFECTIVA |
| 10 | Pantalla dividida: logo Pichincha (barra a 1.500) vs logo Guayaquil (barra a 500) | SU LÍMITE |
| 11 | Agencia; odómetro baja: −deudas, −impuesto; ticket 1 DEUDAS se paga primero | PRIMERO |
| 12 | Cuenta cubierta de polvo y telarañas, calendario amarillento; banco con gota de sudor | ¿SE LO QUEDA? |
| 13 | Sello rojo PROHIBIDO sobre el banco; mazo de ley aparta bolsa de "utilidades" | NO PUEDE |
| 14 | Hojas del calendario volando; la tarjeta se vuelve fantasma | AÑOS |
| 15 | Dos relojes de arena: 5 AÑOS (saldo chico) y 10 AÑOS (saldo grande) | 5 / 10 |
| 16 | El saldo viaja en arco y la bóveda ESTADO lo succiona y cierra; la familia mira | ESTADO |
| 17 | Ticket 1/5: partida de defunción con sello del Registro Civil | 1 |
| 18 | Ticket 2/5: lupa recorre logos de bancos; sale "certificación de saldos" | 2 |
| 19 | Ticket 3/5: tres manos firman la misma carta | 3 |
| 20 | Ticket 4/5: notario sella; marca de $1.500 | 4 |
| 21 | Ticket 5/5: reloj de arena; "pocos días" vs "meses" | PACIENCIA |
| 22 | Pin México; chips BBVA · Banorte · Banamex con casilla "beneficiarios" marcándose | BENEFICIARIOS |
| 23 | El beneficiario cobra directo; mazo tachado ("sin juicio"); lupa CONDUSEF | SIN JUICIO |
| 24 | Pin EE. UU.; sello POD; certificado + ID → dinero al beneficiario | POD |
| 25 | Mapa de puntos de Latinoamérica; barra de búsqueda escribe "fallecimiento del titular" | TU BANCO |
| 26 | Una mano entrega la lista de bancos con logos a la familia; corazón discreto | UNA LISTA |
| 27 | Ticket final se rasga; aviso "Informativo · Consulta a un notario o abogado"; CTA compartir; "Marcas de sus respectivos dueños" | COMPARTE |

## Control de calidad creativo (obligatorio)

1. Tras cada tanda de beats, generar los previews y **mirarlos** (modelo con visión): ningún texto solapado, ningún elemento fuera de la zona segura, objeto protagonista ≥ 60 % del ancho.
2. Verificar legibilidad a tamaño de teléfono (reducir el preview al 40 % y confirmar que se lee el titular y la cifra).
3. Revisar que cada beat tenga una acción visible en el frame de la palabra clave.
4. Mantener las reglas técnicas: sin `Date.now()`, `performance.now()` ni `Math.random()`; Fórmula Stupy Doo ≥ 85/100; los textos del guion no se cambian.
5. Los logos solo se muestran sin alterarlos, desde `assets/logos/`.

## Sobre las skills de HyperFrames

Consultarlas como fuente de recetas de movimiento (timelines, easings, texto cinético, transiciones) y portar lo útil a `capas2d`/utilería del motor actual. No cambiar la tubería de render de VIDEOCODE salvo que se demuestre con un preview que mejora el resultado sin romper `render_video.mjs`.
