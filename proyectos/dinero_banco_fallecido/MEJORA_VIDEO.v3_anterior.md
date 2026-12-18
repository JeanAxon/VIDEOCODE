# MEJORA_VIDEO — `dinero_banco_fallecido`

> Guía para un agente IA. Objetivo: llevar el short «¿Qué pasa con tu dinero del banco cuando mueres?» de su estado actual (estilo mezclado, 23 de 27 beats casi estáticos, varios errores de dibujo y de sincronía) a un video donde **cada beat se ve, se mueve y suena coordinado**.
> Redactado el 2026-12-01 a partir de leer el código de los 27 beats, `utileria/`, `guion.json`, `audio_tiempos.json`, `qa_resultados.json` y `metricas_contacto_v2.json`.
> **Limitación del diagnóstico:** quien lo redactó NO pudo abrir los PNG de `salida/` (superan 1 MB). Todo lo de abajo sale de código y métricas. Tu primer trabajo (Fase 0) es **mirar los fotogramas con visión** y confirmar o corregir cada hallazgo antes de editar.

---

## 0. Reglas inamovibles (léelas antes de tocar nada)

1. **No cambies el texto de `guion.json`** (campo `texto`) ni regeneres audio. La voz, la mezcla y las duraciones reales (`salida/dinero_banco_fallecido/audio_tiempos.json`) son la verdad. La imagen se adapta al audio, nunca al revés.
2. Todo código, variables, comentarios y rutas **en español** (regla de `AGENTS.md`).
3. **Determinismo total:** prohibido `Math.random()`, `Date.now()`, `performance.now()`. Cada `render(p)` debe ser una función pura del progreso `p ∈ [0,1]` del beat (el render salta de fotograma en fotograma; no puede depender del fotograma anterior).
4. No modifiques `motor/`, `libreria/` ni otros proyectos. Todo cambio va en `proyectos/dinero_banco_fallecido/` (`beats/`, `utileria/`, este archivo).
5. Antes de empezar: `node scripts/snapshots.mjs crear --proyecto=dinero_banco_fallecido --etiqueta=antes_mejora_v3`.
6. Lee, en este orden: `AGENTS.md` → `proyectos/dinero_banco_fallecido/direccion_arte_v2.md` (concepto TURNO y paleta v2.1, **vigente**) → `fuentes.md` (rigor legal) → `utileria/papel2d.js` (el sistema que vas a usar). Para editar un beat usa `node scripts/contexto_beat.mjs dinero_banco_fallecido beat_NN`.
7. **Tono:** es un tema de duelo. Nada de calaveras, ataúdes ni humor negro. Don Carlos = retrato enmarcado con moño negro, tratado con calidez.
8. **Rigor:** no inventes cifras ni afirmaciones legales. Lo que no esté en `fuentes.md` no se afirma en pantalla. Cualquier cifra ilustrativa lleva un sello visible «EJEMPLO».
9. Logos: solo desde `assets/logos/`, sin recolorear, deformar ni recortar. Si falta uno, chip con el nombre en texto.

---

## 1. Diagnóstico (hallazgos, con evidencia)

### H1 — El video mezcla dos estilos visuales que se alternan (el error de dibujo más grande)

| Tecnología | Beats | Cómo se ve |
|---|---|---|
| **`papel2d`** (DOM/SVG a sangre, concepto TURNO real: fondo pastel, halftone, stickers con sombra dura, rebotes) | **01, 03, 05, 16** | Es la dirección buena. |
| **`estudioV2` / `montarBeatV2`** (planos THREE con textura canvas, fondo liso, una sola pieza + una placa «bomba») | **02, 04, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 17–27** (23 beats) | Pieza estática sobre fondo liso, sin halftone ni decoración; chocan con los beats papel2d vecinos. |

Secuencia real: `P 3D P 3D P 3D·3D·3D·3D·3D·3D·3D·3D·3D·3D P 3D…`. Cada 3D intercalado rompe el estilo del acto. La migración a `papel2d` quedó a medias (hay snapshots `antes_slice_papel2d`). **Decisión: completar la migración; los 27 beats pasan a `papel2d`.**

### H2 — Los 23 beats 3D casi no tienen animación
`montarBeatV2` solo hace: entrada con escala 0.82→1 en el primer 30 %, una deriva de ±2 % de escala y la placa «palabra bomba». No hay acciones sincronizadas, ni personajes, ni objetos que cuenten la frase. La dirección v2 exige ≥3 eventos visuales por beat y «ningún plano estático > 1.5 s». Métrica que lo confirma (`ocupacion_media`, mitad de cada beat): beat 06 = 0.11, 23 = 0.20, 15 = 0.22, 07 = 0.25, 10 = 0.26, 24 = 0.27 → el cuadro está casi vacío (la dirección prohíbe > 25 % de vacío sin función).

