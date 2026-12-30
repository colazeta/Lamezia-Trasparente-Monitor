"""Disegna la veduta di una zona dal suo rilievo e dai suoi edifici. È accesa solo la zona.

Veri: rilievo, costa, corsi d’acqua, strade, sagome degli edifici, direzione del tramonto.
Illustrativi: alberi, campi, tetti, colori, finestre, i volumi del Castello e del Bastione.
"""
import math
import cv2, numpy as np
from numba import njit, prange
import dati as DT
H, SU, ST, ZO = DT.H, DT.suolo, DT.strade, DT.zon
P, I, A, B, Z, T, ids, vie = DT.P, DT.I, DT.ALTEZZE.copy(), DT.BASI, DT.Z, DT.T.copy(), DT.ids, [v for v in DT.vie if v[0] >= 2]
OE, ON, SE, SN = -62000., 34000., -15000., 9000.
# Castello e Bastione: impronte vere, volumi disegnati. K = 1 è pietra, senza finestre.
K = np.zeros(len(A), np.int64)
def solido(p, base, alto, zona_, pietra=1):
    global P, I, A, B, Z, T, K
    p = np.asarray(p, np.float32); x, y = p.T
    if np.dot(x, np.roll(y, -1))-np.dot(y, np.roll(x, -1)) < 0: p = p[::-1]
    P = np.vstack([P, p]); I = np.r_[I, I[-1]+len(p)]; A = np.r_[A, np.float32(alto)]; B = np.r_[B, np.float32(base)]; Z = np.r_[Z, zona_]; T = np.vstack([T, np.r_[np.zeros(8, np.float32), 0]]); K = np.r_[K, pietra]
def quadro(q, m): return [q+[-m, -m], q+[m, -m], q+[m, m], q+[-m, m]]
def torre(c, r, base, alto, zona_):
    a = .4+np.arange(8)*np.pi/4; solido(np.c_[c[0]+r*np.cos(a), c[1]+r*np.sin(a)], base, alto, zona_)
    for g in a+np.pi/8: solido(quadro(c+np.array([math.cos(g), math.sin(g)])*r*.86, 1.1), base+alto, 1.9, zona_)      # merli
def particolari():
    k = 2814; p = P[I[k]:I[k+1]].copy(); z = B[k]; c = p.mean(0); z_ = Z[k]; A[k] = .6; K[k] = 1; T[k, 8] = 0
    # il recinto in rovina: tratti di muro di altezza diversa, poi le torri
    for i in range(len(p)):
        a, b = p[i], p[(i+1) % len(p)]; L = float(np.hypot(*(b-a)))
        for s in range(max(1, int(L/7))):
            n_ = max(1, int(L/7)); a1, b1 = a+(b-a)*s/n_, a+(b-a)*(s+1)/n_; u = (b1-a1)/max(.1, np.hypot(*(b1-a1))); v = np.array([-u[1], u[0]])*1.1; h = 3.5+5.5*abs(math.sin((i*3+s)*1.7))
            if L > 1.5: solido([a1-v, b1-v, b1+v, a1+v], z, h, z_)
    v = p[np.argsort(-np.hypot(*(p-c).T))]; scelti = [v[0]]
    for q in v:
        if min(np.hypot(*(q-s)) for s in scelti) > 26 and len(scelti) < 4: scelti.append(q)
    for q, h, r_ in zip(scelti, (12., 16., 9., 13.), (6.5, 7.5, 6., 6.5)): torre(q+(c-q)*.10, r_, z, h, z_)
    u = np.array([math.cos(.5), math.sin(.5)]); w_ = np.array([-u[1], u[0]]); q = c+u*4+w_*6
    solido([q-u*11-w_*7, q+u*11-w_*7, q+u*11+w_*7, q-u*11+w_*7], z, 14., z_); solido([q+u*3-w_*6, q+u*11-w_*6, q+u*11+w_*6, q+u*3+w_*6], z, 20., z_)
    k = 2989; p = P[I[k]:I[k+1]].copy(); z = B[k]; c = p.mean(0); p = p[:-1] if len(p) > 4 else p; A[k] = 4.; K[k] = 1; T[k, 8] = 0
    P[I[k]:I[k+1]] = c+(p-c)*1.16; solido(c+(p-c)*1.07, z, 9., Z[k]); solido(c+(p-c), z, 15., Z[k])
    for i in range(len(p)):
        a, b = p[i], p[(i+1) % len(p)]
        for s in (.08, .31, .54, .77):
            q = c+((a+(b-a)*(s+.08))-c)*.95; solido(quadro(q, 1.2), z+15, 1.8, Z[k])
particolari()
# impronta degli edifici a 5 m, con l’altezza: serve per le ombre e per non piantarci alberi
IMP = np.zeros(SU.shape, np.float32)
for k in range(len(A)):
    p = P[I[k]:I[k+1]]; cv2.fillPoly(IMP, [np.round(np.c_[(p[:, 0]-SE)/5, (SN-p[:, 1])/5]*16).astype(np.int32)], float(A[k]), cv2.LINE_8, 4)

