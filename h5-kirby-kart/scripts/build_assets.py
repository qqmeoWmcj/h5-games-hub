"""
《星海浮岛大回环 · Kirby Star Kart》Blender 5.3.0 任天堂手办烤漆风 3D 资产构建脚本
坐标系规范：
- Blender Z-up, 车头朝 Blender -Y => glTF (export_yup=True) 自动映射为 Y-up, 车头朝 +Z。
- 底面贴齐 Z=0 => glTF 中刚好贴地 Y=0。
- 可动部件（四轮 Wheel_FL/FR/BL/BR、风车叶片 Windmill_Blades）保持自身轴心为局部原点，方便 Three.js 直接原地旋转/打角。
"""

import math
import os
import bpy
import bmesh
from mathutils import Vector, Matrix

BASE_DIR = "/Users/jackma/Jackma/H5小游戏合集/h5-kirby-kart"
MODELS_DIR = os.path.join(BASE_DIR, "public/models")
os.makedirs(MODELS_DIR, exist_ok=True)

_MAT_CACHE = {}


def srgb_to_linear(hex_str: str):
    h = hex_str.lstrip("#")
    vals = [int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]
    out = []
    for c in vals:
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2], 1.0)


def get_mat(
    name: str,
    hex_col: str,
    rough: float = 0.35,
    metal: float = 0.0,
    coat: float = 0.0,
    coat_rough: float = 0.08,
    emit_hex: str = None,
    emit_strength: float = 0.0,
    alpha: float = 1.0,
):
    key = (name, hex_col, rough, metal, coat, coat_rough, emit_hex, emit_strength, alpha)
    if key in _MAT_CACHE:
        return _MAT_CACHE[key]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = srgb_to_linear(hex_col)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if coat > 0 and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = coat_rough
    if alpha < 0.99:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
    if emit_hex and emit_strength > 0 and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = srgb_to_linear(emit_hex)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    _MAT_CACHE[key] = mat
    return mat


def clear_scene():
    _MAT_CACHE.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)


def assign_mat(obj, mat):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)
    return obj


def set_smooth(obj):
    if obj.type != "MESH":
        return
    for p in obj.data.polygons:
        p.use_smooth = True


def add_modifiers(obj, bevel: float = 0.0, bevel_segs: int = 2, subsurf: int = 0):
    set_smooth(obj)
    if bevel > 0:
        b = obj.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = bevel_segs
        b.limit_method = "ANGLE"
    if subsurf > 0:
        s = obj.modifiers.new("Subsurf", "SUBSURF")
        s.levels = subsurf
        s.render_levels = subsurf
    return obj


def make_empty(name, loc=(0, 0, 0), parent=None):
    emp = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(emp)
    emp.location = loc
    if parent is not None:
        emp.parent = parent
    return emp


