// Line drawings for the five chapters. Strokes inherit the visitor's contrast palette.
const drawings = [
  '<path d="M1 34 13 18l4 5L28 8l16 22 5-6 12 10M7 34l7-10 3 4 8-11-4 12 10-13-3 10 5-5 8 13M35 18l11 16m4-6 5 6M3 37h25m6 0h22M10 40h8m6 0h21"/><circle cx="45" cy="12" r="5"/>',
  '<path d="M3 31q23 6 52-1l-5 7H13Zm26-1 3-23M13 26 41 3M16 25Q24 23 41 6L40 29Q31 24 16 25Zm-5 3 13-8-5 9Zm32-4 10-7-3 10-7 2Zm-1 4 9-13M2 40q4-2 8 0t8 0 8 0 8 0 8 0 8 0 8 0"/>',
  '<path d="M30 8v28m-10 4h20m-17-1 4-4h6l4 4M6 16q6-5 12-3t12-2q6 4 12 2t12 3M13 14 4 29h18zm34 0-9 15h18zM4 29q9 12 18 0m16 0q9 12 18 0M30 1l-3 5 3 3 3-3zM13 15v14m34-14v14"/>',
  '<path d="M16 41Q26 21 50 5M22 31q-1-14 11-21l-1 5 6-8q7-4 18-5l-5 12-9 3h7l-6 6-12 2 7 1q-4 5-16 5M7 30h8m-7 0v4l-3 2v5h12v-5l-3-2v-4M23 40q4-4 10-1t10-1 10 1"/>',
  '<path d="M30 12Q20 4 7 7v28q13-2 23 5 10-7 23-5V7q-13-3-23 5v28M6 11H2v28q13-3 25 2m27-30h4v28q-13-3-25 2M11 13q7-1 15 3m-15 2q7-1 15 3m-15 2q7-1 15 3m-15 2q7-1 15 3m23-18q-7-1-15 3m15 2q-7-1-15 3m15 2q-7-1-15 3m15 2q-7-1-15 3"/>'
];
const illustration=i=>`<svg class="etch" viewBox="0 0 60 44" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">${drawings[i]}</svg>`;
const marks={
 arch:'<path d="M2 21h20M4 20V5h16v15M7 20v-7q0-3 5-6 5 3 5 6v7M4 3h16M5 13h3m8 0h3"/>',
 compass:'<circle cx="12" cy="12" r="9.5"/><path d="m16.5 6-2.6 7.6L7 18l3-8z"/>',
 turnL:'<path d="M18 18v-5q0-4-4-4H5m4-4L5 9l4 4"/>',
 turnR:'<path d="M6 18v-5q0-4 4-4h9m-4-4 4 4-4 4"/>',
 up:'<path d="m6 14 6-6 6 6"/>',down:'<path d="m6 10 6 6 6-6"/>',
 save:'<path d="M6 3h12v18l-6-4-6 4z"/>',
 share:'<path d="M12 15V3m-4 4 4-4 4 4M5 11H3v10h18V11h-2"/>',
 arrow:'<path d="M2 12h20m-7-7 7 7-7 7"/>',
 back:'<path d="M22 12H2m7-7-7 7 7 7"/>',
 ext:'<path d="M5 19 19 5M6 5h13v13"/>',
 play:'<path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.7"/><path d="m16 16 6 6"/>',
 plus:'<path d="M3 12h18M12 3v18"/>',minus:'<path d="M3 12h18"/>',
 fit:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
 cross:'<path d="M4 4l16 16m0-16L4 20"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-11v1"/>',
 globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.8" ry="10"/><path d="M2 12h20"/>',
 guide:'<path d="M3 17v-5a9 9 0 0 1 18 0v5M3 14h4v7H5q-2 0-2-2zm18 0h-4v7h2q2 0 2-2z"/>',
 film:'<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m10 9 5 3-5 3Z" fill="currentColor"/><path d="M6 4v16M18 4v16"/>',
 rewind:'<path d="M4 5v6h6M4 11a8.2 8.2 0 1 1 2 7"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16H3V3h13v1"/>',
 star:'<path fill="currentColor" stroke="none" d="M12 0q1 11 12 12-11 1-12 12Q11 13 0 12 11 11 12 0"/>',
 audio:[5,12,19,9,16,11,4].map((h,i)=>`<path style="--i:${i}" d="M${i*3.6+1} ${12-h/2}v${h}"/>`).join('')
};
const icon=n=>`<svg class="ico ${n}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${marks[n]}</svg>`;
const seal=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none" stroke="#e6be7e" stroke-width="1.45" aria-hidden="true"><g transform="translate(40 40)">${Array.from({length:8},(_,i)=>`<g transform="rotate(${i*45})"><path d="M0-38 11-19 0-6-11-19Z M0-29 5-19 0-11-5-19Z"/><path d="m0-23 2 4-2 4-2-4z" fill="#e6be7e"/><path d="M-12-29-6-28M12-29 6-28"/></g>`).join('')}<circle r="3" fill="#e6be7e"/></g></svg>`;
// The first letter of عامر. The cut in its counter is a sail. Its lower
// curve describes a hull. Neither the Arabic letter nor the star is mirrored.
const emblem={
 letter:'M65 4C29 12 8 43 35 55C21 61 10 68 10 76C20 95 74 100 95 56C71 78 35 82 20 72C22 67 51 57 76 46L85 29L52 41Q46 23 65 4ZM31 40Q31 33 46 21L42 44Q31 45 31 40Z',
 star:'M68 9C69 17 72 20 79 21C72 22 69 25 68 33C67 25 64 22 57 21C64 20 67 17 68 9Z'
};
const museumMark=`<svg class="museumMark" xmlns="http://www.w3.org/2000/svg" viewBox="3 0 96 96" aria-hidden="true" focusable="false" fill="currentColor"><path fill-rule="evenodd" d="${emblem.letter}"/><path class="glint" d="${emblem.star}"/></svg>`;
const identityCopy={
 ar:{desc:'اكتشف سيرة الشيخ عامر بن سليمان بن خلفان الشعيبي في متحف الأسرة، من وادي بني خالد بعُمان إلى بيمبا بأرخبيل زنجبار.',short:'متحف الشعيبي',name:'متحف الشيخ عامر بن سليمان بن خلفان الشعيبي الرقمي',alt:'شعار متحف الشعيبي واسم الشيخ عامر بجوار لوحة بحرية معاصرة',actions:['شاهد الرحلة','الجولة المسموعة','قاعة الوثائق']},
 en:{desc:'Explore the family museum of Sheikh Amer Al Shuaibi, an Omani scholar, judge and poet whose story connects Wadi Bani Khalid with Pemba in the Zanzibar archipelago.',short:'Al Shuaibi',name:'Sheikh Amer bin Sulaiman bin Khalfan Al Shuaibi Digital Museum',alt:'Al Shuaibi Digital Museum, the Sheikh’s name and a contemporary painting of a dhow at sea',actions:['Watch the journey','Audio tour','Documents']}
};
