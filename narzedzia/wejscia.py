"""Zdarzenia wejsciowe (B:) samolotu przez oficjalne SimConnect. python wejscia.py lista WZOR | sluchaj WZOR SEKUNDY | ustaw NAZWA WARTOSC WZOR"""
import ctypes as C, struct, sys, time, re
d = C.WinDLL(r'C:\MSFS 2024 SDK\SimConnect SDK\lib\SimConnect.dll'); h = C.c_void_p()
r = d.SimConnect_Open(C.byref(h), b'mod787', None, 0, None, 0)
if r: sys.exit('brak polaczenia %x' % (r & 0xffffffff))
wz = re.compile(sys.argv[2] if sys.argv[1] != 'ustaw' else sys.argv[4], re.I); ev = {}
def czyt(sek, f):
    k = time.time() + sek; p = C.c_void_p(); n = C.c_uint32()
    while time.time() < k:
        if d.SimConnect_GetNextDispatch(h, C.byref(p), C.byref(n)) == 0 and p.value:
            b = C.string_at(p.value, n.value); f(struct.unpack_from('<I', b, 8)[0], b)
        else: time.sleep(.005)
kon = [0]
def lista(i, b):
    if i == ID0:
        a, nr, z = struct.unpack_from('<III', b, 16); m = (len(b) - 28) // max(a, 1)
        for k in range(a): q = b[28 + k * m:28 + (k + 1) * m]; ev[q[:64].split(b'\0')[0].decode()] = struct.unpack_from('<Q', q, 64)[0]
        kon[0] = nr + 1 >= z
    elif i == 1: print('wyjatek', struct.unpack_from('<III', b, 12))
t = open(r'C:\MSFS 2024 SDK\SimConnect SDK\include\SimConnect.h', encoding='latin1').read(); e = re.search(r'SIMCONNECT_RECV_ID\s*:?\s*\w*\s*\{(.*?)\}', t, re.S).group(1)
e = re.sub(r'//[^\n]*', '', e); naz = [x.split('=')[0].strip() for x in re.sub(r'#\w+[^\n]*', '', e).split(',') if x.strip()]; ID0 = naz.index('SIMCONNECT_RECV_ID_ENUMERATE_INPUT_EVENTS'); IDS = naz.index('SIMCONNECT_RECV_ID_SUBSCRIBE_INPUT_EVENT')
d.SimConnect_EnumerateInputEvents(h, 1); czyt(3, lista); print('razem', len(ev)); par = {n: v for n, v in ev.items() if wz.search(n)}
if sys.argv[1] == 'lista': print('\n'.join(sorted(par)))
else:
    zp = {v: n for n, v in par.items()}
    for v in par.values(): d.SimConnect_SubscribeInputEvent(h, C.c_uint64(v))
    def sl(i, b):
        if i == IDS: q = struct.unpack_from('<Q', b, 12)[0]; print('%.2f' % (time.time() % 1000), zp.get(q, q), struct.unpack_from('<d', b, 24)[0] if len(b) >= 32 else b[20:].hex(), flush=True)
        elif i == 1: print('wyjatek', struct.unpack_from('<III', b, 12))
    if sys.argv[1] == 'ustaw':
        czyt(1, sl); w = C.c_double(float(sys.argv[3])); print('ustaw', d.SimConnect_SetInputEvent(h, C.c_uint64(ev[sys.argv[2]]), 8, C.byref(w))); czyt(3, sl)
    else: czyt(float(sys.argv[3]), sl)
d.SimConnect_Close(h)
