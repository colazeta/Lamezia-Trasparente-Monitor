"""Generate derived local meshes and reproducible municipal indicators."""

import json
import sys
from pathlib import Path

import geopandas as gpd
import mapbox_earcut
import numpy as np
import rasterio
import shapely
import trimesh
from pyproj import Transformer

ORIGIN = np.array([612000, 4311000])
HERE = Path(__file__).parent


def mesh(vertices, faces):
    # Right-handed ENU to glTF. Restore ENU on import into Blender.
    xyz = np.asarray(vertices)[:, [0, 2, 1]] * [1, 1, -1]
    return trimesh.Trimesh(xyz, faces, process=False)


def relief(src, step=2):
    z = src.read(1, masked=True)[::step, ::step].filled(np.nan)
    r, c = np.indices(z.shape)
    x, y = src.transform * (c * step + 0.5, r * step + 0.5)
    v = np.stack((x - ORIGIN[0], y - ORIGIN[1], z), axis=-1).reshape(-1, 3)
    w = z.shape[1]
    a = (r[:-1, :-1] * w + c[:-1, :-1]).ravel()
    f = np.vstack(
        [np.column_stack([a, a + w, a + 1]), np.column_stack([a + 1, a + w, a + w + 1])]
    )
    valid = np.isfinite(v[:, 2])
    f = f[valid[f].all(axis=1)]
    return mesh(v[valid], (valid.cumsum() - 1)[f])


def solid(poly, base, height):
    rings = [
        np.asarray(r.coords)[:-1, :2] - ORIGIN for r in [poly.exterior, *poly.interiors]
    ]
    ends = np.cumsum(list(map(len, rings)), dtype=np.uint32)
    xy = np.vstack(rings)
    cap = mapbox_earcut.triangulate_float64(xy, ends).reshape(-1, 3).astype(int)
    n = len(xy)
    i = np.arange(n)
    j = i + 1
    j[ends - 1] = np.r_[0, ends[:-1]]
    faces = np.vstack(
        [
            cap[:, ::-1],
            cap + n,
            np.column_stack((i, j, j + n)),
            np.column_stack((i, j + n, i + n)),
        ]
    )
    return np.column_stack(
        [np.tile(xy, (2, 1)), np.repeat([base, base + height], n)]
    ), faces


def stats(b):
    return {
        "count": len(b),
        "volumes": int(b.volume.sum()),
        "estimated": int((b.source == "estimated").sum()),
        "positive": int((b.height > 0).sum()),
    }


