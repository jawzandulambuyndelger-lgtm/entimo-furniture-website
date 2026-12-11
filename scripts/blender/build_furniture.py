"""Build independent, detailed demonstration furniture in Blender 4.5+.

Run with Blender --background --python scripts/blender/build_furniture.py.
No dimensions, fittings, designs, or material choices describe ENTIMO products.
"""

import argparse
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public"
SOURCE = ROOT / "assets" / "blender"
BOARD = 0.019
GAP = 0.003
counts = {}
materials = {}


def unique(prefix):
    counts[prefix] = counts.get(prefix, 0) + 1
    return f"{prefix}_{counts[prefix]:03d}"


def linear_color(hex_color):
    values = [int(hex_color[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in values) + (1,)


def surface(name, color, roughness=.5, metallic=0, texture=None, coat=0):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes, links = material.node_tree.nodes, material.node_tree.links
    shader = nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = linear_color(color)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Coat Weight"].default_value = coat
    shader.inputs["Coat Roughness"].default_value = .25
    if texture:
        for kind in ("color", "normal", "arm"):
            filename = PUBLIC / "textures/pbr" / texture / f"{kind}.webp"
            image = bpy.data.images.load(str(filename), check_existing=True)
            image.filepath = bpy.path.relpath(str(filename), start=str(SOURCE))
            if kind != "color":
                image.colorspace_settings.name = "Non-Color"
            node = nodes.new("ShaderNodeTexImage")
            node.image = image
            node.label = kind
            if kind == "color":
                links.new(node.outputs["Color"], shader.inputs["Base Color"])
            elif kind == "normal":
                normal = nodes.new("ShaderNodeNormalMap")
                normal.inputs["Strength"].default_value = .2 if "wood" in texture else .15
                links.new(node.outputs["Color"], normal.inputs["Color"])
                links.new(normal.outputs["Normal"], shader.inputs["Normal"])
            else:
                split = nodes.new("ShaderNodeSeparateColor")
                links.new(node.outputs["Color"], split.inputs["Color"])
                links.new(split.outputs["Green"], shader.inputs["Roughness"])
    return material


def setup_materials(front="taupe", body="oak", top="marble", panel="walnut"):
    global materials
    oak = surface("sample_oak", "baa07b", .46, texture="wood/oak", coat=.12)
    walnut = surface("sample_walnut", "624532", .4, texture="wood/walnut", coat=.18)
    taupe = surface("sample_taupe_lacquer", "95816d", .42, coat=.1)
    ivory = surface("sample_ivory_lacquer", "e9e2d5", .4, coat=.12)
    sage = surface("sample_sage_lacquer", "7c8270", .43, coat=.1)
    charcoal = surface("sample_charcoal_lacquer", "363632", .42, coat=.08)
    marble = surface("sample_marble", "e7e2d8", .25, texture="stone/marble", coat=.2)
    stone = surface("sample_honed_stone", "d8d0bc", .55, texture="stone/limestone")
    bronze = surface("sample_satin_bronze", "a58b68", .3, .92)
    palette = dict(oak=oak, walnut=walnut, taupe=taupe, ivory=ivory, sage=sage, charcoal=charcoal, marble=marble, stone=stone)
    materials = {
        "cabinet_body": palette[body], "cabinet_door": palette[front], "drawer_front": palette[front],
        "countertop": palette[top], "handle": bronze, "shelf": palette[body],
        "decorative_panel": palette[panel],
        "fitting": surface("static_stainless_steel", "b6b9b8", .25, .95),
        "dark_fitting": surface("static_runner_steel", "343638", .35, .85),
        "ceramic": surface("static_porcelain", "f1efea", .17, coat=.38),
        "rubber": surface("static_recess_gasket", "20201d", .85),
    }


def uv_project(obj, horizontal=False):
    """Meter-based UVs, so changing a finish never stretches its grain per board."""
    mesh = obj.data
    uv = mesh.uv_layers.new(name="SurfaceUV") if not mesh.uv_layers else mesh.uv_layers.active
    salt = (sum(ord(c) for c in obj.name) % 97) / 97
    for polygon in mesh.polygons:
        normal = polygon.normal
        axis = max(range(3), key=lambda i: abs(normal[i]))
        for loop_index in polygon.loop_indices:
            point = obj.matrix_world @ mesh.vertices[mesh.loops[loop_index].vertex_index].co
            if axis == 1:
                u, v = point.x, point.z
            elif axis == 0:
                u, v = -point.y, point.z
            else:
                u, v = point.x, point.y
            if not horizontal:
                u, v = v, u
            uv.data[loop_index].uv = (u / .85 + salt, v / 1.55 + salt * .3)


def finish(obj, part, bevel=.0015, horizontal=False):
    obj.name = unique(part)
    obj.data.materials.append(materials[part])
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        modifier = obj.modifiers.new("Manufactured eased edges", "BEVEL")
        modifier.width = bevel
        modifier.segments = 3
        modifier.limit_method = "ANGLE"
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    normal = obj.modifiers.new("Weighted face normals", "WEIGHTED_NORMAL")
    normal.keep_sharp = True
    normal.weight = 50
    bpy.ops.object.modifier_apply(modifier=normal.name)
    triangulate = obj.modifiers.new("Export-ready triangulation", "TRIANGULATE")
    if hasattr(triangulate, "keep_custom_normals"):
        triangulate.keep_custom_normals = True
    bpy.ops.object.modifier_apply(modifier=triangulate.name)
    uv_project(obj, horizontal)
    obj["demonstration"] = True
    obj["component"] = part
    return obj


def board(part, location, dimensions, bevel=.0015, horizontal=False):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.dimensions = dimensions
    return finish(obj, part, bevel, horizontal)


def cylinder(part, a, b, radius, vertices=24, radius_top=None):
    direction = Vector(b) - Vector(a)
    center = (Vector(a) + Vector(b)) / 2
    if radius_top is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=direction.length, location=center)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius, radius2=radius_top, depth=direction.length, location=center)
    obj = bpy.context.object
    obj.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()
    return finish(obj, part, min(.0007, radius * .15))


