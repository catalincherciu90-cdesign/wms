# Paletel animat. Folosește figurina utilizatorului (figurina.py) și pregătirea din render.py, apoi adaugă obiecte și mișcări.
import bpy, sys, math, random
from mathutils import Vector, Matrix
import os; S0=os.path.dirname(os.path.abspath(__file__))+'/'
src=open(S0+'render.py').read().split("P={'salut'")[0]
OUT=sys.argv[3]; CL=sys.argv[4].split(','); ONLY=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else None
sys.argv=[sys.argv[0],sys.argv[1],sys.argv[2],'x']
exec(compile(src,S0+'render.py','exec'),globals())
sin,cos,pi=math.sin,math.cos,math.pi; TAU=2*pi
W=int(sys.argv[1]); sc.render.resolution_x=W; sc.render.resolution_y=round(W*.9); sc.render.film_transparent=True
sc.render.use_persistent_data=True; sc.cycles.max_bounces=4; sc.cycles.seed=3
def emis(n,c,a=1,st=1):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*c,1); e.inputs[1].default_value=st
    if a<1:
        x=t.nodes.new('ShaderNodeBsdfTransparent'); mx=t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=a; t.links.new(x.outputs[0],mx.inputs[1]); t.links.new(e.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],o.inputs[0])
    else: t.links.new(e.outputs[0],o.inputs[0])
    return m
INDIGO=make_material('Indigo',(.09,.075,.68),.35); NAVY=make_material('Navy',(.02,.02,.09),.4); PAPER=make_material('Paper',(.95,.95,1),.6); GREEN=emis('Green',(.02,.42,.16)); ORANGE=make_material('Orange',(1,.27,.02),.4); PINK=make_material('Pink',(.85,.03,.2),.4); TEAL=make_material('Teal',(.02,.6,.5),.4); YEL=make_material('Yel',(1,.6,.04),.4)
GLASS=emis('Glass',(.6,.85,1),.09); RED=emis('Laser',(1,.02,.04),.6,1.4); ZM=emis('Zzz',(.09,.08,.7))
# originea fiecărui ochi / a fiecărei cutii în centrul ei (altfel clipitul și săriturile se fac față de podea)
def recenter(o):
    v=[x.co for x in o.data.vertices]; c_=Vector([(min(q[i] for q in v)+max(q[i] for q in v))/2 for i in range(3)])
    for x in o.data.vertices: x.co-=c_
    o.location=o.location+Vector([c_[i]*o.scale[i] for i in range(3)])
for o in col.objects:
    if o.name.startswith('Eye') or o.name in ('Box_Top_Left','Box_Top_Right'): recenter(o)
# ---- corpul legat de un punct la picioare
def empty(n,loc=(0,0,0),par=None):
    e=bpy.data.objects.new(n,None); col.objects.link(e); e.location=loc; e.parent=par; return e
sc.view_layers[0].update(); FLOOR=-.28
body=empty('Body',(0,0,FLOOR)); sc.view_layers[0].update()
def attach(o,p):
    mw=o.matrix_world.copy(); o.parent=p; o.matrix_parent_inverse=p.matrix_world.inverted(); return o
feet=[o for o in col.objects if o.name.startswith('Foot')]
tops={k:[o for o in col.objects if o.name.startswith(k)] for k in ('Box_Top_Left','Box_Top_Right')}
hop={}
for k,os_ in tops.items():
    b=[o for o in os_ if o.name==k][0]; hop[k]=empty('H'+k,b.location.copy()); sc.view_layers[0].update()
    for o in os_: attach(o,hop[k])
for o in list(col.objects):
    if o.type=='EMPTY' and o is not body: attach(o,body)
    elif o.parent is None and o is not body and o not in feet and o not in (AL,AR): attach(o,body)
hop0={k:h.location.copy() for k,h in hop.items()}; foot0=[f.location.copy() for f in feet]
balls=[o for o in col.objects if o.name.startswith('Eye')]; glint=[o for o in eyes if o not in balls]
e0={o.name:(o.location.copy(),o.scale.copy()) for o in eyes}
# ---- obiecte
def cyl(n,r,h,mat,par,loc=(0,0,0),rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=r,depth=h,location=loc,rotation=rot); o=link_obj(bpy.context.active_object); o.name=n; o.data.materials.append(mat); bpy.ops.object.shade_smooth_by_angle(); o.parent=par; return o
def box(n,s,loc,mat,par,bevel=.03,rot=(0,0,0)):
    o=create_box(n,s,(0,0,0),mat,bevel=bevel); o.location=loc; o.rotation_euler=rot; o.parent=par; return o
