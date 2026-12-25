"""Robi próbki stylu w Codexie, po jednym obrazku na styl. Działa na Windows, Macu i Linuksie.

    python probki/zrob.py opisy        same postacie, wszystkie style
    python probki/zrob.py mapa         sceny na mapie, wszystkie style
    python probki/zrob.py mapa 07      tylko styl 07
    python probki/zrob.py ruch         dwie klatki ruchu
    python probki/zrob.py puste        same mapy, bez postaci
    python probki/zrob.py drzeworyt    warianty drzeworytu
    python probki/zrob.py inne         kolejne style na tej samej scenie
    python probki/zrob.py figurki      osobne figurki, żetony i pusta plansza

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
    prompt = (f.parent / "wspolny.txt").read_text("utf-8") + f.read_text("utf-8")
    prompt += "\nUse the image generation tool. Do not write code and do not change any files.\n"
    cmd = [codex, "exec", "--skip-git-repo-check", "-s", "read-only"]
    same = [HERE / "mapa" / f"{f.stem}.png"] # frames and empty maps follow the scene in the same style
    if f.parent.name == "mapa":
        same = [HERE / "6_komiks.png"] if f.stem == "06_komiks" else []
    elif f.parent.name == "drzeworyt": # variants of one scene
        same = [HERE / "mapa" / "07_drzeworyt.png"]
    elif f.parent.name == "inne": # one layout for all, the mix follows its two parents
        w = HERE / "drzeworyt"
        same = [w / "19_jeden_kolor.png", w / "18_slowianski.png"] if f.stem == "20_mieszanka" else [HERE / "mapa" / "11_ksztalty.png"]
    elif f.parent.name == "figurki": # the separate pieces of one scene
        same = [HERE / "inne" / "27_figurki.png"]
        if f.stem[0] not in "123": # later sheets must match the first figures
            same.append(HERE / "figurki" / "1_postacie.png")
    for r in REFS + [q for q in same if q.exists()]:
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
    kind = sys.argv[1] if len(sys.argv) > 1 else "opisy"
    nr = sys.argv[2] if len(sys.argv) > 2 else "[0-9]*"
    to = HERE if kind == "opisy" else HERE / kind
    styles = [f for f in sorted((HERE / kind).glob(f"{nr}_*.txt")) if not (to / f"{f.stem}.png").exists()]
    before, used, bad = images(), set(), []
    with ThreadPoolExecutor(6) as pool: # six at a time
        for f, src, why in pool.map(lambda f: make(codex, f), styles):
            if src:
                used.add(src)
                shutil.copy(src, to / f"{f.stem}.png")
                print(f"Gotowe: {f.stem}", flush=True)
            else:
                bad.append(f.stem)
                print(f"Nie wyszło: {f.stem}\n{why}", flush=True)
    if bad: # an image that could not be matched to its style is kept, so it does not go to waste
        for k, p in enumerate(sorted(p for p, t in images().items() if before.get(p) != t and p not in used)):
            shutil.copy(p, to / f"nieprzypisany_{k + 1}.png")
            print(f"Obrazek bez stylu: nieprzypisany_{k + 1}.png")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