def parent(objects, pivot):
    bpy.context.view_layer.update()
    for obj in objects:
        world = obj.matrix_world.copy()
        obj.parent = pivot
        obj.matrix_world = world


def articulation(kind, position, sign=-1, distance=.3):
    pivot = bpy.data.objects.new(unique(f"articulation_{kind}"), None)
    bpy.context.collection.objects.link(pivot)
    pivot.location = position
    pivot["articulation"] = kind
    pivot["openAngle"] = math.radians(103) * sign
    pivot["openDistance"] = distance
    return pivot


def pull(x, y, z, vertical=True, length=.17):
    """Round, filleted pull with separate mounting rosettes and mounting posts."""
    result = []
    for sign in (-1, 1):
        px, pz = (x, z + sign * length / 2) if vertical else (x + sign * length / 2, z)
        result.append(cylinder("handle", (px, y, pz), (px, y - .003, pz), .008, 24))
        result.append(cylinder("handle", (px, y - .003, pz), (px, y - .028, pz), .0045, 24))
    a = (x, y - .029, z - length / 2 - .007) if vertical else (x - length / 2 - .007, y - .029, z)
    b = (x, y - .029, z + length / 2 + .007) if vertical else (x + length / 2 + .007, y - .029, z)
    result.append(cylinder("handle", a, b, .006, 32))
    return result


def hinge(x, y, z):
    # Independent generic fitting illustration; no manufacturer/hardware specification.
    board("fitting", (x, y + .021, z), (.032, .052, .0025), .0005)
    cylinder("fitting", (x + .015, y + .005, z), (x + .015, y + .005, z + .025), .005, 20)
    board("fitting", (x + .024, y + .015, z + .012), (.033, .018, .003), .0007)
    for dz in (-.016, .016):
        cylinder("dark_fitting", (x, y + .023, z + dz), (x, y + .024, z + dz), .0025, 12)


def door(x, front_y, center_z, width, height, index=0, frame=False, handle_length=.17):
    sign = -1 if index % 2 == 0 else 1
    hinge_x = x - width / 2 if sign == -1 else x + width / 2
    pivot = articulation("hinge", (hinge_x, front_y, center_z), sign)
    before = set(bpy.context.scene.objects)
    if frame:
        rail = .042
        for dx in (-width / 2 + rail / 2, width / 2 - rail / 2):
            board("cabinet_door", (x + dx, front_y, center_z), (rail, .022, height))
        for dz in (-height / 2 + rail / 2, height / 2 - rail / 2):
            board("cabinet_door", (x, front_y, center_z + dz), (width - rail * 2, .022, rail), horizontal=True)
        board("cabinet_door", (x, front_y + .004, center_z), (width - rail * 2 + .006, .012, height - rail * 2 + .006), .001)
    else:
        board("cabinet_door", (x, front_y, center_z), (width, .022, height), .0018)
    handle_x = x + (width / 2 - .047) * (-sign)
    pull(handle_x, front_y - .012, center_z + min(.12, height * .12), length=handle_length)
    parent(set(bpy.context.scene.objects) - before, pivot)
    for dz in (-height * .32, height * .32):
        hinge(hinge_x - sign * .011, front_y + .02, center_z + dz)
    return pivot


