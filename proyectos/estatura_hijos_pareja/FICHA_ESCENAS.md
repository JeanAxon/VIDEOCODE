# Ficha de escenas — estatura_hijos_pareja
Piezas quietas en `banco_piezas.js`. Al construir un beat, copia su encuadre desde ahí y quítalo del banco. Las 20 escenas están animadas (una función por plano).
## Utilería (`utileria/`)
- `familia.js`: `crearCena()` da comedor, luces y los cuatro. `posarFamilia(e, t, { rubor, novio, hija, hermano, suegra })`: cada toma cambia solo lo suyo.
- `EMOCION.enojo | triunfo | duda | ternura | culpa | risa`: cara y cabeza de la suegra; se esparcen en `suegra: { ...EMOCION.x }`.
- `dedoHacia(punta, hacia, { palma, codo, mano })`: la yema queda en `punta` y apunta a `hacia`. Si usas `escalaMano`, pasa el mismo valor en `mano`.
- `darLaMano({ k })`: 0 = ella ofrece la palma y la de él queda en el aire; 1 = él posa la mano y el pulgar de ella la recoge. Ángulos calculados: no retocarlos a ojo. Puntos medios vistos y limpios; bajo la mesa, `duda: [0.17, 0, 0]` para que llegue de lado y no cruce el tablero.
- `mano.js`: la mano es una sola piel (huesos → campo de distancias → malla) y dobla la muñeca sola hacia el antebrazo. Cada pose nueva cuesta unos 0,25 s de cálculo y se guarda; mover una mano sin cambiar la pose casi no cuesta. `pielDe(d, p)` mide contactos.
- `e.cubiertos`: tenedores de la mesa; esconderlos con los muñecos de papel. El índice con flexiones menores de 0.045 sale liso, sin anillos.
- `ropa.js`: `tela()` (algodón mate), puños, cuello, tapeta, `crearZapato({ tipo: 'cordones' | 'mocasin' | 'correa' })` y `crearLazo()`. `persona.js` ya los usa: una escena no los llama.
- `indiceEn(persona, punto, ...)` en `agarres.js`: la yema del índice derecho de cualquiera toca `punto`. La pediatra de papel tiene un brazo horizontal (`SILUETA.mide`) que llega a la barra del medidor.
- `comida.js`: `pan`, `pure`, `pollo`, `chicharos`, `porcionNina`.
- `tejido(color, { rx, ry, giro })` en `malla.js`: lana de punto en V; `giro: true` en mangas.
- `dePie(p, x, z)`: de pie con los pies en el suelo. `medirDePie(p)`: centímetros, solo vale de pie.
- `papel.js`: `crearMuneco(tipo, { cm })` con `papa, mama, hijo, hija, nino, nina, pediatra, hombre`. `.colocar(x, y, z, giro)`, `.estatura(cm)`, `.plegar(0..1)`, `.plegarHasta(cm)`. Hoja fina y blanca con doce dobleces de acordeón del cuello para abajo; la cabeza queda entera y la altura total no cambia. Giro 0.1 a 0.35. A la vista, no plegar más de 0.70.
- `marco_nietos.js`: `crearMarcoNietos()`; llamar `.pintar({ cierra }, ambiente)` en cada fotograma donde se vea (`cierra` = parpadeo de los tres).
- `crearFamiliar('nina')`: la suegra de niña. Plato casi vacío: `porcionNina()` ya está en el segundo plato, oculta con `userData.nina`; ver el encuadre `niña` del banco.
- `mundo.js`: `cena()` es el único comedor; cada plano va en `montarEn((e, camara, t) => ...)` y empieza con `e.solo(...)`, que devuelve todo a su sitio. `e.despejar()`, `e.ponerHoja({ dobla, x, z })`, `e.muñecos('papa', ...)`.
- `gestos.js`: caras de novio, hija y hermano (`GESTO`) y `SUEGRA_QUIETA`. `cuenta.js`: servilleta que se escribe y dobla, pluma y medidor. `planos_cuenta.js`: cámara de los ojos del novio y textos exactos.
- `agarres.js`: `escribirCon` (la punta cae en el punto), `ofrecerPluma` (la da por el clip, sin tocar la palma), `agarrarCanto` (pulgar delante, dedos detrás; `hondo` 0.075).
## Animación (`utileria/movimiento.js`)
- `actua(t, inicio, [segundo, duración, cambios, { modo, arco }], …)`: actuación por claves; cada clave cambia solo lo que nombra. Pasa el resultado a `posarFamilia`. `modo: 'suave'` si no debe pasarse. `parpadea(t, pose, …segundos)`; `habla(beat, t, de, a)` abre la boca por sílaba.
- `manoEntre(a, b, k, arco)`: mano entre dos poses. Para voltear la palma, poner una pose intermedia de canto: de abajo a arriba en línea recta se retuerce.
- `redacta(hoja, t, [{ …texto, de, a }])` escribe y devuelve la punta; `manoQueEscribe(...)` lleva mano y pluma tras ella, con `antes`/`llega` y `luego`/`sale`.
- `parado(t, muñeco, segundo, duración)`: el muñeco sale de la hoja como de una ranura, de frente y sin aplastarse. `levanta(m, k)`: a mano; de 1 a 0 se mete en la hoja (ya no se acuesta). Por dentro usa `.hundir(0..1)`.
- `recorre(obj, t, [[segundo, pos, giro, 'cae' | 'sube' | 'recta' | 'suave'], …])`: caídas y rebotes. `pega(obj, m0, T0, m)`: el objeto viaja con la mano que lo recibió. `golpe`: temblor que se apaga. `camaraEntre`: avance de una toma a otra. `yema(persona, s, mano, dedo)`: punta de un dedo.
- La imagen aprobada va en su segundo exacto: escribe la clave para que termine antes de ese segundo.
- Escribir sin tapar la hoja: copiar `AL_LADO`, `ESCRIBE`, `largo` y `giro: 0.9` de `beat_04.js`; el brazo entra por la derecha. Con `estira` mayor de 1.8 se abre el puño de la manga.
- Entre escenas seguidas, el `rubor` del novio empieza donde acabó la anterior (01 acaba en 0.90; 02 acaba su toma de la pluma en 0.35).
- Muñecos de `tanda2` (`prop_b07.js`): `q.muñeco(…, { sale: [t, inicio, duración], ladea, mide, hunde })`. `sale` brota de la mesa; en `contraCinta`, empezar unos 0,25 s antes del corte (si no, sale la pared vacía) y `atras: -0.04` mientras sube, o el brazo atraviesa la cinta. Lo que trae una mano: `planta` en `beat_09.js` con `porElHombro`; la mano sigue al papel sola.
- Lentes en la mano: `lentesEntre` en `prop_b17.js`; los dedos pellizcan un punto de los propios lentes, así nunca se sueltan. La 16 esconde la cabeza de la niña: quien la use después pone `cabeza.visible = cuello.visible = true`. Comida que cae: `servir` en `beat_16.js`, con un plato propio. Retrato del señor de sombrero (`retrato.js`): cuelga de `e.fotos` y `montarEn` lo retrata solo; no llamar a nada. `beat_15.js` conserva el suyo, igual y en el mismo sitio.
- La hoja se borra sola entre planos: `e.hoja.escribir()` o `redacta` en cada plano donde se vea. El té lleva `renderOrder` menor que el vidrio (`vasosPropios` en `beat_09.js`).
- Mano que sube del regazo: que pase por un punto bajo tras el plato (`SALE` en `beat_10.js`); si no, aparece de golpe.
- Efectos: los momentos van en `sfx` de `guion.json`; `sonidos.json` solo lleva ambientes y faltantes. Recibir la pluma: `alReves` en `beat_02.js`, por el clip. Capturas: máximo 48 por orden; cada orden vacía su carpeta (un sufijo por tanda).
- Corte que empalma: la escena que cierra exporta su encuadre y su última pose (`FINAL14`, `ULTIMO14`) y la siguiente abre con ellas y con `posarFamilia(e, t + ANCLAS.beat_14.duracion, …)`, para que la respiración no salte.
- Fila de papel que se abre: cada hombre sale desde el anterior, 14 mm por detrás (`fila` en `beat_15.js`). Muñecos propios de una escena: `poner(…, { sale, ladea })` en `beat_13.js`. Caras visibles sobre dos figuras a escala: cámara baja, a 1.46 y 2.2 m, fov 40.5 (15, plano «once»).
## Estaturas
- `ESTATURA` manda: novio 163, hija 160, hermano 179, suegra 155, niña 118 (`U` = 0.01688 m de escena por cm).
- Medido de suelo a coronilla, sin peinado: 163 · 160 · 179 · 155, con la suela en el piso. Las líneas marcan la coronilla del cráneo: el pelo sobresale de 3 a 5 cm y es correcto. Van en la misma `z` que las personas (0.2); detrás salían más bajas.
- Papel: `CM` = 0.003 m por cm, igual para todos. Para comparar alturas, misma `z` y cámara a media altura.
## Luz y cámara
- Sol cálido desde la derecha, contraluz naranja y cielo azul. Contraplano hacia la suegra: `e.reves.visible = true`; en el del dedo, además `e.luces.relleno.visible = true`.
- Dedo a cámara: copiar el plano `No` de `beat_01.js`. Cámara a 1.75 m de la cara; la mano se calcula con fov 34 y se encuadra con 47; palma hacia abajo y dedo elevado 0.6 rad: se ven el largo del índice, el puño detrás y la uña del pulgar. La yema va bajo la boca, sin taparla. La estocada: `d` de 0.92 a 0.51 mientras la cámara avanza 0.30 m; `estira` sale de la distancia para que el brazo quede recto (si sobra, el codo cuelga bajo la mano).
- Sobre el hombro: fov 36, cámara [-1.05, 2.72, 2.15]; la hija queda fuera, a la izquierda. Yema en [-0.40, 2.12, -0.25], junto a la mejilla y casi de perfil a la cámara; con `estira` menor de 1.4 el brazo no llega y el dedo cae al pecho. Suegra desde atrás: `for (const o of e.suegra.ojos) o.pestanas.visible = false` (`e.solo` las devuelve).
- Mesa general: fov 34 desde [0.35, 2.9, 7.9]. El dedo llega casi a la cara del novio y apunta de perfil. Pies abiertos a los lados: de frente parecían colgar.
- Manos: fov 31; quitar vasos, fuente, servilletas y el primer plato, y apartar las manos de la hija.
- De pie: a 11.9 m y fov 36.8; con más ángulo se ven los bordes de la pared y del suelo.
## Qué no funcionó
- Ya resuelto en el código, no rehacer: manos de tubos, cadera, sombras de contacto, telas con brillo, papel de seis paneles, rizos o trenzas con bolas, pelo de la nuca. Ceja de triunfo: `cejaI` máximo 0.72.
- Manos apoyadas a 24 cm del centro: tocaban la comida. Ahora a 30 cm y con la muñeca en z -0.72. La derecha del hermano va en su muslo (`REGAZO`): sobre la mesa su manga atravesaba la del novio.
- Brazo sin alcance (`estira` corto): la mano se queda a medio camino y las yemas atraviesan el papel. En la servilleta alzada hace falta 1.7; `hondo` de 0.09 o más también las asoma.
- Lentes caídos de la suegra: -0.050 con la mirada casi recta. A -0.060 tapan la boca y a -0.038 cortan la pupila.
- Dedo al lente con `sube` menor de 0.60: el índice se acorta y parece un pulgar. La pose aprobada es 0.60; para librar el subtítulo se abre y se baja el encuadre (fov 47), no se toca la mano.
- Cámara que mide la cabeza en vivo: sigue los cabeceos y los borra. Usar un punto fijo.
- Mano que escribe en el borde izquierdo con `estira` 1.7: la pluma se sale de los dedos. Subir hasta 2.3 según la distancia.
- Pose de reposo bajo una hoja: las yemas asoman por el papel. Separar las manos antes de agarrarla.
- Doblar la hoja más de 2.6: lo escrito cerca del doblez atraviesa. El revés de la hoja va en blanco.
- Hoja que se desliza bajo el subtítulo: las letras cruzan el texto. Empezar con la cámara más alta y bajarla con la hoja (`hazLaTuya` en `beat_05.js`).
## Capturas
- `npm run piezas -- --proyecto=estatura_hijos_pareja --pieza=<id>` repite solo una. Los nombres de imagen cambian con cada cambio; la lista vigente está en `salida/estatura_hijos_pareja/piezas/capturas.json`.
