---
name: vc-piezas3d
description: Enseña a construir y corregir una pieza 3D (objeto, persona, mano, lugar o material) que se reconozca a primera vista, mirando la captura a tamaño completo y corrigiendo una falla por vuelta. Úsala siempre antes de modelar cualquier pieza 3D nueva para un video o un ejercicio de la escuela.
---

# Piezas 3D que se reconocen

Tu código no dice si la pieza está bien. **La imagen sí.** Trabaja con razonamiento medio o bajo: la calidad sale de mirar, no de escribir más.

## Método (máximo 3 vueltas)
1. **Antes de escribir**, di en una línea qué 3 rasgos hacen que la pieza se reconozca solo por su silueta. Empieza por esos.
2. **Reutiliza código antes de modelar (cero visión en otros proyectos):** importa directo desde `@libreria/piezas3d/index.js` (lee solo `libreria/piezas3d/GUIA.md`: ya incluye `malla`, `mano`, `mano_fina`, `cabeza`, `ojo`, `oreja`, `agarres`, `zapato` y `espejo`). Si la pieza ya existe en otro video del canal, búscala en `npm run piezas:inventario -- --buscar=<x> --estilo=3d` y cópiala con `npm run piezas:reutilizar` en vez de pedir fotos del otro proyecto para rehacerla a ojo. No vuelvas a escribir `malla.js` ni piezas que ya existen.
3. Sácala con `npm run fotos` (`--limpio`, y `--recorte=x,y,ancho,alto --escala=2` para un detalle; `--pagina=banco --fotos="v:<vista>"` si el proyecto tiene banco de piezas). Abre la captura a tamaño completo, nunca una hoja de miniaturas, y ponla junto a la referencia.
   Pieza suelta de `utileria/`, sin escena todavía: `npm run directo -- --proyecto=<id> --paso=banco --esperar-cola` (cualquier modo) hace una hoja con vistas, fondos, tamaño y movimiento, y avisa de lo que flota, se hunde o no se ve.
4. Escribe qué **ves**: qué parece, cada parte con «bien» o «mal» (también las que no has tocado), cuál es la falla mayor y qué forma cambias.
5. Corrige solo esa falla. Primero la silueta, luego las uniones, luego el material y al final los detalles.

## Lecciones (izquierda, roja: mal; derecha, verde: bien)

### 1. Una cara no es una bola con piezas pegadas → `lecciones/1_cara.png`
Mal: ojo, nariz, boca y ceja flotan sobre una esfera. Bien: el cráneo se estrecha en la barbilla, los párpados cortan el ojo, la boca sigue la curva de la piel y el pelo son mechones con volumen.
**Regla:** deforma el volumen de base hasta que se reconozca sin rasgos; después hunde o apoya cada rasgo en él.

### 2. Lo que se toca, se une → `lecciones/2_union.png`
Mal: la cicatriz es una varilla puesta encima, los puntos son discos y la rodilla muestra la junta. Bien: los dedos rodean el borde del celular y la yema cae justo sobre el botón.
**Regla:** en cada contacto algo se hunde, se curva o tapa a lo otro. Si se ve el corte entre dos formas, mete una dentro de la otra o usa un solo `tubo` continuo.

### 3. El material se confunde por su dibujo → `lecciones/3_material.png`
Mal: rayas paralelas y motas sobre un cilindro se leen como madera. Bien: piel lisa de un solo tono; la forma de los dedos y las uñas la explican.
**Regla:** piel y plástico van **sin** textura. Rayas paralelas solo para madera; trama fina solo para tela. Si dudas, quita la textura.

### 4. Más detalle no arregla una forma mala
Mal: muchos óvalos sueltos para hacer grasa se leyeron como semillas.
**Regla:** si no se reconoce, borra detalles y cambia la forma grande. Una masa continua con relieve suave vale más que cien piezas sueltas. Agua, sangre, espuma, vapor, humo, polvo o tela mojada ya existen: `npm run piezas:reutilizar -- --proyecto=<id> --pieza=piezas_directo/efectos.js`.

