// Two Koh Phangan lodgings a friend recommended (sent 2026-12-11). Scores and prices are from comparison sites, not checked for her dates.
const card = o => `<article class="gd-lodge"><div class="gd-lodge-top"><h4>${o.n}</h4><span class="gd-price-pill">${o.p}</span></div><div class="gd-lodge-meta"><span class="gd-plat">${o.pl || "Google Maps"}</span><span>${o.s}</span></div><div class="gd-comp"><b>מה לא מושלם</b><span>${o.c}</span></div><ul class="gd-facts-l">${o.f.map(x => `<li>${x}</li>`).join("")}</ul><a class="file-link" href="${o.u}" target="_blank" rel="noopener noreferrer">${o.lt || "לפתוח ב־Google Maps"}</a>${o.g ? `<a class="file-link" href="${o.g}" target="_blank" rel="noopener noreferrer">לפתוח ב־Google Maps</a>` : ""}</article>`;
const L = [
  { n: "<bdi>The Ford Sunset Beach Resort</bdi> · הין קונג", p: "כ־150 ₪ ללילה בממוצע · בדצמבר כ־400", s: "ציון 8.2 · כ־430 ביקורות (Momondo)",
    c: "בביקורות חוזרת תלונה על המים החמים. באתר אחד כתוב שבונים בבניין הסמוך, ואולי יש רעש.",
    f: ["<b>מתי המחיר עולה:</b> בדצמבר, ובעיקר סביב חג המולד והשנה החדשה. לפי Kayak, בדצמבר הממוצע כ־400 ₪ ללילה, פי 2.5 מהרגיל. גם ביולי–אוגוסט, החופש הגדול באירופה, המחירים באי עולים מעט. בשאר השנה כ־150 ₪. את המחיר לפי חודש של המלון עצמו לא הצלחתי לבדוק, אז כדאי להכניס תאריכים בכפתורי ההשוואה", "אחלה חדרים, לובי משותף שכיף לשבת בו ומיקום מעולה, קרוב להכול ובמחיר משתלם", "על חוף הין קונג, בצד המערבי של האי", "בריכה ו־Wi-Fi בחינם"],
    u: "https://www.google.com/maps/search/?api=1&query=The+Ford+Sunset&query_place_id=ChIJYTTtvxH-VDARaL4Yp9XfjPQ" },
  { n: "<bdi>Malibu Beach Bungalows</bdi> · צ׳אלוקלום", p: "כ־120–200 ₪ ללילה", s: "ציון 7.8 · כ־640 ביקורות (Momondo, HotelsCombined)",
    c: "רחוק מהמרכז ומטונג סאלה, בצפון האי. הציון הכללי בינוני, אבל זוגות נתנו לו 9.0 ב־Booking. המחיר לפי אתרי השוואה ותלוי בתאריך.",
    f: ["<b>⚠️ לא במרכז:</b> כ־15 דק׳ בקטנוע מזן ביץ׳ וסרי תאנו, האזור המומלץ", "ממש על חוף Malibu, מקום יפה עם נוף של ג׳ונגל. קצת רחוק מהמרכז, אבל עדיין יש מה לעשות באזור", "מהחוף יוצאות סירות ל־Bottle Beach, ובימי ראשון יש שוק ערב בצ׳אלוקלום"],
    u: "https://www.google.com/maps/search/?api=1&query=Malibu&query_place_id=ChIJH6IYxi8CVTARtmbOARjzy-Y" },
  // Two budget picks (up to about 140 ILS a night), chosen 2026-12-12. Scores and prices are from comparison sites, not checked for her dates.
  { n: "<bdi>Seaflower Bungalows</bdi> · סרי תאנו", p: "החל מכ־140 ₪ ללילה", s: "ציון 8.6–8.7 · כ־400 ביקורות (Booking)",
    c: "בסיסי: לפי חלק מהאורחים המיטות קשות ולחץ המים חלש. זה המחיר ההתחלתי, ובדצמבר עד אפריל הוא צפוי להיות גבוה יותר, אז לבדוק לתאריכים שלכם.",
    f: ["בסרי תאנו, באזור המומלץ בחוף המערבי", "מזגן חזק ומים חמים בכל החדרים", "אורחים משבחים את הצוות ואת האווירה"],
    u: "https://www.google.com/maps/search/?api=1&query=Seaflower+Bungalows+Koh+Phangan" },
  { n: "<bdi>Sun Moon Star Resort</bdi> · האד יאו", p: "כ־120–150 ₪ ללילה", s: "ציון 8.7–8.9 · כ־450 ביקורות (Kayak, Agoda)",
    c: "בהאד יאו, לא בסרי תאנו עצמה: כ־7 דק׳ בקטנוע לסרי תאנו. אורח אחד המליץ לא לשכור קטנוע במקום. המחיר לפי אתרי השוואה ותלוי בתאריך.",
    f: ["דקה הליכה מחוף האד יאו, בחוף המערבי", "מסעדה טובה, ומשפחה נחמדה שמנהלת את המקום"],
    u: "https://www.google.com/maps/search/?api=1&query=Sun+Moon+Star+Resort+Koh+Phangan" },
  // Two lodgings she sent (2026-12-12). Prices are her samples; scores from comparison sites.
  { n: "<bdi>Shanti Boutique Hotel</bdi> · סרי תאנו", p: "כ־120–145 ₪ ללילה", s: "ציון 8.8 · כ־670 ביקורות (Booking, Kayak, Hotels.com)", pl: "Booking", lt: "לעמוד המקום ב־Booking",
    c: "המחירים הם דוגמה: כ־122 ₪ באגודה לתאריכים 12–14.12, ובקאיאק החל מכ־145 ₪ בלי תאריך. בדצמבר ובחגים המחיר צפוי לעלות, אז לבדוק לתאריכים שלכם.",
    f: ["בסרי תאנו, קרוב לחופים של סרי תאנו ושל הין קונג", "אורחים משבחים במיוחד את הצוות, שמתואר כחם ותמיד מוכן לעזור"],
    u: "https://www.booking.com/hotel/th/shanti-guesthouse.html", g: "https://www.google.com/maps/search/?api=1&query=Shanti+Boutique+Hotel+Koh+Phangan" },
  { n: "<bdi>Nice Sea Resort</bdi> · סרי תאנו", p: "מכ־105 ₪ ללילה · ממוזג יקר יותר", s: "ציון כ־7.4 · כ־1,200 ביקורות (HotelsCombined) · ב־Tripadvisor 4.6 מ־5 (334)", pl: "Booking", lt: "לעמוד המקום ב־Booking",
    c: "הבונגלו הזולים בסיסיים מאוד: בחלקם אין מזגן, חם בפנים ונכנסים יתושים. בכמה ביקורות התלוננו על הניקיון ועל מצעים שלא הוחלפו. בתמונות באתר מופיעים החדרים היקרים, אז כדאי להזמין בונגלו ממוזג או Deluxe. המחיר לפי אתרי השוואה ותלוי בתאריך ובסוג החדר.",
    f: ["על חוף סרי תאנו, כ־5 דק׳ הליכה לזן ביץ׳ ולבר הפלמינגו", "את הבעלים ואת הצוות משבחים כמעט בכל ביקורת", "החוף מול המקום נקי, מנקים אותו כל בוקר, ויש כיסאות ושמשיות", "חנויות ומסעדות ממש מאחורי המקום"],
    u: "https://www.booking.com/hotel/th/nice-sea-resort.html", g: "https://www.google.com/maps/search/?api=1&query=Nice+Sea+Resort+Koh+Phangan" },
  { n: "<bdi>The Ocean View</bdi> · הין קונג", p: "מחיר לפי בקשה", s: "אין ציון ביקורות פומבי", pl: "Island Keys", lt: "לעמוד המקום ולבקשת הצעת מחיר",
    c: "אין מחיר ללילה באתר: מבקשים הצעת מחיר דרך העמוד. לא מצאנו ביקורות של אורחים. בהין קונג, מאוקטובר עד מרץ, יש שפל גדול בשעות היום, ולפעמים אי אפשר לשחות מול החוף.",
    f: ["בתי נופש בהין קונג, בחוף המערבי (המקום עם גדר הבמבוק)", "אזור שקט, עם שקיעות, קרוב לסרי תאנו"],
    u: "https://islandkeyskp.com/ocean-view/", g: "https://www.google.com/maps/search/?api=1&query=Hin+Kong+Beach+Koh+Phangan" },
  // טליה ביקשה ואישרה בדף האישורים, 24.12.2026. מתחת לרף הציון הרגיל, והכרטיס אומר את זה. הפרטים מאתרי השוואה.
  { n: "<bdi>Jungle Hut Bungalow & Hotel</bdi> · האד צ׳או פאו", p: "מכ־70–130 ₪ ללילה", s: "ציון 7.7 · 267 ביקורות (Trivago) · ב־Trip.com 7.4", pl: "Booking", lt: "לעמוד המקום ב־Booking",
    c: "ציון נמוך מהרגיל באתר (ב־Tripadvisor 3.5 מ־5). חוזרות תלונות על ניקיון ותחזוקה, ויש גם על מים חמים, על יתושים ועל רעש מהשכנים. חלק מהחדרים עם מאוורר בלבד, אז לבחור חדר ממוזג ולוודא מיטה זוגית ומקלחת פרטית. המחיר הוא של החדרים הזולים לפי אתרי השוואה, ובדצמבר–ינואר הוא צפוי להיות גבוה יותר.",
    f: ["<b>מתאים גם בלי קטנוע:</b> צמוד לחוף האד צ׳או פאו, עם מסעדות, חנויות וברים קרובים ברגל. זן ביץ׳ וסרי תאנו במרחק של בערך קילומטר", "מסעדה במקום, ואורחים משבחים את האוכל ואת הצוות"],
    u: "https://www.booking.com/hotel/th/jungle-hut-bungalows-amp.html", g: "https://www.google.com/maps/search/?api=1&query=Jungle+Hut+Bungalow+%26+Hotel+Koh+Phangan" },
];
if (window.__INS && !window.__INS4) {
  window.__INS4 = 1;
  window.__INS["קו פנגן"] = (window.__INS["קו פנגן"] || "") + L.map(card).join("");
  document.querySelectorAll('.ins-lodge').forEach(e => e.remove());
  window.__insApply && window.__insApply();
}

