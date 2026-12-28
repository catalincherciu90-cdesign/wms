import bpy
from mathutils import Vector

# 1. Curata scena curenta
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

COLLECTION_NAME = "PalletFigurine"
col = bpy.data.collections.new(COLLECTION_NAME)
bpy.context.scene.collection.children.link(col)


def link_obj(obj):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def make_material(name, base_color, roughness=0.55, metallic=0.0, subsurface=0.0):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if "Subsurface Weight" in bsdf.inputs:
            bsdf.inputs["Subsurface Weight"].default_value = subsurface
    return mat


def add_bevel_and_subsurf(obj, bevel_width=0.025, sub_levels=1):
    bev = obj.modifiers.new(name="Bevel", type='BEVEL')
    bev.width = bevel_width
    bev.segments = 3
    if sub_levels > 0:
        sub = obj.modifiers.new(name="Subsurf", type='SUBSURF')
        sub.levels = sub_levels
        sub.render_levels = sub_levels


# Materiale (stil vinil / jucarie)
mat_wood = make_material("WoodMat", (0.58, 0.37, 0.19), roughness=0.62, subsurface=0.08)
mat_cardboard = make_material("CardboardMat", (0.69, 0.54, 0.37), roughness=0.78)
mat_tape = make_material("TapeMat", (0.52, 0.38, 0.24), roughness=0.5)
mat_eye = make_material("EyeMat", (0.03, 0.03, 0.03), roughness=0.08)
mat_blush = make_material("BlushMat", (0.85, 0.42, 0.38), roughness=0.6)

# Dimensiuni palet
PALLET_W = 2.4
PALLET_D = 1.6
TIER_H = 0.52
NUM_TIERS = 3


def create_box(name, size, loc, mat, bevel=0.02, sub=0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = link_obj(bpy.context.active_object)
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    add_bevel_and_subsurf(obj, bevel_width=bevel, sub_levels=sub)
    obj.data.materials.append(mat)
    return obj


# 2. Structura paletului (3 etaje stilizate)
plank_thick = 0.14
for t in range(NUM_TIERS):
    z_base = t * TIER_H

    # Scanduri orizontale fata / spate
    for y_sign in (-1.0, 1.0):
        y_pos = y_sign * (PALLET_D * 0.5 - 0.12)
        create_box(f"Plank_FrontBack_T{t}_{int(y_sign)}", (PALLET_W, 0.24, plank_thick), (0.0, y_pos, z_base + plank_thick * 0.5), mat_wood, bevel=0.02)

    # Scandura centrala pe spate (lasam zona frontala mai curata pentru fata)
    create_box(f"Plank_BackMid_T{t}", (PALLET_W, 0.20, plank_thick), (0.0, PALLET_D * 0.5 - 0.55, z_base + plank_thick * 0.5), mat_wood, bevel=0.02)

    # Blocuri / suporturi verticale intre etaje
    if t < NUM_TIERS - 1:
        for x_pos in (-PALLET_W * 0.42, 0.0, PALLET_W * 0.42):
            for y_pos in (-PALLET_D * 0.40, PALLET_D * 0.40):
                create_box(f"Block_T{t}_{x_pos:.1f}_{y_pos:.1f}", (0.26, 0.26, TIER_H - plank_thick), (x_pos, y_pos, z_base + plank_thick + (TIER_H - plank_thick) * 0.5), mat_wood, bevel=0.02)

# Scanduri transversale pe partea superioara a paletului
top_z = NUM_TIERS * TIER_H
for i in range(5):
    x_pos = -PALLET_W * 0.42 + i * (PALLET_W * 0.21)
    create_box(f"TopSlat_{i}", (0.26, PALLET_D, 0.12), (x_pos, 0.0, top_z + 0.06), mat_wood, bevel=0.015)

surface_z = top_z + 0.12

# 3. Cutii de carton pe palet
boxes = [
    ("Box_Base_Left", (0.76, 0.72, 0.64), (-0.68, -0.05, surface_z + 0.32)),
    ("Box_Base_Mid", (0.82, 0.76, 0.70), (0.05, -0.10, surface_z + 0.35)),
    ("Box_Base_Right", (0.72, 0.68, 0.52), (0.78, 0.02, surface_z + 0.26)),
    ("Box_Top_Left", (0.64, 0.60, 0.56), (-0.12, -0.08, surface_z + 0.70 + 0.28)),
    ("Box_Top_Right", (0.66, 0.62, 0.46), (0.76, 0.00, surface_z + 0.52 + 0.23)),
]

for name, size, loc in boxes:
    box = create_box(name, size, loc, mat_cardboard, bevel=0.03, sub=0)
    # Banda adeziva / sfoara simplificata pe mijloc
    tape_loc = (loc[0], loc[1], loc[2] + size[2] * 0.5 + 0.005)
    create_box(f"{name}_Tape", (size[0] * 1.01, 0.09, 0.02), tape_loc, mat_tape, bevel=0.005)

# 4. Ochi expresivi si obraji pe etajul mijlociu (fata)
face_y = -(PALLET_D * 0.5 + 0.02)
face_z = TIER_H + 0.24

for side, x_pos in (("L", -0.36), ("R", 0.36)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.14, location=(x_pos, face_y, face_z))
    eye = link_obj(bpy.context.active_object)
    eye.name = f"Eye_{side}"
    eye.scale = (0.95, 0.42, 1.12)
    bpy.ops.object.transform_apply(scale=True)
    eye.data.materials.append(mat_eye)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.10, location=(x_pos * 1.48, face_y + 0.01, face_z - 0.08))
    blush = link_obj(bpy.context.active_object)
    blush.name = f"Blush_{side}"
    blush.scale = (1.2, 0.25, 0.7)
    bpy.ops.object.transform_apply(scale=True)
    blush.data.materials.append(mat_blush)

