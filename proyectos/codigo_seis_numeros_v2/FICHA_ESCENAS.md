# FICHA_ESCENAS — `codigo_seis_numeros_v2` (Estudio 3D con rótulos)

Estado: **Tanda 1 completada** (`proyecto.js` real + `beat_01..beat_04`). Pendiente integrar `beat_05..beat_15` en `REGISTRO_BEATS` de `proyectos/codigo_seis_numeros_v2/proyecto.js`.

## Contrato obligatorio para `beat_05..beat_15`
- Archivo: `proyectos/codigo_seis_numeros_v2/beats/beat_XX.js`, exportar `crearBeatXX(ctx)` (0 `Math.random`/`Date.now`/`requestAnimationFrame`).
- Retorno: `{ id: 'beat_XX', look: 'noir_electrico'|'alerta_dramatica'|'calido_cierre', esEscenario: boolean, grupo: THREE.Group, actualizar(t, dur, p, ctx) }`.
- Registrar en `proyecto.js` → `REGISTRO_BEATS`: `{ id: 'beat_XX', duracionDefecto: <seg>, crear: crearBeatXX }`.
- **`ctx` recibido:** `{ escena, camara, renderizador, contenedor, entorno, ancho: 720, alto: 1280, camaraCine, elenco, aplicarLook(preset, opts), rotulo(texto, { color, opacidad, escala }), destello(opacidad, color), marcarBoca(nombre, personaje), limpiarMarcas() }`.

## Luces y encuadre 9:16 (cero beige, paredes sRGB ≤ 0.18)
- Renderer: `ACESFilmicToneMapping`, `exposure = 0.96`, `PCFSoftShadowMap`, `crearEntornoEstudioPMREM(r, { oscuro: true })`.
- `noir_electrico` (base): fondo `#0b1220`, rim `#38bdf8`, key `#ffd08d`.
- `alerta_dramatica` (Beats 06, 07, 09, 12): fondo `#0d0b14`, rim `#ef4444`, sombras azul-índigo legibles.
- `calido_cierre` (Beat 15): lámpara `sala.setCalidez(1.35)` `#ffcf8a`.
- Cámara: usar `construirPlanoCine3D` ajustando distancias a la sala (`z <= 2.3`, `fov 46–56`) y 3–4 planos por beat (≤ 2.5 s sin evento visual).
- Teléfonos dobles separados ≥ `0.70 m` en X (`-0.50` vs `+0.50` o `-0.24` vs `+0.52`). Todo objeto con `apoyarEnY(obj, y)`.
- Evitar punto brillante sobre texto de pantallas: `tel.luzPantalla.position.set(0, 0.35, tel.alto * 0.65); tel.mallaPant.material.clearcoat = 0.04; tel.mallaPant.material.roughness = 0.72;`.

## Rótulos 2D y elenco fijo
- `ctx.rotulo(texto, { color, opacidad, escala })`: único pill superior (`top: 68px`, `34px`, máx. 5 palabras, sin tapar caras ni subtítulos `y > 860`).
- Colores semánticos: `#e6b64c` (código/buzón/7 días), `#ef4444` (bloqueo/alerta/correo muerto), `#38bdf8` (datos/suplantación), `#10b981` (cifrado/SIM/2FA).
- Elenco constante vía `crearPersonajeEstudio3D({ ...ctx.elenco.<nombre> })`: `tu`, `extrano` (siempre en sombra/perfil), `hermana`, `hijo`, `primo`, `mama`, `papa`. Llamar `ctx.marcarBoca(nombre, personaje)` en cada frame visible.

## Utilería disponible (`proyectos/codigo_seis_numeros_v2/utileria/`)
- `piezas_estafa.js`: `crearEntornoEstudioPMREM`, `crearPlataformaEstudio`, `crearMesaEscritorioPBR` (`superficieY ≈ 0.792`), `crearPedestalTelefono`, `crearTelefonoProcedural`, `crearLlaveSeisDigitos` (`verde`), `crearCandadoMecanico`, `crearPuenteDatos3D`, `crearTimbreOndas`, `apoyarEnY`, `formaRedondeada`.
- `pantallas_extra.js`: `chat_hijo_urgente`, `chat_hermana_error`, `grupos_familiares`, `llamada_madrugada`, `pago_enviado`, `codigo_nuevo_sim`, `espera_siete_dias`, `ajustes_dos_pasos`, `llamada_hermana`, `chat_papas_enviado` (+ `sms_codigo`, `bloqueado`, `extrano_nombre`).
- `escenarios_noche.js`: `crearEscenarioSalaNocturna({ conSofa, calidezInicial })`, `crearEscenarioCuartoMadrugada()` (`topBuroY ≈ 0.62`, reloj `03:17`).
- `piezas_mecanismo.js`: `crearBovedaChatsCifrados`, `crearMarcoFotoPerfil`, `crearContestadorBuzonVoz`, `crearRedCadenaNodos`, `crearBandejaCorreoMuerta`, `crearChipSimConBandeja`, `crearCalendarioSieteDias`, `crearLlaveDosPasosEscudo`.
- `_reuso/`: `cuenta_congelada_definitivo/utileria/papeles.js` (`crearSobre`, `crearBilletes`, `crearHumo`), `mano.js` (`crearMano`, `POSES_MANO`).

## Continuidad tras `beat_04`
- Cierre de `beat_04`: en **mesa oscura PBR** (`mesaY ≈ 0.792`), la llave de latón `4-8-2-9-1-7` ya encajó en `telDer` (`extrano_nombre` encendido verde-cian), `telIzq` pasó a `bloqueado` rojo y `marcoHerm` quedó inclinado a la izquierda.
- `beat_05` arranca en esa misma mesa oscura PBR presentando `boveda_chats_cifrados` (0 chats leídos) y `marco_foto_perfil` de `tu` acoplándose al teléfono del extraño.
