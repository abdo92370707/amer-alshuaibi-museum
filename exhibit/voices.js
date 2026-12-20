// Editorial titles and publication days in Muscat. Only the original channel streams the audio.
const familyFilms=[
 ["qmVTz-EZsoQ","2023-09-06",904,["A programme on his life","حلقة خاصة عن حياته"],0],
 ["7XQrm-bAK58","2021-04-23",480,["A short biography","نبذة عن سيرته"],0],
 ["z-85W6Inzu8","2026-08-15",236,["A tale of hospitality as told on the channel","حكاية الضيافة في رواية القناة"],0],
 ["enQ-8hg4Fbg","2020-12-09",44,["Nāḥiyat Muṭawwaʿ","ناحية المطوّع"],0],
 ["_QzGLRtiQdg","2021-02-13",46,["A greeting to the family home","سلام الله على دار الأهل"],0],
 ["TARqSl3Xu9w","2021-01-16",140,["The spider’s house","مقصب بيت العنكبوت"],140],
 ["nfSIPYtsTuA","2021-08-12",137,["Moses and al-Khidr","مقصب موسى والخضر"],142],
 ["Srb0EMbTpqc","2021-08-20",115,["Maqsab al-Jadi","مقصب الجدي"],158],
 ["tsGE69D2KEA","2020-12-08",232,["Alms","نشيد الزكاة"],58],
 ["J1j0UuPSqto","2020-12-09",616,["Praise for the Companions","عزوة الصحابة"],133],
 ["139HUfIUp70","2020-12-09",50,["Late afternoon","قصيدة وقت العصر"],172],
 ["JiM1Y9iZxIA","2025-05-30",165,["The secrets of sinners","خفايا المذنبين"],0],
 ["_xmFGqT02ko","2021-01-28",96,["Reproach","مقصب العتب"],0]
].map(([id,published,seconds,title,page],i)=>({id,published,seconds,title,page,slug:'voice'+(i+1)}));
const channelURL='https://www.youtube.com/channel/UCjmd4jC5ef1vOqX9_Y03i-w';
const familySourceURL='https://shabiba.com/article/id/82373';
const teacherAccount='https://shuoon.om/?p=105596';
const historyBook=page=>'https://pdf.ibadi.net/1299/00.pdf#page='+page;
const teacherEntry='https://pdf.ibadi.net/1699/02.pdf#page=60';
const judgesEntry='https://pdf.ibadi.net/1699/02.pdf#page=30';
