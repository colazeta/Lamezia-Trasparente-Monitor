"""Import derived ENU edges into a new Blender file. No implied widths."""

import json
from pathlib import Path

import bpy

root = Path(__file__).resolve().parent
target = root / "Reti.blend"
if target.exists():
    raise FileExistsError(target)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene["origin_EN_m"] = [612000, 4311000]
scene["EPSG"] = 32633
layers = {}
for key in ("highway", "railway", "waterway"):
    group = bpy.data.collections.new(key)
    scene.collection.children.link(group)
    layers[key] = group
for kind, way, segments in json.loads((root / "linee.json").read_text()):
    mesh = bpy.data.meshes.new(str(way))
    points = [p for edge in segments for p in edge]
    mesh.from_pydata(points, [(i, i + 1) for i in range(0, len(points), 2)], [])
    obj = bpy.data.objects.new(str(way), mesh)
    obj["osm_way"] = str(way)
    layers[kind].objects.link(obj)
bpy.ops.wm.save_as_mainfile(filepath=str(target), compress=True)
