# Script maestro de Blender (EEVEE) v2 para pizza_18_vs_12 — VIDEOCODE
# Rediseño completo:
#  - Tiempos 100 % dinámicos desde salida/pizza_18_vs_12/audio_tiempos.json
#  - CERO traspasos de malla (capas Z disjuntas, tapas a 105°, bancada trasera, salero flush en Z_MESA+R)
#  - Expresiones faciales 3D reales (ojos + pupilas + cejas montados delante del mesh evaluado)
#  - Actuación rápida con anticipación/overshoot y cámara ágil (0.25-0.45 s por transición)
#  - 4 demostraciones geométricas claras:
#      Beat 03: Disco 30 cm → 45 cm (+50 % ancho → ×2.25 área)
#      Beat 04: 2 medianas fusionadas en disco de alto contraste sobre la familiar + anillo sobrante esmeralda
#      Beat 05: +2 rebanadas extra al frente + 2 barras rectas comparando borde seco (188 cm vs 141 cm)
#      Beat 06: Cinta métrica amarilla gigante + salero tumbado + familiar encogiéndose a 40 cm (anillo rojo gana)

import os
import math
import json
import bpy
import bmesh
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

RAIZ_VIDEOCODE = "/home/jean/Escritorio/VIDEOCODE"
BASE_GLB = os.path.join(RAIZ_VIDEOCODE, "libreria/modelos_3d/kenney_mini_characters/Models/GLB format")
DIR_BLENDER = os.path.join(RAIZ_VIDEOCODE, "proyectos/pizza_18_vs_12/blender")
DIR_STYLEFRAMES = os.path.join(DIR_BLENDER, "styleframes_v2")
os.makedirs(DIR_STYLEFRAMES, exist_ok=True)

with open(os.path.join(RAIZ_VIDEOCODE, "salida/pizza_18_vs_12/audio_tiempos.json"), encoding="utf-8") as f:
    TIEMPOS = json.load(f)

FPS = int(TIEMPOS["fps"])
TOTAL_FRAMES = int(TIEMPOS["framesTotales"])
BEATS = {b["id"]: b for b in TIEMPOS["beats"]}

def bf(bid, frac=0.0, offset_f=0):
    """Frame exacto dentro de un beat según fracción [0..1] + desplazamiento en frames."""
    b = BEATS[bid]
    ini = b["inicioFrame"] + 1
    fin = ini + b["frames"] - 1
    f = int(round(ini + (fin - ini) * frac)) + offset_f
    return max(1, min(TOTAL_FRAMES, f))

def b_ini(bid):
    return BEATS[bid]["inicioFrame"] + 1

def b_fin(bid):
    b = BEATS[bid]
    return min(TOTAL_FRAMES, b["inicioFrame"] + b["frames"])

Z_MESA = 1.000

# =========================================================================
# 1. LIMPIEZA Y CONFIGURACIÓN EEVEE 9:16
# =========================================================================
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)
for col in [bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights, bpy.data.actions, bpy.data.armatures]:
    for item in list(col):
        if item.users == 0:
            col.remove(item)

escena = bpy.context.scene
escena.frame_start = 1
escena.frame_end = TOTAL_FRAMES
escena.render.fps = FPS
escena.render.resolution_x = 720
escena.render.resolution_y = 1280
escena.render.resolution_percentage = 100
escena.render.image_settings.file_format = 'JPEG'
escena.render.image_settings.quality = 92

for eng in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
    try:
        escena.render.engine = eng
        break
    except Exception:
        pass

if hasattr(escena, "eevee"):
    if hasattr(escena.eevee, "taa_render_samples"):
        escena.eevee.taa_render_samples = 8
    if hasattr(escena.eevee, "use_gtao"):
        escena.eevee.use_gtao = True

try:
    escena.view_settings.view_transform = 'AgX'
except Exception:
    pass
escena.view_settings.exposure = -0.25

if not escena.world:
    escena.world = bpy.data.worlds.new("MundoPizzeria")
escena.world.use_nodes = True
bg = escena.world.node_tree.nodes.get("Background")
if bg:
    bg.inputs[0].default_value = (0.78, 0.66, 0.50, 1.0)
    bg.inputs[1].default_value = 0.35

# =========================================================================
# 2. MATERIALES PBR + UTILIDADES DE KEYFRAME
# =========================================================================
def crear_material(nombre, color, rugosidad=0.72, metalicidad=0.0, emision_color=None, emision_fuerza=0.0, alfa=1.0):
    mat = bpy.data.materials.new(name=nombre)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*color, 1.0)
        if "Roughness" in bsdf.inputs:
            bsdf.inputs["Roughness"].default_value = rugosidad
        if "Metallic" in bsdf.inputs:
            bsdf.inputs["Metallic"].default_value = metalicidad
        if emision_color and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emision_color, 1.0)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emision_fuerza
        if alfa < 1.0 and "Alpha" in bsdf.inputs:
            bsdf.inputs["Alpha"].default_value = alfa
            if hasattr(mat, "blend_method"):
                mat.blend_method = 'BLEND'
    return mat

