# بين ضفّتين · Between Two Shores

النسخة الرابعة لمتحف الشيخ عامر بن سليمان بن خلفان الشعيبي. بعد [تنزيل الفرع](https://github.com/abdo92370707/amer-alshuaibi-museum/archive/refs/heads/exhibition/two-shores.zip) وفكّ ضغطه، افتح `index.html` بالعربية أو `en.html` بالإنجليزية. الصور أدناه لقطات من الواجهة.

Extract the review branch and open the Arabic or English entrance in a browser. External libraries and performances still require access to their publishers. The family museum’s public site is separate.

## عند المدخل · Two entrances

![مدخل الشيخ عامر الشعيبي بالعربية وفي أسفله الفصول الخمسة](docs/entrance-ar.jpg)

![English entrance with links to the guide, film and hall](docs/entrance-en.jpg)

لوحة المدخل تخيّل معاصر. في حرف العين شراع وبدن سفينة. تقود علامة المعلومات إلى وصف العمل. تبدأ الزيارة في صمت.

## تحت العقود · House of Memory

![دار الذاكرة قبل بدء الجولة بين اللوحات والخزانتين](docs/hall.jpg)

يستطيع الزائر أن يختار محطة أو يستدير ويتحرّك في القاعة. تعرض الصور الثابتة البطاقات والروابط نفسها. استُلهم تصميم المكان من عمارة عُمان وزنجبار ولا يمثّل مبنًى من حياة الشيخ.

## ضوء المحيط · The passage

![غيّر قوّة الريح ثم اختر مشهدًا ضوئيًا آخر](docs/cinematic.jpg)

![The same water in the moonlight study](docs/lighting.jpg)

The 82-second film moves from the valley to the eastern shore of Oman, the ocean and Pemba. Wind and lighting are adjustable in the WebGL study. The third scene links the letters WETI with the survey sheet. The fourth links a question to an actual printed line. The film gives no invented sailing itinerary.

## بين خريطتين · One island on two maps

![فاصل متحرّك بين فهرس أوراق المسح ورسم الساحل الحديث](docs/coast.jpg)

حرّك الفاصل، واختر ويتة أو فوندو أو ميسالي أو تشاكي تشاكي. قارن الاسم على الورقة بالموضع في الرسم الحديث. يشرح [سجلّ المحاذاة](docs/cartography.md) سبب عدم استخدام هذا العرض لقياس تغيّر الساحل.

## سؤال المشتري · A case and its evidence

![سؤال المشتري بعد اختيار الوكيل الثقة](docs/judgement.jpg)

![المقتطف المطبوع من جواب المسألة الثالثة في قاعة الوثائق](docs/documents.jpg)

Consider who should receive the price of the sheep. Try all three circumstances, then distinguish the editorial reading from the phrase in the 2011 edition. The scale is a contemporary illustration.

## من جمع الأبيات؟ · A story passed down

![باب رمزي يفتح على صورة حديثة للوادي ورواية عودة الشيخ](docs/family.jpg)

ترد حكاية الباب في مقدّمة المحقّق ضمن ما تداوله الناس. وتقدّم الصفحة ٥٦ شهادةً من نوع آخر كتبها حفيد الشيخ عن تتبّع الشعر وجمعه. تعرض القاعة النسب والأخبار المنشورة والقصائد المتبادلة وتسجيلات من قناة الديوان.

## على طاولة القراءة · Poems and replies

![The bilingual reading desk open at the grandson’s preface](docs/library.jpg)

![نص الأسرة إلى جوار قراءة كلمة ورثمين](docs/reading.jpg)

The desk pairs a bilingual index with direct references to scans. Compare two PDFs from your own device or open a source at the external library. In the poetry room, select a word in the Kaws verse and compare three settings of the lines in the same edition. Source records can be saved, organised and exported.

## أصوات الزيارة · Listening

![الجولة المسموعة بلغتيها مع ست محطات متزامنة](docs/listening.jpg)

![Poetry performances from the Diwan channel](docs/recordings.jpg)

الدليلان اصطناعيان معاصران. يمكنك الاستماع إلى الدليل العربي وأنت تقرأ الإنجليزية، والعكس. أما التسجيلات التي نشرتها القناة فتُفتح عند الطلب. اختيار مشغّل خارجي يوقف صوت المتحف مؤقتًا.

## عند الغروب · Return

![العودة إلى وادي بني خالد مع نداء الكوس](docs/return.jpg)

The light over the 2023 photograph can be changed or the original opened for comparison. The Kaws lines and the channel recording of a different poem retain separate labels. Visitors can save the opening, create a visit for someone else or follow the verse into the Diwan.

## على الهاتف · Mobile views

| المدخل | القاعة | المسألة |
| --- | --- | --- |
| ![Arabic entrance](docs/phone-ar.jpg) | ![The first stop in the gallery](docs/phone-hall.jpg) | ![سؤال الأسرة](docs/phone-scales.jpg) |
| ![English entrance](docs/phone-en.jpg) | ![مشهد الليل](docs/phone-light.jpg) | ![القاعة الأخيرة](docs/phone-homecoming.jpg) |

## Review evidence

- [Installation, maintenance and test commands](README.md) cover the static build, preserved collection and browser scenarios. [Exhibition notes](EXHIBITION.md) identify the evidence, artistic work, tools and credits.
- The static check covers 60 exhibition pages, a redirect, a missing-page response, the verification file, the sitemap and 68 protected assets. The 488 search targets include individual sources and page references.
- The staged interface passed 24 scripted scenarios each in Chrome, Firefox and Playwright WebKit on Windows. These include script-free routes, disabled WebGL, delayed arrival, language switching, sound continuity, map and image controls, the case study, verse annotations, two reader documents, a shared trail, delayed search entry, expanded results, local fallback and citation exports. External video playback is isolated behind a test frame.
- The 60 visitor pages were checked at widths of 320, 390, 768 and 1440 CSS pixels. Automated axe-core checks at 390 and 1440 found no confirmed violations for the A and AA rule sets selected. An additional pass used larger text, higher contrast and low-data mode at 320, 390 and 1120. These checks cannot establish full accessibility conformance.
- The [field guide](docs/visitor-review.md) describes the outstanding physical-device, visitor, screen-reader and specialist sessions. The results above are laboratory checks. No human review, deployment approval or rights clearance for new material is implied.

## Entrance measurements

تخصّ هذه الأرقام صفحة المدخل وحدها. العمودان الأوّلان للزمن يصفان ظهور أكبر عنصر مرئي، والأخيران يصفان اكتمال حدث تحميل الصفحة. الأوقات بالثواني. قد تختلف النتائج على جهاز الزائر وفي الاستضافة الفعلية.

Median seconds across three cold visits per language and profile in local Chrome on Windows. LCP measures when the largest content element appears. The load event is separate. Neither measures a download of the entire exhibition.

| Emulation | Download (kB/s) | Latency (ms) | Arabic LCP | English LCP | Arabic load | English load |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Phone | 150 | 160 | 2.36 | 1.71 | 7.32 | 6.08 |
| Phone | 400 | 100 | 1.17 | 1.29 | 3.39 | 3.26 |
| Desktop | 1,750 | 30 | 0.42 | 0.40 | 0.99 | 0.91 |

The phone viewport was 390 × 844 CSS pixels with fourfold CPU throttling and a pixel ratio of 1.5. The desktop viewport was 1440 × 900 at normal CPU speed and pixel ratio 1. The loopback server used uncompressed responses, a disabled browser cache and decimal kB. The entrance fetched no audio, reader, search index or 3D module in these visits. Reproduce the profiles with `python tools/entrance_test.py`.

The compiled bilingual index loads on opening search. The first twelve results appear together. Use the additional-results button to continue and Back to return to the expanded list. A before-and-after check of 59 queries in both languages retained the order of all 2,648 matching links across those tests. Query terms and personal files stay on the device.
