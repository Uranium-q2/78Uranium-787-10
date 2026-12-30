"""Nasze dzwieki, liczone od zera (bez nagran z cudzych samolotow). Gra odtwarza w panelu tylko WEBM.
blender -b -P narzedzia/dzwieki.py"""
import bpy, os, math, random, struct, wave
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dzwieki'); SR = 48000; random.seed(787)
def dzwonek(okr=2):
    # dzwonek pozaru odtworzony z pomiaru nagrania (uzytkownik, 2026-12-29), samego nagrania nie uzywamy: seria 10 uderzen co 82 ms, potem cisza, calosc co 1,925 s.
    # Alikwoty to wielokrotnosci 367,5 Hz [Hz, dB]; wszystkie gasna w ok. 37 ms, wyzsze troche szybciej. Dlugosc = cale okresy, wiec petla nie ma szwu.
    al=[(735,0),(1837.5,-13.7),(2205,-22),(1102.5,-26),(3675,-29),(5512.5,-30),(1470,-30),(5145,-35),(6250,-40),(7000,-41),(7700,-43)]; T=1.925; n=int(okr*T*SR); o=[0.0]*n; los=[random.random() for _ in range(56)]
    for r in range(okr):
        for k in range(10):
            b=int((r*T+k*.082)*SR); g=.93+.07*los[r*10+k]
            for i in range(int(.16*SR)):
                t=i/SR; o[b+i]+=g*min(1,t/.0006)*(sum(10**(a/20)*math.exp(-t/(.037 if f<3000 else .028))*math.sin(6.28318*f*t+f) for f,a in al)+.09*math.exp(-t/.02)*math.sin(6.28318*430*t))
    return o
def _pasmo(sz,f,Q):
    # filtr pasmowy puszczony dwa razy po tej samej petli, wiec koniec pasuje do poczatku
    w=6.28318*f/SR; a=math.sin(w)/(2*Q); b0=a/(1+a); a1=-2*math.cos(w)/(1+a); a2=(1-a)/(1+a); x1=x2=y1=y2=0.0; o=[]
    for r in range(2):
        o=[]
        for x in sz: y=b0*(x-x2)-a1*y1-a2*y2; x2,x1,y2,y1=x1,x,y1,y; o.append(y)
    return o
def tlen(s=3.0):
    # staly przeplyw tlenu w masce: szerokie sss (ok. 5,5 kHz), cialo weza nizej (1,9 kHz) i powolne, nieregularne falowanie. Petla bez szwu: do 0.9.36 plik cichl na koncu co sekunde i przy trzymaniu slychac bylo przerwy (uzytkownik, 2026-12-29)
    r=random.Random(7871); n=int(s*SR); sz=[r.uniform(-1,1) for _ in range(n)]; a=_pasmo(sz,5500,.55); b=_pasmo(sz,1900,.9); c=_pasmo(sz,9500,.8)
    return [(a[i]+.55*b[i]+.45*c[i])*(1+.07*math.sin(6.28318*2*i/n)+.05*math.sin(6.28318*7*i/n+1)+.03*math.sin(6.28318*19*i/n+2)) for i in range(n)]
def drukarka(s=2.0):
    # drukarka termiczna: silniczek krokowy slychac jako miekkie terkotanie obudowy (uderzenia w rezonanse, nie czysty ton), do tego szelest papieru; wiersze co 100 ms. Petla bez szwu.
    n=int(s*SR); o=[0.0]*n; rez=[(620,1,.0035),(1380,.55,.0022),(2650,.28,.0013)]; dl=int(.014*SR)
    ud=[[a*math.exp(-i/SR/d)*math.sin(6.28318*f*i/SR) for i in range(dl)] for f,a,d in rez]; ud=[sum(x) for x in zip(*ud)]
    for w in range(int(s*10)):
        for k in range(16):                                   # 16 krokow na wiersz, potem krotki oddech glowicy
            t=w*.1+k*.0052+random.gauss(0,.00012); b=int(t*SR); g=(.75+.25*random.random())*(.55+.45*math.sin(3.14159*(k+.5)/16))
            for i in range(dl): o[(b+i)%n]+=g*ud[i]
    sz=[random.uniform(-1,1) for _ in range(n)]; lp=hp=0.0; wyn=[]
    for r in range(2):                                        # drugi przebieg domyka petle filtru
        wyn=[]
        for x in sz: lp+=.35*(x-lp); hp+=.06*(lp-hp); wyn.append(lp-hp)
    m=max(abs(x) for x in o); return [o[i]/m+.16*wyn[i]*(.7+.3*math.sin(6.28318*10*i/SR)) for i in range(n)]
def ptaki(s=1.6):
    # uderzenia ptakow w gondole i lopatki: gluchy huk (kadlub drga nisko i szybko gasnie) i krotki, stlumiony trzask; trzy ptaki jeden po drugim
    n=int(s*SR); o=[0.0]*n
    for t0,g in ((.01,1.0),(.10,.55),(.24,.8)):
        b=int(t0*SR); lp=lp2=0.0
        for i in range(min(int(.6*SR),n-b)):
            t=i/SR; x=random.uniform(-1,1); lp+=.09*(x-lp); lp2+=.09*(lp-lp2)
            o[b+i]+=g*min(1,t/.0015)*(math.exp(-t/.11)*math.sin(6.28318*(58*t+10*math.exp(-t/.03)*t))+.6*math.exp(-t/.06)*math.sin(6.28318*117*t)+5*math.exp(-t/.045)*lp2+.35*math.exp(-t/.008)*lp)
    return o
