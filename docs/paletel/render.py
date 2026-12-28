# Rulează scriptul utilizatorului neschimbat, apoi adaugă doar: zâmbet, luciu în ochi, lumini, fundal transparent, poze.
import bpy, sys, math
from mathutils import Vector
import os; S=os.path.dirname(os.path.abspath(__file__))+'/' # rulare: python render.py 640 96 salut,arata,gata (cu modulul bpy 5.3)
exec(compile(open(S+'figurina.py').read(),'figurina.py','exec'),globals())
sc=bpy.context.scene; res=int(sys.argv[1]); samples=int(sys.argv[2]); poses=sys.argv[3].split(',')
sc.render.engine='CYCLES'; sc.cycles.samples=samples; sc.cycles.use_denoising=True; sc.cycles.device='CPU'
sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=res; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
sc.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('W') if not sc.world else sc.world; sc.world=w; w.use_nodes=True
bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(1,.98,.94,1); bg.inputs[1].default_value=.55
key.rotation_euler=(Vector((0,0,1.2))-key.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.light_add(type='AREA',location=(-5,-5,3)); f=bpy.context.active_object; f.data.energy=220; f.data.size=5; f.rotation_euler=(Vector((0,0,1.2))-f.location).to_track_quat('-Z','Y').to_euler()
white=make_material('Glint',(1,1,1),roughness=.2)
for x in (-.36,.36):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.035,location=(x+.045,face_y-.055,face_z+.06)); link_obj(bpy.context.active_object).data.materials.append(white)
# zâmbet
cu=bpy.data.curves.new('Smile','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.018; sp=cu.splines.new('POLY'); n=14; sp.points.add(n-1)
for i in range(n):
    a=math.pi*(1.15+.7*i/(n-1)); sp.points[i].co=(.13*math.cos(a),face_y-.03,face_z+.03+.11*math.sin(a),1)
sm=bpy.data.objects.new('Smile',cu); col.objects.link(sm); sm.data.materials.append(mat_eye)
cam.data.lens=50; cam.location=(1.9,-8.2,2.5); c=Vector((.05,0,1.42)); cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.type='ORTHO'; cam.data.ortho_scale=4.0
sc.view_layers[0].update()
# corecție 1: etajul de sus (șipci + cutii) plutea cu TIER_H - plank_thick peste palet
gap=top_z-((NUM_TIERS-1)*TIER_H+plank_thick)
for o in col.objects:
    if o.name.startswith(('TopSlat_','Box_')): o.location.z-=gap
# corecție 2: brațe refăcute cu pivotul în umăr, vizibile din față
for o in (arm_l,arm_r): bpy.data.objects.remove(o)
def mk(n,side):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,radius=1,location=(0,0,0)); o=link_obj(bpy.context.active_object); o.name=n
    for v in o.data.vertices: v.co=(v.co.x*.135,v.co.y*.135,v.co.z*.34-.27)
    bpy.ops.object.shade_smooth(); o.data.materials.append(mat_wood); o.location=(side*(PALLET_W*.5+.07),-.62,.74); return o
AL,AR=mk('ArmL',-1),mk('ArmR',1)
for o in col.objects:
    if o.name.startswith(('Eye','Blush','Foot')):
        for f in o.data.polygons: f.use_smooth=True
eyes=[o for o in col.objects if o.name.startswith('Eye') or (o.data.materials and o.data.materials[0].name=='Glint')]
arcs=[]
for x in (-.36,.36):
    cu=bpy.data.curves.new('Arc','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.03; cu.use_fill_caps=True; sp=cu.splines.new('POLY'); sp.points.add(n-1)
    for i in range(n):
        a=math.pi*(.1+.8*i/(n-1)); sp.points[i].co=(x+.13*math.cos(a),face_y-.03,face_z-.06+.14*math.sin(a),1)
    o=bpy.data.objects.new('Arc',cu); col.objects.link(o); o.data.materials.append(mat_eye); arcs.append(o)
# lumini mai blânde + bandă mai închisă, ca să se vadă cutiile și la 60 px
key.data.energy=440; f_l=[o for o in sc.objects if o.type=='LIGHT' and o!=key][0]; f_l.data.energy=70; bg.inputs[1].default_value=.46
mat_tape.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.36,.2,.09,1)
for nme,size,loc in boxes: # banda coboară și pe fața cutiei
    create_box(nme+'_TapeFront',(.13,.012,size[2]*.32),(loc[0],loc[1]-size[1]*.5-.004,loc[2]-gap+size[2]*.35),mat_tape,bevel=.003)
c=Vector((.0,0,1.02)); cam.location=(1.6,-8.2,2.7); cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.ortho_scale=3.5
D=math.radians
# fața mărită, ca să se vadă și la 60 px pe telefon
K=1.6; ctr=Vector((0,face_y,face_z-.0))
for o in list(col.objects):
    if o.name.startswith(('Eye','Blush','Smile','Arc')) or (o.data.materials and o.data.materials[0].name=='Glint'):
        o.scale=(K,1.15,K); o.location=o.matrix_world.translation*0+Vector((ctr.x*(1-K)+K*o.location.x, ctr.y*(1-1.15)+1.15*o.location.y, ctr.z*(1-K)+K*o.location.z))
P={'salut':(18,-150),'arata':(18,-62),'gata':(150,-150)}
for p in poses:
    AL.rotation_euler=(0,D(P[p][0]),0); AR.rotation_euler=(0,D(P[p][1]),0)
    for o in eyes: o.hide_render=(p=='gata')
    for o in arcs: o.hide_render=(p!='gata')
    sc.render.filepath=S+'r-'+p+'.png'; bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=S+'paletel.blend')
