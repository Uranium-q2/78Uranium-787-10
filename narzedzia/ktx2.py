"""Zapis wlasnych tekstur do KTX2 tak, jak czyta je MSFS 2024 (uklad naglowka z gotowych dodatkow, bez fspackagetool).
zapisz(plik, obraz, rodzaj): rodzaj = albd (BC7), comp (BC1; R cien, G szorstkosc, B metal), norm (BC5 SNORM; R, G = x, y, zielony w dol)."""
import struct, time, json, os, numpy as np
from concurrent.futures import ThreadPoolExecutor
W4 = np.array([0, 4, 9, 13, 17, 21, 26, 30, 34, 38, 43, 47, 51, 55, 60, 64])
def _bloki(a):  # H,W,C -> N,16,C
    h, w, c = a.shape; H, W = -(-h // 4) * 4, -(-w // 4) * 4
    if (H, W) != (h, w): a = np.pad(a, ((0, H - h), (0, W - w), (0, 0)), 'edge')
    return a.reshape(H // 4, 4, W // 4, 4, c).swapaxes(1, 2).reshape(-1, 16, c)
def _os(b):  # poczatek i koniec odcinka barw w bloku
    m = b.mean(1, keepdims=True); d = b - m; k = np.einsum('nij,nik->njk', d, d); v = d[np.arange(len(b)), np.abs(d).sum(2).argmax(1)] + 1e-6
    for _ in range(6): v = np.einsum('njk,nk->nj', k, v) + 1e-9 * v; v /= np.linalg.norm(v, axis=1, keepdims=True) + 1e-12
    t = np.einsum('nij,nj->ni', d, v); return m[:, 0] + v * t.min(1)[:, None], m[:, 0] + v * t.max(1)[:, None]
def bc7(a):  # tryb 6: jeden odcinek RGBA, 16 stopni
    B = _bloki(a.astype(np.float32)); out = []
    for s in range(0, len(B), 65536):
        b = B[s:s + 65536]; n = len(b); e0, e1 = _os(b); K = []
        for e in (e0, e1):
            naj = None
            for p in (0, 1):
                q = np.clip(np.round((e - p) / 2), 0, 127).astype(np.int64); er = ((q * 2 + p - e) ** 2).sum(1)
                naj = (q, np.full(n, p), er) if naj is None else (np.where((er < naj[2])[:, None], q, naj[0]), np.where(er < naj[2], p, naj[1]), np.minimum(er, naj[2]))
            K.append(naj[:2])
        (q0, p0), (q1, p1) = K; c0, c1 = q0 * 2 + p0[:, None], q1 * 2 + p1[:, None]; d = (c1 - c0).astype(np.float32); t = np.einsum('nij,nj->ni', b - c0[:, None], d) / np.maximum((d * d).sum(1), 1)[:, None] * 64
        ix = np.abs(t[..., None] - W4).argmin(2); z = ix[:, 0] > 7  # pierwszy wskaznik ma 3 bity
        ix[z] = 15 - ix[z]; q0[z], q1[z] = q1[z].copy(), q0[z].copy(); p0[z], p1[z] = p1[z].copy(), p0[z].copy()
        lo = np.full(n, 64, np.uint64); poz = 7
        for k in range(4):
            for q in (q0, q1): lo |= q[:, k].astype(np.uint64) << np.uint64(poz); poz += 7
        lo |= p0.astype(np.uint64) << np.uint64(63); hi = p1.astype(np.uint64) | ix[:, 0].astype(np.uint64) << np.uint64(1)
        for i in range(1, 16): hi |= ix[:, i].astype(np.uint64) << np.uint64(4 * i)
        out.append(np.stack([lo, hi], 1).astype('<u8').tobytes())
    return b''.join(out)
def bc1(a):
    b = _bloki(a[..., :3].astype(np.float32)); e0, e1 = _os(b); M = np.array([31, 63, 31]) / 255
    q = [np.clip(np.round(e * M), 0, [31, 63, 31]).astype(np.int64) for e in (e1, e0)]; k = [x[:, 0] << 11 | x[:, 1] << 5 | x[:, 2] for x in q]
    z = k[0] < k[1]; k0, k1 = np.where(z, k[1], k[0]), np.where(z, k[0], k[1]); r = lambda x: np.stack([(x >> 11) / 31, (x >> 5 & 63) / 63, (x & 31) / 31], 1) * 255
    A, B = r(k0), r(k1); pal = np.stack([A, B, (2 * A + B) / 3, (A + 2 * B) / 3], 1); ix = ((b[:, :, None] - pal[:, None]) ** 2).sum(3).argmin(2); ix[k0 == k1] = 0
    w = np.zeros(len(b), np.uint32)
    for i in range(16): w |= ix[:, i].astype(np.uint32) << np.uint32(2 * i)
    o = np.zeros(len(b), np.dtype([('a', '<u2'), ('b', '<u2'), ('c', '<u4')])); o['a'], o['b'], o['c'] = k0, k1, w; return o.tobytes()
def bc5s(a):  # a: 0..255, 127.5 = zero
    B = _bloki((a[..., :2].astype(np.float32) - 127.5) / 127.5 * 127); o = []
    for k in (0, 1):
        b = B[..., k]; hi, lo = np.round(b.max(1)).astype(int), np.round(b.min(1)).astype(int); r = hi == lo; hi = np.where(r & (hi < 127), hi + 1, hi); lo = np.where(hi == lo, lo - 1, lo)
        pal = np.stack([hi, lo] + [((7 - i) * hi + i * lo) / 7 for i in range(1, 7)], 1); ix = np.abs(b[:, :, None] - pal[:, None]).argmin(2).astype(np.uint64); w = (hi & 255).astype(np.uint64) | (lo & 255).astype(np.uint64) << np.uint64(8)
        for i in range(16): w |= ix[:, i] << np.uint64(16 + 3 * i)
        o.append(w)
    return np.stack(o, 1).astype('<u8').tobytes()
def _pol(a):
    if len(a) > 2048: return np.concatenate([_pol(a[i:i + 1024].astype(np.float32)) for i in range(0, len(a), 1024)])  # pasami: 8192 x 8192 ma sie zmiescic w pamieci
    h, w = a.shape[:2]; a = a[:h // 2 * 2 or 1, :w // 2 * 2 or 1]; a = (a[0::2] + a[1::2]) / 2 if h > 1 else a; return (a[:, 0::2] + a[:, 1::2]) / 2 if w > 1 else a
R = {'albd': (145, bc7, 16, '2c00000000000000020028008601010003030000100000000000000000007f000000000000000000ffffffff', 'BILINEAR COMPRESSION MIPMAP PLATFORM_FORMAT QUALITY_HIGH', ['QUALITY_HIGH']),
     'comp': (133, bc1, 8, '2c00000000000000020028008001010003030000080000000000000000003f010000000000000000ffffffff', 'BILINEAR COMPRESSION MIPMAP PLATFORM_FORMAT NO_GAMMA_CORRECTION METAL_ROUGH_AO_DATA', ['NO_GAMMA_CORRECTION', 'METAL_ROUGH_AO_DATA']),
     'norm': (142, bc5s, 16, '3c00000000000000020038008401010003030000100000000000000000003f400000000000000080ffffff7f40003f410000000000000080ffffff7f', 'BILINEAR COMPRESSION MIPMAP PLATFORM_FORMAT TANGENT_DXT5N NO_GAMMA_CORRECTION', ['TANGENT_DXT5N', 'NO_GAMMA_CORRECTION'])}
def zapisz(p, a, rodzaj):
    vk, f, bb, dfd, fl, js = R[rodzaj]; a = np.asarray(a); h, w = a.shape[:2]; assert h % 4 == 0 and w % 4 == 0
    def _pas(q): q = np.clip(q.astype(np.float32), 0, 255); return f(np.dstack([q, np.full(q.shape[:2], 255, np.float32)]) if rodzaj == 'albd' and q.shape[2] == 3 else q)
    def _calosc(q):
        with ThreadPoolExecutor(5) as e: return b''.join(e.map(_pas, [q[i:i + 256] for i in range(0, len(q), 256)]))
    P = []; m = a
    while True:
        P.append(_calosc(m))
        if m.shape[0] == m.shape[1] == 1: break
        m = _pol(m)
    def kv(k, v): d = k + b'\0' + v; return struct.pack('<I', len(d)) + d + b'\0' * (-len(d) % 4)
    K = kv(b'ASOBO_flags', b'\0'.join(x.encode() for x in fl.split()) + b'\0') + kv(b'ASOBO_opacities', b'') + kv(b'ASOBO_transp', b'\0') + kv(b'ASOBOtexversion', struct.pack('<I', 1)) + kv(b'KTXwriter', b'ASOBO_FlightSim\0'); D = bytes.fromhex(dfd); n = len(P); od = 80 + 24 * n; ok = od + len(D); poz = -(-(ok + len(K)) // bb) * bb
    dane = b''; idx = [0] * n
    for i in range(n - 1, -1, -1): idx[i] = (poz + len(dane), len(P[i]), len(P[i])); dane += P[i]
    b = b'\xabKTX 20\xbb\r\n\x1a\n' + struct.pack('<9I4I2Q', vk, 1, w, h, 0, 0, 1, n, 0, od, len(D), ok, len(K), 0, 0) + b''.join(struct.pack('<3Q', *x) for x in idx) + D + K
    os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'wb').write(b + b'\0' * (poz - len(b)) + dane)
    open(p + '.json', 'w', newline='').write(json.dumps({'Version': 2, 'SourceFileDate': 134100000000000000, 'Flags': ['FL_BITMAP_' + x for x in ['COMPRESSION', 'MIPMAP'] + js]}, separators=(',', ':')))
