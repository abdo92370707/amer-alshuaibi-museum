# Pemba comparison

The [comparison room](../en-coast.html) uses a common 2496 × 4473 canvas for [the historical scan](../assets/maps/pemba.webp) and [the comparison drawing](../exhibit/objects/pemba-coast.svg). Only the modern coordinates were transformed. The [alignment record](pemba.json) preserves the original hash, the 13 control points, matrix, source identifiers and label positions. Each layer can be viewed independently at the same magnification.

| Label as read | In the archive image x, y | GeoNames | Modern x, y |
|---|---|---|---|
| WETI | 1305, 2152 | [Wete](https://www.geonames.org/148842/wete.html) | 1319, 2136 |
| FUNDU | 973, 2132 | [Fundo Island](https://www.geonames.org/159984/fundo-island.html) | 984, 2113 |
| Misale | 810, 2930 | [Mesali Island](https://www.geonames.org/154140/mesali-island.html) | 798, 2909 |
| CHAKI …HAKI | 1532, 2916 | [Chake Chake](https://www.geonames.org/160677/chake-chake.html) | 1485, 2928 |

The first pair marks the text printed or written on the chart. The second pair marks a representative location within the corresponding modern land polygon. Differences between these positions are intentional. An initial C in the second word of Chaki Chaki is obscured by the sheet boundary. Both GeoNames and [Getty TGN](https://www.getty.edu/vow/TGNFullDisplay?english=N&find=&nation=Tanzania&place=&prev_page=1&subjectid=1094568) record this spelling.

## Sources and fit

[British Library WOOS/10/1](https://commons.wikimedia.org/wiki/File:Survey_of_Pemba_Island,_Zanzibar_Protectorate._Diagram_of_Pemba_Island_(WOOS-10-1).jpg) is a manuscript index to a survey dated 1911–12. Its blue lines bound more detailed field sheets in WOOS/10/3. Its coverage metadata describes the area of interest, not the geographic corners of the whole archival scan. The [survey room](../en-pemba.html) gives the catalogue reference and terms of reuse.

The [USGS Global Islands data](https://www.arcgis.com/home/item.html?id=6225f763b397489887ea3c9b99d1d283) provide the comparison land outlines. They were derived from 2014 Landsat imagery. The 20 selected rings are from the [BigIslands and SmallIslands layers](https://services.arcgis.com/v01gqwM5QqNysAAi/ArcGIS/rest/services/Global_Islands/FeatureServer), filtered to linework attributed directly to USGS, Sayre et al. 2018. Non-USGS records were omitted. The [data authors' account](https://www.aag.org/wp-content/uploads/2021/12/A_New_Map_of_Global_Islands_lo-1.pdf) identifies the island polygons as public domain. See also the [original article](https://doi.org/10.1080/1755876X.2018.1529714). GeoNames point data are from [the Tanzania download](https://download.geonames.org/export/dump/TZ.zip) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The geometric transformation and the map styling are contemporary.

The fit uses thirteen manually chosen corresponding capes and island extremes, without using the towns as control points. The least-squares affine transform of the modern vector gives an internal RMS residual of 4.78 px on those controls. This does not measure historical survey accuracy. The comparison can identify place names and geographical context. Differences may reflect scale or drawing technique. Shoreline change, a voyage, a household, a court or a landing point cannot be inferred from this comparison.

For the older 450 × 535 overview, the coordinates in the alignment record were recovered by matching all 158 Pemba-region vertices with [Natural Earth 1:10m Land](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/), release 5.1.1. That overview is too generalised for a local coastline comparison.


## A valley, a correspondent and a place in a poem

The [Oman locator](../exhibit/objects/sharqiyah.svg) keeps the coastline separate from the [three labelled locations](../en-atlas.html#places-in-verse). [Natural Earth Land, 1:10 million](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/) provided the clipped geography. The projection uses 390 SVG units per degree of latitude and 390 × cos(22.3°) units per degree of longitude, with its origin at 58.22° E, 23.03° N. Grid north is up.

The points were selected from the [GeoNames Oman download](https://download.geonames.org/export/dump/OM.zip), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The museum projected and labelled them. All three are reference locations.

| Place | Latitude, longitude | Evidence attached to the point |
| --- | --- | --- |
| [Halfa](https://www.geonames.org/289140/halfa.html) | 22.56129, 59.10782 | The Sheikh’s home village in Wadi Bani Khalid |
| [Bidiyah](https://www.geonames.org/11054690/bidiyah.html) | 22.44050, 58.79928 | The sender of the poem introduced on [p. 150](https://lib.ibadi.net/books/2443/p/150) |
| [Al Ashkharah](https://www.geonames.org/289359/al-ashkharah.html) | 21.84728, 59.57158 | The poet calls the wind from this coast on [p. 122](https://lib.ibadi.net/books/2443/p/122) |

The [2001 edition of Juhaynat al-Akhbar](https://pdf.ibadi.net/1299/00.pdf#page=342), including [p. 348](https://pdf.ibadi.net/1299/00.pdf#page=348), supplies other historical references to the region. The exhibition makes no claim that the poet departed from any mapped point.

## حدود المقارنة

قورنت أسماء فهرس المسح لعامَي ١٩١١ و١٩١٢ برسمٍ للساحل مستمدّ من مرئيات عام ٢٠١٤. حُفظت ورقة المسح كما هي وحُوّلت إحداثيات الرسم الحديث. المحاذاة تقريبية، وقد ينشأ اختلاف الخطوط من المقياس أو طريقة الرسم. ولا تعيّن هذه المقارنة موضع مجلس القضاء أو طريق السفر. وفي رسم شرق عُمان تدلّ حلفا على بلد النشأة، وبدية على مرسل القصيدة، والأشخرة على اسم ورد في الشعر.