### 5. Lo que sobresale se mira primero → `lecciones/4_puntas.png`
Mal: orejas hechas con un `tubo` aplastado, con el borde en tramos rectos y un botoncito en la punta; tres vueltas seguidas sin que nadie las nombrara. Bien: una hoja gruesa de borde curvo continuo, con la base hundida en la cabeza y un hueco suave al frente.
**Regla:** orejas, dedos, asas y puntas dibujan la silueta. Para una forma plana y redondeada deforma una `bola` con muchos segmentos; `tubo` es para formas largas.

### 6. Tocar no es sujetar → `lecciones/5_agarre.png`
Mal: cuatro dedos rectos detrás del billete y el pulgar en el borde. Hay contacto, pero de frente la mano parece un muñón y de espaldas dice «alto». Bien: el pulgar entra en el papel, el índice aprieta justo detrás y los otros tres se recogen a la vista.
**Regla:** un agarre se juzga desde la cámara: se ven el pulgar y al menos dos dedos más, doblados. Para algo fino usa la pose de pinza de `proyectos/_pruebas/escuela_gemini/ejercicios/02_mano_billete/pieza.js`.

### 7. La expresión está en las cejas y el párpado → `lecciones/6_expresion.png`
Mal: cejas gruesas que bajan hacia la nariz y una barra recta sobre el ojo dan enfado o sueño, aunque la boca sonría. Bien: ceja fina en arco, con el extremo interior igual o más alto; párpado curvo que abraza el globo y deja ver la pupila; nariz de un solo volumen con punta redonda.
**Regla:** tapa la boca con la mano: la emoción debe leerse igual. El pelo no deja asomar un casquete liso y el cuello es corto.

### 8. La ropa va por capas → `lecciones/7_ropa.png`
Mal: la chaqueta tapa la blusa y solo asoman retazos. Bien: el hueco entre las solapas se llena de una sola pieza, del cuello al cruce.
**Regla:** ordena las capas de dentro afuera (piel, blusa, chaqueta, solapa) y separa cada una lo justo en toda su superficie. Míralo de frente y de tres cuartos.

### 9. Un lugar es un escenario, no una foto de muebles → `lecciones/8_lugar.png`
Mal: mesa, nevera y estufa llenan la toma principal y el personaje no cabe. Bien: queda sitio para verlo de cuerpo entero, con la ventana y dos o tres cosas que dicen dónde está.
**Regla:** coloca primero a la persona y la cámara, y después los muebles alrededor. La luz entra por algo que se ve. La tela lleva pliegues, nunca es una tabla. Dos o tres huellas de uso (algo mordido, movido o arrugado) bastan para que se sienta habitado.

### 10. Cada gesto se revisa de cerca y sin su nombre → `lecciones/9_actuacion.png`
Mal: al hablar, el labio de arriba flota suelto; «preocupada» con el párpado a media asta parece aburrida. Bien: la boca abierta es un solo anillo con las comisuras unidas, interior oscuro y dientes; la preocupación abre los ojos y sube el extremo interior de las cejas.
**Regla:** tapa el nombre de la pose y di qué siente. Si dudas, está mal. Al cerrar, el ojo no deja nada blanco. Mira también el punto medio entre dos poses. Una persona que ya actúa: `proyectos/_pruebas/escuela_gemini/ejercicios/05_mujer_actua/pieza.js`.

## Practicar
`npm run escuela -- --ejercicio=<id> --capturar` dibuja la pieza en grande y girada. Los ejercicios están en `proyectos/_pruebas/escuela_gemini/`.

## Quién escribe las lecciones
Lo que corrige el dueño se anota al momento con `--paso=leccion` y se lee con `--paso=lecciones --sobre=<tema>` (`scripts/directo_lecciones.mjs`). Las de esta página las añade quien dirige, con una imagen real de un ejercicio. Entra una lección cuando la falla se repite o el espectador la notaría en 2 segundos. Máximo 10: para agregar otra, une o quita una.
