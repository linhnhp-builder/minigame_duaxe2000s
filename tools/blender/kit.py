"""Bộ công cụ dựng model cho Xé Gió bằng Blender (bpy 5.x).

Toạ độ theo game: x sang phải, y lên trên, z hướng về phía đường. Đơn vị mét.
Mỗi model = nhiều khối bmesh, gán vật liệu theo mặt, bóng khuất (AO) nướng bằng Cycles vào màu đỉnh,
rồi nén thành một gói .bin cho từng chặng. Game không cần texture nên hình luôn nét ở mọi khoảng cách.
"""
import bpy, bmesh, math, random, struct, json, gzip, sys
import numpy as np
from mathutils import Matrix, Vector, Euler, noise
PI = math.pi
sin, cos = math.sin, math.cos

def lin(h):
    h = h.lstrip('#'); h = ''.join(x*2 for x in h) if len(h) == 3 else h; c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in c)

class Pack:
    def __init__(self, name): self.name, self.mats, self.keys, self.models = name, [], {}, {}
    def mat(self, c, r=.75, m=0., g=0., t=0):
        k = (c, r, m, g, t)
        if k not in self.keys: self.keys[k] = len(self.mats); self.mats.append((lin(c), r, m, g, t))
        return self.keys[k]

class Model:
    def __init__(self, pack, name): self.pack, self.name, self.bm = pack, name, bmesh.new(); self.R = random.Random(name); self.tone = self.bm.faces.layers.float.new('tone')
    # --- nền tảng ---
    def _m(self, m): return m if isinstance(m, int) else self.pack.mat(*m) if isinstance(m, tuple) else self.pack.mat(m)
    def _place(self, verts, at, mat, smooth):
        if at is not None: bmesh.ops.transform(self.bm, matrix=at, verts=verts)
        fs = {f for v in verts for f in v.link_faces}; mi = self._m(mat)
        for f in fs: f.material_index = mi; f.smooth = smooth; f[self.tone] = 1.
        return verts
    @staticmethod
    def at(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=(1, 1, 1)):
        return Matrix.Translation((x, y, z)) @ Euler((rx, ry, rz), 'XYZ').to_matrix().to_4x4() @ Matrix.Diagonal((*s, 1))
    def box(self, w, h, d, x, y, z, mat, bev=0, rx=0, ry=0, rz=0, top=1.):
        v = bmesh.ops.create_cube(self.bm, size=1)['verts']
        for p in v:
            k = top if p.co.y > 0 else 1; p.co = Vector((p.co.x*w*k, p.co.y*h, p.co.z*d*k))
        if bev:
            e = list({e for p in v for e in p.link_edges})
            v = list({q for f in bmesh.ops.bevel(self.bm, geom=e, offset=bev, segments=1, affect='EDGES', profile=.5)['faces'] for q in f.verts} | {p for p in v if p.is_valid})
        return self._place(v, self.at(x, y, z, rx, ry, rz), mat, False)
    def cyl(self, r1, r2, h, x, y, z, mat, n=12, rx=0, ry=0, rz=0, smooth=True, cap=True):
        v = bmesh.ops.create_cone(self.bm, cap_ends=cap, segments=n, radius1=max(r1, .001), radius2=max(r2, .001), depth=h)['verts']
        bmesh.ops.transform(self.bm, matrix=Matrix.Rotation(-PI/2, 4, 'X'), verts=v)
        return self._place(v, self.at(x, y, z, rx, ry, rz), mat, smooth)
    def sph(self, r, x, y, z, mat, sx=1, sy=1, sz=1, n=12, rx=0, ry=0, rz=0):
        v = bmesh.ops.create_uvsphere(self.bm, u_segments=n, v_segments=max(5, int(n*.65)), radius=r)['verts']
        return self._place(v, self.at(x, y, z, rx, ry, rz, (sx, sy, sz)), mat, True)
    def _grid(self, rows, mat, close=True, smooth=True, cap=False, at=None):
        V = [[self.bm.verts.new(p) for p in r] for r in rows]; n = len(rows[0])
        for a, b in zip(V, V[1:]):
            for j in range(n if close else n-1):
                k = (j+1) % n
                q = [a[j], a[k], b[k], b[j]]; q = [v for i, v in enumerate(q) if (v.co-q[i-1].co).length > 1e-6]
                if len(q) >= 3:
                    try: self.bm.faces.new(q)
                    except ValueError: pass
        if cap:
            for r, rev in ((V[0], True), (V[-1], False)):
                try: self.bm.faces.new(r[::-1] if rev else r)
                except ValueError: pass
        return self._place([v for r in V for v in r], at, mat, smooth)
    def lathe(self, prof, mat, n=16, x=0, z=0, y=0, smooth=True, sq=None, turn=0):
        """prof = [(bán kính, cao)]; sq=số cạnh thì thành tháp nhiều cạnh."""
        n = sq or n
        rows = [[(x+sin(j/n*2*PI+turn)*max(r, .001), y+h, z+cos(j/n*2*PI+turn)*max(r, .001)) for j in range(n)] for r, h in prof]
        return self._grid(rows, mat, True, smooth and not sq, True)
    def tube(self, pts, rad, mat, n=8, cap=True, smooth=True, flat=1.):
        P = [Vector(p) for p in pts]; R = rad if isinstance(rad, (list, tuple)) else [rad]*len(P); rows = []; prev = None
        for i, p in enumerate(P):
            d = (P[min(i+1, len(P)-1)]-P[max(i-1, 0)]).normalized()
            s = prev if prev is not None else (Vector((1, 0, 0)) if abs(d.x) < .9 else Vector((0, 0, 1)))
            u = d.cross(s).normalized(); s = u.cross(d).normalized(); prev = s
            rows.append([p+s*cos(j/n*2*PI)*R[i]+u*sin(j/n*2*PI)*R[i]*flat for j in range(n)])
        return self._grid(rows, mat, True, smooth, cap)
    def prism(self, poly, d, mat, x=0, y=0, z=0, rx=0, ry=0, rz=0, bev=0):
        """Đa giác (x,y) đùn dày d theo z, tâm ở giữa."""
        a = [self.bm.verts.new((px, py, d/2)) for px, py in poly]; b = [self.bm.verts.new((px, py, -d/2)) for px, py in poly]
        area = sum(poly[i-1][0]*poly[i][1]-poly[i][0]*poly[i-1][1] for i in range(len(poly)))
        if area < 0: a.reverse(); b.reverse()
        fs = [self.bm.faces.new(a), self.bm.faces.new(b[::-1])]; n = len(a)
        for i in range(n): self.bm.faces.new([a[i], b[i], b[(i+1) % n], a[(i+1) % n]])
        if bev: 
            e = list({e for f in fs for e in f.edges}); r = bmesh.ops.bevel(self.bm, geom=e, offset=bev, segments=1, affect='EDGES'); vs = list({v for f in r['faces'] for v in f.verts} | {v for v in a+b if v.is_valid})
        else: vs = a+b
        return self._place(vs, self.at(x, y, z, rx, ry, rz), mat, False)
    def quad(self, pts, mat, two=False, smooth=False):
        v = [self.bm.verts.new(p) for p in pts]; f = self.bm.faces.new(v); f.material_index = self._m(mat); f.smooth = smooth; f[self.tone] = 1.
        if two: self.quad(pts[::-1], mat)
        return v
    # --- cao cấp ---
    def wall_arch(self, w, h, d, holes, mat, x=0, y=0, z=0, ry=0):
        """Tường có cửa vòm. holes = [(tâm x, rộng, cao tới chân vòm)]. Mỗi cửa là một khe trong đa giác."""
        poly = [(-w/2, 0)]
        for cx, cw, ch in sorted(holes):
            r = cw/2; poly += [(cx-r, 0), (cx-r, ch)]+[(cx-cos(a*PI/8)*r, ch+sin(a*PI/8)*r) for a in range(1, 8)]+[(cx+r, ch), (cx+r, 0)]
        poly += [(w/2, 0), (w/2, h), (-w/2, h)]
        return self.prism(poly, d, mat, x, y, z, 0, ry)
    def roof(self, w, d, h, mat, x, y, z, curl=.35, over=.4, ry=0, ridge=.5, n=6):
        """Mái ngói Việt: bốn mái, đao cong ở góc."""
        rows = []; W, D = w/2+over, d/2+over
        for i in range(n+1):
            k = i/n; sag = k**1.45; hw = W*(1-k)+w/2*ridge*k; hd = D*(1-k)+.02*k; row = []
            for (ax, az), (bx, bz) in (((-1, 1), (1, 1)), ((1, 1), (1, -1)), ((1, -1), (-1, -1)), ((-1, -1), (-1, 1))):
                for j in range(5):
                    t = j/5; c = abs(t*2-1)**4 if j else 1.; row.append(((ax+(bx-ax)*t)*hw, sag*h+c*curl*(1-k)**2, (az+(bz-az)*t)*hd))
            rows.append(row)
        self._grid(rows, mat, True, True, False, self.at(x, y, z, 0, ry)); self._grid([[(p[0]*.97, p[1]-.12, p[2]*.97) for p in rows[0]], [(p[0]*.6, p[1]*0+.1, p[2]*.6) for p in rows[0]]][::-1], mat, True, False, False, self.at(x, y, z, 0, ry))
    def rock(self, r, seed, mats, s=(1, 1, 1), x=0, y=0, z=0, sub=4, amp=.35, freq=1., strata=0., cut=0., keep=1500, cap=None, capn=.55, base=-.05):
        """Khối đá tự nhiên: cầu chia nhỏ, nhiễu nhiều lớp, vân tầng, rồi Decimate."""
        t = bmesh.new(); bmesh.ops.create_icosphere(t, subdivisions=sub, radius=1); O = Vector((seed*7.3, seed*3.1, seed*1.7))
        for v in t.verts:
            n = v.co.normalized(); q = n*freq; k = noise.fractal(q*1.3+O, .9, 2.1, 5)*amp+abs(noise.noise(q*3.1+O))*amp*.5
            k -= cut*max(0, noise.noise(Vector((n.x*3.2, n.y*.6, n.z*3.2))+O))
            p = Vector((n.x*s[0], n.y*s[1], n.z*s[2]))*r*(1+k)
            if strata: b = p.y/strata; p.x *= 1+.05*sin(b*2*PI+n.x*2); p.z *= 1+.05*sin(b*2*PI+n.z*3)
            p.y = max(p.y, base*r); v.co = p
        me = bpy.data.meshes.new('r'); t.to_mesh(me); t.free(); o = bpy.data.objects.new('r', me); bpy.context.scene.collection.objects.link(o)
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, keep/len(me.polygons)); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        n0 = len(self.bm.verts); f0 = len(self.bm.faces); self.bm.from_mesh(e); self.bm.verts.ensure_lookup_table(); self.bm.faces.ensure_lookup_table(); self.bm.normal_update()
        ids = [self._m(q) for q in mats]; ci = self._m(cap) if cap else None; H = r*s[1]
        for i in range(f0, len(self.bm.faces)):
            f = self.bm.faces[i]; c = f.calc_center_median(); g = noise.noise(Vector((c.x*.9/r, c.y*.25/r, c.z*.9/r))*3+O)
            f.material_index = ci if ci is not None and f.normal.y > capn-g*.35 and c.y > 0 else ids[min(len(ids)-1, max(0, int((g*.9+.5)*len(ids))))]
            f.smooth = True; f[self.tone] = round((.86+.30*noise.noise(c*1.6/r+O)+.12*(c.y/max(H, .1)))*8)/8
        vs = [self.bm.verts[i] for i in range(n0, len(self.bm.verts))]; bmesh.ops.transform(self.bm, matrix=self.at(x, y, z), verts=vs); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return vs
    def blob(self, r, x, y, z, mat, seed=1, sy=.8, sub=2, amp=.3, tone=(.7, 1.25)):
        """Tán lá: cụm lồi lõm, sáng ở trên, tối ở dưới."""
        v = bmesh.ops.create_icosphere(self.bm, subdivisions=sub, radius=r)['verts']; O = Vector((seed*3.7, seed*1.3, seed*5.1))
        for p in v: p.co *= 1+noise.noise(p.co*1.9/r+O)*amp*2; p.co.y *= sy
        self._place(v, self.at(x, y, z), mat, False)
        for f in {f for p in v for f in p.link_faces}: k = max(0, min(1, (f.calc_center_median().y-y)/(r*sy)*.5+.5)); f[self.tone] = tone[0]+(tone[1]-tone[0])*k+self.R.uniform(-.08, .08)
    def shade(self, fn):
        for f in self.bm.faces: f[self.tone] *= fn(f.calc_center_median(), f.normal)

