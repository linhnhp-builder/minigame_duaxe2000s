"""Danh thắng từng chặng. Dựng theo dáng công trình thật, giản lược để nhận ra ngay khi chạy 250 km/h."""
from kit import *
MET = ('#3a4152', .4, .7); WHT = ('#eef0ee', .6); GLS = ('#16263a', .08, .8); DARK = ('#15171f', .7)
LIT = lambda c='#ffcf86', g=2.2: (c, .5, 0, g)

def windows(M, w, h, x, y, z, nx, ny, mat=LIT(), frame=WHT, ww=.55, hh=.6, d=.06, ry=0, dark=.35):
    c, s = cos(ry), sin(ry)
    for i in range(nx):
        for j in range(ny):
            px = -w/2+(i+.5)*w/nx; py = y+(j+.5)*h/ny; m = GLS if M.R.random() < dark else mat
            M.box(w/nx*ww*1.18, h/ny*hh*1.1, d*.6, x+px*c, py, z-px*s, frame, 0, 0, ry); M.box(w/nx*ww, h/ny*hh, d, x+px*c+s*.03, py, z-px*s+c*.03, m, 0, 0, ry)
def steps(M, w, n, x, y, z, mat, dh=.18, dd=.32):
    for i in range(n): M.box(w, dh, dd*(n-i), x, y+dh*(i+.5), z-dd*(n-i)/2+dd*n, mat)
def person(M, x, y, z, coat, ry=0, hat=True, bend=.0):
    M.lathe([(.16, 0), (.20, .5), (.17, .9)], '#2a2a38', 7, x, z, y); M.lathe([(.18, .85), (.22, 1.15), (.10, 1.42)], coat, 7, x, z, y); M.sph(.11, x, y+1.55, z, '#c99a72', n=8)
    if hat: M.lathe([(.36, 1.56), (.02, 1.84)], ('#e8d5a0', .8), 10, x, z, y)
def cham(M, x, z, s, brick, dark):
    """Tháp Chăm: thân gạch có trụ ốp, cửa giả vòm nhọn, ba tầng mái thu nhỏ."""
    b = lambda w, h, y, m=brick, bev=.08: M.box(w*s, h*s, w*s, x, y*s, z, m, bev*s)
    b(7.4, .9, .45, dark); b(6.8, .5, 1.1); b(6, 5.4, 4)
    for sx in (-1, 1):
        for k in (-1, -.34, .34, 1):
            M.box(.55*s, 5.2*s, .5*s, x+k*2.75*s, 4*s, z+sx*3*s, brick, .05); M.box(.5*s, 5.2*s, .55*s, x+sx*3*s, 4*s, z+k*2.75*s, brick, .05)
    b(6.9, .35, 6.75, dark); b(7.3, .3, 7.05); b(6.6, .3, 7.4, dark)
    for sx, sz, r in ((0, 1, 0), (1, 0, PI/2), (-1, 0, -PI/2)):
        P = [(-1.25, 0), (1.25, 0), (1.25, 3.1), (.95, 4.1), (0, 5.6), (-.95, 4.1), (-1.25, 3.1)]; M.prism([(a*s, q*s) for a, q in P], .9*s, brick, x+sx*3.35*s, 1.3*s, z+sz*3.35*s, 0, r, 0, .06)
        P = [(-.72, 0), (.72, 0), (.72, 2.6), (0, 4), (-.72, 2.6)]; M.prism([(a*s, q*s) for a, q in P], .2*s, LIT('#ffb45a', 1.4) if sz else dark, x+sx*3.76*s, 1.35*s, z+sz*3.76*s, 0, r)
    y = 7.5
    for w, h in ((5, 2.2), (3.7, 1.8), (2.5, 1.5)):
        b(w, h, y+h/2); b(w+.7, .28, y+h+.1, dark); b(w+.3, .25, y+h+.34)
        for a in (-1, 1):
            for c in (-1, 1): M.lathe([(.42*s, 0), (.46*s, .4*s), (.2*s, .9*s), (.03*s, 1.5*s)], brick, 5, x+a*w*.5*s, z+c*w*.5*s, (y+h+.3)*s, False)
        for a in (-1, 1): M.box(w*.24*s, h*.7*s, .2*s, x, (y+h*.45)*s, z+a*w*.51*s, dark)
        y += h+.5
    M.lathe([(1.0*s, 0), (.9*s, .5*s), (.35*s, 1.6*s), (.04*s, 2.5*s)], brick, 6, x, z, (y-.1)*s, False)
def flag(M, x, y, z, w=1.8, h=1.2):
    P = [[(x+w*i/6, y+h*(1-j)+.09*sin(i*1.3), z+.16*sin(i*1.25)) for i in range(7)] for j in (0, 1)]; M._grid(P, ('#e0231c', .7, 0, .35), False, True); M._grid([r[::-1] for r in P], ('#e0231c', .7, 0, .35), False, True)
    st = [(x+w/2+sin(k*PI/5)*(h*.30 if k % 2 == 0 else h*.12), y+h/2+cos(k*PI/5)*(h*.30 if k % 2 == 0 else h*.12)) for k in range(10)]
    for q in (1, -1): M.prism(st, .02, ('#ffe13a', .5, 0, 1.4), 0, 0, z+q*.17)

# ---------------- 0. Nha Trang ----------------
def p0(p):
    pink = ('#f0a7a0', .6); cream = ('#f6e7cf', .65); br, bd = ('#b5583a', .9), ('#8c3f2b', .95)
    M = Model(p, 'tramhuong')  # Tháp Trầm Hương: đế vuông, thân sen nhiều tầng, ngọn nhọn
    M.box(16, .5, 16, 0, .25, 0, cream, .1); M.box(13, .5, 13, 0, .75, 0, cream, .1); steps(M, 6, 5, 0, 0, 6.6, cream); M.lathe([(5.6, 1), (5.6, 5.4), (6.2, 5.8), (6.2, 6.2)], cream, sq=8, turn=PI/8)
    for i in range(8):
        a = i*PI/4; M.box(2.6, 3.4, .3, sin(a)*5.25, 2.9, cos(a)*5.25, LIT('#ffd49a', 1.5), 0, 0, a); M.box(.7, 4.6, .7, sin(a+PI/8)*5.7, 3.3, cos(a+PI/8)*5.7, pink, .05, 0, a+PI/8)
    y = 6.2; r = 5.2
    for k in range(5):
        h = 4.4-.35*k; n = 12
        for i in range(n):
            a = (i+(k % 2)*.5)/n*2*PI; w = r*.62; pts = [(sin(a)*r*.62, y, cos(a)*r*.62), (sin(a)*r*.98, y+h*.35, cos(a)*r*.98), (sin(a)*r*1.02, y+h*.7, cos(a)*r*1.02), (sin(a)*r*.86, y+h*1.12, cos(a)*r*.86)]
            M.tube(pts, [w*.28, w*.42, w*.34, .03], pink if k % 2 == 0 else ('#f6c3b6', .6), 6, flat=.28)
        M.lathe([(r*.62, y), (r*.66, y+h*.5), (r*.6, y+h)], LIT('#ffb98a', 1.1), 12); y += h*.86; r *= .82
    M.lathe([(r*.7, y), (r*.8, y+1), (r*.3, y+3), (.18, y+6), (.05, y+11)], pink, 10); M.sph(.35, 0, y+10.6, 0, LIT('#ffe6c0', 6), n=8); finish(p, M)
    M = Model(p, 'ponagar'); cham(M, 0, 0, 1.35, br, bd); cham(M, -10.5, -3, .85, br, bd); cham(M, 10, -2, .7, br, bd); M.box(34, 1.6, 20, 0, -.6, -1, ('#7a6a58', .95), .2); steps(M, 5, 8, 0, -1, 8.6, ('#9a8a74', .9)); finish(p, M, samples=16)
    M = Model(p, 'parasol')  # Dù lá và ghế nằm trên bãi cát
    for x in (-2.2, 2.2):
        M.tube([(x, 0, 0), (x, 2.5, 0)], .05, '#8a6a44', 6)
        for y, r in ((2.3, 1.75), (2.55, 1.2), (2.8, .62)): M.lathe([(r, y), (r*.55, y+.28), (.04, y+.5)], ('#c9a262', .95), 12, x, 0)
        for s in (-1, 1): M.box(.62, .10, 1.7, x+s*.75, .38, .3, WHT, .03); M.box(.62, .10, .8, x+s*.75, .62, -.78, WHT, .03, .75); M.box(.5, .06, 1.6, x+s*.75, .45, .3, ('#2fa7c4', .8), .02); M.box(.06, .36, .06, x+s*.5, .18, .9, WHT); M.box(.06, .36, .06, x+s*1.0, .18, .9, WHT)
    finish(p, M)
    M = Model(p, 'cablepylon')  # Trụ cáp treo vượt biển
    for s in (-1, 1):
        for q in (-1, 1): M.tube([(s*6, -2, q*6), (s*1.6, 34, q*1.6), (s*1.2, 44, q*1.2)], [.55, .35, .28], WHT, 6)
    for i in range(7):
        y = 3+i*6; w = 6-(6-1.6)*(y+2)/36; w2 = 6-(6-1.6)*(y+8)/36
        for q in (-1, 1): M.tube([(-w, y, q*w), (w, y, q*w)], .14, WHT, 4); M.tube([(q*w, y, -w), (q*w, y, w)], .14, WHT, 4); M.tube([(-w*q, y, w), (w2*q, y+6, w2)], .10, WHT, 4)
    M.box(9, .8, 2, 0, 44, 0, ('#d8262e', .5), .1); M.sph(.4, 0, 45.2, 0, LIT('#ff4030', 9), n=8); M.cyl(5, 5.6, 2, 0, -1.4, 0, ('#9aa3ac', .9), 10); finish(p, M)
    M = Model(p, 'cabin')
    M.lathe([(.5, 0), (1.05, .3), (1.15, 1.2), (.95, 1.9), (.3, 2.1)], ('#e23a3a', .4), 10); M.lathe([(1.10, .75), (1.17, 1.2), (1.03, 1.75)], LIT('#bff2ff', 1.6), 10); M.tube([(0, 2.1, 0), (0, 3.4, 0)], .06, MET, 5); M.box(.2, .2, 1.2, 0, 3.4, 0, MET); finish(p, M)
    M = Model(p, 'hotel')  # Khách sạn ven biển: ban công lượn sóng
    n = 15
    for f in range(n):
        y = 4+f*3.2; k = .9*sin(f*.55); M.box(20, .32, 11, 0, y, k*.4, WHT, .05); M._grid([[(x, y+q, 5.5+k+1.1*sin(x*.45+f*.3)) for x in [i*1.0-10 for i in range(21)]] for q in (.1, 1.05)], ('#a9dbe8', .1, .5), False, True)
        for i in range(8): M.box(2.1, 2.4, .1, -8.7+i*2.48, y+1.7, 4.4, LIT(['#ffd9a0', '#ffc27a', '#bfeaff'][(i+f) % 3], 1.6) if M.R.random() > .42 else GLS)
        for i in range(9): M.box(.25, 3, 1.6, -9.95+i*2.48, y+1.6, 4.4, WHT)
    M.box(19.6, n*3.2+3, 8.6, 0, (n*3.2+3)/2+2, -1, ('#d8d2c6', .8)); M.box(21, 4, 12, 0, 2, .5, cream, .1); windows(M, 19, 3, 0, .4, 6.55, 7, 1, LIT('#ffe0a8', 2)); M.box(10, 1.6, .4, 0, n*3.2+7, 3, LIT('#24e8ff', 2.4)); M.box(12, 3, 7, 0, n*3.2+6, -1, WHT, .1); finish(p, M, samples=12)

