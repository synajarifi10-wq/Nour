/* Inhalte: Verse, Dhikr, Städte. Deutsche Übertragungen sind sinngemäß. */
window.NUR_DATA = {

  prayers: [
    { key: 'fajr',    name: 'Fajr',    ar: 'الفجر' },
    { key: 'sunrise', name: 'Sonnenaufgang', ar: 'الشروق', info: true },
    { key: 'dhuhr',   name: 'Dhuhr',   ar: 'الظهر' },
    { key: 'asr',     name: 'Asr',     ar: 'العصر' },
    { key: 'maghrib', name: 'Maghrib', ar: 'المغرب' },
    { key: 'isha',    name: 'Isha',    ar: 'العشاء' }
  ],

  verses: [
    { ar: 'إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا', de: 'Wahrlich, mit der Erschwernis kommt Erleichterung.', ref: 'Sure 94 (Ash-Sharh), Vers 6' },
    { ar: 'أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ', de: 'Wahrlich, im Gedenken Allahs finden die Herzen Ruhe.', ref: 'Sure 13 (Ar-Ra‘d), Vers 28 – Auszug' },
    { ar: 'لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا', de: 'Allah erlegt keiner Seele mehr auf, als sie zu tragen vermag.', ref: 'Sure 2 (Al-Baqara), Vers 286 – Auszug' },
    { ar: 'فَٱذْكُرُونِىٓ أَذْكُرْكُمْ', de: 'So gedenkt Meiner, dann gedenke Ich eurer.', ref: 'Sure 2 (Al-Baqara), Vers 152 – Auszug' },
    { ar: 'حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ', de: 'Allah genügt uns, und welch vortrefflicher Sachwalter ist Er.', ref: 'Sure 3 (Al ‘Imran), Vers 173 – Auszug' },
    { ar: 'وَإِذَا سَأَلَكَ عِبَادِى عَنِّى فَإِنِّى قَرِيبٌ', de: 'Und wenn dich Meine Diener nach Mir fragen: Ich bin nahe.', ref: 'Sure 2 (Al-Baqara), Vers 186 – Auszug' },
    { ar: 'لَا تَقْنَطُوا۟ مِن رَّحْمَةِ ٱللَّهِ', de: 'Verliert nicht die Hoffnung auf Allahs Barmherzigkeit.', ref: 'Sure 39 (Az-Zumar), Vers 53 – Auszug' },
    { ar: 'وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُۥٓ', de: 'Und wer auf Allah vertraut, dem ist Er genug.', ref: 'Sure 65 (At-Talaq), Vers 3 – Auszug' },
    { ar: 'إِنَّ ٱللَّهَ مَعَ ٱلصَّٰبِرِينَ', de: 'Wahrlich, Allah ist mit den Geduldigen.', ref: 'Sure 2 (Al-Baqara), Vers 153 – Auszug' },
    { ar: 'رَّبِّ زِدْنِى عِلْمًا', de: 'Mein Herr, mehre mir das Wissen.', ref: 'Sure 20 (Ta Ha), Vers 114 – Auszug' },
    { ar: 'فَبِأَىِّ ءَالَآءِ رَبِّكُمَا تُكَذِّبَانِ', de: 'Welche der Wohltaten eures Herrn wollt ihr denn leugnen?', ref: 'Sure 55 (Ar-Rahman), Vers 13' },
    { ar: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ', de: 'Sag: Er ist Allah, ein Einziger.', ref: 'Sure 112 (Al-Ikhlas), Vers 1' },
    { ar: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', de: 'Wenn ihr dankbar seid, werde Ich euch gewiss noch mehr geben.', ref: 'Sure 14 (Ibrahim), Vers 7 – Auszug' },
    { ar: 'وَنَحْنُ أَقْرَبُ إِلَيْهِ مِنْ حَبْلِ ٱلْوَرِيدِ', de: 'Und Wir sind ihm näher als seine Halsschlagader.', ref: 'Sure 50 (Qaf), Vers 16 – Auszug' }
  ],

  /* Quellenangaben nach der Nummerierung von sunnah.com */
  dhikr: [
    { id: 'subhanallah', ar: 'سُبْحَانَ ٱللَّٰهِ', tr: 'Subhanallah', de: 'Gepriesen sei Allah', target: 33,
      info: 'Nach jedem Pflichtgebet 33-mal, zusammen mit Alhamdulillah und Allahu akbar.', src: 'Sahih Muslim 597' },
    { id: 'alhamdulillah', ar: 'ٱلْحَمْدُ لِلَّٰهِ', tr: 'Alhamdulillah', de: 'Alles Lob gebührt Allah', target: 33,
      info: 'Nach jedem Pflichtgebet 33-mal.', src: 'Sahih Muslim 597' },
    { id: 'allahuakbar', ar: 'ٱللَّٰهُ أَكْبَرُ', tr: 'Allahu akbar', de: 'Allah ist größer', target: 33,
      info: 'Nach jedem Pflichtgebet 33-mal.', src: 'Sahih Muslim 597' },
    { id: 'subhanallahi-wabihamdihi', ar: 'سُبْحَانَ ٱللَّٰهِ وَبِحَمْدِهِ', tr: 'Subhanallahi wa bihamdihi', de: 'Gepriesen sei Allah und Lob sei Ihm', target: 100,
      info: 'Wer es 100-mal am Tag sagt, dem werden seine Sünden vergeben, selbst wenn sie wie der Schaum des Meeres wären.', src: 'Sahih al-Bukhari 6405, Sahih Muslim 2691' },
    { id: 'tahlil', ar: 'لَا إِلَٰهَ إِلَّا ٱللَّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', tr: 'La ilaha illallahu wahdahu la scharika lah, lahul-mulku wa lahul-hamd, wa huwa ‘ala kulli schai’in qadir', de: 'Es gibt keinen Gott außer Allah, dem Einzigen ohne Teilhaber. Ihm gehört die Herrschaft und Ihm gebührt das Lob, und Er hat Macht über alle Dinge.', target: 100,
      info: '100-mal am Tag: Lohn wie für die Befreiung von zehn Sklaven, und Schutz vor dem Satan bis zum Abend.', src: 'Sahih al-Bukhari 3293, Sahih Muslim 2691' },
    { id: 'zwei-worte', ar: 'سُبْحَانَ ٱللَّٰهِ وَبِحَمْدِهِ، سُبْحَانَ ٱللَّٰهِ ٱلْعَظِيمِ', tr: 'Subhanallahi wa bihamdihi, subhanallahil-‘azim', de: 'Gepriesen sei Allah und Lob sei Ihm, gepriesen sei Allah, der Gewaltige', target: 100,
      info: 'Zwei Worte, leicht auf der Zunge, schwer auf der Waage und geliebt vom Allerbarmer.', src: 'Sahih al-Bukhari 6406' },
    { id: 'istighfar', ar: 'أَسْتَغْفِرُ ٱللَّٰهَ وَأَتُوبُ إِلَيْهِ', tr: 'Astaghfirullaha wa atubu ilaih', de: 'Ich bitte Allah um Vergebung und wende mich Ihm reuig zu', target: 100,
      info: 'Der Prophet ﷺ bat mehr als 70-mal am Tag um Vergebung.', src: 'Sahih al-Bukhari 6307' },
    { id: 'hawqala', ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ', tr: 'La hawla wa la quwwata illa billah', de: 'Es gibt keine Kraft und keine Macht außer durch Allah', target: 100,
      info: 'Ein Schatz von den Schätzen des Paradieses.', src: 'Sahih al-Bukhari 6384, Sahih Muslim 2704' },
    { id: 'salawat', ar: 'ٱللَّٰهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ', tr: 'Allahumma salli ‘ala Muhammad', de: 'O Allah, segne Muhammad', target: 100,
      info: 'Wer einmal Segen auf den Propheten ﷺ spricht, den segnet Allah dafür zehnmal.', src: 'Sahih Muslim 408' },
    { id: 'tawhid', ar: 'لَا إِلَٰهَ إِلَّا ٱللَّٰهُ', tr: 'La ilaha illallah', de: 'Es gibt keinen Gott außer Allah', target: 100,
      info: 'Das beste Gedenken ist „La ilaha illallah“.', src: 'Jami‘ at-Tirmidhi 3383 (hasan)' }
  ],

  scenes: [
    { id: 'fels', name: 'Felsen', text: 'Schlag für Schlag bricht der Felsen, dann ist der Weg frei.' },
    { id: 'baum', name: 'Baum', text: 'Aus einem Samen wächst ein Baum, der Früchte trägt.' },
    { id: 'moschee', name: 'Moschee', text: 'Mit jedem Gedenken geht ein Licht an.' }
  ],

  targets: [33, 99, 100, 300, 1000],

  cities: [
    { name: 'Berlin', lat: 52.52, lng: 13.405, tz: 'Europe/Berlin' },
    { name: 'Hamburg', lat: 53.551, lng: 9.993, tz: 'Europe/Berlin' },
    { name: 'München', lat: 48.137, lng: 11.575, tz: 'Europe/Berlin' },
    { name: 'Köln', lat: 50.938, lng: 6.96, tz: 'Europe/Berlin' },
    { name: 'Frankfurt', lat: 50.11, lng: 8.682, tz: 'Europe/Berlin' },
    { name: 'Stuttgart', lat: 48.776, lng: 9.183, tz: 'Europe/Berlin' },
    { name: 'Düsseldorf', lat: 51.227, lng: 6.774, tz: 'Europe/Berlin' },
    { name: 'Wien', lat: 48.208, lng: 16.373, tz: 'Europe/Vienna' },
    { name: 'Zürich', lat: 47.377, lng: 8.541, tz: 'Europe/Zurich' },
    { name: 'Amsterdam', lat: 52.37, lng: 4.895, tz: 'Europe/Amsterdam' },
    { name: 'Paris', lat: 48.857, lng: 2.352, tz: 'Europe/Paris' },
    { name: 'London', lat: 51.507, lng: -0.128, tz: 'Europe/London' },
    { name: 'Istanbul', lat: 41.008, lng: 28.978, tz: 'Europe/Istanbul' },
    { name: 'Sarajevo', lat: 43.856, lng: 18.413, tz: 'Europe/Sarajevo' },
    { name: 'Mekka', lat: 21.4225, lng: 39.8262, tz: 'Asia/Riyadh' },
    { name: 'Medina', lat: 24.467, lng: 39.611, tz: 'Asia/Riyadh' },
    { name: 'Kairo', lat: 30.044, lng: 31.236, tz: 'Africa/Cairo' },
    { name: 'Casablanca', lat: 33.573, lng: -7.59, tz: 'Africa/Casablanca' },
    { name: 'Beirut', lat: 33.894, lng: 35.502, tz: 'Asia/Beirut' },
    { name: 'Dubai', lat: 25.205, lng: 55.271, tz: 'Asia/Dubai' },
    { name: 'Kuala Lumpur', lat: 3.139, lng: 101.687, tz: 'Asia/Kuala_Lumpur' },
    { name: 'Jakarta', lat: -6.2, lng: 106.817, tz: 'Asia/Jakarta' },
    { name: 'New York', lat: 40.713, lng: -74.006, tz: 'America/New_York' },
    { name: 'Toronto', lat: 43.653, lng: -79.383, tz: 'America/Toronto' }
  ]
};
