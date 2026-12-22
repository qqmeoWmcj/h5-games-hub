"""
《奶蛙奇遇：阳光奶酪湾》Blender 5.3.0 高精卡通 3D 资产一条龙构建脚本
- 严格遵循奶科 IP 铁律：
  暖明黄 #FFB608 软胶哑光、奶油肚 #F3E2C6、宽眼距 #1BC173 翠绿虹膜 + 纯黑瞳孔、绝对零眼白、水平嘴缝、无龙角/无龙耳/无长尾。
- 统一导出规范：Y-up、+Z 朝前、底面踩地 Y=0、Subdivision+Smooth+Bevel 圆润玩具感。
- 自动输出多视角三视图与全家福审图 PNG 至 art-refs/。
"""
import math
import os
import bpy
import bmesh
from mathutils import Vector, Euler

BASE_DIR = "/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey"
MODELS_DIR = os.path.join(BASE_DIR, "public/models")
ART_REFS_DIR = os.path.join(BASE_DIR, "art-refs")
os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(ART_REFS_DIR, exist_ok=True)

# ---------------------------------------------------------------------------
# Color & Material Helpers (Blender 5.3 Principled BSDF safe)
# ---------------------------------------------------------------------------
_MAT_CACHE = {}

def srgb_to_linear(hex_str: str):
    h = hex_str.lstrip("#")
    vals = [int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4)]
    out = []
    for c in vals:
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2], 1.0)

def get_mat(name: str, hex_col: str, rough: float = 0.55, metal: float = 0.0,
            emit_hex: str = None, emit_strength: float = 0.0, alpha: float = 1.0):
    key = (name, hex_col, rough, metal, emit_hex, emit_strength, alpha)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = srgb_to_linear(hex_col)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if alpha < 0.99:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
    if emit_hex and emit_strength > 0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = srgb_to_linear(emit_hex)
            bsdf.inputs["Emission Strength"].default_value = emit_strength
    _MAT_CACHE[key] = mat
    return mat

def get_checker_mat(name: str):
    if name in _MAT_CACHE:
        return _MAT_CACHE[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = 0.35
    tex = nt.nodes.new("ShaderNodeTexChecker")
    tex.inputs["Scale"].default_value = 8.0
    tex.inputs["Color1"].default_value = (0.92, 0.92, 0.92, 1.0)
    tex.inputs["Color2"].default_value = (0.58, 0.60, 0.63, 1.0)
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    _MAT_CACHE[name] = mat
    return mat

# Note: also dial belly color slightly deeper warm cream #EED6B2 and studio lights down slightly so whites don't clip!

def clear_scene():
    _MAT_CACHE.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)

def smooth_subsurf(obj, levels=2, bevel=0.0):
    if obj.type != "MESH":
        return obj
    for poly in obj.data.polygons:
        poly.use_smooth = True
    if bevel > 0:
        b = obj.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = 2
    if levels > 0:
        s = obj.modifiers.new("Subsurf", "SUBSURF")
        s.levels = levels
        s.render_levels = levels
    return obj

def assign_mat(obj, mat):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)
    return obj

def add_uv_sphere(name, loc, scale, mat, rot=(0, 0, 0), segs=24, rings=16, subsurf=1):
    # Note: In Blender Z-up -> glTF exports Y-up. So modeling in Blender Z-up (+Y or -Y forward -> glTF +Z?
    # Let's verify: in Blender, glTF exporter with export_yup=True maps Blender (X, Y, Z) -> glTF (X, Z, -Y).
    # Therefore Blender -Y becomes glTF +Z (front)! Let's model all characters facing Blender -Y!
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    smooth_subsurf(obj, levels=subsurf)
    return obj

def add_box(name, loc, scale, mat, rot=(0, 0, 0), bevel=0.06, subsurf=1):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    smooth_subsurf(obj, levels=subsurf, bevel=bevel)
    return obj

def add_cyl(name, loc, radius, depth, mat, rot=(0, 0, 0), verts=24, bevel=0.02, subsurf=1):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    smooth_subsurf(obj, levels=subsurf, bevel=bevel)
    return obj

def add_torus(name, loc, maj_r, min_r, mat, rot=(0, 0, 0), maj_seg=28, min_seg=12):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=maj_seg, minor_segments=min_seg,
        major_radius=maj_r, minor_radius=min_r, location=loc
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    smooth_subsurf(obj, levels=0)
    return obj

def add_cone(name, loc, r1, r2, depth, mat, rot=(0, 0, 0), verts=16):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    smooth_subsurf(obj, levels=1)
    return obj

def add_naiwa_eyes(prefix, left_pos, right_pos, eye_r=0.072, tilt_z=0.18):
    """Wide-spaced green iris (#1BC173) + pure black pupil (#050505) + tiny gloss dot, ZERO white sclera!"""
    m_iris = get_mat("Mat_Iris", "#1BC173", rough=0.22)
    m_pupil = get_mat("Mat_Pupil", "#070809", rough=0.08)
    objs = []
    for side, pos, sign in [("L", left_pos, -1), ("R", right_pos, 1)]:
        # Flatten slightly facing -Y (front in Blender -> +Z in glTF)
        iris = add_uv_sphere(f"{prefix}_Iris_{side}", pos, (eye_r, eye_r * 0.45, eye_r * 1.02), m_iris, rot=(0, 0, sign * tilt_z), segs=20, rings=12, subsurf=1)
        pupil_pos = (pos[0] + sign * eye_r * 0.04, pos[1] - eye_r * 0.25, pos[2])
        pupil = add_uv_sphere(f"{prefix}_Pupil_{side}", pupil_pos, (eye_r * 0.62, eye_r * 0.34, eye_r * 0.66), m_pupil, rot=(0, 0, sign * tilt_z), segs=16, rings=10, subsurf=1)
        objs.extend([iris, pupil])
    return objs

def add_horizontal_mouth(name, pos, width=0.11):
    m_mouth = get_mat("Mat_Mouth", "#5A4D3C", rough=0.7)
    return add_uv_sphere(name, pos, (width, 0.022, 0.014), m_mouth, segs=16, rings=8, subsurf=1)