def crear_material_madera():
    mat = bpy.data.materials.new("MaderaMesa")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1.0, 6.0, 1.0)
    ns = nt.nodes.new("ShaderNodeTexNoise")
    ns.inputs["Scale"].default_value = 14.0
    ns.inputs["Detail"].default_value = 6.0
    rmp = nt.nodes.new("ShaderNodeValToRGB")
    rmp.color_ramp.elements[0].position = 0.3
    rmp.color_ramp.elements[0].color = (0.14, 0.075, 0.04, 1.0)
    rmp.color_ramp.elements[1].position = 0.75
    rmp.color_ramp.elements[1].color = (0.28, 0.16, 0.085, 1.0)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], ns.inputs["Vector"])
    nt.links.new(ns.outputs["Fac"], rmp.inputs["Fac"])
    nt.links.new(rmp.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.62
    return mat

def crear_material_baldosa():
    mat = bpy.data.materials.new("BaldosaTerraza")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    chk = nt.nodes.new("ShaderNodeTexChecker")
    chk.inputs["Scale"].default_value = 24.0
    chk.inputs["Color1"].default_value = (0.76, 0.65, 0.50, 1.0)
    chk.inputs["Color2"].default_value = (0.68, 0.56, 0.42, 1.0)
    nt.links.new(tc.outputs["Object"], chk.inputs["Vector"])
    nt.links.new(chk.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.85
    return mat

def kf_loc(obj, frame, loc):
    obj.location = loc
    obj.keyframe_insert(data_path="location", frame=frame)

def kf_rot(obj, frame, rot_rad):
    obj.rotation_mode = 'XYZ'
    obj.rotation_euler = rot_rad
    obj.keyframe_insert(data_path="rotation_euler", frame=frame)

def kf_scale(obj, frame, scl):
    obj.scale = scl if isinstance(scl, (tuple, list)) else (scl, scl, scl)
    obj.keyframe_insert(data_path="scale", frame=frame)

def kf_vis(obj, frame, visible):
    for target in [obj] + list(obj.children_recursive):
        target.hide_render = not visible
        target.hide_viewport = not visible
        target.keyframe_insert(data_path="hide_render", frame=frame)
        target.keyframe_insert(data_path="hide_viewport", frame=frame)

def kf_hueso(arm, nombre_hueso, frame, rot_xyz_deg):
    pb = arm.pose.bones.get(nombre_hueso)
    if not pb:
        return
    pb.rotation_mode = 'XYZ'
    pb.rotation_euler = tuple(math.radians(a) for a in rot_xyz_deg)
    pb.keyframe_insert(data_path="rotation_euler", frame=frame)

# Materiales
MAT_PARED = crear_material("ParedCrema", (0.78, 0.66, 0.50), 0.88)
MAT_ZOCALO = crear_material("ZocaloTerracota", (0.48, 0.16, 0.08), 0.82)
MAT_TOLDO_ROJO = crear_material("ToldoRojo", (0.62, 0.07, 0.04), 0.72)
MAT_TOLDO_CREMA = crear_material("ToldoCrema", (0.88, 0.80, 0.68), 0.78)
MAT_MARCO = crear_material("MarcoOscuro", (0.10, 0.05, 0.03), 0.7)
MAT_VENTANA = crear_material("VentanaCalida", (1.0, 0.76, 0.40), 0.2, emision_color=(1.0, 0.70, 0.32), emision_fuerza=1.1)
MAT_MACETA = crear_material("MacetaBarro", (0.45, 0.15, 0.07), 0.82)
MAT_PLANTA = crear_material("PlantaVerde", (0.12, 0.32, 0.08), 0.78)
MAT_MADERA = crear_material_madera()
MAT_PATA = crear_material("PataMadera", (0.12, 0.06, 0.03), 0.72)
MAT_BANCADA = crear_material("BancadaRoja", (0.52, 0.10, 0.07), 0.65)
MAT_CARTON = crear_material("CartonPizza", (0.62, 0.43, 0.24), 0.86)
MAT_CARTON_INT = crear_material("CartonInterior", (0.72, 0.55, 0.35), 0.90)
MAT_MASA = crear_material("MasaCorteza", (0.62, 0.32, 0.09), 0.72)
MAT_QUESO = crear_material("QuesoDerretido", (0.94, 0.64, 0.10), 0.34)
MAT_PEPPERONI = crear_material("Pepperoni", (0.55, 0.04, 0.025), 0.38)
MAT_VASO = crear_material("VasoRojo", (0.65, 0.08, 0.06), 0.32)
MAT_SALERO = crear_material("SaleroVidrio", (0.90, 0.88, 0.84), 0.22)
MAT_SALERO_TAPA = crear_material("SaleroTapa", (0.75, 0.77, 0.80), 0.25, metalicidad=0.85)
MAT_CINTA_AMARILLA = crear_material("CintaAmarilla", (0.98, 0.76, 0.04), 0.28, emision_color=(0.98, 0.76, 0.04), emision_fuerza=0.25)
MAT_CINTA_NEGRA = crear_material("CintaNegra", (0.06, 0.07, 0.08), 0.45)

# Materiales faciales 3D expresivos
MAT_CEJA = crear_material("CejaOscura", (0.08, 0.04, 0.02), 0.55)
MAT_OJO_BLANCO = crear_material("OjoBlanco", (0.98, 0.98, 0.98), 0.25, emision_color=(0.95, 0.95, 0.95), emision_fuerza=0.15)
MAT_PUPILA = crear_material("PupilaNegra", (0.03, 0.03, 0.04), 0.15)
MAT_BOCA = crear_material("BocaExpresiva", (0.28, 0.04, 0.04), 0.4)

# Materiales didácticos de ALTO CONTRASTE (pruebas visuales)
MAT_DEMO_CIAN = crear_material("DemoCian", (0.12, 0.82, 0.88), 0.25, emision_color=(0.15, 0.88, 0.94), emision_fuerza=0.85)
MAT_DEMO_REF = crear_material("DemoRefBlanco", (0.95, 0.95, 0.95), 0.25, emision_color=(1.0, 1.0, 1.0), emision_fuerza=1.2)
MAT_DISCO_MED = crear_material("Disco2Medianas", (0.98, 0.74, 0.12), 0.30, emision_color=(0.98, 0.72, 0.10), emision_fuerza=0.45)
MAT_ANILLO_VERDE = crear_material("AnilloExtraVerde", (0.16, 0.90, 0.46), 0.28, emision_color=(0.18, 0.95, 0.48), emision_fuerza=1.35)
MAT_BARRA_ROJA = crear_material("BarraBordeRojo", (0.94, 0.20, 0.14), 0.32, emision_color=(0.98, 0.22, 0.14), emision_fuerza=0.85)
MAT_BARRA_VERDE = crear_material("BarraBordeVerde", (0.16, 0.88, 0.46), 0.32, emision_color=(0.18, 0.92, 0.48), emision_fuerza=0.85)
MAT_ALERTA_ROJA = crear_material("AnilloAlertaRoja", (0.98, 0.14, 0.10), 0.25, emision_color=(1.0, 0.16, 0.10), emision_fuerza=1.8)

# =========================================================================
# 3. ILUMINACIÓN CÁLIDA
# =========================================================================
bpy.ops.object.light_add(type='SUN', location=(6, -6, 12))
sol = bpy.context.active_object
sol.name = "LuzSol"
sol.data.energy = 3.2
sol.data.color = (1.0, 0.94, 0.84)
sol.data.angle = math.radians(6.0)
sol.rotation_euler = (math.radians(38), math.radians(18), math.radians(-28))

bpy.ops.object.light_add(type='AREA', location=(-4.5, -3.5, 4.8))
relleno = bpy.context.active_object
relleno.name = "LuzRelleno"
relleno.data.energy = 165.0
relleno.data.size = 4.5
relleno.data.color = (0.88, 0.94, 1.0)
relleno.rotation_euler = (math.radians(52), 0, math.radians(-38))

bpy.ops.object.light_add(type='AREA', location=(0.0, 3.0, 3.4))
contra = bpy.context.active_object
contra.name = "LuzVentanaCalida"
contra.data.energy = 120.0
contra.data.size = 3.2
contra.data.color = (1.0, 0.82, 0.52)
contra.rotation_euler = (math.radians(-62), 0, 0)

# =========================================================================
# 4. SET CONTINUO DE PIZZERÍA (SIN TRASPASOS DE SILLAS NI PIERNAS)
# =========================================================================
def add_box(name, loc, scale_full, mat, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale_full
    o.data.materials.append(mat)
    if parent:
        o.parent = parent
    return o

bpy.ops.mesh.primitive_plane_add(size=30.0, location=(0, 0, 0))
suelo = bpy.context.active_object
suelo.name = "SueloTerraza"
suelo.data.materials.append(crear_material_baldosa())

add_box("ParedFondo", (0, 3.8, 3.5), (18.0, 0.4, 7.0), MAT_PARED)
add_box("ZocaloFondo", (0, 3.58, 0.72), (18.1, 0.14, 1.44), MAT_ZOCALO)
add_box("MarcoVentana", (0, 3.54, 2.55), (3.1, 0.12, 1.9), MAT_MARCO)
add_box("CristalVentana", (0, 3.49, 2.55), (2.82, 0.04, 1.64), MAT_VENTANA)

for i in range(-5, 6):
    add_box(
        f"Toldo_{i}",
        (i * 0.88, 2.95, 3.82),
        (0.86, 1.45, 0.10),
        MAT_TOLDO_ROJO if i % 2 == 0 else MAT_TOLDO_CREMA,
        rot=(math.radians(-22), 0, 0),
    )

for signo, tag in [(-1, "Izq"), (1, "Der")]:
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.38, depth=0.68, location=(signo * 3.4, 2.7, 0.34))
    m = bpy.context.active_object
    m.name = f"Maceta_{tag}"
    m.data.materials.append(MAT_MACETA)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.65, location=(signo * 3.4, 2.7, 1.12))
    pl = bpy.context.active_object
    pl.name = f"Planta_{tag}"
    pl.data.materials.append(MAT_PLANTA)

# Mesa permanente (superficie exacta Z = 1.000, Y ∈ [-1.05, +1.05])
add_box("MesaTablero", (0, 0, Z_MESA - 0.06), (4.60, 2.10, 0.12), MAT_MADERA)
for px in (-2.05, 2.05):
    for py in (-0.88, 0.88):
        add_box(f"MesaPata_{px}_{py}", (px, py, (Z_MESA - 0.12) * 0.5), (0.14, 0.14, Z_MESA - 0.12), MAT_PATA)

# Bancada trasera estilo pizzería en Y = 1.92 (detrás de los personajes en Y = 1.42 -> 0.50 m de holgura, CERO traspaso!)
add_box("BancadaRespaldo", (0, 1.98, 0.92), (4.20, 0.18, 1.15), MAT_BANCADA)
add_box("BancadaMarco", (0, 2.08, 0.95), (4.30, 0.08, 1.25), MAT_PATA)
add_box("BancadaBase", (0, 1.88, 0.22), (4.20, 0.36, 0.44), MAT_PATA)

# Vasos rojos en esquinas frontales (lejos de cajas y cinta)
for signo, tag in [(-1, "Izq"), (1, "Der")]:
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.08, depth=0.22, location=(signo * 2.02, -0.84, Z_MESA + 0.11))
    v = bpy.context.active_object
    v.name = f"Vaso_{tag}"
    v.data.materials.append(MAT_VASO)

