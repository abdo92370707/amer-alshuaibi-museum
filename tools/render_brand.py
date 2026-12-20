"""Render the checked-in icon set and the two link cards from local web components.
Run node tools/build.mjs first. Only the optional artwork export needs Chrome
and Python Playwright. Ordinary site builds reuse the checked-in files.
"""
import argparse
import struct
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
brand = root / 'exhibit' / 'brand'

# This is the same contemporary illustration, type and colour as the entrance.
card = """<!doctype html>
<html lang="@lang" dir="@dir">
<meta charset="utf-8"><base href="@root/">
<link rel="stylesheet" href="assets/fonts/fonts.css">
<link rel="stylesheet" href="exhibit/museum.css">
<style>
body{width:1200px;height:630px;background:#061416;isolation:isolate;overflow:hidden;margin:0}
.painting{height:630px}
.painting img{object-position:65% 58%}
.painting:after{background:linear-gradient(180deg,#0112158c,transparent 25%,transparent 70%,#041417ce),
 linear-gradient(90deg,#051619eb 0%,#051619ad 34%,transparent 61%)}
main{height:630px;position:relative;padding:54px 67px;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between}
.top{display:flex;align-items:center;gap:16px;color:#f9e6c2;font:600 15px/1.4 Manrope;letter-spacing:.24em;text-transform:uppercase}
.top:lang(ar){font:400 23px 'Noto Sans Arabic';letter-spacing:0}
.top img{width:72px;height:72px}
h1{font:600 85px/.95 Cormorant;letter-spacing:-.026em;margin:0 0 9px;white-space:nowrap;text-wrap:nowrap}
h1 span{display:block;font:500 42px/1.36 Cormorant;letter-spacing:0;color:#f2e5cc;margin-block:9px 3px}
h1 em{font:italic 500 104px/1 Cormorant;letter-spacing:-.035em;color:#f4cf99;display:block}
h1:lang(ar){font:700 64px/1.44 Amiri;letter-spacing:0}
h1:lang(ar) em{font:700 74px/1.4 Amiri;letter-spacing:0}
.kicker,.kicker:lang(ar){font-size:17px;color:#f2d29c;gap:20px}
.kicker:lang(ar){font-size:24px;font-weight:400}
.kicker i:after,.kicker i:before{width:42px}
.kicker svg{width:17px;height:17px}
</style>
<body>
<div class="painting"><img alt="" src="exhibit/crossing.webp"></div>
<main>
<div class="top"><img alt="" src="exhibit/brand/mark.svg">@museum</div>
<h1>@heading</h1>
<div class="kicker">@oman<i><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0q1 11 12 12-11 1-12 12Q11 13 0 12 11 11 12 0"/></svg></i>@zanzibar</div>
</main>
</body>
</html>"""


def render_card(page, destination, scratch, lang):
    text = {
        'ar': ['rtl', 'المتحف الرقمي', 'الشيخ عامر بن سليمان<em>بن خلفان الشعيبي</em>', 'عُمان', 'زنجبار'],
        'en': ['ltr', 'Digital Museum', 'Sheikh Amer<span>bin Sulaiman bin Khalfan</span><em>Al Shuaibi</em>', 'Oman', 'Zanzibar'],
    }
    html = card.replace('@root', root.as_uri()).replace('@lang', lang)
    for key, value in zip(('dir', 'museum', 'heading', 'oman', 'zanzibar'), text[lang]):
        html = html.replace('@'+key, value)
    path = scratch / ('share-' + lang + '.html')
    path.write_text(html, encoding='utf-8')
    page.set_viewport_size({'width': 1200, 'height': 630})
    page.goto(path.as_uri())
    page.evaluate("document.fonts.ready")
    page.evaluate("Promise.all(Array.from(document.images, i=>i.decode()))")
    assert page.evaluate("document.documentElement.scrollWidth===1200&&document.body.scrollHeight===630")
    box = page.locator('h1').bounding_box()
    assert box['width'] < 584, box
    page.screenshot(path=destination/('share-' + lang + '.jpg'), type='jpeg', quality=94)


def make_ico(images):
    # ICO stores an indexed set of actual PNGs. Zero denotes 256 pixels.
    index = bytearray(struct.pack('<HHH', 0, 1, len(images)))
    start = 6 + 16 * len(images)
    for size, data in images.items():
        assert data.startswith(b'\x89PNG\r\n\x1a\n')
        assert struct.unpack('>II', data[16:24]) == (size, size)
        index.extend(struct.pack('<BBBBHHII', size % 256, size % 256, 0, 0, 1, 32, len(data), start))
        start += len(data)
    return bytes(index) + b''.join(images.values())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=brand)
    parser.add_argument('--masters', action='store_true', help="Include optional large identity exports.")
    args = parser.parse_args()
    out = args.output.resolve()
    out.mkdir(exist_ok=True, parents=True)
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        scratch = Path(tmp)
        browser = pw.chromium.launch(channel='chrome', headless=True)
        page = browser.new_page(device_scale_factor=1, reduced_motion='reduce')
        page.route('https://**/*', lambda r: r.abort())

        def png(source, pixels):
            # Render original vectors directly at each target resolution.
            template = scratch / 'vector.html'
            asset = (brand / (source+'.svg')).as_uri()
            template.write_text('<!doctype html><style>body{margin:0}img{width:100vw;height:100vh;display:block}</style>'
                                '<img alt="" src="' + asset + '">', encoding='utf-8')
            page.set_viewport_size({'width':pixels, 'height':pixels})
            page.goto(template.as_uri())
            page.evaluate("document.images[0].decode()")
            return page.screenshot(type='png', omit_background=True)

        tabs = {px:png('tab', px) for px in (16,32,48,256)}
        for px in (16,32,48):
            (out / f'tab-{px}.png').write_bytes(tabs[px])
        (out / 'museum.ico').write_bytes(make_ico(tabs))
        for size in (180,192,512):
            name = 'apple-touch-icon.png' if size == 180 else f'app-{size}.png'
            (out / name).write_bytes(png('app',size))
        (out / 'adaptive-512.png').write_bytes(png('adaptive',512))
        if args.masters:
            for name in ['mark','ink','app']:
                (out / (name+'-2048.png')).write_bytes(png(name,2048))
        for lang in ('ar', 'en'):
            render_card(page, out, scratch, lang)
        print('Rendered browser, phone and link artwork in',out)
        browser.close()


if __name__ == '__main__':
    main()
