"""Le griglie per disegnare le aperture delle zone: rilievo, mare, suolo, strade, edifici, zone.

Solo dati già nel progetto. Coordinate locali del plastico, con il nord in alto:
est meno 614038.72, nord meno 4314616.43 (EPSG:32633).
"""
import gzip, json, math, re
from pathlib import Path
import cv2, numpy as np
from scipy import ndimage as nd
R = Path(__file__).resolve().parents[3]; A = R/"artifacts/lamezia-trasparente"
X0, Y0 = 614038.72, 4314616.43
def utm(lat, lon):
    a, f, k = 6378137.0, 1/298.257223563, .9996
    e2 = f*(2-f); ep = e2/(1-e2); la = math.radians(lat); dl = math.radians(lon-15)
    N = a/math.sqrt(1-e2*math.sin(la)**2); T = math.tan(la)**2; C = ep*math.cos(la)**2; AA = dl*math.cos(la)
    M = a*((1-e2/4-3*e2**2/64-5*e2**3/256)*la-(3*e2/8+3*e2**2/32+45*e2**3/1024)*math.sin(2*la)+(15*e2**2/256+45*e2**3/1024)*math.sin(4*la)-35*e2**3/3072*math.sin(6*la))
    E = 500000+k*N*(AA+(1-T+C)*AA**3/6+(5-18*T+T*T+72*C-58*ep)*AA**5/120)
    return E-X0, k*(M+N*math.tan(la)*(AA**2/2+(5-T+9*C+4*C*C)*AA**4/24))-Y0
gz = lambda n: json.loads(gzip.open(A/f"public/plastico/{n}.json.gz").read())
ctx = json.loads((A/"src/components/atlas/roads/context.json").read_text())
catalogo = json.loads((R/"data/processed/territorio/zone_analisi_lamezia.json").read_text())["zone"]

# ── contesto a 4 m, dal progetto (OpenStreetMap) ──
(sud, ovest), (nord, est) = ctx["bounds"]
mer = lambda la: math.asinh(math.tan(math.radians(la)))
def da_ctx(d):
    """Da unità della carta a metri locali."""
    fuori = []
    for t in re.findall(r"M([^MZ]*)", d):
        p = np.array([list(map(float, q.split(","))) for q in t.split()])
        lon = (ovest+est)/2+p[:, 0]/10000*(est-ovest); m = (mer(nord)+mer(sud))/2-p[:, 1]/10000*(mer(nord)-mer(sud))
        lat = np.degrees(np.arctan(np.sinh(m))); fuori.append(np.array([utm(a, o) for a, o in zip(lat, lon)]))
    return fuori

# ── rilievo: TINITALY a 100 m dentro il comune. Oltre, un modello indicativo per il solo fondale ──
PASSO, OE, ON, NC, NR = 100, -62000, 34000, 980, 1000   # angolo nord-ovest
t = gz("terrain"); z = np.array(t["z"], float); z[z == t["nodata"]] = np.nan
grande = np.full((NR, NC), np.nan)
r0, c0 = int((ON-(-t["y"]))/PASSO), int((t["x"]-OE)/PASSO)
grande[r0:r0+z.shape[0], c0:c0+z.shape[1]] = z
def cella(e, n): return (np.asarray(e)-OE)/PASSO, (ON-np.asarray(n))/PASSO
sud_ = [(38.735,16.165),(38.722,16.13),(38.728,16.04),(38.70,15.97),(38.68,15.895),(38.62,15.83),(38.52,15.92),(38.40,15.86),(38.40,15.35)]
nord_ = [(39.32,15.35),(39.32,16.03),(39.13,16.075),(39.03,16.10),(39.0,16.135)]
costa = da_ctx(ctx["sea"])[0][:-2]
mare_v = np.vstack([costa, [utm(*p) for p in sud_+nord_]])
def riempi(gr, poli, val, fx, fy, s=16):
    cv2.fillPoly(gr, [np.round(np.c_[fx(p[:, 0]), fy(p[:, 1])]*s).astype(np.int32) for p in poli], val, cv2.LINE_8, 4)
