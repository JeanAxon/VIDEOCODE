# FICHA_ESCENAS — panza_25 (COMPLETO: B01–B09, 46 planos)

## Estado de producción
- **46/46 planos implementados** en `proyectos/panza_25/utileria/planos.js` (Tanda 1: B01–B05 planos 01–26 · Tanda 2: B06–B09 planos 27–46).
- **Legado eliminado:** bloque `=== LEGADO TANDA 2 ===` e import `_reuso/comer_rapido_saciedad/utileria/piezas.js` retirados.
- **Validaciones locales (0 tokens):** `node --check`, `npm run pre:vuelo -- --proyecto=panza_25` y `npm run partitura -- --proyecto=panza_25` (65 acciones, 0 huecos, 0 atascos) en verde.

## Helpers y paleta (`utileria/planos.js`)
- `PALETA`: tinta `#1E2738`, crema `#F2EDE2`, verde `#22C58B`, alerta `#F59E0B`, rojo `#E05252`, azul `#38BDF8`, nocheBase `#18243F`, nocheAlta `#25365B`, cianFrio `#7AD7F0`, amanecerLuz `#FFE2A8`.
- `PROTA` / `conPanza(panza, encorva)`: `hombre`, `copete`, sin lentes, camiseta turquesa `#25C28E`.
- `AMIGO`: `hombre`, `rizado`, lentes, camiseta coral `#F2764F`, `panza: 0.78`, `encorva: 14`.
- `placa(texto, x=360, y=92, opts)` (máx. 1 placa/plano, 1–3 palabras, ≥ 28 px), `tacha(...)`, `CAM_DIA`.
- Escenarios sin velo oscuro (sin `colgante`): `escDormitorio`, `escOficina`, `escParque`, `escCocina`, `escSala` + `escDormitorioLat('noche'|'amanecer')` (sin cama frontal duplicada).
- Helpers Tanda 2: `pisoDorm`, `luzRayosAmanecer`, `ondasEstres`, `senalesGrasa(modo:'alerta'|'freno')`, `pantallaCelular315`, `panelListaHabitos`, `indicadorRopaHolgada`.

## Arco de continuidad y luz (B01–B09)
- B01 (`dormitorio` `dia`): espejo + cinta (`0.12 → 0.72`).
- B02 (`oficina` `dia→atardecer→noche` → `parque` `dia` → `escalera_elevador` `dia`).
- B03 (`oficina` `dia`): café dulce/botana (`0.55 → 0.85`) → agua/café solo.
- B04 (`cocina` `dia` → `sala` `dia`): `plato_vacio`, `poseAbdominal` (`0.85`), `FALTAN 2`.
- B05 (`cocina` `dia` → `oficina` `dia` → `barra_cocina` `dia`): `ticket_caro`, proteína barata (`0.85 → 0.50`).
- B06 (`sala` `dia` soleada, 6 planos 27–32): `tarjeta_gym` + hoja `ENERO` a `papelera_interior` → `colchoneta_ejercicio` → `poseSentadilla` → `poseLagartija` → curl `mancuernaMano` (`0.50 → 0.30`).
- B07 (`dormitorio` **`noche` azul `#18243F`–`#25365B`**, 4 planos 33–36, **único bloque oscuro**): `cama_lateral` + `poseAcostado` + `celular_noche` (`3:15 AM` cian `#7AD7F0`) + ondas coral-ámbar + `senales_grasa` ámbar sobre `panza: 0.30`.
- B08 (`dormitorio` penumbra lámpara `luz: 1→0` → **`amanecer` dorado**, 4 planos 37–40): deja `celular_noche` boca abajo en `mesita_noche` → `poseAcostado({ dormido: true })` (`7–8 H`) → `senales_grasa` frenadas en verde → `poseEstirar` (`panza: 0.12`).
- B09 (`dormitorio` `dia` → `oficina` `dia`, 6 planos 41–46): callback exacto espejo + `cintaMetrica(0.12, { holgada: true })` → `lista_habitos` (`1 · CAMINA / 2 · FUERZA / 3 · 7–8 H`) → `primerPlano` (`¿CUÁL?`, `dedo`) → `ropa_favorita` holgada → corte cómico `AMIGO` en `silla_oficina` (`reclinada: 0.8`) sorbiendo `vaso_cafe_dulce` + `bolsa_botana` (`MÁNDASELO`).

## Contrato `escenas.json` (B06–B09 verificados 100%)
- B06: `tarjeta_gym`, `papelera_interior`, `colchoneta_ejercicio`, `prota`, `mancuerna` (0 faltantes).
- B07: `cama_lateral`, `celular_noche`, `prota`, `senales_grasa` (0 faltantes).
- B08: `mesita_noche`, `celular_noche`, `cama_lateral`, `prota`, `senales_grasa` (0 faltantes; `senales_grasa` se apaga hasta `t = 0.65 s` en P40).
- B09: `cinta_metrica`, `lista_habitos`, `prota`, `ropa_favorita`, `amigo`, `silla_oficina`, `vaso_cafe_dulce` (0 faltantes).

## Hallazgos heredados de Tanda 1 (para corregir antes de `npm run fotos`)
1. `antebrazo` importado en línea 6 y usado en B04 P20 (no exportado por `@libreria/personajes2d/index.js` → `SyntaxError` al cargar `planos.js`). En B09 P43 ya se usa `dedo`.
2. `popote: true` en B03 (P10–P14) lanza `TypeError: c.startsWith is not a function` en `libreria/escenarios2d/objetos.js:6` (`popote` espera color string como `'#E05252'`). En B09 ya se pasa `'#E05252'`.

## Puntos visuales a revisar en `npm run fotos`
- P27/P28: alineación de `tarjeta_gym` en mano (`s = 6.2`) y entrada en `papelera_interior` (`x = 526`).
- P31: contacto manos/pies de `poseLagartija` (`y = 816, e = 0.72`) sobre `colchoneta_ejercicio` (`y = 836, s = 3.05`).
- P33/P35/P36/P38: apoyo de cabeza en almohada (`poseAcostado` `x = 496, y = 818, e = 0.62` en `cama_lateral` `x = 472, y = 955, s = 2.75`) y encuadre del pulso ámbar / `senales_grasa`.
- P37/P38: tono de pared `noche` profunda vs `amanecer` dorado en `escDormitorioLat` y posición del `celular_noche` boca abajo sobre `mesita_noche`.
- P42/P43/P44/P46: separación `lista_habitos` vs cara, posición de `dedo(prota, 536, 650)`, y popote del `vaso_cafe_dulce` en mano de `AMIGO`.
