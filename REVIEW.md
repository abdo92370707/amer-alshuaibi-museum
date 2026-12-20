# بين ضفّتين · Between Two Shores

هذه نسخة المراجعة الثالثة لمتحف الشيخ عامر بن سليمان بن خلفان الشعيبي. بعد [تنزيل الفرع](https://github.com/abdo92370707/amer-alshuaibi-museum/archive/refs/heads/exhibition/two-shores.zip) وفكّ ضغطه، افتح `index.html` بالعربية أو `en.html` بالإنجليزية. التقطت الصور أدناه من واجهة المتحف.

Extract the review branch and open the Arabic or English entrance in a browser. Browse in silence, follow a five-chapter route, or begin with the film. The review branch is separate from the public museum.

## من حلفا إلى ويتة · The entrance

![المدخل العربي للمتحف وفصول الرحلة الخمسة](docs/entrance-ar.jpg)

![English entrance and chapter navigation](docs/entrance-en.jpg)

لوحة المدخل تخيّل فنّي معاصر أُنتج بمساعدة الذكاء الاصطناعي. تشرح علامة المعلومات طبيعتها. إذا توقّفت في أحد الفصول، يظهر رابط للعودة إليه في المدخل عند السماح بالتخزين المحلي.

## الشعار · The emblem

![حرف العين في اسم عامر والشراع في فراغه](docs/emblem.jpg)

رُسمت العين مع النجمة للمتحف الرقمي. تحتفظ الأيقونة الصغيرة بفراغ الحرف في المتصفح، ويستقرّ الرمز كاملًا داخل المساحة الوسطى عند قص أيقونة الهاتف.

The symbol reads in the same direction beside either wordmark. Select the header or footer identity to return to the entrance without interrupting the audio guide.

## وراء الأفق · Six scenes

![مشهد البحر المصمّم للعرض السينمائي. لا يحدّد طريقًا تاريخيًا](docs/cinematic.jpg)

The sea is a contemporary WebGL study. In the third scene, follow the four letters WETI from a harbour photograph into the documentary collection. Pause at any point or step through all six scenes using the controls. Sound is optional.

## سؤال إلى القاضي · Reading a printed answer

![العبارة في طبعة ٢٠١١ إلى جانب نقلها وشرحها](docs/documents.jpg)

ابحث عن «الأغنام» لقراءة سؤال أسرة الغائب. افتح سطر الجواب في قاعة الوثائق ثم قارن بصفحتَي الكتاب. يعرض المتحف شرحًا تحريريًا لمسألة تاريخية، والعبارة المصوّرة من طبعة ٢٠١١.

Searching for *sheep* takes the reader to question three. The notes distinguish the printed words, a transcription and an editorial interpretation. The original volume opens at the cited pages.

## اسم البلدة · WETI in two sources

![The lettering WETI enlarged on the Pemba survey](docs/survey.jpg)

Choose WETI in the crossing chapter. Move between the 1911–1912 survey and the 1909 book plate within the same viewer. The marker identifies a town. The exact court location and passage across the ocean remain open.

## قاعة الصور · Twelve walls

![The photography gallery with its direct index](docs/gallery.jpg)

Swipe on a phone or use the arrow keys. Open a print for the image, author and licence. The index below the gallery provides a direct path to every photograph.

## من البيت إلى الإنشاد · Verse and voice

![التسجيلات المنشورة في قناة الديوان وإحالاتها إلى الكتاب](docs/recordings.jpg)

في الفصل الرابع تتبّع نداء الريح في «نشيد المحبّين». تضمّ قاعة التسجيلات سبعة أناشيد أخرى من [قناة الديوان](https://www.youtube.com/@omany707) مع أرقام صفحاتها. تتّصل نافذة المشاهدة بيوتيوب بطلب الزائر. التاريخ المبين هو تاريخ نشر التسجيل في القناة.

![The fourth English passage and a contemporary photograph of Wete harbour](docs/listening.jpg)

Both guides are contemporary synthetic recordings. The six text passages and their spoken versions can be selected independently. The interface and reading direction can change while a voice continues. Test the optional music and place sounds with the mixer.

## على الهاتف · Phone layouts

| العربية | English | الجولة المسموعة |
| --- | --- | --- |
| ![المدخل العربي على الهاتف](docs/phone-ar.jpg) | ![English mobile entrance](docs/phone-en.jpg) | ![الجولة بالعربية في العرض الغامر](docs/phone-tour.jpg) |

The phone captures use a 390 × 844 CSS pixel viewport. They are browser simulations.

## What was checked

- Static checks cover 48 bilingual visitor pages, the redirect and the error page. The separate ownership verification file stays in the repository. All 68 original asset checks passed.
- Chrome, Firefox and WebKit automated runs covered voice changes while playing and paused, all five chapter links during narration, 24 touch layouts per engine, search ranking, the document viewer, the optional video frame, motion preferences, focus restoration, no WebGL and no JavaScript. The interaction tests isolate external players. A separate network check played the opening seconds of *Song of the Sea* in the embedded channel player.
- All 48 pages were checked in Chrome at 320, 390, 768 and 1440 CSS pixels. A further route test covered 820 and 1024. No page-level horizontal overflow was found. The selected axe-core A and AA rules returned no confirmed violations at 390 and 1440. Automated results cannot establish accessibility conformance.
- The Chrome checks exercised local HTTP and extracted-file playback. Local assets are sufficient for the guide, photographs, captions and text. The readings, external catalogues and recordings hosted elsewhere depend on network availability and service policies.
- Chrome read the two manifests, the launch language and three shortcuts in both deployment paths. The saved-site icon was measured against the circular mask area. A physical home-screen installation was not performed.
- [Visitor review](docs/visitor-review.md) describes the proposed human sessions, including local pronunciation, specialist reading of the legal answer, screen readers and physical devices. No human sessions or specialist approvals are claimed.

See the [installation and test instructions](README.md) and [curatorial notes](EXHIBITION.md) for the sources, limits and production credits.