# ---------------- 1. Đà Lạt ----------------
def pine(p, name, h, seed, snow=None):
    M = Model(p, name); R = random.Random(seed); bark = ('#5a4032', .95); M.tube([(0, 0, 0), (.12, h*.4, .05), (0, h*.96, 0)], [.24, .17, .03], bark, 7); L = 9
    for i in range(L):
        k = i/(L-1); y = h*(.26+.70*k); r = (2.35-2.0*k)*(1+R.uniform(-.1, .1)); n = 9 if k < .6 else 7; g = ['#1f5a3a', '#2b7048', '#184a33'][i % 3]
        for j in range(n):
            a = j/n*2*PI+i*.7+R.uniform(-.12, .12); c, s = cos(a), sin(a); rr = r*R.uniform(.82, 1.12); d = .30*rr
            tip = (c*rr, y-.36*rr, s*rr); w = rr*.38; mid = .55*rr
            A = (0, y+.42, 0); B = (c*mid-s*w, y-.18*rr, s*mid+c*w); C = (c*mid+s*w, y-.18*rr, s*mid-c*w); top = (c*mid, y+.06, s*mid)
            for tri in ((A, B, top), (A, top, C), (B, tip, top), (top, tip, C)): M.quad(tri, (g, .85), smooth=False)
            M.quad((B, C, tip), ('#0e2c22', .95)); M.quad((A, C, B), ('#0e2c22', .95))
    finish(p, M, 60, ao=.9, samples=16)
def bush(p, name, cols, leaf, r=1.0, n=26):
    M = Model(p, name); R = random.Random(name)
    for i in range(4): a = i*1.57; M.blob(r*.62, cos(a)*r*.42, r*.45, sin(a)*r*.42, (leaf, .9), i+1, .85, 1)
    for i in range(n):
        a = R.uniform(0, 2*PI); e = R.uniform(.15, 1.45); q = r*1.0; M.blob(r*.19, cos(a)*cos(e)*q, r*.45+sin(e)*q*.62, sin(a)*cos(e)*q, (cols[i % len(cols)], .8, 0, .12), i, .85, 1, .2)
    finish(p, M, 50, samples=12)
def p1(p):
    pine(p, 'pineA', 12.5, 1); pine(p, 'pineB', 16.5, 2); bush(p, 'hydrangea', ['#6f8fe8', '#a77ae6', '#e08fd0'], '#2c6b3c', 1.05)
    pk = ('#c98a72', .85); rf = ('#7c3428', .8); st = ('#d9c7b2', .8)
    M = Model(p, 'conga')  # Nhà thờ Con Gà
    M.box(8.5, 9, 26, 0, 4.5, -14, pk, .1); M.prism([(-4.8, 0), (4.8, 0), (0, 5.4)], 26.6, rf, 0, 8.9, -14); M.box(5.2, 27, 5.2, 0, 13.5, 0, pk, .12)
    for s in (-1, 1): M.box(.9, 24, .9, s*2.6, 12, 2.6, st, .06); M.box(.9, 24, .9, s*2.6, 12, -2.6, st, .06)
    for y in (9, 17, 24): M.box(5.9, .45, 5.9, 0, y, 0, st, .06)
    M.wall_arch(4.2, 7.2, .5, [(0, 2.1, 3.6)], st, 0, 0, 2.75); M.box(1.9, 4.4, .2, 0, 2.2, 2.62, '#4a2c1c'); M.cyl(1.25, 1.25, .3, 0, 12.6, 2.7, st, 16, PI/2); M.cyl(1.0, 1.0, .36, 0, 12.6, 2.72, LIT('#ffb86a', 2), 16, PI/2)
    for y in (19, 21.8):
        for x in (-1.1, 0, 1.1): M.box(.6, 1.9, .3, x, y, 2.6, LIT('#ffc98a', 1.7)); M.box(.3, 1.9, .6, 2.6, y, x, LIT('#ffc98a', 1.7)); M.box(.3, 1.9, .6, -2.6, y, x, LIT('#ffc98a', 1.7))
    M.lathe([(3.9, 27), (.12, 39)], rf, sq=4, turn=PI/4); M.box(.14, 3.2, .14, 0, 40.4, 0, MET); M.box(1.5, .14, .14, 0, 41, 0, MET); M.prism([(-.7, 0), (-.2, .5), (.3, .45), (.55, 1), (.75, .85), (.5, .25), (.1, -.1), (-.3, 0), (-.8, .5)], .12, ('#d8b04a', .3, .8), 0, 42.1, 0)
    for s in (-1, 1):
        for i in range(6): M.box(.2, 4, 1.5, s*4.3, 4.6, -4-i*3.6, LIT(['#ff9a5a', '#7ac0ff', '#ffd27a'][i % 3], 1.5)); M.box(.8, 7, .8, s*4.5, 3.5, -2.3-i*3.6, st, .05)
    steps(M, 6, 5, 0, 0, 2.8, st); finish(p, M)
    M = Model(p, 'gadalat')  # Ga Đà Lạt: ba mái chóp, vòm kính màu
    ye = ('#e8b94f', .8); M.box(34, 5, 9, 0, 2.5, -1, ye, .1); M.box(35, .5, 10, 0, 5.2, -1, st, .08); M.prism([(-5.4, 0), (5.4, 0), (0, 2.4)], 34, rf, 0, 5.4, -1, 0, PI/2)
    for x, w, h in ((-9.4, 7.6, 11), (0, 9, 13.2), (9.4, 7.6, 11)):
        M.prism([(-w/2, 0), (w/2, 0), (w/2, h*.42), (0, h), (-w/2, h*.42)], 1.6, ye, x, 0, 4, bev=.06); M.prism([(-w*.34, 0), (w*.34, 0), (w*.34, h*.26), (0, h*.60), (-w*.34, h*.26)], .3, WHT, x, h*.16, 4.75)
        for i in range(5): u = (i-2)*w*.13; M.box(w*.09, h*(.42-abs(i-2)*.09), .2, x+u, h*.34, 4.95, LIT(['#ff6a4a', '#ffd24a', '#4ac0ff', '#ffd24a', '#5adf8a'][i], 1.9))
        for s in (-1, 1): L = math.hypot(w/2, h*.58)*1.12; M.box(L, .35, 4.4, x+s*w*.27, h*.725, 3, rf, .05, 0, 0, -s*math.atan2(h*.58, w/2))
    M.box(1.8, 3.2, .3, 0, 1.6, 4.9, '#5a3a22'); finish(p, M)
    M = Model(p, 'villa')  # Biệt thự Pháp giữa rừng thông
    M.box(9, 5.6, 8, 0, 2.8, -4, ('#e6d3ac', .85), .08); M.box(4.6, 7.4, 4.6, 3.4, 3.7, -1.2, ('#e6d3ac', .85), .08); M.prism([(-5.2, 0), (5.2, 0), (2, 3.6), (-2, 3.6)], 8.8, rf, 0, 5.5, -4); M.lathe([(4.0, 7.3), (.2, 11.6)], rf, sq=4, x=3.4, z=-1.2, turn=PI/4); M.box(1.1, 3.4, 1.1, -2.6, 9, -5, '#8a5a44', .05)
    for b in range(-4, 5): M.box(.13, 2.4, .1, b*1.0, 4.3, .06, '#5a3a28')
    windows(M, 5.4, 2.2, -1.8, .7, .02, 3, 1, LIT('#ffc46a', 2.6)); windows(M, 5.4, 1.7, -1.8, 3.5, .02, 3, 1, LIT('#ffc46a', 2.6)); windows(M, 3.6, 5, 3.4, 1.2, 1.12, 2, 2, LIT('#ffc46a', 2.6)); finish(p, M)
    M = Model(p, 'nhakinh')  # Nhà kính trồng hoa, đèn tím hồng
    for k in (-1, 0, 1):
        A = [(k*6+cos(a*PI/8)*3, 2.2+sin(a*PI/8)*1.7) for a in range(9)]; M._grid([[(x, y, z) for x, y in A] for z in (7, -7)], ('#e59bff', .2, 0, .75), False, True)
        for z in range(-7, 8, 2): M.tube([(x*1.0, y+.04, z) for x, y in A], .06, WHT, 4)
        M.prism([(-3, 0), (3, 0), (3, 2.2), (0, 3.9), (-3, 2.2)], .05, ('#d07aff', .3, 0, 1.1), k*6, 0, 7)
        for i in range(4): M.box(.9, .5, 13, k*6-2.1+i*1.4, .25, 0, ['#ff7ab8', '#ffe07a', '#ff8a6a', '#ffffff'][i])
    finish(p, M)
    M = Model(p, 'woodfence'); wd = ('#6a4c38', .95)
    for x in (-1.9, -.6, .7): M.box(.14, 1.15, .14, x, .55, 0, wd, .02)
    for y in (.45, .88): M.box(4, .12, .07, 0, y, .08, wd, .015, 0, 0, .012)
    finish(p, M)

