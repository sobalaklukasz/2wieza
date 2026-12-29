# jeden obraz przez Codex; bierze plik z folderu WŁASNEJ sesji (inne sesje mogą malować w tym samym czasie)
import subprocess, sys, re, shutil
from pathlib import Path
opis, out, refs = Path(sys.argv[1]).read_text(encoding='utf8'), sys.argv[2], sys.argv[3:]
cmd = [shutil.which('codex.cmd') or shutil.which('codex'), 'exec', '--skip-git-repo-check', '-s', 'read-only']
for r in refs: cmd += ['-i', r]
cmd += ['-']
r = subprocess.run(cmd, input=opis, capture_output=True, text=True, encoding='utf8', errors='replace', timeout=560, creationflags=0x08000000)
Path(out + '.log').write_text(r.stdout + '\n=====\n' + r.stderr, encoding='utf8')
m = re.search(r'session id:\s*([0-9a-f-]+)', r.stdout + r.stderr)
print('sesja', m and m.group(1), 'kod', r.returncode)
f = sorted((Path.home() / '.codex/generated_images' / m.group(1)).glob('*')) if m else []
print(f)
if not f: print((r.stdout + r.stderr)[-1500:]); sys.exit(1)
shutil.copy(f[-1], out)