### H3 — Los beats 3D reconstruyen objetos THREE y texturas canvas en cada fotograma
Cada `actualizar` crea `new THREE.Group()`, `texturaTexto(...)` (un `CanvasTexture` nuevo) y `placaBomba(...)`, y `limpiarEscena` los descarta. Es lento, frágil (parpadeos si falla un dispose) y es otra razón para abandonar esa ruta. En `papel2d` los objetos se construyen **una sola vez** (`construir(cont)`) y por fotograma solo se llama `render(p)`.

### H4 — Texto roto por codificación (se ve en pantalla)
Strings con mojibake (UTF-8 leído como Latin-1) dentro de los beats:
- `beat_09.js`: `'POSESIÃ“N EFECTIVA'` (en el sello y en la placa bomba) → debe ser `POSESIÓN EFECTIVA`.
- `beat_10.js`: `'SU LÃMITE'` (placa bomba) y el fallback del titular → `SU LÍMITE`, `CADA BANCO, SU LÍMITE`.
- Solo en comentarios (arreglar por higiene): `beat_04.js`, `beat_26.js`, `proyecto.js` (además tiene BOM al inicio).
Regrábalos como UTF-8 limpio (sin BOM) y busca otros restos con `Ã`, `Â`, `â€` en todo `beats/` y `utileria/`.

### H5 — Los golpes visuales NO caen en los SFX (desincronía)
`guion.json` define cada SFX con `enProgreso` (fracción del beat) o `enSeg`. Varios beats papel2d los ignoran:
- **beat_05** (6.67 s): `alerta_ping` en 0.10 s y `clank_metal` en 0.34 s, pero el candado golpea en `p = 0.38` (≈ 2.5 s). El clank suena ~2.2 s **antes** del golpe visual.
- **beat_03**: `impacto_suave` en `p = 0.76`; el sello EJEMPLO FICTICIO entra en `p ≈ 0.46–0.56`.
- **beat_16**: `clank_metal` en `p = 0.86`; la puerta de la bóveda cierra en `p ≈ 0.70–0.78`.
- Los 23 beats 3D no tienen ninguna acción que sincronizar.
**Regla nueva (obligatoria):** cada SFX del beat tiene un evento visible en la ventana `[−0.10 s, +0.03 s]` alrededor de su instante (el golpe visual puede adelantarse hasta 3 fotogramas; nunca llegar tarde).

### H6 — Primer fotograma y costuras entre beats
- `camaraEscena` hace `opacity 0 → 1` en el primer 3 % de cada beat: cada corte pasa por un parpadeo, y `papel.escena()` cambia el color de fondo en seco. No hay transiciones (la dirección pide rotar: rasgado de ticket, barrido de color, sello que cubre, pasar de página, cortinilla de bóveda).
- Beat 01 en `p = 0` está casi vacío (tarjeta fuera de cuadro y con `op: 0`); el gancho debe comunicar desde el fotograma 0 (el dispensador de turnos con «TU TURNO» que pide `direccion_arte_v2.md`).

### H7 — Zona segura
En beats 01, 03, 05, 16 `tercio_inferior` mide 0.64–0.71 y `borde_derecho` 0.21–0.29. Hay personas en `y ≈ 1000–1065` (la UI de Shorts tapa y > ~998 y x > 674) y la tarjeta entra desde `y = 1180`. Contenido útil: `x 36–674`, `y 300–960`; titular HUD arriba (0–22 %). Nada de texto bajo `y = 980`.

### H8 — Semántica y rigor
- **beat_11:** el odómetro baja de `$12.000` a `$11.700` («−deudas −impuesto») con cifras inventadas, y la placa bomba muestra un número en vez de la palabra bomba **PRIMERO** que pide la dirección. Corregir.
- **beat_16:** el cartel «NO A TU FAMILIA ✗» es consistente con la voz («Tu familia, ni lo huele») pero `fuentes.md` dice que **no se debe afirmar** si el dinero puede reclamarse después en el Tesoro. No agregues ningún texto sobre reclamos posteriores.
- **beat_10:** Banco Guayaquil figura como «confirmar con el banco» en `fuentes.md`; mantén exactamente lo que dice la voz (posesión efectiva desde $500) y no añadas más.
- **beat_15:** la regla es «hasta 25 % de un salario básico → 5 años; más → 10 años». No pongas el valor en dólares del salario básico.

### H9 — Qué NO es de esta guía (fuera de alcance, se anota para no confundirte)
`qa_resultados.json` da Fórmula Stupy Doo = **65/100** y estado `fallo` por causas **de audio/guion**: duración total 193.5 s (objetivo 136–177), 153 WPM (objetivo 175–208), 8.4 palabras/frase, conectores de giro 1.01 %, cierre ritual, beat_24 de 9.3 s. Eso se arregla tocando la voz o el texto y está **prohibido aquí**. Lo que sí puedes hacer desde la imagen: que el beat_24 (9.3 s) tenga ≥ 6 eventos visuales para no sentirse largo, y que ningún plano quede quieto.

---

## 2. Arquitectura objetivo