# ---------------- 2. Mũi Né ----------------
def vuon(p):
  for lo in (0, 1):
    M = Model(p, 'thanhlong'+'~'*lo)  # Vườn thanh long chong đèn
    for x in (-3, 0, 3):
        M.box(.2, 1.9, .2, x, .95, 0, ('#b8b0a4', .95))
        for i in range(5 if lo else 10): a = i/(5 if lo else 10)*2*PI; M.tube([(x+cos(a)*.1, 1.7, sin(a)*.1), (x+cos(a)*.6, 2.15, sin(a)*.6), (x+cos(a)*1.0, 1.55, sin(a)*1.0), (x+cos(a)*1.05, .8, sin(a)*1.05)][::2 if lo else 1]+([(x+cos(a)*1.05, .7, sin(a)*1.05)] if lo else []), [.18, .16, .05] if lo else [.07, .10, .08, .03], ('#3f8a3c', .7) if i % 2 else ('#2f7034', .7), 3, smooth=False)
        for i in range(0 if lo else 4): a = i*1.3; M.sph(.13, x+cos(a)*.98, 1.25-.1*(i % 2), sin(a)*.98, ('#f0386e', .5, 0, .35), 1, 1.3, 1, 7)
    M.tube([(-4.5, 3.0, 0), (-1.5, 2.8, 0), (1.5, 2.8, 0), (4.5, 3.0, 0)], .02, DARK, 4)
    for x in (-1.5, 1.5): M.sph(.17, x, 2.62, 0, LIT('#ffd37a', 9), n=8)
    finish(p, M)
def p2(p):
    vuon(p)
    M = Model(p, 'pochsanu'); cham(M, 0, 0, 1.0, ('#c4603a', .9), ('#94432a', .95)); cham(M, 8.5, 1.5, .62, ('#c4603a', .9), ('#94432a', .95)); M.rock(9, 4, ['#a8522c', '#8f4224'], (1.35, .22, 1.1), 3, -.9, -1, keep=300); finish(p, M, samples=16)
    M = Model(p, 'haidang')  # Hải đăng Kê Gà trên bãi đá
    M.rock(9, 7, ['#b9a184', '#8d7760', '#cdb695'], (1.3, .42, 1.1), 0, -.6, 0, keep=900, amp=.45, freq=1.6); M.box(8, 3.4, 8, 0, 4.4, 0, ('#d8d4c8', .85), .1); M.lathe([(3, 6), (2.9, 7), (2.3, 34), (3.1, 34.6), (3.1, 35.4)], ('#d5d0c2', .85), sq=8)
    for i in range(7): M.box(.6, 1.3, .2, 0, 9+i*3.6, 2.72-i*.078, LIT('#ffd9a0', 2))
    M.lathe([(1.5, 35.4), (1.5, 38)], LIT('#fff0c0', 7), 12); M.lathe([(1.9, 38), (1.2, 39.4), (.1, 40.4)], ('#a83228', .5), 12)
    for i in range(12): a = i*PI/6; M.tube([(cos(a)*3, 35.4, sin(a)*3), (cos(a)*3, 36.4, sin(a)*3)], .04, MET, 4)
    finish(p, M)
    M = Model(p, 'doido')  # Cột đất đỏ Suối Tiên bị xói
    for i, (x, z, h, r) in enumerate(((0, 0, 9, 2.6), (3.6, -1.5, 6.5, 2.1), (-3.7, -1, 7.4, 2.2), (6.8, .5, 3.6, 1.7), (-6.6, 1, 3.2, 1.8), (1.6, 2.4, 3.6, 1.5))): M.rock(r, i+3, ['#d9713c', '#b84f28', '#eba36c', '#f0d2b0'], (1, h/r, 1), x, 0, z, sub=4, amp=.32, freq=1.5, strata=1.1, cut=.5, keep=520)
    finish(p, M, 30)
    M = Model(p, 'turbine2'); w = ('#eef1f4', .5); M.lathe([(1.7, 0), (1.25, 18), (.8, 46)], w, 14); M.box(1.9, 1.9, 5, 0, 46.8, .4, w, .4); M.sph(1.05, 0, 46.8, 3.2, w, 1, 1, 1.2, 12); M.sph(.25, 0, 48, -1.4, LIT('#ff3a2a', 10), n=6); finish(p, M)
    M = Model(p, 'blades')  # quay quanh gốc, đặt ở tâm (0, 30) cho shader
    for i in range(3):
        a = i*2*PI/3; n0 = len(M.bm.verts); M._grid([[(x*wd, y, z) for x, z in ((-1, 0), (-.3, .16), (.6, .05), (.3, -.1))] for y, wd in ((1, .5), (4, 1.05), (12, .72), (21, .32), (23, .08))], ('#f6f8fa', .5, 0, .05, 3), True, True, True); M.box(.5, 1.6, .12, 0, 20.6, .02, ('#e8402a', .5, 0, .8, 3)); M.bm.verts.ensure_lookup_table()
        bmesh.ops.transform(M.bm, matrix=Matrix.Translation((0, 30, 0)) @ Matrix.Rotation(a, 4, 'Z'), verts=[M.bm.verts[k] for k in range(n0, len(M.bm.verts))])
    finish(p, M, ground=False)
    M = Model(p, 'cobui'); R = M.R
    for i in range(34): a = R.uniform(0, 6.28); r = R.uniform(0, .7); h = R.uniform(.5, 1.25); x, z = cos(a)*r, sin(a)*r; M.quad([(x-.03, 0, z), (x+.03, 0, z), (x+cos(a)*h*.6, h, z+sin(a)*h*.6)], ('#b9a24a' if i % 3 else '#7f8f3a', .9), True)
    finish(p, M, ao=.6, samples=12)
    M = Model(p, 'dadoA'); M.rock(1.6, 9, ['#a5522e', '#7e3a20', '#c4744a'], (1.2, .8, 1), keep=260); finish(p, M, 30)

# ---------------- 3. Hải Vân ----------------
def p3(p):
    br = ('#8f5a44', .95); bd = ('#6b4436', .95); moss = ('#5f6b48', .95); st = ('#a9a294', .95)
    M = Model(p, 'haivanquan')  # Hải Vân Quan: cổng gạch cổ, lầu vọng, tường thành
    M.wall_arch(13, 8.6, 5.4, [(0, 3.6, 3.6)], br, 0, 0, 0); M.box(13.6, .6, 6, 0, 8.6, 0, bd, .08); M.box(4.6, 1.2, .3, 0, 7, 2.75, st, .05); M.box(4, .7, .34, 0, 7, 2.78, ('#d8a02a', .5, .3, .5))
    M._grid([[(cos(a*PI/8)*2.15*k, 3.6+sin(a*PI/8)*2.15*k, 2.78) for a in range(9)] for k in (.84, 1.05)], st, False, False)
    for i in range(9): M.box(.85, 1.0, .7, -6.1+i*1.52, 9.4, 2.5, br, .06); M.box(.85, 1.0, .7, -6.1+i*1.52, 9.4, -2.5, br, .06)
    M.box(6, 3.4, 3.4, 0, 10.6, 0, br, .08); M.box(1.3, 2.2, 3.6, 0, 10, 0, DARK); M.box(6.8, .4, 4.2, 0, 12.4, 0, bd, .06); M.roof(5, 2.6, 1.5, ('#6e5a4c', .9), 0, 12.6, 0, .5)
    for s in (-1, 1):
        for i in range(4): M.box(5.2, 4.6-i*.35, 1.6, s*(9+i*5), 2.0-i*.15, -1.6*i*.7, br if i % 2 else bd, .08); [M.box(.8, .8, 1.6, s*(9+i*5)-1.8+k*1.8, 4.7-i*.33, -1.12*i, moss, .06) for k in range(3)]
    M.shade(lambda c, n: 1.05-.35*max(0, noise.noise(Vector((c.x*.5, c.y*.35, c.z*.5))))); finish(p, M)
    M = Model(p, 'locot')  # Lô cốt trên đèo
    M.lathe([(3.4, -.5), (3.2, 3.4), (3.6, 3.6), (3.6, 4.3), (3.1, 4.5)], ('#8d8a7c', .95), 12); [M.box(1.3, .4, .5, sin(i*1.05)*3.1, 2.4, cos(i*1.05)*3.1, DARK, 0, 0, i*1.05) for i in range(6)]; M.blob(1.1, 1.5, 4.5, -1, '#4c6a38', 3, .5); finish(p, M)
    M = Model(p, 'tau')  # Tàu Thống Nhất, 5 toa, dài 60 m theo trục x
    for i in range(5):
        x = -26+i*13; body = ('#c23a30', .4, .2) if i == 0 else ('#e8ebee', .4, .2); M.box(12.4, 2.7, 2.7, x, 2.3, 0, body, .25); M.box(12.44, .7, 2.74, x, 1.5, 0, ('#1f58a8', .4, .2)); M.box(12.0, .3, 2.2, x, 3.75, 0, ('#8a929c', .5, .4), .1); M.box(11.5, .5, 2.2, x, .7, 0, DARK)
        for k in range(8): M.box(.95, .85, 2.8, x-5+k*1.42, 2.65, 0, LIT('#ffdf9a', 2.8))
    M.box(.3, .5, 1.8, -32.3, 1.6, 0, LIT('#fff4d0', 9)); finish(p, M)
    M = Model(p, 'cauray')  # Cầu cạn đường sắt, nhịp 14 m
    M.box(14, .9, 4, 0, 0, 0, st, .08); M.box(14, .35, .3, 0, .6, 1.85, st); M.box(14, .35, .3, 0, .6, -1.85, st); M.prism([(-7, 0), (7, 0), (7, -.6)]+[(cos(a*PI/8)*5.6, -.6-(sin(a*PI/8)*-1+1)*0-4.6+sin(a*PI/8)*4.6) for a in range(9)]+[(-7, -.6)], 3, st, 0, -.4, 0); M.box(2.6, 22, 3, 7, -11.5, 0, st, .1, top=.8); finish(p, M)
    M = Model(p, 'cayrung'); R = M.R; M.tube([(0, 0, 0), (.3, 2.2, 0), (.1, 4.4, .2)], [.3, .22, .16], '#4a3a2c', 7); [M.tube([(.2, 2.6, 0), (cos(a)*1.4, 4.6, sin(a)*1.4)], [.12, .05], '#4a3a2c', 5) for a in (0, 2.1, 4.2)]
    for i in range(7): a = i*2.4; r = .45*i**.8*.6; M.blob(1.7-.09*i, cos(a)*r*1.3, 4.6+(i % 3)*.75, sin(a)*r*1.3, (['#2f6238', '#3c7440', '#244e30'][i % 3], .9), i+2, .72, 2, .35)
    finish(p, M, 50, samples=14)
    M = Model(p, 'dareu'); M.rock(2.2, 5, ['#6d7478', '#525a60', '#858b8a'], (1.2, .8, 1), keep=420, freq=1.4, cap='#4c6a3c', capn=.75); finish(p, M, 30)
    M = Model(p, 'vachda'); M.rock(9, 8, ['#666c70', '#4d5459', '#7f8482', '#5a5f58'], (1.35, 1.5, .8), sub=5, amp=.4, freq=1.8, strata=2.4, cut=.5, keep=1700, cap='#4a6e3c', capn=.5); finish(p, M, 46)

