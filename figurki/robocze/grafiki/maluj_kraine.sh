# bash maluj_kraine.sh FOLDER N : jedno malowanie przez Codex CLI, bez powtarzania, bo każdy obraz kosztuje limit.
# W FOLDER: polecenie wN.txt, wzorce art/refN_1.png, art/refN_2.png (robi je wzorce_krainy.py); wynik kN.png, zapis rozmowy ckN.log. N: p potwory, r rzeczy, z ziemia, m mechanika. Inny codex niż w PATH: CODEX=/ścieżka bash ...
cd "$1" || exit 1; n=$2; X=${CODEX:-codex}; [ -f k$n.png ] && { echo "k$n.png już jest"; exit; }
a=(); for r in art/ref${n}_*.png; do a+=(-i "$(basename "$r")"); done
(cd art && timeout 560 "$X" exec --skip-git-repo-check -s read-only "${a[@]}" < ../w$n.txt > ../ck$n.log 2>&1)
id=$(grep -oE 'session id: *[0-9a-f-]{36}' ck$n.log | grep -oE '[0-9a-f-]{36}' | head -1); f=$(ls -t ~/.codex/generated_images/$id/* 2>/dev/null | head -1)
[ -n "$id" ] && [ -n "$f" ] && cp "$f" k$n.png && echo "OK k$n.png ($id)" || { echo "NIE WYSZŁO: przeczytaj ck$n.log, zanim spróbujesz jeszcze raz (limit? odmowa?)"; tail -c 600 ck$n.log; exit 1; }