lupa=empty('Lupa'); bpy.ops.mesh.primitive_torus_add(major_radius=.5,minor_radius=.085,major_segments=56,minor_segments=16,rotation=(pi/2,0,0)); t=link_obj(bpy.context.active_object); t.data.materials.append(INDIGO); bpy.ops.object.shade_smooth(); t.parent=lupa
cyl('Sticla',.47,.02,GLASS,lupa,rot=(pi/2,0,0)); HD=Vector((-.4,0,-.92)).normalized()
q=HD.to_track_quat('Z','Y').to_euler(); cyl('Maner',.1,.62,ORANGE,lupa,HD*.86,q)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.07,location=(0,0,0)); g=link_obj(bpy.context.active_object); g.data.materials.append(PAPER); g.scale=(1.7,.3,.7); g.rotation_euler=(0,.7,0); g.location=(-.2,-.03,.24); g.parent=lupa
scan=empty('Scan'); box('Cap',(.62,.34,.32),(0,0,.12),INDIGO,scan,.08); box('Bot',(.1,.36,.26),(-.33,0,.12),NAVY,scan,.03); box('Man',(.2,.24,.55),(.12,0,-.24),NAVY,scan,.07,(0,-.25,0)); box('Tra',(.07,.1,.14),(-.05,0,-.12),ORANGE,scan,.02)
lab=empty('Lab',par=body); box('Et',(.62,.02,.4),(0,0,0),PAPER,lab,.01)
for i,(x,w) in enumerate(((-.23,.05),(-.14,.025),(-.07,.06),(.02,.025),(.09,.045),(.17,.025),(.24,.05))): box('Ba%d'%i,(w,.012,.28),(x,-.014,0),mat_eye,lab,.001)
me=bpy.data.meshes.new('Raza'); me.from_pydata([(0,0,0),(0,0,0),(0,0,0)],[],[(0,1,2)]); ray=bpy.data.objects.new('Raza',me); col.objects.link(ray); me.materials.append(RED)
clip=empty('Clip'); box('Pl',(.95,.05,1.15),(0,0,0),INDIGO,clip,.05); box('Ha',(.8,.02,.92),(0,-.04,-.05),PAPER,clip,.01); box('Cl',(.36,.08,.14),(0,-.05,.53),ORANGE,clip,.03)
ticks=[]
for i in range(3):
    z=.22-.27*i; box('Ln%d'%i,(.36,.012,.07),(.14,-.056,z),NAVY,clip,.005); e=empty('Tk%d'%i,(-.22,-.07,z),clip); box('ta',(.12,.02,.055),(-.055,0,-.03),GREEN,e,.005,(0,.8,0)); box('tb',(.22,.02,.055),(.045,0,.015),GREEN,e,.005,(0,-.9,0)); ticks.append(e)
conf=[]; random.seed(8)
for i in range(16):
    e=box('Co%d'%i,(.17,.03,.17),(0,0,0),(INDIGO,PINK,TEAL,YEL)[i%4],None,.01); a=TAU*i/16+random.uniform(-.15,.15); conf.append((e,a,random.uniform(.75,1.15),random.uniform(-3,3)))
zs=[]
for i in range(3):
    cu=bpy.data.curves.new('Z','FONT'); cu.body='Z'; cu.size=.5; cu.extrude=.02; cu.offset=.018; cu.align_x='CENTER'; o=bpy.data.objects.new('Z%d'%i,cu); col.objects.link(o); o.rotation_euler=(pi/2,0,0); cu.materials.append(ZM); zs.append(o)
def show(o,v):
    o.hide_render=not v
    for c_ in o.children: show(c_,v)
SH={-1:Vector((-(PALLET_W*.5+.07),-.62,.74)),1:Vector((PALLET_W*.5+.07,-.62,.74))}
def arm(side,target):
    a=AL if side<0 else AR; s=body.matrix_world@(Matrix.Translation(-Vector((0,0,FLOOR)))@SH[side]); d=target-s; L=d.length
    a.location=s; a.rotation_mode='QUATERNION'; a.rotation_quaternion=(-d).to_track_quat('Z','Y'); a.scale=(1,1,max(.85,min(1.75,L/.56)))
def ang(side,deg,fwd=0,l=.56):
    r=D(deg); s=body.matrix_world@(Matrix.Translation(-Vector((0,0,FLOOR)))@SH[side]); arm(side,s+Vector((side*sin(r)*cos(D(fwd)),-sin(D(fwd)),-cos(r)*cos(D(fwd))))*l)
def look(x=0,z=0,blink=0,big=(1,1)):
    for o in eyes:
        l,s=e0[o.name]; k=big[0] if l.x<0 else big[1]; isg=o in glint; cx=-.576 if l.x<0 else .576
        o.location=(l.x+.07*x+(.05*x if isg else 0)+(l.x-cx)*(k-1),l.y,l.z+.05*z+(.03*z if isg else 0)); o.scale=(s.x*k,s.y,s.z*k*(1-.93*blink)); 
        if isg: show(o,blink<.5)
