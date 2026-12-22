"""Test the static address migration without contacting either live host."""
import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((ROOT / 'tools/publication.json').read_text(encoding='utf-8'))
PUBLIC = CONFIG['url']
MOUNT = CONFIG['pagesPath']
FORMER = 'https://museum-example.github.io' + MOUNT
SUFFIX = '?visit=one%20day&next=https%3A%2F%2Fexample.invalid%2F#d122'
FILES = [p.name for p in sorted(ROOT.glob('*.html'))
         if p.name != '404.html' and not p.name.startswith('google')]


def verify(browser):
    seen = []

    def respond(route):
        request = route.request
        if request.resource_type != 'document':
            return route.abort()
        if request.url.startswith(PUBLIC):
            seen.append((request.url, request.headers.get('referer')))
            return route.fulfill(content_type='text/html', body='<main>OK</main>')
        name = urlsplit(request.url).path.split('/')[-1] or 'index.html'
        assert name in FILES, name
        return route.fulfill(content_type='text/html; charset=utf-8', path=ROOT / name)

    page = browser.new_page()
    page.route('**/*', respond)
    page.set_default_timeout(6000)
    for name in ['', *FILES]:
        dest = {'index.html': '', 'research.html': 'archive'}.get(name, name.removesuffix('.html'))
        seen.clear()
        page.goto(FORMER + name + SUFFIX, wait_until='commit')
        page.wait_for_url(PUBLIC + dest + SUFFIX)
        assert seen == [(PUBLIC + dest + SUFFIX.split('#')[0], None)], (name, seen)
        assert not page.evaluate('document.referrer')
    print('PASS', len(FILES) + 1, 'entries preserve page, search and fragment with no cross-origin referrer')

    for other in ('https://museum.example/', 'https://museum-example.github.io/other/',
                  'https://museum-example.github.io.example/' + MOUNT.lstrip('/')):
        page.goto(other + 'en.html')
        assert page.url == other + 'en.html'
        assert page.locator('html').get_attribute('lang') == 'en'
    page.close()
    page = browser.new_page(java_script_enabled=False)
    page.route('**/*', respond)
    for path, lang in (('', 'ar'), ('en-documents.html', 'en')):
        page.goto(FORMER + path)
        assert page.url == FORMER + path
        assert page.locator('html').get_attribute('lang') == lang
        assert page.locator('main h1').count() == 1
        assert page.locator('link[rel="canonical"]').get_attribute('href') == PUBLIC + path.removesuffix('.html')
    page.close()
    print('PASS unrelated hosts, separate projects and bilingual static fallback')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--engine', choices=('chrome', 'webkit', 'firefox'), default='chrome')
    engine = parser.parse_args().engine
    with sync_playwright() as playwright:
        browser = (playwright.chromium.launch(channel='chrome') if engine == 'chrome'
                   else getattr(playwright, engine).launch())
        try:
            verify(browser)
        finally:
            browser.close()
