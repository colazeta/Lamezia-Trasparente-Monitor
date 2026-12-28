"""Extract the administrative boundary without modifying Atlas data."""

import sys

import geopandas as gpd


def extract(archive, target):
    city = gpd.read_file(
        f"/vsizip/{archive}/Com01012026/Com01012026_WGS84.shp", where="PRO_COM = 79160"
    )
    assert len(city) == 1 and city.COMUNE.item() == "Lamezia Terme"
    assert city.is_valid.all()
    print(city.to_crs(3035).area.item(), city.to_crs(32633).total_bounds)
    city[["COMUNE", "PRO_COM", "geometry"]].to_crs(4326).to_file(target)


if __name__ == "__main__":
    extract(*sys.argv[1:])
