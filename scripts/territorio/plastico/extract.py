"""Generate a local, tag-limited intermediate file. Never publish OSM metadata."""
import json
import sys
import osmium as osm

KEYS = "building highway railway leisure landuse natural amenity waterway historic barrier man_made place public_transport".split()
KEEP = set(KEYS + "height building:levels name sidewalk sidewalk:left sidewalk:right sidewalk:both cycleway cycleway:left cycleway:right area".split())


def extract(source, output, regional):
    factory = osm.geom.WKBFactory()
    reader = osm.io.Reader(regional)
    stamp = reader.header().get("osmosis_replication_timestamp")
    reader.close()
    if not stamp:
        raise ValueError("Missing OSM edition")
    fp = osm.FileProcessor(source).with_locations("sparse_mem_array").with_areas()
    fp.with_filter(osm.filter.KeyFilter(*KEYS))
    with open(output, "w") as out:
        print(stamp, file=out)
        for obj in fp:
            if obj.is_relation():
                continue
            if obj.is_node():
                loc = obj.location
            elif obj.is_area():
                loc = next(iter(obj.outer_rings()))[0].location
            elif len(obj.nodes) >= 2:
                loc = obj.nodes[0].location
            else:
                continue
            # Wide prefilter for regional data. Test long lines and polygons
            # against their complete envelope before excluding a feature.
            if not (16.18 < loc.lon < 16.4 and 38.81 < loc.lat < 39.05):
                if obj.is_node():
                    continue
                rings = obj.outer_rings() if obj.is_area() else (obj.nodes,)
                def overlaps(ring):
                    xs, ys = zip(*[(n.lon, n.lat) for n in ring])
                    return min(xs) <= 16.37 and max(xs) >= 16.21 and min(ys) <= 39.03 and max(ys) >= 38.84
                if not any(map(overlaps, rings)):
                    continue
            tags = {k: v for k, v in obj.tags if k in KEEP}
            if obj.is_area():
                oid = ("w" if obj.from_way() else "r") + str(obj.orig_id())
                wkb = factory.create_multipolygon(obj)
            elif obj.is_node():
                oid = "n" + str(obj.id)
                wkb = factory.create_point(obj)
            else:
                oid = "w" + str(obj.id)
                wkb = factory.create_linestring(obj)
            print(json.dumps([oid, tags, wkb], sort_keys=True), file=out)


if __name__ == "__main__":
    extract(*sys.argv[1:])
