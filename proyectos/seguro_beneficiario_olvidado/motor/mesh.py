import numpy as np, json, os
try:
    from skimage.measure import marching_cubes
except ImportError:
    from superficie import marching_cubes
from scipy.ndimage import map_coordinates
os.makedirs('web/m',exist_ok=True)
V=lambda *a:np.array(a,float)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
class P:  # campo de puntos
    def __init__(s,X,Y,Z): s.x,s.y,s.z=X,Y,Z
    def ell(s,c,r):
        x,y,z=(s.x-c[0])/r[0],(s.y-c[1])/r[1],(s.z-c[2])/r[2]
        k0=np.sqrt(x*x+y*y+z*z); k1=np.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2)+1e-9
        return k0*(k0-1)/k1
    def sph(s,c,r): return np.sqrt((s.x-c[0])**2+(s.y-c[1])**2+(s.z-c[2])**2)-r
    def cap(s,a,b,r0,r1=None):
        r1=r0 if r1 is None else r1; a=V(*a);b=V(*b);d=b-a
        t=np.clip(((s.x-a[0])*d[0]+(s.y-a[1])*d[1]+(s.z-a[2])*d[2])/(d@d+1e-9),0,1)
        return np.sqrt((s.x-a[0]-t*d[0])**2+(s.y-a[1]-t*d[1])**2+(s.z-a[2]-t*d[2])**2)-(r0+(r1-r0)*t)
    def box(s,c,h,r):
        q=[np.abs(p-c[i])-h[i]+r for i,p in enumerate((s.x,s.y,s.z))]
        return np.sqrt(sum(np.maximum(t,0)**2 for t in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
man={}
def grid(lo,hi,h):
    ax=[np.arange(l,u+h,h,dtype=np.float32) for l,u in zip(lo,hi)]
    return ax,P(*np.meshgrid(*ax,indexing='ij'))
def out(name,f,lo,hi,h,color=(1,1,1),ao=.35,cull=None):
    ax,p=grid(lo,hi,h); F=np.asarray(f(p),np.float32)
    v,t,n,_=marching_cubes(F,0,spacing=(h,)*3,gradient_direction='descent')
    q=v/h; o=V(*lo)
    s=lambda A,pts:map_coordinates(A,pts.T,order=1,mode='nearest')
    g=np.stack([s(d,q) for d in np.gradient(F,h)],1); g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9
    a=np.ones(len(v))
    for d in (.06,.14,.28):
        a-= ao*np.clip(1-s(F,(v+g*d)/h)/d,0,1)*.6
    v=v+o; c=np.asarray(color(v) if callable(color) else np.tile(color,(len(v),1)),float)
    c=c**2.2*np.clip(a,.25,1)[:,None]**np.array([.8,1.1,1.1])
    v,g,c=[z.astype('<f4') for z in (v,g,c)]
    fn=f'web/m/{name}.bin'; open(fn,'wb').write(v.tobytes()+g.tobytes()+c.tobytes()+t.astype('<u4').tobytes())
    man[name]=[len(v),len(t)]; print(name,len(v),len(t)); return ax,F
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
mix=lambda a,b,t:np.asarray(a)*(1-t[:,None])+np.asarray(b)*t[:,None]

def cran(p,g=0): return p.ell((0,.27,-.1),(.8+g,.93+g,.88+g))
def head(w):
    jw=.55 if w else .66
    def f(p):
        d=smin(cran(p),p.ell((0,-.40,.06),(jw,.64,.66)),.35)
        d=smin(d,p.sph((0,-.86 if w else -.9,.42),.17 if w else .24),.28)
        for s in(-1,1):
            d=smin(d,p.sph((s*.42,-.24,.42),.27),.25)
            d=smax(d,-p.ell((s*.33,.09,.93),(.25,.17,.24)),.14)
            d=smin(d,p.cap((s*.14,.33,.74),(s*.5,.36,.58),.06),.16)
            e=p.ell((s*.83,-.02,-.08),(.085,.22,.15)); e=smax(e,-p.ell((s*.93,0,-.02),(.07,.13,.09)),.05)
            d=smin(d,e,.06)
        nw=.065 if w else .085
        d=smin(d,p.cap((0,.2,.74),(0,-.17,.93),nw-.01,nw+.02),.12)
        d=smin(d,p.sph((0,-.2,.95),.1 if w else .125),.08)
        for s in(-1,1):
            d=smin(d,p.sph((s*(.1 if w else .13),-.245,.86),.062 if w else .08),.05)
            d=smax(d,-p.sph((s*.055,-.315,.93),.03),.03)
        d=smin(d,p.ell((0,-.54,.62),(.24,.16,.14)),.15)
        return d
    return f
def skinc(base,bl):
    def c(v):
        x,y,z=v.T; C=np.tile(np.array(base,float),(len(v),1))
        k=np.exp(-(((np.abs(x)-.45)/.2)**2+((y+.2)/.17)**2))*(z>.2)*.5+np.exp(-((x/.14)**2+((y+.2)/.12)**2))*(z>.7)*.4
        k=k+.35*(np.abs(x)>.8)
        return mix(C,bl,np.clip(k,0,1))
    return c
SW=(.90,.63,.47);SM=(.74,.47,.32)
lo,hi=(-1.05,-1.25,-1.15),(1.05,1.35,1.15)
hm={}
for n,w,b,bl in(('headW',1,SW,(.93,.45,.37)),('headM',0,SM,(.78,.36,.26))):
    ax,F=out(n,head(w),lo,hi,.024,skinc(b,bl))
    gx=np.linspace(-.7,.7,71);gy=np.linspace(-1.05,.75,91);H=np.zeros((91,71))
    for j,y in enumerate(gy):
        for i,x in enumerate(gx):
            col=map_coordinates(F,[np.full(len(ax[2]),(x-lo[0])/.024),np.full(len(ax[2]),(y-lo[1])/.024),np.arange(len(ax[2]))],order=1)
            k=np.where(col<0)[0]
            H[j,i]= -9 if len(k)==0 else (ax[2][k[-1]]+.024*(col[k[-1]]/(col[k[-1]]-col[k[-1]+1]) if k[-1]+1<len(col) else 0))
    hm[n]=np.round(H,4).tolist()
json.dump(hm,open('web/m/hm.json','w'))

def hairW(p):
    ang=np.arctan2(p.x,p.z+.3)
    part=.17
    d=cran(p,.12)
    d=smin(d,p.ell((0,.1,-.35),(.88,.95,.75)),.2)
    # flequillo lateral
    u=p.x-part
    line=.76-.66*np.abs(u)**1.15*np.where(u>0,1.15,.75)+.05*np.sin(p.x*22)*.3
    cut=smax(p.y-line, -(p.z-.02),.12)       # cara: y<line y z>0
    d=smax(d,-cut,.10)
    d=smax(d,-(p.y+.75-.35*np.clip(-p.z,0,1)),.12)
    fl=np.sin((np.arctan2(p.y-1.05,np.abs(u)+.05)*9+p.z*5)*3.0)
    d=d+.014*fl*ss(.05,.2,np.abs(u))
    d=d+.05*np.exp(-(u/.03)**2)*(p.z>-.2)*(p.y>.4)
    for (c,r) in (((0,1.28,-.42),.44),):
        a=np.arctan2(p.y-c[1],p.x-c[0]); rr=np.sqrt((p.y-c[1])**2+(p.x-c[0])**2)
        b=p.ell(c,(r*1.12,r*.92,r)); b=b+.022*np.sin(a*3+rr*26)
        d=smin(d,b,.07)
    for s in(-1,1):
        pts=[(s*.80,.35,.22),(s*.87,.0,.30),(s*.80,-.35,.34),(s*.86,-.72,.30)]
        for i in range(3): d=smin(d,p.cap(pts[i],pts[i+1],[.075,.065,.05][i],[.065,.05,.015][i]),.05)
    return d
out('hairW',hairW,(-1.15,-1.0,-1.35),(1.15,1.85,1.15),.024,(.36,.15,.11),.45)
def hairM(p):
    d=cran(p,.05); 
    line=.66-.12*np.abs(p.x)**2
    side=ss(.62,.72,np.abs(p.x))
    cut=smax(p.y-(line*(1-side)+.12*side),-(p.z+.0+.02*side),.08)
    d=smax(d,-cut,.05); d=smax(d,-(p.y+.45),.1)
    t=p.ell((.04,.98,.18),(.78,.36,.80)); t=smin(t,p.ell((-.18,1.13,.62),(.52,.27,.34)),.18)
    t=smin(t,p.ell((.3,1.05,.5),(.42,.24,.34)),.15)
    t=t+.026*np.sin((p.x*1.0+.55*np.sin(p.z*3)+.25*p.y)*24)
    t=smax(t,-(p.y-.66),.06)
    return smin(d,t,.06)
out('hairM',hairM,(-1.1,-.6,-1.2),(1.1,1.6,1.2),.024,(.17,.11,.09),.45)
hM=head(0)
def beard(p):
    d=hM(p)-.045
    top=-.30-.10*np.cos(np.clip(np.abs(p.x)/.6,0,1)*3.14159)*1.0
    line=np.where(np.abs(p.x)<.24,-.36,-.36+.95*(np.abs(p.x)-.24)**1.05)
    d=smax(d,p.y-line,.05); d=smax(d,-(p.z+.05),.08)
    d=smax(d,-p.ell((0,-.555,.75),(.235,.088,.5)),.04)
    d=smax(d,np.abs(p.x)-.73-.0*p.y,.05); return d+.007*np.sin(p.x*62+2*np.sin(p.y*9))
out('beard',beard,lo,hi,.022,(.19,.12,.10),.3)
def must(p):
    d=np.minimum(p.cap((.02,-.40,.90),(.26,-.45,.78),.055,.03),p.cap((-.02,-.40,.90),(-.26,-.45,.78),.055,.03))
    d=np.minimum(d,np.minimum(p.cap((.26,-.45,.78),(.36,-.37,.72),.03,.012),p.cap((-.26,-.45,.78),(-.36,-.37,.72),.03,.012)))
    return d
out('must',must,(-.5,-.6,.5),(.5,-.2,1.1),.014,(.2,.2,.2),.1)

def body(w,g=0):
    def f(p):
        if w:
            d=p.cap((-.70,-2.02,-.25),(.70,-2.02,-.25),.23+g)
            d=smin(d,p.ell((0,-2.6,-.22),(.78+g,.85,.46+g)),.3)
            for s in(-1,1): d=smin(d,p.sph((s*.33,-2.72,.08),.29+g),.22)
            d=smin(d,p.ell((0,-3.6,-.25),(.62+g,1.0,.42+g)),.3)
            d=smin(d,p.ell((0,-4.6,-.25),(.88+g,.8,.6+g)),.35)
            n=p.cap((0,-.7,-.12),(0,-1.85,-.24),.27+g*.4,.33+g*.4)
        else:
            d=p.cap((-.92,-2.12,-.25),(.92,-2.12,-.25),.31+g)
            d=smin(d,p.ell((0,-2.8,-.22),(1.08+g,1.0,.58+g)),.3)
            d=smin(d,p.ell((0,-4.1,-.22),(.95+g,1.3,.56+g)),.4)
            n=p.cap((0,-.7,-.12),(0,-1.9,-.24),.38+g*.4,.44+g*.4)
        return smin(d,n,.28)
    return f
B=body(1); out('skinW',lambda p:smax(B(p),-(p.y+3.1),.02),(-1.1,-3.2,-.9),(1.1,-.5,.5),.035,SW,.3)
def dress(p):
    d=B(p)-.035
    d=smax(d,-p.ell((0,-1.65,.1),(.56,.72,.9)),.05)
    d=smax(d,p.y+1.9+.0*p.x,.05)
    d=d+.01*np.sin(p.y*13+p.x*4)*ss(-3.0,-3.6,p.y)
    return d
out('dress',dress,(-1.1,-5.2,-1.1),(1.1,-1.6,.7),.035,(.05,.62,.52),.3)
BM=body(0)
out('skinM',lambda p:smax(BM(p),-(p.y+2.6),.02),(-1.3,-2.7,-.9),(1.3,-.5,.5),.035,SM,.3)
def shirt(p):
    d=BM(p)-.045
    d=smax(d,-p.ell((0,-1.5,.2),(.44,.62,.75)),.05); d=smax(d,p.y+1.72,.06)
    d=d+.014*np.sin(p.y*7+p.x*5+np.sin(p.x*4))*ss(-2.6,-3.4,p.y)
    d=smin(d,p.cap((0,-2.1,.34),(0,-4.8,.40),.05),.05)   # tapeta
    for s in(-1,1):                                        # cuello
        a=np.minimum(p.cap((s*.42,-1.66,-.2),(s*.40,-1.72,.12),.085),p.cap((s*.40,-1.72,.12),(s*.27,-2.12,.36),.10,.05)); a=np.minimum(a,p.cap((s*.42,-1.72,.05),(s*.52,-2.06,.27),.09,.05)); a=np.minimum(a,p.cap((s*.27,-2.12,.36),(s*.52,-2.06,.27),.05)); a=smin(a,p.cap((s*.36,-1.85,.24),(s*.46,-1.95,.22),.10),.08); d=smin(d,a,.02)
    return d
sc=(.93,.62,.12)
out('shirtM',shirt,(-1.4,-5.3,-1.1),(1.4,-1.4,.8),.035,sc,.35)
def vest(v):
    x,y,z=v.T; k=((np.abs(x)<.78)&(y<-2.0-.0*x)&~((z>.05)&(np.abs(x)<.36*(1-ss(-2.0,-3.2,y))+.0)))
    return mix((.93,.92,.94),(.17,.15,.24),k.astype(float))
out('shirtV',shirt,(-1.4,-5.3,-1.1),(1.4,-1.4,.8),.03,vest,.35)

# manos: muñeca en el origen, dedos +y, palma +z, pulgar +x
def hand(curl,thumb,spread=.03):
    def f(p):
        d=p.box((0,.27,0),(.19,.22,.085),.08)
        d=smin(d,p.cap((0,-.12,0),(0,.1,0),.105,.12),.1)
        for i,(x,L) in enumerate(((.145,.36),(.048,.41),(-.05,.38),(-.142,.29))):
            c=curl[i]; a=V(x,.44-.02*abs(i-1),0); th=0
            for seg,r in((.45,.066),(.32,.06),(.23,.052)):
                th+=c; dr=V((1.5-i)*spread*(1-min(c,1)),np.cos(th),np.sin(th)); dr/=np.linalg.norm(dr)
                b=a+dr*L*seg*1.12; d=smin(d,p.cap(a,b,r+.004,r-.002),.028); a=b
        a,b,c=[V(*q) for q in thumb]
        d=smin(d,p.cap(a,b,.085,.07),.06); return smin(d,p.cap(b,c,.068,.055),.03)
    return f
TO=((.12,.12,.03),(.30,.28,.06),(.38,.46,.08)); TG=((.12,.12,.05),(.24,.28,.16),(.12,.42,.24))
TP=((.12,.12,.05),(.22,.28,.17),(.10,.40,.22))
for n,c,t in(('open',(.12,.08,.10,.16),TO),('relax',(.42,.48,.52,.58),((.12,.12,.03),(.27,.28,.12),(.28,.46,.18))),('grip',(1.0,1.02,1.05,1.08),TG),('fist',(1.5,1.5,1.5,1.5),TP),('point',(.05,1.45,1.5,1.5),TP),('pinch',(.75,.95,1.1,1.2),((.12,.12,.05),(.22,.28,.20),(.16,.50,.30)))):
    out('h_'+n,hand(c,t),(-.4,-.25,-.25),(.55,1.05,.65),.016,(1,1,1),.4)

# langosta: cuerpo a lo largo de y, cabeza arriba
def lob(p):
    d=p.ell((0,.35,0),(.27,.48,.22))
    for i in range(6): d=smin(d,p.ell((0,-.12-i*.17,-.02-.012*i*i),(.25-.017*i,.13,.19-.014*i)),.025)
    for a in(-.75,-.38,0,.38,.75): 
        d=smin(d,p.ell((np.sin(a)*.24,-1.16-np.cos(a)*.16,-.32),(.10,.19,.045)),.03)
    for s in(-1,1):
        d=smin(d,p.cap((s*.2,.5,.02),(s*.55,.72,.08),.065,.075),.05); d=smin(d,p.cap((s*.55,.72,.08),(s*.55,1.0,.1),.075,.08),.04)
        cl=p.ell((s*.60,1.32,.1),(.24 if s>0 else .20,.36,.12)); cl=smax(cl,-p.ell((s*.50,1.62,.1),(.055,.30,.3)),.03); d=smin(d,cl,.04)
        for i in range(4):
            y=.5-i*.15; d=smin(d,p.cap((s*.2,y,-.05),(s*.52,y+.08,.02),.035),.03); d=smin(d,p.cap((s*.52,y+.08,.02),(s*.66,y-.12,.08),.03,.012),.02)
        d=smin(d,p.sph((s*.11,.80,.12),.05),.02)
    return d+.004*np.sin(p.x*50)*np.sin(p.y*45)
out('lob',lob,(-.95,-1.55,-.55),(.95,1.75,.35),.022,(.93,.20,.10),.35)
def purse(p):
    d=p.box((0,.42,0),(.72-.0,.45,.26),.14); d=d+.012*(np.cos((p.x+p.y)*16)*np.cos((p.x-p.y)*16))
    return d
out('purse',purse,(-.85,-.15,-.4),(.85,1.0,.4),.022,(.88,.12,.50),.2)
json.dump(man,open('web/m/man.json','w'))
