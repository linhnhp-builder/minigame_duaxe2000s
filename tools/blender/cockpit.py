# Buồng lái cho góc nhìn Cầm lái. Gốc tọa độ là mắt người lái, -z là phía trước, đơn vị mét.
# Chạy: python3 tools/blender/cockpit.py
import os, sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
CARB=('#15181f',.34,.35); SHELL=('#1c2029',.22,.55); MATT=('#0c0e13',.7,.1); GUN=('#5b6472',.25,.95); COP=('#c9893a',.25,.95)
CY=lambda g:('#22eaff',.5,0,g); YE=lambda g:('#ffe81f',.5,0,g); RED=('#ff2038',.24,.45)
LEA=('#1b1e27',.62,.05); LEA2=('#a51c2c',.5,.08); PAD=('#2c323f',.3,.5)
def loft(M,secs,mat,smooth=True,close=True,cap=True): return M._grid(secs,mat,close,smooth,cap)
def hull(p):
    M=Model(p,'hull')
    # Hai cánh vỏ chữ V vuốt về mũi xe, giữa là rãnh sáng
    for s in (-1,1):
        S=[(-.84,.040,.250,-.452,-.50,.07),(-.96,.045,.270,-.405,-.47,.06),(-1.10,.040,.235,-.372,-.435,.05),(-1.28,.026,.155,-.362,-.41,.04),(-1.44,.010,.06,-.372,-.395,.025)]
        def sec(z,x0,x1,y0,y1,d,a=0,b=1,up=0):
            X=lambda t:x0+(x1-x0)*t; Y=lambda t:y0+(y1-y0)*t**1.7+up
            q=[(s*X(a),Y(a),z),(s*X((a+b)/2),Y((a+b)/2)+.004,z),(s*X(b),Y(b),z),(s*X(b)*.95,Y(b)-d,z),(s*X(a),Y(a)-d,z)]; return q if s>0 else q[::-1]
        loft(M,[sec(*q) for q in S],SHELL,False); loft(M,[sec(*q[:5],.02,.50,.98,.006) for q in S],RED,False); loft(M,[sec(*q[:5],.02,.10,.36,.007) for q in S[1:4]],CARB,False)
        M.tube([(s*(q[1]+(q[2]-q[1])*.44),q[3]+(q[4]-q[3])*.44**1.7+.009,q[0]) for q in S],.0028,CY(2.6),6)
        for k in range(3): M.box(.05,.006,.012,s*(.165-.014*k),-.398+.006*k,-.98-.055*k,GUN,.002,0,s*.5,-s*.30)
        # Giáp bên dưới tay lái, có khe tản nhiệt
        M.prism([(-.16,-.02),(.10,0),(.15,.07),(.02,.11),(-.12,.07)],.035,SHELL,s*.20,-.60,-.50,1.05,s*.25,0,.01); M.prism([(-.10,0),(.05,.01),(.08,.05),(-.06,.05)],.012,RED,s*.215,-.555,-.475,1.05,s*.25,0,.004); [M.box(.07,.006,.010,s*(.10+.006*k),-.565+.012*k,-.44-.02*k,CY(1.6) if k==1 else GUN,.002,1.0,s*.25) for k in range(3)]
    M.box(.075,.03,.58,0,-.425,-1.12,MATT,.008,.09); [M.box(.05,.008,.03,0,-.404+.0038*k*4,-.90-.10*k,YE(1.2) if k==0 else GUN,.003,.10) for k in range(5)]
    # Bình năng lượng phía dưới
    secs=[[(sin(a/16*2*PI)*w,y+cos(a/16*2*PI)*h,z) for a in range(16)] for z,w,y,h in ((-.44,.085,-.60,.045),(-.39,.125,-.60,.070),(-.28,.165,-.62,.09),(-.12,.18,-.65,.11),(.08,.16,-.68,.10))]
    loft(M,secs,SHELL); M.tube([(0,-.552,-.45),(0,-.522,-.40),(0,-.516,-.30),(0,-.536,-.12)],.012,MATT,8,flat=.5); [M.tube([(s*.05,-.545,-.43),(s*.075,-.527,-.33),(s*.075,-.548,-.14)],.0035,CY(2.6),5) for s in (-1,1)]
    finish(p,M,40,ground=False,dist=.12,samples=48)