// Two Koh Tao lodgings she asked to add (2026-12-12). Scores are from comparison sites (no Booking score found), and they are lower than our usual bar: the card says so.
const KT = [
  { n: "<bdi>Lotus Paradise Resort</bdi> · סאירי", p: "כ־160–230 ₪ ללילה", s: "ציון כ־6.6–7.0 · כאלף ביקורות (Hotels.com, Kayak)", pl: "Booking", lt: "לעמוד המקום ב־Booking",
    c: "המיקום מצוין; הציון הנמוך הוא על החדר והשירות. ציון נמוך מהרגיל באתר. אורחים כותבים על מוזיקה רועשת מהברים הסמוכים בלילה, ועל בריכה שהייתה סגורה לתחזוקה. המחיר לפי אתרי השוואה; בדצמבר עד אפריל צפוי להיות גבוה יותר, אז לבדוק לתאריכים שלכם.",
    f: ["בלב סאירי, על הרחוב הראשי: המיקום הכי מרכזי באי (אומת בשטח)", "דקה הליכה מחוף סאירי, ליד סאירי פלאזה", "בהליכה למסעדות, לברים ולמועדוני הצלילה", "בריכה"],
    u: "https://www.booking.com/hotel/th/lotus-paradise-resort.html", g: "https://www.google.com/maps/search/?api=1&query=Lotus+Paradise+Resort+Koh+Tao" },
  { n: "<bdi>Seashell Resort</bdi> · סאירי", p: "כ־120–220 ₪ ללילה", s: "ציון כ־7.0–7.7 · כאלף ביקורות (Momondo, Trip.com)", pl: "Booking", lt: "לעמוד המקום ב־Booking",
    c: "המיקום מצוין; הציון הנמוך הוא על החדר והשירות. ציון נמוך מהרגיל באתר: הניקיון והשירות מקבלים כ־7. יש באותו מקום גם הוסטל, אז לבדוק שמזמינים חדר פרטי. המחיר לפי אתרי השוואה ותלוי בתאריך ובסוג החדר.",
    f: ["בלב סאירי, על הרחוב הראשי: המיקום הכי מרכזי באי (אומת בשטח)", "כ־3 דק׳ הליכה מחוף סאירי", "שתי בריכות", "חדרים פרטיים לזוג, וגם מיטות בהוסטל"],
    u: "https://www.booking.com/hotel/th/seashell-resort-koh-tao.html", g: "https://www.google.com/maps/search/?api=1&query=Seashell+Resort+Koh+Tao" },
];
if (window.__INS && !window.__INS5) {
  window.__INS5 = 1;
  window.__INS["קו טאו"] = (window.__INS["קו טאו"] || "") + KT.map(card).join("");
  document.querySelectorAll('.ins-lodge').forEach(e => e.remove());
  window.__insApply && window.__insApply();
}
// טליה אישרה בדף האישורים, 24.12.2026. החדר שעומד בתנאים (מזגן ומקלחת פרטית) מעל 120 ₪, והכרטיס אומר את זה.
const PAI = [
  { n: "<bdi>Pai Country Hut</bdi> · ליד הנהר", p: "כ־145 ₪ ללילה (בונגלו ממוזג)", s: "ציון 8.7 · 1,557 ביקורות", pl: "Booking", lt: "לעמוד המקום ב־Booking",
    c: "חלק מהבונגלוס בלי מזגן או עם מקלחת משותפת, אז לבחור חדר שכתוב בו מזגן, מיטה זוגית ומקלחת פרטית. חוזרות תלונות על מים חמים חלשים, על מיטות קשות ועל ריח בשירותים.",
    f: ["כ־3–5 דק׳ הליכה מרחוב ההליכה, דרך הגשר, בלי הרעש שלו", "בונגלוס במבוק בגינה, עם ערסל בחוץ. לפי אתר ביקורות אחד, ארוחת הבוקר כלולה", "בונגלו ממוזג כ־22 מ״ר, לפי אתרי הזמנות", "הבונגלוס הפשוטים זולים בהרבה, מכ־40–60 ₪. המחירים לפי אתרי השוואה ולא לתאריכים שלכם"],
    u: "https://www.booking.com/hotel/th/pai-country-hut.html", g: "https://www.google.com/maps/search/?api=1&query=Pai+Country+Hut&query_place_id=ChIJjXhDBDKA2jARdNJ0K2XA4Oc" },
  // אושר בדף האישורים, 26.12.2026
  { n: "<bdi>Canary Guesthouse</bdi> · על הנהר", p: "כ־80–170 ₪ ללילה", s: "ציון 8.6 · 196 ביקורות", pl: "Booking", lt: "לעמוד המקום ב־Booking",
    c: "בחדרים הפשוטים יש מי שכתבו על מזגן רועש ועל ריח במקלחת. יש גם חדר עם מקלחת משותפת, אז לבחור חדר שכתוב בו מזגן, מיטה זוגית ומקלחת פרטית.",
    f: ["כ־5–10 דק׳ הליכה מרחוב ההליכה, דרך גשר הבמבוק, בלי הרעש שלו", "כדאי לבחור חדר Deluxe River, עם מרפסת מול הנהר", "חדרים מ־20 מ״ר, לפי אתרי הזמנות", "המחירים לפי אתרי הזמנות ולא לתאריכים שלכם"],
    u: "https://www.booking.com/hotel/th/guest-house-canary.html", g: "https://www.google.com/maps/search/?api=1&query=Canary+Guesthouse+Pai&query_place_id=ChIJ9xM4dTKA2jAR_d87hhEXHSk" },
];
if (window.__INS && !window.__INS6) {
  window.__INS6 = 1;
  window.__INS["פאי"] = (window.__INS["פאי"] || "") + PAI.map(card).join("");
  document.querySelectorAll('.ins-lodge').forEach(e => e.remove());
  window.__insApply && window.__insApply();
}
// ציונים ומחירים מתוצאות חיפוש, לא לתאריכים מסוימים.
const APR25 = {
  "אלה": [
  { n: "<bdi>Small Miracle</bdi> · ליד תחנת הרכבת", p: "כ־80–120 ₪ ללילה", s: "ציון 9.3 · 9 ביקורות (Booking) · באגודה 8.9 (18) · בגוגל 4.8 מ־5 (15)", pl: "Booking", lt: "לעמוד המקום ב־Booking",
    c: "מעט ביקורות בכל אתר, ובגוגל יש גם מעט הערות על ניקיון. לא מצאנו אם יש מזגן ומה גודל החדר הזוגי.",
    f: ["כ־3 דק׳ הליכה מתחנת הרכבת של אלה", "חדר רחצה פרטי בכל חדר", "אורחים כותבים על מקום שקט ונעים, מיטה נוחה, מרפסת בחוץ ובעלים שעוזרים", "המחיר לפי אתרי השוואה ולא לתאריכים שלכם"],
    u: "https://www.booking.com/hotel/lk/small-miracle.html", g: "https://www.google.com/maps/search/?api=1&query=Small+Miracle+Ella+Sri+Lanka" }],
  "ביר": [
  { n: "<bdi>Aditya Homestay</bdi> · צ׳וגאן", p: "מכ־55 ₪ ללילה", s: "ציון 9.3 · כ־25 ביקורות", pl: "Booking", lt: "לעמוד המקום ב־Booking",
    c: "מעט ביקורות. לא מצאנו אם יש מזגן ומה גודל החדר, ולפני שמזמינים כדאי לוודא שיש מיטה זוגית.",
    f: ["בית משפחתי באזור צ׳וגאן, ליד Hipostel", "חדר רחצה פרטי", "כ־1.1 ק״מ מאזור מצנחי הרחיפה, לפי אתר הזמנות", "המחיר ההתחלתי לפי Booking, ולא לתאריכים שלכם"],
    u: "https://www.booking.com/hotel/in/aditya-homestay-bir.html", g: "https://www.google.com/maps/search/?api=1&query=Aditya+Homestay+Bir+Billing" }],
  "המפי": [
  { n: "<bdi>Kalyan Guesthouse</bdi> · ליד הבזאר", p: "כ־60–95 ₪ ללילה", s: "ציון 8.8 · 93 ביקורות (Booking) · בגוגל 4.4 מ־5 (40)", pl: "Booking", lt: "לעמוד המקום ב־Booking",
    c: "יש חדרים עם מזגן ויש בלי, והדעות על המזגן חלוקות. לבחור חדר שכתוב בו מזגן. גודל החדר לא ידוע.",
    f: ["ב־Janatha Plot, קרוב למקדש וירופקשה ולבזאר · ציון מיקום 9.5", "חדר זוגי עם מקלחת", "המחיר לפי אתרי השוואה ולא לתאריכים שלכם"],
    u: "https://www.booking.com/hotel/in/kalyan-hampi.html", g: "https://www.google.com/maps/search/?api=1&query=Kalyan+Guest+House+Hampi" }],
};
if (window.__INS && !window.__INS7) {
  window.__INS7 = 1;
  for (const k in APR25) window.__INS[k] = (window.__INS[k] || "") + APR25[k].map(card).join("");
  document.querySelectorAll('.ins-lodge').forEach(e => e.remove());
  window.__insApply && window.__insApply();
}
return "kpglodge " + (window.__INS ? "ok" : "no INS");