- Los 27 beats usan `papel2d: true`, `obtenerPapel(ctx)`, `papel.escena(n, colorActo, construir, progreso)`, `fijarTitular` y `camaraEscena`, exactamente como `beat_01/03/05/16`.
- `construir(cont)` crea los objetos **una vez**; `render(p)` los posiciona con `.poner({...})`. Nada de crear nodos DOM dentro de `render`.
- `proyecto.js` ya ocupa la capa 3D solo como fondo oculto; no hace falta tocarlo salvo para quitar el BOM/mojibake de comentarios.
- Los módulos `estudioV2.js`, `propsV2.js`, `ticketTurno.js`, `documentoSticker.js`, `mapaPuntos.js`, etc. **se conservan sin borrar** (los snapshots y otros usos dependen de ellos); simplemente dejan de importarse desde los beats.
- Fondos por acto (`direccion_arte_v2.md`): 1–7 durazno `C.durazno` · 8–11 lila · 12–16 menta · 17–21 cielo · 22–25 rosa · 26–27 durazno.

---

## 3. Plan de trabajo por fases

### Fase 0 — Ver antes de editar
1. Crea `proyectos/dinero_banco_fallecido/_frames_beat.mjs` copiando `_contacto_v2.mjs` pero capturando **7 fotogramas por beat** (`p = 0, 0.15, 0.3, 0.5, 0.7, 0.9, 1.0`) más uno **en el instante de cada SFX** de ese beat; guarda en `salida/dinero_banco_fallecido/_frames/beat_NN_pXX.png` y arma una tira horizontal reducida (≤ 1 MB) por beat para poder verla.
2. Mira la tira de los beats 01–05 y 16 (papel2d) y de dos beats 3D (02 y 11). Confirma H1–H7. Anota en `proyectos/dinero_banco_fallecido/BITACORA_MEJORA.md` lo que difiera de este documento.

### Fase 1 — Base compartida (hazla primero, una sola vez)
En `utileria/papel2d.js` (solo añadir; no romper lo que beats 01/03/05/16 ya usan):
1. **Higiene de texto:** corrige H4 en todos los archivos; guarda en UTF-8 sin BOM.
2. **Anclas de SFX:** helper `sfxEn(n)` que lea `guion.beats[n-1].sfx` y devuelva `{ nombre: p }` (convierte `enSeg` → `p` con la duración del beat; si no tienes la duración en runtime, copia a mano las constantes `enProgreso` en el beat con un comentario `// guion.json beat_NN`). Es la fuente de verdad de todos los `tramo(...)`.
3. **Sin parpadeo de apertura:** `camaraEscena` deja de hacer fade de opacidad desde 0; en `p = 0` el héroe del beat ya está visible o entrando.
4. **Transiciones (`cortinilla`):** panel con el color del acto anterior que sale en 0–0.35 s del beat nuevo. Rota los tipos sin repetir dos seguidos: `barrido-color`, `ticket-rasgado`, `sello-cubre`, `pasar-pagina`, `boveda`. Guarda `ultimoFondo` dentro de `obtenerPapel`.
5. **Utilidades de golpe:** `golpe(esc, p, t0)` (sacudida corta; `camaraEscena` ya acepta `sacudidas: [[t0, dur, amp]]`, úsalo así) y `escalaBomba(p, t0)` (1.25→1 con rebote en 6–8 fotogramas).
6. Mínimos de legibilidad: titular ≥ 40 px, etiquetas ≥ 24 px, cifras extra negras; nada de texto pequeño con opacidad reducida.

### Fase 2 — Componentes nuevos de `papel2d.js` (SVG/DOM, contorno `C.tinta` de 5–6 px, sombra dura 8 px)
Reutiliza los existentes: `crearTarjeta`, `crearTicket`, `crearBillete`, `crearPersona`, `crearCandado`, `crearBoveda`, `crearPuertaBoveda`, `crearPegatina`. Añade, con la misma convención (`objeto(...)` + `poner({x,y,s,r,op})`):

