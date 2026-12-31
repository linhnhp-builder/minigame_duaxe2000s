"""Gói dùng chung: người lái có khớp xương, cây dừa, cột đèn, lan can, thuyền."""
from kit import *

# ---------- Người lái: 16 xương, tư thế đứng thẳng, tay chân buông dọc -Y ----------
JOINT = dict(pelvis=(0, 0, 0), chest=(0, .15, 0), head=(0, .56, -.01), uarmL=(-.205, .47, 0), farmL=(-.205, .175, 0), handL=(-.205, -.085, 0), uarmR=(.205, .47, 0), farmR=(.205, .175, 0), handR=(.205, -.085, 0),
             thighL=(-.105, -.03, 0), shinL=(-.105, -.50, 0), footL=(-.105, -.96, 0), thighR=(.105, -.03, 0), shinR=(.105, -.50, 0), footR=(.105, -.96, 0))
BONES = list(JOINT)
def rider(p):
    M = Model(p, 'rider'); suit = ('#ffffff', .5, .1, 0, 1); cloth = ('#171a24', .72, .0); pad = ('#2b3040', .35, .4); black = ('#0b0c12', .45, .2); neon = lambda g: ('#ffffff', .5, 0, g, 2); glass = ('#0a1020', .05, .85)
    parts = []  # (xương, khoảng đỉnh)
    def part(b, fn):
        n = len(M.bm.verts); fn(); M.bm.verts.ensure_lookup_table(); parts.append((b, n, len(M.bm.verts)))
    ring = lambda rows, mat, n=12, cap=True: M._grid([[(cx+cos(j/n*2*PI)*rx, y, cz+sin(j/n*2*PI)*rz*(1+(.12 if sin(j/n*2*PI) < 0 else 0))) for j in range(n)] for y, rx, rz, cx, cz in rows], mat, True, True, cap)
    # Thân: hông, eo, ngực, vai; lưng gù khí động
    part('torso', lambda: ring([(-.13, .100, .10, 0, .02), (-.08, .158, .135, 0, .022), (-.02, .168, .138, 0, .018), (.05, .160, .124, 0, .008), (.10, .150, .112, 0, 0)], cloth, 18))
    part('torso', lambda: ring([(.085, .154, .116, 0, 0), (.13, .150, .112, 0, 0), (.20, .158, .115, 0, 0), (.31, .188, .125, 0, .005), (.41, .205, .12, 0, .01), (.48, .175, .10, 0, .012), (.53, .085, .075, 0, .005), (.565, .062, .062, 0, 0)], suit, 18))
    def back():
        M.tube([(0, .24, .105), (0, .34, .150), (0, .44, .150), (0, .51, .085)], [.05, .085, .085, .04], pad, 10, flat=.55)
        for s in (-1, 1):
            M.tube([(s*.150, .455, .085), (s*.075, .36, .165), (s*.02, .25, .135)], .010, neon(3.6), 6); M.tube([(s*.155, .33, .105), (s*.09, .24, .125), (s*.035, .17, .125)], .007, neon(2), 6)
            M.tube([(s*.10, .44, -.105), (s*.13, .32, -.128), (s*.10, .18, -.122)], .008, pad, 6)
    part('chest', back)
    part('pelvis', lambda: (M.box(.30, .05, .22, 0, .06, .012, pad, .012), M.box(.07, .04, .02, 0, .06, -.115, ('#c9ced8', .25, .9), .005), M.box(.20, .10, .03, 0, -.035, .150, pad, .012, -.12)))
    # Mũ bảo hiểm: vỏ thuôn đuôi, kính chắn, cằm
    def helmet():
        rows = []; n = 20
        for i in range(12):
            a = -PI*.40+i/11*PI*.90; y = sin(a); r = cos(a)
            rows.append([(cos(j/n*2*PI)*.128*r*(1-.10*max(0, -y)), .155+y*.142, -.015+sin(j/n*2*PI)*.152*r*(1.12 if sin(j/n*2*PI) > 0 else 1)+.02*max(0, y)) for j in range(n)])
        M._grid(rows, suit, True, True, True)
        M._grid([[(cos(a)*.1235*k, .155+yy, -.022+sin(a)*.157*k) for a in [PI+.42+q/12*(PI-.84) for q in range(13)]] for yy, k in ((-.045, 1.0), (-.02, 1.05), (.02, 1.07), (.055, 1.03), (.075, .955))], glass, False, True)
        M.tube([(-.10, .062, -.095), (-.055, .052, -.165), (0, .050, -.185), (.055, .052, -.165), (.10, .062, -.095)], [.028, .032, .034, .032, .028], pad, 8)
        M.tube([(0, .295, -.05), (0, .305, .04), (0, .255, .14), (0, .20, .19)], [.012, .02, .02, .008], black, 8)
        for s in (-1, 1): M.tube([(s*.112, .21, -.07), (s*.130, .20, .02), (s*.105, .17, .11)], .007, neon(3), 6); M.cyl(.03, .03, .012, s*.128, .14, -.02, pad, 12, 0, 0, PI/2)
        M.box(.11, .012, .01, 0, .12, .158, ('#ff1838', .5, 0, 3.2)); M.cyl(.062, .07, .06, 0, .0, 0, cloth, 12)
    n = len(M.bm.verts); helmet(); M.bm.verts.ensure_lookup_table(); bmesh.ops.transform(M.bm, matrix=Matrix.Translation(JOINT['head']), verts=[M.bm.verts[i] for i in range(n, len(M.bm.verts))]); parts.append(('head', n, len(M.bm.verts)))
    for s, S in ((-1, 'L'), (1, 'R')):
        x = s*.205
        # Tay: cơ vai, bắp tay, cùi chỏ bọc giáp, cẳng tay, găng nắm đấm
        def arm():
            ring([(.525, .035, .045, x-s*.03, 0), (.50, .070, .076, x-s*.012, 0), (.45, .078, .082, x, 0), (.37, .066, .070, x, .0), (.29, .060, .064, x, 0), (.21, .050, .054, x, 0), (.175, .050, .055, x, 0), (.14, .053, .056, x, 0), (.08, .055, .056, x, 0), (.0, .046, .046, x, 0), (-.075, .036, .036, x, 0)], suit, 12)
        part('arm'+S, arm)
        part('uarm'+S, lambda: (M.sph(.088, x+s*.008, .475, 0, pad, .98, .8, 1, 12), M.tube([(x+s*.069, .40, -.03), (x+s*.066, .30, -.02), (x+s*.054, .21, 0)], .006, neon(2.6), 6)))
        part('farm'+S, lambda: (M.sph(.054, x, .172, .022, pad, 1, 1.15, .95, 10), M.box(.03, .17, .085, x+s*.045, .06, .0, pad, .012)))
        def hand():
            ring([(-.045, .043, .044, x, 0), (-.09, .045, .044, x, 0), (-.105, .040, .038, x, 0)], black, 10)
            M.box(.062, .078, .088, x, -.135, -.004, black, .016)
            for i in range(4): M.box(.066, .021, .030, x, -.172, -.033+i*.0215, pad, .007)
            M.tube([(x-s*.030, -.115, -.035), (x-s*.040, -.150, -.050), (x-s*.012, -.172, -.055)], [.014, .015, .012], black, 7)
        part('hand'+S, hand)
        h = s*.105
        # Chân: đùi, gối bọc giáp, bắp chân, ủng
        part('leg'+S, lambda: ring([(.02, .080, .10, h, 0), (-.05, .098, .110, h, 0), (-.16, .092, .102, h, 0), (-.30, .078, .086, h, 0), (-.42, .064, .070, h, 0), (-.50, .060, .066, h, 0), (-.56, .061, .068, h, .004), (-.66, .062, .072, h, .012), (-.78, .050, .058, h, .008), (-.90, .040, .046, h, 0)], cloth, 12))
        part('thigh'+S, lambda: (M.box(.035, .26, .11, h+s*.078, -.20, 0, suit, .014), M.tube([(h+s*.099, -.08, 0), (h+s*.099, -.20, 0), (h+s*.088, -.33, 0)], .007, neon(1.8), 6)))
        part('shin'+S, lambda: (M.sph(.070, h, -.495, -.028, pad, .95, 1.2, .82, 12), M.box(.075, .22, .04, h, -.66, -.062, pad, .014), M.tube([(h+s*.055, -.58, -.03), (h+s*.058, -.72, -.01)], .006, neon(1.8), 6), ring([(-.70, .066, .075, h, .010), (-.72, .068, .077, h, .010), (-.86, .056, .064, h, .004), (-.93, .054, .062, h, 0)], black, 12)))
        def foot():
            M._grid([[(h+cx, y, z) for cx, y in ((-.042*w, b), (.042*w, b), (.046*w, b+t*.35), (.034*w, b+t), (-.034*w, b+t), (-.046*w, b+t*.35))] for z, w, b, t in ((.085, .82, -1.045, .11), (.03, 1, -1.045, .15), (-.05, 1.02, -1.045, .12), (-.12, 1.05, -1.045, .085), (-.17, .92, -1.04, .065), (-.20, .55, -1.03, .04))], black, True, True, True)
            M.box(.092, .022, .285, h, -1.05, -.055, ('#2a2e3a', .8), .006); M.box(.096, .018, .05, h, -.965, -.045, pad, .004); M.box(.05, .02, .012, h, -1.0, .088, neon(2.2))
        part('foot'+S, foot)
    ids = {b: i for i, b in enumerate(BONES)}; owner = np.zeros(len(M.bm.verts), 'i'); names = []
    for k, (b, a, z) in enumerate(parts): owner[a:z] = k; names.append(b)
    pos = {tuple(np.round(v.co, 4)): owner[i] for i, v in enumerate(M.bm.verts)}
    def skin(P):
        out = np.zeros((len(P), 3), 'i'); chain = {'armL': ('uarmL', 'farmL', 'handL'), 'armR': ('uarmR', 'farmR', 'handR'), 'legL': ('thighL', 'shinL', 'footL'), 'legR': ('thighR', 'shinR', 'footR')}
        for i, q in enumerate(P):
            b = names[pos[tuple(np.round(q, 4))]]; y = q[1]
            if b == 'torso': t = min(1, max(0, (y+.0)/.24)); out[i] = (ids['pelvis'], ids['chest'], round(t*t*(3-2*t)*255))
            elif b in chain:
                A, B, C = chain[b]; r = .055 if b[0] == 'a' else .07; j = JOINT[B][1]; k = JOINT[C][1]
                if y > (j+k)/2:
                    t = min(1, max(0, (j+r-y)/(2*r))); par = 'chest' if b[0] == 'a' else 'pelvis'; up = min(1, max(0, (y-JOINT[A][1]-.0)/.06))
                    out[i] = (ids[A], ids[par], round(up*.6*255)) if up > 0 else (ids[A], ids[B], round(t*t*(3-2*t)*255))
                else: t = min(1, max(0, (k+.03-y)/.06)); out[i] = (ids[B], ids[C], round(t*255))
            else: out[i] = (ids[b], ids[b], 0)
        return out
    finish(p, M, 48, ao=.85, ground=False, dist=.35, skin=skin)