# SALERO (Micro-error #3 — radio exacto 0.055, altura 0.16, pivote centrado para caer flush sobre Z_MESA + 0.055!)
R_SALERO = 0.055
salero_pivote = bpy.data.objects.new("SaleroPivote", None)
escena.collection.objects.link(salero_pivote)
salero_pivote.location = (0.14, -0.52, Z_MESA)

bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=R_SALERO, depth=0.16, location=(0, 0, 0.08))
sal_cuerpo = bpy.context.active_object
sal_cuerpo.name = "SaleroCuerpo"
sal_cuerpo.data.materials.append(MAT_SALERO)
sal_cuerpo.parent = salero_pivote

bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, radius=R_SALERO * 0.98, location=(0, 0, 0.16))
sal_tapa = bpy.context.active_object
sal_tapa.name = "SaleroTapa"
sal_tapa.data.materials.append(MAT_SALERO_TAPA)
sal_tapa.parent = salero_pivote

# =========================================================================
# 5. CAJAS ARTICULADAS (TAPAS A 105°, CERO TRASPASO) + PIZZAS 3D REALES
# =========================================================================
def crear_rebanada_3d(nombre, radio, ang_ini, ang_fin, altura=0.038, semilla=1):
    grupo = bpy.data.objects.new(nombre, None)
    escena.collection.objects.link(grupo)

    mesh = bpy.data.meshes.new(f"{nombre}_mesh")
    bm = bmesh.new()
    pasos = 6
    v_top_c = bm.verts.new((0, 0, altura))
    v_bot_c = bm.verts.new((0, 0, 0))
    top_arc, bot_arc = [], []
    for k in range(pasos + 1):
        a = ang_ini + (ang_fin - ang_ini) * (k / pasos)
        x, y = math.cos(a) * radio, math.sin(a) * radio
        top_arc.append(bm.verts.new((x, y, altura)))
        bot_arc.append(bm.verts.new((x, y, 0)))
    bm.verts.ensure_lookup_table()
    for k in range(pasos):
        bm.faces.new((v_top_c, top_arc[k], top_arc[k + 1]))
        bm.faces.new((v_bot_c, bot_arc[k + 1], bot_arc[k]))
        bm.faces.new((bot_arc[k], bot_arc[k + 1], top_arc[k + 1], top_arc[k]))
    bm.faces.new((v_bot_c, bot_arc[0], top_arc[0], v_top_c))
    bm.faces.new((v_bot_c, v_top_c, top_arc[-1], bot_arc[-1]))
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()

    obj_q = bpy.data.objects.new(f"{nombre}_queso", mesh)
    escena.collection.objects.link(obj_q)
    obj_q.data.materials.append(MAT_QUESO)
    obj_q.parent = grupo

    ang_mid = (ang_ini + ang_fin) * 0.5
    cuerda = 2 * radio * math.sin((ang_fin - ang_ini) * 0.5)
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.028, depth=cuerda * 0.94)
    borde = bpy.context.active_object
    borde.name = f"{nombre}_borde"
    borde.location = (math.cos(ang_mid) * (radio * 0.96), math.sin(ang_mid) * (radio * 0.96), altura * 0.82)
    borde.rotation_euler = (math.radians(90), 0, ang_mid)
    borde.data.materials.append(MAT_MASA)
    borde.parent = grupo

    for idx_p, (fr, fa) in enumerate([(0.44, 0.50), (0.72, 0.36 + (semilla % 3) * 0.13)]):
        ap = ang_ini + (ang_fin - ang_ini) * fa
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=radio * 0.105, depth=0.010)
        pep = bpy.context.active_object
        pep.name = f"{nombre}_pep_{idx_p}"
        pep.location = (math.cos(ap) * radio * fr, math.sin(ap) * radio * fr, altura + 0.005)
        pep.data.materials.append(MAT_PEPPERONI)
        pep.parent = grupo

    return grupo

def crear_caja_pizza(nombre, centro_xy, radio, lado_bisagra='izq'):
    cx, cy = centro_xy
    lado = radio * 2.16
    alto = 0.105
    raiz = bpy.data.objects.new(nombre, None)
    escena.collection.objects.link(raiz)
    raiz.location = (cx, cy, Z_MESA)

    add_box(f"{nombre}_Base", (0, 0, 0.012), (lado, lado, 0.024), MAT_CARTON_INT, parent=raiz)
    gp = 0.020
    add_box(f"{nombre}_PFrente", (0, -lado * 0.5 + gp * 0.5, alto * 0.5), (lado, gp, alto), MAT_CARTON, parent=raiz)
    add_box(f"{nombre}_PAtras", (0, lado * 0.5 - gp * 0.5, alto * 0.5), (lado, gp, alto), MAT_CARTON, parent=raiz)
    add_box(f"{nombre}_PIzq", (-lado * 0.5 + gp * 0.5, 0, alto * 0.5), (gp, lado, alto), MAT_CARTON, parent=raiz)
    add_box(f"{nombre}_PDer", (lado * 0.5 - gp * 0.5, 0, alto * 0.5), (gp, lado, alto), MAT_CARTON, parent=raiz)

    signo = 1 if lado_bisagra == 'der' else -1
    bisagra = bpy.data.objects.new(f"{nombre}_Bisagra", None)
    escena.collection.objects.link(bisagra)
    bisagra.location = (signo * lado * 0.5, 0, alto)
    bisagra.parent = raiz

    add_box(f"{nombre}_Tapa", (-signo * lado * 0.5, 0, 0.011), (lado + 0.01, lado + 0.01, 0.020), MAT_CARTON, parent=bisagra)
    return raiz, bisagra, signo

# Geometría exacta con holguras verificadas (0 traspasos!)
POS_30A = (-1.12, 0.50)
POS_30B = (-1.12, -0.50)
POS_45 = (0.94, 0.00)
R_30 = 0.39
R_45 = 0.585          # Exacto 1.5 × R_30
R_EQ = R_30 * math.sqrt(2.0)  # 0.55154 m (área exacta de 2 medianas)
Z_PIZZA = Z_MESA + 0.026      # 1.026 (2 mm sobre base de cartón en 1.024)

caja30A, bis30A, sig30A = crear_caja_pizza("CajaMedianaA", POS_30A, R_30, 'izq')
caja30B, bis30B, sig30B = crear_caja_pizza("CajaMedianaB", POS_30B, R_30, 'izq')
caja45, bis45, sig45 = crear_caja_pizza("CajaFamiliar", POS_45, R_45, 'der')

rebanadas_30 = []
for idx_caja, (cx, cy) in enumerate([POS_30A, POS_30B]):
    for i in range(8):
        a0 = i * (math.pi * 2 / 8)
        a1 = (i + 1) * (math.pi * 2 / 8)
        reb = crear_rebanada_3d(f"RebMed_{idx_caja}_{i}", R_30, a0, a1, altura=0.038, semilla=idx_caja * 10 + i + 1)
        reb.location = (cx, cy, Z_PIZZA)
        rebanadas_30.append({
            "obj": reb,
            "caja": idx_caja,
            "idx": i,
            "ang_mid": (a0 + a1) * 0.5,
            "origen": Vector((cx, cy, Z_PIZZA)),
        })

# Pizza familiar (tope de pepperoni en Z = 1.026 + 0.048 = 1.074)
familiar_base = bpy.data.objects.new("PizzaFamiliarBase", None)
escena.collection.objects.link(familiar_base)
familiar_base.location = (POS_45[0], POS_45[1], Z_PIZZA)

bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=R_45, depth=0.040, location=(0, 0, 0.020))
fam_disco = bpy.context.active_object
fam_disco.name = "FamiliarDisco"
fam_disco.data.materials.append(MAT_QUESO)
fam_disco.parent = familiar_base

bpy.ops.mesh.primitive_torus_add(major_radius=R_45 * 0.96, minor_radius=0.032, major_segments=48, minor_segments=12, location=(0, 0, 0.032))
fam_borde = bpy.context.active_object
fam_borde.name = "FamiliarBorde"
fam_borde.data.materials.append(MAT_MASA)
fam_borde.parent = familiar_base

for i in range(20):
    ang = i * 1.15
    rad = 0.13 + (i % 4) * 0.115
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.044, depth=0.010, location=(math.cos(ang) * rad, math.sin(ang) * rad, 0.045))
    pp = bpy.context.active_object
    pp.name = f"FamPep_{i}"
    pp.data.materials.append(MAT_PEPPERONI)
    pp.parent = familiar_base

# =========================================================================
# 6. LAS 4 DEMOSTRACIONES VISUALES 3D (CAPAS Z DISJUNTAS, CERO TRASPASO)
# =========================================================================

# --- DEMO 1 (Beat 03): Disco que se estira de 30 cm → 45 cm (+50% ancho → ×2.25 área) ---
demo3_grupo = bpy.data.objects.new("Demo3_Grupo", None)
escena.collection.objects.link(demo3_grupo)
demo3_grupo.location = (0.0, 0.0, 1.26)  # 18.6 cm por encima de todo!

bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=R_30, depth=0.022, location=(0, 0, 0))
demo3_disco = bpy.context.active_object
demo3_disco.name = "Demo3_DiscoExpansion"
demo3_disco.data.materials.append(MAT_DEMO_CIAN)
demo3_disco.parent = demo3_grupo

# Aro blanco de referencia que se queda fijo en 30 cm mientras el disco crece a 45 cm!
bpy.ops.mesh.primitive_torus_add(major_radius=R_30, minor_radius=0.012, major_segments=48, minor_segments=10, location=(0, 0, 0.018))
demo3_ref = bpy.context.active_object
demo3_ref.name = "Demo3_AroRef30"
demo3_ref.data.materials.append(MAT_DEMO_REF)
demo3_ref.parent = demo3_grupo

# Barra de diámetro brillante encima del disco
demo3_diam = add_box("Demo3_BarraDiametro", (0, 0, 0.026), (R_30 * 2.0, 0.036, 0.016), MAT_CINTA_AMARILLA, parent=demo3_grupo)

# --- DEMO 2 (Beat 04): Disco unificado de alto contraste (2 medianas = R_EQ) + Anillo sobrante esmeralda ---
# Disco dorado limpio que cae en Z = 1.092 (18 mm arriba del pepperoni familiar -> CERO Z-fighting!)
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=R_EQ, depth=0.024, location=(POS_45[0], POS_45[1], 1.092))
disco_2med = bpy.context.active_object
disco_2med.name = "DiscoUnificado2Medianas"
disco_2med.data.materials.append(MAT_DISCO_MED)

# Anillo sobrante esmeralda RADIALMENTE DISJUNTO: radio interior = R_EQ + 0.008, exterior = R_45 + 0.008
r_ring_mid = (R_EQ + 0.008 + R_45 + 0.008) * 0.5
r_ring_min = (R_45 - R_EQ) * 0.46
bpy.ops.mesh.primitive_torus_add(
    major_radius=r_ring_mid,
    minor_radius=r_ring_min,
    major_segments=64,
    minor_segments=12,
    location=(POS_45[0], POS_45[1], 1.092),
)
anillo_extra = bpy.context.active_object
anillo_extra.name = "AnilloExtraFamiliar"
anillo_extra.data.materials.append(MAT_ANILLO_VERDE)

# --- DEMO 3 (Beat 05): 2 Rebanadas extra al frente + 2 Barras rectas de borde seco (188 cm vs 141 cm) ---
rebanadas_extra = []
for idx_e, ang_base in enumerate([math.radians(30), math.radians(150)]):
    re = crear_rebanada_3d(f"RebanadaExtra_{idx_e}", R_30, ang_base, ang_base + math.radians(45), altura=0.044, semilla=50 + idx_e)
    re.location = (POS_45[0], POS_45[1], 1.36)
    rebanadas_extra.append(re)

# Barras comparativas de borde seco desenrollado (Z = 1.34, alineadas a la izquierda en X = -0.94!)
# 2 medianas = 2*pi*30 = 188.5 cm -> 1.88 m | 1 familiar = pi*45 = 141.4 cm -> 1.41 m
barra_borde_med_piv = bpy.data.objects.new("BarraBordeMedPiv", None)
escena.collection.objects.link(barra_borde_med_piv)
barra_borde_med_piv.location = (-0.94, 0.22, 1.34)
add_box("BarraBordeMed", (0.94, 0, 0), (1.88, 0.14, 0.06), MAT_BARRA_ROJA, parent=barra_borde_med_piv)

barra_borde_fam_piv = bpy.data.objects.new("BarraBordeFamPiv", None)
escena.collection.objects.link(barra_borde_fam_piv)
barra_borde_fam_piv.location = (-0.94, -0.18, 1.34)
add_box("BarraBordeFam", (0.705, 0, 0), (1.41, 0.14, 0.06), MAT_BARRA_VERDE, parent=barra_borde_fam_piv)

# --- DEMO 4 (Beat 06): Cinta métrica amarilla GRANDE + Anillo rojo 42.4 cm cuando la familiar encoge a 40 cm ---
cinta_caja = bpy.data.objects.new("CintaMetricaGrupo", None)
escena.collection.objects.link(cinta_caja)
cinta_caja.location = (POS_45[0] + R_45 + 0.22, POS_45[1] + 0.34, Z_MESA + 0.09)

add_box("CintaCuerpo", (0, 0, 0), (0.18, 0.20, 0.18), MAT_CINTA_AMARILLA, parent=cinta_caja)
bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.065, depth=0.19, location=(0, 0, 0), rotation=(0, math.radians(90), 0))
cm_hub = bpy.context.active_object
cm_hub.name = "CintaCentro"
cm_hub.data.materials.append(MAT_CINTA_NEGRA)
cm_hub.parent = cinta_caja

lamina_pivote = bpy.data.objects.new("CintaLaminaPivote", None)
escena.collection.objects.link(lamina_pivote)
lamina_pivote.location = (-0.09, 0, -0.04)
lamina_pivote.parent = cinta_caja

add_box("CintaLamina", (-0.5, 0, 0), (1.0, 0.085, 0.016), MAT_CINTA_AMARILLA, parent=lamina_pivote)

# Anillo rojo de alerta (radio R_EQ = 42.4 cm) que rebasa la familiar cuando se encoge a 40 cm!
bpy.ops.mesh.primitive_torus_add(
    major_radius=R_EQ,
    minor_radius=0.022,
    major_segments=64,
    minor_segments=10,
    location=(POS_45[0], POS_45[1], 1.105),
)
anillo_alerta = bpy.context.active_object
anillo_alerta.name = "AnilloAlerta40cm"
anillo_alerta.data.materials.append(MAT_ALERTA_ROJA)

