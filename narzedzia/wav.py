"""Nasze dzwieki jako WAV 16 bit dla sound.xml (ta sama synteza co w dzwieki.py, bez Blendera). python narzedzia/wav.py"""
import os
P = os.path.dirname(os.path.abspath(__file__)); z = open(os.path.join(P, 'dzwieki.py'), encoding='utf8').read().replace('import bpy, os', 'import os')
z = z[:z.index('for nazwa,d,g in')]; exec(compile(z, os.path.join(P, 'dzwieki.py'), 'exec'))
import sys
for nazwa, d, g in (('dzwonek', dzwonek(), .8), ('tlen', tlen(), .5), ('drukarka', drukarka(), .3), ('ptaki', ptaki(), .9), ('syk', syk(), .5), ('klik', klik(), .3), ('rat', rat(), .8), ('ratw', rat(True), .22)):
    if sys.argv[1:] and nazwa not in sys.argv[1:]: continue
    if nazwa == 'klik': continue  # nieuzywany od 0.9.30 (klika sama gra); liczony, zeby szum RAT sie nie zmienil
    m = max(abs(x) for x in d)
    with wave.open(os.path.join(T, 'mod787_' + nazwa + '.wav'), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(b''.join(struct.pack('<h', int(x / m * g * 32000)) for x in d))
    print(nazwa, len(d) / SR, 's')
