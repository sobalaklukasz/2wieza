#!/bin/bash
# Publikacja: bash figurki/robocze/pub.sh STARA NOWA "opis", np. 190 191 "nowe menu". Podbija v= w plikach, commituje, wypycha i czeka, az strona pokaze nowa wersje.
cd "$(dirname "$0")/.." || exit 1
sed -i 's/\r$//' *.js index.html muzyka.html styl.css; sed -i "s/v=$1/v=$2/g" *.js index.html muzyka.html styl.css; cd ..; git add figurki 2>/dev/null
git commit -q -m "Figurki: $3

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && git push -q origin gh-pages 2>/dev/null; git log --oneline -1; git status -sb | head -2
C=curl; [ -x /c/Windows/System32/curl.exe ] && C=/c/Windows/System32/curl.exe # ten z Git Basha odrzuca certyfikat, gdy antywirus podgląda https
for i in $(seq 1 60); do sleep 6; $C -s "https://sobalaklukasz.github.io/2wieza/figurki/?x=$RANDOM" | grep -q "v=$2" && { echo "na zywo v$2"; break; }; done
