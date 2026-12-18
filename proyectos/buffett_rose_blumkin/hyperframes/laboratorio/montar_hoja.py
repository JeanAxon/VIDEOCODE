from PIL import Image
from pathlib import Path
d = Path("_capturas")
clave = ["00_inicial","01_ojos","02_feliz","03_enfadada","04_boca_abierta","05_piel","07_prueba_2.4s","08_prueba_3.7s"]
minis = [Image.open(d / f"{n}.png").resize((300, 533)) for n in clave]
hoja = Image.new("RGB", (4*300, 2*533), (18,28,22))
for i, m in enumerate(minis):
    hoja.paste(m, ((i%4)*300, (i//4)*533))
hoja.save(d / "hoja_rostro.png")
print("hoja lista")
