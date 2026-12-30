#!/bin/bash
# Publikacja: bash figurki/robocze/pub.sh STARA NOWA "opis", np. 190 191 "nowe menu". Wpisuje adresy ze skrótem treści i numer wydania (wersje.py), commituje, wypycha i czeka, az strona pokaze nowa wersje.
cd "$(dirname "$0")/.." || exit 1
# Najpierw wszystkie testy naraz (boty/wszystko.mjs); jeden zły zatrzymuje publikację. BEZ_TESTOW=1 tylko przy zmianach samych opisów albo zaraz po dobrych testach.
git fetch -q; [ -z "$(git log --oneline HEAD..origin/gh-pages)" ] || { echo "STOP: na serwerze są nowsze zmiany"; exit 1; }
PY="${PY:-/c/Users/$USERNAME/AppData/Local/Programs/Python/Python315/python.exe}"; export STRONA="${STRONA:-https://sobalaklukasz.github.io/2wieza/figurki/}"
stop() { echo "STOP: $1"; exit 1; }
C="${CURL:-curl}"; [ -z "$CURL" ] && [ -x /c/Windows/System32/curl.exe ] && C=/c/Windows/System32/curl.exe # ten z Git Basha odrzuca certyfikat, gdy antywirus podgląda https
# Numer musi być większy niż na stronie i niż każdy użyty kiedykolwiek, bo telefony z otwartą grą patrzą tylko na większy. Cofnięcie zmian to też nowe, większe wydanie, tylko z dawną treścią.
numery() { grep -oE 'gra\.js\?v=[0-9]{1,5}"' | grep -oE '[0-9]+' | sort -n | tail -1; }
case "$2" in ''|*[!0-9]*) stop "drugi argument to numer nowego wydania";; esac
ZYWA=$($C -s "$STRONA?x=$RANDOM" | numery); [ -n "$ZYWA" ] || stop "nie wiem, jaka wersja jest na stronie"
BYLA=$(git log -p --format= HEAD -- index.html | grep '^+' | numery); [ -n "$BYLA" ] || stop "nie wiem, jakie numery już były"
[ "$2" -gt "$ZYWA" ] && [ "$2" -gt "$BYLA" ] || stop "numer $2 jest za mały: na stronie jest $ZYWA, w historii najwyższy to $BYLA"
"$PY" robocze/wersje.py "$2" || { echo "STOP: adresy plików, nic nie opublikowano"; exit 1; } # przed testami, żeby sprawdzały dokładnie to, co wyjdzie
[ -n "$BEZ_TESTOW" ] || node robocze/boty/wszystko.mjs || { echo "STOP: test nie przeszedł, nic nie opublikowano"; exit 1; }
cd ..; git add figurki 2>/dev/null
git commit -q -m "Figurki: $3

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" || stop "nic nie zapisano w gicie, nic nie opublikowano"
git push -q origin gh-pages || stop "nie wysłano. Zmiany są zapisane tylko na tym komputerze: naprawić i zrobić git push origin gh-pages"
git log --oneline -1; git status -sb | head -2
for i in $(seq 1 60); do sleep "${CO_ILE:-6}"; $C -s "$STRONA?x=$RANDOM" | grep -q "gra.js?v=$2\"" && { echo "na zywo v$2"; "$PY" figurki/robocze/zywo.py; exit; }; done
stop "wysłane, ale strona po 6 minutach dalej nie pokazuje v$2"