# ---------------- 4. Sài Gòn ----------------
def house(p, v, lo=False):
    """Nhà ống: mặt tiền 4,4 m, ban công, chuồng cọp, cục nóng, bạt hiên, bồn nước, chậu cây."""
    M = Model(p, f'ong{v}'+('~' if lo else '')); R = random.Random(v*7+1); M.R = R; W = 4.4; fl = 3+v % 3; fh = 3.2; wall = [('#e3c06a', .85), ('#7fb4a8', .85), ('#d98f86', .85), ('#cfd3d8', .8)][v]; tr = [WHT, WHT, ('#f3e6d0', .8), ('#5a6472', .6)][v]; lit = ['#ffc87a', '#ffdf9e', '#ff9ec4', '#a8ecff']
    H = fl*fh+.6; M.box(W, H, 8, 0, H/2, -4, wall); aw = [('#e8412f', .7, 0, .25), ('#1f8f6a', .7, 0, .25), ('#2f6fd0', .7, 0, .25), ('#f0a020', .7, 0, .25)][v]
    if v % 2 == 0:  # quán mở cửa
        M.box(W-.5, 2.5, .1, 0, 1.3, -.9, LIT(lit[v], 1.7)); M.box(W-.1, .3, 1.1, 0, 2.75, -.4, tr); [M.box(.25, 2.7, 1, s*(W/2-.13), 1.35, -.4, wall) for s in (-1, 1)]; M.box(1.7, .95, .6, -.7, .5, .2, ('#c3ccd6', .3, .7), .03); M.box(1.7, .5, .55, -.7, 1.2, .2, LIT('#fff0c8', 1.6))
        for i, x in enumerate(() if lo else (.6, 1.5)): M.cyl(.22, .22, .04, x, .52, .75, ['#e23b3b', '#2f7be0'][i], 8); M.box(.28, .28, .28, x-.35, .2, .9, ['#2f7be0', '#e23b3b'][i], .02); M.tube([(x, 0, .75), (x, .5, .75)], .03, MET, 4)
    else:
        M.box(W-.5, 2.6, .1, 0, 1.35, .03, ('#8d97a5', .4, .6)); [M.box(W-.5, .05, .06, 0, .3+i*.28, .1, ('#6a7482', .4, .6)) for i in range(0 if lo else 9)]
    M._grid([[(x, 2.95-.55*k, .05+1.5*k) for x in (-W/2, W/2)] for k in (0, 1)], aw, False, False); M._grid([[(x, 2.93-.55*k, .05+1.5*k) for x in (W/2, -W/2)] for k in (0, 1)], aw, False, False)
    for i in range(0 if lo else 6): M.box(W/12, .28, .03, -W/2+W/12+i*W/6, 2.27, 1.55, WHT)
    for f in range(1, fl):
        y = f*fh+.1; M.box(W, .2, 1.3, 0, y, .5, tr, .03)
        if lo: M.box(W, .07, .09, 0, y+.95, 1.1, tr); M.box(W, .07, .06, 0, y+.5, 1.1, tr)
        elif f % 2: [M.box(.04, .85, .04, -W/2+.12+i*(W-.24)/11, y+.5, 1.1, tr) for i in range(12)]; M.box(W, .07, .09, 0, y+.95, 1.1, tr)
        else: M.box(W-.1, .85, .05, 0, y+.5, 1.1, ('#9fd8e6', .1, .3)); M.box(W, .06, .08, 0, y+.95, 1.1, ('#c3ccd6', .3, .8))
        if lo: [M.box(1.25, 2.0, .1, x, y+1.25, .02, LIT(lit[R.randrange(4)], 1.6) if R.random() > .3 else GLS) for x in (-1.05, 1.05)]; continue
        for x in (-1.05, 1.05): M.box(1.5, 2.25, .08, x, y+1.25, .0, tr); M.box(1.25, 2.0, .1, x, y+1.25, .02, LIT(lit[R.randrange(4)], 1.2+R.random()) if R.random() > .3 else GLS); M.box(.06, 2.0, .14, x, y+1.25, .02, tr); M.box(1.25, .06, .14, x, y+1.7, .02, tr)
        s = R.choice((-1, 1)); M.box(.85, .65, .36, s*1.55, y+2.6, .22, ('#dfe4ea', .5), .03); M.cyl(.24, .24, .03, s*1.55-.1, y+2.6, .41, DARK, 10, PI/2)
        for i in range(3): x = -1.6+i*1.5+R.uniform(-.2, .2); M.lathe([(.12, 0), (.17, .28)], '#b8603a', 7, x, .95, y+.12); M.blob(.3, x, y+.62, .95, ['#3f9a4a', '#d8488a', '#4aa858'][i], i+f, 1.0, 1)
        if R.random() > .5: M.tube([(-1.8, y+2.1, .95), (1.8, y+2.1, .95)], .015, MET, 3); [M.box(.42, .6, .02, -1.4+i*.62, y+1.78, .95, ['#e85a6a', '#4aa3d8', '#f2efe4', '#e8b83a'][i]) for i in range(4)]
    M.box(W+.2, .45, .3, 0, H, .0, tr, .04); [M.box(W/7*.55, .5, .12, -W/2+(i+.5)*W/7, H+.4, 0, tr) for i in range(0 if lo else 7)]; M.box(W+.1, .1, .16, 0, H+.7, 0, tr)
    M.cyl(.62, .62, 1.6, -1, H+1.5, -2.5, ('#dbe3ec', .18, .95), 6 if lo else 14, 0, 0, PI/2); [M.box(.08, .9, .08, -1+a*.5, H+.45, -2.5+b*.4, MET) for a in (-1, 1) for b in (-1, 1) if not lo]
    if not lo: M.tube([(1.4, H, -1.5), (1.4, H+3, -1.5)], .03, MET, 5); [M.box(1.1-.2*i, .03, .03, 1.4, H+2+i*.35, -1.5, MET) for i in range(3)]
    finish(p, M, samples=16)
