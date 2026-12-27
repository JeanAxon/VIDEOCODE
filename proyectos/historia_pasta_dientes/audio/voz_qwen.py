"""Voz definitiva (Qwen3-TTS, narrador_principal) + anclas + mezcla. SOLO en Google Colab:
npm run colab:correr -- --proyecto=historia_pasta_dientes -- python3 proyectos/historia_pasta_dientes/audio/voz_qwen.py"""
import os,sys,json,re,math,unicodedata,subprocess,importlib.util
from difflib import SequenceMatcher
if not os.path.isdir('/content'): sys.exit('Solo en Colab')
faltan=[p for m,p in [('qwen_tts','qwen-tts'),('faster_whisper','faster-whisper==1.2.1 av==18.1.0 ctranslate2==4.8.5'),('soundfile','soundfile')] if not importlib.util.find_spec(m)]
if faltan: subprocess.check_call([sys.executable,'-m','pip','-q','install',*' '.join(faltan).split()])
import numpy as np, soundfile as sf

P=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R=os.path.dirname(os.path.dirname(P))
ID=os.path.basename(P); C=f'{R}/salida/{ID}/cache_audio/qwen'; os.makedirs(C,exist_ok=True)
V=f'{R}/libreria/audio/voces/narrador_principal'; VEL=1.08; SR=24000; HUECO=.17; TOL=.08
g=json.load(open(P+'/guion_texto.json'))
s=open(P+'/utileria/anclasPalabras_borrador.js').read(); VIEJO=json.loads(s[s.index('{'):s.rindex(';')])

def llana(t):
    t=re.sub(r'13[.,\s]?000','trece mil',t.lower())
    return ''.join(c for c in unicodedata.normalize('NFD',t) if c.isalnum())
def recorta(x):
    i=np.flatnonzero(np.abs(x)>.012*min(1,np.abs(x).max()/.5)); return x[max(0,i[0]-int(.02*SR)):i[-1]+int(.06*SR)]
def ffm(x,filtro):
    sf.write('/tmp/e.wav',x,SR,subtype='FLOAT'); subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/e.wav','-af',filtro,'-ar',str(SR),'-c:a','pcm_f32le','/tmp/s.wav'],check=True); return sf.read('/tmp/s.wav',dtype='float32')[0]
def tempo(x,r):
    if abs(r-1)<.004: return x
    try: return ffm(x,f'rubberband=tempo={r:.5f}:formant=preserved')
    except subprocess.CalledProcessError: return ffm(x,f'atempo={r:.5f}')

# CTranslate2 necesita las bibliotecas de CUDA 12, que la imagen de Colab ya no trae
import ctypes,glob,site
if not importlib.util.find_spec('nvidia.cublas'): subprocess.check_call([sys.executable,'-m','pip','-q','install','nvidia-cublas-cu12','nvidia-cudnn-cu12'])
for d in site.getsitepackages():
    for l in ['cublas/lib/libcublas.so.12','cublas/lib/libcublasLt.so.12','cudnn/lib/libcudnn.so.9']:
        if os.path.exists(f'{d}/nvidia/{l}'): ctypes.CDLL(f'{d}/nvidia/{l}',mode=ctypes.RTLD_GLOBAL)
from faster_whisper import WhisperModel
oido=WhisperModel('large-v3',device='cuda',compute_type='float16')
def oir(ruta):
    seg,_=oido.transcribe(ruta,language='es',word_timestamps=True,condition_on_previous_text=False,beam_size=5)
    return [w for q in seg for w in q.words]
def acierto(f,ws): return SequenceMatcher(None,llana(f),llana(''.join(w.word for w in ws)),autojunk=False).ratio()

modelo=prompt=None
def sintetiza(f,semilla,ruta):
    global modelo,prompt
    import torch
    if modelo is None:
        from qwen_tts import Qwen3TTSModel
        modelo=Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-0.6B-Base',device_map='cuda:0',dtype=torch.bfloat16,attn_implementation='sdpa')
        ref=json.load(open(V+'.json'))
        prompt=modelo.create_voice_clone_prompt(ref_audio=V+'.wav',ref_text=ref.get('texto') or ref['texto_referencia'])
    torch.manual_seed(semilla); torch.cuda.manual_seed_all(semilla)
    w,sr=modelo.generate_voice_clone(text=f,language='Spanish',voice_clone_prompt=prompt)
    global SR
    assert sr==SR; sf.write(ruta,np.asarray(w[0],dtype=np.float32),sr)

frases={}; dudas=[]
for bid,fr,_ in g:
    for n,f in enumerate(fr):
        mejor=None
        for t in range(4):
            ruta=f'{C}/{bid}_{n}_{t}.wav'
            if not os.path.exists(ruta): sintetiza(f,1234+t*101,ruta)
            ws=oir(ruta); a=acierto(f,ws); d=sf.info(ruta).duration
            nota=a-(.3 if d>len(f.split())*.75+1 else 0)
            if mejor is None or nota>mejor[0]: mejor=(nota,a,ruta,ws)
            if nota>=.97: break
        _,a,ruta,ws=mejor
        if a<.97: dudas.append(f'{bid} frase {n+1}: {a:.2f} «{"".join(w.word for w in ws).strip()}»')
        x=sf.read(ruta,dtype='float32')[0]; frases[bid,n]=recorta(x)

