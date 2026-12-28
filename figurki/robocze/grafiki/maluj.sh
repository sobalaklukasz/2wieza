# Malowanie obrazow przez Codex CLI: bash maluj.sh FOLDER SCIEZKA_DO_CODEX N1 N2 ...  (polecenie wN.txt, wzorce art/refN_1.png itd., wynik k_N.png)
S=$1; X=$2; cd $S; shift 2
run(){ n=$1; shift; [ -f k_$n.png ] && return
 for t in 1 2 3; do (cd art; cat ../w$n.txt | timeout 700 $X exec --skip-git-repo-check -s read-only "$@" > ../ck_$n.log 2>&1); id=$(grep -oE 'session id: *[0-9a-f-]{36}' ck_$n.log | grep -oE '[0-9a-f-]{36}' | head -1); f=$(ls -t ~/.codex/generated_images/$id/* 2>/dev/null | head -1); [ -n "$id" ] && [ -n "$f" ] && cp "$f" k_$n.png && { echo "OK $n"; return; }; echo "FAIL $n $(tail -c 200 ck_$n.log | tr '\n' ' ')"; sleep 40; done; }
for n in "$@"; do a=(); for r in art/ref${n}_*.png; do a+=(-i $(basename $r)); done; run $n "${a[@]}" & sleep 2; done; wait; echo KONIEC
