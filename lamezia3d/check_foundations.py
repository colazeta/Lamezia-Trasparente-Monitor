"""Reopen GLBs, measure bottom faces against an independent raster sampler."""

import json
import sys
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd
import rasterio
import shapely
import trimesh

from model import ORIGIN


def sample(src, z, xy):
    u, v = ~src.transform * (xy[:, 0], xy[:, 1])
    u, v = (u - 0.5) / 2, (v - 0.5) / 2
    i, j = np.floor(u).astype(int), np.floor(v).astype(int)
    ok = (i >= 0) & (j >= 0) & (i + 1 < z.shape[1]) & (j + 1 < z.shape[0])
    i, j = i.clip(0, z.shape[1] - 2), j.clip(0, z.shape[0] - 2)
    dx, dy = u - i, v - j
    height = np.where(
        dx + dy <= 1,
        (1 - dx - dy) * z[j, i] + dx * z[j, i + 1] + dy * z[j + 1, i],
        (dx + dy - 1) * z[j + 1, i + 1]
        + (1 - dx) * z[j + 1, i]
        + (1 - dy) * z[j, i + 1],
    )
    return np.where(ok, height, np.nan)


def audit(root):
    b = gpd.read_parquet(root / "inventory.parquet")
    b = b[b.volume].reset_index(drop=True)
    obj = trimesh.load_scene(root / "buildings.glb", process=False)
    picks = json.loads((root / "pick.json").read_text())
    assert set(obj.geometry) == set(picks) == set(b.tile)
    with rasterio.open(root / "dtm.tif") as src:
        z = src.read(1, masked=True)[::2, ::2].filled(np.nan)
        xy, k = shapely.get_coordinates(
            shapely.get_exterior_ring(b.geometry.array), return_index=True
        )
        old = np.abs(b.base.to_numpy()[k] - sample(src, z, xy))
        b["before_vertices_m"] = pd.Series(old).groupby(k).max()
        b["priority"] = b.before_vertices_m > 1
        b["after_sample_m"] = np.nan
        for key, m in obj.geometry.items():
            rows = b[b.tile == key]
            assert m.is_volume and (m.area_faces > 0).all()
            assert np.array_equal(rows.faces.cumsum() - rows.faces, rows.first_face)
            assert len(m.faces) == rows.faces.sum()
            assert (
                picks[key]
                == rows[
                    ["first_face", "id", "height", "source", "foundation"]
                ].values.tolist()
            )
            owner = np.repeat(rows.index.to_numpy(), rows.faces)
            tri = m.triangles[:, :, [0, 2, 1]] * [1, -1, 1]
            areas = m.face_normals[:, 1] * m.area_faces
            for sign in (-1, 1):
                mask = areas * sign > 0
                measured = np.bincount(
                    owner[mask], weights=areas[mask] * sign, minlength=len(b)
                )
                assert np.allclose(
                    measured[rows.index], rows.area, rtol=0.002, atol=0.01
                )
            top = areas > 0
            assert np.allclose(
                tri[top, :, 2],
                (b.base + b.height).to_numpy()[owner[top], None],
                rtol=0,
                atol=0.0002,
            )
            sel = (areas < 0) & (b.foundation.to_numpy()[owner] == "adapted")
            if not sel.any():
                continue
            t = tri[sel]
            pts = np.concatenate(
                [t, t.mean(axis=1, keepdims=True), (t + np.roll(t, 1, axis=1)) / 2],
                axis=1,
            )
            pts = pts.reshape(-1, 3)
            diff = np.abs(pts[:, 2] - sample(src, z, pts[:, :2] + ORIGIN))
            assert np.isfinite(diff).all() and diff.max() < 0.002
            residual = pd.Series(diff).groupby(np.repeat(owner[sel], 7)).max()
            b.loc[residual.index, "after_sample_m"] = residual
    assert b.after_sample_m.notna().equals(b.foundation == "adapted")
    b[
        [
            "id",
            "tile",
            "priority",
            "foundation",
            "before_vertices_m",
            "max_before_m",
            "after_sample_m",
        ]
    ].to_csv(root / "contact.csv", index=False)
    report = {
        "volumes": len(b),
        "priority": b[b.priority].foundation.value_counts().to_dict(),
        "all": b.foundation.value_counts().to_dict(),
        "max_adapted_m": b.after_sample_m.max(),
    }
    print(report)
    (root / "contact.json").write_text(json.dumps(report, indent=2, allow_nan=False))


if __name__ == "__main__":
    audit(Path(sys.argv[1]))