def export_current_glb(filename: str):
    path = os.path.join(MODELS_DIR, filename)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        use_selection=True,
    )
    print(f"Exported {filename} ({os.path.getsize(path)} bytes)", flush=True)

# ---------------------------------------------------------------------------
# 1. Three New Nai-Family Characters (Naitun / Naigou / Naiji)
# ---------------------------------------------------------------------------
def build_naitun():
    clear_scene()
    m_body = get_mat("Mat_NaiwaYellow", "#FFB608", rough=0.62)
    m_belly = get_mat("Mat_CreamBelly", "#F3E2C6", rough=0.68)
    m_paw = get_mat("Mat_BrownPaw", "#5A4D3C", rough=0.65)
    m_chk = get_checker_mat("Mat_AlphaChecker")
    m_ring = get_mat("Mat_Spinner1KB", "#4FA8FF", rough=0.25, emit_hex="#5FC2FF", emit_strength=1.15)
    m_ring_bg = get_mat("Mat_SpinnerBg", "#DCE6F2", rough=0.4)

    # Flat wide mochi capybara body resting low on Y=0 (Blender Z=0)
    add_uv_sphere("Naitun_Body", (0, 0.0, 0.31), (0.43, 0.56, 0.31), m_body, segs=32, rings=20, subsurf=2)
    # Soft snout bump facing -Y
    add_uv_sphere("Naitun_Snout", (0, -0.44, 0.33), (0.21, 0.17, 0.14), m_body, segs=22, rings=14, subsurf=1)
    # Cream belly patch tucked underneath front
    add_uv_sphere("Naitun_Belly", (0, -0.10, 0.16), (0.31, 0.38, 0.15), m_belly, segs=24, rings=14, subsurf=1)
    # 4 short chubby paws splayed slightly out (zero tail!)
    for name, px, py in [("FL", -0.26, -0.32), ("FR", 0.26, -0.32), ("BL", -0.28, 0.28), ("BR", 0.28, 0.28)]:
        add_uv_sphere(f"Naitun_Paw_{name}", (px, py, 0.08), (0.10, 0.12, 0.075), m_paw, segs=16, rings=10, subsurf=1)
    # Tiny rounded capybara ears (NOT dragon horns/ears)
    add_uv_sphere("Naitun_Ear_L", (-0.23, -0.18, 0.55), (0.06, 0.045, 0.055), m_body, rot=(0, 0.25, 0.2), subsurf=1)
    add_uv_sphere("Naitun_Ear_R", (0.23, -0.18, 0.55), (0.06, 0.045, 0.055), m_body, rot=(0, -0.25, -0.2), subsurf=1)
    # Wide-spaced green iris + black pupil, zero white sclera + horizontal mouth slit
    add_naiwa_eyes("Naitun", (-0.19, -0.45, 0.43), (0.19, -0.45, 0.43), eye_r=0.058, tilt_z=0.35)
    add_horizontal_mouth("Naitun_Mouth", (0, -0.59, 0.29), width=0.095)
    # Iconic 1KB transparent PNG checker patch on crown + rotating 1KB spinner ring
    add_box("Naitun_AlphaPatch", (0, -0.02, 0.61), (0.24, 0.24, 0.03), m_chk, bevel=0.015, subsurf=1)
    # Spinner1KB child mesh (named specifically so AssetLoader spins it!)
    add_torus("Spinner1KB", (0, -0.02, 0.78), 0.11, 0.026, m_ring, rot=(math.radians(90), 0, 0))
    add_torus("Naitun_SpinnerTrack", (0, -0.02, 0.78), 0.11, 0.015, m_ring_bg, rot=(math.radians(90), 0, 0))

    export_current_glb("hero_naitun.glb")

def build_naigou():
    clear_scene()
    m_body = get_mat("Mat_NaiwaYellow", "#FFB608", rough=0.62)
    m_belly = get_mat("Mat_CreamBelly", "#F3E2C6", rough=0.68)
    m_paw = get_mat("Mat_BrownPaw", "#5A4D3C", rough=0.65)
    m_nose = get_mat("Mat_DogNose", "#433428", rough=0.3)

    # Chubby upright/pudgy puppy pear silhouette
    add_uv_sphere("Naigou_Torso", (0, 0, 0.39), (0.34, 0.31, 0.36), m_body, segs=32, rings=20, subsurf=2)
    add_uv_sphere("Naigou_Head", (0, -0.03, 0.72), (0.28, 0.26, 0.25), m_body, segs=28, rings=18, subsurf=2)
    add_uv_sphere("Naigou_Belly", (0, -0.18, 0.37), (0.24, 0.17, 0.25), m_belly, segs=22, rings=14, subsurf=1)
    # Soft floppy rounded puppy ears hanging downward (never horn-like!)
    add_uv_sphere("Naigou_Ear_L", (-0.28, -0.02, 0.65), (0.075, 0.085, 0.16), m_body, rot=(0.15, 0.22, 0), subsurf=1)
    add_uv_sphere("Naigou_Ear_R", (0.28, -0.02, 0.65), (0.075, 0.085, 0.16), m_body, rot=(0.15, -0.22, 0), subsurf=1)
    # Stubby arms & feet
    add_uv_sphere("Naigou_Arm_L", (-0.31, -0.06, 0.43), (0.085, 0.085, 0.15), m_body, rot=(0.2, 0.45, 0), subsurf=1)
    add_uv_sphere("Naigou_Arm_R", (0.31, -0.06, 0.43), (0.085, 0.085, 0.15), m_body, rot=(0.2, -0.45, 0), subsurf=1)
    add_uv_sphere("Naigou_Foot_L", (-0.15, -0.06, 0.07), (0.10, 0.14, 0.07), m_paw, subsurf=1)
    add_uv_sphere("Naigou_Foot_R", (0.15, -0.06, 0.07), (0.10, 0.14, 0.07), m_paw, subsurf=1)
    # Face: wide-spaced green iris/black pupil + tiny round nose + horizontal mouth slit
    add_naiwa_eyes("Naigou", (-0.13, -0.25, 0.76), (0.13, -0.25, 0.76), eye_r=0.056, tilt_z=0.22)
    add_uv_sphere("Naigou_Nose", (0, -0.28, 0.71), (0.036, 0.028, 0.024), m_nose, subsurf=1)
    add_horizontal_mouth("Naigou_Mouth", (0, -0.26, 0.66), width=0.085)

    export_current_glb("hero_naigou.glb")