| Componente | Uso (beats) | Notas |
|---|---|---|
| `crearDispensador` | 01 | Dispensador de turnos que «escupe» tickets; ranura + ticket «TU TURNO». |
| `crearFachadaBanco` | 02, 11, 12, 13 | Fachada de papel con columnas y rótulo genérico «BANCO» (sin logo), brazos/manos opcionales, gota de sudor. |
| `crearRetrato` | 03, 04, 06 | Marco con moño negro, silueta cálida de Don Carlos. |
| `crearCajero` | 04 | Cajero de papel: pantalla (estados normal/ERROR), ranura, 4 teclas iluminables. |
| `crearSello` | 06, 07, 09, 13, 17, 19, 20, 23, 24 | Sello de goma: cae con rebote, deja marca; texto y color por parámetro. |
| `crearDocumento` | 07, 08, 17, 18, 19, 20, 23, 24 | Hoja con 3 líneas falsas, esquina doblada, cabecera y **firma animable** (`trazo` por `p`). |
| `crearCarpeta` | 08 | Carpeta abierta donde caen documentos. |
| `crearBarra` | 08, 09, 10, 20 | Barra de monto con línea de umbral y etiqueta; llenado por `p`. |
| `crearChip` | 08, 10, 18, 22, 26 | Píldora blanca con logo real (`urlLogo`) o nombre en texto. |
| `crearCalendario` | 12, 14, 21 | Calendario con hojas que se desprenden y vuelan (arcos deterministas). |
| `crearRelojArena` | 15, 21 | Arena que baja por `p`; etiqueta y pila de monedas. |
| `crearMapaPuntos` | 22, 24, 25 | Puntos (México / EE. UU. / Latinoamérica) y pines que caen. |
| `crearLupa` | 18, 23 | Lupa que se desplaza y se «clava» en un objetivo. |
| `crearBuscador` | 25 | Barra de búsqueda con texto que se escribe letra a letra (por `p`). |
| `crearMazo` / `crearBolsa` | 13, 23 | Mazo de ley (puede tachado) y bolsa «UTILIDADES». |
| `crearPin` | 22, 24, 25 | Pin que cae y rebota. |
| `crearTiraPasos` | 17–21 | Tira fija 1/5…5/5 de tickets pequeños; el activo se sella. Da continuidad al acto 4. |
| `crearEscarcha` / `crearTelarana` | 05, 12 | Overlays decorativos SVG. |

Cada componente se prueba solo (una escena de prueba en `proyectos/_pruebas/` o un beat temporal) antes de usarlo.

### Fase 3 — Migrar y rehacer beats, por actos (un acto por tanda)
Orden: **A1** (02, 04, 06, 07 + corregir 01, 03, 05) → **A2** (08–11) → **A3** (12–15 + corregir 16) → **A4** (17–21) → **A5** (22–25) → **A6** (26–27).
Para cada beat sigue la **receta** (§4) y la **ficha** (§5). Tras cada acto: Fase 4 parcial, y commit de snapshot `--etiqueta=acto_N_ok`.

### Fase 4 — Verificación (por beat y global)
Por beat: `node scripts/render_preview.mjs --proyecto=dinero_banco_fallecido --beat=beat_NN` y tu `_frames_beat.mjs`; **abre las imágenes y revísalas con visión** contra el checklist de §6.
Global: `node proyectos/dinero_banco_fallecido/_contacto_v2.mjs` (métricas), `node scripts/auditoria_qa.mjs --proyecto=dinero_banco_fallecido`, `node scripts/render_video.mjs --proyecto=dinero_banco_fallecido --incremental`. Cierra con `node scripts/registrar_tokens.mjs --proyecto=dinero_banco_fallecido --fase=correccion --modelo=<modelo> --tokens-in=<N> --tokens-out=<N> --nota="mejora visual v3"`.

---

## 4. Receta de un beat (`beats/beat_NN.js`)

```js
// Beat NN — <qué cuenta>. Acto X (<color>). SFX (guion.json): whoosh p0.16, click p0.34, ...
import {
  C, ease, tramo, mezcla, obtenerPapel, titularGuion, fijarTitular, camaraEscena,
  crearPegatina, /* + los componentes que uses */
} from '../utileria/papel2d.js';

// Instantes de SFX copiados de guion.json (enProgreso). Cada uno DEBE tener un evento visual.
const T = { whoosh: 0.16, click: 0.34, impacto: 0.68 };

function construir(cont) {
  // 1) crear TODOS los objetos una sola vez
  const bomba = crearPegatina(cont, { fs: 76 });
  return {
    render(p) {
      // 2) solo posiciones/opacidades en función de p; sin estado entre fotogramas
    },
  };
}

export const beatNN = {
  id: 'beat_NN',
  duracion: 6.5,          // se sobrescribe con audio_tiempos.json; pon el valor real por claridad
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(NN, C.<colorActo>, construir, progreso);
    esc.api.render(progreso, tLocal);
    camaraEscena(esc, progreso, { zoom: [1, 1.04], rot: [-0.3, 0.3], sacudidas: [[T.impacto, 0.1, 12]] });
    fijarTitular(ctx, titularGuion(ctx, NN, 'TITULAR DE RESPALDO'), progreso);
  },
};
```

Estructura temporal de todo beat: **entrada** (0–0.35 s; el héroe ya visible en `p = 0`) → **acción atada a los SFX** → **mantenimiento con deriva** → **cierre** (sin colas muertas > 0.6 s). Tres escalas por beat: general → medio (la acción) → primerísimo plano (cifra o sello).

**Palabra bomba** (una por beat): cae con rebote 1.25 → 1 **en el instante en que la voz dice esa palabra**. Estimación: `p ≈ (0.08 + (posición_en_caracteres / total_caracteres) × duracionVozSeg) / duracionSeg` (con `duracionVozSeg` y `duracionSeg` de `audio_tiempos.json`). Calcúlala una vez, déjala como constante con comentario, y si coincide con un SFX cercano, pégala a ese SFX. Color: verde = dinero, violeta = Estado, rojo = peligro, ámbar = familia. Máximo 2 acentos por plano más la tarjeta.

