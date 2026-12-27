# Convierte los planos anclados a palabras en segundos y fotogramas exactos, y comprueba que no queden huecos.
import json,os,re,sys,unicodedata
aqui=os.path.dirname(os.path.abspath(__file__))
n=lambda s:re.sub(r'[^a-z0-9ñ]','',''.join(c for c in unicodedata.normalize('NFD',s.lower().replace('ñ','\0')) if not unicodedata.combining(c)).replace('\0','ñ'))
T=json.load(open(f'{aqui}/tiempos.json')); fps=T['fps']; B={b['id'][-2:]:b for b in T['bloques']}
# (palabra, encuadre, qué se ve, entrada, rótulo, golpes[(palabra, acción)]) · palabra None = inicio del bloque · palabra#2 = segunda vez
P={
'01':[(None,'Medio frontal, persona de hombros arriba bajo la ducha','Persona tranquila con champú, el chorro cae. La cámara ya sube hacia la ducha','Arranca en movimiento','',[('esconde','la carcasa se vuelve transparente')]),
 ('alambre','Detalle grande de la ducha en corte','Resorte naranja encendido, bañado por agua; destellos amarillos lo recorren','Empuje rápido','CORRIENTE EN EL AGUA',[('corriente','los destellos se vuelven un pulso amarillo: es LA CORRIENTE, la protagonista')]),
 ('cae','Picado siguiendo el chorro','La cámara baja con el agua desde el alambre hasta la cabeza; la persona mira hacia arriba','Seguir el chorro','',[('cabeza','salpica y la persona abre los ojos')])],
'02':[(None,'Macro del alambre','El alambre recto se enrolla y queda como un resorte','Sube otra vez dentro de la ducha','',[('resorte','rebota al terminar de enrollarse'),('desnudo','una funda transparente aparece y se retira: queda sin cubrir')]),
 ('agua','Corte lateral de la cámara de agua','Agua azul entra por arriba y rodea el resorte','Giro suave','SIN FUNDA',[('toca','el agua choca con el alambre'),('caliente','el agua pasa de azul a naranja y suelta vapor')])],
'03':[(None,'Macro dentro del agua','Gotas y corriente de agua a gran tamaño; el pulso amarillo asoma desde el alambre','Zambullida en el agua','',[('electricidad','el pulso da su primer paso fuera del alambre')]),
 ('sales','Más cerca, bolitas de sal flotando','Las bolitas forman un camino de piedras','Acercamiento','SALES DISUELTAS',[('corriente','el pulso salta de bolita en bolita')]),
 ('llegar','Contrapicado hacia abajo del chorro','Al fondo se ve la silueta de la persona; el pulso apunta a ella','La cámara gira para mirar abajo','',[('cuerpo','la silueta queda enmarcada por el pulso')])],
'04':[(None,'Lateral del chorro','El pulso intenta avanzar y el agua lo frena como si fuera miel; se encoge','Continúa la bajada','DEFENSA 1',[('cuida','aparece un escudo azul de agua'),('mal','el pulso queda pequeño y cansado')]),
 ('fabricantes','Dos vasos lado a lado','Izquierda agua con pocas sales, derecha muy salada','El chorro se separa en dos vasos','',[('permiten','una X cae sobre el vaso salado'),('salada','en el salado el pulso cruza rápido')])],
'05':[(None,'Macro del pulso pequeño','El pulso se ve casi apagado','Regresa al chorro','',[('mismo','vuelve a parpadear'),('nada','suelta un hilo amarillo muy fino')]),
 ('hilito','Seguimiento vertical','El hilo baja dentro del chorro, lento','Baja con el hilo','UN HILITO',[('escaparse','sale de la ducha'),('chorro','queda a medio camino de la persona, sin tocarla')])],
'06':[(None,'General de la ducha en la pared','Tres cables salen de la ducha','El tiempo retrocede: el hilo sube y vuelve a la ducha','DEFENSA 2',[('verde','el verde se ilumina y los otros dos se apagan')]),
 ('dentro','Corte de la ducha','La cámara recorre el cable verde hacia dentro','Viaje por el cable','',[('metal','aparece una pieza metálica brillante junto a la salida'),('toca','el agua la rodea'),('salir','el agua sale después de pasar por ella')])],
'07':[(None,'Corte, el hilo baja hacia el metal','Mismo hilo del bloque 05, ahora con el metal en su camino','Continuo','',[('encuentra','el hilo toca el metal y se detiene'),('ti','destello: el hilo cambia de rumbo. Momento más importante del video')]),
 ('baja','Seguimiento a lo largo de la pared','El hilo corre por el cable verde hacia abajo','Descenso veloz','A LA TIERRA',[('tierra','entra en el suelo y se deshace en ondas')]),
 ('tú','Medio de la persona','Se enjuaga tranquila, tararea','Corte','',[('enteras','una sola gota le cae en la nariz')])],
'08':[(None,'Detalle del cable verde','El cable baja por la pared','Vuelve al cable','',[('suelto','el extremo se suelta y cuelga'),('cortado','otro aparece cortado con cinta')]),
 ('casa','Pantalla partida: dos duchas idénticas','Izquierda con verde conectado, derecha suelto. Por fuera son iguales, las dos con vapor','Se abre en dos','¿CUÁL ES LA TUYA?',[('igual','las dos echan agua caliente a la vez'),('avisa','la carcasa derecha se transparenta y el hilo pasa de largo')])],
'09':[(None,'Detalle de dos cables en la pared','El verde aparece unido al cable azul de al lado, sin manos','Entra en la pared derecha','',[('lado','los dos cables brillan juntos'),('paso','un sello rojo de error cae encima')]),
 ('romperse','Seguimiento del cable azul','El azul se parte','Recorre el cable','ASÍ NO',[('dejar','el pulso rebota en el corte y regresa'),('corriente','la carcasa de la ducha se tiñe de amarillo, sin nadie debajo')])],
'10':[(None,'Viaje por el cable hasta el tablero','La cámara recorre la pared y llega al tablero','Recorrido rápido','DEFENSA 3',[('tablero','se abre la puerta'),('guardián','un interruptor con dos ojos despierta'),('mide','dos filas de pulsos: los que van y los que vuelven')]),
 ('regresa','Detalle de las dos filas','Falta uno en la fila de vuelta','Acercamiento','FALTA UNO',[('corta','la palanca cae de golpe'),('milésimas','toda la corriente se apaga')])],
'11':[(None,'Detalle del guardián','Botón con la palabra PRUEBA','Se aleja un poco','',[('botón','el botón se ilumina'),('apretarlo','un dedo lo presiona'),('saltar','la palanca salta')]),
 ('guardián#2','Otro guardián, polvoriento','Sus ojos están cerrados; el dedo aprieta y no pasa nada','Paso lateral','SI NO SALTA, CÁMBIALO',[('salta','la palanca sigue arriba, quieta'),('cuidando','se cae una telaraña y se apaga')])],
'12':[(None,'General de la persona bajo la ducha','Un trébol de la suerte cae y el agua se lo lleva','Regresa al baño','',[('suerte','el trébol se deshoja'),('bañas','la carcasa se vuelve transparente otra vez')]),
 ('agua','General en corte, toda la instalación','El pulso baja y encuentra las tres defensas en orden','La cámara se abre','3 DEFENSAS',[('mal','se enciende el escudo azul'),('cable','se enciende el cable verde'),('guardián','se enciende el guardián y el pulso se apaga')])],
'13':[(None,'Medio, cocina de los papás','Hija adulta con su mamá y su papá, señala hacia el baño','Entra por la puerta','',[('papás','los dos voltean'),('verde','en una nube aparece el cable verde')]),
 ('cosquilleo','Medio del papá en la puerta del baño','Retira la mano de la llave, con cara de extrañeza, sin dolor','Corte','SI SIENTES COSQUILLEO',[('cortar','la palanca del tablero baja')]),
 ('electricista','Medio del electricista que llega','Entra con su caja; detrás, la ducha con la misma pose y luz del primer fotograma','Se acerca hasta igualar el inicio','',[])],
}
def donde(b,w):
    if w is None: return b['inicioSeg']
    w,_,k=w.partition('#'); hay=[p for p in b['palabras'] if n(p['txt'])==n(w)]
    if len(hay)<int(k or 1): sys.exit(f"{b['id']}: «{w}» no se dice")
    return hay[int(k or 1)-1]['t0']
