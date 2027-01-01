# obraz menu od v296: tło i postacie z menu5_pusty_stol.webp (nigdy z generatora), stół z kafelkami z ustaw_stol.py
# uruchamiać w robocze/grafiki: python ustaw_menu_kafelki.py -> menu5.webp
import runpy
from PIL import Image
runpy.run_path('ustaw_stol.py'); s=Image.open('menu_stol.png').convert('RGB').resize((846,846),Image.LANCZOS)
o=Image.open('../menu/menu5_pusty_stol.webp').convert('RGB').resize((846,1832),Image.LANCZOS)
m=Image.new('L',s.size,0); m.paste(255,(0,300,846,838)) # wyżej i niżej obraz jest i tak ten sam
o.paste(s,(0,640),m); o.save('menu5.webp',quality=88,method=6)