def happy(v):
    for o in eyes: o.hide_render=v
    for o in arcs: o.hide_render=not v
def bod(lean=0,sq=0,up=0,x=0,tw=0):
    body.rotation_euler=(0,D(lean),D(tw)); body.scale=(1+sq*.5,1+sq*.5,1-sq); body.location=(x,0,FLOOR+up)
    for f,l in zip(feet,foot0): f.location=l+Vector((x,0,up)); 
    sc.view_layers[0].update()
def ss(a,b,t): t=max(0,min(1,(t-a)/(b-a))); return t*t*(3-2*t)
def path(keys,t):
    for (a,p),(b,r) in zip(keys,keys[1:]):
        if a<=t<=b: return Vector(p).lerp(Vector(r),ss(a,b,t))
    return Vector(keys[-1][1])
def bl(t,*at): return max([max(0,1-abs(t-a)/.045) for a in at]+[0])
def reset():
    for o in (lupa,scan,lab,ray,clip,*[c_[0] for c_ in conf],*zs): show(o,False)
    for k,h in hop.items(): h.location=hop0[k].copy(); h.rotation_euler=(0,0,0)
    happy(False); bod(); look()
def f_salut(t):
    bod(lean=2.5*sin(TAU*t),sq=.018*sin(2*TAU*t)); ang(-1,20+4*sin(TAU*t)); ang(1,122+24*sin(3*TAU*t),20,.8); look(.2,.1,bl(t,.2,.72))
def f_arata(t):
    p=.5-.5*cos(2*TAU*t); bod(lean=2.5+1.5*p); ang(-1,24); ang(1,74+5*p,14,.6+.2*p); look(.9,-.1,bl(t,.5))
def f_cauta(t):
    y=-1.3; K_=[(0,(-1.36,y,.76)),(.1,(-1.36,y,.76)),(.24,(-.6,y,.76)),(.42,(-.52,y,.8)),(.56,(-1.12,y+.2,1.98)),(.7,(-.62,y+.2,2.02)),(.84,(-1.42,y,1.35)),(1,(-1.36,y,.76))]
    c_=path(K_,t); c_.z+=.04*sin(3*TAU*t); eye=ss(.2,.27,t)*(1-ss(.42,.5,t)); up=ss(.45,.56,t)*(1-ss(.72,.86,t))
    bod(lean=-4*(1-eye)*(1-up)+3*eye,sq=.03*eye-.035*up); show(lupa,True); lupa.location=c_; lupa.rotation_euler=(0,D(8*sin(2*TAU*t)),0); sc.view_layers[0].update()
    arm(-1,lupa.matrix_world@(HD*.95)); ang(1,22+10*up,0); side=(1-eye)*(1-up)
    look(-1*side-.5*up+.1*eye,-.5*side+1.5*up,bl(t,.13,.5,.9),(1+.42*eye,1-.12*eye))
def f_scan(t):
    on=(.34<t<.44) or (.5<t<.78); r=ss(.05,.28,t)*(1-ss(.84,.99,t)); bod(lean=-2*r,sq=.02*sin(TAU*t)); ang(-1,22); show(lab,True); lab.location=(.86,-.42,1.62-FLOOR); sc.view_layers[0].update()
    h=Vector((1.52,-1.0,.62)).lerp(Vector((1.56,-1.1,.98)),r); show(scan,True); scan.location=h+Vector((-.1,0,.24)); scan.rotation_euler=(0,D(-10+48*r),0); sc.view_layers[0].update(); arm(1,scan.matrix_world@Vector((.16,.0,-.34)))
    if on:
        show(ray,True); a=scan.matrix_world@Vector((-.4,0,.12)); z=.0+.12*sin(4*TAU*t); L_=body.matrix_world@lab.location
        for v,co in zip(ray.data.vertices,(a,L_+Vector((-.34,-.05,.05+z)),L_+Vector((.32,-.05,-.05+z)))): v.co=co
        ray.data.update()
    look(.9*r,.9*r,bl(t,.02,.82)); 
def f_cutie(t):
    a=abs(sin(TAU*t)); L_=t<.5; j=sin(TAU*t) if L_ else 0; k=-sin(TAU*t) if not L_ else 0; land=max(0,1-abs((t%.5)-.0)/.07,1-abs((t%.5)-.5)/.07)
    bod(lean=2*sin(TAU*t),sq=.05*land-.02*a); h1,h2=hop['Box_Top_Left'],hop['Box_Top_Right']
    h1.location=hop0['Box_Top_Left']+Vector((0,0,.5*j)); h2.location=hop0['Box_Top_Right']+Vector((0,0,.62*k)); h1.rotation_euler=(0,D(10)*sin(2*TAU*t)*(j>0),0); h2.rotation_euler=(0,D(-10)*sin(2*TAU*t)*(k>0),0)
    ang(-1,70+60*max(0,j),14,.7); ang(1,70+60*max(0,k),14,.7); look(-.6 if L_ else .7,1.5*a,bl(t,.0,1,.5))