def build(out):
    city = gpd.read_file(out / "boundary.geojson").to_crs(32633).geometry.item()
    b = gpd.read_parquet(out / "buildings.parquet")
    assert b.crs.to_epsg() == 32633 and b.id.is_unique
    points = b.representative_point()
    with rasterio.open(out / "dtm.tif") as src:
        assert src.crs.to_epsg() == 32633
        terrain = relief(src)
        terrain.export(out / "terrain.glb")
        r, c = rasterio.transform.rowcol(
            src.transform, points.x.to_numpy(), points.y.to_numpy()
        )
        b["ground"] = src.read(1, masked=True).filled(np.nan)[r, c]
        z = src.read(1, masked=True)[::2, ::2].filled(np.nan)
        u, v = ~src.transform * (points.x.to_numpy(), points.y.to_numpy())
        u, v = (u - 0.5) / 2, (v - 0.5) / 2
        i, j = np.floor(u).astype(int), np.floor(v).astype(int)
        inside = (i >= 0) & (j >= 0) & (i + 1 < z.shape[1]) & (j + 1 < z.shape[0])
        i, j = np.clip(i, 0, z.shape[1] - 2), np.clip(j, 0, z.shape[0] - 2)
        dx, dy = u - i, v - j
        # Barycentric elevation on the actual triangle under the interior point.
        base = np.where(
            dx + dy <= 1,
            (1 - dx - dy) * z[j, i] + dx * z[j, i + 1] + dy * z[j + 1, i],
            (dx + dy - 1) * z[j + 1, i + 1]
            + (1 - dx) * z[j + 1, i]
            + (1 - dy) * z[j, i + 1],
        )
        b["base"] = np.where(inside, base, np.nan)
    b["reason"] = np.select(
        [~b.height.between(2, 100), ~np.isfinite(b.ground), ~np.isfinite(b.base)],
        ["height", "dtm", "mesh"],
        default="ok",
    )
    b["volume"] = b.reason == "ok"
    b["tile"] = [
        f"{int(x // 1000)}-{int(y // 1000)}" for x, y in zip(points.x, points.y)
    ]
    b["lod"] = b.volume.astype(int)
    b["first_face"] = -1
    b["faces"] = 0
    tiles, polygons = [], []
    scene = trimesh.Scene()
    left, bottom, right, top = np.floor(np.array(city.bounds) / 1000).astype(int)
    for x in range(left, right + 1):
        for y in range(bottom, top + 1):
            area = city.intersection(
                shapely.box(x * 1000, y * 1000, x * 1000 + 1000, y * 1000 + 1000)
            )
            if area.area == 0:
                continue
            key = f"{x}-{y}"
            subset = b[b.tile == key]
            tiles.append(
                dict(
                    id=key,
                    x=x * 1000 + 500 - int(ORIGIN[0]),
                    y=y * 1000 + 500 - int(ORIGIN[1]),
                    area=area.area,
                    **stats(subset),
                )
            )
            polygons.append(area)
            verts, faces, nv, nf = [], [], 0, 0
            for row in subset[subset.volume].itertuples():
                v, f = solid(
                    shapely.orient_polygons(row.geometry), row.base, row.height
                )
                if len(f) != 2 * len(v) + 4 * (len(row.geometry.interiors) - 1):
                    b.loc[row.Index, ["volume", "lod", "reason"]] = [
                        False,
                        0,
                        "triangulation",
                    ]
                    continue
                b.at[row.Index, "first_face"] = nf
                b.at[row.Index, "faces"] = len(f)
                verts.append(v)
                faces.append(f + nv)
                nv += len(v)
                nf += len(f)
            tiles[-1].update(stats(b[b.tile == key]))
            if verts:
                obj = mesh(np.vstack(verts), np.vstack(faces))
                scene.add_geometry(obj, geom_name=key, node_name=key)
    assert sum(t["count"] for t in tiles) == len(b)
    assert abs(sum(t["area"] for t in tiles) - city.area) < 0.01
    scene.export(out / "buildings.glb")
    gpd.GeoDataFrame(tiles, geometry=polygons, crs=32633).to_crs(4326).to_file(
        out / "grid.geojson"
    )
    project = Transformer.from_crs(4326, 32633, always_xy=True)
    labs = json.loads((HERE / "labs.json").read_text())
    for lab in labs:
        x, y = project.transform(lab["lon"], lab["lat"])
        lab.update(
            x=x - ORIGIN[0],
            y=y - ORIGIN[1],
            radius=250,
            **stats(b[points.distance(shapely.Point(x, y)) <= 250]),
        )
    b.to_parquet(out / "inventory.parquet")
    picks = {
        k: group[["first_face", "id", "height", "source"]].values.tolist()
        for k, group in b[b.volume].groupby("tile")
    }
    (out / "pick.json").write_text(json.dumps(picks, separators=(",", ":")))
    index = dict(
        origin=ORIGIN.tolist(),
        crs=32633,
        labs=labs,
        tiles=tiles,
        terrain="terrain.glb",
        triangles=[len(terrain.faces), int(b.faces.sum())],
        **stats(b),
    )
    (out / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=2))
    print(stats(b), index["triangles"], len(tiles))


if __name__ == "__main__":
    build(Path(sys.argv[1]))