Nunca más de 2 beats seguidos con la misma estructura de composición ni el mismo encuadre.

---

## 5. Ficha por beat (qué debe verse y cuándo)

Notación: `p` = fracción del beat; los `p` de SFX salen de `guion.json` (`pop_titulo` siempre en 0.04 s: ahí golpea el titular). Los `p` de palabra son **estimaciones**: verifícalos con la fórmula de §4.

**01 · GANCHO · durazno · 4.7 s** — «¿Sabes quién cobra primero cuando mueres? Spoiler: no es tu familia.» SFX: whoosh .30, impacto .72. *Hoy: papel2d correcto.* Cambios: fotograma 0 con **dispensador de turnos** y ticket «TU TURNO» ya visibles; tickets 1 DEUDAS y 2 IMPUESTO salen del dispensador hacia la ventanilla a partir de .30 (whoosh); el 3 FAMILIA llega último y en .72 (impacto) recibe el «?» y el meneo. Billetes de la tarjeta solo a 1 y 2. Bomba **COBRAR** ≈ .28. Comprimir las animaciones actuales al largo real (4.7 s, no 6.1).

**02 · durazno · 7.2 s** — «…el banco tampoco se queda con tu plata. Pero alguien más sí puede, y casi nadie lo sabe.» SFX: click .34, whoosh .66. *Hoy: 3D, sticker estático.* Fachada de banco con los brazos arriba; en .34 (click) estampa el sticker rojo «NO»; desde .5 asoma, por la derecha, la sombra de una **bóveda violeta con «?»**; en .66 (whoosh) la bóveda se desliza más hacia el cuadro; en .8 tres siluetas ámbar con «?» («casi nadie lo sabe»). Bomba **ALGUIEN MÁS** ≈ .53 (violeta).

**03 · durazno · 7.53 s** — Ejemplo de don Carlos. SFX: anillo .40, impacto .76. *Hoy: papel2d, sello desfasado.* Retrato con moño negro junto a la tarjeta; el odómetro $0 → $12.000 debe **terminar en .40** (anillo; «doce mil» ≈ .37) y ahí la bomba `$12.000` hace el golpe; el sello **EJEMPLO FICTICIO** estampa en **.76** (impacto), no en .46.

**04 · durazno · 6.57 s** — «Don Carlos fallece. Su familia corre al cajero con su tarjeta y su clave. Error.» SFX: click .35, clank .74. *Hoy: 3D.* 0–.15 retrato con moño negro; .15–.3 entra el cajero de papel; la familia (3 siluetas) corre desde la izquierda con la tarjeta; en .35 (click) la tarjeta entra y se ilumina la primera tecla del PIN, luego una por una hasta .7; en **.74 (clank)** la pantalla pasa a rojo con ✗ «ERROR» y sacudida. Bomba **CLAVE** ≈ .55 (rojo).

**05 · durazno · 6.67 s** — «El banco bloquea la cuenta apenas se entera. Y ese dinero queda congelado hasta que presenten los papeles.» SFX: `alerta_ping` **0.10 s**, `clank_metal` **0.34 s** (en segundos, no en progreso). *Hoy: candado golpea en 2.5 s → desfasado.* Rehacer tiempos: tarjeta ya en cuadro en `p = 0`; ping (0.10 s) = destello rojo corto del contorno; **candado cae y golpea en 0.34 s (p ≈ .05)** con sacudida; cartel BLOQUEADA ≈ .13; escarcha que cubre la tarjeta y el saldo se congela hasta ≈ .64 («congelado»); aviso «FALTAN LOS PAPELES» ≈ .85; la familia mira desde abajo **dentro de la zona segura** (y ≤ 960). No toques el audio para ajustarlo: se ajusta la imagen.

**06 · durazno · 7.47 s** — «…sacar plata con esa tarjeta es una pésima idea. Ese dinero ya no es de él, es de la herencia.» SFX: whoosh .30, sello_llenado .55, impacto .82. *Hoy: 3D, cuadro casi vacío (0.11).* Un billete intenta salir de la tarjeta y se topa con ✗ (≈ .2); en .30 la tarjeta se corta en 3 porciones iguales; en **.55** cae el sello rojo **HERENCIA**; el retrato de don Carlos se desvanece (≈ .65, «ya no es de él»); en **.82** cada porción vuela a una silueta ámbar de la familia. Bomba **DE TODOS** ≈ .80.

**07 · durazno · ~6.4 s** — «Ser hijo, cónyuge o hermano no basta. El banco solo suelta el dinero a quien pruebe que es heredero.» SFX: click .28, whoosh .55, apriete_tuerca .80. *Hoy: 3D.* Tres siluetas rotuladas HIJO · CÓNYUGE · HERMANO aparecen una a una (.08, .16, .24) y en **.28** salta el «?» sobre las tres; .40 sticker «NO BASTA»; en **.55** entra un documento de pruebas por la derecha; en **.80** el sello **HEREDERO** (violeta) estampa el documento y el «?» de una silueta pasa a ✓ verde. Bomba **HEREDERO** ≈ .72.

