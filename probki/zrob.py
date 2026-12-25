"""Robi próbki stylu w Codexie, po jednym obrazku na styl. Działa na Windows, Macu i Linuksie.

    python probki/zrob.py        wszystkie style
    python probki/zrob.py 3      tylko styl 3

Codex musi być zalogowany kontem ChatGPT. Każdy obrazek zużywa limit tego konta.
"""
import os, shutil, subprocess, sys
from pathlib import Path

for s in (sys.stdout, sys.stderr):
    s.reconfigure(encoding="utf-8", errors="replace")
HERE = Path(__file__).resolve().parent
GEN = Path(os.environ.get("CODEX_HOME") or Path.home() / ".codex") / "generated_images"
REFS = [HERE / "wzory" / "slime.png", HERE / "wzory" / "tlo_menu.png"]
OPT = dict(capture_output=True, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))


def images():
    return {p: p.stat().st_mtime for p in GEN.rglob("*") if p.is_file()} if GEN.exists() else {}


def main():
    codex = shutil.which("codex") or shutil.which("codex.cmd")
    if not codex:
        print("Nie ma tu programu codex.")
        return 1
    if subprocess.run([codex, "login", "status"], **OPT).returncode:
        print("Codex nie jest zalogowany. Wpisz: codex login")
        return 1
    nr = sys.argv[1] if len(sys.argv) > 1 else "[0-9]"
    styles = sorted((HERE / "opisy").glob(f"{nr}_*.txt"))
    if not styles:
        print(f"Nie ma stylu {nr}")
        return 1
    bad = 0
    for f in styles:
        out = HERE / f"{f.stem}.png"
        if out.exists():
            print(f"Jest już: {out.name}")
            continue
        print(f"Robię: {f.stem}", flush=True)
        prompt = (HERE / "opisy" / "wspolny.txt").read_text("utf-8") + f.read_text("utf-8")
        prompt += "\nUse the image generation tool. Do not write code and do not change any files.\n"
        cmd = [codex, "exec", "--skip-git-repo-check", "-s", "read-only"]
        for r in REFS:
            cmd += ["-i", str(r)]
        before, why = images(), ""
        try: # the prompt goes through stdin: Windows cuts a multi-line argument
            r = subprocess.run(cmd, input=prompt.encode("utf-8"), timeout=600, **OPT)
            why = (r.stdout + r.stderr).decode("utf-8", "replace").strip()[-400:]
        except subprocess.TimeoutExpired:
            why = "Codex nie skończył w 10 minut."
        new = [p for p, t in images().items() if before.get(p) != t]
        if new:
            shutil.copy(max(new, key=lambda p: p.stat().st_mtime), out)
            print(f"Gotowe: {out.name}", flush=True)
        else:
            bad = 1
            print(f"Nie wyszło: {f.stem}\n{why}", flush=True)
    return bad


if __name__ == "__main__":
    sys.exit(main())
