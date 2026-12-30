"""Litery napisow na dzwigniach pozarowych jako siatki, z czcionki dolaczonej do Blendera (otwarta licencja) -> model/gra24/litery.json. blender -b -P narzedzia/litery.py"""
import bpy, json, os
o = {}
for z in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ12':
    c = bpy.data.curves.new(z, 'FONT'); c.body = z; c.resolution_u = 4; c.offset = .012; ob = bpy.data.objects.new(z, c); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.update()
    m = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); m.calc_loop_triangles()
    o[z] = {'v': [[round(v.co.x, 4), round(v.co.y, 4)] for v in m.vertices], 't': [list(t.vertices) for t in m.loop_triangles]}
json.dump(o, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../model/gra24/litery.json'), 'w'))
print('LITERY', {k: len(v['t']) for k, v in o.items()}, 'czcionka', bpy.data.fonts[0].name)