planos=[];avisos=[]
for k,b in B.items():
    ant=b['inicioSeg']-1
    for i,(w,enc,ve,ent,rot,gol) in enumerate(P[k]):
        t=donde(b,w); g=[{'t':donde(b,x),'palabra':x.split('#')[0],'accion':a} for x,a in gol]
        # Una palabra repetida se toma la primera vez que se dice dentro del plano.
        for q,(x,_) in zip(g,gol):
            if '#' not in x: q['t']=next((p['t0'] for p in b['palabras'] if n(p['txt'])==n(x) and p['t0']>=t),None)
            if q['t'] is None: sys.exit(f"{b['id']}: «{x}» se dice antes de su plano")
        planos.append({'id':f'{k}{"abc"[i]}','bloque':b['id'],'inicioSeg':t,'palabra':w,'encuadre':enc,'seVe':ve,'entrada':ent,'rotulo':rot,'golpes':g})
tot=T['duracionTotalSeg']; marcas=[]
for i,p in enumerate(planos):
    p['finSeg']=planos[i+1]['inicioSeg'] if i+1<len(planos) else round(tot,3)
    p['frameInicio']=round(p['inicioSeg']*fps); p['frameFin']=round(p['finSeg']*fps); p['duracionSeg']=round(p['finSeg']-p['inicioSeg'],2)
    if p['duracionSeg']<.8: avisos.append(f"{p['id']}: dura {p['duracionSeg']} s")
    for g in p['golpes']:
        if not p['inicioSeg']<=g['t']<p['finSeg']: avisos.append(f"{p['id']}: «{g['palabra']}» {g['t']} cae fuera del plano")
    marcas+=[p['inicioSeg']]+[g['t'] for g in p['golpes']]