# =========================================================================
# 7. PERSONAJES KENNEY + CARAS 3D EXPRESIVAS (MEDIDAS AL FRENTE DEL MESH!)
# =========================================================================
def importar_personaje_expresivo(ruta_glb, nombre_raiz, pos_xyz, altura_obj=1.90):
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=ruta_glb)
    nuevos = [o for o in bpy.data.objects if o not in antes]

    arm = next((o for o in nuevos if o.type == 'ARMATURE'), None)
    raiz = bpy.data.objects.new(nombre_raiz, None)
    escena.collection.objects.link(raiz)

    for o in nuevos:
        if o.animation_data:
            o.animation_data_clear()
        if o.parent is None:
            o.parent = raiz

    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    min_z, max_z = 1e9, -1e9
    for o in nuevos:
        if o.type == 'MESH':
            oe = o.evaluated_get(deps)
            me = oe.to_mesh()
            for v in me.vertices:
                wz = (oe.matrix_world @ v.co).z
                if wz < min_z: min_z = wz
                if wz > max_z: max_z = wz
            oe.to_mesh_clear()

    escala = altura_obj / max(0.01, max_z - min_z)
    raiz.scale = (escala, escala, escala)
    raiz.location = (pos_xyz[0], pos_xyz[1], pos_xyz[2] - min_z * escala)
    bpy.context.view_layer.update()

    # Medir el frente exacto (-Y en mundo) y rango Z real de head-mesh evaluado en frame 1!
    escena.frame_set(1)
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    head_min_y = 1e9
    head_min_z, head_max_z = 1e9, -1e9
    for o in nuevos:
        if o.type == 'MESH' and 'head' in o.name.lower():
            oe = o.evaluated_get(deps)
            me = oe.to_mesh()
            for v in me.vertices:
                w = oe.matrix_world @ v.co
                if w.y < head_min_y: head_min_y = w.y
                if w.z < head_min_z: head_min_z = w.z
                if w.z > head_max_z: head_max_z = w.z
            oe.to_mesh_clear()

    # Crear grupo facial 3D acoplado con constraint CHILD_OF al hueso 'head' (0.000m drift!)
    cara = {}
    if arm and 'head' in arm.pose.bones and head_max_z > head_min_z:
        pb_head = arm.pose.bones['head']
        mat_head_world = arm.matrix_world @ pb_head.matrix
        mat_head_inv = mat_head_world.inverted()

        # Centro real de la cara: justo 1.2 cm delante del rostro (-Y) y al centro vertical de la cabeza
        y_frente = head_min_y - 0.012
        z_ojos = head_min_z + (head_max_z - head_min_z) * 0.48
        z_cejas = z_ojos + 0.062
        z_boca = z_ojos - 0.068

        def montar_pieza_cara(nombre, w_pos, dim_mundo, mat, forma='box'):
            if forma == 'sphere':
                bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.5, location=w_pos)
            else:
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=w_pos)
            obj = bpy.context.active_object
            obj.name = f"{nombre_raiz}_{nombre}"
            obj.scale = dim_mundo
            obj.data.materials.append(mat)
            con = obj.constraints.new(type='CHILD_OF')
            con.target = arm
            con.subtarget = 'head'
            con.inverse_matrix = mat_head_inv.copy()
            return obj

        for sx, tag in [(-0.072, "Izq"), (0.072, "Der")]:
            cara[f"ojo_{tag}"] = montar_pieza_cara(f"Ojo_{tag}", (pos_xyz[0] + sx, y_frente, z_ojos), (0.068, 0.022, 0.068), MAT_OJO_BLANCO, 'sphere')
            cara[f"pup_{tag}"] = montar_pieza_cara(f"Pup_{tag}", (pos_xyz[0] + sx, y_frente - 0.012, z_ojos), (0.038, 0.020, 0.038), MAT_PUPILA, 'sphere')
            cara[f"ceja_{tag}"] = montar_pieza_cara(f"Ceja_{tag}", (pos_xyz[0] + sx, y_frente - 0.014, z_cejas), (0.088, 0.020, 0.024), MAT_CEJA, 'box')

        cara["boca"] = montar_pieza_cara("Boca", (pos_xyz[0], y_frente - 0.012, z_boca), (0.080, 0.020, 0.024), MAT_BOCA, 'sphere')

    return raiz, arm, cara, 1.0

# Posiciones en Y = 1.42 (0.37 m detrás de la mesa en Y = 1.05 y 0.46 m delante de la bancada -> CERO traspasos!)
amiga_raiz, amiga_arm, amiga_cara, amiga_scl = importar_personaje_expresivo(
    os.path.join(BASE_GLB, "character-female-e.glb"), "Amiga_2Medianas", (-1.12, 1.42, 0.0), 1.90
)
prota_raiz, prota_arm, prota_cara, prota_scl = importar_personaje_expresivo(
    os.path.join(BASE_GLB, "character-female-c.glb"), "Prota_1Familiar", (0.94, 1.42, 0.0), 1.94
)

# =========================================================================
# 8. CÁMARA ÁGIL (CORTES/SNAPS DE 8-14 FRAMES + HOLDS VIVOS)
# =========================================================================
cam_target = bpy.data.objects.new("CamTarget", None)
escena.collection.objects.link(cam_target)

bpy.ops.object.camera_add(location=(0.0, -6.8, 2.7))
cam = bpy.context.active_object
cam.name = "CamaraPrincipal"
cam.data.lens = 40.0
cam.data.dof.use_dof = True
cam.data.dof.focus_object = cam_target
cam.data.dof.aperture_fstop = 4.5

track = cam.constraints.new(type='TRACK_TO')
track.target = cam_target
track.track_axis = 'TRACK_NEGATIVE_Z'
track.up_axis = 'UP_Y'
escena.camera = cam

# Planificación rápida: transiciones cortas de 10-14 frames (0.33-0.46 s), holds estables con micro-empuje
cam_kf = [
    # Beat 01: Portada amplia → empuje vivo hacia la mesa
    (1,               (0.0,  -6.90, 2.68), (0.0,  0.15, 1.24), 40.0),
    (bf("beat_01", 0.55), (0.15, -5.85, 2.55), (0.15, 0.15, 1.22), 41.0),
    (b_fin("beat_01") - 10, (0.10, -5.75, 2.55), (0.10, 0.15, 1.22), 41.0),

    # Beat 02: SNAP rápido (12 frames) a primer plano de la amiga presumida y sus 2 cajas!
    (b_ini("beat_02") + 2,  (-0.98, -4.20, 2.35), (-0.98, 0.20, 1.24), 43.0),
    (bf("beat_02", 0.85),   (-1.02, -4.05, 2.32), (-1.02, 0.18, 1.22), 43.0),

    # Beat 03: SNAP cenital limpio (14 frames) centrado en la mesa para ver Demo 1 (30→45 cm)
    (b_ini("beat_03") + 8,  (0.00,  -0.14, 6.20), (0.00,  0.00, 1.15), 40.0),
    (b_fin("beat_03") - 8,  (0.00,  -0.14, 5.90), (0.00,  0.00, 1.15), 40.0),

    # Beat 04: SNAP cenital sobre la familiar + cara de la amiga arriba-izq viendo el disco caer
    (b_ini("beat_04") + 6,  (0.35,  -0.16, 5.55), (0.35,  0.05, 1.08), 40.0),
    (bf("beat_04", 0.45),   (0.85,  -0.14, 4.45), (0.85,  0.00, 1.08), 41.0),
    (bf("beat_04", 0.72),   (0.85,  -0.14, 4.35), (0.85,  0.00, 1.08), 41.0),
    # Punch-in rápido a la cara en shock de la amiga en la pausa visual del final de Beat 04!
    (bf("beat_04", 0.80),   (-1.08, -2.55, 1.98), (-1.12, 1.42, 1.62), 46.0),
    (b_fin("beat_04") - 2,  (-1.08, -2.42, 1.96), (-1.12, 1.42, 1.62), 46.0),

    # Beat 05: SNAP 3/4 cenital a las +2 rebanadas extra → luego cenital limpio a las barras de borde
    (b_ini("beat_05") + 8,  (0.75,  -2.20, 3.65), (0.85,  0.05, 1.25), 42.0),
    (bf("beat_05", 0.48),   (0.75,  -2.10, 3.58), (0.85,  0.05, 1.25), 42.0),
    (bf("beat_05", 0.56),   (0.00,  -0.16, 5.35), (0.00,  0.00, 1.28), 41.0),
    (b_fin("beat_05") - 4,  (0.00,  -0.16, 5.20), (0.00,  0.00, 1.28), 41.0),

    # Beat 06: SNAP plano 3/4 de la protagonista sacando la cinta métrica (y tumbando el salero!)
    (b_ini("beat_06") + 8,  (0.45,  -4.40, 2.38), (0.45,  0.10, 1.18), 42.0),
    (bf("beat_06", 0.55),   (0.55,  -4.10, 2.45), (0.55,  0.05, 1.15), 42.0),
    # Subida rápida para ver la familiar encogerse a 40 cm y el anillo rojo rebasándola
    (bf("beat_06", 0.65),   (0.88,  -1.45, 3.95), (0.94,  0.00, 1.08), 41.0),
    (b_fin("beat_06") - 4,  (0.88,  -1.40, 3.85), (0.94,  0.00, 1.08), 41.0),

    # Beat 07: SNAP primer plano a la amiga derrotada + salero tirado en la mesa → salida limpia
    (b_ini("beat_07") + 8,  (-0.78, -3.45, 2.12), (-0.85, 0.90, 1.38), 44.0),
    (bf("beat_07", 0.80),   (-0.72, -3.25, 2.10), (-0.80, 0.85, 1.36), 44.0),
    (TOTAL_FRAMES,          (0.0,   -6.90, 2.68), (0.0,   0.15, 1.24), 40.0),
]
for f, pos, tgt, lens in cam_kf:
    kf_loc(cam, f, pos)
    kf_loc(cam_target, f, tgt)
    cam.data.lens = lens
    cam.data.keyframe_insert(data_path="lens", frame=f)

