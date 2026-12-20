// A new bilingual reading of the family museum. Citations are keys in catalogue.urls.
const journey = [
 {label:['Origins','الجذور'],title:['In the palm groves of Oman','بين نخيل عُمان'],date:['Halfa, Oman  ·  c. 1844','حلفا، عُمان  ·  نحو ١٨٤٤م'],photo:2,
 text:['A strip of white houses lies between the palms and the mountain. This is Wadi Bani Khalid today. In one of the villages of this valley, Halfa, Amer bin Sulaiman bin Khalfan Al Shuaibi was born around 1844.','بين النخيل وسفح الجبل تصطفّ بيوت بيضاء. هكذا يبدو وادي بني خالد اليوم. وفي حلفا، إحدى قرى هذا الوادي، وُلد عامر بن سليمان بن خلفان الشعيبي نحو عام ١٨٤٤م.'],
 more:['His name appears in another man’s biography. The entry for Sheikh Abdullah bin Said bin Isa al-Sami in the Dictionary of Omani Judges lists Amer among his students. He studied Arabic and the religious sciences. The entry leaves the date and place of their lessons open.','نجد اسمه في سيرة رجل آخر. ففي ترجمة الشيخ عبد الله بن سعيد بن عيسى السَمَي في «معجم القضاة العمانيين» يَرِد عامر بين تلامذته. درس العربية والعلوم الشرعية، ولا تعيّن الترجمة زمان الدرس أو مكانه.'],
 note:['The photograph shows the valley. The location of his childhood home is unknown.','الصورة للوادي، ولم تُحدَّد دار نشأته.'],sources:['atheer','lexicon'],link:'genealogy',cta:['Read the family lineage','اقرأ رواية النسب']},
 {label:['The Crossing','عبر المحيط'],title:['Two shores, one life','بين ضفّتين'],date:['Indian Ocean  ·  19th century','المحيط الهندي  ·  القرن التاسع عشر'],photo:8,
 text:['In Wete harbour the masts stand out against the water. On this side of the Indian Ocean, the name Zanzibar takes on two meanings in Amer’s story. It names the islands off East Africa and the sultanate in which he served.','في ميناء ويتة تبرز صواري المراكب على صفحة الماء. على هذه الضفّة من المحيط الهندي يحمل اسم زنجبار معنيين في سيرة عامر، فهو اسم الأرخبيل قبالة شرق أفريقيا واسم السلطنة التي تولّى فيها القضاء.'],
 more:['Muhammad bin Hamad al-Araimi’s account records three journeys to Africa. Their precise courses and ports of call are unknown. One place we can locate is Wete, on the western side of Pemba, the island north of Unguja.','يذكر محمد بن حمد العريمي أن الشيخ سافر إلى أفريقيا ثلاث مرات. لا تحدّد المصادر موانئه ولا الطريق الذي سلكه. لكننا نستطيع أن نجد ويتة على الساحل الغربي لجزيرة بيمبا، شمال أونغوجا.'],
 note:['The boats in this 2010 photograph belong to the present-day view of the harbour.','التقطت صورة المراكب في ميناء ويتة عام ٢٠١٠م.'],sources:['atheer','islands'],link:'atlas',cta:['Explore the atlas','استكشف الأطلس']},
 {label:['The Judge','القاضي'],title:['A question for the judge','سؤال إلى القاضي'],date:['Wete district  ·  Pemba','أعمال ويتة  ·  بيمبا'],photo:11,
 text:['A man is missing. His dependants petition the judge for support. An agent sells some sheep, fearing they will be lost, to provide for the family. Whom should the buyer pay to discharge the debt?','غاب رجل وترك مالًا وعيالًا. طلب عيالُه النفقة من الحاكم. وخشي الوكيل أن تضيع أغنامه فباعها لينفق عليهم. لمن يدفع المشتري الثمن حتى تبرأ ذمّته؟'],
 more:['This question survives among seventeen attributed to Sheikh Amer in a printed appendix. During the reign of Sultan Hamad bin Thuwaini he served as a judge in Kishkash, in the district of Wete. The sources vary in their spelling of the place.','ورد هذا السؤال ضمن سبع عشرة مسألة حُفظت أجوبتها المنسوبة إلى الشيخ عامر في ملحق مطبوع. وقد تولّى القضاء في كشكاش من أعمال ويتة في عهد السلطان حمد بن ثويني. واختلفت المصادر في رسم اسم الموضع.'],
 note:['Wete market today. The sources do not locate his court precisely or place this case here.','هذه سوق ويتة المعاصرة. لم تُعيّن المصادر موضع مجلس القضاء أو مكان هذه المسألة.'],sources:['nizwa','atheer','agency'],link:'jurisprudence',cta:['Read the case in Legal writings','المسألة في قاعة القضاء والفقه']},
 {label:['The Poet','الشاعر'],title:['A message on the wind','سلامٌ مع الريح'],date:['Omani vernacular poetry','الشعر الشعبي العُماني'],photo:9,
 text:['In the Song of the Lovers, the poet calls on the Kaws wind to blow from Al Ashkharah. If it finds the beloved asleep, it should call out. A place on the Omani coast becomes the beginning of a message.','في «نشيد المحبين» ينادي الشاعر ريح الكوس لتهبّ من الأشخرة، ويسألها أن تنادي المحبّين إن وجدتهم نيامًا. من اسم موضع على ساحل عُمان تبدأ الرسالة.'],
 more:['Known as al-Mutawwa, Amer composed verse rooted in Omani performance traditions, including razha, al-azi and nashdan. The printed Diwan carries these words to a reader far from the occasion of their singing.','عُرف عامر بلقب المطوّع، وارتبط شعره بفنون الرزحة والعازي والنشدان. وفي صفحات الديوان يجد القارئ كلمات انتقلت إليه من مجالس الإنشاد.'],
 note:['Vumawimbi Beach, Pemba. The image accompanies the reading. The poem names Al Ashkharah in Oman.','شاطئ فوماويمبي في بيمبا يرافق القراءة. أمّا الأشخرة المذكورة في البيت ففي عُمان.'],sources:['nizwa','atheer'],link:'poetry',cta:['Read the Diwan','تصفّح الديوان']},
 {label:['Legacy','الأثر'],title:['A note in the margin','تقييد على الهامش'],date:['East Africa  ·  1908','شرق أفريقيا  ·  ١٩٠٨م'],photo:3,
 text:['A handwritten note preserves news of the Sheikh’s death in East Africa. The family museum follows the evidence for July 1908. The Dictionary of Omani Judges gives 1908 among his teacher’s pupils and 1909 in Amer’s own entry.','حفظ تقييد بخط اليد خبر وفاة الشيخ في شرق أفريقيا. ويرجّح المتحف يوليو ١٩٠٨م. يذكر «معجم القضاة العمانيين» سنة ١٩٠٨م بين تلامذة السَمَي، وترد سنة ١٩٠٩م في ترجمة عامر نفسه.'],
 more:['In Muscat, a bibliographic record lists an 84-page Diwan in 1982. In 2009 a 172-page edition appeared, edited and corrected by Muhammad bin Hamad al-Masruri. The catalogues differ over the numbering of the editions.','في مسقط تسجّل «بيبليوغرافيا الإباضية» ديوانًا في ٨٤ صفحة سنة ١٩٨٢م. وفي عام ٢٠٠٩م صدر الديوان في ١٧٢ صفحة بتحقيق وتصحيح محمد بن حمد المسروري. وتختلف الفهارس في ترتيب الطبعات.'],
 note:['The manuscript image is published within the Atheer article. The museum holds a reference to it.','نشر موقع أثير صورة التقييد ضمن المقال، ويحتفظ المتحف بإحالة إليها.'],sources:['atheer','nizwa','bib','college','sqcc'],link:'archive',cta:['Explore the collections','استكشف المجموعات']}
];
const scriptEn = [
 'From the village of Halfa in Wadi Bani Khalid to Kishkash in East Africa, Sheikh Amer bin Sulaiman bin Khalfan Al Shuaibi brought together Islamic jurisprudence, judicial service and Omani vernacular poetry.',
 'Born in Halfa in Wadi Bani Khalid, he received his early education in Oman. Halfa is in the Governorate of North Al Sharqiyah in the Sultanate of Oman.',
 'He studied under Sheikh Abdullah bin Said bin Isa al-Sami and pursued the religious sciences and Arabic language.',
 'He served as a judge in Kishkash in the district of Wete during the reign of Sultan Hamad bin Thuwaini and was in contact with scholars and judges.',
 'He died in East Africa. His poems and legal answers live on in memory and in later studies.',
 'The Ministry of Heritage and Culture in Muscat published the Diwan of Sheikh Amer bin Sulaiman Al Shuaibi in 172 pages, edited and corrected by Muhammad bin Hamad al-Masruri.'
];
const guideTitles=[['Two shores','بين ضفّتين'],['Halfa','حلفا'],['His teacher','شيخه'],['The judge','القاضي'],['His passing','وفاته'],['The Diwan','الديوان']];
const cueTimes=[0,14.9,27.6,36.2,48.7,55.4];
const guideTracks={
 ar:{src:'assets/audio/biography-charon.mp3',times:cueTimes,seconds:71.35,name:'Charon'},
 en:{src:'exhibit/objects/guide-en.mp3',times:[0,15.81,28.695,38.555,50.14,58.425],seconds:73.875,name:'Kokoro'}
};
const sources={
 atheer:['Al-Araimi in Atheer · 2025','العريمي في أثير · ٢٠٢٥'],lexicon:['Dictionary of Omani Judges · II','معجم القضاة العمانيين · ج٢'],
 nizwa:['Al-Umairi in Nizwa · 2026','العميري في نزوى · ٢٠٢٦'],agency:['Appendix V · p. 436','الملحق الخامس · ص ٤٣٦'],
 bib:['Ibadi Bibliography · p. 634','بيبليوغرافيا الإباضية · ص ٦٣٤'],college:['College of Sharia Sciences','مكتبة كلية العلوم الشرعية'],sqcc:['Sultan Qaboos Cultural Center','مركز السلطان قابوس الثقافي'],
 islands:['Zanzibar Planning Commission','لجنة التخطيط في زنجبار'],valley:['North Al Sharqiyah Governorate','محافظة شمال الشرقية'],family:['Family channel','قناة الديوان العائلية'],diwan:['Digitised Diwan','الديوان المصوّر'],
 map:['British Library via Wikimedia Commons','المكتبة البريطانية عبر ويكيميديا كومنز'],plate:['Plate on Wikimedia Commons','الصفحة في ويكيميديا كومنز'],smithsonian:['Smithsonian Libraries','مكتبات سميثسونيان']
};
catalogue.urls.agency=catalogue.questions[2].url;