def p4(p):
    for v in range(4): house(p, v); house(p, v, True)
    gl = ('#1d3a52', .08, .85); fin = ('#9fb4c4', .3, .7)
    M = Model(p, 'bitexco')  # Tháp búp sen có sân bay trực thăng
    rows = []; N = 24
    for i in range(29): k = i/28; r = 11*(1+.24*sin(k*2.0))*(1-.74*k**2.1); rows.append([(cos(j/N*2*PI)*r*1.12, k*158, sin(j/N*2*PI)*r*.86-k*k*3) for j in range(N)])
    M._grid(rows, gl, True, True, True)
    for i in range(1, 28):
        a = rows[i]; M.tube([(x*1.008, y, z*1.008) for x, y, z in a]+[tuple(v*1.008 if q != 1 else v for q, v in enumerate(a[0]))], .16, fin, 3)
        for j in range(0, N): 
            if M.R.random() < .34: x, y, z = a[j]; x2, _, z2 = a[(j+1) % N]; b = rows[i+1]; M.quad([(x*1.004, y+.6, z*1.004), (x2*1.004, y+.6, z2*1.004), (b[(j+1) % N][0]*1.004, y+4.6, b[(j+1) % N][2]*1.004), (b[j][0]*1.004, y+4.6, b[j][2]*1.004)][::-1], LIT(['#ffd79a', '#bfeaff', '#fff1cf'][j % 3], 1.5))
    M.cyl(9, 9.6, 1.6, 9, 118, 6, WHT, 20); M.cyl(8.6, 8.6, .3, 9, 119, 6, ('#3a5a4a', .8), 20); M.add if False else None; M.tube([(9+cos(a*PI/12)*8.9, 119.2, 6+sin(a*PI/12)*8.9) for a in range(25)], .22, LIT('#22eaff', 5), 5); M.tube([(-1, 156, -4), (-1, 178, -4)], [.7, .1], fin, 6); M.sph(.8, -1, 178, -4, LIT('#ff3040', 9), n=6)
    finish(p, M, ground=False, samples=10)
    M = Model(p, 'landmark')  # Tháp bó ống cao thấp như bó tre
    T = [(0, 0, 210, 9), (-9, 0, 178, 8), (9, 0, 168, 8), (0, -9, 188, 8), (0, 9, 150, 8), (-9, -9, 140, 8), (9, -9, 128, 8), (-9, 9, 112, 8), (9, 9, 98, 8)]
    for x, z, h, w in T:
        M.box(w, h, w, x, h/2, z, gl, .3)
        for s in (-1, 1): M.box(.35, h, .35, x+s*w/2, h/2, z+w/2, fin); M.box(.35, h, .35, x+s*w/2, h/2, z-w/2, fin)
        for k in range(int(h/7)):
            for s, q in ((0, 1), (1, 0), (-1, 0)):
                if M.R.random() < .5: M.box(w*.8 if q else .12, 2.6, .12 if q else w*.8, x+s*(w/2+.03), k*7+5, z+q*(w/2+.03), LIT(['#ffd79a', '#cfefff', '#ffe9c0'][k % 3], 1.3))
        M.box(w*.8, 1, w*.8, x, h+.4, z, LIT('#ffe0a0', 3))
    M.lathe([(1.6, 210), (.3, 236), (.05, 246)], fin, 8); M.sph(1, 0, 246, 0, LIT('#ff3040', 9), n=6); finish(p, M, ground=False, samples=8)
    ye = ('#e9c777', .85); rf = ('#a8503a', .85)
    M = Model(p, 'benthanh')  # Chợ Bến Thành
    M.box(40, 6, 14, 0, 3, -4, ye, .1); M.prism([(-7.6, 0), (7.6, 0), (3, 3), (-3, 3)], 40.6, rf, 0, 6, -4, 0, PI/2); M.box(16, .4, 6, 0, 9.6, -4, rf); M.box(9, 9, 6, 0, 4.5, 3.4, ye, .1); M.wall_arch(9.6, 6, .5, [(-2.9, 1.9, 2.6), (0, 2.6, 3.0), (2.9, 1.9, 2.6)], WHT, 0, 0, 6.6); M.box(8.4, 4.6, .1, 0, 2.3, 6.4, LIT('#ffc870', 1.6))
    M.box(5.2, 8.5, 5.2, 0, 13, 3.4, ye, .1); M.box(6, .5, 6, 0, 9.2, 3.4, WHT, .06); M.box(6, .5, 6, 0, 17.2, 3.4, WHT, .06); M.roof(5.4, 5.4, 2.8, rf, 0, 17.4, 3.4, .3, .5, 0, .1)
    for s, q, r in ((0, 1, 0), (1, 0, PI/2), (-1, 0, -PI/2)): M.cyl(1.7, 1.7, .25, s*2.65, 13.8, 3.4+q*2.65, WHT, 24, PI/2, 0, -r if s else 0) if q else M.cyl(1.7, 1.7, .25, s*2.65, 13.8, 3.4, WHT, 24, 0, 0, PI/2)
    M.cyl(1.42, 1.42, .3, 0, 13.8, 6.1, LIT('#fff6da', 1.8), 24, PI/2); M.box(.12, 1.0, .1, 0, 14.2, 6.3, DARK); M.box(.8, .12, .1, .35, 13.8, 6.3, DARK)
    for x in range(-18, 19, 4):
        if abs(x) > 5: M.box(2.6, 3.4, .1, x, 1.9, 3.05, LIT(['#ffc870', '#ffe2a0', '#ff9a6a'][x % 3], 1.5)); M._grid([[(x+dx, 4.2-.5*k, 3.1+1.6*k) for dx in (-1.7, 1.7)] for k in (0, 1)], (['#d8382c', '#1f8f6a', '#2f6fd0'][x % 3], .7), False, False)
    finish(p, M)
    M = Model(p, 'ducba'); bk = ('#b5563f', .9); st = ('#d8c9b4', .8)  # Nhà thờ Đức Bà hai tháp
    M.box(16, 15, 34, 0, 7.5, -20, bk, .1); M.prism([(-8.6, 0), (8.6, 0), (0, 6.5)], 34, ('#7a3a2c', .85), 0, 15, -20); M.prism([(-5.2, 0), (5.2, 0), (5.2, 15), (0, 21), (-5.2, 15)], 1.6, bk, 0, 0, -2.4, bev=.06)
    for s in (-1, 1):
        x = s*7.6; M.box(6, 27, 6, x, 13.5, -1, bk, .1); [M.box(6.6, .5, 6.6, x, y, -1, st, .06) for y in (8, 16, 22, 27)]; M.lathe([(4.2, 27.2), (.15, 43)], ('#8b939c', .5, .4), sq=4, x=x, z=-1, turn=PI/4); M.box(.16, 3, .16, x, 44, -1, MET); M.box(1.2, .16, .16, x, 44.6, -1, MET)
        for y in (11, 19): [M.box(1.1, 3.6, .3, x+k*1.5, y, 2.05, LIT('#ffcf8a', 1.8)) for k in (-1, 1)]
        for e in (-1, 1): M.box(.6, 26, .6, x+e*2.9, 13, 2, st, .05)
        M.wall_arch(3.4, 5.6, .4, [(0, 1.9, 2.8)], st, x, 0, 2.1); M.box(1.8, 3.7, .1, x, 1.9, 2.02, '#4a2c1c')
    M.wall_arch(5.4, 7.4, .5, [(0, 3, 3.8)], st, 0, 0, -1.5); M.box(2.9, 5.2, .1, 0, 2.6, -1.6, '#4a2c1c'); M.cyl(2.3, 2.3, .3, 0, 12, -1.55, st, 20, PI/2); M.cyl(1.9, 1.9, .36, 0, 12, -1.52, LIT('#ff9ab8', 1.8), 20, PI/2); finish(p, M)
    M = Model(p, 'cotdien')  # Cột điện chằng chịt dây
    M.lathe([(.24, 0), (.16, 8.6)], ('#a8a59c', .95), 8); M.box(2.4, .12, .12, 0, 8, 0, MET); M.box(2.0, .12, .12, 0, 7.3, 0, MET); M.cyl(.36, .36, .9, .55, 6.4, .1, ('#7a828c', .5, .5), 10); M.box(.5, .8, .3, 0, 4.4, .22, '#8a929c', .03); M.box(.4, .6, .3, -.1, 3.4, .22, '#b8bec6', .03); R = M.R
    for i in range(3): M.tube([(cos(a*.63)*(.55+.1*i), 5.4+sin(a*.63)*(.55+.1*i)-.1*i, .26+.03*i) for a in range(11)], .035, DARK, 4)
    for i in range(12): y = 8-i*.27; s = R.uniform(.35, 1.1); x = R.uniform(-1, 1); M.tube([(x, y, 0), (x*.8+.1, y-s*.75, 11.4), (x, y-s, 22.8/2+0)] if False else [(x, y-s*4*(t/8)*(1-t/8), t*3.0) for t in range(9)], .025, DARK, 3, False)
    finish(p, M, ao=.6, samples=12)
    M = Model(p, 'metro')  # Đường metro trên cao, nhịp 24 m theo trục z
    M.lathe([(1.1, 0), (1.0, 7)], ('#b9bec6', .9), 12); M.prism([(-1.1, -1.6), (1.1, -1.6), (4.6, 0), (-4.6, 0)], 2.4, ('#b9bec6', .9), 0, 8.4, 0); M.prism([(-4.8, 0), (-4.6, -1.0), (-2, -1.6), (2, -1.6), (4.6, -1.0), (4.8, 0), (4.8, 1.0), (4.5, 1.0), (4.5, .1), (-4.5, .1), (-4.5, 1.0), (-4.8, 1.0)], 24, ('#cfd4da', .85), 0, 10, 0); [M.box(.08, .1, 24, s*4.84, 10.6, 0, LIT('#22eaff', 4)) for s in (-1, 1)]; finish(p, M)
    M = Model(p, 'metrotrain'); [(M.box(2.9, 3.4, 19, 0, 1.9, -20+i*20, ('#e9eef2', .3, .4), .35), M.box(2.94, .5, 18.8, 0, .9, -20+i*20, ('#1f7ad0', .4, .3)), M.box(2.96, 1.1, 17.4, 0, 2.3, -20+i*20, LIT('#eaf8ff', 2.6))) for i in range(3)]; M.box(2.2, .3, .1, 0, 1, 30.1, LIT('#fff', 9)); finish(p, M)

# ---------------- 5. Hạ Long / 6. Ninh Bình: núi đá vôi ----------------
def karst(p, name, seed, s, cols, green, keep=2000, notch=True, trees=16):
    M = Model(p, name); M.rock(9, seed, cols, s, 0, 0, 0, sub=5, amp=.34, freq=1.5, strata=3.3, cut=.75, keep=keep, cap=green, capn=.30, base=-.12)
    if notch:  # ngấn nước dưới chân núi
        for v in M.bm.verts:
            if v.co.y < 1.1: v.co.x *= .86; v.co.z *= .86
    M.bm.faces.ensure_lookup_table(); up = [f.calc_center_median().copy() for f in M.bm.faces if f.normal.y > .5 and f.calc_center_median().y > 3]; M.R.shuffle(up)
    for i, c in enumerate(up[:trees]): M.blob(M.R.uniform(.8, 1.7), c.x, c.y+.5, c.z, (['#2f7a44', '#3f8f4a', '#256238'][i % 3], .9), i, .8, 1, .3)
    finish(p, M, 52, dist=5)