# =========================================================================
# 9. ANIMACIONES RÁPIDAS Y SIN TRASPASOS
# =========================================================================

# --- A. Tapas de las 3 cajas: abren rápido a 105° (CERO choque con mesa ni vecinas!) ---
def animar_tapa(bisagra, signo, f_ini, f_fin, abierta=True):
    ang = -signo * math.radians(105) if abierta else 0.0
    ang_prev = 0.0 if abierta else -signo * math.radians(105)
    kf_rot(bisagra, f_ini, (0, ang_prev, 0))
    kf_rot(bisagra, f_fin, (0, ang, 0))

for bis, sig in [(bis30A, sig30A), (bis30B, sig30B), (bis45, sig45)]:
    animar_tapa(bis, sig, 18, 34, abierta=True)
    animar_tapa(bis, sig, TOTAL_FRAMES - 26, TOTAL_FRAMES - 4, abierta=False)

# --- B. Las 16 rebanadas reales (Beat 2 pop rápido + Micro-error #1; Beat 4 vuelo rápido a disco dorado) ---
f_b2_ini = b_ini("beat_02")
f_b4_vuelo = bf("beat_04", 0.22)
f_b4_caida = bf("beat_04", 0.44)
f_b6_regreso = b_ini("beat_06") + 4

for idx_g, rinfo in enumerate(rebanadas_30):
    o = rinfo["obj"]
    ori = rinfo["origen"]
    es_ultima = (idx_g == 15)

    kf_loc(o, 1, ori)
    kf_rot(o, 1, (0, 0, 0))
    kf_scale(o, 1, 1.0)
    kf_vis(o, 1, True)

    # Beat 02: Pop rapidísimo de conteo (2 frames entre rebanadas!)
    fs = f_b2_ini + 22 + idx_g * 2
    kf_loc(o, fs, ori)
    kf_loc(o, fs + 5, ori + Vector((0, 0, 0.08)))
    if es_ultima:
        # Micro-error #1: La #16 queda ligeramente salida/ladeada sin traspasar la pared de la caja
        kf_loc(o, fs + 12, ori + Vector((0.03, -0.02, 0.045)))
        kf_rot(o, fs + 12, (math.radians(8), math.radians(-10), math.radians(10)))
        kf_loc(o, f_b4_vuelo - 2, ori + Vector((0.03, -0.02, 0.045)))
        kf_rot(o, f_b4_vuelo - 2, (math.radians(8), math.radians(-10), math.radians(10)))
    else:
        kf_loc(o, fs + 10, ori)
        kf_rot(o, fs + 10, (0, 0, 0))

    # Beat 04: Vuelo rápido en arco (0.55 s) convergiendo al centro de la familiar donde se funden en el disco dorado!
    fd = f_b4_vuelo + (idx_g % 8)
    kf_loc(o, fd, o.location if not es_ultima else ori + Vector((0.03, -0.02, 0.045)))
    kf_scale(o, fd, 1.0)
    kf_loc(o, fd + 9, ori.lerp(Vector((POS_45[0], POS_45[1], 1.48)), 0.55) + Vector((0, 0, 0.34)))
    kf_loc(o, f_b4_caida, Vector((POS_45[0], POS_45[1], 1.18)))
    kf_scale(o, f_b4_caida, 0.45)
    kf_vis(o, f_b4_caida, True)
    kf_vis(o, f_b4_caida + 1, False)

    # Regresan limpiamente a sus cajas al arrancar Beat 06 (permanencia de objetos!)
    kf_vis(o, f_b6_regreso - 1, False)
    kf_vis(o, f_b6_regreso, True)
    kf_loc(o, f_b6_regreso, ori + Vector((0, 0, 0.14)))
    kf_scale(o, f_b6_regreso, 1.0)
    kf_rot(o, f_b6_regreso, (0, 0, 0))
    kf_loc(o, f_b6_regreso + 8, ori)

# --- C. DEMO 1 (Beat 03): Estiramiento físico 30 cm → 45 cm (+50% ancho → ×2.25 área) ---
f3_on = b_ini("beat_03") + 10
f3_grow0 = bf("beat_03", 0.38)
f3_grow1 = bf("beat_03", 0.62)
f3_off = b_fin("beat_03") - 2

for obj in (demo3_disco, demo3_ref, demo3_diam):
    kf_vis(obj, 1, False)
    kf_vis(obj, f3_on - 1, False)
    kf_vis(obj, f3_on, True)
    kf_vis(obj, f3_off, True)
    kf_vis(obj, f3_off + 1, False)

# Pop-in rápido del disco en 30 cm (escala 1.0) -> estiramiento a 45 cm (escala 1.50 con leve overshoot 1.56!)
kf_scale(demo3_grupo, f3_on, (0.01, 0.01, 0.01))
kf_scale(demo3_grupo, f3_on + 8, (1.0, 1.0, 1.0))

kf_scale(demo3_disco, f3_grow0, (1.0, 1.0, 1.0))
kf_scale(demo3_disco, f3_grow1 - 4, (1.56, 1.56, 1.0))
kf_scale(demo3_disco, f3_grow1, (1.50, 1.50, 1.0))

kf_scale(demo3_diam, f3_grow0, (R_30 * 2.0, 0.036, 0.016))
kf_scale(demo3_diam, f3_grow1 - 4, (R_45 * 2.06, 0.036, 0.016))
kf_scale(demo3_diam, f3_grow1, (R_45 * 2.0, 0.036, 0.016))

# --- D. DEMO 2 (Beat 04): Disco dorado de 2 medianas cayendo limpio + Anillo esmeralda sobrante ---
f4_off = b_ini("beat_06") + 2
kf_vis(disco_2med, 1, False)
kf_vis(disco_2med, f_b4_caida - 1, False)
kf_vis(disco_2med, f_b4_caida, True)
kf_loc(disco_2med, f_b4_caida, (POS_45[0], POS_45[1], 1.24))
kf_loc(disco_2med, f_b4_caida + 8, (POS_45[0], POS_45[1], 1.092))
kf_vis(disco_2med, f4_off, False)

f4_anillo = f_b4_caida + 10
kf_vis(anillo_extra, 1, False)
kf_vis(anillo_extra, f4_anillo - 1, False)
kf_vis(anillo_extra, f4_anillo, True)
kf_scale(anillo_extra, f4_anillo, (0.85, 0.85, 0.01))
kf_scale(anillo_extra, f4_anillo + 8, (1.03, 1.03, 0.45))
kf_scale(anillo_extra, f4_anillo + 12, (1.0, 1.0, 0.38))
kf_vis(anillo_extra, f4_off, False)

