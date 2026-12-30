# tylko pomiar: rodzic, klipy i ksztalt przelacznikow FD w modelu gry
import json,os,glob,numpy as np
B=os.environ['APPDATA']+'/Microsoft Flight Simulator 2024/VFSProjection/SimObjects/airplanes/asobo_b787/attachments/asobo/'
for f in glob.glob(B+'**/*LOD01.gltf',recursive=True):
    s=open(f,encoding='utf8').read()
    if 'FlightDirector' not in s: continue
    j=json.loads(s);N=j['nodes'];par={c:i for i,n in enumerate(N) for c in n.get('children',[])};print(f[len(B):])
    b=np.memmap(f[:-4]+'bin','u1','r');T={5120:'i1',5121:'u1',5122:'<f2',5123:'<u2',5125:'<u4',5126:'<f4'};K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);t=np.dtype(T[a['componentType']]);k=K[a['type']];st=v.get('byteStride') or t.itemsize*k
        return np.stack([np.frombuffer(b[o+q*st:o+q*st+t.itemsize*k].tobytes(),t) for q in range(a['count'])])
    for i,n in enumerate(N):
        if 'FlightDirector' in n['name'] or n['name'].endswith(('Switch_ExternalPower_AFT','LIGHTING_Switch_Master','switch_main_panel_altGear')):
            print(n['name'],'rodzic',N[par[i]]['name'],'dzieci',[N[c]['name'] for c in n.get('children',[])],{k:n[k] for k in('translation','rotation','scale') if k in n},n.get('extensions',{}).get('ASOBO_unique_id'))
            for a in j.get('animations',[]):
                for c in a['channels']:
                    if c['target'].get('node')==i:
                        v=acc(a['samplers'][c['sampler']]['output']).astype(float);print('   klip',a['name'],c['target']['path'],len(v),v[0].round(4).tolist(),v[-1].round(4).tolist())
            if 'FlightDirector_1' in n['name']:
                for p in j['meshes'][n['mesh']]['primitives']:
                    print('  mat',j['materials'][p['material']]['name'],j['accessors'][p['attributes']['POSITION']].get('min'),j['accessors'][p['attributes']['POSITION']].get('max'),'extras',str(p.get('extras'))[:200])
