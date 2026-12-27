"""Voz local (Kokoro, CPU) + alineacion palabra a palabra. Uso: python3 voz.py <carpeta_modelos>"""
import json,sys,os,re,unicodedata,subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
import sherpa_onnx
from difflib import SequenceMatcher
M=sys.argv[1]; P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOZ=os.environ.get('VOZ','em_alex'); VEL=float(os.environ.get('VEL','1.12')); SR=24000
g=json.load(open(P+'/guion_texto.json')); k=Kokoro(M+'/kokoro-v1.0.onnx',M+'/voices-v1.0.bin')
d=M+'/sherpa-onnx-nemo-fast-conformer-ctc-be-de-en-es-fr-hr-it-pl-ru-uk-20k'
rec=sherpa_onnx.OfflineRecognizer.from_nemo_ctc(model=d+'/model.onnx',tokens=d+'/tokens.txt',num_threads=2)
def llana(s): return re.sub(r'[^a-z0-9ñ]','',''.join(c for c in unicodedata.normalize('NFD',s.lower().replace('ñ','\0')) if unicodedata.category(c)!='Mn').replace('\0','ñ'))
def recorta(s):
    e=np.abs(s); i=np.flatnonzero(e>0.012); a=max(0,i[0]-int(.02*SR)); b=min(len(s),i[-1]+int(.06*SR)); return s[a:b]
pista=[]; T=0; anclas={}; tiempos=[]
for id,fr,post in g:
    buf=[]; t=0; pal=[]
    for n,f in enumerate(fr):
        s,_=k.create(f,voice=VOZ,speed=VEL,lang='es-419'); s=recorta(s); dur=len(s)/SR
        st=rec.create_stream(); st.accept_waveform(SR,s); rec.decode_stream(st); r=st.result
        # caracteres con tiempo
        cs=[];ct=[]
        for tok,tt in zip(r.tokens,r.timestamps):
            for c in llana(tok): cs.append(c); ct.append(tt)
        ws=f.split(); ref=''.join(llana(w) for w in ws); ini=[]; p=0
        mapa={}
        for a,b,l in SequenceMatcher(None,ref,''.join(cs),autojunk=False).get_matching_blocks():
            for q in range(l): mapa[a+q]=ct[b+q]
        xs=sorted(mapa); 
        for w in ws:
            x=p; ini.append(0 if p==0 else (mapa[x] if x in mapa else float(np.interp(x,xs,[mapa[q] for q in xs])))-0.03); p+=len(llana(w))
        for i in range(1,len(ini)): ini[i]=max(ini[i],ini[i-1]+0.05)
        for i,w in enumerate(ws):
            fin=ini[i+1] if i+1<len(ws) else dur-0.04
            pal.append(dict(txt=w,t0=round(t+max(0,ini[i]),3),t1=round(t+fin,3),clave=None))
        print(id,'|',r.text)
        buf.append(s); t+=dur
        if n<len(fr)-1: z=int(.17*SR); buf.append(np.zeros(z,dtype=np.float32)); t+=z/SR
    dur=np.ceil((t+post)*30)/30; v=np.concatenate(buf); v=np.concatenate([v,np.zeros(int(round(dur*SR))-len(v),dtype=np.float32)])
    pista.append(v); anclas[id]=dict(duracion=round(float(dur),4),vozIni=0,vozFin=round(t,3),palabras=pal); tiempos.append((id,round(T,3),round(float(dur),3))); T+=dur
voz=np.concatenate(pista); sf.write(P+'/audio/voz.wav',voz,SR)
open(P+'/utileria/anclasPalabras.js','w').write('// Generado por audio/voz.py\nexport const ANCLAS = '+json.dumps(anclas,ensure_ascii=False,indent=1)+';\n')
json.dump(tiempos,open(P+'/audio/tiempos.json','w'))
n=sum(len(f.split()) for _,fr,_ in g for f in fr); print('total',T,'palabras',n,'wpm',n/T*60)