def dash(p):
    M=Model(p,'dash')  # Khung màn cong, lõi gió
    N=14; arc=lambda a,r=.0:(sin(a)*(.30+r),-.66-cos(a)*(.16+r))
    for (y0,y1,r0,r1,m) in ((-.305,-.318,.0,.012,GUN),(-.318,-.44,.012,.018,MATT),(-.44,-.452,.018,.0,GUN)):
        rows=[[(arc(-1.02+2.04*i/N,r)[0],y,arc(-1.02+2.04*i/N,r)[1]+(y+.44)*.35*-1*.0) for i in range(N+1)] for y,r in ((y1,r1),(y0,r0))]; M._grid(rows,m,False,True)
    for y,g in ((-.302,1.9),(-.455,1.2)): M.tube([(arc(-1.02+2.04*i/N)[0],y,arc(-1.02+2.04*i/N)[1]) for i in range(N+1)],.0024,CY(g),6)
    for s in (-1,1): x,z=arc(s*1.04); M.box(.014,.17,.030,x,-.378,z,GUN,.004,0,-s*.9); M.box(.004,.10,.006,x-s*.006,-.378,z+.016,YE(1.8),.001,0,-s*.9)
    M.tube([(0,-.47,-.80),(0,-.53,-.70)],.03,GUN,8)
    # Lõi gió: hai vành và cánh tua bin
    c=Matrix.Translation((0,-.487,-.560))@Matrix.Rotation(-.72,4,'X'); n0=len(M.bm.verts)
    for r,w,m in ((.074,.009,GUN),(.064,.003,CY(3.2)),(.030,.006,COP)): M.tube([(cos(a*PI/20)*r,sin(a*PI/20)*r,0) for a in range(41)],w,m,8)
    for i in range(12): a=i*PI/6; M.prism([(.027,-.006),(.060,-.014),(.061,.007),(.028,.005)],.004,GUN if i%3 else CY(2.5),0,0,-.004,.0,0,a)
    M.cyl(.026,.020,.02,0,0,.004,MATT,16,PI/2); M.cyl(.012,.012,.006,0,0,.016,CY(6),12,PI/2)
    for i in range(6): a=i*PI/3+.26; M.box(.018,.012,.016,cos(a)*.083,sin(a)*.083,0,CARB,.003,0,0,a)
    M.bm.verts.ensure_lookup_table(); bmesh.ops.transform(M.bm,matrix=c,verts=[M.bm.verts[i] for i in range(n0,len(M.bm.verts))])
    finish(p,M,40,ground=False,dist=.08,samples=48)
def bar(p):
    for s,S in ((-1,'L'),(1,'R')):
        M=Model(p,'bar'+S)  # Cánh tay lái: lưỡi hợp kim rỗng, cụm điều khiển, tay nắm
        M._grid([[(s*x,y+dy,z+dz) for dy,dz in ((.020,-.03),(.024,.0),(.014,.034),(-.012,.030),(-.016,-.026))][::s] for x,y,z in ((.04,-.452,-.66),(.10,-.425,-.685),(.17,-.392,-.70),(.225,-.385,-.685))],SHELL,True,False,True)
        M.tube([(s*.05,-.430,-.645),(s*.11,-.400,-.668),(s*.18,-.370,-.682)],.0026,CY(2.2),6)
        g0=Vector((s*.215,-.388,-.682)); g1=Vector((s*.405,-.440,-.600)); d=(g1-g0).normalized()
        M.tube([g0,g0+d*.03],[.026,.026],GUN,14); M.tube([g0+d*.03,g0+d*.045,g0+d*.18,g0+d*.195],[.019,.0185,.0185,.021],MATT,14); [M.tube([g0+d*(.05+.012*k),g0+d*(.056+.012*k)],.0198,CARB,12) for k in range(11)]
        M.tube([g0+d*.195,g0+d*.212],[.024,.024],GUN,14); M.tube([g0+d*.212,g0+d*.217],[.019,.019],CY(6),14); M.tube([g0+d*.018,g0+d*.023],.0268,YE(2) if s>0 else CY(2),14)
        # Cụm phím: bi xoay và hai phím sáng, không có tay côn tay phanh cơ
        M.box(.05,.022,.055,s*.212,-.358,-.675,SHELL,.006,.35,0,-s*.25); M.sph(.011,s*.203,-.344,-.668,GUN,n=12); M.box(.013,.006,.013,s*.226,-.347,-.663,YE(3.2) if s>0 else CY(3.2),.002,.35,0,-s*.25); M.box(.013,.006,.013,s*.226,-.353,-.683,('#4dffb8',.5,0,2.6),.002,.35,0,-s*.25)
        # Cần cảm ứng mảnh phía trước thay tay phanh
        M.tube([(s*.215,-.375,-.715),(s*.28,-.372,-.722),(s*.38,-.405,-.672)],[.008,.007,.004],GUN,8,flat=.6)
        finish(p,M,40,ground=False,dist=.06,samples=48)
        M=Model(p,'hand'+S)
        C=g0+d*.115; up=Vector((0,1,0)); bk=(Vector((0,0,1))-d*d.z).normalized(); up=(up-d*up.dot(d)-bk*up.dot(bk)).normalized()
        P=lambda a,u,b:C+d*a+up*u+bk*b   # dọc tay nắm, lên, về phía người lái
        for i in range(4):
            a=-.036+.0235*i; L=[1,1.07,1.03,.9][i]; r=.0118-.0006*(i==3)
            M.tube([P(a,.020,.030),P(a,.036,.010*L),P(a,.034,-.020*L),P(a,.008,-.036*L),P(a,-.018,-.026)],[r*1.12,r*1.18,r*1.05,r,r*.85],LEA,9)
            M.sph(.0128,*P(a,.0365,.009),PAD,1,.75,1.15,9); M.tube([P(a,.040,-.004),P(a,.0395,-.018)],[.0095,.008],PAD,7,flat=.5)
        # Mu bàn tay và giáp
        sec=lambda b,u,w,t:[P(q*w,u+v*t,b) for q,v in ((-1,-.6),(-1,.35),(-.72,1),(.72,1),(1,.35),(1,-.6))]
        loft(M,[sec(.026,.018,.048,.014),sec(.05,.022,.047,.017),(sec(.085,.014,.040,.017)),sec(.115,.0,.032,.017)][::1 if s<0 else -1],LEA,True)
        loft(M,[sec(.038,.034,.034,.007),sec(.06,.038,.036,.008),sec(.09,.028,.026,.006)][::1 if s<0 else -1],LEA2,False)
        q0,q1,q2=P(-.022,.049,.048),P(0,.050,.068),P(.022,.049,.048); M.tube([q0,q1,q2],.0020,CY(2.4),5)
        M.tube([P(-.044*1,.012,.055),P(-.056,.012,.025),P(-.050,.018,-.004),P(-.040,.006,-.024)],[.016,.0145,.012,.010],LEA,9)
        # Cổ tay, màn đeo, cẳng tay
        W=P(0,-.006,.128); E=Vector((s*.47,-.66,-.10)); f=(E-W).normalized()
        M.tube([P(0,.004,.10),W,W+f*.03],[.033,.034,.040],LEA,14); M.tube([W+f*.022,W+f*.048],[.0445,.046],PAD,14); M.tube([W+f*.032,W+f*.037],.0472,CY(2.2),14)
        M.tube([W+f*.045,W+f*.12,W+f*.24,W+f*.42],[.041,.049,.057,.062],LEA2,16); M.tube([W+f*.07+up*.045,W+f*.15+up*.054,W+f*.25+up*.060],[.018,.026,.022],PAD,9,flat=.45)
        M.tube([W+f*.09+up*.048-d*.028*s*0,W+f*.22+up*.063],.003,CY(3),5)
        finish(p,M,50,ground=False,dist=.05,samples=48)
