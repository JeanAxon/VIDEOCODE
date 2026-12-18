# PLAN MAESTRO — `cuenta_olvidada` (la cuenta que no usas puede dejar de ser tuya)

> **Para el agente IA ejecutor en VIDEOCODE.** Proyecto nuevo e independiente en `proyectos/cuenta_olvidada/`. El seguimiento vivo automático vive en [`PLAN_MAESTRO_cuenta_olvidada.md`](PLAN_MAESTRO_cuenta_olvidada.md) (para `scripts/estado_plan.mjs`).
> **Referencias (solo lectura):** `proyectos/bancos_llaman_v2/` (arquitectura Papel 2D Cinético v4 + `planoSecuencia2D` + avatar + testigo + catálogo SVG) y `proyectos/cuenta_congelada/` (solo referencia temática de gancho y retención; **no copiar** su código legado `hielada.js` ni sus textos/dibujos).
> Antes de empezar lee `APRENDIZAJES.md`, `mapa/INDICE.md`, `reglas/limites_duros.json` (**si este plan choca con el JSON, gana el JSON**), `reglas/ESTUDIO_PAPEL2D.md`, `reglas/PLANTILLA_PLAN_MAESTRO.md` y `reglas/API_LIBRERIA.md`.
> **Reglas fijas del autor:** el guion es el corazón; voz `narrador_principal` sin variantes; música oficial existente (no generar); todo en español; sin marcas reales; todo dato `[V]` se valida o se suaviza.

---

## 1. Qué dicen los datos (reporte 15-nov → 13-dic-2026)

| Reel | Promedio visto | Vistas | Guardados | Compartidos |
|---|---|---|---|---|
| `cuenta_congelada` (02-dic) | 53,3 s de 166 (32 %) | 97.477 | 701 | 353 |
| Transferencia equivocada (06-dic) | 37,9 s de 166 (23 %) | 12.099 | 87 | 21 |
| Papeleta, segundo reel (29-nov) | 36,7 s de 142 (26 %) | 14.019 | 25 | 35 |
| Si tu banco quiebra (12-dic) | 29,6 s de 198 (15 %) | 1.247 | 5 | 0 |
| Rentar vs comprar (12-dic) | 26,5 s de 233 (11 %) | 1.048 | 1 | 2 |
| Seguro FDIC (12-dic) | 17,0 s de 165 (10 %) | 778 | 1 | 1 |

Los tres del 12-dic tienen menos de 2 días: son lecturas preliminares.

**Lecturas (hipótesis de trabajo, no leyes):**
1. Funciona «tu dinero + un trámite que nadie te explicó + pasos para evitarlo».
2. Pregunta genérica de apertura («¿comprar o rentar?») y duración de más de 3 min van con retención baja.
3. El 12-dic salieron 3 reels el mismo día: publicar **uno solo**.

### 1.1 La mano del autor (guion de `rentar_vs_comprar_casa`)

| Recurso del autor | Aquí |
|---|---|
| «Te pongo un ejemplo ficticio» con nombre propio | **Se usa:** Marta (beats 2 y 21) |
| Pregunta hablada: «¿Entonces…?» | **Se usa:** beat 15 |
| Lista numerada que se puede guardar | **Se usa:** 3 etapas + 4 pasos |
| Pedir compartir a mitad del video | **Se usa con destinatario concreto** (beat 11), sin «pausa un segundo» |
| Tono de consejo directo | **Se usa:** «haz tú un movimiento», «ciérrala bien» |
| Apertura con pregunta general y «cambia todo» | **Se quita:** se abre con pérdida concreta, como `cuenta_congelada` |
| 24 beats, 232 s | **Se quita:** 21 beats, ≤ 177 s |

---

## 2. Concepto

**Tema:** qué pasa con el dinero de una cuenta que dejas de usar. Mismo espectador que `cuenta_congelada`, tema vecino, sin repetir fallecimiento como eje.

**Metáfora visual: EL CAJÓN DEL OLVIDO.** La cuenta es un cajón con monedas. Se llena de polvo (etapa 1), lo mudan a un almacén (etapa 2) y se cierra una puerta (etapa 3). Los 4 pasos vuelven a abrir el cajón.

**Elementos propios:** cajón, telaraña, sobre de aviso, caja «CUENTA GLOBAL», puerta, calendario sin fechas. **No usar** hielo, imán, ni utilería de otros proyectos.

---

## 3. Datos a verificar antes de grabar la voz