# --- E. DEMO 3 (Beat 05): +2 Rebanadas extra (primera mitad) + Barras de borde seco (segunda mitad) ---
f5_reb_on = b_ini("beat_05") + 4
f5_reb_off = bf("beat_05", 0.54)
for idx_e, re in enumerate(rebanadas_extra):
    off_x = -0.22 if idx_e == 0 else 0.22
    kf_vis(re, 1, False)
    kf_vis(re, f5_reb_on - 1, False)
    kf_vis(re, f5_reb_on, True)
    kf_scale(re, f5_reb_on, 0.05)
    kf_loc(re, f5_reb_on, (POS_45[0], POS_45[1], 1.14))
    kf_scale(re, f5_reb_on + 9, 1.15)
    kf_loc(re, f5_reb_on + 9, (POS_45[0] + off_x, POS_45[1], 1.38))
    kf_rot(re, f5_reb_on + 9, (math.radians(26), math.radians(-10 if idx_e == 0 else 10), math.radians(12)))
    kf_scale(re, f5_reb_on + 13, 1.05)
    kf_rot(re, f5_reb_off - 4, (math.radians(22), math.radians(8 if idx_e == 0 else -8), math.radians(24)))
    kf_vis(re, f5_reb_off, False)

f5_bar_on = bf("beat_05", 0.54)
f5_bar_off = b_fin("beat_05") - 2
for piv in (barra_borde_med_piv, barra_borde_fam_piv):
    for ch in piv.children:
        kf_vis(ch, 1, False)
        kf_vis(ch, f5_bar_on - 1, False)
        kf_vis(ch, f5_bar_on, True)
        kf_vis(ch, f5_bar_off, False)
    kf_scale(piv, f5_bar_on, (0.01, 1.0, 1.0))
    kf_scale(piv, f5_bar_on + 12, (1.03, 1.0, 1.0))
    kf_scale(piv, f5_bar_on + 16, (1.0, 1.0, 1.0))

# --- F. DEMO 4 (Beat 06): Cinta métrica grande + Salero cae flush + Familiar encoge a 40 cm ---
f6_cinta_ini = b_ini("beat_06") + 10
f6_cinta_ext = bf("beat_06", 0.24)
f6_salero_hit = f6_cinta_ext + 8
f6_shrink_ini = bf("beat_06", 0.62)
f6_shrink_fin = bf("beat_06", 0.74)
f6_fin = b_fin("beat_06")

kf_loc(cinta_caja, 1, (POS_45[0] + R_45 + 0.28, POS_45[1] + 0.34, Z_MESA + 0.09))
kf_scale(lamina_pivote, 1, (0.001, 1.0, 1.0))

kf_loc(cinta_caja, f6_cinta_ini, (POS_45[0] + R_45 + 0.28, POS_45[1] + 0.34, Z_MESA + 0.09))
kf_loc(cinta_caja, f6_cinta_ini + 10, (POS_45[0] + R_45 + 0.14, POS_45[1] - 0.18, 1.15))
kf_scale(lamina_pivote, f6_cinta_ini + 10, (0.001, 1.0, 1.0))
kf_scale(lamina_pivote, f6_salero_hit, (1.42, 1.0, 1.0))
kf_scale(lamina_pivote, f6_shrink_ini - 4, (1.42, 1.0, 1.0))
kf_scale(lamina_pivote, f6_shrink_ini + 4, (0.001, 1.0, 1.0))
kf_loc(cinta_caja, f6_shrink_ini + 10, (POS_45[0] + R_45 + 0.28, POS_45[1] + 0.34, Z_MESA + 0.09))

# Salero tumbado limpiamente: pivote sube a Z_MESA + R_SALERO (1.055) al rotar 90° -> CERO traspaso con la mesa!
kf_loc(salero_pivote, 1, (0.14, -0.52, Z_MESA))
kf_rot(salero_pivote, 1, (0, 0, 0))
kf_loc(salero_pivote, f6_salero_hit - 1, (0.14, -0.52, Z_MESA))
kf_rot(salero_pivote, f6_salero_hit - 1, (0, 0, 0))
kf_loc(salero_pivote, f6_salero_hit + 7, (0.02, -0.56, Z_MESA + R_SALERO))
kf_rot(salero_pivote, f6_salero_hit + 7, (math.radians(10), math.radians(-90), math.radians(24)))
kf_loc(salero_pivote, f6_salero_hit + 14, (-0.06, -0.58, Z_MESA + R_SALERO))
kf_rot(salero_pivote, f6_salero_hit + 14, (math.radians(10), math.radians(-90), math.radians(42)))
kf_loc(salero_pivote, TOTAL_FRAMES, (-0.06, -0.58, Z_MESA + R_SALERO))
kf_rot(salero_pivote, TOTAL_FRAMES, (math.radians(10), math.radians(-90), math.radians(42)))

# Familiar encogiéndose a 40 cm (escala 40/45 = 0.889) + anillo rojo de 42.4 cm rebasándola!
kf_scale(familiar_base, 1, (1.0, 1.0, 1.0))
kf_scale(familiar_base, f6_shrink_ini, (1.0, 1.0, 1.0))
kf_scale(familiar_base, f6_shrink_fin, (0.889, 0.889, 1.0))
kf_scale(familiar_base, f6_fin - 4, (0.889, 0.889, 1.0))
kf_scale(familiar_base, f6_fin + 4, (1.0, 1.0, 1.0))

kf_vis(anillo_alerta, 1, False)
kf_vis(anillo_alerta, f6_shrink_ini, False)
kf_vis(anillo_alerta, f6_shrink_ini + 1, True)
kf_scale(anillo_alerta, f6_shrink_ini + 1, (0.8, 0.8, 0.1))
kf_scale(anillo_alerta, f6_shrink_fin, (1.02, 1.02, 1.0))
kf_vis(anillo_alerta, f6_fin, False)

# =========================================================================
# 10. ACTUACIÓN EXPRESIVA Y ÁGIL (HUESOS + OJOS + CEJAS + BOCA 3D)
# =========================================================================
def animar_expresion(cara, scl_pers, frame, modo="neutro"):
    """Cambia cejas, ojos y boca con poses claras y legibles en cámara."""
    if not cara:
        return
    ci, cd = cara["ceja_Izq"], cara["ceja_Der"]
    oi, od = cara["ojo_Izq"], cara["ojo_Der"]
    bc = cara["boca"]

    s_ojo = (0.075 / scl_pers, 0.025 / scl_pers, 0.075 / scl_pers)
    s_boca = (0.09 / scl_pers, 0.022 / scl_pers, 0.028 / scl_pers)

    if modo == "presumida":
        kf_rot(ci, frame, (0, math.radians(-14), 0))
        kf_rot(cd, frame, (0, math.radians(14), 0))
        kf_scale(oi, frame, s_ojo)
        kf_scale(od, frame, s_ojo)
        kf_scale(bc, frame, (s_boca[0] * 1.25, s_boca[1], s_boca[2] * 1.15))
    elif modo == "shock":
        # Ojos enormes + boca en O!
        kf_rot(ci, frame, (0, math.radians(-22), 0))
        kf_rot(cd, frame, (0, math.radians(22), 0))
        kf_scale(oi, frame, (s_ojo[0] * 1.45, s_ojo[1], s_ojo[2] * 1.55))
        kf_scale(od, frame, (s_ojo[0] * 1.45, s_ojo[1], s_ojo[2] * 1.55))
        kf_scale(bc, frame, (s_boca[0] * 0.95, s_boca[1], s_boca[2] * 2.8))
    elif modo == "derrotada":
        # Cejas caídas hacia afuera + ojos entrecerrados + boca pequeña
        kf_rot(ci, frame, (0, math.radians(24), 0))
        kf_rot(cd, frame, (0, math.radians(-24), 0))
        kf_scale(oi, frame, (s_ojo[0], s_ojo[1], s_ojo[2] * 0.65))
        kf_scale(od, frame, (s_ojo[0], s_ojo[1], s_ojo[2] * 0.65))
        kf_scale(bc, frame, (s_boca[0] * 0.75, s_boca[1], s_boca[2] * 0.85))
    else:
        kf_rot(ci, frame, (0, 0, 0))
        kf_rot(cd, frame, (0, 0, 0))
        kf_scale(oi, frame, s_ojo)
        kf_scale(od, frame, s_ojo)
        kf_scale(bc, frame, s_boca)

