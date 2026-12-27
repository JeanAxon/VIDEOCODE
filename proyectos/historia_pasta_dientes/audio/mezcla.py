"""Mezcla: voz + musica con ducking + efectos atados a palabras. Sale audio/mezcla.wav"""
import json,re,os,numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt,sosfiltfilt
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); L=P+'/../../libreria/audio/'; SR=48000
s=open(P+'/utileria/anclasPalabras.js').read(); A=json.loads(s[s.index('{'):s.rindex(';')]); T=0; ini={}
for b,v in A.items(): ini[b]=T; T+=v['duracion']
N=int(T*SR)+1; llana=lambda x:x.strip('.,')
def w(b,p,n=1): return ini[f'beat_{b:02d}']+[x['t0'] for x in A[f'beat_{b:02d}']['palabras'] if llana(x['txt'])==p][n-1]
def bi(b): return ini[f'beat_{b:02d}']
def carga(p):
    x,r=sf.read(p,always_2d=True); x=x.astype(np.float32)
    if x.shape[1]==1: x=np.repeat(x,2,1)
    return x if r==SR else resample_poly(x,SR,r,axis=0).astype(np.float32)
def busca(n):
    for d in ['sfx/','sfx/banco_ampliado/','sfx/banco_cc0/']:
        if os.path.exists(L+d+n+'.wav'): return L+d+n+'.wav'
    raise SystemExit('falta '+n)
fx=np.zeros((N,2),np.float32); usados=set()
def pon(n,t,db=-9,mx=None,pan=0,arr=None):
    x=carga(busca(n)) if arr is None else arr
    if arr is None: usados.add(n)
    if mx: x=x[:int(mx*SR)].copy(); f=min(len(x),int(.12*SR)); x[-f:]*=np.linspace(1,0,f)[:,None]
    pk=np.abs(x).max()+1e-9; x=x/pk*10**(db/20)*np.array([1-max(0,pan),1+min(0,pan)],np.float32); i=max(0,int(t*SR)); j=min(N,i+len(x)); fx[i:j]+=x[:j-i]
rng=np.random.default_rng(7)
def ruido(d,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),rng.standard_normal((int(d*SR),2)),axis=0).astype(np.float32)
def raspa(d,hz,lo=1500,hi=6500): x=ruido(d,lo,hi); t=np.arange(len(x))/SR; e=np.abs(np.sin(np.pi*hz*t))**1.6; x*=e[:,None]; f=int(.05*SR); x[:f]*=np.linspace(0,1,f)[:,None]; x[-f:]*=np.linspace(1,0,f)[:,None]; return x
def fuego(d):
    x=ruido(d,60,420)*0.5; 
    for _ in range(int(d*11)): i=rng.integers(0,len(x)-3000); k=rng.uniform(.3,1)*3; n=int(rng.integers(150,900)); x[i:i+n]+=ruido(n/SR+.001,1800,9000)[:n]*np.exp(-np.arange(n)/n*5)[:,None]*k
    f=int(.15*SR); x[:f]*=np.linspace(0,1,f)[:,None]; x[-f:]*=np.linspace(1,0,f)[:,None]; return x
def bicho(t,db=-12,f0=520): 
    d=.20; q=np.arange(int(d*SR))/SR; f=f0+260*np.sin(q*70); y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-q*9); pon('',t,db,arr=np.stack([y,y],1).astype(np.float32))
def estornudo(t):
    a=ruido(.30,700,3500)*np.linspace(0,1,int(.30*SR))[:,None]**2*.5; b=ruido(.34,500,7000)*np.exp(-np.arange(int(.34*SR))/SR*11)[:,None]*1.6; pon('',t-.32,-7,arr=np.concatenate([a,b]))
