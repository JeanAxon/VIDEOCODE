<#
.SYNOPSIS
    Ejecuta el pase visual VL con AgentMesh + OpenCode (opencode/nemotron-3.5-super-vl-free)
    en 4 lotes de 10 videos (20 TOP_40 vs 20 BOTTOM_40) para no saturar contexto ni disparar
    límites de imágenes por sesión, y luego consolida catalogo_visual_vl.json y actualiza
    FORMULA_STUPY_DOO.md.
#>

$ErrorActionPreference = "Continue"
$AgentMesh = "C:\Users\Jean\Desktop\agentmesh\bin\agentmesh.js"
$Proyecto = "c:\Users\Jean\Desktop\VIDEOCODE"
$ModeloVL = "opencode/nemotron-3.5-super-vl-free"
$ModeloTexto = "opencode/deepseek-v4.1-flash-free"

$Esquema = "Cada elemento del arreglo JSON debe tener exactamente estas claves en español: id, grupo, rango, titulo, planos_pct ({isometrico_3_4_general, primer_plano_detalle_mecanico, corte_transversal_o_explosion, diagrama_2d_fondo_liso} enteros sumando 100), estetica_y_contraste ({fondo_dominante: pastel_brillante|gris_neutro|diagrama_casi_negro|escenario_completo, hex_fondo_aprox, hex_pieza_protagonista_aprox, estilo_contornos_y_sombras: cel_shading_lineas_negras|lineas_negras_sombras_planas|3d_suave_sin_contorno|2d_vectorial_plano|mixto, motivo_contraste}), anotaciones_en_pantalla ({frecuencia: nula|baja|media|alta, elementos_presentes, zona_pantalla: tercio_superior|centro|tercio_inferior|multiple, respeta_zona_segura_shorts}), movimiento_y_transiciones ({patron_dominante: rotacion_orbital|zoom_progresivo_detalle|ensamblaje_desensamblaje|cambio_seco_escena|mixto, patrones_detectados})."

$Lotes = @(
    @{ Nombre = "Visual VL TOP 01-10"; Clave = "top_20"; Inicio = 0; Fin = 9; Salida = "referencias/Stupy_Doo_dataset/visual_analysis/lote_top_01_10.json" },
    @{ Nombre = "Visual VL TOP 11-20"; Clave = "top_20"; Inicio = 10; Fin = 19; Salida = "referencias/Stupy_Doo_dataset/visual_analysis/lote_top_11_20.json" },
    @{ Nombre = "Visual VL BOTTOM 01-10"; Clave = "bottom_20"; Inicio = 0; Fin = 9; Salida = "referencias/Stupy_Doo_dataset/visual_analysis/lote_bottom_01_10.json" },
    @{ Nombre = "Visual VL BOTTOM 11-20"; Clave = "bottom_20"; Inicio = 10; Fin = 19; Salida = "referencias/Stupy_Doo_dataset/visual_analysis/lote_bottom_11_20.json" }
)

foreach ($lote in $Lotes) {
    $rutaAbs = Join-Path $Proyecto ($lote.Salida -replace "/", "\")
    if (Test-Path $rutaAbs) {
        Write-Host "[SALTAR] Ya existe $($lote.Salida)" -ForegroundColor Yellow
        continue
    }
    Write-Host "`n=== Ejecutando $($lote.Nombre) con $ModeloVL ===" -ForegroundColor Cyan
    $objetivo = "Lee referencias/Stupy_Doo_dataset/visual_analysis/muestra_visual_40.json y analiza visualmente SOLO los 10 videos de $($lote.Clave) desde el índice $($lote.Inicio) hasta el $($lote.Fin) (inclusive), leyendo cada ruta_grilla en lotes de 5 imágenes. Todo en español. $Esquema Guarda el arreglo JSON de los 10 videos en $($lote.Salida)."
    $aceptacion = "Archivo $($lote.Salida) creado con JSON válido de 10 videos analizados en español."

    node $AgentMesh task create $lote.Nombre --project $Proyecto --goal $objetivo --acceptance $aceptacion
    node $AgentMesh run $lote.Nombre --project $Proyecto --agent opencode --role builder --model $ModeloVL
}

Write-Host "`n=== Consolidando catálogo y actualizando FORMULA_STUPY_DOO.md ===" -ForegroundColor Cyan
$objFinal = "Lee los 4 archivos de lotes en referencias/Stupy_Doo_dataset/visual_analysis/ (lote_top_01_10.json, lote_top_11_20.json, lote_bottom_01_10.json, lote_bottom_11_20.json), más reglas/ESTILO.md y proyectos/ruedas_tren/proyecto.json (o los archivos existentes en proyectos/ruedas_tren/). Todo en español. 1) Consolida los 40 videos en referencias/Stupy_Doo_dataset/visual_analysis/catalogo_visual_vl.json incluyendo un objeto resumen_comparativo con porcentajes exactos de TOP_20 vs BOTTOM_20 y deltas en planos, fondos, estilos de contorno, anotaciones, zona segura y transiciones. 2) Añade AL FINAL de referencias/Stupy_Doo_dataset/FORMULA_STUPY_DOO.md (sin borrar lo existente) la sección exacta '## Dirección de Arte y Reglas Visuales para VIDEOCODE' con: tabla comparativa TOP_40 vs BOTTOM_40 (muestra 20 vs 20) con las diferencias más marcadas, explicación visual del contraste 0.19 del TOP_40, paletas hex aproximadas (fondo vs pieza protagonista), proporción exacta de planos, reglas de anotaciones y zona segura de Shorts, patrones de movimiento/cámara y parámetros concretos aplicables de inmediato en proyectos/ruedas_tren."
$acepFinal = "catalogo_visual_vl.json creado con los 40 videos y resumen comparativo en español; sección '## Dirección de Arte y Reglas Visuales para VIDEOCODE' añadida al final de FORMULA_STUPY_DOO.md."

node $AgentMesh task create "Consolidar Direccion de Arte VIDEOCODE" --project $Proyecto --goal $objFinal --acceptance $acepFinal
node $AgentMesh run "Consolidar Direccion de Arte VIDEOCODE" --project $Proyecto --agent opencode --role builder --model $ModeloTexto
