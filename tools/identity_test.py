"""Check the real icon files and both launch languages in Chrome.
Use --root path/to/dist to test a separately staged, root-mounted review site.
"""
import argparse
import json
import re
import struct
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urljoin, urlsplit

from playwright.sync_api import sync_playwright


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
root = parser.parse_args().root.resolve()
brand = root / 'exhibit' / 'brand'
mount = json.loads((brand/'museum-ar.webmanifest').read_text(encoding='utf8'))['id']
assert mount in ('/', '/amer-alshuaibi-museum/')
icons = (brand / 'museum.ico').read_bytes()
assert struct.unpack_from('<HHH', icons) == (0, 1, 4)
for i, size in enumerate((16, 32, 48, 256)):
    width, height, _, _, _, _, count, start = struct.unpack_from('<BBBBHHII', icons, 6+i*16)
    layer = icons[start:start+count]
    assert width == height == size % 256 and len(layer) == count
    assert layer[:8] == b'\x89PNG\r\n\x1a\n' and struct.unpack_from('>II', layer, 16) == (size, size)
    if size < 256:
        assert layer == (brand/f'tab-{size}.png').read_bytes()


class Files(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def translate_path(self, url):
        path = urlsplit(url).path
        if not path.startswith(mount):
            return str(root/'no-such-file')
        target = super().translate_path('/' + path[len(mount):])
        return target + '.html' if Path(target + '.html').is_file() else target

    def handle(self):
        try:
            super().handle()
        except ConnectionError:
            pass


class Server(ThreadingHTTPServer):
    request_queue_size = 48


site = Server(('127.0.0.1', 0), partial(Files, directory=str(root)))
threading.Thread(target=site.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{site.server_port}{mount}'


def check_metadata(page, cdp, lang):
    ar = lang == 'ar'
    assert page.locator('html').get_attribute('lang') == lang
    assert page.locator('link[rel=manifest]').get_attribute('href').endswith('museum-'+lang+'.webmanifest')
    app = cdp.send('Page.getAppManifest')
    assert not app['errors'], app['errors']
    data = json.loads(app['data'])
    assert data['lang'] == lang and data['dir'] == ('rtl' if ar else 'ltr')
    assert data['short_name'] == page.locator('meta[name=application-name]').get_attribute('content')
    assert data['id'] == mount and urljoin(app['url'], data['scope']) == base
    assert urljoin(app['url'], data['start_url']) == base + ('' if ar else 'en')
    assert len(data['icons']) == 3 and len(data['shortcuts']) == 3
    for shortcut, key in zip(data['shortcuts'], ('voyage', 'tour', 'documents')):
        url = urljoin(app['url'], shortcut['url'])
        assert url == base + ('' if ar else 'en-') + key
        assert page.request.get(url).status == 200
    share = page.locator('meta[property="og:image"]').get_attribute('content')
    assert share.endswith('/exhibit/brand/share-'+lang+'.jpg')
    assert page.locator('meta[name="twitter:image"]').get_attribute('content') == share
    assert page.locator('link[rel=icon][type="image/svg+xml"]').count() == 1
    assert page.locator('link[rel="apple-touch-icon"]').get_attribute('sizes') == '180x180'
    assert page.locator('header a.brand svg').get_attribute('aria-hidden') == 'true'
    assert page.get_by_role('banner').get_by_role('link',name=re.compile('مدخل المتحف' if ar else 'Museum entrance')).count() == 1
    assert page.evaluate("getComputedStyle(document.querySelector('.museumMark')).transform==='none'")


def check_files(page):
    result = page.evaluate("""async () => {
      const card = new Image(), sizes = {};
      for(const name of ['share-ar.jpg','share-en.jpg','apple-touch-icon.png','adaptive-512.png',
                         'app-192.png','app-512.png','tab-16.png','tab-32.png','tab-48.png']) {
        card.src = 'exhibit/brand/'+name;
        await card.decode();
        sizes[name] = [card.naturalWidth,card.naturalHeight];
      }
      const img = new Image();
      img.src='exhibit/brand/adaptive-512.png';
      await img.decode();
      const c=document.createElement('canvas'); c.width=c.height=512;
      const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
      const data=ctx.getImageData(0,0,512,512).data;
      let max=0,count=0,opaque=true;
      for(let i=0; i<data.length; i+=4){
        opaque=opaque&&data[i+3]===255;
        if(data[i]>130){
           count++;
           max=Math.max(max,Math.hypot(i/4%512-255.5,Math.floor(i/2048)-255.5)/512);
        }
      }
      return {max,opaque,count,sizes};
    }""")
    for name, dimensions in result['sizes'].items():
        if name.startswith('share-'):
            assert dimensions == [1200, 630]
        else:
            size = 180 if name.startswith('apple-') else int(name.split('-')[-1].split('.')[0])
            assert dimensions == [size, size]
    assert result['opaque'] and result['count'] > 18000 and result['max'] < .4
    print('PASS sizes, ICO layers and adaptive safe radius', round(result['max'], 4))


def exercise(browser):
    faults = []
    page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True,
                            has_touch=True, reduced_motion='reduce')
    page.set_default_timeout(8000)
    page.on('pageerror', lambda e: faults.append(str(e)))
    page.on('response', lambda r: faults.append(r.url) if r.status >= 400 else None)
    cdp = page.context.new_cdp_session(page)
    page.goto(base, wait_until='load')
    check_files(page)
    for lang in ('ar','en','ar'):
        if page.locator('html').get_attribute('lang') != lang:
            page.tap('header .lang')
        check_metadata(page, cdp, lang)
    print('PASS browser manifests and shortcuts', mount)
    page.tap('.listen')
    page.tap('[data-do=cue-2]')
    page.wait_for_function('voice.readyState>=2&&!voice.paused&&voice.currentTime>=27.59')
    page.evaluate("window.originalPlayer=voice")
    page.tap('header .brand')
    assert page.is_visible('.invitation')
    page.tap('.artnote')
    page.tap('dialog a[href$="#museum-emblem"]')
    assert page.is_visible('#museum-emblem') and page.is_visible('footer a.brand')
    page.tap('header .lang')
    check_metadata(page, cdp, 'en')
    page.tap('footer a.brand')
    assert page.is_visible('.invitation')
    assert page.evaluate("voice===window.originalPlayer && !voice.paused && voice.currentTime>27.59")
    print('PASS labelled home links and guide continuity')
    page.goto(base+'en-search.html')
    page.fill('[data-field]','logo')
    assert page.locator('.result').first.get_attribute('href') == 'en-credits.html#museum-emblem'
    page.click('header .lang')
    page.fill('[data-field]','شعار المتحف')
    assert page.locator('.result').first.get_attribute('href') == 'credits.html#museum-emblem'
    assert not faults, faults
    print('PASS finding the emblem in either language')
    page.close()


try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome',headless=True)
        exercise(browser)
        browser.close()
finally:
    site.shutdown()
    site.server_close()
