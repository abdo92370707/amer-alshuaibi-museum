"""Additional acceptance cases for the expanded exhibition. Imported by experience_test.py."""
from pathlib import Path
from urllib.parse import urlsplit


def proof_pdf(pages, word):
    """A tiny generated text-only PDF for simultaneous documents. No book is copied."""
    objects = [
        b'<< /Type /Catalog /Pages 2 0 R >>',
        f'<< /Type /Pages /Count {pages} /Kids [{" ".join(str(4 + 2 * i) + " 0 R" for i in range(pages))}] >>'.encode(),
        b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    ]
    for i in range(pages):
        body = f'BT /F1 30 Tf 45 555 Td ({word} {i + 1}) Tj ET'.encode()
        objects.append((f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 420 640] /Contents {5 + 2 * i} 0 R '
                        '/Resources << /Font << /F1 3 0 R >> >> >>').encode())
        objects.append(f'<< /Length {len(body)} >>\nstream\n'.encode() + body + b'\nendstream')
    data = b'%PDF-1.5\n'
    cross = ['0000000000 65535 f ']
    for i, obj in enumerate(objects, 1):
        cross.append(f'{len(data):010d} 00000 n ')
        data += f'{i} 0 obj\n'.encode() + obj + b'\nendobj\n'
    n = len(cross)
    xref = len(data)
    data += f'xref\n0 {n}\n'.encode() + '\n'.join(cross).encode()
    return data + f'\ntrailer << /Size {n} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode()


