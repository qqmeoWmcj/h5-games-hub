"""
《星之奶比：阳光奶酪湾 2.0》Blender 5.3.0 精修角色/Boss + 7 件热带海湾精品道具构建脚本
- 严守奶科生物红线：#FFB608 暖黄软胶、#1BC173 宽眼距绿虹膜+黑瞳零眼白、水平嘴缝、无龙角长尾。
- 关键升级：
  1) 角色与 Boss 四肢/披风使用关节原点 (Limb_*, Boss_Cape)，在 Three.js 内可绕真肩/髋关节灵动摆动；
  2) 新建 7 个高质量箱庭道具 .glb（棕榈树、遮阳伞、沙滩躺椅、遗迹神庙柱、奶酪迎宾拱门、远景灯塔、沙滩奶酪球）。
"""
import math
import os
import bpy
from mathutils import Vector

BASE_DIR = "/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey"
MODELS_DIR = os.path.join(BASE_DIR, "public/models")
os.makedirs(MODELS_DIR, exist_ok=True)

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
    if emit_hex and emit_strength > 0 and "Emission Color" in bsdf.inputs:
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

def clear_scene():
    _MAT_CACHE.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)

def smooth_subsurf(obj, levels=1, bevel=0.0):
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

def add_uv_sphere(name, loc, scale, mat, rot=(0, 0, 0), segs=22, rings=14, subsurf=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    smooth_subsurf(obj, levels=subsurf)
    return obj

def add_box(name, loc, scale, mat, rot=(0, 0, 0), bevel=0.04, subsurf=0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    smooth_subsurf(obj, levels=subsurf, bevel=bevel)
    return obj

def add_cyl(name, loc, radius, depth, mat, rot=(0, 0, 0), verts=20, bevel=0.02, subsurf=0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    smooth_subsurf(obj, levels=subsurf, bevel=bevel)
    return obj

def add_torus(name, loc, maj_r, min_r, mat, rot=(0, 0, 0), maj_seg=24, min_seg=10):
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
    smooth_subsurf(obj, levels=0)
    return obj

def join_with_pivot(objs, name: str, pivot_loc):
    """Apply scale/rotation, join parts into one mesh, and place object origin at joint pivot."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if len(objs) > 1:
        bpy.ops.object.join()
    res = bpy.context.view_layer.objects.active
    res.name = name
    bpy.context.scene.cursor.location = Vector(pivot_loc)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    return res

def add_naiwa_eyes(prefix, left_pos, right_pos, eye_r=0.072, tilt_z=0.18):
    m_iris = get_mat("Mat_Iris", "#1BC173", rough=0.22)
    m_pupil = get_mat("Mat_Pupil", "#070809", rough=0.08)
    objs = []
    for side, pos, sign in [("L", left_pos, -1), ("R", right_pos, 1)]:
        iris = add_uv_sphere(f"{prefix}_Iris_{side}", pos, (eye_r, eye_r * 0.45, eye_r * 1.02), m_iris, rot=(0, 0, sign * tilt_z), segs=18, rings=12, subsurf=1)
        pupil_pos = (pos[0] + sign * eye_r * 0.04, pos[1] - eye_r * 0.25, pos[2])
        pupil = add_uv_sphere(f"{prefix}_Pupil_{side}", pupil_pos, (eye_r * 0.62, eye_r * 0.34, eye_r * 0.66), m_pupil, rot=(0, 0, sign * tilt_z), segs=14, rings=10, subsurf=1)
        objs.extend([iris, pupil])
    return objs

def add_horizontal_mouth(name, pos, width=0.11):
    m_mouth = get_mat("Mat_Mouth", "#5A4D3C", rough=0.7)
    return add_uv_sphere(name, pos, (width, 0.022, 0.014), m_mouth, segs=14, rings=8, subsurf=1)

def add_blush(prefix, left_pos, right_pos, r=0.048):
    m_blush = get_mat("Mat_PinkBlush", "#FF7F96", rough=0.72)
    add_uv_sphere(f"{prefix}_Blush_L", left_pos, (r, r * 0.35, r * 0.68), m_blush, rot=(0, 0, 0.35), segs=12, rings=8, subsurf=0)
    add_uv_sphere(f"{prefix}_Blush_R", right_pos, (r, r * 0.35, r * 0.68), m_blush, rot=(0, 0, -0.35), segs=12, rings=8, subsurf=0)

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
# 1. Polished Nai-Family Trio (with articulated Limb_* pivots & cute accessories)
# ---------------------------------------------------------------------------
def build_naitun():
    clear_scene()
    m_body = get_mat("Mat_NaiwaYellow", "#FFB608", rough=0.60)
    m_belly = get_mat("Mat_CreamBelly", "#F5E4C8", rough=0.68)
    m_paw = get_mat("Mat_BrownPaw", "#5A4D3C", rough=0.62)
    m_chk = get_checker_mat("Mat_AlphaChecker")
    m_ring = get_mat("Mat_Spinner1KB", "#43B2FF", rough=0.22, emit_hex="#5AE0FF", emit_strength=1.25)
    m_ring_bg = get_mat("Mat_SpinnerBg", "#DCE6F2", rough=0.38)

    add_uv_sphere("Naitun_Body", (0, 0.0, 0.32), (0.44, 0.56, 0.31), m_body, segs=28, rings=18, subsurf=1)
    add_uv_sphere("Naitun_Snout", (0, -0.44, 0.33), (0.21, 0.17, 0.14), m_body, segs=20, rings=12, subsurf=1)
    add_uv_sphere("Naitun_Belly", (0, -0.10, 0.16), (0.31, 0.38, 0.15), m_belly, segs=20, rings=12, subsurf=1)

    for name, px, py in [("FL", -0.26, -0.32), ("FR", 0.26, -0.32), ("BL", -0.28, 0.28), ("BR", 0.28, 0.28)]:
        p = add_uv_sphere(f"tmp_paw_{name}", (px, py, 0.08), (0.10, 0.12, 0.075), m_paw, segs=14, rings=10, subsurf=1)
        join_with_pivot([p], f"Limb_Paw_{name}", (px, py, 0.13))

    add_uv_sphere("Naitun_Ear_L", (-0.23, -0.18, 0.55), (0.06, 0.045, 0.055), m_body, rot=(0, 0.25, 0.2), subsurf=1)
    add_uv_sphere("Naitun_Ear_R", (0.23, -0.18, 0.55), (0.06, 0.045, 0.055), m_body, rot=(0, -0.25, -0.2), subsurf=1)
    add_naiwa_eyes("Naitun", (-0.19, -0.45, 0.43), (0.19, -0.45, 0.43), eye_r=0.058, tilt_z=0.35)
    add_blush("Naitun", (-0.25, -0.42, 0.34), (0.25, -0.42, 0.34), r=0.048)
    add_horizontal_mouth("Naitun_Mouth", (0, -0.59, 0.29), width=0.095)

    add_box("Naitun_AlphaPatch", (0, -0.02, 0.61), (0.24, 0.24, 0.03), m_chk, bevel=0.014, subsurf=1)
    add_torus("Spinner1KB", (0, -0.02, 0.78), 0.115, 0.028, m_ring, rot=(math.radians(90), 0, 0))
    add_torus("Naitun_SpinnerTrack", (0, -0.02, 0.78), 0.115, 0.014, m_ring_bg, rot=(math.radians(90), 0, 0))

    export_current_glb("hero_naitun.glb")


def build_naigou():
    clear_scene()
    m_body = get_mat("Mat_NaiwaYellow", "#FFB608", rough=0.60)
    m_belly = get_mat("Mat_CreamBelly", "#F5E4C8", rough=0.68)
    m_paw = get_mat("Mat_BrownPaw", "#5A4D3C", rough=0.62)
    m_nose = get_mat("Mat_DogNose", "#433428", rough=0.28)
    m_scarf = get_mat("Mat_DogScarf", "#FF4A6B", rough=0.52)
    m_bell = get_mat("Mat_DogBell", "#FFE24A", rough=0.22, metal=0.65)

    add_uv_sphere("Naigou_Torso", (0, 0, 0.39), (0.34, 0.31, 0.36), m_body, segs=28, rings=18, subsurf=1)
    add_uv_sphere("Naigou_Head", (0, -0.03, 0.72), (0.28, 0.26, 0.25), m_body, segs=26, rings=16, subsurf=1)
    add_uv_sphere("Naigou_Belly", (0, -0.18, 0.37), (0.24, 0.17, 0.25), m_belly, segs=20, rings=12, subsurf=1)

    # Red beach bandana + tiny bell
    add_torus("Naigou_Scarf", (0, -0.02, 0.56), 0.23, 0.048, m_scarf, rot=(0.12, 0, 0))
    add_uv_sphere("Naigou_Bell", (0, -0.26, 0.50), (0.055, 0.055, 0.055), m_bell, segs=12, rings=10, subsurf=0)

    add_uv_sphere("Naigou_Ear_L", (-0.28, -0.02, 0.65), (0.075, 0.085, 0.16), m_body, rot=(0.15, 0.22, 0), subsurf=1)
    add_uv_sphere("Naigou_Ear_R", (0.28, -0.02, 0.65), (0.075, 0.085, 0.16), m_body, rot=(0.15, -0.22, 0), subsurf=1)

    # Articulated arms & feet
    al = add_uv_sphere("tmp_arm_l", (-0.31, -0.06, 0.43), (0.085, 0.085, 0.15), m_body, rot=(0.2, 0.45, 0), subsurf=1)
    join_with_pivot([al], "Limb_Arm_L", (-0.25, -0.03, 0.50))
    ar = add_uv_sphere("tmp_arm_r", (0.31, -0.06, 0.43), (0.085, 0.085, 0.15), m_body, rot=(0.2, -0.45, 0), subsurf=1)
    join_with_pivot([ar], "Limb_Arm_R", (0.25, -0.03, 0.50))

    fl = add_uv_sphere("tmp_ft_l", (-0.15, -0.06, 0.07), (0.10, 0.14, 0.07), m_paw, subsurf=1)
    join_with_pivot([fl], "Limb_Foot_L", (-0.15, -0.02, 0.12))
    fr = add_uv_sphere("tmp_ft_r", (0.15, -0.06, 0.07), (0.10, 0.14, 0.07), m_paw, subsurf=1)
    join_with_pivot([fr], "Limb_Foot_R", (0.15, -0.02, 0.12))

    add_naiwa_eyes("Naigou", (-0.13, -0.25, 0.76), (0.13, -0.25, 0.76), eye_r=0.056, tilt_z=0.22)
    add_blush("Naigou", (-0.19, -0.22, 0.68), (0.19, -0.22, 0.68), r=0.044)
    add_uv_sphere("Naigou_Nose", (0, -0.28, 0.71), (0.036, 0.028, 0.024), m_nose, subsurf=1)
    add_horizontal_mouth("Naigou_Mouth", (0, -0.26, 0.66), width=0.085)

    export_current_glb("hero_naigou.glb")


def build_naiji():
    clear_scene()
    m_body = get_mat("Mat_NaiwaYellow", "#FFB608", rough=0.58)
    m_belly = get_mat("Mat_CreamBelly", "#F5E4C8", rough=0.68)
    m_comb = get_mat("Mat_ChickComb", "#FF4A4A", rough=0.42)
    m_beak = get_mat("Mat_ChickBeak", "#FF8A1E", rough=0.38)
    m_foot = get_mat("Mat_ChickFoot", "#D97B18", rough=0.55)
    m_bib = get_mat("Mat_MintBib", "#2CD888", rough=0.55)

    add_uv_sphere("Naiji_Body", (0, 0, 0.46), (0.36, 0.34, 0.39), m_body, segs=28, rings=18, subsurf=1)
    add_uv_sphere("Naiji_Belly", (0, -0.17, 0.39), (0.26, 0.20, 0.25), m_belly, subsurf=1)
    # Cute mint neck bib
    add_uv_sphere("Naiji_Bib", (0, -0.24, 0.44), (0.19, 0.12, 0.13), m_bib, rot=(0.25, 0, 0), subsurf=0)

    add_uv_sphere("Naiji_Comb_1", (0, -0.05, 0.87), (0.055, 0.06, 0.075), m_comb, subsurf=1)
    add_uv_sphere("Naiji_Comb_2", (0, 0.05, 0.85), (0.045, 0.055, 0.065), m_comb, subsurf=1)
    add_uv_sphere("Naiji_Comb_3", (0, -0.13, 0.84), (0.042, 0.048, 0.055), m_comb, subsurf=1)

    wl = add_uv_sphere("tmp_wing_l", (-0.35, 0.0, 0.46), (0.075, 0.16, 0.14), m_body, rot=(0.15, 0.2, 0), subsurf=1)
    join_with_pivot([wl], "Limb_Wing_L", (-0.31, 0.0, 0.50))
    wr = add_uv_sphere("tmp_wing_r", (0.35, 0.0, 0.46), (0.075, 0.16, 0.14), m_body, rot=(0.15, -0.2, 0), subsurf=1)
    join_with_pivot([wr], "Limb_Wing_R", (0.31, 0.0, 0.50))

    fl = add_uv_sphere("tmp_cft_l", (-0.13, -0.05, 0.05), (0.085, 0.12, 0.045), m_foot, subsurf=1)
    join_with_pivot([fl], "Limb_Foot_L", (-0.13, -0.02, 0.08))
    fr = add_uv_sphere("tmp_cft_r", (0.13, -0.05, 0.05), (0.085, 0.12, 0.045), m_foot, subsurf=1)
    join_with_pivot([fr], "Limb_Foot_R", (0.13, -0.02, 0.08))

    add_naiwa_eyes("Naiji", (-0.15, -0.28, 0.62), (0.15, -0.28, 0.62), eye_r=0.056, tilt_z=0.25)
    add_blush("Naiji", (-0.22, -0.25, 0.55), (0.22, -0.25, 0.55), r=0.042)
    add_uv_sphere("Naiji_Beak", (0, -0.35, 0.54), (0.085, 0.07, 0.032), m_beak, subsurf=1)

    export_current_glb("hero_naiji.glb")


# ---------------------------------------------------------------------------
# 2. Polished Boss "Thunder Jiahao King" (with Cape + Articulated Limbs + Tie)
# ---------------------------------------------------------------------------
def build_boss_jiahao():
    clear_scene()
    m_skin = get_mat("Mat_JiahaoSkin", "#FFD6B3", rough=0.52)
    m_jacket = get_mat("Mat_JiahaoJacket", "#3A1F6E", rough=0.40)
    m_cape = get_mat("Mat_JiahaoCape", "#591A99", rough=0.58)
    m_cape_in = get_mat("Mat_JiahaoCapeIn", "#FF2D75", rough=0.48, emit_hex="#FF2D75", emit_strength=0.25)
    m_neon = get_mat("Mat_JiahaoNeon", "#B64BFF", rough=0.25, emit_hex="#C45CFF", emit_strength=1.15)
    m_shirt = get_mat("Mat_JiahaoShirt", "#F7F8FC", rough=0.48)
    m_tie = get_mat("Mat_JiahaoTie", "#FF2D75", rough=0.35)
    m_pants = get_mat("Mat_JiahaoPants", "#1D1E28", rough=0.65)
    m_boots = get_mat("Mat_JiahaoBoots", "#21B8FF", rough=0.26, emit_hex="#33C4FF", emit_strength=0.48)
    m_gold = get_mat("Mat_JiahaoGold", "#FFD438", rough=0.2, metal=0.78, emit_hex="#FFCF28", emit_strength=0.75)
    m_hair = get_mat("Mat_JiahaoHair", "#181920", rough=0.36)
    m_glass = get_mat("Mat_JiahaoGlass", "#7D2BFF", rough=0.06, metal=0.45, emit_hex="#A44CFF", emit_strength=1.35)
    m_eye = get_mat("Mat_JiahaoEye", "#1B1B22", rough=0.1)

    # Articulated legs + boots
    for side, sx in [("L", -0.32), ("R", 0.32)]:
        boot = add_box(f"tmp_b_{side}", (sx, -0.05, 0.14), (0.34, 0.48, 0.26), m_boots, bevel=0.07)
        leg = add_uv_sphere(f"tmp_l_{side}", (sx, 0, 0.44), (0.18, 0.18, 0.24), m_pants, subsurf=1)
        join_with_pivot([boot, leg], f"Limb_Leg_{side}", (sx, 0, 0.62))

    # Torso + open jacket + shirt + magenta tie + gold zippers & belt buckle
    add_uv_sphere("Jiahao_Torso", (0, 0, 0.96), (0.64, 0.56, 0.56), m_jacket, segs=28, rings=18, subsurf=1)
    add_uv_sphere("Jiahao_ShirtV", (0, -0.45, 0.98), (0.24, 0.16, 0.34), m_shirt, subsurf=1)
    add_box("Jiahao_Tie", (0, -0.56, 0.94), (0.11, 0.04, 0.34), m_tie, bevel=0.012)
    add_box("Jiahao_ZipL", (-0.19, -0.51, 0.96), (0.04, 0.04, 0.52), m_gold, rot=(0, -0.15, 0), bevel=0.01)
    add_box("Jiahao_ZipR", (0.19, -0.51, 0.96), (0.04, 0.04, 0.52), m_gold, rot=(0, 0.15, 0), bevel=0.01)
    add_box("Jiahao_Belt", (0, -0.52, 0.68), (0.16, 0.05, 0.10), m_gold, bevel=0.01)
    add_torus("Jiahao_Collar", (0, 0.02, 1.32), 0.42, 0.09, m_neon)

    # Flowing 2-layer Royal Cape (pivot at collar back!)
    cape_outer = add_box("tmp_c_out", (0, 0.54, 0.78), (1.06, 0.06, 1.18), m_cape, rot=(-0.22, 0, 0), bevel=0.025, subsurf=1)
    cape_inner = add_box("tmp_c_in", (0, 0.51, 0.77), (0.94, 0.04, 1.10), m_cape_in, rot=(-0.22, 0, 0), bevel=0.02, subsurf=1)
    join_with_pivot([cape_outer, cape_inner], "Boss_Cape", (0, 0.40, 1.30))

    # Articulated arms + hands
    arm_l = add_uv_sphere("tmp_al", (-0.68, -0.04, 1.00), (0.18, 0.18, 0.30), m_jacket, rot=(0.2, 0.5, 0), subsurf=1)
    hand_l = add_uv_sphere("tmp_hl", (-0.82, -0.12, 0.78), (0.13, 0.13, 0.13), m_skin, subsurf=1)
    join_with_pivot([arm_l, hand_l], "Limb_Arm_L", (-0.54, 0.0, 1.15))

    arm_r = add_uv_sphere("tmp_ar", (0.68, -0.06, 1.04), (0.18, 0.18, 0.30), m_jacket, rot=(0.35, -0.55, 0), subsurf=1)
    hand_r = add_uv_sphere("tmp_hr", (0.84, -0.18, 0.84), (0.13, 0.13, 0.13), m_skin, subsurf=1)
    join_with_pivot([arm_r, hand_r], "Limb_Arm_R", (0.54, 0.0, 1.15))

    # Big cute round head + hidden tiny eyes + smirk
    add_uv_sphere("Jiahao_Head", (0, -0.02, 1.66), (0.50, 0.48, 0.44), m_skin, segs=26, rings=16, subsurf=1)
    for sx in (-0.17, 0.17):
        add_uv_sphere(f"Jiahao_Eye_{sx}", (sx, -0.46, 1.68), (0.045, 0.025, 0.055), m_eye, subsurf=1)
    add_horizontal_mouth("Jiahao_Smirk", (0, -0.48, 1.50), width=0.14)

    # Sunglasses
    sg_l = add_box("SG_L", (-0.21, -0.50, 1.69), (0.32, 0.06, 0.20), m_glass, rot=(0, 0.14, 0), bevel=0.02)
    sg_r = add_box("SG_R", (0.21, -0.50, 1.69), (0.32, 0.06, 0.20), m_glass, rot=(0, -0.14, 0), bevel=0.02)
    sg_br = add_box("SG_Bridge", (0, -0.50, 1.71), (0.72, 0.04, 0.045), m_gold, bevel=0.01)
    join_with_pivot([sg_br, sg_l, sg_r], "Sunglasses", (0, -0.48, 1.70))

    # HairPompadour
    hp1 = add_uv_sphere("HP_Base", (0, 0.06, 2.02), (0.42, 0.46, 0.24), m_hair, rot=(-0.2, 0, 0), subsurf=1)
    hp2 = add_uv_sphere("HP_Wave", (0, -0.26, 2.16), (0.30, 0.44, 0.24), m_hair, rot=(-0.38, 0, 0), subsurf=1)
    hp3 = add_uv_sphere("HP_Tip", (0, -0.56, 2.24), (0.16, 0.22, 0.14), m_hair, rot=(-0.5, 0, 0), subsurf=1)
    join_with_pivot([hp1, hp2, hp3], "HairPompadour", (0, 0, 2.02))

    # HairAfro
    af_parts = []
    af_offsets = [
        (0, 0, 2.08, 0.46), (-0.28, 0.05, 1.98, 0.30), (0.28, 0.05, 1.98, 0.30),
        (0, -0.24, 2.02, 0.30), (0, 0.28, 2.02, 0.30), (-0.20, -0.18, 2.22, 0.26), (0.20, -0.18, 2.22, 0.26),
    ]
    for idx, (ax, ay, az, ar) in enumerate(af_offsets):
        af_parts.append(add_uv_sphere(f"AF_{idx}", (ax, ay, az), (ar, ar, ar), m_hair, segs=14, rings=10, subsurf=0))
    join_with_pivot(af_parts, "HairAfro", (0, 0, 2.08))

    export_current_glb("boss_jiahao.glb")


# ---------------------------------------------------------------------------
# 3. Seven Authored Tropical Bay Prop Assets (.glb)
# ---------------------------------------------------------------------------
def build_world_props():
    # 3.1 Bending Palm Tree (multi-segment curved trunk + drooping canopy leaves + coconuts)
    clear_scene()
    m_trunk = get_mat("Mat_PalmTrunk", "#9E6637", rough=0.82)
    m_trunk_ring = get_mat("Mat_PalmRing", "#7A4B25", rough=0.85)
    m_leaf = get_mat("Mat_PalmLeaf", "#33BA4B", rough=0.58)
    m_leaf_tip = get_mat("Mat_PalmLeafBright", "#5DE065", rough=0.55)
    m_coco = get_mat("Mat_Coconut", "#5C361A", rough=0.72)

    segs = 8
    top_x, top_y, top_z = 0.0, 0.0, 0.0
    for i in range(segs):
        t = i / (segs - 1)
        x = math.sin(t * 1.45) * 0.55
        y = math.sin(t * 0.8) * 0.16
        z = 0.28 + i * 0.48
        r_bot = 0.24 * (1 - t * 0.42)
        r_top = 0.21 * (1 - t * 0.42)
        tilt = math.cos(t * 1.45) * 0.16
        mat_s = m_trunk if i % 2 == 0 else m_trunk_ring
        add_cone(f"Trunk_{i}", (x, y, z), r_bot, r_top, 0.54, mat_s, rot=(0, tilt, 0), verts=10)
        top_x, top_y, top_z = x, y, z + 0.22

    # 3 coconuts beneath crown
    for k in range(3):
        ang = k * (2 * math.pi / 3) + 0.4
        add_uv_sphere(f"Coco_{k}", (top_x + math.cos(ang) * 0.20, top_y + math.sin(ang) * 0.20, top_z - 0.12),
                      (0.14, 0.14, 0.16), m_coco, segs=12, rings=8, subsurf=0)

    # 7 arched palm fronds (joined segments per leaf)
    for f in range(7):
        ang = f * (2 * math.pi / 7)
        ca, sa = math.cos(ang), math.sin(ang)
        mat_l = m_leaf if f % 2 == 0 else m_leaf_tip
        for s_idx, (dist, dz, sx, sy, sz, pitch) in enumerate([
            (0.45, 0.12, 0.46, 0.24, 0.06, -0.22),
            (1.05, 0.08, 0.42, 0.22, 0.05, 0.18),
            (1.62, -0.22, 0.34, 0.15, 0.04, 0.62),
        ]):
            lx = top_x + ca * dist
            ly = top_y + sa * dist
            lz = top_z + dz
            add_uv_sphere(f"Frond_{f}_{s_idx}", (lx, ly, lz), (sx, sy, sz), mat_l, rot=(0, pitch, ang), segs=10, rings=6, subsurf=0)

    export_current_glb("prop_palm_tree.glb")

    # 3.2 Red & White Striped Beach Umbrella
    clear_scene()
    m_pole = get_mat("Mat_UmbrellaPole", "#B67E44", rough=0.65)
    m_base = get_mat("Mat_UmbrellaBase", "#6C7D93", rough=0.72)
    m_red = get_mat("Mat_UmbRed", "#FF425E", rough=0.48)
    m_white = get_mat("Mat_UmbWhite", "#FFF8EA", rough=0.52)
    m_gold = get_mat("Mat_UmbGold", "#FFD638", rough=0.25, metal=0.6)

    add_cyl("Pole_Base", (0, 0, 0.08), 0.32, 0.16, m_base, verts=12, bevel=0.02)
    add_cyl("Pole", (0, 0, 1.32), 0.06, 2.55, m_pole, verts=10, bevel=0.01)
    add_uv_sphere("TopFinial", (0, 0, 2.66), (0.09, 0.09, 0.09), m_gold, segs=12, rings=8, subsurf=0)

    for w in range(8):
        ang = w * (math.pi / 4)
        col = m_red if w % 2 == 0 else m_white
        r_mid = 0.72
        px = math.cos(ang) * r_mid
        py = math.sin(ang) * r_mid
        add_box(f"Petal_{w}", (px, py, 2.34), (1.35, 0.62, 0.08), col, rot=(0, 0.34, ang), bevel=0.025)

    export_current_glb("prop_beach_umbrella.glb")

    # 3.3 Striped Lounge Chair
    clear_scene()
    m_wood = get_mat("Mat_ChairWood", "#C28447", rough=0.68)
    m_blue = get_mat("Mat_ChairBlue", "#2CB5FF", rough=0.55)
    m_cream = get_mat("Mat_ChairCream", "#FFF9EA", rough=0.60)
    m_pillow = get_mat("Mat_ChairPillow", "#FFE24A", rough=0.58)

    # Frame + legs
    for sx in (-0.42, 0.42):
        for sy in (-0.66, 0.56):
            add_cyl(f"Leg_{sx}_{sy}", (sx, sy, 0.15), 0.045, 0.30, m_wood, verts=8, bevel=0.01)
    add_box("Seat_Frame", (0, 0.0, 0.30), (0.92, 1.66, 0.09), m_wood, bevel=0.025)
    # Seat cushion stripes
    for i in range(4):
        mat_s = m_blue if i % 2 == 0 else m_cream
        add_box(f"Seat_Stripe_{i}", (0, -0.52 + i * 0.25, 0.37), (0.78, 0.24, 0.07), mat_s, bevel=0.02)
    # Reclined backrest
    add_box("Back_Frame", (0, 0.54, 0.62), (0.90, 0.72, 0.08), m_wood, rot=(-0.62, 0, 0), bevel=0.025)
    add_box("Back_Cushion", (0, 0.52, 0.66), (0.78, 0.62, 0.07), m_blue, rot=(-0.62, 0, 0), bevel=0.025)
    add_uv_sphere("Chair_Pillow", (0, 0.64, 0.78), (0.28, 0.13, 0.09), m_pillow, rot=(-0.5, 0, 0), segs=14, rings=8, subsurf=0)

    export_current_glb("prop_lounge_chair.glb")

    # 3.4 Sunny Temple Ruins Pillar (3.4m tall sculpted replacement for Zone 5)
    clear_scene()
    m_stone = get_mat("Mat_TempleStone", "#E2BB78", rough=0.64)
    m_stone_dark = get_mat("Mat_TempleTrim", "#C49552", rough=0.68)
    m_gold = get_mat("Mat_TempleGold", "#FFD43B", rough=0.26, metal=0.62)

    add_box("Plinth_Bot", (0, 0, 0.16), (1.72, 1.72, 0.32), m_stone_dark, bevel=0.05)
    add_box("Plinth_Mid", (0, 0, 0.42), (1.48, 1.48, 0.22), m_stone, bevel=0.04)
    add_cyl("Shaft_Core", (0, 0, 1.70), 0.60, 2.38, m_stone, verts=12, bevel=0.03)
    # 8 sculpted ribs around shaft
    for r in range(8):
        ang = r * (math.pi / 4)
        add_cyl(f"Rib_{r}", (math.cos(ang) * 0.56, math.sin(ang) * 0.56, 1.70), 0.085, 2.24, m_stone_dark, verts=8, bevel=0.015)
    add_torus("Gold_Collar", (0, 0, 2.86), 0.62, 0.075, m_gold)
    add_box("Capital_Neck", (0, 0, 3.06), (1.38, 1.38, 0.24), m_stone, bevel=0.04)
    add_box("Capital_Top", (0, 0, 3.28), (1.66, 1.66, 0.22), m_stone_dark, bevel=0.05)

    export_current_glb("prop_temple_pillar.glb")

    # 3.5 Cheese Bay Welcome Arch (grand Zone 1 landmark!)
    clear_scene()
    m_wood = get_mat("Mat_ArchWood", "#9B5F32", rough=0.72)
    m_cheese = get_mat("Mat_ArchCheese", "#FFC628", rough=0.45)
    m_hole = get_mat("Mat_CheeseHole", "#D88200", rough=0.65)
    m_star = get_mat("Mat_ArchStar", "#FFE84E", rough=0.25, metal=0.45, emit_hex="#FFE144", emit_strength=0.95)
    m_bulb = get_mat("Mat_ArchBulb", "#54E8FF", rough=0.2, emit_hex="#4FE4FF", emit_strength=1.2)

    for sx in (-3.2, 3.2):
        add_box(f"PostBase_{sx}", (sx, 0, 0.26), (0.95, 0.95, 0.52), m_wood, bevel=0.06)
        add_cyl(f"Post_{sx}", (sx, 0, 2.05), 0.34, 3.4, m_wood, verts=12, bevel=0.04)
        add_uv_sphere(f"PostBulb_{sx}", (sx, -0.35, 3.45), (0.16, 0.16, 0.16), m_bulb, segs=12, rings=8, subsurf=0)

    # Curved 5-block Swiss Cheese arch span
    for i in range(7):
        t = (i - 3) / 3.0
        px = t * 3.15
        pz = 3.75 + (1 - t * t) * 0.72
        rot_y = t * 0.24
        add_box(f"CheeseSpan_{i}", (px, 0, pz), (1.25, 0.76, 0.72), m_cheese, rot=(0, rot_y, 0), bevel=0.08)

    # Cheese holes on front face
    for hx, hz, hr in [(-2.0, 3.95, 0.15), (-0.7, 4.35, 0.18), (0.8, 4.42, 0.14), (2.1, 3.92, 0.17)]:
        add_uv_sphere(f"Hole_{hx}", (hx, -0.36, hz), (hr, 0.12, hr), m_hole, segs=12, rings=8, subsurf=0)

    # Crown star at apex
    add_box("Crown_A", (0, -0.05, 5.05), (0.62, 0.18, 0.62), m_star, rot=(0, math.radians(45), 0), bevel=0.04)
    add_box("Crown_B", (0, -0.05, 5.05), (0.58, 0.18, 0.58), m_star, bevel=0.04)

    export_current_glb("prop_cheese_arch.glb")

    # 3.6 Distant Coastal Striped Lighthouse
    clear_scene()
    m_base = get_mat("Mat_LHBase", "#7D8B9D", rough=0.75)
    m_white = get_mat("Mat_LHWhite", "#F8F3E4", rough=0.52)
    m_red = get_mat("Mat_LHRed", "#FF4252", rough=0.46)
    m_dark = get_mat("Mat_LHDark", "#293245", rough=0.45, metal=0.4)
    m_glow = get_mat("Mat_LHGlow", "#FFE866", rough=0.15, emit_hex="#FFE458", emit_strength=2.1)

    add_cyl("LH_Rock", (0, 0, 0.6), 1.9, 1.2, m_base, verts=12, bevel=0.08)
    stripes = [(1.7, 1.28, 1.14, m_white), (2.7, 1.14, 1.00, m_red), (3.7, 1.00, 0.88, m_white),
               (4.7, 0.88, 0.76, m_red), (5.6, 0.76, 0.68, m_white)]
    for idx, (z, r1, r2, mat_s) in enumerate(stripes):
        add_cone(f"LH_Seg_{idx}", (0, 0, z), r1, r2, 1.05, mat_s, verts=16)

    add_cyl("LH_Deck", (0, 0, 6.22), 0.98, 0.24, m_dark, verts=16, bevel=0.03)
    add_cyl("LH_Lantern", (0, 0, 6.76), 0.52, 0.88, m_glow, verts=16, bevel=0.02)
    add_cone("LH_Roof", (0, 0, 7.55), 0.76, 0.04, 0.82, m_red, verts=16)

    export_current_glb("prop_lighthouse.glb")

    # 3.7 Playable Striped Cheese Beach Ball (radius ~0.85m, sitting at Z=0.85)
    clear_scene()
    m_y = get_mat("Mat_BallYellow", "#FFE23B", rough=0.28)
    m_r = get_mat("Mat_BallRed", "#FF4A6E", rough=0.28)
    m_b = get_mat("Mat_BallBlue", "#32BFFF", rough=0.28)
    m_w = get_mat("Mat_BallWhite", "#FFFDF4", rough=0.30)

    # Build multi-color beach ball via rotated wedges + caps around center (0, 0, 0.85)
    add_uv_sphere("Ball_Core", (0, 0, 0.85), (0.80, 0.80, 0.80), m_w, segs=20, rings=14, subsurf=0)
    band_mats = [m_y, m_r, m_b, m_y, m_r, m_b]
    for i, bm in enumerate(band_mats):
        ang = i * (math.pi / 3)
        add_uv_sphere(f"Ball_Panel_{i}", (math.cos(ang) * 0.08, math.sin(ang) * 0.08, 0.85),
                      (0.79, 0.36, 0.78), bm, rot=(0, 0, ang), segs=16, rings=12, subsurf=0)
    add_uv_sphere("Ball_CapTop", (0, 0, 1.56), (0.28, 0.28, 0.14), m_w, segs=14, rings=8, subsurf=0)
    add_uv_sphere("Ball_CapBot", (0, 0, 0.14), (0.28, 0.28, 0.14), m_w, segs=14, rings=8, subsurf=0)

    export_current_glb("prop_beach_ball.glb")


def main():
    build_naitun()
    build_naigou()
    build_naiji()
    build_boss_jiahao()
    build_world_props()
    print("=== Blender 2.0 character polish & 7 tropical bay props exported! ===", flush=True)

if __name__ == "__main__":
    main()
