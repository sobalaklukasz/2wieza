#!/usr/bin/env bash
# Robi próbki stylu w Codexie, po jednym obrazku na styl. Uruchom na komputerze, na którym jest Codex:
#   bash probki/zrob.sh          wszystkie style
#   bash probki/zrob.sh 3        tylko styl 3
set -u
cd "$(dirname "$0")/.." || exit 1
command -v codex >/dev/null || { echo "Nie ma tu programu codex."; exit 1; }
codex login status || { echo "Codex nie jest zalogowany. Wpisz: codex login"; exit 1; }
bad=0
for f in probki/opisy/${1:-}*_*.txt; do
  [ -f "$f" ] || { echo "Nie ma stylu ${1:-}"; exit 1; }
  n=$(basename "$f" .txt); out="probki/$n.png"
  [ -f "$out" ] && { echo "Jest już: $out"; continue; }
  echo "Robię: $n"
  { cat probki/opisy/wspolny.txt "$f"; printf '\nSave the finished image as %s in the current folder. Do not draw it with code, SVG or a script. Do not change any other file.\n' "$out"; } |
    codex exec --sandbox workspace-write -i probki/wzory/slime.png -i probki/wzory/tlo_menu.png >"probki/$n.log" 2>&1
  if [ -f "$out" ]; then rm -f "probki/$n.log"; echo "Gotowe: $out"; else echo "Nie wyszło: $n (szczegóły: probki/$n.log)"; bad=1; fi
done
exit $bad
