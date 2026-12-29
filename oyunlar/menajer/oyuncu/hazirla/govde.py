# Rocketbox gövdeleri -> npz (three ekseni: x sol, y yukarı, z öne)
import bpy,sys,numpy as np,math
R,O=sys.argv[1:3]; SEC=sys.argv[3:]
KEM=['Pelvis','Spine','Spine1','Spine2','Neck','Head']+[f'{s} {b}' for s in 'LR' for b in ('Clavicle','UpperArm','Forearm','Hand','Thigh','Calf','Foot','Toe0')]
UST=[-1,0,1,2,3,4]+[x for s in (0,1) for x in (4,6+8*s,7+8*s,8+8*s,1,10+8*s,11+8*s,12+8*s)]
EK=np.array([[1,0,0],[0,0,1],[0,-1,0]],float)
def ac(p): bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=p); return bpy.context.scene
def arm(s): return [o for o in s.objects if o.type=='ARMATURE'][0]
def rot(m): u,_,v=np.linalg.svd(np.array(m)[:3,:3]); return u@v
def dinlenme(a): return {b.name[6:]:(EK@rot(a.matrix_world@b.matrix_local),EK@np.array((a.matrix_world@b.matrix_local).translation)) for b in a.data.bones}
def poz(a): 
    W=a.matrix_world; return {b.name[6:]:(EK@rot(W@b.matrix),EK@np.array((W@b.matrix).translation)) for b in a.pose.bones}
if __name__=='__main__':
    s=ac(f'{R}/Animations/all_animations_max_motextr_static/m_idle_breathe_01.max.fbx'); s.frame_set(10); BEK=poz(arm(s))
    for n in SEC: # ör. Professions/Sports_Male_02
        ad=n.split('/')[1]; s=ac(f'{R}/Avatars/{n}/Export/{ad}.fbx'); a=arm(s); D=dinlenme(a); ob=[o for o in s.objects if o.type=='MESH'][0]; me=ob.data
        if ad!='Sports_Male_02': # yalnız baş ve saç gerekir, gövde ortak
            import bmesh; bm=bmesh.new(); bm.from_mesh(me); kf={i for i,m in enumerate(me.materials) if 'body' in m.name}; bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index in kf],context='FACES'); bm.to_mesh(me); bm.free()
        ust={b.name[6:]:(b.parent.name[6:] if b.parent else None) for b in a.data.bones}
        # parmaklar bekleme duruşundaki gibi gevşek kıvrılır, sonra ele bağlanır
        def el(b): 
            while 'Finger' in b: b=ust[b]
            return b
        F={}
        for b in D:
            if 'Finger' not in b: continue
            h=el(b); Hd=BEK[h][0]@D[h][0].T; F[b]=Hd.T@(BEK[b][0]@D[b][0].T) # ele göre dönüş
        yer={}
        def fk(b):
            if b in yer: return yer[b]
            if 'Finger' not in b: yer[b]=(np.eye(3),D[b][1]); return yer[b]
            p=ust[b]; Rp,Tp=fk(p); yer[b]=(F[b],Tp+Rp@(D[b][1]-D[p][1])); return yer[b]
        def ana(b):
            while b not in KEM: b=ust[b]
            return b
        Wm=np.array(ob.matrix_world); g={v.index:v.name[6:] for v in ob.vertex_groups}; V=np.array([v.co for v in me.vertices]); V=(EK@((Wm[:3,:3]@V.T).T+Wm[:3,3]).T).T
        W=np.zeros((len(V),len(KEM))); V2=np.zeros_like(V)
        for i,v in enumerate(me.vertices):
            t=sum(q.weight for q in v.groups) or 1
            for q in v.groups:
                b=g[q.group]; w=q.weight/t
                if b not in D: b='Pelvis'
                Rb,Tb=fk(b); V2[i]+=w*(Rb@(V[i]-D[b][1])+Tb); W[i,KEM.index(ana(b))]+=w
        ob.parent=None; [ob.modifiers.remove(m) for m in list(ob.modifiers)]; ob.matrix_world=__import__('mathutils').Matrix.Identity(4)
        for v,c in zip(me.vertices,V2): v.co=c
        bpy.context.view_layer.objects.active=ob; ob.select_set(True)
        if me.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
        for p in me.polygons: p.use_smooth=True
        ob.vertex_groups.clear(); G=[ob.vertex_groups.new(name=k) for k in KEM]
        for j,k in enumerate(KEM):
            for i in np.nonzero(W[:,j]>1e-4)[0]: G[j].add([int(i)],float(W[i,j]),'REPLACE')
        out={'kem':np.array([D[k][1] for k in KEM]),'ust':np.array(UST),'rest':np.array([D[k][0] for k in KEM]),'mat':[m.name for m in me.materials]}
        for lv,oran in enumerate((1,.36,.1)):
            m=ob.modifiers.new('d','DECIMATE'); m.ratio=oran; m.use_collapse_triangulate=True
            e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); q=e.to_mesh(); q.calc_loop_triangles(); uv=q.uv_layers.active.data; nm=q.corner_normals if hasattr(q,'corner_normals') else None
            kay={};P=[];N=[];U=[];SI=[];SW=[];T=[[] for _ in me.materials]
            for t in q.loop_triangles:
                r=[]
                for l in t.loops:
                    vi=q.loops[l].vertex_index; u=tuple(np.round(uv[l].uv,5)); no=np.array(q.vertices[vi].normal); key=(vi,u,t.material_index)
                    if key not in kay:
                        kay[key]=len(P); P.append(np.array(q.vertices[vi].co)); N.append(no); U.append(u); ws=sorted(((x.weight,x.group) for x in q.vertices[vi].groups),reverse=True)[:4]; tt=sum(w for w,_ in ws) or 1; ws+= [(0,0)]*(4-len(ws)); SI.append([b for _,b in ws]); SW.append([w/tt for w,_ in ws])
                    r.append(kay[key])
                T[t.material_index].append(r)
            out|={f'P{lv}':np.array(P),f'N{lv}':np.array(N),f'U{lv}':np.array(U),f'SI{lv}':np.array(SI),f'SW{lv}':np.array(SW)}
            for i,x in enumerate(T): out[f'T{lv}_{i}']=np.array(x)
            print(ad,lv,len(P),[len(x) for x in T],); e.to_mesh_clear(); ob.modifiers.remove(m)
        np.savez(f'{O}/g_{ad}.npz',**out)