DENSO = cv2.GaussianBlur((cv2.resize((IMP > 0).astype(np.float32), None, fx=.1, fy=.1, interpolation=cv2.INTER_AREA)), (0, 0), 1.8)
DENSO = (np.clip(DENSO*4, 0, 1)*255).astype(np.uint8)
@njit(cache=True, fastmath=True)
def alt(H, e, n):
    x = (e+62000.)/100; y = (34000.-n)/100
    if x < 0 or y < 0 or x >= H.shape[1]-1 or y >= H.shape[0]-1: return 0.
    i = int(x); j = int(y); u = x-i; v = y-j
    u = u*u*(3-2*u)*.5+u*.5; v = v*v*(3-2*v)*.5+v*.5
    return (H[j, i]*(1-u)+H[j, i+1]*u)*(1-v)+(H[j+1, i]*(1-u)+H[j+1, i+1]*u)*v
@njit(cache=True)
def h2(i, j, k=0):
    q = (i*374761393+j*668265263+k*974634777) & 0xffffffff
    q = ((q ^ (q >> 13))*1274126177) & 0xffffffff
    q = ((q ^ (q >> 16))*2246822519) & 0xffffffff
    return ((q ^ (q >> 15)) & 0xffffff)/16777216.
@njit(cache=True)
def rum(x, y, k=0):
    i = math.floor(x); j = math.floor(y); u = x-i; v = y-j; u = u*u*(3-2*u); v = v*v*(3-2*v)
    return (h2(i, j, k)*(1-u)+h2(i+1, j, k)*u)*(1-v)+(h2(i, j+1, k)*(1-u)+h2(i+1, j+1, k)*u)*v
@njit(cache=True)
def pendio(H, e, n):
    if (e-630)**2+(n-960)**2 < 32000: return 1.                       # il colle del castello non è coltivato
    return math.hypot(alt(H, e+90, n)-alt(H, e-90, n), alt(H, e, n+90)-alt(H, e, n-90))/180
@njit(cache=True)
def campo(e, n, L=150.):
    """Il campo in cui cade un punto: seme, distanza dal bordo, direzione dei filari."""
    x = e/L+.25*math.sin(n/310.); y = n/L+.25*math.sin(e/270.); i0 = math.floor(x); j0 = math.floor(y); a = b = 9.; q = 0.; o = 0.
    for i in range(i0-1, i0+2):
        for j in range(j0-1, j0+2):
            dx = i+.15+.7*h2(i, j, 1)-x; dy = j+.15+.7*h2(i, j, 2)-y; d = max(abs(dx), abs(dy)*1.25)+.25*(abs(dx)+abs(dy))
            if d < a: b = a; a = d; q = h2(i, j, 3); o = h2(i, j, 4)
            elif d < b: b = d
    return q, (b-a)*L*.5, o
@njit(cache=True)
def loc(g, lg, lo, e, n):
    """Il suolo vicino è disegnato a 60 cm, quello lontano a 5."""
    x = int((e-lo[0])/lo[2]); y = int((lo[1]-n)/lo[2])
    if 0 <= x < lg.shape[1] and 0 <= y < lg.shape[0]: return lg[y, x]
    return pix(g, e, n, 5.)
@njit(cache=True)
def pix(g, e, n, p):
    x = int((e+15000.)/p); y = int((9000.-n)/p)
    return g[y, x] if 0 <= x < g.shape[1] and 0 <= y < g.shape[0] else 0

@njit(parallel=True, cache=True, fastmath=True)
def terreno(H, D, cam, f, cx, hor):
    ce, cn, cz, fe, fn = cam; hh, ww = D.shape
    for x in prange(ww):
        r = (x+.5-cx)/f; de = fe+fn*r; dn = fn-fe*r; ym = float(hh); d = 12.; sp = 1e9; dp = d
        while d < 62000 and ym > 0:
            z = alt(H, ce+de*d, cn+dn*d)-d*d*6.8e-8; s = hor-f*(z-cz)/d
            if s < ym:
                a = max(0, int(math.ceil(s-.5)))
                for y in range(a, int(math.ceil(ym-.5))):
                    t = 1. if sp-s < 1e-6 or sp > 1e8 else min(1., max(0., (sp-y-.5)/(sp-s)))
                    D[y, x] = 1/((1-t)/dp+t/d)
                ym = s
            sp = s; dp = d; d += max(1.5, d*.0016)

@njit(cache=True, fastmath=True)
def tri(V, D, ob, NO, UV, k, n, uv, f, cx, hor, cam):
    """Un triangolo nello spazio della camera: V = [destra, avanti, quota]."""
    if min(V[0, 1], V[1, 1], V[2, 1]) < 6: return
    hh, ww = D.shape; X = np.empty(3); Y = np.empty(3); q = np.empty(3)
    for i in range(3): q[i] = 1/V[i, 1]; X[i] = cx+f*V[i, 0]*q[i]; Y[i] = hor-f*(V[i, 2]-cam[2])*q[i]
    ar = (X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0])
    if abs(ar) < 1e-7: return
    for y in range(max(0, int(min(Y[0], Y[1], Y[2])-.5)), min(hh, int(max(Y[0], Y[1], Y[2])+1.5))):
        for x in range(max(0, int(min(X[0], X[1], X[2])-.5)), min(ww, int(max(X[0], X[1], X[2])+1.5))):
            px = x+.5; py = y+.5
            a = ((X[1]-px)*(Y[2]-py)-(X[2]-px)*(Y[1]-py))/ar; b = ((X[2]-px)*(Y[0]-py)-(X[0]-px)*(Y[2]-py))/ar; c = 1-a-b
            if a < -1e-6 or b < -1e-6 or c < -1e-6: continue
            w = a*q[0]+b*q[1]+c*q[2]; d = 1/w
            if d < D[y, x]:
                D[y, x] = d; ob[y, x] = k; NO[y, x, 0] = n[0]; NO[y, x, 1] = n[1]; NO[y, x, 2] = n[2]
                UV[y, x, 0] = (a*q[0]*uv[0, 0]+b*q[1]*uv[1, 0]+c*q[2]*uv[2, 0])*d; UV[y, x, 1] = (a*q[0]*uv[0, 1]+b*q[1]*uv[1, 1]+c*q[2]*uv[2, 1])*d