# 5. Brate si picioruse
# Brat stang (lasat in jos)
bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.17, location=(-PALLET_W * 0.5 - 0.14, -0.05, TIER_H + 0.10))
arm_l = link_obj(bpy.context.active_object)
arm_l.name = "Arm_L"
arm_l.scale = (0.62, 0.62, 1.65)
arm_l.rotation_euler = (0.0, 0.35, 0.0)
bpy.ops.object.transform_apply(scale=True, rotation=True)
arm_l.data.materials.append(mat_wood)

# Brat drept (ridicat salutand)
bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.17, location=(PALLET_W * 0.5 + 0.24, -0.05, TIER_H + 0.42))
arm_r = link_obj(bpy.context.active_object)
arm_r.name = "Arm_R"
arm_r.scale = (0.62, 0.62, 1.65)
arm_r.rotation_euler = (0.0, -0.75, 0.0)
bpy.ops.object.transform_apply(scale=True, rotation=True)
arm_r.data.materials.append(mat_wood)

# Picioruse
for side, x_pos in (("L", -0.46), ("R", 0.46)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.22, location=(x_pos, -0.10, -0.14))
    foot = link_obj(bpy.context.active_object)
    foot.name = f"Foot_{side}"
    foot.scale = (0.95, 1.25, 0.65)
    bpy.ops.object.transform_apply(scale=True)
    foot.data.materials.append(mat_wood)

# 6. Lumina si camera
bpy.ops.object.light_add(type='AREA', location=(4.2, -5.0, 6.0))
key = bpy.context.active_object
key.data.energy = 650
key.data.size = 3.5

bpy.ops.object.camera_add(location=(2.2, -7.8, 2.7))
cam = bpy.context.active_object
bpy.context.scene.camera = cam
direction = Vector((0.0, 0.0, 1.35)) - cam.location
cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()

# Export optional pentru printare / vizualizare 3D:
# bpy.ops.wm.stl_export(filepath="pallet_figurine.stl", export_selected_objects=False)
# bpy.ops.export_scene.gltf(filepath="pallet_figurine.glb", export_format='GLB')