**08 · lila · ~6.5 s** — «En Pichincha, hasta mil quinientos dólares: partida de defunción, cédulas y una carta firmada por todos los herederos. Nada más.» SFX: whoosh .25, click .55, impacto .84. *Hoy: 3D, bloques sin sentido.* Chip Pichincha (logo real) al inicio; barra verde «hasta $1.500» se llena .08–.28; en **.25** entra el 1.er documento (PARTIDA DE DEFUNCIÓN) a una carpeta; 2.º (CÉDULAS) ≈ .42; en **.55** el 3.º (CARTA FIRMADA) con firma animada; en **.84** la carpeta se cierra con golpe y ✓ «NADA MÁS». Bomba **UNA CARTA** ≈ .60.

**09 · lila · ~6.3 s** — «Pero si hay más, la cosa cambia: posesión efectiva ante notario y el impuesto a la herencia. Aquí se complica.» SFX: whoosh .18, click .36, sello .52, impacto .70, anillo .86. *Hoy: 3D + texto roto.* En **.18** la barra rebasa la línea de $1.500 y la línea tiembla; en **.36** entra la silueta de notario; en **.52** cae el sello gigante **POSESIÓN EFECTIVA** (≥ 60 % del ancho); en **.70** el ticket 2 IMPUESTO (violeta) golpea «impuesto a la herencia»; en **.86** monedas cayendo; ≈ .92 garabato/enredo («aquí se complica»). Corregir mojibake (H4).

**10 · lila · ~6.5 s** — «Y ojo: cada banco tiene su propio límite. En el Banco Guayaquil, la posesión efectiva se pide desde quinientos dólares.» SFX: click .18, whoosh .34, impacto .50, anillo .68, click .86. *Hoy: 3D + texto roto.* Pantalla dividida: izquierda chip Pichincha con barra hasta la línea $1.500; en **.18** baja el divisor; en **.34** entra por la derecha el chip Guayaquil (png real); en **.50** su barra golpea la línea **$500**; en **.68** pequeño sello «POSESIÓN EFECTIVA» sobre esa barra; en **.86** vuelve el foco a la comparación. Bomba **SU LÍMITE** ≈ .28. Corregir mojibake.

**11 · lila · ~6.4 s** — «Todo se hace en persona, en la agencia. Y si don Carlos tenía deudas, el banco las cobra primero.» SFX: whoosh .16, clank .32, click .48, anillo .66, impacto .84. *Hoy: 3D con cifras inventadas.* En **.16** entra la agencia con la ventanilla y la etiqueta «EN PERSONA»; en **.32** el ticket 1 DEUDAS se desliza a la ventanilla; en **.48** los tickets 2 y 3 se corren atrás; en **.66** salen billetes del saldo hacia el ticket 1 y una **barra** de saldo baja **sin cifras** (o, si usas número, con sello «EJEMPLO»); en **.84** sello «PAGADO PRIMERO». Bomba **PRIMERO** ≈ .55 (no un número).

**12 · menta · ~6.5 s** — «Ahora viene lo que da miedo. ¿Y si nadie reclama ese dinero? ¿Se lo queda el banco?» SFX: whoosh .16, click .34, apriete .50, impacto .68, click .86. *Hoy: 3D (un ticket).* En **.16** entra la tarjeta cubierta de polvo y telarañas con calendario amarillento; en **.34** cae una telaraña; en **.50** el banco (fachada) suda; en **.68** estalla la bomba **¿SE LO QUEDA?**; en **.86** asoma al final de la fila un ticket «?» violeta rotulado ESTADO (anticipo del beat 16).

**13 · menta · ~6.4 s** — «No. La ley le prohíbe pasar esos saldos a sus utilidades. Ese dinero no es suyo, aunque lo tenga guardado.» SFX: impacto .16, clank .34, click .50, whoosh .68, apriete .86. *Hoy: 3D, sello plano.* En **.16** sello rojo **PROHIBIDO** sobre la fachada (rojo ≤ 8 % del cuadro, ~360×160 px); en **.34** el mazo golpea y aparta la bolsa «UTILIDADES» fuera de cuadro; en **.50** la tarjeta queda intacta en su caja; en **.68** rótulo «NO ES DEL BANCO»; en **.86** candado ✓. Bomba **NO PUEDE** ≈ .08 (con el «No.»).

**14 · menta · ~6.3 s** — «Pero si pasan los años y nadie aparece, el dinero se va del banco.» SFX: whoosh .16, click .32, rebote_agua .48, impacto .66, click .84. *Hoy: 3D.* En **.16** entra el calendario; desde **.32** las hojas se desprenden y vuelan en arcos (8–10 hojas); la tarjeta se vuelve fantasma (opacidad bajando, contorno punteado) en .48–.66; en **.66** cae/desaparece; en **.84** flecha de salida del banco. Bomba **AÑOS** ≈ .30.