def build_naiji():
    clear_scene()
    m_body = get_mat("Mat_NaiwaYellow", "#FFB608", rough=0.60)
    m_belly = get_mat("Mat_CreamBelly", "#F3E2C6", rough=0.68)
    m_comb = get_mat("Mat_ChickComb", "#FF4A4A", rough=0.45)
    m_beak = get_mat("Mat_ChickBeak", "#FF8A1E", rough=0.4)
    m_foot = get_mat("Mat_ChickFoot", "#D97B18", rough=0.55)

    # Plump spherical chick body
    add_uv_sphere("Naiji_Body", (0, 0, 0.46), (0.36, 0.34, 0.39), m_body, segs=32, rings=20, subsurf=2)
    add_uv_sphere("Naiji_Belly", (0, -0.17, 0.39), (0.26, 0.20, 0.25), m_belly, subsurf=1)
    # 3 cute round red comb puffs on top
    add_uv_sphere("Naiji_Comb_1", (0, -0.05, 0.87), (0.055, 0.06, 0.075), m_comb, subsurf=1)
    add_uv_sphere("Naiji_Comb_2", (0, 0.05, 0.85), (0.045, 0.055, 0.065), m_comb, subsurf=1)
    add_uv_sphere("Naiji_Comb_3", (0, -0.13, 0.84), (0.042, 0.048, 0.055), m_comb, subsurf=1)
    # Chubby side wings & orange feet (zero tail!)
    add_uv_sphere("Naiji_Wing_L", (-0.35, 0.0, 0.46), (0.07, 0.15, 0.13), m_body, rot=(0.15, 0.2, 0), subsurf=1)
    add_uv_sphere("Naiji_Wing_R", (0.35, 0.0, 0.46), (0.07, 0.15, 0.13), m_body, rot=(0.15, -0.2, 0), subsurf=1)
    add_uv_sphere("Naiji_Foot_L", (-0.13, -0.05, 0.05), (0.085, 0.12, 0.045), m_foot, subsurf=1)
    add_uv_sphere("Naiji_Foot_R", (0.13, -0.05, 0.05), (0.085, 0.12, 0.045), m_foot, subsurf=1)
    # Wide-spaced green eyes zero sclera + flat cute orange beak
    add_naiwa_eyes("Naiji", (-0.15, -0.28, 0.62), (0.15, -0.28, 0.62), eye_r=0.056, tilt_z=0.25)
    add_uv_sphere("Naiji_Beak", (0, -0.35, 0.54), (0.085, 0.07, 0.032), m_beak, subsurf=1)

    export_current_glb("hero_naiji.glb")

# ---------------------------------------------------------------------------
# 2. Three Copy-Ability Hats (Origin at attachment base)
# ---------------------------------------------------------------------------
def build_hats():
    # Hat 1: Firecracker Cap
    clear_scene()
    m_red = get_mat("Mat_FireRed", "#FF3B30", rough=0.38)
    m_gold = get_mat("Mat_GoldTrim", "#FFD43B", rough=0.25, metal=0.65)
    m_fuse = get_mat("Mat_Fuse", "#4A3A2C", rough=0.8)
    m_spark = get_mat("Mat_Spark", "#FF9A1F", rough=0.2, emit_hex="#FFAE22", emit_strength=2.2)

    add_cyl("FireHat_Crown", (0, 0, 0.11), 0.21, 0.18, m_red, bevel=0.03, subsurf=1)
    add_torus("FireHat_Rim", (0, 0, 0.03), 0.22, 0.035, m_gold)
    add_uv_sphere("FireHat_Badge", (0, -0.21, 0.12), (0.06, 0.03, 0.06), m_gold, subsurf=1)
    add_cyl("FireHat_Fuse", (0, 0.02, 0.26), 0.022, 0.15, m_fuse, rot=(0.2, 0, 0), bevel=0.005, subsurf=1)
    add_uv_sphere("FireHat_Spark", (0, 0.05, 0.35), (0.055, 0.055, 0.055), m_spark, subsurf=1)
    export_current_glb("hat_firecracker.glb")

    # Hat 2: Bubble Goggles Crown
    clear_scene()
    m_blue = get_mat("Mat_BubbleBlue", "#25C2F7", rough=0.18, emit_hex="#4FD8FF", emit_strength=0.45)
    m_frame = get_mat("Mat_GoggleWhite", "#F7FBFF", rough=0.35)
    m_band = get_mat("Mat_Strap", "#1E74B8", rough=0.5)

    add_torus("BubbleHat_Strap", (0, 0, 0.03), 0.21, 0.03, m_band)
    for sx in (-0.11, 0.11):
        add_torus(f"BubbleHat_Ring_{sx}", (sx, -0.18, 0.06), 0.08, 0.022, m_frame, rot=(math.radians(90), 0, 0))
        add_uv_sphere(f"BubbleHat_Lens_{sx}", (sx, -0.18, 0.06), (0.068, 0.035, 0.068), m_blue, subsurf=1)
    add_uv_sphere("BubbleHat_TopOrb", (0, 0.02, 0.18), (0.11, 0.11, 0.11), m_blue, subsurf=1)
    add_uv_sphere("BubbleHat_MiniOrb", (0.13, 0.06, 0.22), (0.055, 0.055, 0.055), m_blue, subsurf=1)
    export_current_glb("hat_bubble_goggles.glb")

    # Hat 3: Star Slap Headband
    clear_scene()
    m_band = get_mat("Mat_StarBand", "#7B4DFF", rough=0.35)
    m_gold = get_mat("Mat_StarGold", "#FFD833", rough=0.22, metal=0.5, emit_hex="#FFE055", emit_strength=0.9)

    add_torus("StarBand_Strap", (0, 0, 0.02), 0.21, 0.032, m_band)
    add_uv_sphere("StarBand_Core", (0, -0.21, 0.06), (0.085, 0.035, 0.085), m_gold, rot=(0, 0, math.radians(45)), subsurf=1)
    for sx, ang in [(-0.22, 0.45), (0.22, -0.45)]:
        add_cone(f"StarBand_Wing_{sx}", (sx, 0, 0.13), 0.06, 0.005, 0.18, m_gold, rot=(0, ang, 0), verts=6)
    export_current_glb("hat_star_band.glb")