def drawer(x, front_y, center_z, width, height, depth, travel=.3):
    pivot = articulation("drawer", (x, front_y, center_z), distance=travel)
    before = set(bpy.context.scene.objects)
    board("drawer_front", (x, front_y, center_z), (width, .021, height), .0016, horizontal=True)
    pull(x, front_y - .012, center_z + height * .12, vertical=False, length=min(.24, width * .45))
    inner_width, box_height = width - .04, height - .04
    middle_y = front_y + depth / 2 + .021
    for dx in (-inner_width / 2, inner_width / 2):
        board("shelf", (x + dx, middle_y, center_z - .006), (.012, depth, box_height), .0008)
    board("shelf", (x, front_y + depth + .02, center_z - .006), (inner_width, .012, box_height), .0008)
    board("shelf", (x, middle_y, center_z - box_height / 2), (inner_width, depth, .009), .0006)
    parent(set(bpy.context.scene.objects) - before, pivot)
    for dx in (-width / 2 + .009, width / 2 - .009):
        board("dark_fitting", (x + dx, middle_y, center_z - box_height * .25), (.006, depth * .95, .026), .0005)
        board("fitting", (x + dx * .98, middle_y, center_z - box_height * .25), (.003, depth * .76, .014), .0004)


def carcass(width, depth, bottom, height, divisions=2, back=True):
    board("cabinet_body", (0, 0, bottom + BOARD / 2), (width, depth, BOARD), horizontal=True)
    for x in (-width / 2 + BOARD / 2, width / 2 - BOARD / 2):
        board("cabinet_body", (x, 0, bottom + height / 2), (BOARD, depth, height))
    if back:
        board("decorative_panel", (0, depth / 2 - .006, bottom + height / 2), (width - BOARD * 2, .012, height - BOARD), .0008)
    for i in range(1, divisions):
        x = -width / 2 + width * i / divisions
        board("cabinet_body", (x, .008, bottom + height / 2), (BOARD, depth - .025, height - BOARD * 2))
    for y in (-depth / 2 + .055, depth / 2 - .055):
        board("cabinet_body", (0, y, bottom + height - .025), (width - BOARD * 2, .07, .045), .001, True)


def shelf(width, depth, z, x=0, y=0):
    return board("shelf", (x, y, z), (width, depth, BOARD), .0013, True)


def plinth(width, depth, height=.1):
    for x in (-width / 2 + .13, width / 2 - .13):
        for y in (-depth / 2 + .13, depth / 2 - .13):
            cylinder("dark_fitting", (x, y, .008), (x, y, height), .023, 20)
    board("decorative_panel", (0, -depth / 2 + .055, height / 2), (width - .1, .018, height), .001)
    board("decorative_panel", (0, depth / 2 - .055, height / 2), (width - .1, .018, height), .001)


def legs(width, depth, height, wood=False):
    for x in (-width / 2 + .06, width / 2 - .06):
        for y in (-depth / 2 + .06, depth / 2 - .06):
            if wood:
                cylinder("cabinet_body", (x, y, .016), (x, y, height), .022, 24, .032)
            else:
                board("handle", (x, y, height / 2), (.023, .023, height), .0015)
            board("rubber", (x, y, .004), (.021, .021, .008), .001)


def fluted_side(x, depth, bottom, height, count=18):
    for i in range(count):
        y = -depth / 2 + depth * (i + .5) / count
        board("decorative_panel", (x, y, bottom + height / 2), (.008, depth / count - .0025, height), .0028)


def lathe(part, profile, center=(0, 0, 0), segments=64):
    vertices, faces = [], []
    for radius, z in profile:
        for i in range(segments):
            angle = i * math.tau / segments
            vertices.append((center[0] + radius * math.cos(angle), center[1] + radius * math.sin(angle), center[2] + z))
    for j in range(len(profile) - 1):
        for i in range(segments):
            a, b = j * segments + i, j * segments + (i + 1) % segments
            faces.append((a, b, b + segments, a + segments))
    mesh = bpy.data.meshes.new(unique("lathe_geometry"))
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(unique(part), mesh)
    bpy.context.collection.objects.link(obj)
    return finish(obj, part, 0)