mare100 = np.zeros((NR, NC), np.uint8)
riempi(mare100, [mare_v], 1, lambda e: (e-OE)/PASSO, lambda n: (ON-n)/PASSO)
# Cime intorno al golfo: latitudine, longitudine, quota, larghezza in km. Servono solo al profilo lontano.
MONTI = [(39.075,16.31,1417,5.5),(39.03,16.215,1200,3.6),(39.05,16.255,1150,3.5),(38.99,16.40,820,4),(38.95,16.50,838,4),(39.02,16.47,1000,6),(39.13,16.66,1765,14),(39.10,16.45,1250,8),
         (38.92,16.43,420,4),(38.86,16.40,330,4),(38.80,16.36,430,5),(38.74,16.33,760,6),(38.66,16.33,1000,8),(38.53,16.33,1423,11),(38.61,16.45,1100,9),(38.66,16.05,560,8),(38.61,15.93,710,8),(38.50,16.1,480,9),(38.83,16.55,350,6)]
rng = np.random.default_rng(7)
def rumore(forma, celle, ottave=4):
    s = np.zeros(forma, np.float32); a = 1
    for o in range(ottave):
        n = max(3, int(celle*2**o)); g = rng.standard_normal((n, max(3, int(n*forma[1]/forma[0])))).astype(np.float32)
        s += a*cv2.resize(g, (forma[1], forma[0]), interpolation=cv2.INTER_CUBIC); a *= .5
    return s
ee, nn = np.meshgrid(OE+PASSO*np.arange(NC), ON-PASSO*np.arange(NR))
lontano = np.zeros((NR, NC))
for la, lo, q, r in MONTI:
    e, n = utm(la, lo); lontano = np.maximum(lontano, q*np.exp(-((ee-e)**2+(nn-n)**2)/(2*(r*1000*.75)**2)))
dm = nd.distance_transform_edt(mare100 == 0)*PASSO          # distanza dal mare
lontano = (lontano+25)*np.clip(dm/3500, 0, 1)**.7*(1+.16*rumore((NR, NC), 40, 5))
noto = ~np.isnan(grande)
dist, (ir, ic) = nd.distance_transform_edt(~noto, return_indices=True)
vicino = nd.gaussian_filter(grande[ir, ic], 6)
w = np.clip(dist*PASSO/4500, 0, 1); w = w*w*(3-2*w)
fuori = vicino*(1-w)+lontano*w+np.clip(dist/12, 0, 1)*rumore((NR, NC), 90, 4)*np.clip(vicino/14, 0, 26)*np.clip(1-w, .2, 1)
H = np.where(noto, grande, fuori)
H = np.where((mare100 == 1) & ~noto, 0, np.maximum(H, .5))
H = nd.gaussian_filter(H, .55)
H[(mare100 == 1) & ~noto] = 0
H = H.astype(np.float32)

# ── suolo a 5 m: 0 campo, 1 verde, 2 abitato, 3 mare, 4 acqua, 5 spiaggia, 6 piazza, 7 pista ──
SP, SE, SN, SC, SR = 5, -15000, 9000, 5000, 5000
sx, sy_ = (lambda e: (e-SE)/SP), (lambda n: (SN-n)/SP)
suolo = np.zeros((SR, SC), np.uint8)
citta = gz("city")["features"]
capovolgi = lambda c: np.array(c, float)*[1, -1]
riempi(suolo, [p for p in da_ctx(ctx["urban"])], 2, sx, sy_)
riempi(suolo, [p for p in da_ctx(ctx["green"])], 1, sx, sy_)
riempi(suolo, [capovolgi(f[2]) for f in citta if f[0] == "g"], 1, sx, sy_)
riempi(suolo, [capovolgi(f[2]) for f in citta if f[0] in "sp" and len(f[2]) > 2], 6, sx, sy_)
m5 = np.zeros((SR, SC), np.uint8); riempi(m5, [mare_v], 1, sx, sy_)
da_mare = cv2.distanceTransform(1-m5, cv2.DIST_L2, 5)*SP
suolo[(da_mare < 55) & (m5 == 0)] = 5; suolo[m5 == 1] = 3
riempi(suolo, [capovolgi(f[2]) for f in citta if f[0] == "lake"], 4, sx, sy_)
def segna(gr, linee, val, largo):
    for p in linee: cv2.polylines(gr, [np.round(np.c_[sx(p[:, 0]), sy_(p[:, 1])]*16).astype(np.int32)], False, val, largo, cv2.LINE_8, 4)