pista=[]; anclas={}; tiempos=[]; T=0; cambios=[]
for bid,fr,post in g:
    xs=[tempo(frases[bid,n],VEL) for n in range(len(fr))]
    hueco=np.zeros(int(HUECO*SR),np.float32)
    nat=sum(len(x) for x in xs)/SR+HUECO*(len(fr)-1); meta=VIEJO[bid]['vozFin']; dif=nat/meta-1
    r=nat/meta if abs(dif)<=TOL else 1.0
    if r!=1.0: xs=[tempo(x,(sum(len(q) for q in xs)/SR)/(meta-HUECO*(len(fr)-1))) for x in xs]
    pal=[]; t=0; buf=[]
    for n,f in enumerate(fr):
        x=xs[n]; dur=len(x)/SR; sf.write('/tmp/f.wav',x,SR)
        cs=[];ct=[]
        for w in oir('/tmp/f.wav'):
            c=llana(w.word)
            for k,ch in enumerate(c): cs.append(ch); ct.append(w.start+(w.end-w.start)*k/len(c))
        ws=f.split(); ref=''.join(map(llana,ws)); mp={}
        for i,j,l in SequenceMatcher(None,ref,''.join(cs),autojunk=False).get_matching_blocks():
            for q in range(l): mp[i+q]=ct[j+q]
        ks=sorted(mp); ini=[]; p=0
        for w in ws:
            ini.append(0.0 if p==0 else float(np.interp(p,ks,[mp[q] for q in ks]))-.02); p+=len(llana(w))
        for i in range(1,len(ini)): ini[i]=min(max(ini[i],ini[i-1]+.05),dur-.05*(len(ini)-i))
        for i,w in enumerate(ws):
            fin=ini[i+1] if i+1<len(ws) else dur-.04
            pal.append(dict(txt=w,t0=round(t+ini[i],3),t1=round(t+fin,3),clave=None))
        buf.append(x); t+=dur
        if n<len(fr)-1: buf.append(hueco); t+=len(hueco)/SR
    viejo=VIEJO[bid]['duracion']
    if r!=1.0 and t+.1<=viejo: dur=viejo
    else: dur=math.ceil((t+post)*30-1e-6)/30
    if abs(dur-viejo)>.002: cambios.append(f'{bid} {viejo:.2f}->{dur:.2f}')
    v=np.concatenate(buf); v=v*(.13/np.sqrt(np.mean(v[np.abs(v)>.02]**2)))
    n_tot=int(round((T+dur)*SR))-int(round(T*SR))
    pista.append(np.pad(v,(0,max(0,n_tot-len(v))))[:n_tot])
    anclas[bid]=dict(duracion=round(dur,4),vozIni=0,vozFin=round(t,3),palabras=pal); tiempos.append((bid,round(T,3),round(dur,3))); T+=dur
    print(f'{bid} dif_natural {dif*100:+.0f}% {"encajada" if r!=1.0 else "natural"} dur {dur:.2f}')
voz=np.concatenate(pista); sf.write(P+'/audio/voz.wav',voz/max(1,np.abs(voz).max()/.95),SR)
open(P+'/utileria/anclasPalabras.js','w').write('// Generado por audio/voz_qwen.py\nexport const ANCLAS = '+json.dumps(anclas,ensure_ascii=False,indent=1)+';\n')
json.dump(tiempos,open(P+'/audio/tiempos.json','w'))
m=json.load(open(P+'/proyecto.json'))
for b in m['beats']: b['duracion']=round(anclas[b['id']]['duracion'],3)
json.dump(m,open(P+'/proyecto.json','w'),ensure_ascii=False,indent=1)

subprocess.check_call([sys.executable,P+'/audio/mezcla.py'])
def medir(ruta):
    e=subprocess.run(['ffmpeg','-hide_banner','-i',ruta,'-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
    return json.loads(e[e.rindex('{'):e.rindex('}')+1])
cruda=P+'/audio/mezcla_cruda.wav'; q=medir(cruda)
# ganancia fija hasta -14 LUFS y limitador para el pico (no cambia la dinamica del fondo ni los silencios)
gan=-14-float(q['input_i'])
for _ in range(3):
    subprocess.check_call(['ffmpeg','-y','-v','error','-i',cruda,'-af',f'volume={gan:.3f}dB,aresample=192000,alimiter=limit=-1.5dB:level=false:attack=3:release=60,aresample=48000','-c:a','pcm_s16le',P+'/audio/mezcla.wav'])
    z=medir(P+'/audio/mezcla.wav'); e=-14-float(z['input_i'])
    if abs(e)<.3: break
    gan+=e
os.remove(cruda)
a=medir(P+'/audio/mezcla_borrador.wav')
print('NIVELES mezcla',z['input_i'],'LUFS pico',z['input_tp'],'| borrador',a['input_i'],a['input_tp'])
final=llana(''.join(w.word for w in oir(P+'/audio/mezcla.wav'))); esperado=llana(' '.join(f for _,fr,_ in g for f in fr))
m_=SequenceMatcher(None,esperado,final,autojunk=False)
print('TRANSCRIPCION mezcla: cubierto %.3f'%(sum(b.size for b in m_.get_matching_blocks())/len(esperado)))
print('DUDAS',dudas); print('CAMBIOS',cambios); print('TOTAL',round(T,3))
