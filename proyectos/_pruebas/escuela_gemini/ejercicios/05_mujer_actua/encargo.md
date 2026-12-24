# Ejercicio 05: la señora actúa

`pieza.js` ya contiene la señora aprobada. `reposo_aprobado.png` es su cara en reposo: **ábrela, así debe seguir**. `referencia.png` muestra gestos de un video aprobado: mira cómo cambian juntos cejas, párpados y boca.

**Qué construir:** controles para que se mueva, sin rediseñarla. No cambies formas, colores, pelo ni ropa en reposo.

**Entrega:** en el mismo `pieza.js`, además del grupo:
```js
grupo.userData.poner = (a, b = null, k = 0) => { /* pone la pose a, o el punto k (0 a 1) entre a y b */ };
grupo.userData.poses = { reposo, parpadeo, habla, preocupada, señala }; // en este orden
```
Cada pose es un objeto de números con estos nombres (lo que falte vale lo del reposo):
```js
{ parpado: 0,            // 0 abierto como hoy, 1 cerrado del todo
  mirada: [0, 0],        // giro de los globos: derecha y arriba, de -1 a 1
  ceja: [0, 0],          // [altura, pena]: pena 1 sube el extremo interior; -1 lo baja
  boca: [0, 0],          // [abre 0 a 1, ánimo]: ánimo 0 es la sonrisa de hoy, -1 comisuras abajo
  cabeza: [0, 0, 0],     // girar, asentir y ladear, en radianes, desde el cuello
  brazoI: [...], brazoD: [...], manoD: '...' } // tú decides cómo describir hombro, codo, muñeca y pose de la mano
```
**Las poses deben leerse solas, sin saber su nombre:**
- **parpadeo:** ojos cerrados; el párpado baja hasta el inferior y la línea de pestañas baja con él;
- **habla:** la boca se abre de verdad: labios separados, interior oscuro y dientes de arriba, dentro de la cara; las comisuras no se rompen;
- **preocupada:** cejas con pena, párpado algo caído, boca hacia abajo, cabeza un poco inclinada y una mano que se acerca al pecho;
- **señala:** el brazo derecho de ella (−X) se levanta hacia un lado, a la altura del hombro, codo casi estirado y la mano en pose `uno`; mira hacia donde señala.

**Reglas del movimiento:**
- `crearTubo` de `malla.js` tiene `.poner(puntos, radios)`: vuelve a posar el mismo tubo sin crear mallas. Úsalo para mangas, labios, cejas y pestañas. Crea todo una sola vez; `poner` solo mueve.
- La manga sigue naciendo del hombro, el puño envuelve la muñeca y la mano sigue a la manga en todas las poses y también a mitad de camino.
- Párpados, pestañas, cejas y boca viven dentro del grupo `cabeza`. La cabeza gira desde la base del cráneo sin despegarse del cuello.
- `poner(reposo)` da siempre el mismo dibujo, venga de donde venga. Sin azar ni tiempo.
- Lee de `material/` solo `malla.js` y `mano.js`. Menos de 320 líneas en total.