@njit(cache=True, fastmath=True)
def piano(p, z, D, ob, NO, UV, k, f, cx, hor, cam):
    """Un tetto piano: la distanza di ogni riga è esatta."""
    hh, ww = D.shape; m = len(p); X = np.empty(m); Y = np.empty(m)
    for i in range(m):
        if p[i, 1] < 6: return
        X[i] = cx+f*p[i, 0]/p[i, 1]; Y[i] = hor-f*(z-cam[2])/p[i, 1]
    xs = np.empty(m)
    for y in range(max(0, int(Y.min()-.5)), min(hh, int(Y.max()+1.5))):
        c = 0; py = y+.5
        for i in range(m):
            j = (i+1) % m
            if (Y[i] > py) != (Y[j] > py): xs[c] = X[i]+(py-Y[i])/(Y[j]-Y[i])*(X[j]-X[i]); c += 1
        if c < 2: continue
        s = np.sort(xs[:c]); d = f*(cam[2]-z)/(py-hor) if py != hor else 1e9
        if d < 0: continue
        for i in range(0, c-1, 2):
            for x in range(max(0, int(math.ceil(s[i]-.5))), min(ww, int(math.floor(s[i+1]-.5))+1)):
                if d < D[y, x]+.02:
                    D[y, x] = d; ob[y, x] = k; NO[y, x, 0] = 0; NO[y, x, 1] = 0; NO[y, x, 2] = 1; UV[y, x, 0] = -1; UV[y, x, 1] = 0

@njit(cache=True, fastmath=True)
def edifici(P, I, A, B, T, D, ob, NO, UV, f, cx, hor, cam, lontano):
    ce, cn, cz, fe, fn = cam; V = np.empty((3, 3)); uv = np.empty((3, 2)); n = np.empty(3); hh, ww = D.shape
    for k in range(len(A)):
        a, b = I[k], I[k+1]; m = b-a; e0 = P[a, 0]-ce; n0 = P[a, 1]-cn; d0 = e0*fe+n0*fn; r0 = e0*fn-n0*fe
        if d0 < 8 or d0 > lontano or abs(r0*f/d0) > ww*.62+60*f/d0: continue
        c = np.empty((m, 2))
        for i in range(m): e = P[a+i, 0]-ce; q = P[a+i, 1]-cn; c[i, 0] = e*fn-q*fe; c[i, 1] = e*fe+q*fn
        z0 = B[k]-2.5-d0*d0*6.8e-8; z1 = B[k]+A[k]-d0*d0*6.8e-8; u = 0.
        for i in range(m):
            j = (i+1) % m; e = P[a+j, 0]-P[a+i, 0]; q = P[a+j, 1]-P[a+i, 1]; L = math.hypot(e, q)
            if L < .05: continue
            n[0] = q/L; n[1] = -e/L; n[2] = 0
            if n[0]*(P[a+i, 0]-ce)+n[1]*(P[a+i, 1]-cn) > 0: continue
            for t in range(2):
                g = ((i, z0, 0., -2.5), (j, z0, L, -2.5), (j, z1, L, A[k])) if t == 0 else ((i, z0, 0., -2.5), (j, z1, L, A[k]), (i, z1, 0., A[k]))
                for s in range(3): V[s, 0] = c[g[s][0], 0]; V[s, 1] = c[g[s][0], 1]; V[s, 2] = g[s][1]; uv[s, 0] = g[s][2]; uv[s, 1] = g[s][3]
                tri(V, D, ob, NO, UV, k, n, uv, f, cx, hor, cam)
        if T[k, 8] < .5: piano(c, z1, D, ob, NO, UV, k, f, cx, hor, cam); continue
        # tetto a falde sul rettangolo che contiene la casa, con un po’ di gronda
        R = np.empty((4, 2)); mx = T[k, 0:8:2].mean(); my = T[k, 1:8:2].mean()
        for i in range(4):
            x = T[k, 2*i]-mx; y = T[k, 2*i+1]-my; g_ = 1+.9/max(3., math.hypot(x, y)); R[i, 0] = mx+x*g_; R[i, 1] = my+y*g_
        l1 = math.hypot(R[1, 0]-R[0, 0], R[1, 1]-R[0, 1]); l2 = math.hypot(R[2, 0]-R[1, 0], R[2, 1]-R[1, 1])
        if l1 < l2:
            R0 = R[0].copy(); R[0] = R[1]; R[1] = R[2]; R[2] = R[3]; R[3] = R0; l1, l2 = l2, l1
        col = min(l2*.27, 4.); f_ = min(.5*l2/l1, .42) if h2(k, 5) < .55 else 0.
        c1 = (R[0]+R[3])/2; c2 = (R[1]+R[2])/2; s1 = c1+(c2-c1)*f_; s2 = c2+(c1-c2)*f_; zz = z1-.15
        Q = np.array([[R[0, 0], R[0, 1], zz], [R[1, 0], R[1, 1], zz], [R[2, 0], R[2, 1], zz], [R[3, 0], R[3, 1], zz], [s1[0], s1[1], zz+col], [s2[0], s2[1], zz+col]])
        for g in ((0, 1, 5), (0, 5, 4), (2, 3, 4), (2, 4, 5), (1, 2, 5), (3, 0, 4)):
            p0, p1, p2 = Q[g[0]], Q[g[1]], Q[g[2]]; v = np.cross(p1-p0, p2-p0); L = math.sqrt((v*v).sum())
            if L < 1e-6: continue
            v = v/L
            if v[2] < 0: v = -v
            n[:] = v
            for s in range(3):
                q = Q[g[s]]; e = q[0]-ce; o = q[1]-cn; V[s, 0] = e*fn-o*fe; V[s, 1] = e*fe+o*fn; V[s, 2] = q[2]; uv[s, 0] = -2; uv[s, 1] = q[2]-zz
            tri(V, D, ob, NO, UV, k, n, uv, f, cx, hor, cam)

