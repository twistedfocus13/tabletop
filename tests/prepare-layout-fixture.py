"""Generate a disposable local static shell. Do not publish the fixture."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parent.parent
dst=Path(sys.argv[1]);dst.mkdir(parents=True,exist_ok=True)
s=(root/'index.html').read_text()
import re
s=re.sub(r'<script[^>]*src="(?:https?://[^"]+|tabletop\.js[^"]*|campaigns/[^"]*|peeko-chat\.js[^"]*)"[^>]*></script>', '', s)
s=s.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'self\' data: blob:; script-src \'self\' \'unsafe-inline\'; style-src \'self\' \'unsafe-inline\'; connect-src \'none\'; img-src \'self\' data: blob:; font-src \'self\'">')
s=s.replace('</body>','<script>document.body.classList.add("gm");document.getElementById("game").style.display="block";document.getElementById("lobby").style.display="none";document.getElementById("side").classList.add("open");</script></body>')
(dst/'qa-layout-fixture.html').write_text(s)
for src in [root/'gm-layer-toolbar.js',root/'roll20-shell.js',root/'tests/layout-regression.js',root/'tests/layout-regression.html']:
 (dst/src.name).write_bytes(src.read_bytes())
