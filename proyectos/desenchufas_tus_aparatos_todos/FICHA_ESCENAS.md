# Ficha de escenas (Estudio 3D)
**Escala:** 1 unidad = 1 metro. Pared del fondo en z = 0, cuartos hacia +Z (hasta 3), piso en y = 0, planta alta en y = 2,62. Todo por tiempo: nada de azar ni reloj.
## Animar una parte
```js
import { parte } from '../utileria/montaje.js';
export default parte('beat_04', (m) => {        // construir: una sola vez
  const x = crearAlgo(); m.grupo.add(x);         // lo propio de la parte va en m.grupo (se oculta solo)
  return (t, w) => {                             // cada fotograma; w('palabra', n = 1) = segundo en que se dice (n = 2: la segunda vez)
    m.mirar([x, y, z], [x, y, z], 37);           // cámara: posición, a dónde mira, fov
    m.luz.enfocar([x, y, z], 0.4);               // OBLIGATORIA: radio = medio tamaño de lo que se ve
    m.rotulo.poner('Menos de 1 vatio', k, { color: 'centavos' });  // tinta | centavos | gasto
  };
});
```
- `m.casa`: `enchufes.A..F`, `medidor`, `mesita`, `lampara`, `puf`, `ventanas.sala.cielo`, `cuartos.sala.luz(k, color)`. Vuelve a su reposo antes de cada fotograma: pon siempre el estado que quieras. Subtítulos: salen solos.
- `m.SITIOS` (de `utileria/casa.js`): posición de cada enchufe y aparato. Los aparatos NO están puestos: cada parte coloca los suyos con `x.position.set(...m.SITIOS.aire)`.
- Casa entera: `mirar([-0.4, 3, 24.5], [-0.4, 2.85, 1])` y `enfocar([0, 2.8, 1.5], 4.4, { noche: 0.5 })`.
## Luz
`enfocar(punto, radio, { desde: [x, y, z], fuerza, noche: 0..1 })`. La sombra solo existe dentro de `radio`: si se corta, súbelo; si sale borrosa, bájalo. `desde` es de dónde viene la lámpara (por defecto, derecha y arriba). No añadas otras luces con sombra (4 GB de VRAM).
## Materiales (`utileria/materiales.js`)
`MAT.claro/claroMate/oscuro/hueco/metal/laton/oro/cobre/cableClaro/cableOscuro/vidrio/piloto/madera*`, `PALETA`. Son compartidos: para teñir una pieza sola, `propio(MAT.x)`.
Formas: `cajaR` (caja con bisel), `placaR` (placa de esquinas redondas), `cil`, `torno(curvaPerfil([[radio, alto]...]))` de abajo hacia arriba, `pieza`, `grupo`, `ancla`, `lienzo`.
Verde y coral, solo para el dinero. Vidrio: `MAT.vidrio` (solo suma brillos, no necesita transmisión).
## Cables y flujo
```js
const r = rutaEntre(clavija.salida, aparato.entrada, { suelo: 0, avance: 0.1, radio: RADIO.normal }); // siempre del ENCHUFE al APARATO
cable.poner(r); flujo.poner(r);          // crearCable({ color, radio }) · crearFlujo('hilo' | 'chorro', { escala })
flujo.actualizar(t, { fuerza, corte, llega, latido });   // corte 0..1 vacía desde el enchufe
```
- Cada aparato con cable expone `entrada = ancla(g, x, y, z)`; su +Z local debe apuntar **hacia afuera** (gíralo si el cable sale por detrás o por un lado).
- `rutaEntre` usa posiciones de mundo: coloca antes las piezas. Recorrido a medida: `ruta([[x, y, z], ...], { suelo, pared, radio })`. Planta alta: `suelo: 2.62`.
- `escala` agranda hilo y chorro por igual en planos lejanos (en la casa entera, 4 o más; sin probar aún). No cambies uno sin el otro.
- `enchufar(clavija, enchufe, toma 0 | 1, fuera)`: `fuera` 0 = metida, 0.02 = patas libres. Enchufe: `.aflojar(k)`, `.quemar(k)`; clavija y cargador: `.calentar(k)`.
## Dinero, papel y mesa
- `crearMoneda()`: acostada, y = `GRUESO_MONEDA / 2`. `crearBilletes(n)`: una malla con copias; `.sitio(i)` da su lugar en la pila, `.colocar(i, {...})`, `.mostrar(k)`, `.listo()`.
- `crearRecibo()` (en una puerta, `{ pegado: true }`): hoja vencida, apoyada en el cuerpo de la lámpara con `INCLINA`; la pantalla va 9 cm más alta; origen en el borde de abajo; recostado `rotation.x = INCLINA`; `.teñir(k)`, `.marcarTotal(k)`.
- Tablero de la mesita: y = `MESA_ALTO` (0,52). Sombra de apoyo: `sombraContacto(rx, rz)` de `utileria/sombra.js`, hija de la pieza.
## Aparatos (la cabecera de cada archivo dice medidas y uso; todos con `.entrada`)
- Sala: `televisor.js` (mueble con `.sitios`, `rutaMueble` para sus cables), `decodificador.js`, `consola.js`, `regleta.js`, `reloj.js`. Montaje de ejemplo: `conjunto()` en `banco/vistas/piezas2a.js`.
- `aire.js` `.abrir(k).piloto(k)` + `.soplar(t, k)`, cable con `rutaAire` · `calefactor.js` `.calentar(t, k)`, `.girar(k)`, `.perilla` · `calentador.js` `.calentar(t, k)`. Llama a soplar/calentar en cada fotograma.
- `refrigerador.js` `.abrir(k)`, `.sitioRecibo.add(crearRecibo())`, `.conIman(k)` · `cama.js` · `maleta.js` `.asa(k)`, `.agarre` · `cargadores.js` (100 de una vez) · `celular.js` `.estado({ modo, enviado, pulsa })`, `.puerto`, `.botonEnviar`.
- `tormenta.js`: `crearTormenta(m.casa.ventanas.sala).poner(t, { nubes, rayo, gotas })`; llama a `.ocultar()` al terminar si la parte siguiente usa el cielo normal. `cintas.js`: aire y `crearHumo()` de la parte 9. Pulso blanco: `crearFlujo('hilo', { color: '#FFFFFF' })`.
## Persona y mano
- `crearElla()` + `p.actua(t, [POSES.cansada, { t, d, ...cambios }])`; puf en `PUF_ELLA`, maleta en `MALETA_ELLA` con asa 1. Lleva suéter morado de manga larga (no la bata de `direccion.md`), igual que la mano suelta. Construirla tarda 5 a 10 s: solo en 1, 10 y 13.
- `crearMano3()`: `.agarrar(obj, 'cargador' | 'clavija' | 'moneda' | 'cable', { codo, gira, abre })` después de mover el objeto; `.tocar(punto, { hacia, codo })`; `.ofrecer({ en, dedos, codo })` devuelve dónde van las monedas; `.poner({...})` libre.
- **Cámara para la mano en un enchufe: desde la IZQUIERDA** (relativa al enchufe: `[-0.5, +0.07, 0.30]`, fov 34) y `codo` a la derecha (`[+0.55, +0.10, 0.65]`). De frente, la muñeca tapa la clavija. `gira: 0` (0,45 también sirve; negativos la tapan).
## Reglas de las tandas (fijadas en 1 a 4)
- **Usa `utileria/sala.js`:** `const s = crearSala(m)` pone mueble, televisor, decodificador, consola, recibo, moneda, cables, `s.hilo` y `s.chorro`, siempre en el mismo sitio. En cada fotograma llama a `actualizar` de los dos flujos y pon `s.tv.encender(k)`. `crearCargadorSuelto(m)`: `.meter(fuera)`, `.en(p)`, `.hilo`. Constantes: `SITIO_RECIBO/MONEDA/BILLETE`, `PISO_CLAVIJA/CARGADOR`, `PUNTA`.
- **Tiempos:** `utileria/ritmo.js` (`va`, `llega`, `cae`, `mez`, `paradas`, `camino(m, t, [[seg, pos, mira, fov]])`, `golpe`). Todo sale de t.
- **Mano:** agarra una `crearGuia(m)`, no el objeto: así llega, suelta (`abre` 0 a 1) y se va. No cabe entre objeto y piso: suelta a 12 cm y deja caer. Clavija con `gira: 1.9` (con 0 atraviesa la clavija de abajo); cargador con `gira: 0`.
- **Cables:** salen hacia la izquierda (`rizo`) para rodear la palma; medido, sin cruces. No uses `rutaEntre` si hay una mano sujetando.
- **Cámara:** el subtítulo ocupa y 870 a 960 de 1280 y el rótulo y 90 a 195: protagonista entre 220 y 850. Enchufe A: `[-2.64, 0.47, 0.60]` → `[-2.30, 0.25, 0.07]`, fov 38 (y 0,31 si hay rótulo). Enchufe B: `[-1.24, 0.50, 0.86]` → `[-0.80, 0.23, 0.06]`. Televisor entero: `[-0.16, 0.94, 3.45]` → `[0, 0.72, 0.2]`, 37.
- **Luz:** radio 0,34 en enchufes, 0,2 a 0,3 en mesa, 0,95 en persona o televisor. El `desde` de siempre. **Puf:** ocúltalo en los planos cercanos de la sala sin ella (tapa la mesita).
- **Continuidad al empezar la 5:** televisor apagado con piloto; su clavija en el piso (`PISO_CLAVIJA`), la del decodificador puesta; billete en `SITIO_BILLETE` (ry 0,10), que sigue ahí en la 6; moneda acostada en x -0,62, z 0,397; cargador en el piso (`PISO_CARGADOR`); recibo recostado en la lámpara, sin teñir. El chorro se ve en la 3, se apaga en la 4 y vuelve en la 5.
## Banco
`npm run fotos -- --proyecto=desenchufas_tus_aparatos_todos --pagina=banco --fotos="v:b_aire,v:..."`
## Tomas, rótulo y flujo (pasada de corrección)
- `toma(t, [{ tipo: 'PD', hasta: s }, ..., { tipo }])` de `utileria/ritmo.js` decide qué toma se ve. Toma = tramo entre dos cortes secos; de 2 a 4 por parte. Los viajes sin corte no cuentan.
- El rótulo entra opaco desde el borde de arriba. El flujo son gotas de luz sobre la funda opaca del cable, con halo estrecho (no un tubo encendido); con `escala` ≥ 4 queda además un tono de fondo (`uBase`); `tapa: [desde, hasta]` oculta el tramo que cubre un puño.
- El reloj está en `sala.js` (`s.reloj`): sale en todas las partes.
## Estado
- Las 13 partes están animadas y corregidas. Ritmo, auditoría visual y pre-vuelo en verde. `npm run piezas`: capturas nuevas, falta un juez nuevo.
- Voz nueva (106,8 s): las partes 3 a 13 siguen a las palabras con `w(...)`, casi sin segundos fijos. En `camino`, las paradas van siempre en orden: si un segundo fijo queda detrás de uno de `w()`, la cámara salta (así desapareció el celular de la 13).
- La mano de la 11 cruza por delante de la cámara: aparece solo con la cámara ya en la regleta y se va antes del viaje siguiente.
- Aire y calefactor usan `crearSoplo` (velo difuso) de `cintas.js`.
- Corregido tras el juez: aletas y aire (`dobla` en `crearCintas`), cobre y termostato del calentador (ya no echa vapor), tirador, cable del televisor y cables de la regleta.
- `ver_beats.png` saca negro el primer cuadro (01 al 8 %), que en `fotos` sale bien: fallo de captura. Revisar el arranque en el MP4.
- Estética previa «0/100»: falla el cálculo en Colab (sale sin puntaje). Las mismas imágenes con `--imagenes` en la PC dan 75 de media; las más flojas, 08 y 09 (40 a 42).
- Parte 4: el viaje de la moneda al televisor dura de 0,26 a 1,42 s; más rápido, la pantalla azul barre el cuadro y suma destellos.
- Parte 10, clavijas: cámara a ras del piso (la 4 lo ve desde arriba; no volver a igualarlas). Agarre visto desde abajo: `gira: 1.7`, `en: [0, -0.004, 0]`, `abre` desde -0.4; con 1.9 se ve un hueco. `ver:beats` sin `--beats=1..13` solo mira las partes 1 a 5.