fiumi = [capovolgi(f[2]) for f in citta if f[0] == "w"]
segna(suolo, fiumi, 4, 2)
# strade: 1 minori, 2 vie, 3 principali, 4 superstrade, 5 ferrovia
strade = np.zeros((SR, SC), np.uint8)
GR = {"track": 1, "path": 1, "footway": 1, "steps": 1, "service": 1, "cycleway": 1, "motorway": 4, "trunk": 4, "motorway_link": 3, "trunk_link": 3,
      "primary": 3, "secondary": 3, "tertiary": 3, "primary_link": 3, "secondary_link": 3, "tertiary_link": 3}
vie = [(GR.get(f[4], 2), capovolgi(f[2]), f[4]) for f in citta if f[0] == "r"]
rotaie = [capovolgi(f[2]) for f in citta if f[0] == "l"]
segna(strade, da_ctx(ctx["streets"]), 2, 1); segna(strade, da_ctx(ctx["main"]), 3, 2)
for g in (1, 2, 3, 4): segna(strade, [p for q, p, _ in vie if q == g], g, {1: 1, 2: 1, 3: 2, 4: 4}[g])
segna(strade, rotaie, 5, 1)
pista = da_ctx(ctx["runway"])[0]
strade[suolo == 3] = 0

# ── zone a 10 m ──
sez = {}
for f in json.loads((R/"data/processed/territorio/istat_sezioni_censimento_lamezia.geojson").read_text())["features"]:
    g = f["geometry"]; sez.setdefault(int(f["properties"]["sezione_censimento_id"][6:]), []).extend(g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]])
ZP = 10; zx, zy = (lambda e: (e-SE)/ZP), (lambda n: (SN-n)/ZP)
zon = np.zeros((SR//2, SC//2), np.uint8)
for k, zz in enumerate(catalogo):
    for s in zz["sezioni"]:
        for anelli in sez[s]: riempi(zon, [np.array([utm(la, lo) for lo, la in anelli[0]])], k+1, zx, zy)
ids = [zz["id"] for zz in catalogo]

# ── edifici ──
c = gz("candidates"); alt = c["heights"]
def quota(e, n):
    x, y = cella(e, n); return nd.map_coordinates(H, [np.atleast_1d(y), np.atleast_1d(x)], order=1, mode="nearest")
pz, inizio, alte, basi, zed, tetto = [], [0], [], [], [], []
def aggiungi(p, h, ignota):
    p = p[:-1] if np.allclose(p[0], p[-1]) else p
    if len(p) < 3: return
    x, y = p[:, 0], p[:, 1]; ar = (np.dot(x, np.roll(y, -1))-np.dot(y, np.roll(x, -1)))/2
    if abs(ar) < 14: return
    if ar < 0: p = p[::-1]
    a = abs(ar); c_ = p.mean(0); z_ = zon[int(np.clip(zy(c_[1]), 0, SR//2-1)), int(np.clip(zx(c_[0]), 0, SC//2-1))]
    if ignota: h = 3.2 if a < 45 else 8.5 if a > 1200 else 6.4+(hash((round(c_[0]), round(c_[1]))) % 3)*1.6
    (_, (l1, l2), _) = r = cv2.minAreaRect(p.astype(np.float32)); pieno = a/max(1, l1*l2)
    pz.append(p); inizio.append(inizio[-1]+len(p)); alte.append(min(h, 40)); basi.append(float(quota(x, y).min())); zed.append(z_)
    tetto.append([*cv2.boxPoints(r).ravel(), 1 if pieno > .8 and a < 620 and h < 15 else 0])
for f in citta:
    if f[0] != "b": continue
    h = f[5]; q = alt.get(f[1])
    if h == 0 and q and q[1] > 2: h = q[1]
    aggiungi(capovolgi(f[2]), abs(h), h == 0)
for q in c["candidates"]: aggiungi(capovolgi(q[1]), q[2] if q[2] > 2.2 else 0, q[2] <= 2.2)
P = np.vstack(pz).astype(np.float32); I = np.array(inizio); T = np.array(tetto, np.float32); Z = np.array(zed)
ALTEZZE, BASI = np.array(alte, np.float32), np.array(basi, np.float32)
