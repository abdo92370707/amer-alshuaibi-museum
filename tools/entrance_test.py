"""Measure a cold visit to each entrance under three repeatable local Chrome profiles.

This laboratory test uses a loopback server without compression. It reports the
largest paint, the load event and the sum of unexpected layout shifts separately.
No outside requests are needed. Results vary with the host and browser.
"""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from statistics import median
import threading

from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def handle(self):
        try:
            super().handle()
        except ConnectionError:
            pass


class Loopback(ThreadingHTTPServer):
    request_queue_size = 64


# Name, viewport, emulated latency in ms, decimal bytes per second, CPU slowdown.
PROFILES = [
    ('phone-slow', (390, 844), 160, 150_000, 4),
    ('phone', (390, 844), 100, 400_000, 4),
    ('desktop', (1440, 900), 30, 1_750_000, 1),
]
OBSERVER = """
window.meter = {shifts:0, largest:0};
new PerformanceObserver(list => {
  for (const e of list.getEntries()) if (!e.hadRecentInput) meter.shifts += e.value;
}).observe({type:'layout-shift',buffered:true});
new PerformanceObserver(list => {
  for (const e of list.getEntries()) {
    meter.largest = e.startTime;
    meter.element = e.element?.tagName;
  }
}).observe({type:'largest-contentful-paint',buffered:true});
"""
READ = """() => ({
  ...meter,
  first: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
  loaded: performance.getEntriesByType('navigation')[0].loadEventEnd,
  files: performance.getEntriesByType('resource').map(r => new URL(r.name).pathname)
})"""


def trial(browser, base, lang, profile):
    name, (w, h), latency, throughput, rate = profile
    phone = name.startswith('phone')
    page = browser.new_page(viewport={'width': w, 'height': h}, is_mobile=phone,
                            has_touch=phone, device_scale_factor=1.5 if phone else 1)
    try:
        cdp = page.context.new_cdp_session(page)
        cdp.send('Network.enable')
        cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
        cdp.send('Network.emulateNetworkConditions', dict(offline=False, latency=latency,
                 downloadThroughput=throughput, uploadThroughput=300_000))
        cdp.send('Emulation.setCPUThrottlingRate', dict(rate=rate))
        page.add_init_script(OBSERVER)
        page.goto(base + ('index.html' if lang == 'ar' else 'en.html'), wait_until='load')
        page.evaluate('document.fonts.ready')
        page.wait_for_timeout(1150)
        info = page.evaluate(READ)
        assert info['first'] and info['largest'] and info['loaded'], info
        deferred = [f for f in info.pop('files') if '/modules/' in f or f.endswith(('.mp3', '.pdf'))]
        assert not deferred, f'Unexpected entrance download: {deferred}'
        return dict(lang=lang, profile=name, **info)
    finally:
        page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument('--runs', type=int, default=3)
    parser.add_argument('--json', type=Path, help='Optional destination for the measurements')
    args = parser.parse_args()
    if args.runs < 1:
        parser.error('--runs must be positive')
    readings = []
    server = Loopback(('127.0.0.1', 0), partial(Quiet, directory=str(args.root.resolve())))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='chrome', headless=True)
            base = f'http://127.0.0.1:{server.server_port}/'
            version = browser.version
            print('Chrome', version, '| medians in ms for FCP, LCP and load | max shift sum')
            for profile in PROFILES:
                for lang in ('ar', 'en'):
                    samples = [trial(browser, base, lang, profile) for _ in range(args.runs)]
                    readings.extend(samples)
                    times = [round(median(r[k] for r in samples)) for k in ('first', 'largest', 'loaded')]
                    print(profile[0], lang, *times, round(max(r['shifts'] for r in samples), 4), flush=True)
            browser.close()
        if args.json:
            args.json.write_text(json.dumps(dict(chrome=version, profiles=PROFILES, samples=readings),
                                            indent=2) + '\n', encoding='utf-8')
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