def finish(pack, M, sharp=38, ao=1., ground=True, dist=None, samples=24, skin=None):
    """Tam giác hoá, nướng AO, gộp đỉnh trùng, lưu vào pack."""
    bmesh.ops.triangulate(M.bm, faces=[f for f in M.bm.faces if len(f.verts) > 3]); M.bm.normal_update()
    me = bpy.data.meshes.new(M.name); M.bm.to_mesh(me); ob = bpy.data.objects.new(M.name, me); S = bpy.context.scene; S.collection.objects.link(ob)
    me.set_sharp_from_angle(angle=math.radians(sharp)); nl = len(me.loops)
    me.attributes.new('ao', 'BYTE_COLOR', 'CORNER') if False else me.color_attributes.new('ao', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = me.color_attributes['ao']; me.color_attributes.render_color_index = 0
    size = max(ob.dimensions) or 1; gp = None
    if ground:
        bpy.ops.mesh.primitive_plane_add(size=size*6); gp = bpy.context.object; gp.rotation_euler = (PI/2, 0, 0)
    mt = bpy.data.materials.get('ao') or bpy.data.materials.new('ao')
    mi = np.empty(len(me.polygons), 'i'); me.polygons.foreach_get('material_index', mi)  # clear() đưa chỉ số về 0 nên đọc trước
    me.materials.clear(); [me.materials.append(mt) for _ in range(len(pack.mats))]
    S.world.light_settings.distance = dist or max(1.5, size*.22); S.cycles.samples = samples
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    a = np.empty(nl*4, 'f'); me.color_attributes['ao'].data.foreach_get('color', a); a = a[::4]
    li = np.empty(nl, 'i'); me.loops.foreach_get('vertex_index', li); co = np.empty(len(me.vertices)*3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    no = np.empty(nl*3, 'f'); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3)
    mi = np.repeat(mi, 3); tn = np.empty(len(me.polygons), 'f'); me.attributes['tone'].data.foreach_get('value', tn); tn = np.repeat(tn, 3)
    # AO trung bình theo đỉnh để không lốm đốm
    s = np.zeros(len(co)); c = np.zeros(len(co)); np.add.at(s, li, a); np.add.at(c, li, 1); va = (s/np.maximum(c, 1))[li]; a = va*.85+a*.15
    k = 1-ao*(1-np.clip(a*1.12, 0, 1)**1.25)*.86; mats = pack.mats; base = np.array([m[0] for m in mats])[mi]; glow = np.array([m[3] for m in mats])[mi]
    k = np.where(glow > .6, .55+.45*k, k); rgb = np.clip(base*(k*np.clip(tn, .3, 1.8))[:, None], 0, 1); srgb = np.where(rgb <= .0031308, rgb*12.92, 1.055*np.power(np.maximum(rgb, 1e-9), 1/2.4)-.055)
    P = co[li]; w = skin(P) if skin else None
    lo, hi = P.min(0), P.max(0); ext = np.maximum(hi-lo, 1e-4)
    q = np.rint((P-lo)/ext*65535).astype('u2'); n8 = np.rint(np.clip(no, -1, 1)*127).astype('i1'); c8 = np.rint(srgb*63).astype('i')*4; c8 = np.clip(c8, 0, 255).astype('u1')
    rows = np.concatenate([q.astype('i4'), n8.astype('i4'), c8.astype('i4'), mi[:, None].astype('i4')]+([w.astype('i4')] if w is not None else []), 1)
    uq, idx = np.unique(rows, axis=0, return_inverse=True); idx = idx.reshape(-1)
    # Xếp lại đỉnh theo thứ tự dùng: nén tốt hơn và GPU đọc nhanh hơn
    order = np.full(len(uq), -1, 'i8'); nx = 0
    for i in idx:
        if order[i] < 0: order[i] = nx; nx += 1
    inv = np.argsort(order); uq = uq[inv]; idx = order[idx]
    assert len(uq) < 65536, M.name
    pack.models[M.name] = dict(v=len(uq), t=len(idx)//3, lo=[round(float(x), 4) for x in lo], ex=[round(float(x), 4) for x in ext], rows=uq, idx=idx, skin=w is not None)
    if KEEP: ob.location = (KEEP[0], 0, 0); KEEP[0] += size*1.2
    else: bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    if gp: bpy.data.objects.remove(gp)
    M.bm.free(); print(f'  {M.name:14s} {len(uq):6d} đỉnh {len(idx)//3:6d} tam giác', flush=True)
KEEP = None

def save(pack, out):
    """Định dạng: 'XG01', độ dài tiêu đề, JSON, rồi từng kênh nối liền. Cả tệp nén gzip."""
    head = dict(mats=[[*(round(c, 4) for c in m[0]), m[1], m[2], m[3], m[4]] for m in pack.mats], models={}); blob = b''
    for n, m in pack.models.items():
        r = m['rows']
        parts = [r[:, 0:3].astype('<u2').T.tobytes(), r[:, 3:6].astype('i1').T.tobytes(), r[:, 6:9].astype('u1').T.tobytes(), r[:, 9].astype('u1').tobytes()]
        if m['skin']: parts.append(r[:, 10:13].astype('u1').T.tobytes())
        parts.append(m['idx'].astype('<u2').tobytes()); b = b''.join(parts); b += b'\0'*(-len(b) % 4)
        head['models'][n] = [len(blob), m['v'], m['t'], m['lo'], m['ex'], int(m['skin'])]; blob += b
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' '*(-len(h) % 4); raw = b'XG01'+struct.pack('<I', len(h))+h+blob
    z = gzip.compress(raw, 9, mtime=0); open(out, 'wb').write(z); print(f'{pack.name}: {len(raw)//1024} KB, nén {len(z)//1024} KB, {sum(m["t"] for m in pack.models.values())} tam giác', flush=True)

def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'
    S.world = bpy.data.worlds.new('w'); S.render.bake.use_clear = True; S.render.bake.margin = 0