# --- fuego en la cueva
for a,b in [(bi(1),w(1,'hueco')),(w(1,'Y'),bi(2)),(w(2,'Hace'),bi(3)),(w(3,'Entonces'),bi(4))]: pon('',a,-21,arr=fuego(b-a))
pon('corazon_latir_01',w(1,'hueco')-.02,-7,1.2); pon('whoosh_corto',w(1,'hueco')-.12,-12); pon('succion_vacio',w(1,'tapar')-.05,-13); pon('impacto_suave',w(1,'brea')+.02,-7)
pon('',bi(2)+.35,-13,arr=raspa(w(2,'Hace')-bi(2)-.45,3.1*2/np.pi*1.0)); pon('babilonia_cincel_arcilla',w(2,'piedra'),-10); pon('golpe_seco_01',w(2,'Hace')+.12,-9,.6); pon('campana_mostrador_01',w(2,'dentista')+.05,-12,1.0)
pon('impacto_suave',w(3,'tapar')-.02,-7); pon('whoosh_aire_01',w(3,'no'),-13); bicho(w(3,'siguiente')-.3); pon('glitch_error',w(3,'siguiente')+.02,-14); pon('pop_01',w(3,'limpiar')-.1,-9)
pon('babilonia_gong_oro',bi(4)+.02,-13); pon('',w(4,'molieron')-.1,-17,arr=raspa(1.9,2.0,500,3000)); pon('babilonia_viento_arena',w(4,'sal')-.05,-12); pon('ropa_mover_01',w(4,'menta')-.05,-14,.5); pon('ladrillo_01',w(4,'pimienta')-.05,-15,.5); pon('remate_exito_01',w(4,'pasta'),-13)
pon('',bi(5)+.02,-12,arr=raspa(1.5,5.4)); pon('',w(5,'probó')-.1,-15,arr=raspa(.5,4.8)); pon('error_negado_01',w(5,'le')+.05,-15,.7); 
for d in (.35,.6,.95): pon('pop_gota_01',w(5,'sangraron')+d,-9)
pon('trago_01',w(6,'prefirió')+.02,-9); pon('burbujas_gas',w(6,'enjuagarse')+.05,-12); pon('risa_grupo_01',w(6,'burló')+.05,-13); pon('bomba_riser_hit',w(6,'orina')-.08,-7); pon('brillo_cristal_01',w(6,'orina')+.32,-9)
pon('',bi(7)+.05,-13,arr=raspa(2.9,3.5,900,5000)); pon('',w(7,'Los')+.02,-14,arr=raspa(2.4,3.2,1800,7000)); pon('silla_arrastrar_01',w(7,'gastando')-.4,-18,.7)
pon('vidrio_toque',w(8,'crema')-.33,-7); pon('whoosh_aire_01',w(8,'crema')-.28,-13); pon('brillo_cristal_01',w(8,'suave'),-12); pon('campana_mostrador_01',w(8,'frasco')-.1,-15,1.0)
for k in range(4): pon('burbuja_02' if k%2 else 'pop_gota_01',bi(9)+.24+.36*k,-9,pan=(-.4,-.1,.2,.4)[k])
pon('',w(9,'papá')-.05,-18,arr=raspa(1.5,4.8)); estornudo(w(9,'gripe')); pon('rebote_agua',w(9,'gripe')+.12,-13)
pon('succion_vacio',w(10,'pintores')-.1,-14); pon('remate_exito_01',w(10,'tubos'),-13); pon('whoosh_rapido_01',w(10,'Entonces')-.06,-11); pon('burbujas_gas',w(10,'pasta')-.1,-14)
pon('brillo_cristal_01',bi(11)+.5,-10)
for p,f in (('dientes',520),('seguían',430),('picando',620)): bicho(w(11,p)-.25,-12,f); pon('impacto_madera_01',w(11,p)+.02,-9)
pon('tension_subir_01',w(11,'Le')-.05,-19,2.2)
pon('babilonia_viento_arena',bi(12)+.1,-13); pon('whoosh_corto',w(12,'manchados')-.25,-11); 
for k in (0,.35,.65): pon('rebote_agua',w(12,'picaban')+k,-9); bicho(w(12,'picaban')+k+.06,-15,760)
pon('burbuja_02',w(13,'flúor')-.1,-9); pon('brillo_cristal_01',w(13,'flúor')+.05,-10); pon('burbujas_gas',w(13,'agua'),-16)
for k in range(7): pon('pop_gota_01',w(13,'pusieron')+.45+.14*k,-12)
pon('boom_profundo_01',w(14,'eres')+.0,-5); pon('',w(14,'cepillas')-.1,-16,arr=raspa(.9,5.1)); pon('trago_01',w(14,'enjuagas')+.15,-9); pon('agua_verter_01',w(14,'botas')-.35,-9,1.7)
pon('rebote_agua',bi(15)+.12,-10); pon('agua_chorro',bi(15)+.10,-14); pon('error_negado_01',w(15,'no')-.02,-15,.5); pon('ropa_mover_01',w(15,'enjuagues'),-15,.5); pon('',w(15,'Mándaselo')+.02,-18,arr=raspa(2.6,4.5)); pon('cierre_feliz',w(15,'mal')+.12,-9)
for b,p in [(1,'Y'),(4,'Con'),(5,'Un'),(6,'Un'),(8,'Venía'),(9,'El'),(12,'Se'),(13,'Entonces'),(15,'Mándaselo')]: pon('whoosh_corto',w(b,p)-.10,-16)
# --- voz
v,r=sf.read(P+'/audio/voz.wav'); v=resample_poly(v,SR,r); v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=sosfilt(butter(2,75,'high',fs=SR,output='sos'),v); v=v+0.28*sosfilt(butter(1,160,'low',fs=SR,output='sos'),v)+0.30*sosfilt(butter(1,[2600,6500],'band',fs=SR,output='sos'),v)
env=np.sqrt(sosfiltfilt(butter(1,18,'low',fs=SR,output='sos'),v**2).clip(1e-10)); th=10**(-22/20)*np.abs(v).max()*2; g=np.minimum(1,(th/env)**.45); v=v*g; v=v/np.abs(v).max()*0.80
# --- musica
m=carga(L+'musica/fondo_adictivo_v1.wav'); f=SR*2; q=m.copy(); out=np.zeros((N,2),np.float32); i=0
while i<N: j=min(N,i+len(q)); out[i:j]+=q[:j-i]; i+=len(q)
a=sosfiltfilt(butter(1,2.2,'low',fs=SR,output='sos'),(env>0.02*np.abs(env).max()).astype(float)).clip(0,1); mg=10**((-15.5-6.0*a)/20)
t=np.arange(N)/SR
for c,d,h in [(w(6,'orina')-.45,.42,0.04),(w(14,'eres')-.40,.36,0.04),(w(11,'importante')+.75,.60,0.10)]: k=np.clip(np.minimum((t-c)/.06,(c+d-t)/.05),0,1); mg*=1-(1-h)*k
mg*=np.clip(t/.25,0,1)*np.clip((T-t)/.8,0,1); mus=out*mg[:,None]
mix=v[:,None]+mus+fx*0.80; pk=np.abs(mix).max(); sf.write(P+'/audio/mezcla_cruda.wav',mix/max(1,pk/.98),SR)
print('dur',T,'pico',pk,'efectos',len(usados)); json.dump(sorted(usados),open(P+'/audio/usados.json','w'))
