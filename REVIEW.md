# بين ضفّتين · Exhibition review

هذه لقطات فعلية من النسخة المخصّصة للمراجعة. افتح الملف `index.html` بعد فكّ الضغط لتجربة المتحف بالعربية، أو `en.html` للإنجليزية. لا تحتاج الزيارة المحلية إلى تثبيت برامج أو إدخال بيانات. يفتح المصدر الخارجي في نافذة منفصلة.

[Download the review branch](https://github.com/abdo92370707/amer-alshuaibi-museum/archive/refs/heads/exhibition/two-shores.zip), extract it, and open `en.html` or `index.html` in a browser. The captures below show the interface during the Chrome review. The preview branch is separate from the public museum.

## الدخول · The entrance

![المدخل العربي للمتحف](docs/entrance-ar.jpg)

![English entrance and the five illustrated chapter links](docs/entrance-en.jpg)

The seascape is a contemporary AI-generated painting. Open the information icon to read the artwork note. The museum starts silent. Select the waveform to mix music and simulated waves.

## قاعة الصور · A walk around the gallery

![The twelve-wall photography gallery](docs/gallery.jpg)

Start at the foot of the mountain. Turn through the photographs with the arrow keys, or swipe on a phone. Open a print to reach its detail, author and licence. The accessible index begins below the room.

## الجولة · Listening to the biography

![An English caption over the contemporary view of Wete harbour](docs/listening.jpg)

The original Arabic guide plays in six passages. Choose the fourth passage and expand the view. When you return to the transcript or switch languages, the recording continues.

## الوثيقة · Reading Wete

![The lettering WETI enlarged on the Pemba survey](docs/survey.jpg)

Open the Pemba survey in Collections and choose WETI. Compare the town with the modern atlas below the reader. The two representations have different scales. The survey postdates the Sheikh.

## على الهاتف · Phone layouts

| العربية | English | Audio tour |
| --- | --- | --- |
| ![المدخل العربي على الهاتف](docs/phone-ar.jpg) | ![English entrance on a phone](docs/phone-en.jpg) | ![Listening mode on a phone](docs/phone-tour.jpg) |

The phone captures use a 390 × 844 viewport. For installation, tests and editorial guidance see [README](README.md) and the [curatorial notes](EXHIBITION.md).

## Verification · 14 December 2026

- All 42 language-specific visitor pages were checked for horizontal overflow and correct reading direction at 320, 390, 820, 1024 and 1440 CSS pixels. A touch-enabled Chrome run also tested navigation, language switching, panning and zoom with storage blocked.
- The browser suite exercised the Arabic narration, optional waves, music continuity, immersive controls, chapter return, both gallery directions, map magnification, focus restoration, search and native history. The music and narration checks passed from a local HTTP server and from the extracted-file layout. A script-disabled run followed an ordinary entry link by keyboard.
- Chrome 159 and axe-core found no violations in the selected WCAG A and AA rules across 18 representative pages. Automated tests cannot establish full conformance. Physical iOS and Android devices, Safari, Firefox and assistive-technology sessions still merit review before production.
- In the simulated Arabic mobile entry test the browser reported about 476 KB of decoded resources, including local fonts. Audio and the full survey were deferred. The byte count is local. It does not measure network speed or a Lighthouse score.
- Static validation covered 44 HTML pages (42 visitor pages, a redirect and the error page), 1,938 local references, 234 fragments and 184 search targets. A separate Google verification file is retained. The 68 original asset checks passed. External collections can change their URLs or paging independently of this site.
