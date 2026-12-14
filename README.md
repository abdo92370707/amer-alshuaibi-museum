# متحف الشيخ عامر بن سليمان بن خلفان الشعيبي الرقمي

## بين ضفّتين · Between Two Shores

[شاهد الجولة بالصور · Preview the exhibition](REVIEW.md)　·　[Download ZIP](https://github.com/abdo92370707/amer-alshuaibi-museum/archive/refs/heads/exhibition/two-shores.zip)

![مدخل متحف الشيخ عامر الشعيبي · Museum entrance](docs/entrance-ar.jpg)

هذه نسخة مستقلة من المتحف الأسري. افتح [المدخل العربي](index.html) أو [المدخل الإنجليزي](en.html) بعد فكّ الضغط. أبقِ الملفات والمجلّدات معًا. يمكن زيارة القاعات وقراءة النصوص والاستماع إلى التسجيل دون اتصال. تتطلب روابط الكتب والمقالات الخارجية اتصالًا بالإنترنت.

في [قاعة الصور](gallery.html) تنقّل بالسحب أو بمفتاحَي السهمين. اختر الصورة لفحص التفاصيل، أو افتح «كل الصور» للوصول إلى الفهرس.

تبدأ الزيارة بلا صوت. من رمز الموجة يمكنك تشغيل مقطوعة «بين ضفّتين» أو محاكاة الموج أو السرد العربي. في [الجولة المسموعة](tour.html) يفتح رمز الزوايا عرضًا غامرًا بنص متزامن. يختار الزائر العربية أو الإنجليزية للنص، ويبقى التسجيل العربي نفسه.

ترد الأسانيد في القاعات و[المراجع](references.html) و[سجل الحقوق](credits.html). اللوحة البحرية رسم معاصر تخيّلي. الصور الحديثة للمكان، والوثائق اللاحقة لوفاة الشيخ شواهد على جغرافيته. لا يُستنتج منها وجه الشيخ أو بيته أو الطريق الذي سلكه. حُفظ نص النسب كما أقرّته الأسرة، وتبقى عناوين الفهرس مختارات فقط.

## Visiting

Extract the archive with its folder structure intact. Open [en.html](en.html) or [index.html](index.html). A local web server is optional. The HTML, scripts, fonts, images and sound files travel together. External sources, library scans and recordings on other sites need internet access.

- Follow the five chapters or choose [one of three trails](en-paths.html). Use the range control in chapter two to move across the panorama. A trail remembers your last selected stop in this browser when local storage is available.
- In the [photography gallery](en-gallery.html), swipe horizontally or use the left and right arrow keys to turn to the next wall. Open the frame to examine its details. The all-photographs link reaches the flat index.
- In the [audio tour](en-tour.html), select a passage to start there. The corners icon opens the immersive view. Six English passages follow the Arabic narration. Cue timings are approximate. The voice is synthetic Charon, as documented in the existing collection.
- Open [the survey](en-pemba.html), choose WETI and inspect the label. Drag or use the arrow keys to pan, pinch or use + and − to zoom, and press Home to fit. Escape closes a viewer. The two maps below the reader show the town at different scales.
- [Museum search](en-search.html) accepts both languages. The Arabic poem excerpts are accompanied by interpretive English notes. The legal index describes historical questions and links to the Arabic printed pages. The museum does not offer legal advice.

## Architecture and maintenance

The checked-in site is ready to serve at the existing GitHub Pages project path. The build has no package dependencies. Node.js is needed only for regeneration and the drift check. Python runs the static checks. From the repository root run

```sh
node tools/build.mjs
python tools/check-site.py
python -m http.server 8000 --bind 127.0.0.1
```

The optional browser suite uses Python Playwright with the Chrome channel installed. Supply a local axe-core script to include automated accessibility checks.

```sh
python tools/browser_test.py
python tools/browser_test.py --axe path/to/axe.min.js --shots path/to/output
```

| Source | Responsibility |
| --- | --- |
| `exhibit/catalogue.js` | Family text, Arabic excerpts, photographic metadata, rights, focal points, selected titles, questions and external URLs |
| `exhibit/story.js` | Chapter pairs ordered English then Arabic, source labels, guide translation and timing |
| `exhibit/views.js` | Bilingual HTML shared by the static generator and the browser |
| `exhibit/gallery.js` and `exhibit/rooms.css` | A perspective room of twelve walls, full-frame prints, keyboard and touch controls |
| `exhibit/visit.js` | Navigation, history, search, optional storage, sound mixing, image inspection and chapter interactions |
| `exhibit/identity.js` and `exhibit/museum.css` | Rosette, chapter drawings, type, motion, layout and print treatment |
| `tools/build.mjs` | Generates 21 routes in each language, favicon and sitemap |
| `tools/check-site.py` | Validates pages, local references, search targets, canonical URLs, site map and preservation manifest |

Edit the sources above and regenerate. The two-language page names and alternate links come from one route table. Keep exact quotations, date uncertainty, credits and conditions of reuse with their objects. The preservation manifest covers the 68 original assets including fonts, licences and maps. Text line endings are normalised for cross-platform verification. Never regenerate a preservation hash to silence a failed check without verifying its source.

The legacy site is preserved by commit `8bee047`. The documentation for earlier releases describes those versions. See [curatorial and technical notes](EXHIBITION.md) for design references, the historical review and release limits. The archive is an independent family project. No affiliation with the museums named in the notes is implied.
