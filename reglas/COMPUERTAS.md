# Compuertas de calidad

Valen para lo que `npm run cerrar` fabrica (Pesado y los videos ya empezados) y, la última, para los cambios de `libreria/` o `motor/` que afectan a sus imágenes. Flash 3D lleva sus propios controles en `vc-directo` y no necesita leer esto.

## Ritmo visual (compuerta obligatoria antes del render)

- `npm run ritmo -- --proyecto=<id>` debe quedar en verde: ningún tramo de más de 3 s sin algo nuevo y al menos 2 cambios en los primeros 3 s.
- Cada beat narrativo lleva de 2 a 4 planos (`componerEscenaCine`, cada plano con su `tipo`).
- Un beat de infografía se marca con `// @modo infografico`: cada 2 s como máximo entra, se transforma o sale un elemento.
- La respiración de cámara y los temblores son adorno: nunca la única animación (no cuentan en la medición).

## Auditoría visual (compuerta obligatoria antes del render)

- `npm run auditar:visual -- --proyecto=<id>` debe quedar en verde: rótulos ≥ 28 px reales y sin desenfoque, rostros sin tapar y ningún objeto flotando.
- Todo objeto va sobre `crearMesaCine` o `crearPedestalCine`; quien se sienta a la mesa usa `socketAsiento` + `socketSuperficie` (la silla sale sola).
- Un prop nuevo con sombra de contacto lleva `data-vc-apoyo`; los letreros de decorado llevan `data-vc-ambiente`.

## Piezas reconocibles (compuerta obligatoria en 3D y con referencia)

- **Juzgar es abrir la imagen a tamaño completo.** La hoja solo sirve para elegir cuáles, y una pieza se abre siempre. `ver_beats.png` es una miniatura, y ningún puntaje ("riqueza 100", "todo en verde") dice si la piel parece piel.
- Con referencia, quien dirige y quien dibuja abren sus fotogramas; nunca se pasa solo descrita con palabras.
- `npm run piezas -- --proyecto=<id>` captura las piezas de `piezas.json` sin rótulos y junto a la referencia. Las juzga a ciegas un agente nuevo; quien dibuja no juzga ni edita el juicio. Sin aprobarse no hay render.
- En Estudio 3D sin referencia, que la piel o el pelo de un personaje parezcan de vinilo o plastilina es un aviso (`acabado_muneco`), no un bloqueo. Objetos, formas mal hechas y defectos graves sí bloquean.
- Las piezas se terminan **antes** de animar, y se repiten si cambia el enfoque.

## Estética calibrada (compuerta obligatoria antes de publicar)

- `npm run auditar:estetica -- --proyecto=<id>` puntúa el MP4 0–100 contra un modelo aprendido de referencias buenas (Stupy Doo + `referencias/`) y de nuestros videos de bajo rendimiento (`salida/`). Bajo el umbral, `mezcla:pro --publicar` queda bloqueado.
- Lee los motivos por beat y `salida/<id>/estetica_peores.png`; corrige la composición, no maquilles la métrica (nada de ruido o texturas falsas para "llenar" cuadro).
- Nuevas referencias buenas: `npm run stupy:video -- <id>` o una carpeta en `referencias/`; luego `npm run calibrar:estetica`. Nunca edites `reglas/modelo_estetico.json` a mano.
- `--forzar` es solo del dueño (terminal interactiva + id del proyecto). Los agentes no pueden saltarse compuertas.

## Regresión visual (compuerta para cambios que afectan a sus imágenes)

- El hook `.githooks/pre-commit` (se instala con `npm run hooks:instalar`) exige `npm run regresion:visual` en verde solo si el commit cambia algo de `libreria/` o `motor/` que usan las imágenes del set (lo calcula `scripts/regresion_alcance.mjs`; fuentes y estilos cuentan siempre). Lo demás, como las piezas 3D, no la pide: no la corras.
- `regresion:visual` vuelve a dibujar el set dorado (20 fotogramas de demos: planos maestros, personaje, cine artesanal y fábrica clásica; ningún video del canal) y lo compara al píxel con `reglas/regresion_visual/`. El render es determinista: cualquier diferencia es un cambio real. También falla si el juez estético baja más de 3 puntos.
- Si el cambio es intencional, el coordinador enseña al dueño la imagen que indica `regresion:visual` en el chat (dorado | actual | diferencia, o todos los fotogramas si aún no hay referencia). Solo si **él** aprueba en el chat, corre una vez `npm run regresion:aprobar -- --confirmado-en-chat`: el permiso vale para esos fotogramas y ninguno más. Los agentes no aprueban el set dorado por su cuenta, no lo editan a mano y nunca usan `git commit --no-verify`.
- Reparto de trabajo: los modelos de producción solo llenan `escenas.json` con planos maestros (el esquema rechaza coordenadas, plantillas clásicas y `custom` sin aprobación). Los cambios a `libreria/` los hace un modelo fuerte y solo entran con la regresión en verde o aprobada por el dueño.