**15 · menta · ~6.6 s** — «Cinco años, si el saldo es de hasta un cuarto de sueldo básico. Diez, si es más.» SFX: click .16, anillo .34, whoosh .50, impacto .68, click .86. *Hoy: 3D, cuadro vacío (0.22).* Reloj **5 AÑOS** con pila chica de monedas y rótulo «HASTA ¼ DE SUELDO BÁSICO» (anillo .34 = monedas caen); en **.50** entra el reloj **10 AÑOS** con pila grande y «SI ES MÁS»; en **.68** la arena de ambos baja a distinta velocidad. Bomba **5 / 10** ≈ .55.

**16 · menta · 7.2 s** — Bóveda ESTADO. SFX: whoosh .16, anillo .34, click .50, impacto .68, clank .86. *Hoy: papel2d bueno, puerta desfasada.* La puerta de la bóveda debe cerrar en **.86** (clank) con la sacudida a la misma hora; la familia entra en .88–.95 dentro de la zona segura; billetes ya coinciden con anillo .34. Bomba **ESTADO** ≈ .62. Sin textos sobre reclamos futuros (H8).

**17 · cielo · 6.5 s** — «Primero: pide la partida de defunción en el Registro Civil.» SFX: whoosh .16, click .34, sello .50, impacto .68, click .86. *Hoy: 3D.* Tira de pasos `1/5…5/5` visible desde aquí; en **.16** entra el ticket 1/5; en **.34** aparece la hoja PARTIDA DE DEFUNCIÓN (cabecera REGISTRO CIVIL); en **.50** sello del Registro Civil; en **.68** el ticket 1/5 se sella ✓. Bomba **1**.

**18 · cielo · 6.4 s** — «Segundo: averigua en qué bancos tenía cuentas y pide un certificado de saldos. No adivines, pregunta.» SFX: whoosh .16, click .34, apriete .50, impacto .68, click .86. La lupa recorre los 5 chips de bancos (.16–.50) y se clava en uno (.50); en **.68** sale la hoja «CERTIFICACIÓN DE SALDOS» con sello; en **.86** sticker «NO ADIVINES · PREGUNTA». Bomba **2**.

**19 · cielo · 6.43 s** — «Tercero: si son varios herederos, pónganse de acuerdo. La carta de retiro la firman todos, sin excepción.» SFX: click .16, whoosh .34, apriete .50, sello .68, impacto .86. Tres siluetas ámbar; en **.34** entra la carta; firmas trazadas una a una en .40–.66; en **.68** sello «TODOS»; en **.86** tres ✓ «SIN EXCEPCIÓN». Bomba **3** (ámbar).

**20 · cielo · 6.33 s** — «Cuarto: si pasa de mil quinientos dólares, arranquen ya la posesión efectiva con un notario. Mientras antes, mejor.» SFX: whoosh .16, click .34, sello .50, impacto .68, anillo .86. Barra que rebasa $1.500 (.10–.30); notario en **.34**; sello **POSESIÓN EFECTIVA** en **.50**; en **.68** sticker «YA»; en **.86** reloj/hoja de calendario («mientras antes, mejor»). Bomba **4**.

**21 · cielo · 6.63 s** — «Quinto: paciencia. Un caso simple toma pocos días. Con conflictos o papeles faltantes, puede tomar meses.» SFX: click .16, whoosh .34, rebote_agua .50, impacto .68, click .86. Reloj de arena central; en **.34** se divide: izquierda «POCOS DÍAS» (calendario con pocas hojas), derecha «MESES» (muchas hojas + papel faltante con «?»); en **.68** golpe sobre «MESES»; ≈ .90 el ticket 5/5 completa la tira (los 5 pasos sellados). Bomba **PACIENCIA**.

**22 · rosa · ~6.6 s** — «¿Eres de México? Allá te piden nombrar beneficiarios al abrir la cuenta, en BBVA, Banorte o Banamex.» SFX: whoosh .16, click .34, anillo .50, impacto .68, click .86. Mapa de puntos con **pin que cae sobre México** (≈ .16); en **.34** se marca la casilla «BENEFICIARIOS»; los chips **BBVA (.50) · Banorte (.68) · Banamex (.86)** entran uno por SFX con logos reales sin alterar. Bomba **BENEFICIARIOS** ≈ .40.

**23 · rosa · ~6.5 s** — «Esos beneficiarios cobran directo del banco, sin juicio. Y la CONDUSEF te ayuda a saber si alguien te dejó dinero.» SFX: whoosh .16, click .34, sello .50, impacto .68, anillo .86. El beneficiario cobra directo en ventanilla (.16–.34, billetes a su mano); en **.50** sello sobre un mazo **tachado** «SIN JUICIO»; en **.68–.86** una lupa recorre la «Solicitud de beneficiarios» (rótulo CONDUSEF en texto, sin logo); en **.86** moneda + «¿TE DEJARON DINERO?». Bomba **SIN JUICIO** ≈ .30.

