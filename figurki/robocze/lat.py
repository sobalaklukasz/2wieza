# Wzor do poprawek w kodzie: lat(plik, [(stare, nowe), ...]); kazdy stary fragment musi wystapic w pliku dokladnie raz.
import re,sys
import os; F=os.path.dirname(os.path.abspath(__file__))+'/../' # folder figurki/
def czyt(n): return open(F+n,encoding='utf-8').read().replace('\r','')
def pisz(n,s): open(F+n,'w',encoding='utf-8',newline='\n').write(s)
def lat(n,l):
    s=czyt(n)
    for o,nw in l:
        assert s.count(o)==1,(n,s.count(o),o[:100]); s=s.replace(o,nw)
    pisz(n,s)