def p5(p):
    g = ['#8b9490', '#6c7672', '#a5aca4', '#59625f']
    karst(p, 'daA', 3, (1, 2.5, .9), g, '#3a8a4c'); karst(p, 'daB', 11, (1.5, 1.7, 1.1), g, '#3a8a4c'); karst(p, 'daC', 19, (.7, 3.0, .7), g, '#3a8a4c', 1200)
    M = Model(p, 'trongmai')  # Hòn Trống Mái
    M.rock(4.4, 5, g, (1.0, 1.25, .75), -4.2, 5, 0, sub=5, amp=.35, cut=.5, keep=800, base=-.75); M.rock(3.9, 9, g, (1.1, 1.15, .75), 4.0, 4.5, 0, sub=5, amp=.35, cut=.5, keep=800, base=-.75); M.rock(2.2, 2, g, (1, 1.1, .8), -5.4, .8, 0, keep=250, base=-.9); M.rock(2.2, 3, g, (1.1, 1, .8), 4.4, .8, 0, keep=250, base=-.9)
    M.prism([(0, 0), (2.2, .6), (.3, 1.6)], 1.2, g[2], -1.6, 9.6, 0); M.prism([(0, 0), (-2, .4), (-.2, 1.4)], 1.2, g[2], 1.0, 8.4, 0); [M.blob(.7, x, y, 0, '#3f8f4a', i, .7, 1) for i, (x, y) in enumerate(((-4.6, 10.4), (-3.6, 10.1), (4.2, 9), (5.2, 8.6)))]; finish(p, M, 32)
    M = Model(p, 'duthuyen')  # Du thuyền gỗ ba buồm cánh dơi
    wd = ('#6a3f26', .7); W = lambda z: 2.9*max(0, 1-abs((z+.5)/13.5)**3)
    Z = [-13.2, -11, -7, 0, 7, 11, 12.6]; M._grid([[(s*W(z)*k, y+(.012*z*z if z < -6 else 0), z) for s, k, y in ((-1, 1.08, 2.8), (-1, 1, 1.4), (-1, .5, -.4), (1, .5, -.4), (1, 1, 1.4), (1, 1.08, 2.8))][::-1] for z in Z], wd, False, True); M.box(5.4, .15, 23, 0, 2.6, 0, '#b08a5a')
    for y, l, z0 in ((3.9, 18, 1.5), (6.3, 14, 2.5)):
        M.box(4.8, 2.1, l, 0, y, z0, ('#f0e4cc', .7), .06); M.box(5.4, .18, l+1.6, 0, y+1.15, z0, wd, .04); n = int(l/2); [M.box(4.86, 1.1, 1.2, 0, y+.05, z0-l/2+1+i*l/n, LIT('#ffd08a', 2.6)) for i in range(n)]; [M.box(.07, .8, .07, s*2.6, y+1.6, z0-l/2+i*1.4, wd) for s in (-1, 1) for i in range(int(l/1.4))]; [M.box(.07, .07, l, s*2.6, y+2, z0, wd) for s in (-1, 1)]
    for z, h in ((-8.5, 13), (0, 17), (8.5, 12)):
        M.tube([(0, 3, z), (0, h+3, z)], [.2, .1], wd, 6); n = 6; P = [[(0, 5.5+(h-3)*i/n, z-1.6-.8*sin(i/n*PI)), (.35*sin(i/n*PI), 5.5+(h-3)*i/n+.4, z+1.6), (0, 5.5+(h-3)*i/n+.7-.9*(i/n), z+5.4*(1-.55*(i/n)**2)*(1-.25*(1-i/n)))] for i in range(n+1)]
        M._grid(P, ('#d9542e', .8, 0, .32), False, False); M._grid([r[::-1] for r in P], ('#d9542e', .8, 0, .32), False, False); [M.tube([tuple(q) for q in r], .07, '#5a3420', 4) for r in P]
    finish(p, M)
    M = Model(p, 'beca')  # Làng chài nổi
    M.box(9, .3, 7, 0, .15, 0, '#8a6a4a'); [M.cyl(.45, .45, 7, x, -.1, 0, '#2f6fb0', 8, PI/2) for x in (-4, -1.3, 1.3, 4)]; M.box(5, 2.4, 4, -.8, 1.5, -.6, ('#3f9a8c', .8), .04); M.prism([(-2.5, 0), (2.5, 0), (0, 1.2)], 5.6, ('#a8b4bc', .5, .4), -.8, 2.7, -.6, 0, PI/2); M.box(1, 1.7, .1, -.8, 1.2, 1.42, LIT('#ffcf8a', 2.4)); M.box(.9, .8, .1, 1, 1.7, 1.42, LIT('#ffcf8a', 2.4)); [M.sph(.28, 2.4+i*.55, .5, 2.6, '#e8622a', n=8) for i in range(4)]; M.tube([(3.4, .3, -2.4), (3.4, 3.4, -2.4)], .05, MET, 5); flag(M, 3.4, 2.5, -2.4, 1.3, .8); finish(p, M)
    M = Model(p, 'baichay')  # Trụ cầu dây văng: hai chân chập một cột, cáp toả hai phía. Đường chui giữa
    c = ('#dfe6ea', .7)
    for s in (-1, 1): M.tube([(s*9.2, -8, 0), (s*9.0, 2, 0), (s*7.2, 16, 0), (s*1.2, 34, 0)], [1.5, 1.3, 1.1, .9], c, 8)
    M.lathe([(1.7, 32), (1.35, 60), (.9, 64)], c, 10); M.box(16, 1.3, 2.2, 0, 9.4, 0, c, .15); M.box(2.4, .5, 2.4, 0, 64.4, 0, LIT('#38fff0', 5))
    for i in range(12):
        for q in (-1, 1):
            for s in (-1, 1): M.tube([(s*.6, 38+i*2.1, q*.8), (s*6.75, .8, q*(9+i*7.4))], .045, ('#f4f8fa', .4, 0, .55), 4, False)
    finish(p, M, ao=.6, samples=8)
def p6(p):
    g = ['#8f9284', '#6f7566', '#a8a894', '#5c6354']; karst(p, 'daA', 23, (1.35, 1.6, 1.1), g, '#4f9a3c', notch=False, trees=12); karst(p, 'daB', 31, (1, 2.2, .9), g, '#4f9a3c', notch=False, trees=12); karst(p, 'daC', 37, (2.0, 1.15, 1.2), g, '#4f9a3c', 1300, False, 12)
    M = Model(p, 'cayrom')  # Cây rơm
    M.lathe([(1.5, 0), (1.75, .8), (1.6, 2), (.9, 3.4), (.12, 4.4)], ('#d9ae4a', .95), 14); M.tube([(0, 0, 0), (0, 5, 0)], .07, '#6a4a2c', 5); M.shade(lambda c, n: 1+.25*noise.noise(c*4)); finish(p, M, 30)
    M = Model(p, 'trau'); sk = ('#4a4550', .85)  # Trâu và bé mục đồng
    M.tube([(0, 1.15, 1.1), (0, 1.25, .5), (0, 1.22, -.4), (0, 1.2, -1.0), (0, 1.25, -1.4)], [.36, .52, .55, .46, .28], sk, 12); M.tube([(0, 1.3, -1.3), (0, 1.35, -1.75), (0, 1.1, -2.2)], [.27, .25, .15], sk, 10); [M.tube([(s*.3, .9, z), (s*.32, .45, z+.05), (s*.32, 0, z)], [.17, .11, .11], sk, 7) for s in (-1, 1) for z in (-.85, .85)]
    [M.tube([(s*.15, 1.55, -1.7), (s*.6, 1.68, -1.55), (s*.85, 1.95, -1.1), (s*.75, 2.15, -.75)], [.09, .08, .055, .015], '#2a262c', 6) for s in (-1, 1)]; [M.sph(.16, s*.33, 1.42, -1.62, sk, 1.3, .45, .7, 7) for s in (-1, 1)]; M.tube([(0, 1.35, 1.35), (0, .8, 1.5), (0, .5, 1.42)], [.05, .03, .05], sk, 5)
    M.lathe([(.20, 0), (.18, .38), (.08, .55)], '#a3562c', 8, 0, .1, 1.72); M.sph(.12, 0, 2.4, .1, '#c99a72', n=8); M.lathe([(.38, 2.42), (.02, 2.7)], ('#e8d5a0', .8), 12, 0, .1); [M.tube([(s*.12, 1.8, .05), (s*.42, 1.65, -.15), (s*.46, 1.25, -.1)], .07, '#2f3a58', 6) for s in (-1, 1)]; finish(p, M)
    M = Model(p, 'nongdan'); person(M, 0, 0, 0, '#7a4aa0'); person(M, 1.8, 0, 1, '#2f7ab0'); M.tube([(-.9, 1.42, 0), (.9, 1.42, 0)], .035, '#8a6a3a', 5); [(M.lathe([(.16, .15), (.34, .45)], '#b08a50', 10, s*.9, 0), M.blob(.36, s*.9, .62, 0, '#d9b84a', 2, .7, 1), M.tube([(s*.9, 1.42, 0), (s*.9, .5, 0)], .012, DARK, 3)) for s in (-1, 1)]; finish(p, M)
    M = Model(p, 'dolua')  # Đò Tam Cốc chèo bằng chân
    M._grid([[(s*w*k, y, z) for s, k, y in ((-1, 1, .5), (-1, .7, .05), (1, .7, .05), (1, 1, .5))][::-1] for z, w in ((-3, .12), (-2, .55), (0, .72), (2, .55), (3, .12))], '#5a4a3a', False, True); M.box(1.1, .05, 4.4, 0, .22, 0, '#8a6a44'); person(M, 0, .2, 1.4, '#c8424a'); person(M, 0, .2, -.8, '#e8e4d8'); [M.tube([(s*.6, .8, 1.0), (s*1.9, .1, .3)], .035, '#a88a5a', 5) for s in (-1, 1)]; finish(p, M)
    M = Model(p, 'tre')  # Bụi tre
    R = M.R
    for i in range(16):
        a = R.uniform(0, 6.28); r = R.uniform(0, .8); x, z = cos(a)*r, sin(a)*r; h = R.uniform(6.5, 9.5); b = R.uniform(.8, 2.6); F = lambda k: Vector((x+cos(a)*b*k**2.4, h*k*(1-.10*k*k), z+sin(a)*b*k**2.4)); M.tube([F(k/5) for k in range(6)], [.075, .07, .06, .05, .035, .01], ['#7a9a3c', '#8fa84a', '#5f8232'][i % 3], 5)
        for k in range(9):
            q = F(.38+k*.07); d = R.uniform(0, 6.28); L = R.uniform(.9, 1.5); M.quad([q, q+Vector((cos(d)*L*.5-sin(d)*.16, .05, sin(d)*L*.5+cos(d)*.16)), q+Vector((cos(d)*L, -.45, sin(d)*L)), q+Vector((cos(d)*L*.5+sin(d)*.16, .05, sin(d)*L*.5-cos(d)*.16))], (['#6fae3c', '#8cc44a', '#4f8f34'][k % 3], .7), True)
    finish(p, M, ao=.7, samples=12)
    M = Model(p, 'baidinh'); wd = ('#7a3c24', .7); tl = ('#8c4a34', .8); st = ('#c9bda6', .9)  # Bảo tháp nhiều tầng mái cong
    M.box(15, 1.6, 15, 0, .8, 0, st, .12); steps(M, 5, 8, 0, 0, 7.4, st, .2); y = 1.6; w = 10.5
    for i in range(7): h = 4.2-.28*i; M.box(w, h, w, 0, y+h/2, 0, wd, .08); [M.box(w*.13, h*.55, .1, (k-1.5)*w*.23, y+h*.42, w/2+.03, LIT('#ffbe62', 2)) for k in range(4)]; M.roof(w, w, 1.7, tl, 0, y+h-.1, 0, 1.0, 1.7, 0, .62); y += h+1.0; w *= .87
    M.lathe([(1.2, y), (.7, y+1), (.9, y+1.6), (.2, y+3), (.04, y+6)], ('#e0b040', .3, .8, .4), 10); finish(p, M)
    M = Model(p, 'tamquan')  # Cổng tam quan bắc qua đường: khoảng thông 14,4 m
    for s in (-1, 1): M.box(2.4, 8.2, 2.4, s*8.6, 4.1, 0, st, .12); M.box(3, .8, 3, s*8.6, .4, 0, ('#a2967e', .9), .1); M.box(1.6, 5, .2, s*8.6, 4, 1.24, ('#a8281e', .6, 0, .3)); M.box(2.0, 6, 2.0, s*12.4, 3, 0, st, .1); M.roof(5.4, 2.6, 1.7, tl, s*10.6, 6.6, 0, .9, 1.0)
    M.box(19.4, 1.3, 1.7, 0, 8.2, 0, wd, .08); M.box(16.8, 1.6, 1.4, 0, 9.6, 0, wd, .06); M.box(7, 1.1, .2, 0, 9.6, .84, ('#e0b040', .35, .6, .7)); M.roof(17, 3.0, 2.5, tl, 0, 10.4, 0, 1.3, 1.3); [M.lathe([(.32, 0), (.42, .4), (.32, .8)], LIT('#ff5a2a', 3), 8, x, .3, 6.4) for x in (-6, -2, 2, 6)]; [M.tube([(x, 7.6, .3), (x, 7.2, .3)], .02, DARK, 3) for x in (-6, -2, 2, 6)]; finish(p, M)

