"""Regression tests for the two-shores exhibition, on the repository or a staged site.
Install Playwright and one or more browsers. No visitor data or live videos are used.
"""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading
import traceback
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
parser.add_argument('--engine', choices=['chrome', 'chromium', 'webkit', 'firefox'], default='chrome')
parser.add_argument('--shots', type=Path)
parser.add_argument('--suite', choices=['all', 'original', 'heritage'], default='all')
parser.add_argument('--match', action='append', help='Run scenarios whose names contain one of these strings')
args = parser.parse_args()
if args.shots:
    args.shots.mkdir(exist_ok=True, parents=True)


class Local(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def handle(self):
        try:
            super().handle()
        except ConnectionError:
            pass

    def translate_path(self, path):
        target = super().translate_path(path)
        return target + '.html' if Path(target + '.html').is_file() else target


class Server(ThreadingHTTPServer):
    request_queue_size = 48


server = Server(('127.0.0.1', 0), partial(Local, directory=str(args.root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'
failures = []


def expect(ok, message):
    if not ok:
        raise AssertionError(message)


def test(browser, name, fn, *, touch=False, motion='reduce', js=True):
    if args.match and not any(s.casefold() in name.casefold() for s in args.match):
        return
    size = {'width': 390, 'height': 844} if touch else {'width': 1366, 'height': 850}
    t = browser.new_page(viewport=size, reduced_motion=motion, java_script_enabled=js,
                         has_touch=touch, is_mobile=touch and args.engine != 'firefox')
    t.set_default_timeout(6500)
    t.on('pageerror', lambda e: failures.append(f'{name} JS error: {e}'))
    t.on('response', lambda r: failures.append(f'{name} HTTP {r.status} {r.url}') if r.status >= 400 else None)
    outside = []

    def handle(route):
        if route.request.url.startswith(base):
            route.continue_()
        else:
            outside.append(route.request.url)
            # Exercise the real iframe lifecycle without third-party requests.
            route.fulfill(content_type='text/html', body='<title>Third-party player boundary</title>')

    t.route('https://**/*', handle)
    t.external = outside
    try:
        fn(t)
        if name not in ('performance player', 'soundscapes and external performance'):
            expect(not outside, f'Unexpected third-party requests: {outside}')
        print('PASS', name, flush=True)
    except Exception as exc:
        print('FAIL', name, str(exc)[:430], flush=True)
        traceback.print_exc(limit=3)
        failures.append(name)
    finally:
        t.close()


def load(t, name):
    t.goto(base + name, wait_until='load', timeout=30000)
    if t.url and t.is_visible('main') and not t.locator('noscript .fallback').count():
        t.evaluate('document.fonts.ready')
    t.wait_for_timeout(110)


def shot(t, name):
    if args.shots:
        t.screenshot(path=args.shots / (args.engine + '-' + name + '.jpg'), quality=91, type='jpeg')


def command(t, name):
    t.locator('[data-do="' + name + '"]:visible').last.click()


def goto(t, url):
    t.evaluate("""href=>{
        const a=document.createElement('a');a.href=href;document.body.append(a);a.click();a.remove()
    }""", url)


def sound(t):
    load(t, 'en-tour.html')
    expect(t.evaluate("score.paused&&voice.paused&&voice.readyState===0"), 'silent until explicit intent')
    command(t, 'cue-3')
    t.wait_for_function('voice.readyState>=2&&!voice.seeking&&voice.currentTime>=38.53&&!voice.paused')
    expect(t.inner_text('[data-duration]') == '1:13', 'English duration')
    t.wait_for_selector('#stop3[aria-current=true]')
    expect(t.get_attribute('.cue[aria-current=true]', 'id') == 'stop3', 'English cue')
    t.evaluate("window.guide=voice;window.path=voice.src")
    t.click('header .lang')
    expect(t.evaluate("voice===guide&&voice.src===path&&!voice.paused"), 'language of the text changes independently')
    expect(t.get_attribute('[data-do=language-en]', 'aria-pressed') == 'true', 'remembers English audio')
    command(t, 'language-ar')
    t.wait_for_function("voice.src!==path && voice.readyState>=2 && !voice.seeking && !voice.paused && voice.currentTime>=36.1")
    expect(t.inner_text('[data-duration]') == '1:11', 'Arabic duration')
    expect(t.get_attribute('.cue[aria-current=true]', 'id') == 'stop3', 'same passage after narrator switch')
    command(t, 'narrate')
    command(t, 'language-en')
    t.wait_for_function('voice.readyState>=2&&!voice.seeking&&voice.paused&&voice.currentTime>38.4')
    t.wait_for_timeout(230)
    expect(t.evaluate("voice.paused&&voice.currentTime>38.4"), 'paused position survives final seek')
    expect(t.get_attribute('.cue[aria-current=true]', 'id') == 'stop3', 'same passage after paused switch')
    # An early seeked event may report a new timestamp before a media decoder
    # settles at zero. Repeat a paused round trip and check for position drift.
    previous = t.evaluate('voice.currentTime')
    for lang in ('ar', 'en'):
        command(t, 'language-' + lang)
        t.wait_for_function('''lang=>voice.readyState>=2 && !voice.seeking && voice.paused &&
            (lang==='en' ? voice.duration>73 && voice.currentTime>38.4 :
                           voice.duration<73 && voice.currentTime>36.1)''', arg=lang)
        t.wait_for_timeout(360)
        expect(t.evaluate('voice.paused') and t.get_attribute('.cue[aria-current=true]', 'id') == 'stop3',
               'paused guide remains at the same passage')
    expect(abs(t.evaluate('voice.currentTime') - previous) < .36, 'switching back does not drift')
    command(t, 'narrate')
    t.wait_for_function('!voice.paused')
    command(t, 'mixer')
    command(t, 'music')
    command(t, 'waves')
    t.wait_for_function("!score.paused")
    command(t, 'silence')
    command(t, 'close')
    t.click('header .brand')
    t.wait_for_timeout(220)
    expect(t.evaluate('dock.hidden&&score.paused&&voice.paused'), 'silence persists after navigation')
    expect(t.is_visible('.invitation .listen'), 'entrance link returns after silence')
    t.click('.listen')
    expect(t.get_attribute('[data-do=language-en]', 'aria-pressed') == 'true', 'explicit choice retained')
    command(t, 'narrate')
    t.wait_for_function('!voice.paused')
    command(t, 'expand')
    t.keyboard.press('Escape')
    expect(t.evaluate("document.activeElement.dataset.do==='expand'"), 'expanded tour restores focus')


def dock(t):
    load(t, 'tour.html')
    command(t, 'narrate')
    t.wait_for_function('!voice.paused')
    t.click('header .brand')
    for w, h in [(320,568), (360,800), (375,667), (390,844), (412,915), (430,932)]:
        t.set_viewport_size({'width':w, 'height':h})
        for name in ['index.html', 'en.html', 'en-chapter-1.html', 'chapter-1.html']:
            goto(t, name)
            # The exhibition now continues below the chapter rail.
            t.evaluate("document.querySelector('.rail').scrollIntoView({block:'end'})")
            t.wait_for_timeout(45)
            data = t.evaluate("""()=>{
              const box=dock.getBoundingClientRect(),rail=document.querySelector('.rail').getBoundingClientRect();
              const hits=Array.from(document.querySelectorAll('.rail a')).filter(a=>{
                const b=a.getBoundingClientRect();
                return document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.closest('a')===a;
              });
              return [!voice.paused,box.width>0,box.bottom<=rail.top+1,hits.length,document.documentElement.scrollWidth<=innerWidth+1]
            }""")
            expect(data == [True,True,True,5,True], f'dock {w} {name}: {data}')
            if name == 'index.html' and w in [320,390]:
                shot(t, 'voice-' + str(w))
    t.tap('.rail a:nth-child(5)')
    expect(t.url.endswith('chapter-5.html'), 'legacy is reachable by touch')
    t.tap('#dock button')
    t.wait_for_function('voice.paused')
    expect(t.is_visible('#dock button'), 'resume without opening a dialog')
    t.tap('#dock button')
    t.wait_for_function('!voice.paused')
    t.tap('header .brand')
    t.tap('.resumeHome')
    expect(t.url.endswith('chapter-5.html'), 'return to saved chapter')
    t.tap('header .brand')
    command(t, 'forget')
    expect(t.is_hidden('#again'), 'clear saved chapter')


def search(t):
    load(t, 'search.html')
    field = t.locator('[data-field]')
    for word, tail in [
        ('الأغنام','jurisprudence.html#law-2'), ('غَنَم','jurisprudence.html#law-2'),
        ('أغنامه','jurisprudence.html#law-2'), ('أسرة الغائب','jurisprudence.html#law-2'),
        ('مال المفقود','jurisprudence.html#law-2'), ('النفقة','jurisprudence.html#law-2'),
        ('٤٣٦','jurisprudence.html#law-2'), ('missing family','jurisprudence.html#law-2'),
        ('sheep','jurisprudence.html#law-2'), ('ويته','pemba.html#wete'),
        ('WETI','pemba.html#wete'), ('١٩٠٨','chapter-5.html#dates'), ('1909','chapter-5.html#dates'),
        ('الكوس','poetry.html#excerpt-nizwa')]:
        field.fill(word)
        top = t.locator('.result').first.get_attribute('href')
        expect(top == tail, f'{word}: expected {tail}, found {top}')
    field.fill('ويتا')
    if t.is_visible('.ideas'):
        expect('ويتة' in t.inner_text('.ideas'), 'suggest related spelling')
    field.fill('xzy-absolutely-missing')
    expect(t.locator('.ideas button').count() > 1, 'useful empty state')
    t.locator('.ideas button').first.click()
    expect(t.locator('.result').count() > 1, 'suggested word runs search')
    field.fill('sheep')
    t.click('header .lang')
    expect(field.input_value() == 'sheep', 'switch language without losing search')
    t.locator('.result').first.focus()
    t.keyboard.press('Enter')
    expect(t.url.endswith('en-jurisprudence.html#law-2'), 'direct lead via keyboard')
    expect(t.locator('#law-2 .replyText').is_visible(), 'editorial answer in place')
    links = t.locator('#law-2 .replyText .refs a')
    expect(links.first.get_attribute('href').endswith('#page=437') and links.last.get_attribute('href').endswith('#page=438'), 'both PDF anchors')
    t.go_back()
    expect(field.input_value() == 'sheep', 'query restored')
    goto(t,'en-questions.html')
    field.fill('الأغنام')
    expect(t.locator('.list article:visible').get_attribute('id') == 'q3', 'source question in index')


def early_search(t):
    # Fetch the real interface first, then release it after a first-time visitor has typed.
    pending = []
    t.route('**/exhibit/visitor.js*', lambda route: pending.append((route, route.fetch())))
    t.goto(base + 'search.html', wait_until='commit')
    field = t.locator('[data-field]')
    field.fill('طريق')
    field.fill('الأغنام')
    for request, response in pending:
        request.fulfill(response=response)
    expect(t.locator('.result').first.get_attribute('href') == 'jurisprudence.html#law-2',
           'first typed query survives deferred scripts')
    expect(field.input_value() == 'الأغنام', 'search text unchanged')


def search_groups(t):
    requested = []
    t.on('request', lambda r: requested.append(r.url) if '/modules/find.js?' in r.url else None)
    load(t, 'index.html')
    expect(not requested, 'entrance has no search download')
    goto(t, 'search.html')
    field = t.locator('[data-field]')
    field.fill('ب')
    more = t.locator('[data-more]')
    more.wait_for(state='visible')
    expect(t.locator('.result').count() == 12, 'short first list')
    more.focus()
    t.keyboard.press('Enter')
    expect(t.locator('.result').count() == 24, 'next twelve')
    expect(t.evaluate('document.activeElement===document.querySelectorAll(".result")[12]'),
           'focus goes to the first additional result')
    expect(t.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), 'fits mobile display')
    t.keyboard.press('Enter')
    t.go_back()
    expect(t.locator('.result').count() == 24 and field.input_value() == 'ب', 'Back restores expanded results')
    t.click('header .lang')
    expect(t.locator('.result').count() == 24, 'translation keeps the expanded list')
    expect(len(requested) == 1, 'one index for the visit')
    field.fill('437')
    t.locator('.result').first.wait_for(state='visible')
    expect(t.locator('.result').count() <= 12, 'new query resets expanded list')
    field.fill('')
    expect(not t.locator('.result').count() and not more.count(), 'clear the list')
    # A partial offline copy may have lost its precomputed index.
    t.route('**/exhibit/modules/find.js*', lambda route: route.abort())
    load(t, 'en-search.html')
    field.fill('مال المفقود')
    expect(t.locator('.result').first.get_attribute('href') == 'en-jurisprudence.html#law-2',
           'local fallback reaches the same record')


def objects(t):
    load(t, 'chapter-2.html')
    command(t, 'find-map')
    t.wait_for_function("document.querySelector('.zoom output').textContent==='900%'")
    expect('WETI' in t.inner_text('#observation'), 'point description')
    command(t,'sheet-plate')
    t.wait_for_function("document.querySelector('.zoom output').textContent==='410%'")
    expect('1909' in t.text_content('.pairing') or '١٩٠٩' in t.text_content('.pairing'), 'book identified')
    expect(t.evaluate("document.querySelector('.zoom').getBoundingClientRect().top>=document.querySelector('.pan').getBoundingClientRect().bottom"), 'controls do not cover source caption')
    command(t,'sheet-map')
    t.wait_for_function("document.querySelector('.zoom output').textContent==='900%'")
    t.keyboard.press('+')
    expect(t.inner_text('.zoom output') == '1350%', 'keyboard zoom')
    t.keyboard.press('Escape')
    t.wait_for_function("!document.querySelector('dialog').open", timeout=1500)
    expect(t.evaluate("document.activeElement.dataset.do==='find-map'"), 'return to chapter at point of departure')
    t.click('.clue a')
    expect(t.is_visible('#sheet-plate') and t.locator('.caseFile:visible').count()==1, 'plate selected')
    command(t, 'find-plate')
    t.wait_for_function("document.querySelector('.zoom output').textContent==='410%'")
    shot(t, 'weti')
    for i in [1,2]:
        command(t,'point-'+str(i))
        expect(bool(t.inner_text('#observation')), 'dated caption described')
        shot(t,'plate-'+str(i))
    command(t, 'close')
    t.click('header .lang')
    expect(t.is_visible('#sheet-plate'), 'paired document translation')
    t.click('.caseEnd a:last-child')
    expect(t.is_visible('#sheet-reply'), 'next document')
    expect(t.locator('#sheet-reply blockquote').inner_text() in t.get_attribute('#sheet-reply img','alt'), 'literal corresponds to image')
    t.click('#sheet-reply .objectFace')
    t.wait_for_function("document.querySelector('.pan img').naturalWidth>0")
    shot(t,'reply')
    t.keyboard.press('Escape')
    t.click('.returnChapter')
    expect(t.url.endswith('en-chapter-2.html'), 'chapter of origin remembered')
    goto(t, 'en-chapter-3.html#answer')
    expect(t.is_visible('#answer .linePrint'), 'answer open at selected passage')
    t.click('.onward a')
    expect(t.url.endswith('en-jurisprudence.html#law-2'), 'judge links to correct answer')
    goto(t,'chapter-4.html#wind')
    command(t,'verse-1')
    t.click('header .lang')
    expect(t.is_visible('#wind p[data-gloss="1"]'), 'same lines in translation')
    t.click('.revealed a[href*="poetry.html"]')
    t.go_back()
    expect(t.is_visible('#wind p[data-gloss="1"]'), 'same lines on return')
    goto(t,'chapter-5.html#dates')
    expect(t.is_visible('.twoDates') and '١٩٠٩' in t.inner_text('.twoDates'), 'two accounts identified')
    expect(t.locator('#dates a[href*="atheer.om"]').count() >= 1,'death note linked')
    load(t, 'en-documents.html#sheet-map')
    expect(t.is_visible('#sheet-map') and t.evaluate('scrollY<2'), 'direct link opens at top')
    shot(t,'cabinet')


def direct_entries(t):
    load(t, 'biography.html#timeline')
    expect(t.locator('#timeline.target article').count() >= 5, 'older timeline link reaches the biography')
    load(t, 'index.html#selected-objects')
    expect(t.locator('#selected-objects.target a').count() == 3, 'older collection link reaches the three entrance questions')
    # The URL identifies a view. Opening one should not hide the introduction
    # and controls or first scroll to an object and then jump back.
    t.add_init_script("""window.initialScroll=0;
      for(const event of ['scroll','load','pageshow']){
        addEventListener(event,()=>initialScroll=Math.max(initialScroll,scrollY));
      }""")
    for entry in ['en-documents.html#sheet-map', 'documents.html#sheet-reply',
                  'en-recordings.html#track-58', 'voyage.html#frame-2']:
        load(t, entry)
        t.wait_for_timeout(150)
        expect(t.evaluate('scrollY<2 && initialScroll<2'), 'no initial jump for ' + entry)
    load(t,'chapter-3.html#answer')
    expect(t.is_visible('#answer .linePrint') and t.evaluate('scrollY>10'),
           'text passages still scroll to the requested answer')


def performance(t):
    load(t, 'en-recordings.html#track-58')
    expect(t.evaluate('scrollY<2'), 'selected performance link opens by player')
    expect('Part II' in t.text_content('.musicStand'), 'partial recording clearly identified')
    expect(t.locator('.take').count() == 7 and not t.external and not t.locator('iframe').count(), 'no external media without opt-in')
    t.locator('.take').nth(1).click()
    expect(t.get_attribute('.editionInfo time','datetime') == '2025-02-01', 'channel publication date')
    command(t,'mixer')
    command(t,'music')
    command(t,'narrate')
    command(t,'waves')
    command(t,'close')
    t.wait_for_function("!voice.paused&&!score.paused&&voice.currentTime>.2")
    t.evaluate("window.pre=voice.currentTime")
    command(t,'video-90')
    t.wait_for_selector('dialog.video iframe')
    t.wait_for_timeout(160)
    expect(t.evaluate('voice.paused&&score.paused'), 'hold museum audio while video open')
    expect(len(t.external)==1 and t.external[0].startswith('https://www.youtube-nocookie.com/embed/NI_-Tge_0og?'), 'original opt-in embed only')
    t.keyboard.press('Escape')
    t.wait_for_function("!voice.paused&&!score.paused&&voice.currentTime>window.pre")
    expect(t.locator('iframe').count() == 0, 'remove player on close')
    command(t,'mixer')
    command(t,'silence')
    command(t,'close')
    command(t,'video-90')
    command(t,'close')
    t.wait_for_timeout(120)
    expect(t.evaluate('voice.paused&&score.paused'), 'silent visitor remains silent')


def film(t):
    load(t, 'voyage.html#frame-2')
    expect(t.evaluate('scrollY<2 && voice.paused && score.paused'), 'quiet direct entry')
    expect(t.is_visible('[data-scene="1"]') and not t.is_visible('.film.running'), 'reduced motion uses manual scenes')
    shot(t,'sea')
    lights = t.is_visible('[data-do=filmLight]')
    if lights:
        t.locator('.windPower input').press('End')
        command(t, 'filmLight')
        expect(t.locator('.lightStudy').inner_text().strip() == 'الليل', 'evening light')
        expect(t.locator('.windPower input').input_value() == '100', 'strong wind')
        shot(t, 'night')
    command(t,'filmPlay')
    t.wait_for_function("parseFloat(document.querySelectorAll('.strip')[1].style.getPropertyValue('--progress'))>1")
    command(t,'filmPlay')
    t.click('header .lang')
    expect(t.is_visible('[data-scene="1"]') and t.is_visible('.film:not(.running)'), 'preserve paused scene across languages')
    if lights:
        expect(t.locator('.lightStudy').inner_text().strip() == 'Night', 'retain light across languages')
        expect(t.locator('.windPower input').input_value() == '100', 'retain wind across languages')
        command(t, 'filmLight')
        expect(t.locator('.lightStudy').inner_text().strip() == 'Daylight', 'daylight')
    command(t,'filmNext')
    expect(t.is_visible('[data-scene="2"]'), 'advance')
    t.keyboard.press('ArrowLeft')
    expect(t.is_visible('[data-scene="1"]'), 'keyboard backwards')
    for i in range(6):
        command(t, 'frame-' + str(i))
        expect(t.locator('.filmText section:visible').count()==1, 'exactly one active scene')
        expect(t.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), 'film width')
    t.click('.filmText section:visible a')
    expect(t.url.endswith('en-homecoming.html'), 'last scene leads to the final listening room')
    expect(t.locator('.farewell .oral a[href*="_QzGLRtiQdg"]').count() == 1, 'named farewell recording')
    t.go_back()
    expect(t.is_visible('[data-scene="5"]'), 'restore scene on Back')
    command(t,'ambience')
    expect(t.get_attribute('[data-do=ambience]', 'aria-pressed')=='true','soundscape feedback')
    command(t,'ambience')


def fallback(t):
    t.add_init_script("""const orig=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(kind,...args){
          return kind==='webgl'?null:orig.call(this,kind,...args)
        }""")
    load(t, 'en-voyage.html#frame-2')
    expect(t.evaluate("getComputedStyle(document.querySelector('.frame.water')).backgroundImage.includes('crossing')"), 'still when WebGL unavailable')
    expect(not t.locator('canvas').count(), 'remove unavailable canvas')
    command(t,'filmNext')
    expect('WETI' in t.inner_text('.filmText section:visible'), 'film with fallback')
    goto(t,'en-documents#sheet-reply')
    expect(t.is_visible('#sheet-reply'), 'extensionless navigation')


def preferences(t):
    load(t,'index.html')
    expect(t.evaluate("!document.querySelector('#score').src&&!document.querySelector('#voice').src"),'no preloaded audio')
    command(t,'mixer')
    command(t,'motion')
    expect(t.get_attribute('[data-do=motion]', 'aria-pressed')=='true','reduce movement')
    command(t,'close')
    t.click('.filmEntry')
    expect(not t.is_visible('article.film.running'), 'stop autoplay when requested')
    command(t,'filmPlay')
    t.wait_for_function("document.querySelector('.filmTimer').textContent.startsWith('0:01')")
    command(t,'mixer')
    before = t.inner_text('.filmTimer')
    t.wait_for_timeout(1100)
    expect(t.inner_text('.filmTimer')==before,'hold film while reading settings')
    command(t,'motion')
    command(t,'close')
    t.wait_for_function("document.querySelector('.filmTimer').textContent.startsWith('0:02')")
    command(t,'filmPlay')
    t.click('header .brand')
    command(t,'menu')
    expect(t.is_visible('dialog .allRooms'),'room directory')
    t.keyboard.press('Escape')
    t.wait_for_function("!document.querySelector('dialog').open && document.activeElement.dataset.do==='menu'")
    t.click('.invitation .primary')
    t.locator('summary').first.click()
    t.click('.onward a')
    t.go_back()
    expect(t.locator('details[open]').count() > 0,'Back restores an opened source')


def plain(t):
    load(t, 'search.html')
    expect(t.locator('.plainIndex a:visible').count()==28, 'browse every room without scripts')
    load(t, 'en-documents.html')
    expect(t.locator('.caseFile:visible').count()==4, 'all four records as plain HTML')
    load(t,'voyage.html')
    expect(t.locator('.filmStory article:visible').count()==6,'six standalone texts')
    load(t,'en-recordings.html#track-58')
    expect(t.locator('.plainAudio #track-58 a').count()==2 and t.evaluate('scrollY>10'),
           'direct links lead to the chosen recording and page without scripts')
    expect(t.locator('.plainAudio a[href*="youtube.com/watch"]:visible').count()==7,'all original source links')
    load(t,'en-tour.html')
    expect(t.locator('.cue:visible').count()==6 and t.locator('audio[controls]').count()==1,'text and native playback')


try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader']) if args.engine == 'chrome' else getattr(pw, args.engine).launch()
        print(args.engine, browser.version, flush=True)
        if args.suite in ('original', 'all'):
            test(browser, 'two narrators', sound)
            test(browser, '24 touch layouts and resume', dock, touch=True)
            test(browser, 'bilingual retrieval', search)
            test(browser, 'early search entry', early_search, touch=True)
            test(browser, 'search groups and offline fallback', search_groups, touch=True)
            test(browser, 'source reading', objects, touch=True)
            test(browser, 'direct entrances', direct_entries, touch=True)
            test(browser, 'performance player', performance, touch=True)
            test(browser, 'film', film, touch=True)
            test(browser, 'WebGL fallback', fallback)
            test(browser, 'motion and focus', preferences, touch=True, motion='no-preference')
            test(browser, 'no scripts', plain, js=False)
        if args.suite in ('heritage', 'all'):
            from heritage_cases import exhibition_cases
            exhibition_cases(browser, test, load, goto, command, shot, args.engine)
        browser.close()
finally:
    server.shutdown()
    server.server_close()
if failures:
    print(failures)
    raise SystemExit(1)