def f_merge(t):
    s=sin(TAU*t); b=abs(sin(TAU*t)); bod(lean=5*s,up=.07*b,sq=.025*(1-b)); 
    for f,l,g_ in zip(feet,foot0,(1,-1)): u=max(0,g_*s); f.location=l+Vector((0,-.25*u,.26*u)); f.rotation_euler=(D(-22*u),0,0)
    ang(-1,24,34*s); ang(1,24,-34*s); hop['Box_Top_Left'].location=hop0['Box_Top_Left']+Vector((0,0,.05*(1-b))); hop['Box_Top_Right'].location=hop0['Box_Top_Right']+Vector((0,0,.07*(1-b))); look(.6,.1)
def f_lista(t):
    bod(lean=2,sq=.012*sin(2*TAU*t)); show(clip,True); clip.location=(1.62,-1.3,.62+.03*sin(2*TAU*t)); clip.rotation_euler=(D(8),D(7),D(-10)); sc.view_layers[0].update(); arm(1,clip.matrix_world@Vector((-.3,.05,-.2)))
    n_=0; ang(-1,24)
    for i,e in enumerate(ticks):
        g_=ss(.1+.24*i,.18+.24*i,t)*(1-ss(.93,.98,t)); show(e,g_>.02); e.scale=(max(g_,.01)*(1+.5*max(0,1-abs(t-(.18+.24*i))/.05)),)*3; n_+=g_
    look(.85,.3-.35*n_+(1.2 if t>.98 else 0),bl(t,.06,.5,.86))
def f_gata(t):
    j=max(0,sin(TAU*((t*2)%1)*.5*1.35)) if (t*2)%1<.74 else 0; land=max(0,1-abs((t*2)%1-.82)/.12); happy(True); bod(up=.42*j,sq=.09*land-.03*j,lean=3*sin(TAU*t)); 
    ang(-1,128+14*sin(4*TAU*t),14,.76); ang(1,128-14*sin(4*TAU*t),14,.76); u=t
    for e,a,r,s in conf:
        g_=ss(0,.5,u); show(e,.02<u<.93); d=.7+1.1*r*g_; e.location=(1.05*d*cos(a),.9 if i%2 else -1.1,1.45+.85*d*sin(a)-.9*u*u); e.rotation_euler=(s*4*u,s*5*u,s*3*u); k=1-ss(.7,.93,u); e.scale=(max(k,.01),)*3
def f_somn(t):
    b=sin(TAU*t); bod(lean=4,sq=.03*b); ang(-1,14); ang(1,14); look(0,-.6,1)
    for i,o in enumerate(zs):
        u=(t+i/3)%1; show(o,.03<u<.95); o.location=(1.02+.62*u+.08*sin(TAU*u),-1.0,1.1+1.75*u); k=.55+.75*u; k*=min(1,u/.12)*min(1,(1-u)/.14); o.scale=(max(k,.01),)*3
def f_fata(t):
    x=ss(.12,.2,t)*(1-ss(.36,.44,t))*-1+ss(.52,.6,t)*(1-ss(.8,.88,t)); bod(lean=2*x); look(1.1*x,.15,bl(t,.06,.47,.93)); ang(-1,20); ang(1,20)
N={'salut':(24,12),'arata':(20,12),'cauta':(44,12),'scan':(28,12),'cutie':(22,14),'merge':(16,15),'lista':(32,11),'gata':(28,15),'somn':(30,9),'fata':(36,10)}
import os
if __name__=='__main__':
    for c_ in CL:
        n_,fps=N[c_]; os.makedirs(OUT+c_,exist_ok=True)
        if c_=='fata': c=Vector((0,-.85,.74)); sc.render.resolution_x=sc.render.resolution_y=int(W*.6); cam.data.ortho_scale=2.25
        else: c=Vector((0,0,1.42)); sc.render.resolution_x=W; sc.render.resolution_y=round(W*.9); cam.data.ortho_scale=4.5
        cam.location=c+Vector((1.1,-8.2,1.5)); cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler()
        for i in range(n_):
            if ONLY and i not in ONLY: continue
            if os.path.exists(OUT+c_+'/%02d.png'%i): continue
            reset(); globals()['f_'+c_](i/n_); sc.render.filepath=OUT+c_+'/%02d.png'%i; bpy.ops.render.render(write_still=True)
    if len(CL)>5: bpy.ops.wm.save_as_mainfile(filepath=S0+'paletel-anim.blend')
