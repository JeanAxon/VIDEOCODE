---
name: vc-sonidos
description: Pone los sonidos de cada escena de un video, en cualquier modo: mira qué se ve, usa el banco, fabrica o descarga lo que falta y lo coloca en su instante.
---

# Sonidos de cada escena

La música es lo que se siente (`vc-musica`, va primero); los sonidos, **lo que se ve**. Lo hace la misma persona que la música. En Flash 2D y en pocos mensajes los pone el programa: no uses esta guía.

## 1. Recorre los planos

Por cada plano anota solo lo que suene de verdad:

- **Lugar:** un ambiente continuo por sitio; en fondo abstracto, ninguno.
- **Lo que se mueve:** pasos según el suelo, ropa, puertas, objetos, agua, vapor.
- **Quien sufre o se esfuerza:** el golpe y 0,1 s después el quejido. En una herida o muerte real, nunca el gracioso.
- **El animal que entra:** suena al entrar, no cada vez que se le ve.
- **Silencio:** antes del giro vale más que otro efecto.

Cuántos: en Flash 3D, de 10 a 20 por minuto; en Pesado, de 20 a 30 y de 1 a 4 por beat, porque el control final lo exige (`reglas/limites_duros.json`). Voces y animales, en una pausa de la voz. Nada de fanfarrias, redobles ni subidas de tensión: eso es música.

## 2. Consigue cada uno, en este orden

**a) Banco.** Todas las palabras en una sola orden; no abras el catálogo:

```bash
npm run efectos:hay -- gallina pasos golpe quejido puerta
```

**b) Lo que falte, a `proyectos/<id>/sonidos.json`:**

```json
{ "necesidades": [
    { "nombre": "nave_encender", "descripcion": "Nave que arranca", "fabricar": { "tipo": "motor", "tono": "grave", "forma": "sube", "seg": 1.5 } },
    { "nombre": "cabra_balido", "descripcion": "Balido de cabra", "categoria": "animales", "buscar": "goat bleat", "variantes": 2 } ],
  "ambientes": [{ "nombre": "ambiente_calle", "desde": "beat_01", "hasta": "beat_04", "volumenDb": 0 }] }
```

- `fabricar` crea: `golpe` `aplastar` `crujido` `aire` `viento` `vapor` `burbujas` `gota` `fuego` `zumbido` `motor` `maquina` `electricidad` `metal` `vidrio` `magia` `resorte` `resbalon` `pitido` `alarma` `mar` `acierto` `error` `fanfarria` `tictac` `latido` `impresora`. `tono`: grave, medio, agudo. `forma`: igual, sube, baja.
- `buscar` descarga (inglés, 1 o 2 palabras): **gritos, voces, animales y objetos muy reconocibles**, que fabricados suenan falsos. Solo entra lo libre de verdad; no traigas audio de otro sitio por tu cuenta: puede quitar la monetización. Con los dos campos, busca y, si no hay, fabrica.
- Nombres generales (`cabra_balido`, no `cabra_beat_03`): quedan en el banco para los demás videos. Si no falta nada, `"necesidades": []`.

```bash
npm run efectos:cubrir -- --proyecto=<id>
```

Hay 10 búsquedas al día. Si algo queda sin cubrir, cambia de palabra una vez o fabrícalo; no insistas ni rodees los límites de una página.

## 3. Colócalos

En `sfx` de cada beat de `guion.json`: `{ "nombre", "enSeg", "volumenDb" }`, con `enSeg` desde que empieza el beat y `volumenDb` de −16 (detalle) a −8 (golpe principal). En modo directo, en `directo.json`: `"sfx": [["banco_ampliado/<nombre>", 0.05]]`. El instante es el de la imagen, no el de la palabra. La mezcla iguala volúmenes y alterna tomas sola.

## 4. Revisa

`mezcla:pro` y `auditar:audio` avisan de lo tapado, lo que choca con la música y lo que se nombra y no suena. Un choque se arregla quitando el efecto o juntando los golpes con `"imagen"` en `musica.json`. No puedes oír: si añadiste sonidos, enseña `salida/_efectos/escuchar.html` y retira lo rechazado con `npm run efectos:quitar -- --nombre=...`.
