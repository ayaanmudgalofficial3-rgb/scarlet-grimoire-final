"""Embeds your assets into one file: scarlet-single.html. Run: python3 build_single.py"""
import base64, json, pathlib, sys
root = pathlib.Path(__file__).parent
folder = root / 'scarlet-grimoire-assets'
types = {'cover.jpg': 'image/jpeg', 'leather.jpg': 'image/jpeg', 'rip.mp4': 'video/mp4'}
missing = [n for n in types if not (folder / n).is_file()]
if missing:
    sys.exit('Missing from scarlet-grimoire-assets: ' + ', '.join(missing))
data = {n: f'data:{t};base64,' + base64.b64encode((folder / n).read_bytes()).decode() for n, t in types.items()}
html = (root / 'index.html').read_text(encoding='utf-8')
mark = '<script type="module">'
html = html.replace(mark, f'<script>window.SCARLET_ASSETS={json.dumps(data)}</script>\n{mark}', 1)
(root / 'scarlet-single.html').write_text(html, encoding='utf-8')
print('Wrote scarlet-single.html')
