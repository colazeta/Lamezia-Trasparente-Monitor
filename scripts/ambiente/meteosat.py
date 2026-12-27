"""Locate candidate symbols in a transparent FRP map, verify each against FRP_details."""
from datetime import datetime, timedelta
from io import BytesIO
from xml.etree import ElementTree
import json
from PIL import Image
from observations import download, inside, stamp

HOST = "https://adaguc.lsasvcs.ipma.pt/adaguc-server?DATASET=MTG-FRP&SERVICE=WMS"
EXTENT = "16.19,38.82,16.42,39.05"
SIDE = 1150


def latest():
    root = ElementTree.fromstring(download(HOST + "&REQUEST=GetCapabilities", 500_000))
    times = [d.get("default") for layer in root.findall(".//{*}Layer")
             if layer.findtext("{*}Name") == "FRP"
             for d in layer.findall("{*}Dimension") if d.get("name") == "time"]
    return datetime.fromisoformat(times[0])


def request(cycle, xy=None):
    layer = "FRP_details" if xy else "FRP"
    query = (f"&REQUEST=GetFeatureInfo&QUERY_LAYERS={layer}&X={xy[0]}&Y={xy[1]}"
             "&INFO_FORMAT=application/json&FEATURE_COUNT=30" if xy else "&REQUEST=GetMap")
    return (HOST + f"&VERSION=1.1.1&LAYERS={layer}&STYLES=&TIME={stamp(cycle)}"
            f"&SRS=EPSG:4326&BBOX={EXTENT}&WIDTH={SIDE}&HEIGHT={SIDE}"
            "&FORMAT=image/png&TRANSPARENT=TRUE" + query)


def symbols(buf):
    # The colour of the label is not a measurement. Only the dense centre
    # of each coloured symbol is a query candidate. The WMS can change style.
    with Image.open(BytesIO(buf)) as pic:
        if pic.size != (SIDE, SIDE) or pic.format != "PNG":
            raise ValueError("Unexpected map")
        img = pic.convert("RGBA")
    if img.getbbox() is None:
        return []
    x0, y0, x1, y1 = img.getbbox()
    pix = img.load()
    dots = set()
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b, a = pix[x, y]
            if a >= 210 and max(r, g, b) - min(r, g, b) >= 60:
                dots.add((x, y))
                if len(dots) > 16000:
                    raise ValueError("Unexpected symbol density")
    candidates = []
    for x, y in dots:
        density = sum((x+i, y+j) in dots for i in range(-5, 5) for j in range(-5, 5))
        if density >= 52:
            candidates.append((-density, y, x))
    kept = []
    for _, y, x in sorted(candidates):
        if all((px-x)**2 + (py-y)**2 > 18**2 for px, py in kept):
            kept.append((x, y))
    if not kept or len(kept) > 80:
        raise ValueError("Unrecognised FRP symbols")
    return kept


def measurement(buf, cycle, xy):
    fields = {a["name"]: a for a in json.loads(buf)}
    if fields["frp"]["units"] != "MW" or not fields["obs_time"]["units"].startswith("minutes since"):
        raise ValueError("Unexpected units")
    key = stamp(cycle)
    mw, q, obs, area = (float(fields[k]["data"][key]) for k in ("frp","fire_confidence","obs_time","pixel_size"))
    x, y = map(float, fields["frp"]["point"]["coords"].split(","))
    if abs(x-(16.19+xy[0]/5000)) > .0003 or abs(y-(39.05-xy[1]/5000)) > .0003:
        raise ValueError("Query coordinate mismatch")
    if not (0 < mw < 1e6 and 0 <= q <= 100 and 0 <= obs < 10 and 0 < area < 100):
        raise ValueError("Invalid FCI data")
    return dict(t=stamp(cycle + timedelta(seconds=round(60*obs))),
                s="FCI", x=x, y=y, q=round(q, 1), mw=round(mw, 3),
                size=round(1000 * (area / 2)**.5))


def scan(cycle):
    readings = []
    for xy in symbols(download(request(cycle), 2_000_000)):
        if inside(16.19+xy[0]/5000, 39.05-xy[1]/5000):
            r = measurement(download(request(cycle, xy), 100_000), cycle, xy)
            if inside(r["x"], r["y"]):
                readings.append(r)
    return readings
