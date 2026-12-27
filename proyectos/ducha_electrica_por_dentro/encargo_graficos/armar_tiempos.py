# Une los tiempos de los bloques y los de cada palabra en un solo archivo para quien dibuja.
import json,re,sys,os
aqui=os.path.dirname(os.path.abspath(__file__)); raiz=os.path.join(aqui,'..','..','..'); pid='ducha_electrica_por_dentro'
a=json.load(open(f'{raiz}/salida/{pid}/audio_tiempos.json'))
js=open(f'{raiz}/proyectos/{pid}/utileria/anclasPalabras.js').read()
i=js.index('{',js.index('export const ANCLAS')); anclas,_=json.JSONDecoder().raw_decode(js[i:])
r=lambda x:round(x,3); bl=[]
for b in a['beats']:
    k=anclas[b['id']]; o=b['inicioSeg']
    bl.append({'id':b['id'],'titular':k.get('titular'),'texto':b['texto'],'inicioSeg':r(o),'finSeg':r(b['finSeg']),'inicioFrame':b['inicioFrame'],'frames':b['frames'],
      'palabras':[{'txt':p['txt'],'t0':r(o+p['t0']),'t1':r(o+p['t1'])} for p in k['palabras']]})
json.dump({'proyecto':pid,'fps':a['fps'],'framesTotales':a['framesTotales'],'duracionTotalSeg':a['duracionTotalSeg'],'voz':f'salida/{pid}/voz_completa.wav','bloques':bl},open(f'{aqui}/tiempos.json','w'),ensure_ascii=False,indent=1)
print(a['framesTotales'],a['duracionTotalSeg'],[(b['id'],b['inicioSeg'],len(b['palabras'])) for b in bl])