@njit(cache=True, fastmath=True)
def alberi(H, SU, ST, LS, LT, lo, DE, IMP, D, ob, NO, f, cx, hor, cam, raggio, fitto):
    """Alberi disegnati: filari nei campi, macchie nel verde. Le posizioni sono illustrative, il terreno no."""
    ce, cn, cz, fe, fn = cam; hh, ww = D.shape; q = 11.; g = int(raggio*1.25/q)+1; i0 = int(ce//q); j0 = int(cn//q); tot = 0
    for j in range(j0-g, j0+g):
        for i in range(i0-g, i0+g):
            e = (i+.5)*q; n = (j+.5)*q; de = e-ce; dn = n-cn; d = de*fe+dn*fn; r = de*fn-dn*fe
            if d < 25 or d > raggio or not -40 < cx+f*r/d < ww+40: continue
            u = h2(i, j, 11); s = loc(SU, LS, lo, e, n); quota = alt(H, e, n); cip = False
            if s in (3, 4, 5, 6, 7, 8, 9) or (e+6200)**2/3.2+(n+7620)**2*9 < 900000: continue
            c, bordo, o = campo(e, n); R = 2.2+2.4*h2(i, j, 12); jt = 4.5
            if s == 1: ok = u < .62
            elif s == 2: ok = u < .1; cip = h2(i, j, 13) < .35
            elif quota > 330 or pendio(H, e, n) > .17: ok = u < .5+.3*rum(e/220, n/220, 5); R *= 1.25 if quota > 330 else 1.
            elif pix(DE, e, n, 50.) > 118: ok = u < .3; cip = h2(i, j, 13) < .1
            elif c < .42: ok = u < .93 and bordo > 7; jt = 1.2; R = 2.6+.9*h2(i, j, 12)
            else: ok = bordo < 8 and u < .55; cip = h2(i//9, j//9, 13) < .12
            if not ok: continue
            e += (h2(i, j, 14)-.5)*2*jt; n += (h2(i, j, 15)-.5)*2*jt
            if loc(ST, LT, lo, e, n) > 0 or pix(IMP, e, n, 5.) > 0 or pix(IMP, e+4, n, 5.) > 0 or pix(IMP, e, n+4, 5.) > 0: continue
            de = e-ce; dn = n-cn; d = de*fe+dn*fn; r = de*fn-dn*fe; z = alt(H, e, n)-d*d*6.8e-8
            a, b, zc = (R*.42, R*2.1, z+R*2.) if cip else (R, R*.86, z+R*1.15)
            X = cx+f*r/d; Y = hor-f*(zc-cz)/d; ax = a*f/d; by = b*f/d
            if by < .8: continue
            tot += 1
            for y in range(max(0, int(Y-by)), min(hh, int(Y+by)+2)):
                for x in range(max(0, int(X-ax)-1), min(ww, int(X+ax)+2)):
                    u1 = (x+.5-X)/ax; v1 = (Y-y-.5)/by
                    if cip: u1 /= max(.12, min(1., 1.05-(v1+1)*.5))
                    m = u1*u1+v1*v1; m *= 1+.35*(h2(int(x*.6), int(y*.6), i & 255)-.5)*(by > 4)
                    if m > 1: continue
                    dd = d-a*math.sqrt(1-m)*.6
                    if dd < D[y, x]: D[y, x] = dd; ob[y, x] = -3 if cip else -2; NO[y, x, 0] = u1; NO[y, x, 1] = v1; NO[y, x, 2] = u
    return tot

@njit(cache=True, fastmath=True)
def mix(a, b, t):
    return (a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t)
@njit(cache=True, fastmath=True)
def per(a, k):
    return (a[0]*k, a[1]*k, a[2]*k)
@njit(cache=True, fastmath=True)
def cielo(az, el):
    """Lo stesso momento per tutte le zone: a ponente l’ultima luce, a levante è notte."""
    t = min(1., max(0., el/.24)); c = mix((.075, .27, .30), (.018, .135, .165), t**.6)
    q = ((az-242+540) % 360)-180; g = math.exp(-(q/52.)**2); l = math.exp(-max(0., el)/.045); m = math.exp(-max(0., el)/.11)
    e = max(0., el); c = mix(c, (.30, .25, .33), g*math.exp(-(e/.17)**2)*.70); c = mix(c, (.80, .37, .28), g*math.exp(-(e/.078)**2)*.84)
    return mix(c, (.98, .64, .32), g*math.exp(-(e/.034)**1.3)*.92)

@njit(parallel=True, cache=True, fastmath=True)
def colora(H, SU, ST, LS, LT, lo, DE, IMP, M, D, ob, NO, UV, A, Z, KI, zona, f, cx, hor, cam, az, luce, C, foschia, mira):
    ce, cn, cz, fe, fn = cam; hh, ww = D.shape; lx, ly, lz = luce; ll = math.hypot(lx, ly); ta = lz/ll; ux = lx/ll; uy = ly/ll
    for y in prange(hh):
        for x in range(ww):
            r = (x+.5-cx)/f; d = D[y, x]; a = az+math.degrees(math.atan(r)); el = (hor-y-.5)/f
            if d > 1e8:
                c = cielo(a, el); C[y, x, 0] = c[0]; C[y, x, 1] = c[1]; C[y, x, 2] = c[2]; continue
            e = ce+d*(fe+fn*r); n = cn+d*(fn-fe*r); z = cz+(hor-y-.5)/f*d+d*d*6.8e-8; k = ob[y, x]; px = d/f
            lume = .30+.70*math.exp(-(math.hypot(e-mira[0], n-mira[1])/mira[2])**2); dentro = pix(M, e, n, 10.)/255.
            if k >= 0: dentro = 1. if Z[k] == zona and zona > 0 else 0.
            s = loc(SU, LS, lo, e, n); st = loc(ST, LT, lo, e, n)
            if k == -1 and (s == 3 or ((d > 9000 or e < -14900) and alt(H, e, n) < .3)):
                b = cielo(a, .012+.05*min(1., (y-hor)/(hh-hor))); c = mix(b, (.02, .16, .20), .74+.2*min(1., (y-hor)/(.6*(hh-hor))))
                q = ((a-242+540) % 360)-180; o = rum(x/90., (y-hor)**.62*2.1, 3); o2 = rum(x/28., (y-hor)**.62*3.3, 4)
                g = math.exp(-(q/(3.+5*o))**2)
                if o2 > .50: c = mix(c, (1., .76, .42), g*.85)
                if o > .72: c = mix(c, (.10, .33, .37), .35)
                C[y, x, 0] = c[0]; C[y, x, 1] = c[1]; C[y, x, 2] = c[2]; continue
            # ombra portata
            om = 1.; q = 4.; z0 = z+.4
            if d < 6000:
                while q < 130:
                    ee = e+ux*q; nn = n+uy*q; hb = pix(IMP, ee, nn, 5.)
                    if hb > 0 and alt(H, ee, nn)+hb > z0+ta*q+.3 and not (k >= 0 and q < 7): om = 0.; break
                    q += 4.
            if k == -2 or k == -3:                                   # albero
                l = max(0., -.55*NO[y, x, 0]+.75*NO[y, x, 1]+.25); l += .5*(rum(x*2.2/max(1.5, 40/px*.02), y*2.2/max(1.5, 40/px*.02), 8)-.5)*(px < .6); l = 0. if l < .42 else .55 if l < .78 else 1.
                v = mix((.10, .20, .15), (.45, .47, .20), l*(.3+.7*om)*(.75+.5*NO[y, x, 2]))
                w = mix((.018, .105, .125), (.055, .19, .20), l)
            elif k >= 0:
                nx, ny, nz = NO[y, x]; l = max(0., nx*lx+ny*ly+nz*lz); u = UV[y, x, 0]; vv = UV[y, x, 1]
                if u < -1.5:                                         # falda
                    l = l*om; t = .34+.90*l; v = (.80*t+.05, .39*t+.02, .20*t+.03); w = per((.115, .225, .245), .6+.6*l)
                    if px < .35 and (vv*2.2) % 1. < .22: v = per(v, .86)
                elif u < -.5:                                        # tetto piano
                    l = l*om; t = .42+.75*l; g = h2(k, 2, 7); v = mix((.80*t, .62*t, .42*t), (.70*t, .60*t, .50*t), g); w = per((.12, .245, .265), .6+.55*l)
                else:                                                # muro
                    g = h2(k, 3, 7); base = (.95, .76, .50) if KI[k] else (.97, .80, .55) if g < .45 else (.93, .66, .39) if g < .7 else (.90, .58, .42) if g < .82 else (.97, .88, .70)
                    l = l*(.25+.75*om); t = 1. if l > .45 else .82 if l > .2 else .5
                    v = mix(per(base, t), (.13, .22, .26), .0 if t > .9 else .12 if t > .6 else .38); w = (.105, .235, .26) if t > .6 else (.045, .145, .17)
                    pi = 3.1; fp = math.floor(vv/pi); fh = vv-fp*pi; cu = math.floor(u/3.4); fu = u-cu*3.4
                    if KI[k] == 0 and vv > 0 and vv < A[k]-.4 and 1.1 < fu < 2.35 and .85 < fh < 2.45 and px < 1.6:
                        acc = h2(int(cu), int(fp)*7+k, 9); m = min(1., 1.7-px)
                        if acc < (.42 if dentro > .5 else .10): v = mix(v, (1., .84, .45), m); w = mix(w, (.95, .68, .33), m*.85)
                        else: v = mix(v, (.16, .27, .29), m*.8); w = mix(w, (.03, .11, .13), m)
            else:                                                    # terreno
                p = max(8., px*2); gx = (alt(H, e+p, n)-alt(H, e-p, n))/(2*p); gy = (alt(H, e, n+p)-alt(H, e, n-p))/(2*p); L = math.sqrt(1+gx*gx+gy*gy)
                l = max(0., (-gx*lx-gy*ly+lz)/L)/lz; l = .62+.38*min(1.6, l); quota = z
                bosco = quota > 330 or pendio(H, e, n) > .17; orto = pix(DE, e, n, 50.) > 118; cc, bordo, o = campo(e, n); al = o*math.pi; fil = e*math.cos(al)+n*math.sin(al)
                if s == 1 or (bosco and s == 0): v = (.27, .35, .19) if s == 1 else (.25, .33, .18); v = per(v, .8+.4*rum(e/60, n/60, 6))
                elif s == 2: v = (.60, .49, .31)
                elif s == 5: v = (.93, .77, .50)
                elif s == 6: v = (.86, .74, .52)
                elif s == 4: v = (.17, .27, .25)
                elif s == 7: v = (.36, .38, .38)
                elif s == 8: v = (.96, .93, .82)
                elif s == 9: v = (.36, .50, .22) if (.447*e+.894*n) % 14. < 7. else (.42, .56, .25)
                elif orto: v = (.50, .46, .25) if cc < .5 else (.58, .50, .29); v = per(v, .88+.24*rum(e/22, n/22, 6))
                elif cc < .42: v = (.53, .47, .22) if o < .6 else (.63, .47, .24)
                elif cc < .62: v = (.76, .52, .25)
                elif cc < .80: v = (.40, .43, .20)
                elif cc < .92: v = (.60, .36, .19)
                else: v = (.83, .66, .33)
                if s == 0 and not bosco and not orto:
                    if cc >= .42 and px < 2.2 and (fil % 7.) < 1.7: v = per(v, 1-.16*min(1., 2.2-px))
                    if bordo < 2.2+px and px < 5: v = mix(v, (.20, .27, .16), .55)
                w = (.052, .175, .195) if s in (2, 6) else (.09, .20, .22) if s == 7 else (.30, .38, .38) if s == 8 else (.040, .150, .168)
                if s == 5: w = (.13, .27, .28)
                if s == 0: w = per(w, .86+.32*cc)
                if s == 4: w = (.06, .24, .28)
                w = per(w, l)
                if st > 0 and px < 14:
                    if st >= 4 and st < 5: v = (.33, .33, .33); w = (.075, .20, .22)
                    elif st == 5: v = (.30, .27, .25)
                    elif st == 1: v = mix(v, (.86, .72, .47), .6)
                    else: v = (.80, .68, .47) if st == 2 else (.70, .60, .43); w = (.07, .205, .225)
                v = per(v, l*(1. if om > .5 else .58)); w = per(w, 1. if om > .5 else .75)
                if om < .5: v = mix(v, (.10, .20, .24), .25)
            c = mix(w, v, dentro*lume)
            h_ = cielo(a, .02); t = 1-math.exp(-(d/foschia)**1.25); c = mix(c, mix((.05, .20, .225), h_, .42), t*.92)
            C[y, x, 0] = c[0]; C[y, x, 1] = c[1]; C[y, x, 2] = c[2]

def luci(C, D, cam, f, cx, hor, k, punti, forza, raggio, colore):
    """Lampioni e finestre lontane: un punto e il suo alone."""
    ce, cn, cz, fe, fn = cam; hh, ww = D.shape; L = np.zeros((hh, ww), np.float32); de = punti[:, 0]-ce; dn = punti[:, 1]-cn; d = de*fe+dn*fn; r = de*fn-dn*fe
    ok = d > 30; d = np.where(ok, d, 1); X = cx+f*r/d; Y = hor-f*(punti[:, 2]-cz-d*d*6.8e-8)/d
    ok &= (X > 2) & (X < ww-3) & (Y > 2) & (Y < hh-3)
    for x, y, q in zip(X[ok], Y[ok], d[ok]):
        if D[int(y), int(x)] < q-9: continue
        cv2.circle(L, (int(x*16), int(y*16)), int(max(.75, min(2.6, raggio*f/q))*16*k/2), float(min(1, .55+500/q)), -1, cv2.LINE_AA, 4)
    al = cv2.GaussianBlur(L, (0, 0), 3.2*k)*1.5+cv2.GaussianBlur(L, (0, 0), 9*k)*1.6
    c = np.array(colore, np.float32); return C*(1-np.clip(L, 0, 1)[..., None])+np.clip(L, 0, 1)[..., None]*c+np.clip(al, 0, 1)[..., None]*c*np.array([.95, .72, .40])*forza

def lampioni(passo, tipi):
    q = []
    for g, p, t in vie:
        if g not in tipi: continue
        L = np.hypot(*np.diff(p, axis=0).T); s = np.r_[0, np.cumsum(L)]
        for v in np.arange(passo/2, s[-1], passo): q.append((np.interp(v, s, p[:, 0]), np.interp(v, s, p[:, 1])))
    q = np.array(q); return np.c_[q, [alt(H, *v)+7 for v in q]]
LAMP = lampioni(38, (2, 3)); STRADE4 = lampioni(26, (4,))

STADIO = np.array([-935., -541.]); SU_, SV_ = np.array([.447, .894]), np.array([.894, -.447])
def rett(c, a, b): return np.array([c+SU_*x*a+SV_*y*b for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1))])
FARI = np.array([STADIO+SU_*x*58+SV_*y*37 for x in (-1, 1) for y in (-1, 1)])
def vicino(e, n, lato=3000, p=.6):
    q = int(lato/p); lo = (e-lato/2, n+lato/2, p); fx, fy = (lambda x: (x-lo[0])/p), (lambda y: (lo[1]-y)/p); s = np.zeros((q, q), np.uint8); t = np.zeros((q, q), np.uint8)
    DT.riempi(s, DT.da_ctx(DT.ctx["urban"]), 2, fx, fy); DT.riempi(s, DT.da_ctx(DT.ctx["green"]), 1, fx, fy)
    for c, v in (("g", 1), ("s", 6), ("p", 6)): DT.riempi(s, [DT.capovolgi(f[2]) for f in DT.citta if f[0] == c and len(f[2]) > 2], v, fx, fy)
    m = np.zeros((q, q), np.uint8); DT.riempi(m, [DT.mare_v], 1, fx, fy); d = np.where(m == 0, cv2.distanceTransform(1-m, cv2.DIST_L2, 5)*p, 0) if m.any() else np.full((q, q), 1e6); s[(d < 48) & (m == 0)] = 5
    def segna(g, linee, v, largo):
        for a in linee: cv2.polylines(g, [np.round(np.c_[fx(a[:, 0]), fy(a[:, 1])]*16).astype(np.int32)], False, v, max(1, round(largo/p)), cv2.LINE_8, 4)
    segna(s, DT.fiumi, 4, 3.4); s[m == 1] = 3; DT.riempi(s, [DT.capovolgi(f[2]) for f in DT.citta if f[0] == "lake"], 4, fx, fy)
    DT.riempi(s, [rett(STADIO, 58, 37)], 6, fx, fy); DT.riempi(s, [rett(STADIO, 53, 32.5)], 9, fx, fy)
    giro = np.linspace(0, 2*np.pi, 40); segna(s, [rett(STADIO, 50, 30), np.array([STADIO-SV_*30, STADIO+SV_*30]), STADIO+9.1*np.c_[np.cos(giro), np.sin(giro)], rett(STADIO+SU_*42, 8, 20), rett(STADIO-SU_*42, 8, 20)], 8, .7)
    a, b = DT.pista; segna(s, [DT.pista], 7, 45); u = (b-a)/np.hypot(*(b-a)); L = np.hypot(*(b-a))
    segna(s, [np.array([a+u*x, a+u*(x+32)]) for x in np.arange(80, L-80, 64)], 8, 2.5)
    v = np.array([-u[1], u[0]])
    for x0 in (22, L-52): segna(s, [np.array([a+u*x0+v*w_, a+u*(x0+30)+v*w_]) for w_ in (-17, -12, -7, 7, 12, 17)], 8, 2.6)
    LA = {"track": 2.5, "path": 1.6, "footway": 1.6, "steps": 2, "service": 4, "cycleway": 2, "residential": 6, "living_street": 5, "unclassified": 5, "tertiary": 7, "secondary": 8, "primary": 9, "trunk": 10, "motorway": 12}
    for g in (1, 2, 3, 4):
        for q_, a_, tipo in DT.vie:
            if q_ == g: segna(t, [a_], g, LA.get(tipo, 5))
    segna(t, DT.rotaie, 5, 3.2); t[m == 1] = 0
    return s, t, lo