if marcas!=sorted(marcas): avisos.append('hay golpes fuera de orden')
m=sorted(marcas)+[tot]
avisos+=[f'hueco de {y-x:.2f} s en {x}' for x,y in zip(m,m[1:]) if y-x>3]
json.dump({'fps':fps,'framesTotales':T['framesTotales'],'planos':planos},open(f'{aqui}/storyboard.json','w'),ensure_ascii=False,indent=1)
f=lambda s:f'{int(s//60)}:{s%60:05.2f}'
o=['# Storyboard · ducha eléctrica','',f'Generado de la voz real: {tot:.2f} s, {T["framesTotales"]} fotogramas. Los segundos son obligatorios; no se edita a mano.','']
for k,b in B.items():
    o+=[f'## {b["id"]} · {f(b["inicioSeg"])} a {f(b["finSeg"])}',f'> {b["texto"]}','','| Plano | Entra | Dura | Encuadre | Se ve | Cámara | Rótulo | Golpes |','|---|---|---|---|---|---|---|---|']
    for p in planos:
        if p['bloque']==b['id']: o.append(f"| {p['id']} | {f(p['inicioSeg'])} · f{p['frameInicio']} | {p['duracionSeg']} s | {p['encuadre']} | {p['seVe']} | {p['entrada']} | {p['rotulo'] or '-'} | "+'<br>'.join(f"{f(g['t'])} «{g['palabra']}»: {g['accion']}" for g in p['golpes'])+' |')
    o.append('')
open(f'{aqui}/storyboard.md','w').write('\n'.join(o))
print(len(planos),'planos ·',len(marcas),'momentos'); print('\n'.join(avisos) or 'sin avisos')