def add_sphere(name, loc, scale, mat, rot=(0, 0, 0), segs=24, rings=16, subsurf=1, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    add_modifiers(obj, subsurf=subsurf)
    if parent is not None:
        obj.parent = parent
    return obj


def add_box(name, loc, scale, mat, rot=(0, 0, 0), bevel=0.06, subsurf=1, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    add_modifiers(obj, bevel=bevel, subsurf=subsurf)
    if parent is not None:
        obj.parent = parent
    return obj


def add_cyl(name, loc, radius, depth, mat, rot=(0, 0, 0), verts=24, bevel=0.02, subsurf=0, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    add_modifiers(obj, bevel=bevel, subsurf=subsurf)
    if parent is not None:
        obj.parent = parent
    return obj


def add_cone(name, loc, r1, r2, depth, mat, rot=(0, 0, 0), verts=24, bevel=0.015, subsurf=0, parent=None):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    add_modifiers(obj, bevel=bevel, subsurf=subsurf)
    if parent is not None:
        obj.parent = parent
    return obj


def add_torus(name, loc, maj_r, min_r, mat, rot=(0, 0, 0), maj_seg=28, min_seg=14, parent=None):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=maj_seg,
        minor_segments=min_seg,
        major_radius=maj_r,
        minor_radius=min_r,
        location=loc,
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    set_smooth(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def add_puffy_star(name, loc, outer_r, inner_r, thickness, mat, rot=(0, 0, 0), subsurf=1, parent=None):
    """卡比风饱满立体胖五角星（圆润双面鼓起）"""
    mesh = bpy.data.meshes.new(name + "_Mesh")
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()

    ring_verts_top = []
    ring_verts_bot = []
    center_top = bm.verts.new((0.0, 0.0, thickness))
    center_bot = bm.verts.new((0.0, 0.0, -thickness))

    pts = 10
    for i in range(pts):
        ang = math.pi * 0.5 + i * (2.0 * math.pi / pts)
        r = outer_r if i % 2 == 0 else inner_r
        z_rim = thickness * (0.22 if i % 2 == 0 else 0.42)
        vt = bm.verts.new((math.cos(ang) * r, math.sin(ang) * r, z_rim))
        vb = bm.verts.new((math.cos(ang) * r, math.sin(ang) * r, -z_rim))
        ring_verts_top.append(vt)
        ring_verts_bot.append(vb)

    for i in range(pts):
        ni = (i + 1) % pts
        bm.faces.new((center_top, ring_verts_top[i], ring_verts_top[ni]))
        bm.faces.new((center_bot, ring_verts_bot[ni], ring_verts_bot[i]))
        bm.faces.new((ring_verts_top[i], ring_verts_bot[i], ring_verts_bot[ni], ring_verts_top[ni]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj.location = loc
    obj.rotation_euler = rot
    assign_mat(obj, mat)
    add_modifiers(obj, subsurf=subsurf)
    if parent is not None:
        obj.parent = parent
    return obj


def export_glb(filename: str):
    path = os.path.join(MODELS_DIR, filename)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        use_selection=True,
    )
    size_kb = os.path.getsize(path) / 1024.0
    print(f"[GLB] {filename} -> {size_kb:.1f} KB", flush=True)


# ---------------------------------------------------------------------------
# 1. 星翼卡丁车 + 圆润卡比风车手 (5 款独立配色 + 头饰)
#    尺寸严格：车轮外宽约 2.15m，总长约 3.10m，车高约 1.90m，车头朝 -Y
# ---------------------------------------------------------------------------
RACER_PRESETS = [
    {
        "file": "kart_kirby.glb",
        "shell": "#FF5B9D",
        "trim": "#FFF7EC",
        "accent": "#FFC92E",
        "driver": "#FF98C3",
        "cheek": "#FF5B8A",
        "shoe": "#D62D60",
        "hat": "goggles",
    },
    {
        "file": "kart_star.glb",
        "shell": "#FFBE26",
        "trim": "#FFF9EB",
        "accent": "#FF6B35",
        "driver": "#FFE066",
        "cheek": "#FF8B5E",
        "shoe": "#D9661C",
        "hat": "crown",
    },
    {
        "file": "kart_mint.glb",
        "shell": "#22C799",
        "trim": "#F5FFFB",
        "accent": "#FFE047",
        "driver": "#8EF0CB",
        "cheek": "#FF7EA5",
        "shoe": "#128567",
        "hat": "cap",
    },
    {
        "file": "kart_sky.glb",
        "shell": "#2FA8FF",
        "trim": "#F4FAFF",
        "accent": "#FFD43B",
        "driver": "#8AD4FF",
        "cheek": "#FF7CA3",
        "shoe": "#1B63B8",
        "hat": "antenna",
    },
    {
        "file": "kart_peach.glb",
        "shell": "#FF7C43",
        "trim": "#FFF8F2",
        "accent": "#4FD4FF",
        "driver": "#FFB88C",
        "cheek": "#FF637D",
        "shoe": "#C44522",
        "hat": "visor",
    },
]


def build_wheel(name, loc, radius, width, mat_tire, mat_rim, mat_accent, is_right: bool):
    """以轮心为局部原点的独立圆角宽胎节点"""
    pivot = make_empty(name, loc=loc)
    # 胎体（沿 X 轴水平放置）
    add_cyl(
        f"{name}_Tire",
        (0, 0, 0),
        radius,
        width,
        mat_tire,
        rot=(0, math.radians(90), 0),
        verts=24,
        bevel=0.06,
        subsurf=1,
        parent=pivot,
    )
    # 两侧胎壁高亮圆环
    side_sign = -1.0 if is_right else 1.0
    add_torus(
        f"{name}_Wall",
        (side_sign * width * 0.44, 0, 0),
        radius * 0.68,
        0.045,
        mat_rim,
        rot=(0, math.radians(90), 0),
        maj_seg=22,
        min_seg=10,
        parent=pivot,
    )
    # 轮毂核心 + 迷你五角星轮盖
    add_cyl(
        f"{name}_Hub",
        (side_sign * width * 0.34, 0, 0),
        radius * 0.52,
        width * 0.42,
        mat_rim,
        rot=(0, math.radians(90), 0),
        verts=18,
        bevel=0.02,
        parent=pivot,
    )
    add_puffy_star(
        f"{name}_StarCap",
        (side_sign * (width * 0.56), 0, 0),
        radius * 0.36,
        radius * 0.18,
        0.04,
        mat_accent,
        rot=(0, math.radians(90 * side_sign), 0),
        subsurf=1,
        parent=pivot,
    )
    return pivot


def build_kart(preset):
    clear_scene()
    m_shell = get_mat("Kart_Shell", preset["shell"], rough=0.22, metal=0.06, coat=0.88, coat_rough=0.06)
    m_trim = get_mat("Kart_Trim", preset["trim"], rough=0.26, metal=0.02, coat=0.65, coat_rough=0.08)
    m_accent = get_mat("Kart_Accent", preset["accent"], rough=0.24, metal=0.25, coat=0.75, coat_rough=0.07)
    m_dark = get_mat("Kart_Chassis", "#2D3652", rough=0.58, metal=0.15)
    m_tire = get_mat("Kart_Tire", "#2A3042", rough=0.76, metal=0.02)
    m_metal = get_mat("Kart_Chrome", "#DCE6F5", rough=0.18, metal=0.82)
    m_glass = get_mat("Kart_Glass", "#B8EEFF", rough=0.1, metal=0.05, coat=0.9, alpha=0.58)
    m_headlight = get_mat("Kart_Headlight", "#FFFDF0", rough=0.12, emit_hex="#FFF2B8", emit_strength=2.2)
    m_jet_core = get_mat("Kart_JetCore", "#5BE8FF", rough=0.15, emit_hex="#38DCFF", emit_strength=2.8)
    m_seat = get_mat("Kart_Seat", "#3C4669", rough=0.65)

    m_driver = get_mat("Driver_Body", preset["driver"], rough=0.46, coat=0.18, coat_rough=0.28)
    m_cheek = get_mat("Driver_Cheek", preset["cheek"], rough=0.48)
    m_shoe = get_mat("Driver_Shoe", preset["shoe"], rough=0.35, coat=0.35)
    m_eye_dark = get_mat("Driver_EyeDark", "#121B3A", rough=0.08, coat=0.9)
    m_eye_blue = get_mat("Driver_EyeBlue", "#2E9BFF", rough=0.15)
    m_eye_white = get_mat("Driver_EyeWhite", "#FFFFFF", rough=0.08, emit_hex="#FFFFFF", emit_strength=0.4)
    m_mouth = get_mat("Driver_Mouth", "#D93860", rough=0.42)

    # 车身容器（Three.js 中可对 ChassisRoot 做压弯俯仰、弹簧弹跳而不影响贴地四轮）
    chassis = make_empty("ChassisRoot", loc=(0, 0, 0))

    # 1. 底盘基座
    add_box("Chassis_Base", (0, 0.05, 0.36), (1.28, 2.35, 0.24), m_dark, bevel=0.08, subsurf=1, parent=chassis)

    # 2. 水滴流线型烤漆主车壳（车头微向下俯冲，圆润饱满）
    add_sphere("Body_Main", (0, -0.18, 0.56), (0.76, 1.38, 0.38), m_shell, rot=(math.radians(-4), 0, 0), segs=30, rings=18, subsurf=1, parent=chassis)
    # 车头奶油白鼻翼条纹
    add_sphere("Body_NoseCap", (0, -1.06, 0.48), (0.58, 0.46, 0.24), m_trim, rot=(math.radians(-8), 0, 0), segs=24, rings=14, subsurf=1, parent=chassis)
    # 车头立体金星徽章
    add_puffy_star(
        "Body_NoseStar",
        (0, -1.36, 0.56),
        0.21,
        0.10,
        0.05,
        m_accent,
        rot=(math.radians(66), 0, 0),
        subsurf=1,
        parent=chassis,
    )
    # 圆润前保险杠
    add_torus("Bumper_Front", (0, -1.16, 0.34), 0.52, 0.095, m_trim, rot=(0, 0, 0), parent=chassis)

    # 3. 两侧星翼侧裙（向卡比驭天飞行致敬的圆润飞翼）
    for side, sx in [("L", 1.0), ("R", -1.0)]:
        add_box(
            f"Wing_Pod_{side}",
            (sx * 0.78, 0.12, 0.45),
            (0.42, 1.32, 0.24),
            m_trim,
            rot=(0, sx * math.radians(10), sx * math.radians(-8)),
            bevel=0.09,
            subsurf=1,
            parent=chassis,
        )
        add_box(
            f"Wing_Blade_{side}",
            (sx * 0.96, 0.48, 0.56),
            (0.48, 0.66, 0.10),
            m_accent,
            rot=(math.radians(8), sx * math.radians(22), sx * math.radians(-24)),
            bevel=0.04,
            subsurf=1,
            parent=chassis,
        )

    # 4. 弧形复古车灯（两颗圆萌大眼睛）
    for side, sx in [("L", 1.0), ("R", -1.0)]:
        add_sphere(f"Headlight_Pod_{side}", (sx * 0.44, -1.18, 0.59), (0.14, 0.17, 0.13), m_trim, subsurf=1, parent=chassis)
        add_sphere(f"Headlight_Bulb_{side}", (sx * 0.44, -1.30, 0.59), (0.10, 0.07, 0.10), m_headlight, subsurf=1, parent=chassis)

    # 5. 弧形透明挡风罩 + 驾驶舱座垫 + 方向盘
    add_sphere(
        "Windshield",
        (0, -0.66, 0.84),
        (0.48, 0.28, 0.26),
        m_glass,
        rot=(math.radians(-28), 0, 0),
        segs=20,
        rings=12,
        subsurf=1,
        parent=chassis,
    )
    add_box("Seat_Back", (0, 0.56, 0.88), (0.68, 0.22, 0.54), m_seat, rot=(math.radians(14), 0, 0), bevel=0.07, subsurf=1, parent=chassis)
    add_cyl("Steering_Col", (0, -0.45, 0.78), 0.045, 0.42, m_metal, rot=(math.radians(-42), 0, 0), parent=chassis)
    add_torus("Steering_Wheel", (0, -0.34, 0.92), 0.19, 0.036, m_dark, rot=(math.radians(52), 0, 0), parent=chassis)
    add_sphere("Steering_Center", (0, -0.34, 0.92), (0.06, 0.05, 0.06), m_accent, parent=chassis)

    # 6. 车尾高翘弧形扰流尾翼 + 双星形喷气涡轮推进口
    add_box("Spoiler_Deck", (0, 1.18, 1.02), (1.26, 0.34, 0.11), m_shell, rot=(math.radians(-14), 0, 0), bevel=0.04, subsurf=1, parent=chassis)
    add_box("Spoiler_Stripe", (0, 1.18, 1.07), (0.42, 0.30, 0.04), m_accent, rot=(math.radians(-14), 0, 0), bevel=0.015, subsurf=1, parent=chassis)
    for side, sx in [("L", 1.0), ("R", -1.0)]:
        add_box(f"Spoiler_Pillar_{side}", (sx * 0.42, 1.06, 0.78), (0.11, 0.24, 0.44), m_trim, rot=(math.radians(-18), 0, 0), bevel=0.03, parent=chassis)
        # 尾喷管（稍微向上翘起 10 度，超有动感）
        add_cone(
            f"Jet_Pipe_{side}",
            (sx * 0.34, 1.24, 0.62),
            0.18,
            0.24,
            0.52,
            m_metal,
            rot=(math.radians(80), 0, sx * math.radians(6)),
            verts=20,
            bevel=0.02,
            parent=chassis,
        )
        add_torus(
            f"Jet_Rim_{side}",
            (sx * 0.36, 1.48, 0.66),
            0.22,
            0.038,
            m_accent,
            rot=(math.radians(80), 0, sx * math.radians(6)),
            parent=chassis,
        )
        add_sphere(
            f"Jet_Core_{side}",
            (sx * 0.36, 1.44, 0.65),
            (0.16, 0.08, 0.16),
            m_jet_core,
            subsurf=0,
            parent=chassis,
        )

    # 7. 圆润卡比风车手（独立 DriverRoot 方便过弯跟着探头压弯！）
    driver = make_empty("DriverRoot", loc=(0, 0.14, 1.04), parent=chassis)
    add_sphere("Driver_Body", (0, 0, 0.0), (0.44, 0.43, 0.43), m_driver, segs=28, rings=20, subsurf=1, parent=driver)
    # 开心大眼（双层渐变 + 亮白高光点）+ 粉嫩腮红 + 微笑小嘴（朝 -Y 车头，也在后方视角侧面可见）
    for side, sx in [("L", 1.0), ("R", -1.0)]:
        add_sphere(f"Driver_EyeBg_{side}", (sx * 0.14, -0.37, 0.08), (0.068, 0.045, 0.125), m_eye_dark, rot=(0, 0, sx * 0.25), segs=16, rings=10, subsurf=0, parent=driver)
        add_sphere(f"Driver_EyeBlue_{side}", (sx * 0.145, -0.395, 0.03), (0.048, 0.03, 0.055), m_eye_blue, segs=14, rings=8, subsurf=0, parent=driver)
        add_sphere(f"Driver_EyeGlint_{side}", (sx * 0.135, -0.405, 0.14), (0.032, 0.025, 0.044), m_eye_white, segs=12, rings=8, subsurf=0, parent=driver)
        add_sphere(f"Driver_Cheek_{side}", (sx * 0.27, -0.31, -0.02), (0.095, 0.045, 0.055), m_cheek, rot=(0, 0, sx * 0.55), segs=14, rings=10, subsurf=0, parent=driver)
        # 胖乎乎小短手伸向前方抓方向盘
        add_sphere(
            f"Driver_Arm_{side}",
            (sx * 0.34, -0.26, -0.06),
            (0.14, 0.22, 0.13),
            m_driver,
            rot=(math.radians(-12), 0, sx * math.radians(-35)),
            segs=16,
            rings=12,
            subsurf=1,
            parent=driver,
        )
        # 圆润小脚鞋
        add_sphere(f"Driver_Shoe_{side}", (sx * 0.22, -0.22, -0.34), (0.14, 0.22, 0.10), m_shoe, segs=16, rings=10, subsurf=1, parent=driver)
    add_sphere("Driver_Mouth", (0, -0.41, -0.06), (0.065, 0.035, 0.055), m_mouth, segs=14, rings=10, subsurf=0, parent=driver)

    # 不同车手的辨识度头饰（从背后追尾镜头也能一眼认出主角和每个 AI！）
    hat = preset["hat"]
    if hat == "goggles":
        # 主角：赛车护目镜 + 飘逸丝带结（超可爱又有速度感！）
        add_torus("Hat_Strap", (0, 0.0, 0.23), 0.37, 0.042, m_accent, rot=(math.radians(-14), 0, 0), parent=driver)
        for sx in (-1.0, 1.0):
            add_torus(f"Hat_LensRim_{sx}", (sx * 0.14, -0.29, 0.29), 0.10, 0.028, m_trim, rot=(math.radians(68), 0, sx * 0.22), parent=driver)
            add_sphere(f"Hat_Lens_{sx}", (sx * 0.14, -0.30, 0.29), (0.085, 0.035, 0.085), m_glass, parent=driver)
        # 头顶迷你金星扣 + 后方双条小飘带（背后看主角最有识别度！）
        add_puffy_star("Hat_TopStar", (0, 0.05, 0.45), 0.15, 0.075, 0.04, m_accent, rot=(math.radians(20), 0, 0), parent=driver)
        for sx in (-1.0, 1.0):
            add_box(f"Hat_Ribbon_{sx}", (sx * 0.12, 0.44, 0.26), (0.11, 0.34, 0.04), m_shell, rot=(math.radians(-18), 0, sx * math.radians(22)), bevel=0.015, subsurf=1, parent=driver)
    elif hat == "crown":
        add_cyl("Hat_CrownBase", (0, 0, 0.44), 0.20, 0.14, m_accent, verts=16, bevel=0.02, parent=driver)
        for i in range(5):
            a = i * (2 * math.pi / 5)
            add_sphere(f"Hat_CrownGem_{i}", (math.cos(a) * 0.18, math.sin(a) * 0.18, 0.54), (0.055, 0.055, 0.075), m_shell, parent=driver)
    elif hat == "cap":
        add_sphere("Hat_CapDome", (0, 0.02, 0.24), (0.42, 0.42, 0.28), m_shell, subsurf=1, parent=driver)
        add_box("Hat_CapBrim", (0, 0.38, 0.22), (0.46, 0.34, 0.06), m_trim, rot=(math.radians(-12), 0, 0), bevel=0.025, subsurf=1, parent=driver)
    elif hat == "antenna":
        add_cyl("Hat_Stem", (0, 0.02, 0.52), 0.035, 0.28, m_trim, parent=driver)
        add_puffy_star("Hat_StarTip", (0, 0.02, 0.70), 0.16, 0.08, 0.05, m_accent, rot=(math.radians(90), 0, 0), parent=driver)
    elif hat == "visor":
        add_torus("Hat_Band", (0, 0, 0.22), 0.40, 0.05, m_trim, rot=(math.radians(-10), 0, 0), parent=driver)
        add_box("Hat_VisorFin", (0, 0.32, 0.34), (0.34, 0.28, 0.08), m_accent, rot=(math.radians(25), 0, 0), bevel=0.03, subsurf=1, parent=driver)

    # 8. 四颗饱满独立宽胎（前胎略小，后胎粗壮饱满，底面恰好贴地 Z=0！）
    front_r, front_w = 0.34, 0.30
    rear_r, rear_w = 0.42, 0.38
    build_wheel("Wheel_FL", (0.86, -0.82, front_r), front_r, front_w, m_tire, m_trim, m_accent, is_right=False)
    build_wheel("Wheel_FR", (-0.86, -0.82, front_r), front_r, front_w, m_tire, m_trim, m_accent, is_right=True)
    build_wheel("Wheel_BL", (0.90, 0.76, rear_r), rear_r, rear_w, m_tire, m_trim, m_accent, is_right=False)
    build_wheel("Wheel_BR", (-0.90, 0.76, rear_r), rear_r, rear_w, m_tire, m_trim, m_accent, is_right=True)

    # 车轴连杆
    add_cyl("Axle_Front", (0, -0.82, front_r), 0.065, 1.56, m_metal, rot=(0, math.radians(90), 0))
    add_cyl("Axle_Rear", (0, 0.76, rear_r), 0.08, 1.62, m_metal, rot=(0, math.radians(90), 0))

    export_glb(preset["file"])


# ---------------------------------------------------------------------------
# 2. 起跑龙门拱 (净跨 11.4m, 净高 7.0m, 绝对不挡车)
# ---------------------------------------------------------------------------
def build_start_gate():
    clear_scene()
    m_cream = get_mat("Gate_Cream", "#FFF9EE", rough=0.28, coat=0.6)
    m_coral = get_mat("Gate_Coral", "#FF5678", rough=0.26, coat=0.72)
    m_sky = get_mat("Gate_Sky", "#2BB8FF", rough=0.28, coat=0.65)
    m_gold = get_mat("Gate_Gold", "#FFD036", rough=0.22, metal=0.25, coat=0.8, emit_hex="#FFBB24", emit_strength=0.45)
    m_dark = get_mat("Gate_Dark", "#253152", rough=0.48)
    m_light_r = get_mat("Gate_LightR", "#FF4A6B", rough=0.15, emit_hex="#FF4A6B", emit_strength=2.2)
    m_light_y = get_mat("Gate_LightY", "#FFD23F", rough=0.15, emit_hex="#FFD23F", emit_strength=2.2)
    m_light_g = get_mat("Gate_LightG", "#34E89E", rough=0.15, emit_hex="#34E89E", emit_strength=2.2)

    span = 6.2  # 左右柱心 X = ±6.2m (净宽 > 10.8m)
    for sx in (-1.0, 1.0):
        # 圆润阶梯石墩底座
        add_cyl(f"Base_Bot_{sx}", (sx * span, 0, 0.5), 1.05, 1.0, m_cream, verts=24, bevel=0.08)
        add_cyl(f"Base_Mid_{sx}", (sx * span, 0, 1.15), 0.86, 0.45, m_coral, verts=24, bevel=0.06)
        # 红白条纹主塔柱
        for idx in range(5):
            mat_seg = m_cream if idx % 2 == 0 else m_coral
            add_cyl(f"Pillar_{sx}_{idx}", (sx * span, 0, 1.95 + idx * 1.12), 0.62, 1.14, mat_seg, verts=24, bevel=0.04)
        # 柱顶圆球冠
        add_sphere(f"Pillar_Cap_{sx}", (sx * span, 0, 7.65), (0.82, 0.82, 0.72), m_gold, subsurf=1)
        # 柱侧装饰小星星
        add_puffy_star(f"Pillar_Star_{sx}", (sx * (span - 0.7), -0.4, 4.6), 0.48, 0.24, 0.12, m_gold, rot=(math.radians(90), 0, 0))

    # 顶部圆润双层横梁拱桥
    add_box("Beam_Main", (0, 0, 7.55), (span * 2.04, 1.38, 1.18), m_cream, bevel=0.22, subsurf=1)
    add_box("Beam_TopRibbon", (0, 0, 8.26), (span * 1.94, 0.96, 0.36), m_sky, bevel=0.10, subsurf=1)
    add_box("Beam_BotTrim", (0, 0, 6.88), (span * 1.88, 1.12, 0.28), m_coral, bevel=0.08, subsurf=1)

    # 横梁前后面黑白色赛车格子方砖
    for i in range(-7, 8):
        col_mat = m_dark if (i + 10) % 2 == 0 else m_cream
        add_box(f"Check_{i}", (i * 0.72, -0.70, 7.55), (0.64, 0.14, 0.62), col_mat, bevel=0.02, subsurf=0)
        add_box(f"Check_B_{i}", (i * 0.72, 0.70, 7.55), (0.64, 0.14, 0.62), col_mat, bevel=0.02, subsurf=0)

    # 拱顶巨型发光胖金星（地标视觉焦点！）
    add_puffy_star("Gate_BigStar", (0, 0, 9.75), 1.55, 0.78, 0.36, m_gold, rot=(math.radians(90), 0, 0), subsurf=1)

    # 三联悬浮起跑信号灯
    for lx, mat_l in [(-1.35, m_light_r), (0.0, m_light_y), (1.35, m_light_g)]:
        add_box(f"Signal_Box_{lx}", (lx, -0.68, 6.32), (0.76, 0.42, 0.62), m_dark, bevel=0.08, subsurf=1)
        add_sphere(f"Signal_Bulb_{lx}", (lx, -0.88, 6.32), (0.22, 0.12, 0.22), mat_l, subsurf=0)

    export_glb("prop_start_gate.glb")


# ---------------------------------------------------------------------------
# 3. 弯曲分段热带棕榈树（绝非圆柱+圆锥）
# ---------------------------------------------------------------------------
def build_palm_tree():
    clear_scene()
    m_trunk_a = get_mat("Palm_TrunkA", "#B87544", rough=0.72)
    m_trunk_b = get_mat("Palm_TrunkB", "#9E6034", rough=0.75)
    m_leaf_a = get_mat("Palm_LeafA", "#2BC46C", rough=0.45, coat=0.18)
    m_leaf_b = get_mat("Palm_LeafB", "#4DD964", rough=0.42, coat=0.18)
    m_coco = get_mat("Palm_Coco", "#6E4226", rough=0.58)

    # 11 节自然弯曲平滑嵌套的热带棕榈树干（彻底消除阶梯硬缝）
    segs = 11
    top_pos = Vector((0, 0, 0))
    prev_p = Vector((0, 0, 0))
    for i in range(segs):
        t = i / (segs - 1)
        x = math.sin(t * 1.05) * 1.05
        y = math.sin(t * 0.6) * 0.28
        z = i * 0.76
        cur_p = Vector((x, y, z))
        if i > 0:
            mid = (prev_p + cur_p) * 0.5
            seg_vec = cur_p - prev_p
            seg_len = seg_vec.length * 1.18
            r_bot = 0.48 * (1.0 - t * 0.44)
            r_top = r_bot * 0.88
            rot_q = seg_vec.normalized().to_track_quat('Z', 'Y')
            obj = add_cone(
                f"Trunk_{i}",
                mid,
                r_bot,
                r_top,
                seg_len,
                m_trunk_a if i % 2 == 0 else m_trunk_b,
                verts=16,
                bevel=0.05,
                subsurf=1,
            )
            obj.rotation_euler = rot_q.to_euler()
        prev_p = cur_p
        top_pos = cur_p + Vector((0, 0, 0.25))

    # 树顶 3 颗圆润椰子
    for k in range(3):
        a = k * (2 * math.pi / 3) + 0.4
        add_sphere(
            f"Coconut_{k}",
            (top_pos.x + math.cos(a) * 0.36, top_pos.y + math.sin(a) * 0.36, top_pos.z - 0.18),
            (0.26, 0.24, 0.29),
            m_coco,
            segs=14,
            rings=10,
            subsurf=1,
        )

    # 7 片舒展弧形下垂大棕榈叶（每片 3 段圆滑拱形叶片，绝不僵硬）
    leaf_count = 7
    for k in range(leaf_count):
        ang = k * (2 * math.pi / leaf_count) + 0.2
        mat_l = m_leaf_a if k % 2 == 0 else m_leaf_b
        dir_v = Vector((math.cos(ang), math.sin(ang), 0))
        # 三段弧线叶片，优雅拱起再垂落
        segments = [
            (0.95, 0.35, 1.35, 0.72, 0.14, 0.26),
            (2.15, 0.22, 1.45, 0.86, 0.12, -0.18),
            (3.25, -0.45, 1.22, 0.56, 0.10, -0.68),
        ]
        for s_idx, (dist, dz, l_len, l_w, l_h, pitch) in enumerate(segments):
            pos = top_pos + dir_v * dist + Vector((0, 0, dz))
            add_sphere(
                f"Leaf_{k}_{s_idx}",
                pos,
                (l_len * 0.55, l_w * 0.5, l_h),
                mat_l,
                rot=(0, -pitch, ang),
                segs=14,
                rings=8,
                subsurf=1,
            )

    export_glb("prop_palm_tree.glb")


# ---------------------------------------------------------------------------
# 4. 旋转海岛风车地标 (独立 Windmill_Blades 轴心旋转)
# ---------------------------------------------------------------------------
def build_windmill():
    clear_scene()
    m_wall = get_mat("WM_Wall", "#FFF7EA", rough=0.52)
    m_stone = get_mat("WM_Stone", "#C7D2E2", rough=0.68)
    m_roof = get_mat("WM_Roof", "#FF6154", rough=0.32, coat=0.52)
    m_wood = get_mat("WM_Wood", "#9B5D32", rough=0.62)
    m_sail_a = get_mat("WM_SailA", "#FFE066", rough=0.45)
    m_sail_b = get_mat("WM_SailB", "#FF9248", rough=0.45)
    m_win = get_mat("WM_Win", "#4FD0FF", rough=0.18, emit_hex="#7CE2FF", emit_strength=0.6)

    # 底座 + 圆润微收腰塔身
    add_cyl("WM_Plinth", (0, 0, 0.6), 3.0, 1.2, m_stone, verts=24, bevel=0.14)
    add_cone("WM_Tower", (0, 0, 5.2), 2.55, 1.72, 8.2, m_wall, verts=28, bevel=0.12, subsurf=1)
    # 塔身暖木腰线环
    add_torus("WM_Belt", (0, 0, 5.4), 2.16, 0.14, m_wood, maj_seg=28)
    # 蓝框圆拱窗户 + 小木门
    add_sphere("WM_Door", (0, -2.35, 1.6), (0.68, 0.25, 0.98), m_wood, subsurf=1)
    add_torus("WM_WindowRim", (0, -1.96, 6.2), 0.54, 0.11, m_wood, rot=(math.radians(90), 0, 0))
    add_sphere("WM_WindowGlass", (0, -1.92, 6.2), (0.48, 0.14, 0.48), m_win)
    # 红顶圆帽屋顶 + 金色顶尖
    add_cone("WM_Roof", (0, 0, 10.65), 2.28, 0.18, 3.1, m_roof, verts=28, bevel=0.1, subsurf=1)
    add_sphere("WM_Finial", (0, 0, 12.25), (0.34, 0.34, 0.34), m_sail_a, subsurf=1)

    # 独立可旋转的风车叶轮（原点位于转轴中心 (0, -2.15, 8.7)）
    blades = make_empty("Windmill_Blades", loc=(0, -2.15, 8.7))
    add_cyl("WM_Hub", (0, 0, 0), 0.42, 0.9, m_wood, rot=(math.radians(90), 0, 0), bevel=0.06, parent=blades)
    add_sphere("WM_HubCap", (0, -0.45, 0), (0.36, 0.22, 0.36), m_roof, parent=blades)
    for k in range(4):
        ang = k * (math.pi * 0.5)
        arm = make_empty(f"WM_Arm_{k}", loc=(0, -0.22, 0), parent=blades)
        arm.rotation_euler = (0, ang, 0)
        # 木梁
        add_box(f"WM_Spar_{k}", (0, 0, 2.7), (0.20, 0.16, 5.2), m_wood, bevel=0.04, subsurf=0, parent=arm)
        # 帆布条纹叶片（微倾 12° 受风）
        add_box(
            f"WM_Sail_{k}",
            (0.68, -0.05, 3.15),
            (1.18, 0.08, 3.85),
            m_sail_a if k % 2 == 0 else m_sail_b,
            rot=(0, math.radians(12), 0),
            bevel=0.03,
            subsurf=1,
            parent=arm,
        )

    export_glb("prop_windmill.glb")


# ---------------------------------------------------------------------------
# 5. 彩条热气球 (天空飘浮地标)
# ---------------------------------------------------------------------------
def build_balloon():
    clear_scene()
    palette = [
        get_mat("Bal_Pink", "#FF5D9E", rough=0.32, coat=0.45),
        get_mat("Bal_Cream", "#FFF9F0", rough=0.34, coat=0.4),
        get_mat("Bal_Gold", "#FFD03B", rough=0.32, coat=0.45),
        get_mat("Bal_Sky", "#35BFFF", rough=0.32, coat=0.45),
    ]
    m_basket = get_mat("Bal_Basket", "#B87842", rough=0.68)
    m_rope = get_mat("Bal_Rope", "#E5D3B3", rough=0.72)
    m_flame = get_mat("Bal_Flame", "#FFAD33", rough=0.1, emit_hex="#FF9524", emit_strength=2.6)

    # 12 瓣鼓囊囊的分色气囊
    lobes = 12
    for i in range(lobes):
        a = i * (2 * math.pi / lobes)
        mat = palette[i % len(palette)]
        add_sphere(
            f"Lobe_{i}",
            (math.cos(a) * 1.12, math.sin(a) * 1.12, 6.2),
            (1.38, 1.38, 3.15),
            mat,
            rot=(0, 0, a),
            segs=18,
            rings=14,
            subsurf=1,
        )
    # 气囊顶部圆帽与底口领圈
    add_sphere("Bal_Crown", (0, 0, 9.25), (0.85, 0.85, 0.35), palette[2], subsurf=1)
    add_torus("Bal_Collar", (0, 0, 3.1), 1.05, 0.22, palette[1], maj_seg=24)
    # 温暖火苗
    add_sphere("Bal_Flame", (0, 0, 2.55), (0.38, 0.38, 0.56), m_flame)
    # 4 根悬绳 + 圆角藤编吊篮
    for sx in (-0.65, 0.65):
        for sy in (-0.65, 0.65):
            add_cyl(f"Rope_{sx}_{sy}", (sx, sy, 2.15), 0.045, 1.9, m_rope, verts=8)
    add_box("Bal_Basket", (0, 0, 0.85), (1.75, 1.75, 1.45), m_basket, bevel=0.18, subsurf=1)
    add_torus("Bal_Rim", (0, 0, 1.55), 0.98, 0.14, palette[0], maj_seg=24)

    export_glb("prop_balloon.glb")


# ---------------------------------------------------------------------------
# 6. 红白海岸灯塔超级地标 (总高 ~23m，全岛灯塔灯室微发光)
# ---------------------------------------------------------------------------
def build_lighthouse():
    clear_scene()
    m_white = get_mat("LH_White", "#FFFDF7", rough=0.35, coat=0.45)
    m_red = get_mat("LH_Red", "#FF4E5B", rough=0.32, coat=0.55)
    m_rock = get_mat("LH_Rock", "#B8C7DC", rough=0.72)
    m_dark = get_mat("LH_Dark", "#2A385B", rough=0.42, metal=0.35)
    m_glass = get_mat("LH_Glass", "#D4F7FF", rough=0.12, alpha=0.52)
    m_beacon = get_mat("LH_Beacon", "#FFF5B8", rough=0.1, emit_hex="#FFE27A", emit_strength=3.6)

    # 石砌基座
    add_cyl("LH_Base", (0, 0, 1.1), 4.6, 2.2, m_rock, verts=28, bevel=0.22)
    # 5 节红白相间收腰圆塔
    levels = 5
    z_cur = 2.0
    for i in range(levels):
        t0 = i / levels
        t1 = (i + 1) / levels
        r0 = 3.7 * (1.0 - t0 * 0.38)
        r1 = 3.7 * (1.0 - t1 * 0.38)
        h = 3.05
        add_cone(
            f"LH_Seg_{i}",
            (0, 0, z_cur + h * 0.5),
            r0,
            r1,
            h + 0.06,
            m_white if i % 2 == 0 else m_red,
            verts=28,
            bevel=0.06,
            subsurf=0,
        )
        z_cur += h

    # 圆形观景走廊 + 护栏环
    add_cyl("LH_Balcony", (0, 0, z_cur + 0.32), 3.05, 0.65, m_white, verts=28, bevel=0.1)
    add_torus("LH_Rail", (0, 0, z_cur + 1.15), 2.9, 0.12, m_dark, maj_seg=28)
    for k in range(10):
        a = k * (2 * math.pi / 10)
        add_cyl(f"LH_Post_{k}", (math.cos(a) * 2.9, math.sin(a) * 2.9, z_cur + 0.85), 0.08, 0.72, m_dark, verts=8)

    # 发光灯室 + 透明玻璃罩 + 红穹顶
    add_cyl("LH_BeaconCore", (0, 0, z_cur + 1.95), 1.35, 1.9, m_beacon, verts=20)
    add_cyl("LH_GlassShell", (0, 0, z_cur + 1.95), 2.05, 2.35, m_glass, verts=24)
    add_sphere("LH_Dome", (0, 0, z_cur + 3.25), (2.25, 2.25, 1.65), m_red, segs=24, rings=14, subsurf=1)
    add_cyl("LH_Spire", (0, 0, z_cur + 5.15), 0.14, 1.35, m_white, verts=12)
    add_sphere("LH_SpireBall", (0, 0, z_cur + 5.85), (0.34, 0.34, 0.34), m_beacon)

    export_glb("prop_lighthouse.glb")


# ---------------------------------------------------------------------------
# 7. 急弯外侧发光导流箭牌 (彻底消灭盲弯)
# ---------------------------------------------------------------------------
def build_turn_sign():
    clear_scene()
    m_post = get_mat("Sign_Post", "#E4ECF7", rough=0.28, metal=0.45)
    m_frame = get_mat("Sign_Frame", "#263B7A", rough=0.34, coat=0.5)
    m_border = get_mat("Sign_Border", "#FFFFFF", rough=0.26, coat=0.5)
    m_arrow = get_mat("Sign_Arrow", "#FFD43B", rough=0.14, emit_hex="#FFBC26", emit_strength=2.4)

    # 双金属圆支柱 + 圆润边框牌面
    for sx in (-1.05, 1.05):
        add_cyl(f"Sign_Post_{sx}", (sx, 0, 1.35), 0.13, 2.7, m_post, verts=14, bevel=0.02)
        add_cyl(f"Sign_Foot_{sx}", (sx, 0, 0.14), 0.28, 0.28, m_frame, verts=14, bevel=0.04)
    add_box("Sign_Outer", (0, 0, 2.35), (3.15, 0.26, 1.68), m_border, bevel=0.12, subsurf=1)
    add_box("Sign_Face", (0, -0.06, 2.35), (2.82, 0.22, 1.38), m_frame, bevel=0.08, subsurf=1)

    # 双联高对比发光折线箭头（朝 +X 指向左侧或镜像朝右侧，Three.js 中可按需翻转！）
    for ox in (-0.56, 0.56):
        add_box(f"Arrow_Top_{ox}", (ox, -0.20, 2.60), (0.92, 0.12, 0.26), m_arrow, rot=(0, math.radians(-38), 0), bevel=0.04, subsurf=1)
        add_box(f"Arrow_Bot_{ox}", (ox, -0.20, 2.10), (0.92, 0.12, 0.26), m_arrow, rot=(0, math.radians(38), 0), bevel=0.04, subsurf=1)

    export_glb("prop_turn_sign.glb")


# ---------------------------------------------------------------------------
# 8. 赛道加速星道具 (饱满卡比风发光胖五角星)
# ---------------------------------------------------------------------------
def build_star_pickup():
    clear_scene()
    m_star = get_mat("Star_Body", "#FFD22E", rough=0.18, metal=0.18, coat=0.88, emit_hex="#FFB319", emit_strength=0.95)
    m_eye = get_mat("Star_Eye", "#1B254B", rough=0.12, coat=0.8)
    m_glint = get_mat("Star_Glint", "#FFFFFF", rough=0.08, emit_hex="#FFFFFF", emit_strength=0.8)

    add_puffy_star("Star_Core", (0, 0, 0.95), 0.82, 0.42, 0.30, m_star, rot=(math.radians(90), 0, 0), subsurf=1)
    for sx in (-0.15, 0.15):
        for sy in (-0.27, 0.27):
            add_sphere(f"Star_Eye_{sx}_{sy}", (sx, sy, 1.02), (0.06, 0.04, 0.11), m_eye, segs=12, rings=8, subsurf=0)
            add_sphere(f"Star_Glint_{sx}_{sy}", (sx, sy + (0.03 if sy > 0 else -0.03), 1.06), (0.025, 0.02, 0.035), m_glint, segs=10, rings=6, subsurf=0)

    export_glb("prop_star_pickup.glb")


def main():
    for preset in RACER_PRESETS:
        build_kart(preset)
    build_start_gate()
    build_palm_tree()
    build_windmill()
    build_balloon()
    build_lighthouse()
    build_turn_sign()
    build_star_pickup()
    print("ALL 12 BLENDER GLB ASSETS BUILT SUCCESSFULLY!", flush=True)


if __name__ == "__main__":
    main()