def scena(zid, verso, mira=None, dist=1500, quota=260, lume=1500., campo_=42, cx=.58, orizz=None, riga=.64, foschia=11000, raggio=5200., w=1200, h=504, k=2):
    zona = ids.index(zid)+1 if zid in ids else 0                      # 0: nessuna zona accesa, tutta la città di notte
    if mira is None:
        q = P[I[:-1][Z == zona]]; mira = q[np.argmax([np.exp(-((q-v)**2).sum(1)/(2*170**2)).sum() for v in q])]
    W, Hh = w*k, h*k; az = verso; fe, fn = math.sin(math.radians(az)), math.cos(math.radians(az)); ce, cn = mira[0]-fe*dist, mira[1]-fn*dist
    cz = alt(H, *mira)+quota; cz = max(cz, alt(H, ce, cn)+35); cam = (ce, cn, cz, fe, fn); f = W/2/math.tan(math.radians(campo_/2)); hor = Hh*orizz if orizz else np.clip(Hh*riga-f*(cz-alt(H, *mira))/dist, Hh*.07, Hh*.40); cX = W*cx
    D = np.full((Hh, W), 1e9); ob = np.full((Hh, W), -1, np.int32); NO = np.zeros((Hh, W, 3), np.float32); UV = np.zeros((Hh, W, 2), np.float32)
    LS, LT, lo = vicino(ce+fe*1300, cn+fn*1300)
    terreno(H, D, cam, f, cX, hor); edifici(P.astype(float), I, A.astype(float), B.astype(float), T.astype(float), D, ob, NO, UV, f, cX, hor, cam, 14000.)
    alberi(H, SU, ST, LS, LT, lo, DENSO, IMP, D, ob, NO, f, cX, hor, cam, raggio, 1.)
    M = np.where((ZO == zona) & (zona > 0), 255, 0).astype(np.uint8); M = cv2.GaussianBlur(M, (0, 0), 2.2)
    la, le = math.radians(az-128), math.radians(33); luce = (math.sin(la)*math.cos(le), math.cos(la)*math.cos(le), math.sin(le)); C = np.zeros((Hh, W, 3), np.float32)
    colora(H, SU, ST, LS, LT, lo, DENSO, IMP, M, D, ob, NO, UV, A.astype(float), Z, K, zona, f, cX, hor, cam, az, luce, C, float(foschia), (float(mira[0]), float(mira[1]), float(lume)))
    # contorni a inchiostro
    df = np.zeros((Hh, W), bool)
    for dy, dx in ((0, 1), (1, 0)):
        o2 = np.roll(ob, (-dy, -dx), (0, 1)); d2 = np.roll(D, (-dy, -dx), (0, 1)); q = (ob != o2) & ((ob >= 0) | (o2 >= 0)) & (np.minimum(D, d2) < 5000); df |= q
    n2 = np.roll(NO[..., 2], -1, 0); df |= (ob >= 0) & (ob == np.roll(ob, -1, 0)) & (abs(n2-NO[..., 2]) > .5)
    ink = cv2.GaussianBlur(cv2.dilate(df.astype(np.float32), np.ones((2, 2))), (0, 0), .7)*np.clip(1.25-np.where(D < 1e8, D, 1e4)/3200, 0, .8); C = C*(1-ink[..., None])+ink[..., None]*np.array([.035, .11, .13], np.float32)
    zl = ZO[np.clip(((SN-LAMP[:, 1])/10).astype(int), 0, ZO.shape[0]-1), np.clip(((LAMP[:, 0]-SE)/10).astype(int), 0, ZO.shape[1]-1)]; s = (zl == zona) & (zona > 0)
    r = np.array([h2(int(v[0]), int(v[1]), 21) for v in LAMP])
    C = luci(C, D, cam, f, cX, hor, k, LAMP[~s & (r < (.9 if zona == 0 else .5))], .75 if zona == 0 else .22, 2.3 if zona == 0 else 1., (1, .80, .46) if zona == 0 else (.93, .62, .30)); C = luci(C, D, cam, f, cX, hor, k, LAMP[s], .42, 1.3, (1, .86, .52)); C = luci(C, D, cam, f, cX, hor, k, STRADE4, .30, 1.0, (1, .72, .40))
    C = luci(C, D, cam, f, cX, hor, k, np.c_[FARI, [alt(H, *v)+26 for v in FARI]], .7 if zid == 'razionale' else .2, 2.4, (1, .95, .74))
    return finisci(C, D, az, f, cX, hor, w, h, k)