def syk(s=1.0):
    # puszczenie suwaka maski: cisnienie uchodzi szybko na poczatku, potem cichnie; reszta pliku to cisza, zeby petla go nie powtorzyla
    # zaczyna sie z glosnoscia przeplywu, cichy stuk zaworu, potem psss: wysokie tony gasna szybciej niz niskie, wiec barwa schodzi w dol
    r=random.Random(7872); n=int(s*SR); sz=[r.uniform(-1,1) for _ in range(n)]; a=_pasmo(sz,5500,.55); b=_pasmo(sz,1900,.9); c=_pasmo(sz,9500,.8); o=[]
    for i in range(n):
        t=i/SR; g=min(1,t/.003)*(1-min(1,max(0,(t-.45)/.15))); o.append(g*(1.15*a[i]*math.exp(-t/.10)+.75*b[i]*math.exp(-t/.17)+.5*c[i]*math.exp(-t/.06))+.10*math.exp(-t/.006)*math.sin(6.28318*640*t))
    return o
def klik(s=1.0):
    # przycisk panelu: wcisniecie (krotki stuk plastiku i zatrzasku) i lzejsze odbicie po 110 ms
    n=int(s*SR); o=[0.0]*n
    for t0,g,w in ((.002,1.0,1.0),(.112,.5,1.18)):
        b=int(t0*SR); lp=0.0
        for i in range(int(.05*SR)):
            t=i/SR; x=random.uniform(-1,1); lp+=.35*(x-lp)
            o[b+i]+=g*min(1,t/.0003)*(sum(a*math.exp(-t/d)*math.sin(6.28318*f*w*t) for f,a,d in ((880,.6,.006),(2150,.5,.0035),(4300,.25,.0018)))+1.1*math.exp(-t/.0016)*lp)
    return o
def rat(srodek=False,s=2.0):
    # RAT: warkot dwoch lopat jak male smiglo. Obroty na oko (ok. 4800/min, wiec lopaty 160 razy na sekunde): kazde przejscie to ostry impuls, dwie lopaty minimalnie rozne, do tego szum strug. Calkowita liczba okresow = petla bez szwu.
    n=int(s*SR); f=160; o=[]; sz=[random.uniform(-1,1) for _ in range(n)]; lp=hp=l2=0.0; w=[]
    for r in range(2):
        w=[]
        for x in sz: lp+=.22*(x-lp); hp+=.02*(lp-hp); w.append(lp-hp)
    for i in range(n):
        t=i/SR; v=sum(math.sin(6.28318*f*k*t+k*k*.35)/k**.75 for k in range(1,15)); v+=.35*math.sin(6.28318*f/2*t)+.18*math.sin(6.28318*f*1.5*t); a=.88+.12*math.sin(6.28318*1.5*t)
        o.append(v*a*.5+w[i]*(1.0+.5*math.sin(6.28318*f*t)))
    if srodek: # przez kadlub: gora stlumiona
        for r in range(2):
            u=[]
            for x in o: l2+=.045*(x-l2); u.append(l2)
        o=u
    return o
for nazwa,d,g in (('dzwonek',dzwonek(),.8),('tlen',tlen(),.5),('drukarka',drukarka(),.35)):
    m=max(abs(x) for x in d); w=os.path.join(T,nazwa+'.wav')
    with wave.open(w,'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(b''.join(struct.pack('<h',int(x/m*g*32000)) for x in d))
    sc=bpy.data.scenes.new(nazwa); bpy.context.window.scene=sc if bpy.context.window else sc
    ka=bpy.data.objects.new('k',bpy.data.cameras.new('k')); sc.collection.objects.link(ka); sc.camera=ka
    se=sc.sequence_editor_create(); st=se.strips if hasattr(se,'strips') else se.sequences; st.new_sound(nazwa,w,1,1)
    r=sc.render; r.fps=24; sc.frame_start=1; sc.frame_end=max(1,int(len(d)/SR*24)); r.resolution_x=r.resolution_y=32; r.resolution_percentage=100
    try: r.image_settings.media_type='VIDEO'
    except Exception: pass
    r.image_settings.file_format='FFMPEG'; r.ffmpeg.format='WEBM'; r.ffmpeg.codec='WEBM'; r.ffmpeg.audio_codec='VORBIS'; r.ffmpeg.audio_bitrate=96; r.ffmpeg.audio_mixrate=SR
    r.filepath=os.path.join(T,nazwa+'.webm'); r.use_file_extension=False; r.engine='BLENDER_WORKBENCH'; r.use_sequencer=True
    bpy.ops.render.render(animation=True,scene=sc.name); os.remove(w); print('GOTOWE',nazwa)
