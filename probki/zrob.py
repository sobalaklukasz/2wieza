"""Robi próbki stylu w Codexie, po jednym obrazku na styl. Działa na Windows, Macu i Linuksie.

    python probki/zrob.py        wszystkie style
    python probki/zrob.py 3      tylko styl 3

Codex musi być zalogowany kontem ChatGPT. Każdy obrazek zużywa limit tego konta.
"""
import os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

for s in (sys.stdout, sys.stderr):
    s.reconfigure(encoding="utf-8", errors="replace")
HERE = Path(__file__).resolve().parent
GEN = Path(os.environ.get("CODEX_HOME") or Path.home() / ".codex") / "generated_images"
REFS = [HERE / "wzory" / "slime.png", HERE / "wzory" / "tlo_menu.png"]
OPT = dict(capture_output=True, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))


def images():
    return {p: p.stat().st_mtime for p in GEN.rglob("*") if p.is_file()} if GEN.exists() else {}


def make(codex, f):
    """One style. Returns (style, image or None, last words of Codex)."""
    prompt = (HERE / "opisy" / "wspolny.txt").read_text("utf-8") + f.read_text("utf-8")
    prompt += "\nUse the image generation tool. Do not write code and do not change any files.\n"
    cmd = [codex, "exec", "--skip-git-repo-check", "-s", "read-only"]
    for r in REFS:
        cmd += ["-i", str(r)]
    try: # the prompt goes through stdin: Windows cuts a multi-line argument
        r = subprocess.run(cmd, input=prompt.encode("utf-8"), timeout=270, **OPT)
    except subprocess.TimeoutExpired:
        return f, None, "Codex nie skończył na czas."
    log = (r.stdout + r.stderr).decode("utf-8", "replace")
    for sid in re.findall(r"session id:\s*([0-9a-f-]{36})", log): # the images lie in a folder named after the session
        got = [p for p in (GEN / sid).glob("*") if p.is_file()]
        if got:
            return f, max(got, key=lambda p: p.stat().st_mtime), ""
    return f, None, log.strip()[-400:]


def main():
    codex = shutil.which("codex") or shutil.which("codex.cmd")
    if not codex:
        print("Nie ma tu programu codex.")
        return 1
    if subprocess.run([codex, "login", "status"], **OPT).returncode:
        print("Codex nie jest zalogowany. Wpisz: codex login")
        return 1
    nr = sys.argv[1] if len(sys.argv) > 1 else "[0-9]"
    styles = [f for f in sorted((HERE / "opisy").glob(f"{nr}_*.txt")) if not (HERE / f"{f.stem}.png").exists()]
    before, used, bad = images(), set(), []
    with ThreadPoolExecutor(3) as pool: # three at a time
        for f, src, why in pool.map(lambda f: make(codex, f), styles):
            if src:
                used.add(src)
                shutil.copy(src, HERE / f"{f.stem}.png")
                print(f"Gotowe: {f.stem}", flush=True)
            else:
                bad.append(f.stem)
                print(f"Nie wyszło: {f.stem}\n{why}", flush=True)
    if bad: # an image that could not be matched to its style is kept, so it does not go to waste
        for k, p in enumerate(sorted(p for p, t in images().items() if before.get(p) != t and p not in used)):
            shutil.copy(p, HERE / f"nieprzypisany_{k + 1}.png")
            print(f"Obrazek bez stylu: nieprzypisany_{k + 1}.png")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