def finisci(C, D, az, f, cX, hor, w, h, k):
    rng = np.random.default_rng(3); Hh, W = D.shape; cie = D > 1e8
    for _ in range(46):                                               # stelle, sopra la luce dell’orizzonte
        x, y = rng.random()*W, rng.random()**1.4*hor*.86
        if cie[int(y), int(x)]: cv2.circle(C, (int(x*16), int(y*16)), int((.7+1.1*rng.random()**3)*16*k/2), (.86, .86, .70), -1, cv2.LINE_AA, 4)
    a = ((74-az+540) % 360)-180
    if abs(a) < 60:                                                   # la luna sorge a levante
        x, y, r = cX+f*math.tan(math.radians(a)), hor-f*.036, 13*k
        if 0 < x < W:
            L = np.zeros((Hh, W), np.float32); cv2.circle(L, (int(x), int(y)), int(r), 1., -1, cv2.LINE_AA); L *= cie; al = cv2.GaussianBlur(L, (0, 0), 30*k)*1.6*cie
            C = C*(1-L[..., None])+L[..., None]*np.array([.98, .86, .58], np.float32)+al[..., None]*np.array([.42, .36, .22], np.float32)
    im = cv2.resize(np.clip(C, 0, 1).astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)
    g = rng.standard_normal((h, w)).astype(np.float32); g = cv2.GaussianBlur(g, (0, 0), .55)*1.6; q = cv2.GaussianBlur(rng.standard_normal((h, w)).astype(np.float32), (0, 0), sigmaX=5, sigmaY=.6)*2.2
    im = im*(1+.034*g+.026*q)[..., None]+(.006*g)[..., None]
    return (np.clip(im, 0, 1)*255).round().astype(np.uint8)
def salva(im, nome): cv2.imwrite(nome, im[..., ::-1])