def palm(p, name, lean, h, nf, seed, lo=False):
    M = Model(p, name+('~' if lo else '')); R = random.Random(seed); tr = ('#6b5340', .9); tr2 = ('#4c3a30', .9); pts = [(lean*(k/6)**1.7, h*k/6, 0) for k in range(7)]
    M.tube(pts, [.27, .19, .165, .15, .14, .13, .15], tr, 5 if lo else 8)
    for i in range(1, 1 if lo else 8): k = i/11; M.cyl(.185-.05*k, .175-.05*k, .07, lean*k**1.7, h*k, 0, tr2, 9)
    X = lean
    for i in range(0 if lo else 4): a = i*1.26; M.sph(.17, X+cos(a)*.24, h-.22, sin(a)*.24, ('#8a7a2a', .6) if i % 2 else ('#4f7a2c', .6), 1, 1.15, 1, 8)
    for i in range(nf):
        a = i/nf*2*PI+R.uniform(-.15, .15); up = 1.1 if i % 3 == 0 else .55 if i % 3 == 1 else .1; L = 3.3+R.random()*.7; c, s = cos(a), sin(a); g = ['#2f7d3a', '#3f9142', '#23653a'][i % 3]
        f = lambda k: Vector((X+c*L*k*(1-.12*k), h+up*sin(k*2.2)-k*k*(1.75+.3*(1-up)), s*L*k*(1-.12*k)))
        if not lo: M.tube([f(k/4) for k in range(5)], [.05, .04, .03, .018, .008], '#7c8a3a', 3)
        N = 3 if lo else 9
        for k in range(0 if lo else 1, N):
            A, B = f(k/N), f(min(1, (k+(1 if lo else .62))/N)); w = 1.05*sin(.35+(k+.5*lo)/N*2.55)**.8
            for q in (-1, 1):
                T = f(min(1, (k+(1.1 if lo else 1.5))/N))+Vector((-s*w*q, -.42*w-.05, c*w*q)); M.quad([A, B, T], (g, .55), smooth=False); M.quad([B, A, T], (g, .55))
    finish(p, M, 40, ao=.8, samples=16)