def pipe(part, points, radius=.011):
    curve = bpy.data.curves.new(unique("pipe_geometry"), "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 12
    curve.bevel_depth = radius
    curve.bevel_resolution = 4
    curve.use_fill_caps = True
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for node, position in zip(spline.bezier_points, points):
        node.co = position
        node.handle_left_type = node.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(unique(part), curve)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    return finish(bpy.context.object, part, 0)


def vessel(x, y, top_z, radius=.21):
    profile = [(.052, .003), (.12, .008), (.17, .025), (radius, .085), (radius + .003, .115), (radius, .122), (radius - .008, .124), (radius - .013, .115), (radius - .017, .085), (.16, .035), (.10, .020), (.023, .019)]
    lathe("ceramic", profile, (x, y, top_z), 72)
    cylinder("fitting", (x, y, top_z + .019), (x, y, top_z + .023), .022, 40)
    cylinder("dark_fitting", (x, y, top_z + .023), (x, y, top_z + .0235), .009, 32)
    faucet_y = y + radius + .035
    lathe("handle", [(.023, 0), (.023, .005), (.017, .009), (.014, .012), (.014, .29), (.012, .296)], (x, faucet_y, top_z), 40)
    pipe("handle", [(x, faucet_y, top_z + .28), (x, faucet_y, top_z + .33), (x, faucet_y - .06, top_z + .35), (x, faucet_y - .17, top_z + .35), (x, faucet_y - .19, top_z + .31)], .012)
    cylinder("handle", (x + .014, faucet_y, top_z + .16), (x + .043, faucet_y, top_z + .16), .011, 24)
    cylinder("handle", (x + .043, faucet_y, top_z + .16), (x + .043, faucet_y - .05, top_z + .16), .004, 20)


def kitchen():
    setup_materials(front="taupe", body="oak", top="marble", panel="oak")
    w, d, b, h = 2.4, .87, .105, .775
    plinth(w, d, b)
    carcass(w, d, b, h, 3)
    for i in range(2):
        x = -w / 2 + w / 3 * (i + .5)
        door(x, -d / 2 - .006, b + h / 2, w / 3 - GAP, h - GAP, i)
        shelf(w / 3 - BOARD * 2, d - .045, b + h * .49, x, .01)
    for i in range(3):
        drawer(.8, -d / 2 - .006, b + h * (i + .5) / 3, .8 - GAP, h / 3 - GAP, d - .09, .38)
    board("countertop", (0, -.006, b + h + .022), (w + .07, d + .09, .044), .0035, True)
    # Rear back is a finished furniture panel rather than an unfinished CAD box.
    for x in (-.8, 0, .8):
        board("decorative_panel", (x, d / 2 + .004, b + h / 2), (.8 - GAP, .012, h - GAP), .0012)
    fluted_side(w / 2 + .004, d - .02, b, h)
    fluted_side(-w / 2 - .004, d - .02, b, h)


def wardrobe():
    setup_materials(front="ivory", body="oak", top="oak", panel="walnut")
    w, d, b, h = 2.1, .59, .08, 2.24
    plinth(w, d, b)
    carcass(w, d, b, h, 3)
    board("countertop", (0, 0, b + h + BOARD / 2), (w + .012, d + .012, BOARD), .002)
    for i in range(3):
        x = -w / 2 + w * (i + .5) / 3
        door(x, -d / 2 - .008, b + h / 2, w / 3 - GAP, h - GAP, i, True, .26)
        shelf(w / 3 - BOARD * 2, d - .04, b + h - .36, x)
        if i == 2:
            for z in (.38, .77, 1.16, 1.55):
                shelf(w / 3 - BOARD * 2, d - .04, b + z, x)
        else:
            cylinder("fitting", (x - .3, 0, b + h - .48), (x + .3, 0, b + h - .48), .012, 32)
            for dx in (-.3, .3):
                cylinder("fitting", (x + dx, 0, b + h - .48), (x + dx, 0, b + h - .455), .023, 24)
            shelf(w / 3 - BOARD * 2, d - .04, b + .35, x)


def living_room():
    setup_materials(front="walnut", body="walnut", top="stone", panel="walnut")
    w, d, b, h = 2.2, .44, .17, .53
    legs(w, d, b)
    carcass(w, d, b, h, 3)
    for i in range(3):
        x = -w / 2 + w * (i + .5) / 3
        door(x, -d / 2 - .006, b + h / 2, w / 3 - GAP, h - GAP, i, True, .13)
        shelf(w / 3 - BOARD * 2, d - .04, b + h / 2, x)
    board("countertop", (0, 0, b + h + .015), (w + .022, d + .035, .03), .003, True)
    fluted_side(w / 2 + .004, d - .02, b, h, 12)
    fluted_side(-w / 2 - .004, d - .02, b, h, 12)
    board("handle", (0, .1, .14), (w - .12, .018, .018), .001)


def bedroom():
    setup_materials(front="taupe", body="walnut", top="stone", panel="walnut")
    w, d, b, h = .64, .46, .15, .43
    legs(w, d, b, True)
    carcass(w, d, b, h, 1)
    for i in range(2):
        drawer(0, -d / 2 - .005, b + h * (i + .5) / 2, w - BOARD * 2 - GAP * 2, h / 2 - GAP, d - .065, .27)
    board("countertop", (0, 0, b + h + .013), (w + .02, d + .026, .026), .003, True)
    shelf(w - BOARD * 2, d - .035, b + h / 2)
    # Inset horizontal reveal beneath a separate stone cap.
    board("decorative_panel", (0, -.002, b + h - .008), (w - .012, d - .012, .014), .001)


def bathroom():
    setup_materials(front="oak", body="oak", top="marble", panel="oak")
    w, d, b, h = 1.4, .52, .23, .53
    legs(w, d, b)
    carcass(w, d, b, h, 2)
    for i in range(2):
        x = (-.25 if i == 0 else .25) * w
        door(x, -d / 2 - .006, b + h / 2, w / 2 - GAP, h - GAP, i, True, .14)
        shelf(w / 2 - BOARD * 2, d - .04, b + h / 2, x)
    shelf(w - .08, d - .04, .13)
    board("countertop", (0, 0, b + h + .018), (w + .03, d + .04, .036), .003, True)
    vessel(0, -.045, b + h + .036, .19)
    fluted_side(w / 2 + .004, d - .02, b, h, 13)


def entrance():
    setup_materials(front="ivory", body="oak", top="stone", panel="oak")
    w, d, b, h = 1.6, .38, .59, .22
    legs(w, d, b + .04)
    carcass(w, d, b, h, 2)
    for i in range(2):
        drawer((-.25 if i == 0 else .25) * w, -d / 2 - .005, b + h / 2, w / 2 - GAP, h - GAP, d - .06, .25)
    board("countertop", (0, 0, b + h + .016), (w + .025, d + .03, .032), .003, True)
    shelf(w - .075, d - .03, .17)
    board("decorative_panel", (0, d / 2 - .02, .38), (w - .1, .016, .35), .001)


def custom():
    setup_materials(front="sage", body="walnut", top="walnut", panel="walnut")
    w, d, b, h = 1.92, .35, .07, 1.98
    plinth(w, d, b)
    carcass(w, d, b, h, 3)
    for i in range(3):
        x = -w / 2 + w * (i + .5) / 3
        door(x, -d / 2 - .005, b + .24, w / 3 - GAP, .48 - GAP, i)
        for z in (.49, .86, 1.23, 1.60):
            shelf(w / 3 - BOARD * 2, d - .03, b + z, x)
        # Thin rear battens create real joinery and highlight the wood-grain direction.
        for dx in (-.23, .23):
            board("decorative_panel", (x + dx, d / 2 - .018, b + 1.24), (.012, .008, 1.43), .001)
    board("countertop", (0, 0, b + h + .014), (w + .018, d + .02, .028), .002, True)


def studio(category, bounds):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.view_settings.view_transform = "AgX"
    world = bpy.data.worlds.new("Neutral studio")
    world.use_nodes = True
    scene.world = world
    environment = world.node_tree.nodes.new("ShaderNodeTexEnvironment")
    environment.image = bpy.data.images.load(str(PUBLIC / "environments/studio.hdr"), check_existing=True)
    environment.image.filepath = bpy.path.relpath(str(PUBLIC / "environments/studio.hdr"), start=str(SOURCE))
    world.node_tree.links.new(environment.outputs["Color"], world.node_tree.nodes["Background"].inputs["Color"])
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = .5
    for location, power, size in [((1.5, -3, 4.5), 450, 3), ((-3, -1, 2.5), 280, 2.5), ((1, 2.5, 3.5), 400, 2)]:
        data = bpy.data.lights.new("Studio softbox", "AREA")
        data.energy, data.shape, data.size = power, "DISK", size
        obj = bpy.data.objects.new(data.name, data)
        scene.collection.objects.link(obj)
        obj.location = location
        obj.rotation_euler = (Vector((0, 0, bounds[2] * .45)) - obj.location).to_track_quat("-Z", "Y").to_euler()
    floor = board("ceramic", (0, 0, -.045), (200, 200, .08), 0)
    floor.name = "QA_floor_not_exported"
    matte = surface("QA_matte_floor", "e6e1d7", .85)
    floor.data.materials.clear()
    floor.data.materials.append(matte)
    camera = bpy.data.objects.new("QA_camera_not_exported", bpy.data.cameras.new("QA camera"))
    scene.collection.objects.link(camera)
    distance = max(bounds[0], bounds[2]) * 2.2
    camera.location = (distance * .68, -distance, distance * .52 + bounds[2] * .22)
    target = Vector((0, 0, bounds[2] * .45))
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.lens = 60
    scene.camera = camera
    scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = 1400, 1100, 100


def build(category, render=False):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for collection in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.images):
        for item in list(collection):
            if item.users == 0:
                collection.remove(item)
    counts.clear()
    globals()[category.replace("-", "_")]()
    furniture = list(bpy.context.scene.objects)
    meshes = [obj for obj in furniture if obj.type == "MESH"]
    coords = [obj.matrix_world @ Vector(corner) for obj in meshes for corner in obj.bound_box]
    bounds = [max(p[i] for p in coords) - min(p[i] for p in coords) for i in range(3)]
    triangles = 0
    for obj in meshes:
        obj.data.calc_loop_triangles()
        triangles += len(obj.data.loop_triangles)
    studio(category, bounds)
    SOURCE.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE / f"{category}.blend"), compress=True)
    if render:
        output = ROOT / "artifacts" / f"blender-{category}.png"
        output.parent.mkdir(exist_ok=True)
        bpy.context.scene.render.filepath = str(output)
        bpy.ops.render.render(write_still=True)
    # Runtime PBR maps are shared files, not seven duplicated texture bundles.
    for material in bpy.data.materials:
        if not material.use_nodes:
            continue
        shader = material.node_tree.nodes.get("Principled BSDF")
        if not shader:
            continue
        for socket in ("Base Color", "Normal", "Roughness"):
            for link in list(shader.inputs[socket].links):
                material.node_tree.links.remove(link)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in furniture:
        obj.select_set(True)
    output = PUBLIC / "models" / category / "demo.glb"
    output.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(output), export_format="GLB", use_selection=True,
        export_yup=True, export_apply=True, export_extras=True,
        export_materials="EXPORT", export_normals=True, export_tangents=True,
        export_animations=False, export_cameras=False, export_lights=False,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
        export_draco_position_quantization=16, export_draco_normal_quantization=12,
        export_draco_texcoord_quantization=14,
    )
    return {"category": category, "isDemo": True, "generator": bpy.app.version_string,
            "triangles": triangles, "meshCount": len(meshes),
            "bounds": [round(bounds[0], 4), round(bounds[2], 4), round(bounds[1], 4)],
            "bytes": output.stat().st_size, "source": f"assets/blender/{category}.blend",
            "model": f"/models/{category}/demo.glb",
            "components": [part for part in ("cabinet_body", "cabinet_door", "drawer_front", "countertop", "handle", "shelf", "decorative_panel") if any(obj.name.startswith(part + "_") for obj in meshes)]}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--category", choices=["kitchen", "wardrobe", "living-room", "bedroom", "bathroom", "entrance", "custom"])
    parser.add_argument("--render", action="store_true")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    categories = [args.category] if args.category else ["kitchen", "wardrobe", "living-room", "bedroom", "bathroom", "entrance", "custom"]
    results = [build(category, args.render) for category in categories]
    filename = PUBLIC / "models" / "manifest.json"
    existing = json.loads(filename.read_text()) if filename.exists() else []
    merged = {entry["category"]: entry for entry in existing}
    merged.update({entry["category"]: entry for entry in results})
    filename.write_text(json.dumps(list(merged.values()), indent=2))
    print("DEMONSTRATION_MODEL_REPORT " + json.dumps(results))