def extra(p):
    M=Model(p,'fist')  # Tay đấm: nắm đấm hướng -z, cẳng tay về sau
    for i in range(4): x=-.034+.0225*i; M.box(.0205,.034,.046,x,.008,-.012,LEA,.007); M.box(.0195,.036,.022,x,-.016,.006,LEA,.006); M.sph(.0135,x,.022,-.030,PAD,1,.85,1.1,9)
    M.box(.092,.052,.085,0,.0,.052,LEA,.014); M.box(.070,.014,.06,0,.030,.045,LEA2,.005); M.tube([(-.05,-.004,.05),(-.052,-.018,.008),(-.030,-.036,-.008),(.0,-.036,-.006)],[.016,.0145,.013,.011],LEA,9); M.tube([(-.024,.040,.03),(0,.040,.055),(.024,.040,.03)],.003,CY(5),5)
    M.tube([(0,0,.09),(0,0,.12)],[.035,.040],LEA,14); M.tube([(0,0,.115),(0,0,.145)],[.046,.047],PAD,14); M.tube([(0,0,.127),(0,0,.132)],.0485,CY(4),14); M.tube([(0,0,.14),(0,-.01,.25),(0,-.03,.40),(0,-.05,.7)],[.042,.054,.062,.072],LEA2,16); M.tube([(0,.045,.17),(0,.052,.27),(0,.04,.37)],[.02,.030,.022],PAD,9,flat=.45); finish(p,M,50,ground=False,dist=.05,samples=48)
    M=Model(p,'boot')  # Chân đạp: đế giày hướng -z, ống chân về sau
    M.box(.105,.27,.030,0,.035,-.015,MATT,.010); M.box(.088,.25,.05,0,.035,.022,LEA,.016); [M.box(.092,.012,.008,0,-.07+.035*k,-.033,CARB,.002) for k in range(7)]
    M.tube([(0,-.045,.03),(0,-.040,.10),(0,-.030,.17)],[.050,.052,.050],LEA,14); M.box(.10,.07,.07,0,.13,.035,PAD,.014); M.tube([(-.052,-.03,.02),(-.055,.06,.03),(0,.165,.045),(.055,.06,.03),(.052,-.03,.02)],.0035,CY(3),6)
    M.tube([(0,-.032,.150),(0,-.030,.195)],[.060,.063],PAD,14); M.tube([(0,-.031,.168),(0,-.031,.174)],.0645,CY(2.4),14)
    M.tube([(0,-.03,.19),(0,-.03,.34),(0,-.06,.56),(0,-.16,.80),(0,-.34,1.15)],[.056,.074,.078,.092,.105],LEA2,16); M.tube([(0,.030,.22),(0,.046,.36),(0,.030,.50)],[.024,.036,.028],PAD,10,flat=.45); finish(p,M,40,ground=False,dist=.06,samples=48)
WHT2=('#ffffff',.5,0,1.2)
if __name__=='__main__':
    setup(); p=Pack('cockpit'); hull(p); dash(p); bar(p); extra(p)
    save(p,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/assets/world/cockpit.bin'))
