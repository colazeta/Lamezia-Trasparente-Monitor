"""Run only with Blender --background --factory-startup --python-exit-code 1."""

import json
import sys
from pathlib import Path

import bpy

root = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
target = root / "Lamezia.blend"
if target.exists():
    raise FileExistsError("Use a new output directory to protect previous work")
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
index = json.loads((root / "index.json").read_text())
scene["EPSG"] = index["crs"]
scene["origin_EN_m"] = index["origin"]
for name, color in [
    ("terrain", (0.29, 0.45, 0.32, 1)),
    ("buildings", (0.91, 0.83, 0.68, 1)),
]:
    collection = bpy.data.collections.new(name)
    scene.collection.children.link(collection)
    material = bpy.data.materials.new(name)
    material.diffuse_color = color
    bpy.ops.import_scene.gltf(filepath=str(root / f"{name}.glb"))
    for obj in list(bpy.context.selected_objects):
        if obj.type != "MESH":
            continue
        for parent in list(obj.users_collection):
            parent.objects.unlink(obj)
        collection.objects.link(obj)
        obj.data.materials.clear()
        obj.data.materials.append(material)
        obj["lod"] = int(name == "buildings")
        obj["source"] = "EUBUCCO v0.2" if name == "buildings" else "TINITALY 1.1"
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == "VIEW_3D":
            space = area.spaces.active
            space.clip_end = 100000
            space.region_3d.view_distance = 23000
            space.shading.color_type = "MATERIAL"
bpy.ops.wm.save_as_mainfile(filepath=str(target), compress=True)