# ---------------------------------------------------------------------------
# 3. Naiwa.meme Easter Egg Collectibles + Interactive Diorama Props
# ---------------------------------------------------------------------------
def build_props_and_memes():
    # Wild Frog Milk carton (野生蛙奶)
    clear_scene()
    m_carton = get_mat("Mat_MilkWhite", "#FFFBF0", rough=0.45)
    m_green = get_mat("Mat_MilkGreen", "#1BC173", rough=0.4)
    m_straw = get_mat("Mat_Straw", "#FF5D73", rough=0.3)
    add_box("FrogMilk_Box", (0, 0, 0.22), (0.26, 0.22, 0.42), m_carton, bevel=0.025, subsurf=1)
    add_box("FrogMilk_Band", (0, -0.005, 0.20), (0.27, 0.23, 0.15), m_green, bevel=0.01, subsurf=0)
    add_box("FrogMilk_Top", (0, 0, 0.46), (0.24, 0.04, 0.08), m_green, bevel=0.01, subsurf=1)
    add_cyl("FrogMilk_Straw", (0.05, -0.02, 0.55), 0.016, 0.22, m_straw, rot=(0.25, 0.15, 0), bevel=0.004, subsurf=0)
    export_current_glb("prop_wild_frogmilk.glb")

    # Losing Lychee Hood (失去荔枝 红色带刺头套)
    clear_scene()
    m_lychee = get_mat("Mat_LycheeRed", "#E82C4A", rough=0.45)
    m_trim = get_mat("Mat_LycheeCream", "#FFF3D9", rough=0.55)
    add_uv_sphere("Lychee_Shell", (0, 0.02, 0.16), (0.26, 0.24, 0.24), m_lychee, segs=24, rings=16, subsurf=1)
    add_torus("Lychee_Cuff", (0, 0, 0.03), 0.22, 0.04, m_trim)
    # Soft cartoon bumps/spikes around upper shell (scaled cleanly outward so clearly visible)
    for i in range(10):
        ang = i * (math.pi * 2 / 10)
        sx, sy = math.cos(ang) * 0.25, math.sin(ang) * 0.23 + 0.02
        add_cone(f"Lychee_Spike_{i}", (sx, sy, 0.21), 0.055, 0.01, 0.11, m_lychee,
                 rot=(math.sin(ang) * 0.95, -math.cos(ang) * 0.95, 0), verts=10)
    add_cone("Lychee_TopSpike", (0, 0.02, 0.43), 0.055, 0.01, 0.12, m_lychee, verts=10)
    export_current_glb("prop_lychee_hood.glb")

    # Gentleman Top Hat (绅士高礼帽)
    clear_scene()
    m_blk = get_mat("Mat_TopHatBlk", "#1E1F26", rough=0.35)
    m_ribbon = get_mat("Mat_TopHatGold", "#FFBE1A", rough=0.25, metal=0.55)
    add_cyl("TopHat_Brim", (0, 0, 0.025), 0.30, 0.035, m_blk, bevel=0.012, subsurf=1)
    add_cyl("TopHat_Crown", (0, 0, 0.19), 0.18, 0.30, m_blk, bevel=0.02, subsurf=1)
    add_cyl("TopHat_Ribbon", (0, 0, 0.075), 0.188, 0.055, m_ribbon, bevel=0.005, subsurf=0)
    export_current_glb("prop_gentleman_hat.glb")

    # Mouthful Retro Vending Machine (复古卡通自动贩卖机)
    clear_scene()
    m_vm_blue = get_mat("Mat_VMBlue", "#2894FF", rough=0.38)
    m_vm_red = get_mat("Mat_VMRed", "#FF4B5C", rough=0.40)
    m_vm_glass = get_mat("Mat_VMGlass", "#CFF2FF", rough=0.12, emit_hex="#8CE4FF", emit_strength=0.65)
    m_vm_dark = get_mat("Mat_VMDark", "#222938", rough=0.6)
    add_box("VM_Cabinet", (0, 0, 0.85), (1.05, 0.72, 1.66), m_vm_blue, bevel=0.08, subsurf=1)
    add_box("VM_Header", (0, -0.02, 1.54), (1.08, 0.74, 0.24), m_vm_red, bevel=0.06, subsurf=1)
    add_box("VM_DisplayWindow", (-0.11, -0.35, 1.02), (0.64, 0.06, 0.72), m_vm_glass, bevel=0.02, subsurf=0)
    add_box("VM_DispenseSlot", (-0.10, -0.35, 0.34), (0.58, 0.08, 0.24), m_vm_dark, bevel=0.02, subsurf=0)
    # Colorful soda cans visible inside
    can_cols = ["#FF5E78", "#FFD12B", "#31DF87", "#5AC8FA"]
    for row in range(2):
        for col in range(4):
            cm = get_mat(f"Mat_Can_{col}", can_cols[col], rough=0.25)
            add_cyl(f"VM_Can_{row}_{col}", (-0.30 + col * 0.125, -0.34, 0.84 + row * 0.26), 0.042, 0.14, cm, bevel=0.01, subsurf=0)
    add_box("VM_CoinPad", (0.35, -0.36, 0.96), (0.16, 0.05, 0.34), m_vm_red, bevel=0.015, subsurf=0)
    export_current_glb("prop_vending_machine.glb")

    # Spring Shroom (弹性蘑菇垫)
    clear_scene()
    m_stem = get_mat("Mat_ShroomStem", "#FFF2D6", rough=0.58)
    m_cap = get_mat("Mat_ShroomCap", "#FF3D5A", rough=0.38)
    m_dot = get_mat("Mat_ShroomDot", "#FFFFFF", rough=0.45)
    add_cyl("Shroom_Stem", (0, 0, 0.18), 0.30, 0.36, m_stem, bevel=0.05, subsurf=1)
    add_uv_sphere("Shroom_Cap", (0, 0, 0.42), (0.66, 0.66, 0.26), m_cap, segs=28, rings=16, subsurf=1)
    for idx, (dx, dy, dz) in enumerate([(0, 0, 0.66), (-0.32, -0.22, 0.56), (0.34, -0.20, 0.56), (0.0, 0.36, 0.55), (-0.28, 0.24, 0.55)]):
        add_uv_sphere(f"Shroom_Spot_{idx}", (dx, dy, dz), (0.12, 0.12, 0.05), m_dot, subsurf=1)
    export_current_glb("prop_spring_shroom.glb")

    # Star Cage (奶家人星笼)
    clear_scene()
    m_gold = get_mat("Mat_CageGold", "#FFBD2B", rough=0.25, metal=0.6)
    m_glass = get_mat("Mat_CageGlass", "#AEEBFF", rough=0.1, alpha=0.32, emit_hex="#7AD8FF", emit_strength=0.4)
    add_cyl("Cage_Base", (0, 0, 0.08), 0.92, 0.16, m_gold, bevel=0.03, subsurf=1)
    add_cyl("Cage_Top", (0, 0, 1.48), 0.88, 0.14, m_gold, bevel=0.03, subsurf=1)
    add_cyl("Cage_Glass", (0, 0, 0.78), 0.82, 1.32, m_glass, bevel=0.0, subsurf=0)
    for i in range(6):
        ang = i * (math.pi * 2 / 6)
        add_cyl(f"Cage_Bar_{i}", (math.cos(ang) * 0.84, math.sin(ang) * 0.84, 0.78), 0.045, 1.32, m_gold, bevel=0.01, subsurf=0)
    add_uv_sphere("Cage_TopStar", (0, 0, 1.72), (0.20, 0.20, 0.20), m_gold, subsurf=1)
    export_current_glb("prop_star_cage.glb")

    # Golden Energy Star (大金能量星)
    clear_scene()
    m_star = get_mat("Mat_GoldenStar", "#FFD028", rough=0.20, metal=0.35, emit_hex="#FFC91F", emit_strength=1.35)
    # Build chunky rounded 5-pointed star via bmesh
    mesh = bpy.data.meshes.new("GoldenStarMesh")
    obj = bpy.data.objects.new("GoldenStar", mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    v_front = bm.verts.new((0, -0.18, 0.50))
    v_back = bm.verts.new((0, 0.18, 0.50))
    ring = []
    for i in range(10):
        ang = math.radians(90 + i * 36)
        r = 0.48 if i % 2 == 0 else 0.22
        ring.append(bm.verts.new((math.cos(ang) * r, 0, 0.50 + math.sin(ang) * r)))
    for i in range(10):
        v1 = ring[i]
        v2 = ring[(i + 1) % 10]
        bm.faces.new((v_front, v1, v2))
        bm.faces.new((v_back, v2, v1))
    bm.to_mesh(mesh)
    bm.free()
    assign_mat(obj, m_star)
    smooth_subsurf(obj, levels=1, bevel=0.025)
    export_current_glb("prop_golden_star.glb")

    # Breakable Wooden Crate (可碎卡通木箱)
    clear_scene()
    m_wood = get_mat("Mat_CrateWood", "#D48844", rough=0.72)
    m_trim = get_mat("Mat_CrateTrim", "#9E5922", rough=0.78)
    add_box("Crate_Core", (0, 0, 0.45), (0.86, 0.86, 0.86), m_wood, bevel=0.05, subsurf=1)
    add_box("Crate_BandH", (0, 0, 0.45), (0.90, 0.90, 0.14), m_trim, bevel=0.02, subsurf=0)
    add_box("Crate_BandV", (0, 0, 0.45), (0.14, 0.90, 0.90), m_trim, bevel=0.02, subsurf=0)
    export_current_glb("prop_crate.glb")

    # Star Coin (旋转大金币)
    clear_scene()
    m_coin = get_mat("Mat_CoinGold", "#FFCE22", rough=0.22, metal=0.45, emit_hex="#FFBA08", emit_strength=1.15)
    add_cyl("Coin_Disc", (0, 0, 0.30), 0.28, 0.10, m_coin, rot=(math.radians(90), 0, 0), bevel=0.025, subsurf=1)
    add_box("Coin_Slit", (0, 0, 0.30), (0.06, 0.13, 0.22), m_coin, bevel=0.01, subsurf=0)
    export_current_glb("prop_coin.glb")

# ---------------------------------------------------------------------------
# 4. Three Kirby-Style Copyable Enemies
# ---------------------------------------------------------------------------
def build_enemies():
    # Fire Slime
    clear_scene()
    m_body = get_mat("Mat_FireSlime", "#FF5C28", rough=0.45, emit_hex="#FF3C12", emit_strength=0.4)
    m_flame = get_mat("Mat_FlameTip", "#FFC62B", rough=0.25, emit_hex="#FFB700", emit_strength=1.5)
    m_eye = get_mat("Mat_BlackEye", "#0A0B0E", rough=0.1)
    add_uv_sphere("FireSlime_Body", (0, 0, 0.36), (0.40, 0.38, 0.36), m_body, subsurf=2)
    add_cone("FireSlime_Crest1", (0, 0, 0.78), 0.22, 0.02, 0.36, m_flame)
    add_cone("FireSlime_Crest2", (-0.14, 0.06, 0.70), 0.14, 0.02, 0.26, m_flame, rot=(0.15, -0.35, 0))
    add_cone("FireSlime_Crest3", (0.14, 0.06, 0.70), 0.14, 0.02, 0.26, m_flame, rot=(0.15, 0.35, 0))
    for sx in (-0.14, 0.14):
        add_uv_sphere(f"FireSlime_Eye_{sx}", (sx, -0.34, 0.40), (0.045, 0.03, 0.075), m_eye, subsurf=1)
    export_current_glb("enemy_fire_slime.glb")

    # Bubble Blob
    clear_scene()
    m_blob = get_mat("Mat_BubbleBlob", "#36C9FF", rough=0.20, emit_hex="#40D8FF", emit_strength=0.55)
    m_rim = get_mat("Mat_BlobCap", "#D7F6FF", rough=0.15, emit_hex="#FFFFFF", emit_strength=0.6)
    m_eye = get_mat("Mat_BlackEye", "#0A0B0E", rough=0.1)
    add_uv_sphere("BubbleBlob_Body", (0, 0, 0.42), (0.42, 0.42, 0.38), m_blob, subsurf=2)
    add_uv_sphere("BubbleBlob_GlossOrb", (0.16, -0.10, 0.76), (0.12, 0.12, 0.12), m_rim, subsurf=1)
    for sx in (-0.15, 0.15):
        add_uv_sphere(f"BubbleBlob_Eye_{sx}", (sx, -0.38, 0.43), (0.048, 0.03, 0.072), m_eye, subsurf=1)
    export_current_glb("enemy_bubble_blob.glb")

    # Star Knight (wears helmet + holds star shield)
    clear_scene()
    m_body = get_mat("Mat_KnightBody", "#7257FF", rough=0.48)
    m_steel = get_mat("Mat_KnightHelm", "#B8C7E0", rough=0.30, metal=0.65)
    m_gold = get_mat("Mat_KnightGold", "#FFD036", rough=0.25, metal=0.55, emit_hex="#FFCB2B", emit_strength=0.45)
    m_eye = get_mat("Mat_KnightEye", "#FFE352", rough=0.2, emit_hex="#FFE352", emit_strength=1.1)
    add_uv_sphere("StarKnight_Body", (0, 0, 0.42), (0.38, 0.36, 0.40), m_body, subsurf=2)
    add_uv_sphere("StarKnight_Helm", (0, 0, 0.56), (0.40, 0.39, 0.28), m_steel, subsurf=1)
    add_cone("StarKnight_Plume", (0, 0.05, 0.86), 0.10, 0.02, 0.24, m_gold)
    for sx in (-0.13, 0.13):
        add_uv_sphere(f"StarKnight_Eye_{sx}", (sx, -0.36, 0.46), (0.048, 0.03, 0.058), m_eye, subsurf=1)
    # Star shield in front-left
    add_cyl("StarKnight_Shield", (-0.34, -0.26, 0.42), 0.28, 0.08, m_steel, rot=(math.radians(90), 0, math.radians(-28)), bevel=0.02, subsurf=1)
    add_uv_sphere("StarKnight_ShieldBoss", (-0.38, -0.30, 0.42), (0.10, 0.06, 0.10), m_gold, subsurf=1)
    export_current_glb("enemy_star_knight.glb")

# ---------------------------------------------------------------------------
# 5. Boss "Thunder Jiahao King" + Poker Card + Forever DogMilk
# ---------------------------------------------------------------------------
def build_boss_jiahao():
    clear_scene()
    m_skin = get_mat("Mat_JiahaoSkin", "#FFD6B3", rough=0.55)
    m_jacket = get_mat("Mat_JiahaoJacket", "#3A1F6E", rough=0.42)
    m_neon = get_mat("Mat_JiahaoNeon", "#B64BFF", rough=0.25, emit_hex="#C45CFF", emit_strength=1.1)
    m_shirt = get_mat("Mat_JiahaoShirt", "#F7F8FC", rough=0.5)
    m_pants = get_mat("Mat_JiahaoPants", "#1D1E28", rough=0.65)
    m_boots = get_mat("Mat_JiahaoBoots", "#21B8FF", rough=0.28, emit_hex="#33C4FF", emit_strength=0.45)
    m_gold = get_mat("Mat_JiahaoGold", "#FFD438", rough=0.2, metal=0.75, emit_hex="#FFCF28", emit_strength=0.75)
    m_hair = get_mat("Mat_JiahaoHair", "#181920", rough=0.38)
    m_glass = get_mat("Mat_JiahaoGlass", "#7D2BFF", rough=0.08, metal=0.4, emit_hex="#A44CFF", emit_strength=1.25)
    m_eye = get_mat("Mat_JiahaoEye", "#1B1B22", rough=0.1)

    # Chunky Kirby-Boss proportions (~2.2m tall)
    # Thick platform boots
    for sx in (-0.32, 0.32):
        add_box(f"Jiahao_Boot_{sx}", (sx, -0.05, 0.14), (0.34, 0.48, 0.26), m_boots, bevel=0.07, subsurf=1)
        add_uv_sphere(f"Jiahao_Leg_{sx}", (sx, 0, 0.44), (0.18, 0.18, 0.24), m_pants, subsurf=1)

    # Round chubby jacketed torso + open front collar exposing white T-shirt
    add_uv_sphere("Jiahao_Torso", (0, 0, 0.96), (0.64, 0.56, 0.56), m_jacket, segs=32, rings=20, subsurf=2)
    add_uv_sphere("Jiahao_ShirtV", (0, -0.45, 0.98), (0.24, 0.16, 0.34), m_shirt, subsurf=1)
    # Two gold zipper tracks on the sides of the open jacket + a cool gold belt buckle (not vertical across white chest!)
    add_box("Jiahao_ZipL", (-0.19, -0.51, 0.96), (0.04, 0.04, 0.52), m_gold, rot=(0, -0.15, 0), bevel=0.01, subsurf=0)
    add_box("Jiahao_ZipR", (0.19, -0.51, 0.96), (0.04, 0.04, 0.52), m_gold, rot=(0, 0.15, 0), bevel=0.01, subsurf=0)
    add_box("Jiahao_Belt", (0, -0.52, 0.68), (0.14, 0.05, 0.09), m_gold, bevel=0.01, subsurf=0)
    add_torus("Jiahao_Collar", (0, 0.02, 1.32), 0.42, 0.09, m_neon)

    # Chubby arms
    add_uv_sphere("Jiahao_Arm_L", (-0.68, -0.04, 1.00), (0.18, 0.18, 0.30), m_jacket, rot=(0.2, 0.5, 0), subsurf=1)
    add_uv_sphere("Jiahao_Hand_L", (-0.82, -0.12, 0.78), (0.13, 0.13, 0.13), m_skin, subsurf=1)
    add_uv_sphere("Jiahao_Arm_R", (0.68, -0.06, 1.04), (0.18, 0.18, 0.30), m_jacket, rot=(0.35, -0.55, 0), subsurf=1)
    add_uv_sphere("Jiahao_Hand_R", (0.84, -0.18, 0.84), (0.13, 0.13, 0.13), m_skin, subsurf=1)

    # Big cute round head
    add_uv_sphere("Jiahao_Head", (0, -0.02, 1.66), (0.50, 0.48, 0.44), m_skin, segs=32, rings=20, subsurf=2)
    # Comedic tiny eyes hidden behind Sunglasses until glasses fly off!
    for sx in (-0.17, 0.17):
        add_uv_sphere(f"Jiahao_Eye_{sx}", (sx, -0.46, 1.68), (0.045, 0.025, 0.055), m_eye, subsurf=1)
    add_horizontal_mouth("Jiahao_Smirk", (0, -0.48, 1.50), width=0.14)

    # Named child sub-mesh: Sunglasses (flies off on defeat!)
    # Combine frames + lenses into single object named Sunglasses
    sg_l = add_box("SG_L", (-0.21, -0.50, 1.69), (0.32, 0.06, 0.20), m_glass, rot=(0, 0.14, 0), bevel=0.02, subsurf=0)
    sg_r = add_box("SG_R", (0.21, -0.50, 1.69), (0.32, 0.06, 0.20), m_glass, rot=(0, -0.14, 0), bevel=0.02, subsurf=0)
    sg_br = add_box("SG_Bridge", (0, -0.50, 1.71), (0.72, 0.04, 0.045), m_gold, bevel=0.01, subsurf=0)
    bpy.ops.object.select_all(action="DESELECT")
    for o in (sg_l, sg_r, sg_br):
        o.select_set(True)
    bpy.context.view_layer.objects.active = sg_br
    bpy.ops.object.join()
    sg_br.name = "Sunglasses"

    # Named child sub-mesh: HairPompadour (tall slick pompadour!)
    hp1 = add_uv_sphere("HP_Base", (0, 0.06, 2.02), (0.42, 0.46, 0.24), m_hair, rot=(-0.2, 0, 0), subsurf=1)
    hp2 = add_uv_sphere("HP_Wave", (0, -0.26, 2.16), (0.30, 0.44, 0.24), m_hair, rot=(-0.38, 0, 0), subsurf=1)
    hp3 = add_uv_sphere("HP_Tip", (0, -0.56, 2.24), (0.16, 0.22, 0.14), m_hair, rot=(-0.5, 0, 0), subsurf=1)
    bpy.ops.object.select_all(action="DESELECT")
    for o in (hp1, hp2, hp3):
        o.select_set(True)
    bpy.context.view_layer.objects.active = hp1
    bpy.ops.object.join()
    hp1.name = "HairPompadour"

    # Named child sub-mesh: HairAfro (revealed on defeat!)
    af_parts = []
    af_offsets = [(0, 0, 2.08, 0.46), (-0.28, 0.05, 1.98, 0.30), (0.28, 0.05, 1.98, 0.30),
                  (0, -0.24, 2.02, 0.30), (0, 0.28, 2.02, 0.30), (-0.20, -0.18, 2.22, 0.26), (0.20, -0.18, 2.22, 0.26)]
    for idx, (ax, ay, az, ar) in enumerate(af_offsets):
        af_parts.append(add_uv_sphere(f"AF_{idx}", (ax, ay, az), (ar, ar, ar), m_hair, segs=16, rings=10, subsurf=0))
    bpy.ops.object.select_all(action="DESELECT")
    for o in af_parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = af_parts[0]
    bpy.ops.object.join()
    af_parts[0].name = "HairAfro"

    export_current_glb("boss_jiahao.glb")

    # Poker Card (发光大王像素风扑克牌)
    clear_scene()
    m_card = get_mat("Mat_CardWhite", "#FFFDF5", rough=0.35, emit_hex="#FFF2C2", emit_strength=0.45)
    m_border = get_mat("Mat_CardGold", "#FFB800", rough=0.2, metal=0.5, emit_hex="#FFD538", emit_strength=1.5)
    m_gem = get_mat("Mat_CardCrimson", "#FF2A55", rough=0.25, emit_hex="#FF3868", emit_strength=1.4)
    add_box("PokerCard_Frame", (0, 0, 0.36), (0.54, 0.05, 0.76), m_border, bevel=0.015, subsurf=0)
    add_box("PokerCard_Face", (0, 0, 0.36), (0.46, 0.06, 0.68), m_card, bevel=0.01, subsurf=0)
    add_box("PokerCard_Diamond", (0, 0, 0.36), (0.18, 0.075, 0.18), m_gem, rot=(0, math.radians(45), 0), bevel=0.01, subsurf=0)
    export_current_glb("prop_poker_card.glb")

    # Forever Wild Dog Milk Bottle (保质期：永久 野生狗奶瓶)
    clear_scene()
    m_bottle = get_mat("Mat_DogMilkBody", "#FFFFFF", rough=0.25, emit_hex="#D9F6FF", emit_strength=0.65)
    m_cap = get_mat("Mat_DogMilkCap", "#FFC828", rough=0.25, metal=0.5, emit_hex="#FFD744", emit_strength=0.9)
    m_label = get_mat("Mat_DogMilkLabel", "#FF3F6C", rough=0.35, emit_hex="#FF5E84", emit_strength=0.8)
    add_cyl("DogMilk_Body", (0, 0, 0.34), 0.22, 0.56, m_bottle, bevel=0.04, subsurf=1)
    add_cyl("DogMilk_Neck", (0, 0, 0.68), 0.12, 0.16, m_bottle, bevel=0.02, subsurf=1)
    add_cyl("DogMilk_Cap", (0, 0, 0.80), 0.14, 0.12, m_cap, bevel=0.02, subsurf=1)
    add_cyl("DogMilk_Label", (0, 0, 0.36), 0.228, 0.24, m_label, bevel=0.01, subsurf=0)
    export_current_glb("prop_dogmilk.glb")

# ---------------------------------------------------------------------------
# 6. Render Clean White Turnarounds & Complete Preview Grid via Blender 5.3
# ---------------------------------------------------------------------------
def setup_white_studio(cam_loc, cam_rot_deg, ortho_scale=3.2):
    world = bpy.data.worlds.new("StudioWhite")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.94, 0.96, 0.99, 1.0)
        bg.inputs["Strength"].default_value = 0.65

    # Key + Fill lights (balanced so light cream bellies & white cartons don't clip)
    for lname, lloc, lrot, energy in [
        ("KeyLight", (3, -4, 5), (50, 0, 35), 2.1),
        ("FillLight", (-4, -3, 3), (65, 0, -45), 1.0),
    ]:
        ldata = bpy.data.lights.new(name=lname, type="SUN")
        ldata.energy = energy
        lobj = bpy.data.objects.new(name=lname, object_data=ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = lloc
        lobj.rotation_euler = tuple(math.radians(a) for a in lrot)

    cdata = bpy.data.cameras.new("Cam")
    cdata.type = "ORTHO"
    cdata.ortho_scale = ortho_scale
    cobj = bpy.data.objects.new("Cam", cdata)
    bpy.context.collection.objects.link(cobj)
    cobj.location = cam_loc
    cobj.rotation_euler = tuple(math.radians(a) for a in cam_rot_deg)
    bpy.context.scene.camera = cobj

def render_turnaround(glb_specs, out_png, ortho_scale=3.6, cam_z=0.65):
    clear_scene()
    setup_white_studio((0, -8.0, cam_z), (84, 0, 0), ortho_scale=ortho_scale)
    # Soft studio floor so white milk carton & white shirts have crisp grounding contrast
    bpy.ops.mesh.primitive_plane_add(size=30.0, location=(0, 0, -0.005))
    fl = bpy.context.active_object
    fl.name = "StudioFloor"
    assign_mat(fl, get_mat("Mat_StudioFloor", "#E9EEF5", rough=0.85))
    bpy.context.scene.world.node_tree.nodes.get("Background").inputs["Color"].default_value = (0.94, 0.96, 0.99, 1.0)
    bpy.context.scene.world.node_tree.nodes.get("Background").inputs["Strength"].default_value = 0.72

    for glb_name, x_off, rot_z_deg, hide_names in glb_specs:
        bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS_DIR, glb_name))
        imported = [o for o in bpy.context.selected_objects]
        # Import glTF creates Y-up -> Blender Z-up root; place cleanly by creating a parent Empty
        empty = bpy.data.objects.new(f"Slot_{glb_name}", None)
        bpy.context.collection.objects.link(empty)
        empty.location = (x_off, 0, 0)
        empty.rotation_euler = (0, 0, math.radians(rot_z_deg))
        for o in imported:
            if o.parent is None:
                o.parent = empty
            if any(h in o.name for h in hide_names):
                o.hide_render = True
                o.hide_viewport = True

    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x = 1280
    sc.render.resolution_y = 720
    sc.render.filepath = out_png
    sc.view_settings.view_transform = "Standard"
    bpy.ops.render.render(write_still=True)
    print(f"Rendered {out_png}", flush=True)

