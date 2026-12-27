"""Voz Supertonic 3 (local, CPU) encajada en los tiempos ya dibujados. Uso: python3 voz_supertonic.py <carpeta_modelos>"""
import sys,os,json,re,unicodedata,subprocess,numpy as np,soundfile as sf,librosa,sherpa_onnx as S
from difflib import SequenceMatcher
M=sys.argv[1]+'/'; P=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR=44100; SID=5
D=M+'sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
tts=S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(supertonic=S.OfflineTtsSupertonicModelConfig(duration_predictor=D+'duration_predictor.int8.onnx',text_encoder=D+'text_encoder.int8.onnx',vector_estimator=D+'vector_estimator.int8.onnx',vocoder=D+'vocoder.int8.onnx',tts_json=D+'tts.json',unicode_indexer=D+'unicode_indexer.bin',voice_style=D+'voice.bin'),num_threads=2)))
a=M+'sherpa-onnx-nemo-fast-conformer-ctc-be-de-en-es-fr-hr-it-pl-ru-uk-20k/'; rec=S.OfflineRecognizer.from_nemo_ctc(model=a+'model.onnx',tokens=a+'tokens.txt',num_threads=2)
ll=lambda s:''.join(c for c in unicodedata.normalize('NFD',s.lower()) if c.isalnum())
def genera(f,v):
    c=S.GenerationConfig(); c.sid=SID; c.speed=float(v); c.num_steps=24; c.extra={'lang':'es'}; r=tts.generate(f,c); x=np.asarray(r.samples,dtype=np.float32); i=np.flatnonzero(np.abs(x)>.012*np.abs(x).max()/.5); return x[max(0,i[0]-int(.015*SR)):i[-1]+int(.05*SR)]
def inicios(x,ws):
    st=rec.create_stream(); st.accept_waveform(16000,librosa.resample(x,orig_sr=SR,target_sr=16000)); rec.decode_stream(st); cs=[];ct=[]
    for k,t in zip(st.result.tokens,st.result.timestamps):
        for c in ll(k): cs.append(c); ct.append(t)
    ref=''.join(map(ll,ws)); mp={}; m=SequenceMatcher(None,ref,''.join(cs),autojunk=False)
    for i,j,l in m.get_matching_blocks():
        for q in range(l): mp[i+q]=ct[j+q]
    xs=sorted(mp); o=[];p=0
    for w in ws: o.append(0. if p==0 else float(np.interp(p,xs,[mp[q] for q in xs]))-.03); p+=len(ll(w))
    return np.array(o),m.ratio(),st.result.text
s=open(P+'/utileria/anclasPalabras.js').read(); A=json.loads(s[s.index('{'):s.rindex(';')]); g=json.load(open(P+'/guion_texto.json'))
T=0; N=int(sum(v['duracion'] for v in A.values())*SR)+1; out=np.zeros(N,np.float32); peor=[]
for id,fr,_ in g:
    pal=A[id]['palabras']; k=0
    for f in fr:
        ws=f.split(); w=pal[k:k+len(ws)]; k+=len(ws); t0=w[0]['t0']; meta=w[-1]['t1']-t0+.04; viejo=np.array([q['t0']-t0 for q in w]); mejor=None; v=1.05
        for n in range(6):
            x=genera(f,v); r=len(x)/SR/meta; o,ac,tx=inicios(x,ws); e=np.abs(o/r-viejo).max()+ (1-ac)*2.0+max(0,abs(r-1)-.06)*2
            if mejor is None or e<mejor[0]: mejor=(e,x,r,v,np.abs(o/r-viejo),ac,tx)
            v=float(np.clip(v*r**(1 if n<2 else .5)*(1+(.015*(-1)**n if n>1 else 0)),.80,1.55))
        e,x,r,v,d,ac,tx=mejor
        if abs(r-1)>.004: sf.write('/tmp/a.wav',x,SR); subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/a.wav','-af',f'rubberband=tempo={r:.5f}:formant=preserved','-ar',str(SR),'/tmp/b.wav'],check=True); x=sf.read('/tmp/b.wav',dtype='float32')[0]
        q=np.sqrt(np.mean(x[np.abs(x)>.02]**2)); x=x*(.13/q); i=int((T+t0)*SR); j=min(N,i+len(x)); out[i:j]+=x[:j-i]
        print(id,'vel %.2f estira %.3f desfase max %.2f medio %.2f acierto %.2f'%(v,r,d.max(),d.mean(),ac),'|',tx)
    T+=A[id]['duracion']
sf.write(P+'/audio/voz.wav',out/max(1,np.abs(out).max()/.95),SR)
