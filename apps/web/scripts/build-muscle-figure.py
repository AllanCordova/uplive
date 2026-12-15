"""Build the performance mannequin in Blender and export a looping turn.

Run: blender --background --python apps/web/scripts/build-muscle-figure.py
"""

import math
import os

import bpy
from mathutils import Vector

OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "muscle-figure.glb"))
PREVIEW = "/tmp/muscle-figure-preview.png"
REGIONS = ("Head", "Shoulders", "Chest", "Back", "Core", "Arms", "Legs")


def add_sphere(location, radius):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=radius, location=location)


def build_body():
    spots = [
        ((0, 0, 1.58), 0.12),
        ((0, 0.01, 1.45), 0.08),
        ((0, 0.04, 1.32), 0.16),
        ((0, 0.05, 1.18), 0.13),
        ((0, -0.05, 1.30), 0.14),
        ((0, 0.02, 1.04), 0.115),
        ((0, 0, 0.90), 0.13),
    ]
    for side in (-1, 1):
        spots.extend([
            ((side * 0.18, 0, 1.38), 0.1),
            ((side * 0.26, 0.02, 1.22), 0.075),
            ((side * 0.30, 0.03, 1.06), 0.065),
            ((side * 0.30, 0.04, 0.92), 0.06),
            ((side * 0.28, 0.05, 0.80), 0.05),
            ((side * 0.10, 0.02, 0.74), 0.11),
            ((side * 0.11, 0.025, 0.60), 0.1),
            ((side * 0.11, 0.02, 0.46), 0.085),
            ((side * 0.11, 0.02, 0.32), 0.07),
            ((side * 0.11, 0.03, 0.18), 0.055),
            ((side * 0.12, 0.07, 0.07), 0.05),
        ])
    for location, radius in spots:
        add_sphere(location, radius)
    bpy.ops.object.select_all(action="SELECT")
    bpy.context.view_layer.objects.active = bpy.context.selected_objects[0]
    bpy.ops.object.join()
    body = bpy.context.object
    remesh = body.modifiers.new("Remesh", "REMESH")
    remesh.mode = "VOXEL"
    remesh.voxel_size = 0.028
    remesh.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier="Remesh")
    print(f"body faces {len(body.data.polygons)}")
    return body


def classify(point):
    x, y, z = point
    span = abs(x)
    if z > 1.54:
        return "Head"
    if span > 0.18 and z > 1.34:
        return "Shoulders"
    if span > 0.24 and z > 0.72:
        return "Arms"
    if y < -0.015 and 1.16 < z <= 1.46 and span < 0.2:
        return "Back"
    if z > 1.18:
        return "Chest"
    if z > 0.82:
        return "Core"
    return "Legs"


def paint_regions(obj):
    mesh = obj.data
    materials = {}
    for name in REGIONS:
        material = bpy.data.materials.new(name)
        material.use_nodes = True
        shader = material.node_tree.nodes.get("Principled BSDF")
        colors = {
            "Head": (0.86, 0.84, 0.82, 1),
            "Shoulders": (0.55, 0.72, 0.95, 1),
            "Chest": (0.2, 0.48, 0.95, 1),
            "Back": (0.35, 0.55, 0.9, 1),
            "Core": (0.65, 0.78, 0.95, 1),
            "Arms": (0.45, 0.62, 0.92, 1),
            "Legs": (0.75, 0.82, 0.9, 1),
        }
        shader.inputs["Base Color"].default_value = colors[name]
        shader.inputs["Roughness"].default_value = 0.42
        mesh.materials.append(material)
        materials[name] = len(mesh.materials) - 1
    for polygon in mesh.polygons:
        center = obj.matrix_world @ polygon.center
        polygon.material_index = materials[classify(center)]


def separate_and_smooth(obj):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()
    modifier = obj.modifiers.new("Smooth", "SMOOTH")
    modifier.iterations = 12
    modifier.factor = 0.5
    bpy.ops.object.modifier_apply(modifier="Smooth")
    paint_regions(obj)
    obj.name = "Body"


def animate(root):
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = 120
    root.rotation_mode = "XYZ"
    root.rotation_euler = (0, 0, 0)
    root.keyframe_insert("rotation_euler", frame=1)
    root.rotation_euler.z = math.tau
    root.keyframe_insert("rotation_euler", frame=121)
    root.location = (0, 0, 0)
    root.keyframe_insert("location", frame=1)
    root.location.z = 0.015
    root.keyframe_insert("location", frame=30)
    root.location.z = 0
    root.keyframe_insert("location", frame=60)
    root.location.z = 0.015
    root.keyframe_insert("location", frame=90)
    root.location.z = 0
    root.keyframe_insert("location", frame=120)
    action = root.animation_data.action
    for curve in action.fcurves:
        for key in curve.keyframe_points:
            key.interpolation = "LINEAR" if curve.data_path == "rotation_euler" else "BEZIER"


def frame_camera():
    low = Vector((1e9, 1e9, 1e9))
    high = Vector((-1e9, -1e9, -1e9))
    for obj in bpy.context.scene.objects:
        if obj.type != "MESH":
            continue
        for corner in obj.bound_box:
            world = obj.matrix_world @ Vector(corner)
            low = Vector(tuple(min(a, b) for a, b in zip(low, world)))
            high = Vector(tuple(max(a, b) for a, b in zip(high, world)))
    center = (low + high) / 2
    size = max(high - low)
    bpy.ops.object.camera_add(location=(center.x + size * 0.85, center.y - size * 1.35, center.z))
    camera = bpy.context.object
    camera.rotation_euler = (center - camera.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = camera
    print(f"bounds {tuple(round(v, 3) for v in low)} -> {tuple(round(v, 3) for v in high)}")


def render_preview():
    scene = bpy.context.scene
    world = scene.world or bpy.data.worlds.new("World")
    scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.93, 0.95, 0.98, 1)
    bpy.ops.object.light_add(type="AREA", location=(1.2, -1.6, 2.2))
    bpy.context.object.data.energy = 250
    frame_camera()
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.render.resolution_x = 720
    scene.render.resolution_y = 960
    scene.render.filepath = PREVIEW
    bpy.ops.render.render(write_still=True)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mesh_obj = build_body()
    separate_and_smooth(mesh_obj)
    root = bpy.data.objects.new("Figure", None)
    bpy.context.collection.objects.link(root)
    for piece in list(bpy.context.selected_objects):
        piece.parent = root
        piece.matrix_parent_inverse = root.matrix_world.inverted()
    animate(root)
    render_preview()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_apply=True, export_animations=True, export_yup=True)
    print(f"exported {OUT}")


if __name__ == "__main__":
    main()