def exhibition_cases(browser, test, load, goto, command, shot, engine):
    def references(t):
        def save(code):
            el = t.locator(f'[data-do="shelve-{code}"]').first
            el.click()
            assert el.get_attribute('aria-pressed') == 'true', code

        def export(button):
            with t.expect_download() as result:
                command(t, button)
            raw = Path(result.value.path()).read_text(encoding='utf-8')
            assert raw.count('TY  -') > 0 and raw.count('TY  -') == raw.count('ER  -')
            assert 'undefined' not in raw and 'file://' not in raw
            return raw

        load(t, 'references.html#citations')
        raw = export('exportRegister')
        assert raw.count('TY  -') == t.locator('[data-collection]').count() >= 72
        assert 'ISS062-E-53581' in raw and 'QzGLRtiQdg' in raw and 'شعيبي' in raw
        t.select_option('#collectionKind', '1')
        count = t.locator('[data-collection]:visible').count()
        assert 0 < count < 73
        assert export('exportRegister').count('TY  -') == count
        t.fill('#lookUp', 'zzzzzzz')
        assert t.locator('[data-do=exportRegister]').is_disabled()
        t.click('header .lang')
        assert t.input_value('#collectionKind') == '1' and t.input_value('#lookUp') == 'zzzzzzz'
        command(t, 'resetRecords')
        assert t.locator('#lookUp').evaluate('(el)=>document.activeElement===el')
        t.click('header .lang')
        assert t.input_value('#collectionKind') == '' and t.input_value('#lookUp') == ''
        t.fill('#lookUp', 'NASA')
        assert t.locator('[data-collection]:visible').count() == 1
        t.click('#cite-cut1 summary')
        save('cut1')
        assert export('exportRegister').count('TY  -') == 1
        t.fill('#lookUp', '')
        t.click('#cite-photo0 summary')
        save('photo0')
        goto(t, 'hearing.html#paid')
        save('q3-437')
        goto(t, 'en-library.html#d122')
        save('d122')
        assert t.locator('.savedTitle').count() == 4
        assert 'SP  - 437' in export('exportRIS')
        t.locator('.savedTitle').nth(2).click()
        assert t.url.endswith('en-library.html#q3-437')
        t.locator('.savedTitle').first.click()
        assert t.url.endswith('/en-voyage.html#shore-1')

    def itinerary(t):
        t.add_init_script("""Object.defineProperty(navigator,'share',{configurable:true,
             value:async entry=>{ window.lastShare=entry }});""")
        load(t, 'index.html')
        t.evaluate("""localStorage.setItem('shuaibi.shelf',JSON.stringify(
             ['photo0','verse1','q3-437','track58','voice11','d122','d988','not-real','q4-499']))""")
        load(t, 'library.html#shelf')
        assert t.locator('.savedTitle').count() == 6
        t.click('.planLink')
        assert t.locator('[data-pick]').count() == 6
        assert t.locator('[data-do=postSelection]').is_disabled()
        for code in ('q3-437', 'd122', 'photo0', 'verse1', 'voice11'):
            t.click(f'[data-pick={code}]')
        assert t.locator('[data-pick=track58]').is_disabled()
        t.click('[data-pick=verse1]')
        t.click('[data-pick=voice11]')
        t.click('header .lang')
        assert t.locator('[data-pick][aria-pressed=true]').count() == 3
        shot(t, 'compose')
        command(t, 'postSelection')
        share = t.evaluate('window.lastShare')
        assert share['url'].endswith('/en-paths.html#visit_q3-437_d122_photo0')
        assert 'verse1' not in str(share) and 'voice11' not in str(share)
        t.click('.previewVisit')
        assert t.locator('.postcard li').count() == 3
        shot(t, 'shared')
        t.click('.postcard .primary')
        assert t.url.endswith('en-library.html#q3-437')
        t.locator('.tripBar a').last.click()
        assert t.url.endswith('en-library.html#d122')
        t.click('header .lang')
        t.locator('.tripBar a').last.click()
        assert t.url.endswith('gallery.html#scene-settlement')
        shot(t, 'shared-stop')
        t.click('.tripAll')
        assert t.locator('.postcard li').count() == 3
        t.evaluate("localStorage.removeItem('shuaibi.shelf')")
        t.goto(share['url'])
        assert t.locator('.postcard li').count() == 3 and not t.evaluate("localStorage.getItem('shuaibi.shelf')")
        goto(t, 'paths.html#visit_photo0_untrusted_d0')
        assert not t.locator('.postcard').count()
        goto(t, 'paths.html#visit_photo0_photo0')
        assert not t.locator('.postcard').count()

    def biography(t):
        load(t, 'biography.html')
        t.locator('[data-life="0"]').focus()
        t.keyboard.press('End')
        assert t.url.endswith('#lesson-elegy') and t.is_visible('#lesson-elegy')
        assert t.locator('#lesson-elegy a[href$="#d17"]').count() == 1
        command(t, 'lifeNext')
        assert t.is_visible('#lesson-pupil')
        t.click('[data-life="2"]')
        t.click('header .lang')
        assert t.is_visible('#lesson-correspondence')
        t.click('#lesson-correspondence a[href$="#q1"]')
        assert t.url.endswith('#q1')
        goto(t, 'chapter-5.html#dates')
        for year in ('١٨٩٦', '١٩٠٨', '١٩٠٩'):
            assert year in t.inner_text('#dates')
        assert t.locator('#dates a[href$="page=60"]').count() == 1
        goto(t, 'hearing.html')
        assert not t.locator('[id^=response-]:visible').count()
        for i, slug in enumerate(('trust', 'care', 'paid')):
            t.click(f'[data-branch="{i}"]')
            assert t.url.endswith('hearing.html#' + slug)
            assert t.locator(f'#response-{i}').is_visible()
            assert t.locator('[id^=response-]:visible').count() == 1
        t.click('header .lang')
        assert t.is_visible('#response-2')
        t.click('.linePrint')
        assert t.is_visible('dialog[open]')
        t.keyboard.press('Escape')
        goto(t, 'family.html#door')
        assert t.locator('#door[open]').count() == 1
        for name, count in [('life', 3), ('text', 6), ('all', 13)]:
            t.click(f'[data-oral={name}]')
            assert t.locator('.oral:visible').count() == count
        goto(t, 'genealogy.html')
        first = t.locator('[data-kin] button').first
        first.focus()
        t.keyboard.press('End')
        assert t.locator('[data-kin]').first.locator('button.lit').count() == 7
        t.click('header .lang')
        assert t.locator('[data-kin]').first.locator('button.lit').count() == 7
        assert t.locator('[data-kin]').last.locator('button').count() == 15

    def pages(t):
        load(t, 'en-library.html')
        assert t.locator('.topics [data-leaf]').count() == 92
        assert not t.locator('script[src*="/modules/"]').count()
        t.fill('.termField input', 'الكوس')
        t.click('.topics [data-leaf="d121"]')
        t.click('.variants [data-leaf="d122"]')
        assert t.url.endswith('#d122')
        assert t.locator('.sourcesRow a').first.get_attribute('href').endswith('/122')
        t.fill('.termField input', 'أغنام')
        t.click('.topics [data-leaf="q3"]')
        t.click('.variants [data-leaf="q3-437"]')
        assert t.url.endswith('#q3-437')
        t.click('header .lang')
        assert t.locator('.termField input').input_value() == 'أغنام'
        goto(t, 'en-library.html#d1')
        t.fill('.termField input', '')
        requests = []
        t.on('request', lambda r: requests.append((r.method, r.url)))
        for slot, term in enumerate(('Pomegranate', 'Saffron')):
            t.locator('.localCopy input[type=file]').nth(slot).set_input_files(dict(
                name=term + '.pdf', mimeType='application/pdf', buffer=proof_pdf(slot + 3, term)))
            t.wait_for_function(f"""document.querySelectorAll('.pdfWindow canvas')[{slot}].width>=350""",
                                timeout=18000)
        t.locator('.syncPages [data-do=nextPage]').click()
        t.wait_for_function("Array.from(document.querySelectorAll('.copyMove input')).every(b=>b.value==='2')")
        for i, word in enumerate(('Pomegranate', 'Saffron')):
            slot = t.locator('.localCopy').nth(i)
            slot.locator('summary').click()
            box = slot.locator('.fileSearch input')
            box.fill(word)
            box.press('Enter')
            slot.locator('.foundLeaves button').nth(2 + i).wait_for()
            assert slot.locator('.foundLeaves button').count() == 3 + i
        assert not [r for r in requests if r[0] != 'GET' or 'Saffron' in r[1] or 'Pomegranate' in r[1]]
        assert not t.evaluate("JSON.stringify(localStorage).includes('Saffron')")
        t.click('header .lang')
        t.wait_for_function("Array.from(document.querySelectorAll('.pdfWindow canvas')).every(b=>b.width>320)")
        assert t.locator('.localTools:visible').count() == 2
        assert t.locator('.copyMove input').nth(1).input_value() == '٢'
        t.locator('[data-do=discard]').first.click()
        assert t.locator('.localTools:visible').count() == 1
        t.click('header .brand')
        t.go_back()
        t.wait_for_selector('.copyTable')
        assert not t.locator('.localTools:visible').count()


    def charts(t):
        load(t, 'coast.html')
        for place in ('chake', 'mesali', 'fundo', 'wete'):
            t.click(f'.coastPick[href$="#{place}"]')
            assert t.url.endswith('#' + place)
            assert t.locator(f'[data-lens={place}].active').count() == 2
            command(t, 'zoomInCoast')
        command(t, 'newOnly')
        slider = t.locator('.mapSlider input')
        assert slider.input_value() == '0'
        command(t, 'oldOnly')
        assert slider.input_value() == '100'
        command(t, 'splitCoast')
        t.click('header .lang')
        assert slider.input_value() == '62'
        assert 'WETI' in t.inner_text('.placeNames')
        shot(t, 'coast')
        command(t, 'wholeCoast')
        assert t.locator('[data-do=zoomOutCoast]').is_disabled()
        goto(t, 'atlas.html#place-wind')
        assert t.is_visible('#place-wind')

    def home(t):
        load(t, 'homecoming.html')
        assert not t.external
        t.locator('#daylight').press('End')
        assert t.locator('#daylight').input_value() == '100'
        shot(t, 'evening')
        before = t.locator('canvas.afterglow').screenshot()
        t.locator('#daylight').press('Home')
        assert t.locator('canvas.afterglow').screenshot() != before
        t.click('header .lang')
        assert t.locator('#daylight').input_value() == '0'
        t.click('.lastLight [data-look]')
        assert t.is_visible('dialog[open]')
        t.keyboard.press('Escape')
        command(t, 'shelve-verse1')
        assert t.locator('.savedTitle').count() == 1
        assert '139HUfIUp70' in t.locator('#voice11 a[href*="youtube.com"]').get_attribute('href')
        assert t.locator('#voice11 a[href$="#d172"]').count() == 1
        assert t.locator('.farewell .oral a[href*="_QzGLRtiQdg"]').count() == 1

    def house(t):
        load(t, 'house.html')
        t.wait_for_selector('.walkReady,.walkFlat', timeout=20000)
        spatial = t.locator('.walkReady').count() == 1
        if engine == 'chrome':
            assert spatial, 'expected a software WebGL renderer in the Chrome test'
        print('Gallery mode', 'WebGL' if spatial else 'still', flush=True)
        command(t, 'wideHouse')
        for point in (1, 2, 4, 5, 3):
            t.click(f'[data-point="{point}"]')
            assert t.locator(f'[data-station="{point}"]').is_visible()
            if spatial and point != 4:
                t.wait_for_timeout(180)
                t.locator('.salonBody canvas').click()
                t.wait_for_selector('dialog[open]')
                t.keyboard.press('Escape')
        if spatial:
            command(t, 'free')
            t.keyboard.down('ArrowUp')
            t.wait_for_timeout(340)
            t.keyboard.up('ArrowUp')
        command(t, 'wideHouse')
        t.click('[data-point="3"]')
        t.click('.salonText:visible a')
        assert t.is_visible('.judgement') and not t.locator('[inert]').count()

    def no_gpu(t):
        t.add_init_script("""const context=HTMLCanvasElement.prototype.getContext;
           HTMLCanvasElement.prototype.getContext=function(type,...args){
            return type.includes('webgl')?null:context.call(this,type,...args)
           }""")
        load(t, 'en-house.html#at-reply')
        t.wait_for_selector('.walkFlat', timeout=20000)
        assert t.locator('[data-station="3"]').is_visible()
        t.click('[data-point="2"]')
        t.click('.salonText:visible a')
        assert t.is_visible('.mapSlider')

    def new_plain(t):
        load(t, 'hearing.html')
        assert t.locator('.ruling div:visible').count() == 3
        load(t, 'biography.html')
        assert t.locator('.lifePaper article:visible').count() == 5
        load(t, 'en-family.html')
        assert t.locator('.oral a[href*="youtube.com"]:visible').count() == 13
        load(t, 'en-library.html')
        assert t.locator('a[href*="lib.ibadi.net/books/"]:visible').count() >= 92

    def audio(t):
        # Instrument actual decoded sources and their gain nodes. Do not fake playback.
        t.add_init_script("""window.beds=[];
            if(window.AudioContext){
             const original=AudioContext.prototype.createBufferSource;
             AudioContext.prototype.createBufferSource=function(...args){
              const s=original.apply(this,args),connect=s.connect;
              s.connect=function(node){s.level=node.gain;return connect.apply(this,arguments)};
              const play=s.start;
              s.start=function(){window.beds.push(s);return play.apply(this,arguments)};
              return s;
             };
            }else{
             // The Windows WebKit build takes the native path. Observe real media elements.
             const Native=Audio;
             window.Audio=new Proxy(Native,{construct(target,args){
               const media=Reflect.construct(target,args);
               window.beds.push(media);return media;
             }});
            }
            window.gainOf=s=>s.level?s.level.value:(s.muted||s.paused?0:s.volume);
            window.clockOf=s=>s.context?s.context.currentTime:s.currentTime;""")
        load(t, 'tour.html')
        assert not t.evaluate('beds.length') and not t.external
        command(t, 'sample-4')
        t.wait_for_function('beds.length===1 && gainOf(beds[0])>0')
        before = t.evaluate('clockOf(beds[0])')
        goto(t, 'chapter-3.html')
        goto(t, 'en-gallery.html#view-12')
        t.wait_for_timeout(330)
        assert t.evaluate('beds.length===1') and t.evaluate('clockOf(beds[0])') > before
        goto(t, 'en-library.html')
        t.wait_for_function('beds.length===2 && gainOf(beds[1])>0')
        assert t.evaluate('gainOf(beds[0]) > 0 && beds[1].loop')
        goto(t, 'tour.html')
        command(t, 'speed-1.2')
        command(t, 'narrate')
        t.wait_for_function('!voice.paused && voice.currentTime>.12')
        t.evaluate('window.player=voice; window.file=voice.src')
        goto(t, 'en-homecoming.html')
        assert t.evaluate('player===voice && file===voice.src && !voice.paused && Math.abs(voice.playbackRate-1.2)<.01')
        t.wait_for_timeout(900)
        t.wait_for_function('gainOf(beds.at(-1))>0 && beds.length>=3')
        t.evaluate('window.last=beds.at(-1); window.where=voice.currentTime')
        command(t, 'witness-voice11')
        t.wait_for_function('voice.paused && gainOf(last)<.002')
        t.wait_for_timeout(200)
        assert len(t.external) == 1 and 'youtube-nocookie.com/embed/139HUfIUp70' in t.external[0]
        t.keyboard.press('Escape')
        t.wait_for_timeout(360)
        t.wait_for_function('!voice.paused && voice.currentTime>where && gainOf(last)>.003')
        assert t.evaluate('last===beds.at(-1)')
        command(t, 'mixer')
        command(t, 'silence')
        command(t, 'close')
        t.wait_for_function('voice.paused && score.paused && gainOf(last)<.001')

    def poetry(t):
        load(t, 'poetry.html#one-word')
        assert t.is_visible('#margin-1')
        original = t.locator('.poemSide blockquote').inner_text()
        t.click('a[data-ink="2"]')
        assert t.locator('.marginNotes article:visible').count() == 1
        assert t.is_visible('#margin-2') and '٢١' in t.inner_text('#margin-2')
        command(t, 'inkNext')
        t.click('header .lang')
        assert t.is_visible('#margin-3') and 'softly' in t.inner_text('#margin-3')
        assert t.locator('.poemSide blockquote').inner_text() == original
        command(t, 'inkNext')
        assert t.is_visible('#margin-0')
        t.click('#variants summary')
        rows = t.locator('#variants tbody tr')
        assert rows.count() == 3 and 'ويالكوس' in rows.nth(2).inner_text()
        assert rows.nth(1).locator('a').get_attribute('href').endswith('/2443/p/26')
        t.click('#variants .action')
        assert t.url.endswith('en-library.html#d122')

    test(browser, 'wind in the margins', poetry, touch=True)

    def early(t):
        # Pause the heavier runtime itself to observe the first frame on a slow network.
        load(t, 'tour.html')
        base_url = t.url.rsplit('/', 1)[0] + '/'
        scripts = []
        t.route('**/exhibit/visitor.js*', lambda route: scripts.append(route))
        t.goto(base_url + 'index.html', wait_until='domcontentloaded')
        t.wait_for_function("typeof document.getElementById('welcome').takeOver==='function'")
        assert t.locator('.invitation .primary').get_attribute('href') == 'chapter-1.html'
        command(t, 'menu')
        assert t.locator('.allRooms a').count() >= 15
        command(t, 'display')
        command(t, 'contrast')
        assert t.locator('html').get_attribute('data-contrast') is not None
        # Pointer clicks in WebKit need not focus buttons. Exercise a keyboard activation.
        t.locator('dialog [data-do=large]').focus()
        t.keyboard.press('Enter')
        t.wait_for_function("document.querySelector('link#otherRooms').sheet!==null")
        assert len(scripts) == 1
        scripts[0].continue_()
        t.wait_for_function("!document.getElementById('firstPanels')")
        assert t.locator('dialog[open].display').is_visible()
        assert t.locator('[data-do=large]').get_attribute('aria-pressed') == 'true'
        assert t.evaluate("document.activeElement.dataset.do==='large'")
        t.keyboard.press('Escape')
        command(t, 'menu')
        t.locator('.allRooms a[href="library.html"]').click()
        assert t.locator('.library').is_visible()
        assert t.evaluate("document.documentElement.hasAttribute('data-contrast')")
        t.locator('header .lang').click()
        assert t.locator('.library').is_visible()
        assert t.evaluate("document.documentElement.hasAttribute('data-large')")

    test(browser, 'slow arrival and reading preferences', early, touch=True)
    test(browser, 'bibliographic exports', references, touch=True)
    test(browser, 'shared trails', itinerary, touch=True)
    test(browser, 'biography, judgement and family memory', biography, touch=True)
    test(browser, 'two independent local readers', pages)
    test(browser, 'map layers and place links', charts, touch=True)
    test(browser, 'light and closing works', home, touch=True)
    test(browser, 'gallery and cases', house)
    test(browser, 'low-resource alternative', no_gpu, touch=True)
    test(browser, 'direct source links without scripts', new_plain, js=False)
    test(browser, 'soundscapes and external performance', audio)
