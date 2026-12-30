"""Sklada ZIP na flightsim.to z gotowych paczek. Najpierw: node narzedzia/sprawdz.mjs. Potem: python narzedzia/paczka.py"""
import json,os,re,sys,zipfile
K=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C=os.path.join(K,'flightsim.to'); PACZKI=['mod787-efb-tablet']  # bez malowania: nie dziala w grze (uzytkownik, 2026-12-29)
PRYW=os.path.join(K,'narzedzia','prywatne.txt')  # slowa, ktore nie moga trafic do ZIP-a, po jednym w linii; plik zostaje na dysku autora (.gitignore)
slowa=[os.path.basename(os.path.expanduser('~'))]+([q.strip() for q in open(PRYW,encoding='utf-8') if q.strip()] if os.path.exists(PRYW) else [])
dane=re.compile('|'.join([re.escape(q) for q in slowa if len(q)>3]+[r'[A-Za-z]:[\\/]+Users','@gmail']).encode(),re.I); wsz=[]
for n in PACZKI:
    P=os.path.join(K,'gra','paczka',n); pl=[os.path.relpath(os.path.join(d,f),P).replace('\\','/') for d,_,F in os.walk(P) for f in F]
    lay={q['path']:q['size'] for q in json.load(open(P+'/layout.json',encoding='utf-8-sig'))['content']}; brak=[q for q in pl if q not in lay and q not in('layout.json','manifest.json')]; zle=[q for q,s in lay.items() if q not in pl or os.path.getsize(P+'/'+q)!=s]
    if brak or zle: sys.exit(f'{n}: layout.json nie zgadza sie z plikami: {brak[:5]} {zle[:5]}')
    for q in pl:
        if dane.search(open(P+'/'+q,'rb').read()): sys.exit('dane osobiste w '+q)
    wsz+=[(P+'/'+q,n+'/'+q) for q in sorted(pl)]
w=json.load(open(os.path.join(K,'gra','paczka',PACZKI[0],'manifest.json'),encoding='utf-8'))['package_version']
for f in os.listdir(C):
    if f.startswith(('787-10_Upgrade_','DashTen_','Uranium_Upgrade_787-10_','78Uranium_787-10_')) and f.endswith('.zip'): os.remove(C+'/'+f)
z=f'{C}/78Uranium_787-10_{w}.zip'
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as Z:
    Z.write(C+'/README.txt','README.txt'); Z.write(K+'/LICENSE','LICENSE.txt')
    for a,b in wsz: Z.write(a,b)
with zipfile.ZipFile(z) as Z: assert Z.testzip() is None and len(Z.namelist())==len(wsz)+2
g=f'{C}/78Uranium_787-10_GSX_profile.zip'  # osobno: profil idzie do %APPDATA%\\Virtuali\\Airplanes, nie do Community
with zipfile.ZipFile(g,'w',zipfile.ZIP_DEFLATED) as Z:
    Z.write(C+'/README_GSX.txt','README.txt'); Z.write(K+'/LICENSE','LICENSE.txt')
    for q in ('','10/'): Z.write(K+'/gra/gsx/gsx.cfg',f'asobo_b787/{q}gsx.cfg')
print(os.path.basename(z),round(os.path.getsize(z)/1e6,1),'MB',len(wsz),'plikow')