def main():
    build_naitun()
    build_naigou()
    build_naiji()
    build_hats()
    build_props_and_memes()
    build_enemies()
    build_boss_jiahao()

    # Turnaround 1: Naitun (front, 3/4, top-quarter), Naigou (front, side), Naiji (front)
    render_turnaround([
        ("hero_naitun.glb", -2.2, 0, []),
        ("hero_naitun.glb", -1.1, 75, []),
        ("hero_naigou.glb", -0.05, 0, []),
        ("hero_naigou.glb", 0.85, 90, []),
        ("hero_naiji.glb", 1.75, 0, []),
        ("hero_naiji.glb", 2.55, 85, []),
    ], os.path.join(ART_REFS_DIR, "ref_naike_trio_turnaround.png"), ortho_scale=6.0, cam_z=0.55)

    # Turnaround 2: Boss Jiahao front, side, back, defeat afro + Poker + DogMilk
    render_turnaround([
        ("prop_poker_card.glb", -2.9, 18, []),
        ("boss_jiahao.glb", -1.7, 0, ["HairAfro"]),
        ("boss_jiahao.glb", -0.35, 80, ["HairAfro"]),
        ("boss_jiahao.glb", 0.95, 180, ["HairAfro"]),
        ("boss_jiahao.glb", 2.25, 0, ["HairPompadour", "Sunglasses"]),
        ("prop_dogmilk.glb", 3.35, 15, []),
    ], os.path.join(ART_REFS_DIR, "ref_boss_jiahao_turnaround.png"), ortho_scale=7.8, cam_z=1.15)

    # Grid 3: Hats, Meme items, Vending Machine & Enemies
    render_turnaround([
        ("hat_firecracker.glb", -3.4, 25, []),
        ("hat_bubble_goggles.glb", -2.6, 25, []),
        ("hat_star_band.glb", -1.8, 25, []),
        ("prop_wild_frogmilk.glb", -1.0, 25, []),
        ("prop_lychee_hood.glb", -0.2, 20, []),
        ("prop_gentleman_hat.glb", 0.6, 20, []),
        ("prop_vending_machine.glb", 1.6, 22, []),
        ("enemy_fire_slime.glb", 2.7, -20, []),
        ("enemy_bubble_blob.glb", 3.6, -20, []),
        ("enemy_star_knight.glb", 4.5, -20, []),
    ], os.path.join(ART_REFS_DIR, "blender_preview_grid.png"), ortho_scale=9.6, cam_z=0.75)

if __name__ == "__main__":
    main()