**24 · rosa · ~9.3 s (el más largo)** — «¿Vives en Estados Unidos? Allá se llama POD: nombras a alguien y cobra solo con certificado de defunción e identificación.» SFX: whoosh .16, click .34, llave_abrir .50, impacto .68, click .86. Necesita **≥ 6 eventos**: pin sobre EE. UU. (.16); cuenta con rótulo «POD · PAYABLE ON DEATH» (.34); **llave abre el candado** (.50); persona designada recibe el pase (.58); certificado de defunción + ID vuelan juntos (.68); dinero sale directo al beneficiario (.86–.97). Bomba **POD** ≈ .30. Sin menciones a tribunales más allá de lo que dice la voz.

**25 · rosa · ~6.67 s** — «En el resto de Latinoamérica cambia según el país y el banco. Busca en la web de tu banco: fallecimiento del titular.» SFX: whoosh .40, impacto .78. Mapa de puntos de Latinoamérica con pines de **colores distintos** cayendo en varios países (0–.40; mensaje: «cambia»); en **.40** sube el buscador; la frase «fallecimiento del titular» se escribe letra a letra de .45 a .76; en **.78** pulso de lupa/Enter. Bomba **TU BANCO** ≈ .45. Sin reglas por país.

**26 · durazno · ~6.5 s** — «Y un último consejo: deja a tu familia una lista de tus bancos. Es el mejor regalo que puedes dejarles.» SFX: click .40, impacto .78. Una mano (silueta) entrega la hoja «MIS BANCOS» a la familia (.0–.35); desde **.40** se marcan ✓ los 5 chips (Pichincha, Guayaquil, BBVA, Banorte, Banamex) uno a uno; en **.78** lazo de regalo + corazón discreto. Bomba **UNA LISTA** ≈ .38.

**27 · durazno · ~6.5 s** — «Esto es informativo… Consulta a un notario, y comparte esto con alguien que tenga cuenta.» SFX: whoosh .30, cierre_feliz .55. Ticket final «TU TURNO» (cierra el loop con el beat 1); en **.55** se rasga con confeti sutil; aviso **«INFORMATIVO · CONSULTA A UN NOTARIO O ABOGADO»** y **«Marcas de sus respectivos dueños; video informativo»** legibles (≥ 24 px, dentro de y ≤ 960, sin solapar); CTA compartir (icono + avatar). Bomba **COMPARTE** ≈ .80. El último fotograma debe poder enlazar con el primero.

---

## 6. Checklist de aceptación (cada beat debe cumplirlo; si no, no se da por hecho)

- [ ] El fotograma 0 ya comunica la idea (héroe visible) y no hay parpadeo de apertura.
- [ ] Cada SFX del beat tiene un evento visible dentro de `[−0.10 s, +0.03 s]` (compruébalo con el fotograma capturado en el instante del SFX).
- [ ] ≥ 3 eventos visuales distintos (≥ 6 en el beat 24); ningún plano quieto > 1.5 s; sin cola muerta > 0.6 s al final.
- [ ] Héroe ≥ 60 % del ancho útil; sin vacío > 25 % sin función; `ocupacion_media` ≥ 0.40 en `metricas_contacto_v2.json`.
- [ ] Nada de texto solapado; etiquetas ≥ 24 px, titular ≥ 40 px; nada bajo `y = 980` ni a la derecha de `x = 674`.
- [ ] Una sola palabra bomba, con rebote 1.25→1, en el instante de la voz; ≤ 2 acentos por plano; rojo ≤ 8 % del cuadro.
- [ ] Brillo medio 0.55–0.78 (medido); contorno de tinta y sombra dura en todo sticker.
- [ ] Sin cifras inventadas, sin afirmaciones fuera de `fuentes.md`; logos intactos; texto con tildes correctas.
- [ ] Transición de entrada distinta a la del beat anterior.
- [ ] Sin `Math.random`, `Date.now`, `performance.now`; sin crear DOM dentro de `render`.

Global al terminar: sin mojibake (`Ã`, `Â`, `â€`) en `beats/` y `utileria/`; los 27 beats con `papel2d: true`; `auditoria_qa.mjs` sin nuevas reglas en fallo respecto a la línea base (las de audio de H9 pueden seguir); video renderizado con `--incremental` y revisado a mano en 5 puntos (inicio, mitad, dos beats al azar, final).

---

## 7. Qué NO hacer

- No cambiar `texto` ni `sfx` de `guion.json` para «arreglar» un desfase; se ajusta la imagen.
- No volver a `montarBeatV2` ni mezclar 3D en beats nuevos.
- No usar paleta de marca de Pichincha fuera de la tarjeta de cuenta.
- No poner calaveras, ataúdes, humor negro, ni logos alterados.
- No eliminar `estudioV2.js`/`propsV2.js` ni los snapshots.
- No dejar `console.log`, archivos temporales (`diag_tmp.mjs` ya está en la raíz; no añadas más) ni capturas fuera de `salida/`.
- No declarar un beat «listo» sin haber mirado sus fotogramas.
