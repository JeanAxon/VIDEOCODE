import os,subprocess,sys
A=os.path.dirname(os.path.abspath(__file__))
subprocess.call([sys.executable,A+"/verificar.py","real"]); sys.exit(subprocess.call([sys.executable,A+"/narrativa.py","solo","real/real_*.wav","real/mezcla_*.wav"]))
