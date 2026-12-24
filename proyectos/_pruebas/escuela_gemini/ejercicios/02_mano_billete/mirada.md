## Vuelta 1
- **Parece:** una mano con manga azul sosteniendo un billete verde hacia el frente.
- **Partes:** billete al frente bien (borde claro, óvalo y curva suave visibles y sin taparse más de un tercio), dorso del billete mal (la silueta del óvalo sale invertida en la vista trasera), agarre pulgar-dedos bien en contacto (sin aire ni atravesar el papel, aunque los cuatro dedos traseros se ven algo rígidos y el pulgar toca cerca del borde inferior), unión muñeca-palma mal (la punta redonda del tubo de la muñeca sobresale como un bulto en medio de la palma), manga azul mal en la base (termina en punta semiesférica apoyada en un solo punto sobre la mesa como una cápsula), materiales bien (piel lisa, paño en manga y papel mate).
- **Falla mayor:** unión muñeca-palma en el frente y dorso de la mano (`vista_1.png` y `giro_1.png`): el tubo redondo de la muñeca sobresale por delante de la palma formando un bulto y un corte visible en la base de la mano.
- **Cambio:** aplanar la muñeca en Z (forma ovalada como una muñeca real) y ahusar su extremo superior dentro de la palma para que entre sin sobresalir ni mostrar corte.

## Vuelta 2
- **Parece:** una mano con manga azul sosteniendo un billete verde hacia el frente.
- **Partes:** billete al frente bien (borde claro, óvalo, adornos y curva suave reconocibles), dorso del billete mal (la silueta del óvalo sale invertida en la vista trasera), agarre pulgar-dedos bien (el pulgar apoya delante y los cuatro dedos detrás sin aire ni atravesar el papel), unión muñeca-palma bien (ya no sobresale el bulto y la transición es continua), manga azul mal (al ser un tubo con tapas semiesféricas, su base redonda apoya en un solo punto sobre la mesa como una cápsula o píldora), materiales bien (piel lisa, paño y papel mate).
- **Falla mayor:** base y forma de la manga azul (`vista_2.png` y `giro_2.png`): termina abajo en una punta semiesférica que parece equilibrarse en un punto sobre la mesa en lugar de salir apoyada de la mesa con un puño definido arriba.
- **Cambio:** reemplazar el tubo de la manga por una `LatheGeometry` con base plana apoyada en `y = 0`, leve ahusamiento de antebrazo y borde de puño redondeado que envuelve la muñeca.

## Vuelta 3
- **Parece:** un antebrazo con manga azul apoyado en la mesa y una mano sosteniendo un billete verde para mostrarlo.
- **Partes:** manga azul bien (base apoyada plana en la mesa, forma continua y puño redondeado que abraza la muñeca), muñeca y unión con la palma bien (sale limpia del puño y entra sin bultos en la palma), agarre pulgar-dedos bien (pulgar al frente y cuatro dedos detrás en contacto firme sin atravesar ni dejar aire), billete al frente bien (papel fino con curva suave, borde claro, óvalo y adornos sencillos sin letras ni números, poco tapado por la mano), dorso del billete mal (en la vista trasera de `giro_3.png` la silueta dentro del óvalo central sale de cabeza), materiales bien (piel lisa, paño en manga y papel mate).
- **Falla mayor:** dibujo del óvalo en el dorso del billete (`giro_3.png` derecha): la silueta de busto sale invertida verticalmente en la cara trasera.
- **Cambio:** sustituir el busto asimétrico dentro del óvalo por un emblema geométrico simétrico (rombo y círculo central) para que el billete se lea al derecho por ambas caras.

## Vuelta 5
- **Parece:** una mano con manga azul sosteniendo un billete verde, pero en la vista frontal la mano parece un muñón cortado por el borde del billete y por detrás los dedos están estirados en fila como diciendo alto.
- **Partes:** manga azul bien (apoyada plana en la mesa con puño limpio), muñeca bien (sale continua sin bultos), billete bien por ambas caras (curva suave, borde claro, óvalo y emblema simétrico al derecho en frente y dorso), agarre mal (en el frente no se ve ningún dedo aparte del pulgar, que además queda muy cerca del borde inferior, y por detrás los cuatro dedos están rectos y juntos en lugar de pellizcar el papel).
- **Falla mayor:** agarre de la mano (`vista_5.png` y `giro_5.png`): el pulgar apoya casi en el borde del billete, los cuatro dedos traseros están rígidos y estirados como paleta y desde el frente no se ven dedos recogidos, haciendo que la palma parezca un muñón.
- **Cambio:** posar la mano en pinza real (pulgar bien metido dentro del papel por delante, índice doblado apretando detrás del pulgar, y corazón, anular y meñique recogidos hacia la palma a la vista desde el frente junto al borde del billete).