# ---------------- 7. Đà Nẵng ----------------
def p7(p):
    gd = ('#ffb21c', .28, .7, .22); gd2 = ('#d98508', .35, .6, .1); rd = ('#d8331c', .5, 0, .5)
    M = Model(p, 'daurong')  # Đầu rồng, nhìn về +z
    M.tube([(0, 0, -5), (0, .7, -3), (0, 1.0, -1), (0, .7, .6)], [1.35, 1.45, 1.5, 1.35], gd, 14); M.tube([(0, 1.0, .2), (0, 1.35, 1.8), (0, 1.0, 3.6), (0, .85, 5.0), (0, .8, 5.5)], [1.25, 1.2, .95, .8, .45], gd, 14, flat=.72); M.tube([(0, -.5, .3), (0, -.75, 1.8), (0, -.55, 3.5), (0, -.35, 4.7)], [.95, .85, .65, .3], gd2, 12, flat=.42); M.tube([(0, .1, .8), (0, .05, 2.6), (0, .15, 4.6)], [.8, .75, .45], ('#5a0f0a', .8), 10, flat=.7)
    M.tube([(0, -.05, 1.4), (0, .1, 3.2), (0, -.1, 4.9), (0, -.5, 5.6)], [.4, .34, .22, .05], rd, 8, flat=.3)
    for s in (-1, 1):
        M.sph(.42, s*.82, 1.9, 1.9, WHT, .8, 1, 1, 10); M.sph(.24, s*1.02, 1.95, 2.15, LIT('#ff4a1a', 7), n=8); M.tube([(s*.5, 2.35, 1.4), (s*.95, 2.5, 2.0), (s*1.1, 2.1, 2.8)], [.2, .24, .08], gd2, 7); M.sph(.3, s*.42, 1.4, 5.0, gd2, 1, .8, 1, 8)
        M.tube([(s*.6, 2.1, .6), (s*1.2, 3.4, -.9), (s*1.4, 4.5, -2.8), (s*1.1, 5.3, -3.6)], [.32, .24, .16, .02], ('#fff0cc', .4), 8); M.tube([(s*1.25, 3.6, -1.2), (s*2.0, 4.3, -1.4), (s*2.2, 4.9, -2.0)], [.15, .11, .02], ('#fff0cc', .4), 6)
        M.tube([(s*.65, 1.2, 5.0), (s*1.8, 1.6, 5.6), (s*2.6, .6, 4.9), (s*3.2, -.8, 5.2)], [.11, .09, .06, .015], LIT('#ffe08a', 1.8), 5)
        for i in range(6): a = i*.42; M.lathe([(.34, 0), (.24, .9), (.02, 2.4)], rd if i % 2 else gd2, 5); n = 15; vs = list(M.bm.verts)[-15:]; bmesh.ops.transform(M.bm, matrix=Matrix.Translation((s*1.15, .9+i*.22-.5, -.6-i*.28)) @ Euler((-1.15+i*.05, 0, -s*(.9-a*.30))).to_matrix().to_4x4(), verts=vs)
        for i in range(6): M.lathe([(.12, 0), (.01, .5+.25*(i == 1))], WHT, 5, 0, 0, 0); vs = list(M.bm.verts)[-10:]; bmesh.ops.transform(M.bm, matrix=Matrix.Translation((s*(.68-.03*i), .62, 2.2+i*.5)) @ Matrix.Rotation(PI, 4, 'X'), verts=vs)
        for i in range(5): M.lathe([(.10, 0), (.01, .42)], WHT, 5); vs = list(M.bm.verts)[-10:]; bmesh.ops.transform(M.bm, matrix=Matrix.Translation((s*(.55-.03*i), -.32, 2.2+i*.5)), verts=vs)
        for i in range(4): M.tube([(s*.4, -.8, 1+i*.3), (s*.5, -1.7, .6+i*.3), (s*.35, -2.5, 0+i*.35)], [.16, .12, .01], rd, 5)
    finish(p, M, ground=False, dist=1.6)
    M = Model(p, 'vay')  # Một đốt thân rồng: ba hàng vảy và vây lưng, xếp dọc theo cầu
    for a in range(-4, 5):
        t = a*.36; c = (sin(t)*1.18, cos(t)*1.18); M.prism([(-.34, -.55), (.34, -.55), (.34, .2), (0, .72), (-.34, .2)], .12, gd if a % 2 else gd2, c[0], c[1], (a % 2)*.45, PI/2-.18, 0, -t, .03); M.bm.verts.ensure_lookup_table()
        vs = [v for v in M.bm.verts if v.is_valid][-28:]
    M.lathe([(.42, 1.0), (.26, 1.8), (.02, 2.7)], rd, 4, 0, -.1, 0, False); finish(p, M, ground=False)
    M = Model(p, 'sunwheel')  # Vòng quay mặt trời
    for z in (-1.2, 1.2):
        for r in (26, 23): M.tube([(cos(a*PI/24)*r, 34+sin(a*PI/24)*r, z) for a in range(49)], .28, WHT, 5)
        for i in range(24): a = i*PI/12; M.tube([(cos(a)*2, 34+sin(a)*2, z*.6), (cos(a)*26, 34+sin(a)*26, z)], .09, LIT(['#ff4a6a', '#ffc02e', '#3f8cff', '#4dffb8'][i // 2 % 4], 2.6), 4)
    for i in range(24): a = i*PI/12; M.box(2, 2.2, 2, cos(a)*28, 34+sin(a)*28-1, 0, (['#e8334a', '#f0b020', '#2f7be0'][i % 3], .4), .3); M.box(2.05, .9, 2.05, cos(a)*28, 34+sin(a)*28-.8, 0, LIT('#fff0c8', 1.8))
    M.cyl(3, 3, 3.4, 0, 34, 0, LIT('#ffc02e', 1.6), 20, PI/2); [M.tube([(s*12, 0, q*5), (0, 34, q*2.2)], [1.2, .8], WHT, 8) for s in (-1, 1) for q in (-1, 1)]; M.box(34, 5, 12, 0, 2.5, 0, ('#d8c4a0', .8), .2); finish(p, M, ground=False, samples=10)
    M = Model(p, 'canhbuom')  # Cầu cánh buồm: một trụ nghiêng 145 m, cáp thành cánh buồm
    M.tube([(0, 0, 0), (0, 40, -9), (0, 84, -19)], [3, 2.2, 1.2], WHT, 8); M.box(12, 1.6, 150, 0, 9, 25, WHT, .2); [M.tube([(s*.6, 30+i*4.4, -7-i*1.0), (s*5, 9.8, 12+i*7)], .13, ('#eaf6ff', .4, 0, .9), 4, False) for i in range(12) for s in (-1, 1)]; [M.tube([(0, 34+i*7, -8-i*1.6), (0, 9.8, -34-i*2)], .16, ('#eaf6ff', .4, 0, .9), 4, False) for i in range(7)]; finish(p, M, ground=False, ao=.7, samples=8)
    M = Model(p, 'vomthep')  # Vòm thép đỡ rồng, nhịp 60 m theo trục z, đặt hai bên cầu
    for q in (-.7, .7): M.tube([(q, 12*sin(k*PI/12)-.5, -30+k*5) for k in range(13)], .34, ('#f2c94a', .4, .4), 7)
    [M.tube([(-.7, 12*sin(k*PI/24)-.5, -30+k*2.5), (.7, 12*sin((k+1)*PI/24)-.5, -27.5+k*2.5)], .10, WHT, 4) for k in range(24)]; [M.tube([(0, 0, -30+k*5), (0, 12*sin(k*PI/12)-.5, -30+k*5)], .09, WHT, 4) for k in range(1, 12)]; finish(p, M, ao=.7)

# ---------------- 8. Mộc Châu ----------------
def p8(p):
    def plum(name, cols, seed, lo=False):
        M = Model(p, name+('~' if lo else '')); R = random.Random(seed); bk = ('#4a3530', .95); M.tube([(0, 0, 0), (.2, 1.0, .05), (-.05, 1.9, 0)], [.24, .17, .14], bk, 7); tips = []
        for i in range(7):
            a = i*.9+R.random()*.3; r = R.uniform(1.3, 2.0); y = R.uniform(2.9, 4.1); m = (cos(a)*r*.55, y-.75, sin(a)*r*.55); e = (cos(a)*r, y, sin(a)*r); M.tube([(-.05, 1.8, 0), m, e], [.11, .07, .03], bk, 3 if lo else 5); tips += [m, e]
        for i, t in enumerate(tips): [M.blob(R.uniform(.34, .62)*(1.75 if lo else 1), t[0]+R.uniform(-.4, .4), t[1]+R.uniform(-.1, .45), t[2]+R.uniform(-.4, .4), (cols[(i+k) % len(cols)], .8, 0, .16), i*3+k, .8, 1, .4) for k in range(1 if lo else 3) if not lo or i % 2]
        finish(p, M, 50, ao=.75, samples=12)
    plum('man', ['#fff4f2', '#ffffff', '#ffe3ea'], 1); plum('dao', ['#ff8fb4', '#ffb3cc', '#f2688f'], 5); plum('man', ['#fff4f2', '#ffffff', '#ffe3ea'], 1, True); plum('dao', ['#ff8fb4', '#ffb3cc', '#f2688f'], 5, True)
    wd = ('#7a5236', .9); th = ('#a88a5e', .98)
    M = Model(p, 'nhasan')  # Nhà sàn Thái: cột gỗ, sàn cao, mái dốc, khau cút
    [M.box(.26, 2.4, .26, x, 1.2, z, wd, .02) for x in (-4.2, -1.4, 1.4, 4.2) for z in (-3, 0, 3)]; M.box(10, .24, 7.6, 0, 2.45, 0, wd, .03); M.box(8.8, 2.4, 6, 0, 3.7, -.4, ('#94683f', .9), .03); [M.box(.08, 2.4, .08, -4.4+i*.44, 3.7, 2.63, wd) for i in range(21)]; [M.box(1.1, 1.3, .1, x, 3.8, 2.66, LIT('#ffb65a', 3)) for x in (-2.8, 0, 2.8)]
    P = [(-5.8, 0), (-5.6, -.25), (0, 5.1), (5.6, -.25), (5.8, 0), (0, 5.6)]; M.prism([(-4.9, 0), (4.9, 0), (.8, 4.4), (-.8, 4.4)], 11, th, 0, 4.7, 0, 0, PI/2, 0, .08); [M.tube([(s*5.5, 9.1, .5*q), (s*5.7, 9.9, -.5*q), (s*5.6, 10.3, -.9*q)], [.09, .07, .02], wd, 5) for s in (-1, 1) for q in (-1, 1)]
    M.box(10, .1, .1, 0, 3.4, 3.7, wd); [M.box(.08, .95, .08, -4.9+i*.7, 2.95, 3.7, wd) for i in range(15)]; [M.box(1.2, .1, .4, 3.4, .25+i*.27, 5.9-i*.27, wd) for i in range(9)]; M.shade(lambda c, n: 1+.2*noise.noise(Vector((c.x*3, c.y*.6, c.z*3)))); finish(p, M, 30)
    M = Model(p, 'haiche'); [(person(M, x, 0, z, c), M.lathe([(.2, .75), (.3, 1.25)], '#b08a50', 9, x, z-.35)) for x, z, c in ((0, 0, '#1f8a7a'), (1.6, .8, '#c83a5a'), (-1.5, .5, '#3a3a8a'))]; finish(p, M)
    M = Model(p, 'connuoc')  # Cọn nước
    for x in (-.7, .7): M.tube([(x, 4+cos(a*PI/12)*3.8, sin(a*PI/12)*3.8) for a in range(25)], .08, wd, 5); [M.tube([(x*.4, 4, 0), (x, 4+cos(a*PI/8)*3.8, sin(a*PI/8)*3.8)], .045, '#9a744a', 4) for a in range(16)]
    [M.box(1.7, .06, .6, 0, 4+cos(a*PI/8)*3.9, sin(a*PI/8)*3.9, '#b08a5a', 0, a*PI/8) for a in range(16)]; M.cyl(.16, .16, 2.6, 0, 4, 0, wd, 8, 0, 0, PI/2); [M.tube([(s*1.2, -.5, q*1.6), (s*1.2, 4.2, 0)], .11, wd, 5) for s in (-1, 1) for q in (-1, 1)]; finish(p, M)
    M = Model(p, 'luongche')  # Luống chè dài 6 m uốn nhẹ
    for k in range(2):
        rows = []
        for i in range(13): x = -3+i*.5; b = .10*noise.noise(Vector((i*.9, k*5, 0))); rows.append([(x, y*(1+b), k*1.5-.7+z+.12*sin(x*.8)) for y, z in ((0, .52), (.42, .60), (.72, .38), (.80, 0), (.72, -.38), (.42, -.60), (0, -.52))])
        M._grid(rows, ('#4f9a34', .9), False, False)
    for i in range(70): x = M.R.uniform(-3, 3); k = M.R.randrange(2); z = k*1.5-.7+M.R.uniform(-.4, .4); M.quad([(x-.1, .74, z), (x+.1, .74, z), (x, .98, z+.05)], ('#a6dc5a', .8), True)
    M.shade(lambda c, n: 1+.35*noise.noise(c*3)); finish(p, M, 30)
    bush(p, 'hoacai', ['#ffffff', '#fff6c8'], '#5a9a3c', .55, 22)

# ---------------- 9. Mã Pí Lèng ----------------
def p9(p):
    g = ['#77797e', '#5b5d64', '#94948f', '#4b4c54', '#6e6a62']
    for n, s, sd, kp in (('nhonA', (1, 3.2, .85), 41, 1500), ('nhonB', (1.35, 2.3, 1), 47, 1500), ('nhonC', (.7, 2.2, .7), 53, 900)):
        M = Model(p, n); M.rock(9, sd, g, s, sub=5, amp=.42, freq=2.1, strata=2.6, cut=.9, keep=kp, cap='#5c7a44', capn=.72); finish(p, M, 44, dist=5)
    st = ('#c9c2b2', .85)
    M = Model(p, 'cotco')  # Cột cờ Lũng Cú
    M.lathe([(6, 0), (6, 1), (5, 1.2), (5, 2)], st, sq=8, turn=PI/8); M.lathe([(2.6, 2), (2.5, 4.6), (2.9, 4.9), (2.0, 5.3), (1.75, 20), (2.6, 20.6), (2.6, 21.6)], st, sq=8, turn=PI/8); [M.cyl(1.0, 1.0, .2, sin(i*PI/4)*2.45, 3.4, cos(i*PI/4)*2.45, ('#b08a3a', .4, .7), 14, PI/2, 0, 0) if i % 4 == 0 else M.box(1.1, 1.6, .14, sin(i*PI/4)*2.42, 3.4, cos(i*PI/4)*2.42, ('#b08a3a', .4, .6), 0, 0, i*PI/4) for i in range(8)]
    [M.box(.5, 1.2, .14, 0, 8+i*3.6, 1.86-.03*i, LIT('#ffcf8a', 2)) for i in range(4)]; M.tube([(0, 21, 0), (0, 34, 0)], [.12, .07], WHT, 6); flag(M, .1, 26.6, 0, 9.5, 6.3); steps(M, 3, 6, 0, 0, 5.2, st); finish(p, M)
    M = Model(p, 'nhatrinh'); ea = ('#b98a55', .98); tl = ('#5d5a58', .95)  # Nhà trình tường người Mông, hàng rào đá
    M.box(11, 3.4, 6, 0, 1.7, -3, ea, .08); M.prism([(-3.9, 0), (3.9, 0), (0, 2.9)], 12.4, tl, 0, 3.3, -3, 0, PI/2); [M.box(12.4, .05, .06, 0, 3.55+i*.5, .72-i*.68, '#46423f', 0) for i in range(5)]; M.box(1.3, 2.2, .2, 0, 1.1, .05, '#4a3020'); [M.box(.9, .8, .2, x, 1.9, .05, LIT('#ffb050', 3)) for x in (-3.4, 3.4)]; [M.box(.22, 3.2, .22, x, 1.6, .9, '#5a3c26') for x in (-4.8, -1.6, 1.6, 4.8)]
    [M.tube([(-2.6+i*.32, 3.0, .95), (-2.6+i*.32, 2.35, 1.0)], [.05, .035], '#f0b83a', 5) for i in range(17)]
    M.shade(lambda c, n: 1+.22*noise.noise(Vector((c.x*.9, c.y*2.4, c.z*.9)))); finish(p, M, 30)
    M = Model(p, 'raoda'); R = M.R  # Tường đá xếp dài 4 m
    for r in range(4):
        x = -2+R.uniform(0, .25)
        while x < 2: w = R.uniform(.3, .58); M.box(w, .27, .5-.05*r, x+w/2, .14+r*.26, 0, (g[R.randrange(5)], .95), 0, R.uniform(-.06, .06), R.uniform(-.12, .12), R.uniform(-.05, .05)); x += w*.98
    finish(p, M, 20)
    M = Model(p, 'tamgiacmach')  # Ruộng hoa tam giác mạch
    for i in range(230): a = M.R.uniform(-3, 3); z = M.R.uniform(-2, 2); h = M.R.uniform(.35, .72); c = ['#f7b2cf', '#ee86b2', '#ffe1ec', '#d9629a'][i % 4]; d = M.R.uniform(0, 3); M.quad([(a-.02, 0, z), (a+.02, 0, z), (a, h, z)], '#6a8a3c', True); [M.quad([(a+cos(d+k*2.09)*.15, h, z+sin(d+k*2.09)*.15), (a+cos(d+k*2.09+1.0)*.15, h+.02, z+sin(d+k*2.09+1.0)*.15), (a, h+.16, z)], (c, .8, 0, .12), True) for k in range(3)]
    finish(p, M, ao=.4, samples=8)
    M = Model(p, 'daA'); M.rock(1.8, 61, g, (1.2, .9, 1), keep=360, freq=1.8, strata=.7); finish(p, M, 26)

def build(i, out):
    p = Pack(f'world-{i}'); globals()[f'p{i}'](p); save(p, out)