| Afirmación | Estado (13-dic-2026) |
|---|---|
| México: 3 años sin depósitos ni retiros → cuenta global | Confirmado, art. 61 LIC ([texto](https://www.diputados.gob.mx/LeyesBiblio/pdf/LIC.pdf)) |
| Aviso por escrito 90 días antes, al domicilio registrado | Confirmado, art. 61 |
| Los cobros de comisiones no cuentan como movimiento | Confirmado, art. 61 |
| Otros 3 años en cuenta global y hasta el tope legal → beneficencia pública | Confirmado, art. 61; [Expansión, 04-nov-2026](https://expansion.mx/finanzas-personales/2026/11/04/dinero-de-cuentas-sin-usar-se-puede-donar-a-la-beneficencia) |
| EE. UU.: 3 a 5 años según el estado → gobierno estatal; reclamable | Confirmado, [HelpWithMyBank](https://helpwithmybank.gov/help-topics/bank-accounts/opening-closing-inactive-bank-accounts/inactive-accounts/inactive-unclaimed.html) |
| Buscar en la página oficial del estado es gratis | Confirmado, [NAUPA](https://unclaimed.org/can-i-really-search-for-free/) |
| Algunos bancos limitan tarjeta o app en cuentas inactivas | `[V]` depende del banco; mantener «algunos» |
| Comisiones por inactividad | `[V]` depende del contrato; mantener «puede» |
| Latinoamérica: plazo y destino cambian | General; no nombrar países ni plazos |

**Prohibido decir el monto del tope.** La ley dice «trescientos días de salario mínimo»; Expansión lo calcula con salario mínimo, pero por la desindexación podría corresponder en UMA y la cifra cambia mucho. En voz: «el tope que marca la ley».

---

## 4. GUION (21 beats · unas 510 palabras · 7 conectores «pero/entonces»)

**Regla de voz (obligatoria): solo frases cerradas.** Cada oración es completa y termina en punto o cierra su pregunta. Sin dos puntos, punto y coma, puntos suspensivos, guiones, paréntesis ni fragmentos sueltos como «No.» o «Etapa dos.». Si se edita una frase, mantener esta regla.

Palabra en MAYÚSCULAS = bomba. En `guion.json` va en minúsculas normales.

| # | Acto | Titular | Locución |
|---|---|---|---|
| 01 | Gancho | ¿CUENTA OLVIDADA? | Si olvidas una cuenta, puedes PERDER ese dinero. El aviso puede llegar a una casa donde ya no vives. |
| 02 | Gancho | MARTA SE OLVIDÓ | Te pongo un ejemplo ficticio. Marta cambió de trabajo y dejó ahorros en la cuenta donde cobraba su sueldo. Pensó que estaba seguro y lo OLVIDÓ. |
| 03 | Gancho | EL SALDO BAJA SOLO | Los años pasan sin un depósito ni un retiro. El banco puede cobrar comisiones y el saldo BAJA. En México esos cobros no cuentan como movimiento. |
| 04 | Gancho | 3 ETAPAS | El dinero no se pierde de golpe, pero antes pasa por TRES etapas y la última puede dejarte sin nada. Cuéntame en comentarios si tienes una cuenta así. |
| 05 | Etapas | 1: SE DUERME | En la primera etapa la cuenta se DUERME. Algunos bancos limitan la tarjeta o la aplicación y te piden ir a la sucursal. |
| 06 | Etapas | 2: SALE DE TU CUENTA | La segunda etapa llega en México a los tres años sin movimiento. El saldo sale de tu cuenta y pasa a una cuenta GLOBAL del banco. |
| 07 | Etapas | EL AVISO | El banco debe avisarte noventa días antes. Pero el aviso va a los datos que tiene registrados. Si te mudaste sin actualizarlos, quizá NUNCA lo veas. |
| 08 | Etapas | TODAVÍA ES TUYO | En la cuenta global el dinero todavía es TUYO. Puedes ir al banco con tu identificación para recuperarlo. El problema es que el reloj sigue corriendo. |
| 09 | Etapas | 3: YA NO REGRESA | La tercera etapa llega después de otros tres años sin reclamar. Entonces, si el saldo no supera el tope legal, va a la BENEFICENCIA pública y ya no regresa. |
| 10 | Etapas | ¿Y SI ES MÁS? | Si el saldo supera ese tope, se QUEDA en la cuenta global. Ese dinero no se pierde, pero tampoco está donde tú crees. |
| 11 | Compartir | MÁNDASELO | Quizá conoces a alguien que cambió de trabajo, de ciudad o de país. MÁNDALE este video, porque puede tener dinero quieto sin saberlo. |
| 12 | Países | EN EE. UU. | En Estados Unidos las reglas son distintas. Después de tres a cinco años sin actividad, según el estado, el banco entrega el dinero al gobierno ESTATAL. |
| 13 | Países | SE PUEDE RECLAMAR | Pero ese dinero se puede RECLAMAR. Busca la propiedad no reclamada en la página oficial de tu estado. La búsqueda es gratis, así que desconfía de quien te cobre. |
| 14 | Países | RESTO DE LATINOAMÉRICA | En el resto de Latinoamérica cambian el plazo y el destino. Entra a la web de tu banco y busca la información sobre cuentas INACTIVAS. Revisa hasta cuándo puedes reclamar. |
| 15 | Pasos | 4 PASOS | Entonces, ¿cómo puedes evitar todo esto? Puedes hacerlo con CUATRO pasos que empiezan hoy. El cuarto paso protege a tu familia. |
| 16 | Pasos | 1: HAZ LA LISTA | El primer paso es hacer una LISTA de todas tus cuentas, incluidas las de trabajos anteriores. Revisa correos, tarjetas viejas y estados de cuenta. |
| 17 | Pasos | 2: MUÉVELA | El segundo paso es hacer un MOVIMIENTO en cada cuenta que quieras conservar. Basta con un depósito o un retiro pequeño. Entonces guarda siempre el comprobante. |
| 18 | Pasos | 3: TUS DATOS | El tercer paso es actualizar tu DOMICILIO, tu teléfono y tu correo en cada banco. Así el aviso sí podrá encontrarte. |
| 19 | Pasos | 4: BENEFICIARIOS | El cuarto paso es nombrar BENEFICIARIOS y decirles que esa cuenta existe. Tu familia no puede reclamar lo que no conoce. |
| 20 | Cierre | LA QUE NO USES | La cuenta que no uses se debe CERRAR bien. Retira el saldo y pide la constancia de cancelación. |
| 21 | Cierre | REVISA HOY | Marta encontró su cuenta a tiempo. Tú ya puedes revisar las tuyas hoy mismo. Guarda este video y dime en comentarios CUÁNTAS cuentas tienes. |

**Aviso legal** «Informativo, no es asesoría legal ni financiera»: texto en pantalla en el beat 21 y en la descripción, no en la voz.

**Retención (diseño):** pérdida en la primera frase · persona concreta en el beat 2 · bucle en el beat 4 (se paga en el 9) · pregunta de comentario antes de los 30 s · compartir en el beat 11 · segundo bucle en el 15 (se paga en el 19).

---

## 5. Audio (estándar reproducible para Compuerta 1 y mezcla pro)

### 5.1 Configuración exacta de `guion.json`

Usa exactamente esta estructura de `voz` y `musica` (cumple `reglas/limites_duros.json` sin deformar dicción ni crear silencios muertos):

```json
"voz": {
  "motor": "qwen3tts",
  "modelo": "Qwen/Qwen3-TTS-12Hz-0.6B-Base",
  "referenciaWav": "libreria/audio/voces/narrador_principal.wav",
  "referenciaJson": "libreria/audio/voces/narrador_principal.json",
  "textoReferencia": null,
  "idioma": "es",
  "perfil": "narrador_principal",
  "velocidadVoz": 1.0,
  "nivelarRitmoPorBeat": true,
  "wpmObjetivoBeat": 190,
  "velocidadMaxBeat": 1.06
},
"musica": {
  "pista": "stupy_doo_audio_2_original",
  "archivo": "libreria/audio/musica/stupy_doo_audio_2_original.wav",
  "loop": true,
  "volumenDb": -8,
  "ducking": {
    "threshold": 0.03,
    "ratio": 4.5,
    "attack": 15,
    "release": 220
  },
  "fadeInSeg": 0.3,
  "fadeOutSeg": 0.6
}
```

* **Prohibido usar `duracionMinSeg`** (genera silencios muertos de 1,5–2 s al final de cada beat).
* **Pausas exactas por beat (`pausaPreSeg + pausaPostSeg <= 0.62 s`, media en `0.37–0.47 s`):**
  * Beat 01: `0.06 / 0.28` (`0.34 s`, arranque rápido).
  * Beats 04 y 09: `0.08 / 0.42` (`0.50 s`).
  * Beat 21: `0.08 / 0.40` (`0.48 s`).
  * Resto (beats 02–03, 05–08, 10–20): `0.08 / 0.32` (`0.40 s`).
  * Media resultante: `0.406 s` (en rango `0.37–0.47 s`), máxima `0.50 s <= 0.62 s`.
* **No recortes el guion si la duración pasa de 177 s:** `reglas/limites_duros.json` tiene `exigirLimitesDuracion: false`; `duracion_total` y `palabras_totales` son calificaciones informativas y **no** bloquean Compuerta 1. Verifica que `ritmo_wpm` quede en `175–208 WPM` (si quedara `< 175`, ajusta `wpmObjetivoBeat` a `195` o `velocidadVoz` hasta `1.04`, sin reescribir texto).

### 5.2 SFX con curva crescendo y sincronía en 2 pasadas (`libreria/audio/sfx/`)

Con ~510 palabras (~165 s = ~2,75 min), `densidad_sfx_minuto` (`36.8–66.4`) y `sfx_por_beat` (`3.5–6.5`) exigen **entre 102 y 136 SFX totales** (con 4 SFX/beat reprobaría `densidad_sfx_minuto`). Usa exactamente **111 SFX** (`5.29 SFX/beat`, `~40.4 SFX/min`) repartidos así para cumplir también `formula_curva_sfx_crescendo` (`clímax 60–90 % >= 1.2× inicio` y `cierre 90–100 % <= 85 % clímax`):

* **Pasada 1 (antes de `anclas:palabras`):** coloca `{ "nombre": "pop_titulo", "enSeg": 0.04, "volumenDb": -6, "clase": "titulo" }` en todos los beats (`cortes_con_sfx = 100 %`) y los demás SFX con `enProgreso` estimado (`0.18..0.93`) y `volumenDb` `-7` (bomba) / `-8` (ui/papel) / `-9` (transición). **No** pongas expresiones tipo `"tBomba - 0.02"` en JSON porque aún no existen tiempos.
* **Pasada 2 (opcional tras `anclas:palabras`, coste 0 GPU):** lee `t0` de la palabra clave en `anclasPalabras.js`, actualiza `enSeg` en `guion.json` (respetando la curva crescendo) y re-corre `npm run audio` (reutiliza 100 % de caché TTS en ~3 s) + `npm run anclas:palabras`.

| Tramo | Beats | SFX/beat | SFX de bomba temático distinto por beat (no repetir `bomba_riser_hit` en todos) | SFX secundarios sugeridos (`enProgreso` / `enSeg`) |
|---|---|---:|---|---|
| **Inicio (0–20 %)** | 01–04 | **4** | B01 `puerta_golpe_cara` · B02 `barrido_papel` · B03 `moneda_cae` · B04 `alerta_ping` | `pop_titulo` (0.04 s), `moneda_cae` (0.28), `click_ui` (0.60), `whoosh_corto` (0.92) |
| **Cuerpo (20–60 %)** | 05–12 | **5** | B05 `llave_abrir` · B06 `succion_boveda` · B07 `pagina_voltea` · B08 `tictac_reloj` · B09 `puerta_boveda` · B10 `clank_metal` · B11 `whoosh_entrada` · B12 `sello_goma` | `pop_titulo` (0.04 s), 3 apoyos (`tictac_reloj`, `tecla_maquina`, `anillo_tintineo`, `barrido_papel`) entre `0.22..0.78`, transición en `0.93` |
| **Clímax (60–90 %)** | 13–18 | **7** | B13 `anillo_tintineo` · B14 `tecla_maquina` · B15 `impacto_suave` · B16 `pluma_firma` · B17 `babilonia_monedas_bolsa` · B18 `sello_llenado` | `pop_titulo` (0.04 s), 5 apoyos distribuidos entre `0.18..0.84` (`click_ui`, `tecla_maquina`, `moneda_cae`, `barrido_papel`, `rasgado_ticket`), transición en `0.94` |
| **Cierre (90–100 %)** | 19–21 | **5, 4, 4** | B19 `cierre_feliz` · B20 `rasgado_ticket` · B21 `confeti_pop` | B19: `pop_titulo` + 3 apoyos + `whoosh_corto`; B20: `pop_titulo` + `moneda_cae` + `rasgado_ticket` + `sello_goma`; B21: `pop_titulo` + `anillo_tintineo` + `confeti_pop` + `cierre_feliz` |

---

## 6. Dirección visual reproducible (Papel 2D Cinético v4, `@libreria/papel2d/index.js`)

> **Arquitectura obligatoria:** sigue el estándar de `proyectos/bancos_llaman_v2/` (`utileria/cajon.js` + `utileria/componentesCajon.js` + `utileria/fuentes.js`), **no** la arquitectura antigua de `cuenta_congelada/utileria/hielada.js`.
> * **Plano secuencia real:** `crearPlanoSecuencia2D({ totalBeats: 21, durViajeMitad: 0.36 })`, `TRANSICIONES = {}` (cero cortinillas opacas; `beat_01` entra limpio `entra: null`) y `NODOS_CAMARA_ACTO` en 5 actos.
> * **Mundo persistente + Avatar + Testigo:** `PALETAS` pastel claras (brillo `> 0.55`, contraste `<= 0.25`, cero violetas), 4 manchas de pintura fluida animadas, `crearAvatarAutorEstilizado` en primer plano (`primerPlano: true`, `zIndex: 19`, `y: 976`) con **4 cambios de costado** y **testigo «EL CAJÓN»** en `(618, 276)`.

### 6.1 Actos, paleta cerrada, testigo y coreografía de avatar

**Paleta cerrada `C` (sin violetas ni hex fuera de tabla):** `papel: '#FDF6E8'`, `tinta: '#1A1A1A'`, `oro: '#E8A92C'`, `oroRealce: '#F6C95A'`, `oroBorde: '#A9771A'`, `azul: '#1D4E89'`, `azulClaro: '#D6E4F5'`, `azulPapel: '#DEE6EE'`, `rojo: '#C43B2E'`, `verde: '#2E8B57'`, `verdePapel: '#E4EBD8'`, `ambar: '#E07B2E'`, `gris: '#9A938A'`, `madera: '#8A5A33'`, `blanco: '#FFFFFF'`, `crema: '#F6E8C9'`, `arena: '#EFE2CF'`, `durazno: '#F1D8CE'`.

| Acto | Beats | Fondo | Acento | Testigo «EL CAJÓN» `(618, 276)` | Avatar (`lado` · escala) |
|---|---|---|---|---|---|
| 1 · Gancho | 1–4 | `#F6E3A1` | `C.rojo` | Cajón abierto + etiqueta `LLENO` | `izq` · B01 `alerta` `1.06`, B02–03 `explica`, B04 `duda` |
| 2 · Etapas 1–2 | 5–8 | `#CDE3F2` | `C.azul` | Cajón gris + etiqueta `CON POLVO` / `GLOBAL` | `der` · B05 `explica`, B06 `alerta`, B07 `duda`, B08 `alerta` |
| 3 · Etapa 3 | 9–10 | `#F7CBBE` | `C.rojo` | Puerta cerrada + etiqueta `NO REGRESA` | `izq` · B09 `alerta`, B10 `duda` |
| 4 · Países | 11–14 | `#F3EAD7` | `C.ambar` | Cajón con `?` ámbar parpadeante `¿PLAZO?` | `der` · B11–12 `explica`, B13 `feliz`, B14 `explica` |
| 5 · 4 Pasos y Cierre | 15–21 | `#CFE9D6` | `C.verde` | Cajón abierto verde `ABIERTO` (15–20) → `TUYO` (21) | `izq` · B15–16 `explica`, B17 `feliz`, B18 `explica`, B19 `feliz`, B20 `alerta`, B21 `saludo` (`1.14`) |

### 6.2 Tablas exactas de código (`BOMBAS` y `TITULO` para `utileria/cajon.js`)

Cada `palabra` coincide literalmente con la locución de §4 y reemplaza la necesidad de `definir_bombas.mjs` (`cajon.js` resuelve `tBomba` vía `buscarPalabra(ANCLAS, B.palabra)`):

```js
export const BOMBAS = {
  1:  { texto: 'PERDER',      fondo: C.rojo,  color: C.blanco, fs: 70, palabra: 'perder',       occ: 0 },
  2:  { texto: 'OLVIDÓ',      fondo: C.ambar, color: C.tinta,  fs: 70, palabra: 'olvido',       occ: 0 },
  3:  { texto: 'BAJA',        fondo: C.rojo,  color: C.blanco, fs: 72, palabra: 'baja',         occ: 0 },
  4:  { texto: '3 ETAPAS',    fondo: C.azul,  color: C.blanco, fs: 64, palabra: 'tres',         occ: 0 },
  5:  { texto: 'SE DUERME',   fondo: C.azul,  color: C.blanco, fs: 60, palabra: 'duerme',       occ: 0 },
  6:  { texto: 'GLOBAL',      fondo: C.oro,   color: C.tinta,  fs: 70, palabra: 'global',       occ: 0 },
  7:  { texto: 'NUNCA',       fondo: C.rojo,  color: C.blanco, fs: 72, palabra: 'nunca',        occ: 0 },
  8:  { texto: 'ES TUYO',     fondo: C.verde, color: C.blanco, fs: 64, palabra: 'tuyo',         occ: 0 },
  9:  { texto: 'NO REGRESA',  fondo: C.rojo,  color: C.blanco, fs: 56, palabra: 'beneficencia', occ: 0 },
  10: { texto: 'SE QUEDA',    fondo: C.azul,  color: C.blanco, fs: 62, palabra: 'queda',        occ: 0 },
  11: { texto: 'MÁNDALO',     fondo: C.verde, color: C.blanco, fs: 64, palabra: 'mandale',      occ: 0 },
  12: { texto: 'AL ESTADO',   fondo: C.azul,  color: C.blanco, fs: 60, palabra: 'estatal',      occ: 0 },
  13: { texto: 'RECLAMAR',    fondo: C.verde, color: C.blanco, fs: 60, palabra: 'reclamar',     occ: 0 },
  14: { texto: 'INACTIVAS',   fondo: C.ambar, color: C.tinta,  fs: 60, palabra: 'inactivas',    occ: 0 },
  15: { texto: '4 PASOS',     fondo: C.verde, color: C.blanco, fs: 68, palabra: 'cuatro',       occ: 0 },
  16: { texto: 'TU LISTA',    fondo: C.azul,  color: C.blanco, fs: 64, palabra: 'lista',        occ: 0 },
  17: { texto: 'MOVIMIENTO',  fondo: C.verde, color: C.blanco, fs: 54, palabra: 'movimiento',   occ: 0 },
  18: { texto: 'TUS DATOS',   fondo: C.azul,  color: C.blanco, fs: 62, palabra: 'domicilio',    occ: 0 },
  19: { texto: 'TU FAMILIA',  fondo: C.verde, color: C.blanco, fs: 58, palabra: 'beneficiarios',occ: 0 },
  20: { texto: 'CIÉRRALA',    fondo: C.rojo,  color: C.blanco, fs: 64, palabra: 'cerrar',       occ: 0 },
  21: { texto: '¿CUÁNTAS?',   fondo: C.oro,   color: C.tinta,  fs: 60, palabra: 'cuantas',      occ: 0 },
};

export const TITULO = {
  1:  { texto: '¿CUENTA OLVIDADA?',      acento: 'OLVIDADA',     color: C.rojo },
  2:  { texto: 'MARTA SE OLVIDÓ',        acento: 'OLVIDÓ',       color: C.ambar },
  3:  { texto: 'EL SALDO BAJA SOLO',     acento: 'BAJA',         color: C.rojo },
  4:  { texto: '3 ETAPAS',               acento: '3 ETAPAS',     color: C.azul },
  5:  { texto: '1: SE DUERME',           acento: 'DUERME',       color: C.azul },
  6:  { texto: '2: SALE DE TU CUENTA',   acento: 'SALE',         color: C.oroBorde },
  7:  { texto: 'EL AVISO',               acento: 'AVISO',        color: C.rojo },
  8:  { texto: 'TODAVÍA ES TUYO',        acento: 'TUYO',         color: C.verde },
  9:  { texto: '3: YA NO REGRESA',       acento: 'NO REGRESA',   color: C.rojo },
  10: { texto: '¿Y SI ES MÁS?',          acento: 'MÁS',          color: C.azul },
  11: { texto: 'MÁNDASELO',              acento: 'MÁNDASELO',    color: C.verde },
  12: { texto: 'EN EE. UU.',             acento: 'EE. UU.',      color: C.azul },
  13: { texto: 'SE PUEDE RECLAMAR',      acento: 'RECLAMAR',     color: C.verde },
  14: { texto: 'RESTO DE LATINOAMÉRICA', acento: 'LATINOAMÉRICA',color: C.ambar },
  15: { texto: '4 PASOS',                acento: '4 PASOS',      color: C.verde },
  16: { texto: '1: HAZ LA LISTA',        acento: 'LISTA',        color: C.azul },
  17: { texto: '2: MUÉVELA',             acento: 'MUÉVELA',      color: C.verde },
  18: { texto: '3: TUS DATOS',           acento: 'DATOS',        color: C.azul },
  19: { texto: '4: BENEFICIARIOS',       acento: 'BENEFICIARIOS',color: C.verde },
  20: { texto: 'LA QUE NO USES',         acento: 'NO USES',      color: C.rojo },
  21: { texto: 'REVISA HOY',             acento: 'HOY',          color: C.oroBorde },
};
```

### 6.3 Catálogo SVG (`utileria/componentesCajon.js`) y reglas de encuadre anti-solapes

**Zonas duras (`720×1280`):** Titular `y 64–236` · Bomba `y 240–340` · Testigo `(618, 276)` · **Héroe `x 36–674, y 340–856`** (centrar héroes en `x = 360, y = 595..610`, escala `0.86..0.96` para dejar aire bajo la bomba y sobre los subtítulos) · Subtítulos `y 872–960` · Prohibido Shorts `x > 674` o `y > 980`.

**Tipografía y trazos dentro de SVGs:**
* Trazos `#1A1A1A` de `4–6.5 px`, relleno `C.papel` / `C.crema`, cero emojis Unicode.
* **No usar `44 px` dentro de botones/etiquetas SVG:** dentro de tarjetas de `500–580 px`, usa `>= 20–24 px` para etiquetas y `>= 44 px` solo para **cifras gigantes o titulares principales** (p. ej. `90 DÍAS`, `3 ETAPAS`, `4 PASOS`), dejando siempre `>= 24 px` de margen interior a los bordes para que ningún texto pise el marco.
* **`lint_beats.mjs` anti-monotonía (`maxPermitido = Math.floor(21 * 0.45) = 9` beats):** ningún helper que empiece por `crear...` (salvo `crearParticulas` y `crearAnillo`, ignorados por el linter) puede usarse en más de **9 beats**.

| Componente (`componentesCajon.js`) | `viewBox` / tamaño base | Métodos animables | Beats donde se usa (`<= 9`) |
|---|---|---|---|
| `crearCajon(padre, opts)` | `480×420` | `.abrir(q)`, `.polvo(q)`, `.sellar(txt, q)` | B01, B02, B05, B15, B20 (**5**) |
| `crearSiluetaPersona(padre, opts)` | `360×380` | `.mover(q)`, `.mostrarId(q)`, `.entregarLlave(q)` | B02, B08, B11, B19 (**4**) |
| `crearCalendarioComision(padre)` | `540×420` | `.pasarHoja(q)`, `.sacarMoneda(q, t)` | B03 (**1**) |
| `crearTresPuertas(padre)` | `580×400` | `.abrirPuerta(i, q)`, `.pulsarTres(t)` | B04 (**1**) |
| `crearTarjetaCandado(padre)` | `520×340` | `.telarana(q)`, `.cerrarCandado(q)` | B05 (**1**) |
| `crearCintaCuentaGlobal(padre)` | `580×420` | `.rodarCinta(t, q)`, `.apilarAlto(q)` | B06, B10 (**2**) |
| `crearSobreAviso(padre)` | `560×420` | `.viajar(q)`, `.redireccionar(q)`, `.contar90(q)` | B07, B18 (**2**) |
| `crearRelojArena(padre)` | `260×340` | `.caerArena(t)` | B08 (**1**) |
| `crearPuertaBeneficencia(padre)` | `500×420` | `.cerrarPuerta(q)`, `.estampar(q)` | B09 (**1**) |
| `crearTelefonoCompartir(padre)` | `460×420` | `.enviar(q, t)` | B11 (**1**) |
| `crearEdificioEstatal(padre)` | `580×400` | `.transferir(q)` | B12 (**1**) |
| `crearBuscadorGratis(padre, opts)` | `560×400` | `.escribir(txt, q)`, `.mostrarGratis(q)` | B13, B14 (**2**) |
| `crearTableroPasos(padre, opts)` | `580×420` | `.activarPaso(n, q)`, `.completar(q)` | B15, B16, B17, B18, B19 (**5**) |
| `crearTarjetaResumen(padre)` | `580×440` | `.revelar(q)`, `.latirCierre(t)` | B21 (**1**) |
| `crearParticulas(padre, opts)` | determinista (`hash01`) | `.actualizar(t, opts)` (ignorado en anti-monotonía) | Todos los beats (`capas.frente` y `capas.medio`) |

### 6.4 Especificación por beat (Plantilla · Héroe · Palabra · Cámara)

Reglas de cámara obligatorias: máximo 1 `sacudidaFuerte` cada 3 beats; en `closeup`, usar `orig` cercano al centro (`[360, 595]`) y `zoom <= 1.12` para no sacar al testigo `(618, 276)` fuera de pantalla; si `tBomba > 0.85 * duracion`, poner `fxImpacto: false` para que el flash blanco no lave el fotograma al 92 %.

| # | Plantilla | Héroe (≥ 55 % ancho) y palabra clave | Capas `medio` / `frente` + Fase C viva hasta `duracion` | Cámara |
|---|---|---|---|---|
| 01 | **A** | **Frame 0 legible:** `crearCajon` abierto lleno de monedas en `(360, 595)`. En `perder` (`tBomba`), se cierra de golpe y deja hueco oscuro | `poblarFondoPapel` + `crearParticulas(moneda)` | `sacudidaFuerte: true`, `fxImpacto: true`, `entra: null` |
| 02 | **B** | `crearSiluetaPersona` (`marta_caja`) sale en `trabajo`; `crearCajon` queda atrás y se cubre de polvo en `olvido` (`tBomba`) | `poblarFondoPapel` + polvo de papel flotando | `pan` lateral suave izq→der |
| 03 | **C** | `crearCalendarioComision`: hojas pasan en `anos`; mano saca moneda en `comisiones` y baja barra de saldo en `baja` (`tBomba`) | `poblarFondoPapel` + `crearParticulas(moneda)` | `punch` en `comisiones` y `baja` |
| 04 | **C** | `crearTresPuertas` (`1`, `2`, `3`): puerta 3 con `?` rojo pulsa en `tres` (`tBomba`); sello `COMENTA` en `comentarios` | `poblarFondoPapel` + `crearParticulas(destello)` | `closeup` `1.08` hacia puerta 3 |
| 05 | **A** | `crearCajon` + `crearTarjetaCandado`: telaraña baja en `duerme` (`tBomba`), candado cierra tarjeta en `limitan` | `poblarFondoPapel` + `crearParticulas(destello)` | `punch` en `duerme` |
| 06 | **B** | `crearCintaCuentaGlobal`: monedas viajan por cinta en `sale` hacia caja gigante `CUENTA GLOBAL` en `global` (`tBomba`) | `poblarFondoPapel` + `crearParticulas(moneda)` | `pan` siguiendo monedas |
| 07 | **D** | `crearSobreAviso`: contador `90 DÍAS` en `noventa`; sobre llega a casa vacía y rebota con `?` en `nunca` (`tBomba`) | `poblarFondoPapel` + `crearParticulas(x)` | `sacudidaFuerte: true` en `nunca` |
| 08 | **B** | `crearSiluetaPersona` (`marta_id`) recupera la caja en `tuyo` (`tBomba`); `crearRelojArena` corre al lado en `reloj` | `poblarFondoPapel` + arena/destellos | `closeup` `1.08` al reloj en `reloj` |
| 09 | **A** | `crearPuertaBeneficencia`: puerta se cierra en `beneficencia` (`tBomba`) y estampa sello rojo `NO REGRESA` | `poblarFondoPapel` + `crearParticulas(x)` | `sacudidaFuerte: true`, `fxImpacto: true` |
| 10 | **E** | `crearCintaCuentaGlobal` (modo pila alta): pila supera línea `TOPE` en `supera` y queda fija dentro en `queda` (`tBomba`) | `poblarFondoPapel` + `crearParticulas(moneda)` | `closeup` `1.10` a la línea `TOPE` |
| 11 | **F** | `crearTelefonoCompartir` envía tarjeta de video a `crearSiluetaPersona` (`viajero` con maleta) en `mandale` (`tBomba`) | `poblarFondoPapel` + `crearParticulas(destello)` | `pan` hacia viajero |
| 12 | **D** | `crearEdificioEstatal`: rótulo `EE. UU.` en `estados`; caja cruza hacia edificio `GOBIERNO ESTATAL` en `estatal` (`tBomba`) | `poblarFondoPapel` + `crearParticulas(destello)` | `pan` horizontal suave |
| 13 | **F** | `crearBuscadorGratis` (EE. UU.): lupa recorre en `busca`, check + sello `GRATIS` en `reclamar` (`tBomba`) | `poblarFondoPapel` + `crearParticulas(check)` | `closeup` `1.08` a `GRATIS` |
| 14 | **E** | `crearBuscadorGratis` (LATAM): barra teclea `cuentas inactivas` en `inactivas` (`tBomba`) + icono calendario | `poblarFondoPapel` + `crearParticulas(destello)` | `punch` en `inactivas` |
| 15 | **C** | `crearCajon` + `crearTableroPasos` con 4 casillas vacías; se iluminan 1..4 en `cuatro` (`tBomba`) y destaca casilla 4 en `familia` | `poblarFondoPapel` + `crearParticulas(destello)` | `closeup` `1.07` al tablero |
| 16 | **F** | `crearTableroPasos` (`1/4 · LISTA`): lista de cuentas se llena con correos y tarjetas en `lista` (`tBomba`) | `poblarFondoPapel` + `crearParticulas(check)` | `punch` en `lista` |
| 17 | **B** | `crearTableroPasos` (`2/4 · MUEVE`): moneda entra, rompe telaraña en `movimiento` (`tBomba`) y sale comprobante | `poblarFondoPapel` + `crearParticulas(moneda)` | `punch` en `movimiento` |
| 18 | **D** | `crearTableroPasos` (`3/4 · DATOS`) + `crearSobreAviso`: ruta corregida llega al domicilio nuevo en `domicilio` (`tBomba`) | `poblarFondoPapel` + `crearParticulas(check)` | `pan` siguiendo al sobre |
| 19 | **F** | `crearTableroPasos` (`4/4 · BENEFICIARIOS`) + `crearSiluetaPersona` (`familia`): recibe llave del cajón en `beneficiarios` (`tBomba`) | `poblarFondoPapel` + `crearParticulas(destello)` | `closeup` `1.08` a la llave |
| 20 | **A** | `crearCajon` vaciado se cierra con sello `CANCELADA` + constancia en `cerrar` (`tBomba`) | `poblarFondoPapel` + `crearParticulas(check)` | `sacudidaFuerte: true` en `cerrar` |
| 21 | **F** | `crearTarjetaResumen` (**tarjeta guardable quieta ≥ 3 s** con 3 etapas + 4 pasos + texto pequeño `Informativo, no es asesoría legal ni financiera`). Mantener destellos en `areaHeroe` y cursor vivo para pasar detector de congelamiento | `poblarFondoPapel` + `crearParticulas(destello)` + `crearAnillo` | Cámara casi fija `[1.0, 1.02]` |

**Obligatorio en todos los beats:** `4 capas` activas (`fondo`, `medio`, `heroe`, `frente` vía `poblarFondoPapel` + prop héroe + `crearParticulas`); 3 fases reales (`entrada`, impacto en `tBomba`, `Fase C` continua hasta `duracion`); cero `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame` o CSS `transition`; cero emojis Unicode en SVG; prohibida transición `X5`.

---

## 7. Ejecución reproducible (desde `C:\Users\Jean\Desktop\VIDEOCODE`)

**Fase 0.** Revisar §3. Crear `proyecto.json`, `proyecto.js`, `index.html`, `guion.json` (con `titularSugerido` y `palabraAcento` de §4/§6.2, **sin** `duracionMinSeg`), `beats/`, `utileria/` (`cajon.js`, `componentesCajon.js`, `fuentes.js`) tomando como molde `proyectos/bancos_llaman_v2/`. **No crear `definir_bombas.mjs`.**

**Compuerta 1 (bloqueante, 0 tokens visuales):**
```bash
npm run pre:vuelo -- --proyecto=cuenta_olvidada
npm run audio -- --proyecto=cuenta_olvidada
npm run anclas:palabras -- --proyecto=cuenta_olvidada
node scripts/auditoria_qa.mjs --proyecto=cuenta_olvidada --solo-guion-audio
```
* Exigir `qa_guion_audio.json` con `estado_general === "aprobado"` (0 fallos, 0 alertas).
* Verificar arranque de voz por script (`beat_01` `vozIni <= 0.15` y `t0` de `"perder" < 3.0` en `anclasPalabras.js`). Ante un fallo de Qwen3-TTS, leer `stderr` antes de reintentar (no repetir a ciegas).

**Compuerta 2 (visual por tandas reales de `estado_plan.mjs` para 21 beats: `1-6`, `7-12`, `13-18`, `19-21`):**
```bash
npm run esqueleto:beat -- --proyecto=cuenta_olvidada --modo=papel2d --todos
# Sustituir cada tanda usando armarBeat (cajon.js) + componentesCajon.js
npm run pre:vuelo -- --proyecto=cuenta_olvidada
npm run ver:beats -- --proyecto=cuenta_olvidada --beats=1..6
# OBLIGATORIO (requiere modelo con visión): abrir salida/cuenta_olvidada/ver_beats.png
# Verificar: 0 solapes texto/caja, bomba/testigo/subtítulos libres, frame 0 legible, sin flash en 92%
node scripts/estado_plan.mjs --proyecto=cuenta_olvidada --visto=1-6
# Repetir el ciclo para --beats=7..12 (--visto=7-12), --beats=13..18 (--visto=13-18) y --beats=19..21 (--visto=19-21)
```

> **Advertencia sobre modelos sin visión:** un modelo sin visión **no** puede validar solapes ni encuadres en `ver_beats.png` (los scripts de QA/congelamiento no detectan texto desbordado ni recortes de `closeup`). Para replicar la calidad gráfica final, ejecuta las tandas visuales y la revisión de `ver_beats.png` con un modelo multimodal (con visión).

**Cierre, audio pro y render final:**
```bash
npm run ver:beats -- --proyecto=cuenta_olvidada --solo-analizar
npm run preview -- --proyecto=cuenta_olvidada
npm run qa -- --proyecto=cuenta_olvidada
npm run mezcla:pro -- --proyecto=cuenta_olvidada --publicar
npm run auditar:audio -- --proyecto=cuenta_olvidada
npm run qa -- --proyecto=cuenta_olvidada
npm run render:rapido -- --proyecto=cuenta_olvidada
# Extraer fotogramas clave del MP4 final, revisar con visión y aprobar:
node scripts/estado_plan.mjs --proyecto=cuenta_olvidada --visto=mp4
npm run tokens:runs
npm run aprendizajes
```
Escucha humana obligatoria de `salida/cuenta_olvidada/mezcla_pro.wav` y revisión completa de `cuenta_olvidada.mp4` antes de publicar.

---

## 8. Publicación

* **Portada:** frame 0 con `¿CUENTA OLVIDADA?`.
* **Descripción:**
```text
Cuenta de banco sin usar: cuándo puedes perder ese dinero y 4 pasos para evitarlo.
Informativo, no es asesoría legal ni financiera.
#banco #dinero #finanzaspersonales
```
* **Comentario fijado:** `Los 4 pasos: 1) Lista todas tus cuentas. 2) Haz un movimiento en las que conserves. 3) Actualiza domicilio, teléfono y correo. 4) Nombra beneficiarios y avísales. En EE. UU. busca gratis en la página oficial de tu estado (o en MissingMoney.com).`
* **Cadencia:** un solo reel ese día. `cuenta_congelada` salió a las 08:00 según el reporte; confirmar si esa hora es del Pacífico (serían las 11:00 en Ecuador).

---

## 9. Metas y siguiente paso

Metas propias, no normas de Facebook. Medir a las 3 h, 24 h y 72 h.

| Métrica | Meta | Si no se cumple |
|---|---|---|
| Promedio visto | ≥ 40 s | Revisar beats 1–4 |
| Vistas a 72 h | piso 3.000 · bueno 12.000 | Probar gancho B en un archivo distinto |
| Guardados por 1.000 vistas | ≥ 5 | Reforzar la tarjeta del beat 21 |
| Compartidos por 1.000 vistas | ≥ 3 | Cambiar el beat 11 |
| Comentarios | ≥ 5 | Hacer la pregunta del beat 4 más concreta |

**Gancho B:** «Quizá dejaste dinero en la cuenta de un trabajo anterior. Puede que ya no esté donde crees.»

**Versión 2:** `proyectos/cuenta_olvidada_v2/plan.md` prueba otro enfoque del mismo tema. Publicar con al menos 72 h de diferencia.

---

## 10. Estado

- [ ] Fase 0: datos y estructura
- [ ] Compuerta 1 en verde
- [ ] Beats `1–6` · `7–12` · `13–18` · `19–21` aprobados con visión (`--visto`)
- [ ] QA, mezcla, render, escucha humana
- [ ] Publicar y anotar métricas
