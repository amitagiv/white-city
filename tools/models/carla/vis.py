# which triangles can be seen: id-buffer rasteriser (numba) with orthographic views from outside and cube views from inside the cabin
import numpy as np
from numba import njit
@njit(cache=True, fastmath=True)
def rast(X, Y, Z, W, h, persp, near):
    buf = np.full((h, W), 1e9, np.float32); ids = np.full((h, W), -1, np.int32)
    for t in range(X.shape[0]):
        a0, a1, a2 = X[t]; b0, b1, b2 = Y[t]; z0, z1, z2 = Z[t]
        if persp:
            if z0 < near or z1 < near or z2 < near: continue
            f = W / 2; a0 = a0 / z0 * f + f; a1 = a1 / z1 * f + f; a2 = a2 / z2 * f + f; b0 = b0 / z0 * f + f; b1 = b1 / z1 * f + f; b2 = b2 / z2 * f + f; z0 = -1 / z0; z1 = -1 / z1; z2 = -1 / z2
        x0 = max(0, int(np.floor(min(a0, a1, a2)))); x1 = min(W - 1, int(np.ceil(max(a0, a1, a2)))); y0 = max(0, int(np.floor(min(b0, b1, b2)))); y1 = min(h - 1, int(np.ceil(max(b0, b1, b2))))
        if x0 > x1 or y0 > y1: continue
        d = (a1 - a0) * (b2 - b0) - (a2 - a0) * (b1 - b0)
        if abs(d) < 1e-9: continue
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                px = x + .5; py = y + .5; u = ((px - a0) * (b2 - b0) - (a2 - a0) * (py - b0)) / d; v = ((a1 - a0) * (py - b0) - (px - a0) * (b1 - b0)) / d
                e = -.02
                if u < e or v < e or u + v > 1 - e: continue
                z = z0 + u * (z1 - z0) + v * (z2 - z0)
                if z < buf[y, x]: buf[y, x] = z; ids[y, x] = t
    return ids
def outside(P, T, res=1000):
    """triangles seen from around the car"""
    seen = np.zeros(len(T), np.int32); c = (P.min(0) + P.max(0)) / 2; R = np.linalg.norm(P - c, axis=1).max() * 1.01; Q = P - c
    for el in (-.12, .12, .45, .9, 1.45):
        for az in np.arange(0, 2 * np.pi, np.pi / (8 if el < .8 else 4)):
            f = -np.array([np.cos(el) * np.sin(az + .13), np.sin(el), np.cos(el) * np.cos(az + .13)]); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); s = res / (2 * R)
            i = rast((Q @ r * s + res / 2)[T], (Q @ u * s + res / 2)[T], (Q @ f)[T], res, res, False, 0.); i = i[i >= 0]; seen += np.bincount(i, minlength=len(T)).astype(np.int32)
    return seen
def inside(P, T, cams, res=640):
    seen = np.zeros(len(T), np.int32)
    for c in cams:
        Q = P - np.asarray(c)
        for f, u in (((0, 0, 1), (0, 1, 0)), ((0, 0, -1), (0, 1, 0)), ((1, 0, 0), (0, 1, 0)), ((-1, 0, 0), (0, 1, 0)), ((0, 1, 0), (0, 0, 1)), ((0, -1, 0), (0, 0, 1))):
            r = np.cross(f, u); i = rast((Q @ r)[T], (Q @ np.array(u, float))[T], (Q @ np.array(f, float))[T], res, res, True, .02); i = i[i >= 0]; seen += np.bincount(i, minlength=len(T)).astype(np.int32)
    return seen
def grow(P, T, m, n=1):
    """add the neighbours of marked triangles"""
    _, inv = np.unique(np.round(P * 5000).astype(np.int64), axis=0, return_inverse=True); t = inv.reshape(-1)[T]
    for _ in range(n): v = np.zeros(t.max() + 1, bool); v[t[m].reshape(-1)] = True; m = m | (v[t].sum(1) >= 2)
    return m
