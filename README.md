# متحف الشيخ عامر بن سليمان بن خلفان الشعيبي الرقمي

## بين ضفّتين · Between Two Shores

[شاهد الجولة بالصور · Preview the exhibition](REVIEW.md)　·　[Download ZIP](https://github.com/abdo92370707/amer-alshuaibi-museum/archive/refs/heads/exhibition/two-shores.zip)

![مدخل متحف الشيخ عامر الشعيبي · Museum entrance](docs/entrance-ar.jpg)

هذه نسخة مستقلة من المتحف الأسري. افتح [المدخل العربي](index.html) أو [المدخل الإنجليزي](en.html) بعد فكّ الضغط. أبقِ الملفات والمجلّدات معًا. يمكن زيارة القاعات وقراءة النصوص والاستماع إلى التسجيل دون اتصال. تتطلب روابط الكتب والمقالات الخارجية اتصالًا بالإنترنت.

- [شاهد الرحلة](voyage.html) في ستة مشاهد. ابدأ من وادي بني خالد، وراقب الأفق، وتوقّف عند سؤال أسرةٍ غاب عنها مُعيلها. يمكنك إيقاف العرض أو التنقّل بين المشاهد مباشرة.
- تبدأ الزيارة في صمت. في [الجولة المسموعة](tour.html) اختر العربية أو الإنجليزية للسرد، ثم بدّل لغة القراءة دون إيقاف التسجيل. يتوافر النص كاملًا في اللغتين. صوتا الدليل اصطناعيّان معاصران.
- في [قاعة الوثائق](documents.html) قارن الاسم المطبوع برواية الأسرة، وافحص كلمة WETI في صورتين من مصدرين مختلفين، ثم اقرأ سطرًا من جواب الشيخ. في [قاعة الصور](gallery.html) تنقّل بالسحب أو بمفتاحَي السهمين.
- تضم [قاعة التسجيلات](recordings.html) إحالات إلى سبعة أناشيد من قناة الديوان مع صفحاتها. تتطلب المشاهدة اتصالًا بالإنترنت. لا يتصل مشغّل يوتيوب بالقناة إلا عندما تطلب فتحه.
- جرّب في [البحث](search.html) كلمات مثل «الغنم» و«أسرة الغائب» و«ويته». للعودة إلى محطتك افتح المدخل من جديد. يمكنك مسح المحطة المحفوظة باختيار علامة الإغلاق بجوارها.

يستلهم [شعار المتحف](credits.html#museum-emblem) حرف العين من اسم «عامر». في فراغه شراع وعلى انحناءته بدن سفينة. تمتدّ هذه الهوية إلى أيقونة المتصفح وشاشة الهاتف وبطاقتَي المشاركة.

ترد الأسانيد في القاعات و[المراجع](references.html) و[سجل الحقوق](credits.html). اللوحة البحرية رسم معاصر تخيّلي. الصور الحديثة للمكان، والخريطة اللاحقة لوفاة الشيخ شواهد على جغرافيته. لا يُستنتج منها وجه الشيخ أو بيته أو الطريق الذي سلكه. حُفظ نص النسب كما أقرّته الأسرة، وتبقى عناوين الفهرس مختارات فقط.

## Visiting

Extract the archive with its folder structure intact. Open [en.html](en.html) or [index.html](index.html). A local web server is optional. The HTML, scripts, fonts, images and sound files travel together. External sources, library scans and recordings on other sites need internet access.

- Follow the five chapters or choose [one of three trails](en-paths.html). Use the range control in chapter two to move across the panorama. A trail remembers your last selected stop in this browser when local storage is available.
- In the [photography gallery](en-gallery.html), swipe horizontally or use the left and right arrow keys to turn to the next wall. Open the frame to examine its details. The all-photographs link reaches the flat index.
- [Watch the journey](en-voyage.html) in six scenes. The sea is an artistic interpretation. Pause any frame, step through the scenes or follow an object into its source. The text is available without a graphics processor.
- In the [audio tour](en-tour.html), pick a passage or a narration language. The reading language is independent. Switching voices keeps your relative position within the current passage. Both contemporary guides are synthetic. You can use the mixer to add music or the sounds of the coast and the grove.
- The [recordings room](en-recordings.html) pairs seven performances published by the Diwan channel with their entries in the printed book. The external player is optional. Use the source links if embedding is unavailable.
- In the [documents room](en-documents.html), compare the printed name with the family account, inspect the town name in a book and a survey, and read a line from the printed answer.
- Open [the survey](en-pemba.html), choose WETI and inspect the label. Drag or use the arrow keys to pan, pinch or use + and − to zoom, and press Home to fit. Escape closes a viewer. The two maps below the reader show the town at different scales.
- [Museum search](en-search.html) accepts both languages. The Arabic poem excerpts are accompanied by interpretive English notes. The legal index includes an editorial reading of the sheep case alongside links to the Arabic printed pages. The museum does not offer legal advice.

## The museum emblem

The [identity note](en-credits.html#museum-emblem) explains how the letter ʿayn, a sail and the curve of a hull recall the two shores. The mark was drawn for the museum. The earlier rosette still decorates its mount. Browser tabs use an optically simplified drawing. The contemporary artwork and phone icon are distinct from the original collection in `assets/`.

The [gold](exhibit/brand/mark.svg) and [ink](exhibit/brand/ink.svg) masters are standalone SVGs. Link previews have separate [Arabic](exhibit/brand/share-ar.jpg) and [English](exhibit/brand/share-en.jpg) cards. A sign-in wall can prevent external services from reading these cards. The launch language, icon and three shortcuts are described by the two web app manifests. The browser decides which of these features to present. No service worker or offline cache is installed.

## Architecture and maintenance

The checked-in site is ready to serve at the existing GitHub Pages project path. The build has no package dependencies. Node.js is needed only for regeneration and the drift check. Python runs the static checks. From the repository root run

```sh
node tools/build.mjs
node tools/build.mjs --check
python tools/check-site.py
python -m http.server 8000 --bind 127.0.0.1
```

The optional browser suite uses Python Playwright with the Chrome channel installed. Supply a local axe-core script to include automated accessibility checks.

```sh
python tools/browser_test.py
python tools/identity_test.py
python tools/browser_test.py --axe path/to/axe.min.js --shots path/to/output
python tools/experience_test.py --engine chrome
python tools/experience_test.py --engine firefox
python tools/experience_test.py --engine webkit
```

The last two commands require Playwright’s corresponding browser builds. Both test programs serve a temporary loopback site. The experience suite substitutes a local page for the third-party video frame. See the [visitor review guide](docs/visitor-review.md) for human checks.

| Source | Responsibility |
| --- | --- |
| `exhibit/catalogue.js` | Family text, Arabic excerpts, photographic metadata, rights, focal points, selected titles, questions and external URLs |
| `exhibit/story.js` | Chapter pairs ordered English then Arabic, source labels, guide texts and the cue times for each voice |
| `exhibit/views.js` | Bilingual HTML shared by the static generator and the browser |
| `exhibit/gallery.js` and `exhibit/rooms.css` | A perspective room of twelve walls, full-frame prints, keyboard and touch controls |
| `exhibit/visit.js` | Navigation, history, bilingual search, optional storage, image inspection and chapter interactions |
| `exhibit/identity.js` and `exhibit/museum.css` | Arabic monogram, star, rosette, chapter drawings, type, motion, layout and print treatment |
| `tools/identity.mjs` | Vector exports, application manifests and bilingual link metadata |
| `tools/render_brand.py` | Optional browser export of device-sized PNGs, multi-resolution ICO and share cards |
| `tools/identity_test.py` | Launch language, shortcut resolution, icon sizes, mask geometry and home links |
| `exhibit/collection.js` | Printed excerpts, paired map details, the sheep case, verses, dates, channel references and search terms |
| `exhibit/sound.js` | Persistent guide, opt-in music and ambient sound, independent captions and language switching |
| `exhibit/voyage.js` | Six-scene film, optional WebGL sea, motion preferences, pause and replay |
| `exhibit/edition.css` | Responsive type, document and audio rooms, film controls and accessibility |
| `exhibit/objects/` | Two excerpts from the printed edition, English guide and two rendered ambient loops |
| `tools/soundscapes.py` | Optional synthesis of the ambient loops using NumPy, SciPy and ffmpeg |
| `tools/build.mjs` | Generates 24 routes in each language, favicon and sitemap |
| `tools/check-site.py` | Validates pages, local references, search targets, canonical URLs, site map and preservation manifest |
| `tools/browser_test.py` and `tools/experience_test.py` | Browser regression checks, touch, keyboard, media, source links, script-free navigation and optional axe-core checks |

To rebuild artwork after editing the monogram or the illustrated entrance, run `node tools/build.mjs`, `python tools/render_brand.py`, then `python tools/identity_test.py`. The ordinary build remains dependency-free and reuses the checked-in binary artwork. For another deployment path, adjust the canonical base and the path used for the two manifests’ shared `id`.

Edit the sources above and regenerate. The two-language page names and alternate links come from one route table. Keep exact quotations, date uncertainty, credits and conditions of reuse with their objects. The preservation manifest covers the 68 original assets including fonts, licences and maps. Text line endings are normalised for cross-platform verification. Never regenerate a preservation hash to silence a failed check without verifying its source.

The legacy site is preserved by commit `8bee047`. The documentation for earlier releases describes those versions. See [curatorial and technical notes](EXHIBITION.md) for design references, the historical review and release limits. The archive is an independent family project. No affiliation with the museums named in the notes is implied.