def misc(p):
    met = ('#3a4152', .4, .7); wht = ('#e9edf2', .55); red = ('#d8262e', .6)
    M = Model(p, 'coc'); M.box(.22, .85, .22, 0, .42, 0, wht, .025, top=.86); M.box(.205, .22, .205, 0, .74, 0, red, .02, top=.96); M.box(.10, .06, .01, 0, .52, .108, ('#ffd23a', .4, 0, 2.2)); finish(p, M)
    M = Model(p, 'guard')  # hộ lan tôn sóng dài 4 m theo trục x
    for x in (-1, 1): M.box(.12, .95, .10, x, .40, -.09, ('#8b93a0', .5, .5), .012)
    M._grid([[(x, .72+y, z) for y, z in ((-.17, 0), (-.13, .05), (-.05, .05), (0, 0), (.05, .05), (.13, .05), (.17, 0))] for x in (-2, 2)], ('#c4cbd4', .3, .75), False, False); M._grid([[(x, .72+y, z-.012) for y, z in ((-.17, 0), (0, 0), (.17, 0))] for x in (2, -2)], ('#8b93a0', .5, .5), False, False)
    M.box(.10, .10, .015, 0, .72, .055, ('#ff8a1f', .4, 0, 2.6)); finish(p, M)
    M = Model(p, 'balus')  # lan can con tiện ven biển dài 4 m
    M.box(4, .14, .34, 0, .07, 0, wht, .02); M.box(4, .13, .30, 0, .93, 0, wht, .03); M.box(.34, 1.08, .36, -1.83, .54, 0, wht, .03); M.sph(.17, -1.83, 1.2, 0, wht, n=10)
    for i in range(6): M.lathe([(.06, .13), (.12, .34), (.05, .66), (.09, .86)], wht, 6, -1.28+i*.58)
    finish(p, M)
    M = Model(p, 'lamplotus')
    M.lathe([(.28, 0), (.24, .3), (.10, .5), (.075, 5.8), (.12, 6)], wht, 10)
    for i in range(6): a = i*PI/3; M.tube([(cos(a)*.08, 5.7, sin(a)*.08), (cos(a)*.42, 6.05, sin(a)*.42), (cos(a)*.40, 6.6, sin(a)*.40), (cos(a)*.24, 6.85, sin(a)*.24)], [.05, .10, .08, .02], ('#ffd6ea', .5, 0, .35), 6, flat=.35)
    M.sph(.27, 0, 6.45, 0, ('#fff2d8', .4, 0, 5), n=12); finish(p, M)
    M = Model(p, 'lampold'); iron = ('#20262b', .5, .6)
    M.lathe([(.22, 0), (.20, .35), (.09, .6), (.055, 1), (.05, 4.2), (.08, 4.3)], iron, 10)
    for s in (-1, 1):
        M.tube([(0, 3.9, 0), (s*.3, 4.35, 0), (s*.62, 4.3, 0), (s*.68, 4.1, 0)], .025, iron, 6); M.lathe([(.10, 3.55), (.17, 3.65), (.19, 3.95), (.05, 4.12)], ('#ffd08a', .4, 0, 4.2), 8, s*.68); M.lathe([(.23, 3.96), (.08, 4.14), (.02, 4.22)], iron, 8, s*.68)
    finish(p, M)
    M = Model(p, 'lampwood'); wood = ('#5a4433', .9)
    M.tube([(0, 0, 0), (.04, 3.2, 0), (0, 6.4, 0)], [.13, .11, .09], wood, 7); M.box(1.5, .09, .09, 0, 5.9, 0, wood); M.tube([(0, 5.2, .05), (0, 5.5, .8), (0, 5.45, 1.5)], .03, met, 6); M.lathe([(.30, 5.12), (.10, 5.36), (.03, 5.46)], ('#2f6e63', .5, .4), 10, 0, 1.5); M.sph(.11, 0, 5.12, 1.5, ('#ffd9a0', .4, 0, 7), n=8)
    for s in (-1, 1): M.cyl(.05, .05, .14, s*.6, 6.0, 0, wht, 7)
    finish(p, M)
    # Thuyền đánh cá miền Trung: thân xanh, viền đỏ, mắt thuyền, cờ
    M = Model(p, 'fishboat'); blue = ('#1f6fb0', .55); dk = ('#123c60', .7); W = lambda z: 1.35*max(0, 1-abs(z/5.6)**2.6)
    sect = lambda z: [(-W(z)-.12, 1.55+.045*z*z*(1.25 if z < 0 else .8)), (-W(z), .95+.03*z*z), (-W(z)*.62, .15), (0, -.25), (W(z)*.62, .15), (W(z), .95+.03*z*z), (W(z)+.12, 1.55+.045*z*z*(1.25 if z < 0 else .8))]
    Z = [-5.55, -4.6, -3, -1, 1, 3, 4.6, 5.5]; M._grid([[(x, y, z) for x, y in sect(z)][::-1] for z in Z], blue, False, True); M._grid([[(x*.9, y+.02, z) for x, y in sect(z)] for z in Z], dk, False, True)
    for s in (-1, 1):
        M.tube([(s*(W(z)+.13), 1.55+.045*z*z*(1.25 if z < 0 else .8), z) for z in Z], .09, red, 6); M.tube([(s*(W(z)+.02), 1.05+.03*z*z, z) for z in Z], .05, ('#f2e6c8', .6), 5)
        M.sph(.22, s*(W(-4.5)+.02), 2.0, -4.35, wht, .35, .8, 1.3, 10); M.sph(.10, s*(W(-4.5)+.09), 2.0, -4.42, ('#0a0a0a', .3), .35, 1, 1, 8)
    M.box(2.3, .06, 8, 0, 1.12, 0, ('#8a6a44', .9)); M.box(1.7, 1.45, 2.3, 0, 1.85, 2.1, ('#e8ddbf', .7), .06); M.box(2.1, .12, 2.9, 0, 2.65, 2.1, blue, .03)
    for x in (-.45, .45): M.box(.55, .6, .05, x, 2.05, .93, ('#ffd9a0', .4, 0, 2.6))
    M.tube([(0, 1.1, -.6), (0, 5.4, -.5)], [.08, .05], ('#8a6a44', .9), 6); M.quad([(0, 4.3, -.5), (0, 5.2, -.5), (0, 5.2, .9), (0, 4.3, .9)], ('#e02a24', .7, 0, .5), True)
    for i in range(6): M.sph(.12, 0, 4.0-i*.42, -.5+i*.42, ('#fff0c8', .4, 0, 5), n=6)
    finish(p, M)
    M = Model(p, 'thung'); bam = ('#b08a50', .9); M.lathe([(.35, 0), (.85, .12), (1.12, .42), (1.18, .72), (1.10, .74), (1.02, .46), (.7, .2)], bam, 18); M.lathe([(1.15, .68), (1.21, .74), (1.13, .80), (1.08, .74)], ('#6d4a28', .9), 18); M.tube([(-.9, .3, .2), (.9, 1.0, -.4)], .03, '#7a5a34', 5); finish(p, M)
def build(out):
    p = Pack('common'); rider(p); palm(p, 'palmA', 1.7, 7.4, 11, 1); palm(p, 'palmB', .5, 8.6, 12, 2); palm(p, 'palmA', 1.7, 7.4, 11, 1, True); palm(p, 'palmB', .5, 8.6, 12, 2, True); misc(p); save(p, out)
