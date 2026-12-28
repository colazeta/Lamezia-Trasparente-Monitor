"""Audit exported files, not just Python objects in memory."""

import json
import sys
from pathlib import Path

import geopandas as gpd
import numpy as np
import trimesh


def validate(root):
    data = json.loads((root / "index.json").read_text())
    pick = json.loads((root / "pick.json").read_text())
    b = gpd.read_parquet(root / "inventory.parquet")
    city = gpd.read_file(root / "boundary.geojson").to_crs(3035)
    assert abs(city.area.item() - 160923179.36) < 1
    grid = gpd.read_file(root / "grid.geojson")
    assert grid.is_valid.all() and len(grid) == len(data["tiles"])
    assert grid["count"].sum() == len(b) == data["count"]
    assert grid.volumes.sum() == b.volume.sum() == data["volumes"]
    land = trimesh.load_scene(root / "terrain.glb", process=False).to_mesh()
    assert (land.face_normals[:, 1] > 0).all()
    buildings = trimesh.load_scene(root / "buildings.glb", process=False)
    assert set(buildings.geometry) == set(pick)
    for k, obj in buildings.geometry.items():
        assert obj.is_volume and (obj.area_faces > 0).all(), k
        rows = b[(b.tile == k) & b.volume]
        assert rows.id.tolist() == [row[1] for row in pick[k]]
        assert rows.first_face.tolist() == [row[0] for row in pick[k]]
        assert np.array_equal(rows.faces.cumsum() - rows.faces, rows.first_face)
        assert rows.faces.sum() == len(obj.faces)
        assert np.isclose(obj.volume, (rows.area * rows.height).sum(), rtol=0.001)
    assert data["triangles"] == [len(land.faces), int(b.faces.sum())]
    print("Verified", data["triangles"], b.reason.value_counts().to_dict())


if __name__ == "__main__":
    validate(Path(sys.argv[1]))