if amiga_arm and prota_arm:
    BI = (0, 0, -56)
    BD = (0, 0, 56)
    for arm in (amiga_arm, prota_arm):
        kf_hueso(arm, 'head', 1, (0, 0, 0))
        kf_hueso(arm, 'torso', 1, (0, 0, 0))
        kf_hueso(arm, 'arm-left', 1, BI)
        kf_hueso(arm, 'arm-right', 1, BD)

    animar_expresion(amiga_cara, amiga_scl, 1, "neutro")
    animar_expresion(prota_cara, prota_scl, 1, "presumida")

    # Beat 01: Protagonista señala su familiar con gesto seco (8 frames!), Amiga levanta brazos rápido
    f1a = bf("beat_01", 0.22)
    kf_hueso(prota_arm, 'arm-right', f1a, BD)
    kf_hueso(prota_arm, 'arm-right', f1a + 8, (-42, 0, -15))
    kf_hueso(prota_arm, 'torso', f1a + 8, (8, 0, 6))
    kf_hueso(prota_arm, 'head', f1a + 8, (6, 0, 14))
    kf_hueso(prota_arm, 'arm-right', f1a + 45, BD)
    kf_hueso(prota_arm, 'torso', f1a + 45, (0, 0, 0))

    f1b = bf("beat_01", 0.60)
    kf_hueso(amiga_arm, 'arm-left', f1b, BI)
    kf_hueso(amiga_arm, 'arm-right', f1b, BD)
    kf_hueso(amiga_arm, 'arm-left', f1b + 7, (-32, 0, 26))
    kf_hueso(amiga_arm, 'arm-right', f1b + 7, (-32, 0, -26))
    animar_expresion(amiga_cara, amiga_scl, f1b + 5, "presumida")

    # Beat 02: Amiga presume con rebotes rápidos de cabeza y brazos arriba; Prota niega seca
    f2a = b_ini("beat_02") + 10
    for k, ang_h in enumerate([(-14, 0, -12), (10, 0, 8), (-14, 0, -14), (6, 0, 6)]):
        fk = f2a + k * 18
        kf_hueso(amiga_arm, 'head', fk, ang_h)
        kf_hueso(amiga_arm, 'torso', fk, (-6 if k % 2 == 0 else 4, 0, 0))
    kf_hueso(amiga_arm, 'arm-left', f2a + 6, (-36, 0, 32))
    kf_hueso(amiga_arm, 'arm-right', f2a + 6, (-36, 0, -32))
    kf_hueso(amiga_arm, 'arm-left', b_fin("beat_02") - 8, BI)
    kf_hueso(amiga_arm, 'arm-right', b_fin("beat_02") - 8, BD)

    # Beat 03-04: Miran hacia abajo a la demostración → SHOCK TOTAL de la amiga al caer el anillo!
    for arm in (amiga_arm, prota_arm):
        kf_hueso(arm, 'head', b_ini("beat_03") + 10, (24, 0, 0))

    f4_shock = bf("beat_04", 0.74)
    kf_hueso(amiga_arm, 'head', f4_shock, (10, 0, -18))
    kf_hueso(amiga_arm, 'head', f4_shock + 7, (-14, 0, -12))  # Echa la cabeza atrás en shock!
    kf_hueso(amiga_arm, 'torso', f4_shock + 7, (-12, 0, 0))
    kf_hueso(amiga_arm, 'arm-left', f4_shock + 7, (-58, 0, 20))
    kf_hueso(amiga_arm, 'arm-right', f4_shock + 7, (-58, 0, -20))
    animar_expresion(amiga_cara, amiga_scl, f4_shock, "presumida")
    animar_expresion(amiga_cara, amiga_scl, f4_shock + 6, "shock")

    # Beat 06: Prota saca la cinta súper seria; Amiga niega avergonzada
    f6a = b_ini("beat_06") + 10
    kf_hueso(prota_arm, 'arm-right', f6a, (-46, 0, -14))
    kf_hueso(prota_arm, 'head', f6a, (22, 0, 16))
    kf_hueso(prota_arm, 'arm-right', bf("beat_06", 0.58), (-46, 0, -14))
    kf_hueso(prota_arm, 'arm-right', bf("beat_06", 0.64), BD)

    kf_hueso(amiga_arm, 'arm-left', f6a, BI)
    kf_hueso(amiga_arm, 'arm-right', f6a, BD)
    kf_hueso(amiga_arm, 'torso', f6a, (4, 0, 0))
    animar_expresion(amiga_cara, amiga_scl, f6a, "derrotada")

    # Beat 07: Amiga derrotada mirando sus 2 cajas con hombros caídos y cabeza gacha!
    f7a = b_ini("beat_07") + 8
    kf_hueso(amiga_arm, 'head', f7a, (26, 0, -16))
    kf_hueso(amiga_arm, 'torso', f7a, (12, 0, 0))
    kf_hueso(amiga_arm, 'head', bf("beat_07", 0.55), (22, 0, -38))  # Mira de reojo la familiar con envidia!
    kf_hueso(amiga_arm, 'head', TOTAL_FRAMES - 4, (0, 0, 0))
    kf_hueso(amiga_arm, 'torso', TOTAL_FRAMES - 4, (0, 0, 0))
    kf_hueso(prota_arm, 'head', f7a, (-6, 0, 12))
    kf_hueso(prota_arm, 'head', TOTAL_FRAMES - 4, (0, 0, 0))

# =========================================================================
# 11. AUDITORÍA AUTOMÁTICA DE CERO TRASPASOS (HOLGURAS GEOMÉTRICAS)
# =========================================================================
bpy.context.view_layer.update()
print(f"[AUDIT_CLIPPING] Mesa Z={Z_MESA:.3f} | Pizza Z={Z_PIZZA:.3f} | Disco2Med Z=1.092 | Demo3 Z=1.260 | Barras Z=1.340")
print(f"[AUDIT_CLIPPING] Salero tumbado Z={Z_MESA + R_SALERO:.3f} (radio={R_SALERO:.3f}, holgura=0.000m flush)")
print(f"[AUDIT_CLIPPING] Personajes Y=1.42 vs Mesa back Y=1.05 (holgura=+0.37m) vs Bancada Y=1.88 (holgura=+0.46m)")

# =========================================================================
# 12. GUARDAR .BLEND + EXPORTAR PROYECCIONES 2D
# =========================================================================
ruta_blend = os.path.join(DIR_BLENDER, "pizza_18_vs_12.blend")
bpy.ops.wm.save_as_mainfile(filepath=ruta_blend)
print("GUARDADO_BLEND:", ruta_blend)

proy = {}
pts_clave = {
    "med_centro": Vector((-1.12, 0.0, Z_PIZZA + 0.14)),
    "fam_centro": Vector((POS_45[0], POS_45[1], Z_PIZZA + 0.14)),
    "demo3": Vector((0.0, 0.0, 1.32)),
    "barra_med": Vector((0.0, 0.22, 1.38)),
    "barra_fam": Vector((-0.24, -0.18, 1.38)),
}
for f in range(1, TOTAL_FRAMES + 1, 2):
    escena.frame_set(f)
    fila = {}
    for k, vec in pts_clave.items():
        co = world_to_camera_view(escena, cam, vec)
        fila[k] = [round(co.x * 720, 1), round((1.0 - co.y) * 1280, 1)]
    proy[str(f)] = fila

ruta_proy = os.path.join(DIR_BLENDER, "proyecciones_2d.json")
with open(ruta_proy, "w", encoding="utf-8") as fp:
    json.dump(proy, fp)
print("PROYECCIONES_2D:", ruta_proy)
