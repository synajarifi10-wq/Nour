/* Video-Geschichten. Jede Szene: Bild (s), Erzähltext (t), optional Vers (ar + ref), Quelle (src).
   Propheten und Gefährten werden nicht bildlich dargestellt – nur Landschaften, Licht und Symbole. */
window.STORIES = [
  { id: 'yunus', cat: 'Propheten', title: 'Yunus und der große Fisch', sub: 'Ein Gebet aus der tiefsten Dunkelheit', scenes: [
    { s: 'stadt', t: 'Allah sandte den Propheten Yunus zu einem großen Volk – mehr als hunderttausend Menschen. Er rief sie auf, nur Allah allein anzubeten.', src: 'Quran 37:139, 37:147' },
    { s: 'stadt-nacht', t: 'Doch die Menschen wandten sich ab. Da verließ Yunus zornig die Stadt – noch bevor Allah es ihm erlaubt hatte.', src: 'Quran 21:87' },
    { s: 'sturm', t: 'Er bestieg ein voll beladenes Schiff. Auf dem Meer geriet es in Not, und man warf das Los, wer von Bord gehen müsse. Das Los fiel auf Yunus.', src: 'Quran 37:140–141' },
    { s: 'wal', t: 'Yunus wurde ins Meer geworfen, und ein großer Fisch verschluckte ihn.', src: 'Quran 37:142' },
    { s: 'dunkel', t: 'Im Bauch des Fisches, in der Finsternis der Nacht und der Tiefe des Meeres, rief er zu seinem Herrn: Es gibt keinen Gott außer Dir. Gepriesen seist Du! Ich gehörte zu den Ungerechten.', ar: 'لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ', ref: 'Quran 21:87', src: 'Quran 21:87' },
    { s: 'strand', t: 'Allah erhörte ihn. Der Fisch warf ihn an einen kahlen Strand, krank und schwach. Und Allah ließ eine Kürbispflanze über ihm wachsen, die ihm Schatten gab.', src: 'Quran 21:88, 37:145–146' },
    { s: 'stadt-licht', t: 'Dann kehrte Yunus zu seinem Volk zurück. Diesmal glaubten sie – und Allah ließ sie in Frieden leben.', src: 'Quran 37:147–148, 10:98' },
    { s: 'vers', t: 'So retten Wir die Gläubigen, sagt Allah. Keine Dunkelheit ist zu tief für den, der aufrichtig zu Ihm ruft.', ar: 'وَكَذَٰلِكَ نُنجِي الْمُؤْمِنِينَ', ref: 'Quran 21:88', src: 'Quran 21:88; Jami‘ at-Tirmidhi 3505' }
  ]},
  { id: 'ibrahim', cat: 'Propheten', title: 'Ibrahim und das Feuer', sub: 'Vertrauen, das Flammen kühl macht', scenes: [
    { s: 'sterne', t: 'Als junger Mann blickte Ibrahim in den Nachthimmel. Er sah einen Stern, dann den Mond, dann die Sonne – doch alle gingen unter. Da sagte er: Ich liebe nicht das, was untergeht.', src: 'Quran 6:76–79' },
    { s: 'tempel', t: 'Sein Volk betete Statuen an. Ibrahim fragte sie: Was sind das für Bildwerke, denen ihr ergeben seid? Sie antworteten nur: Schon unsere Väter haben sie angebetet.', src: 'Quran 21:52–53' },
    { s: 'tempel-bruch', t: 'Als die Leute fort waren, zerschlug Ibrahim die Statuen – bis auf die größte. Zur Rede gestellt, sagte er: Fragt sie doch, wenn sie reden können!', src: 'Quran 21:57–63' },
    { s: 'feuer', t: 'Voller Wut entfachten sie ein gewaltiges Feuer und warfen Ibrahim hinein. Ibrahim sagte: Allah genügt uns, und welch vortrefflicher Beschützer ist Er.', src: 'Quran 21:68, 37:97; Sahih al-Bukhari 4563' },
    { s: 'feuer-kuehl', t: 'Da sprach Allah: O Feuer, sei kühl und unversehrt für Ibrahim!', ar: 'يَا نَارُ كُونِي بَرْدًا وَسَلَامًا عَلَىٰ إِبْرَاهِيمَ', ref: 'Quran 21:69', src: 'Quran 21:69' },
    { s: 'garten', t: 'Ibrahim kam unversehrt aus dem Feuer. Sie wollten ihm eine List antun, doch Allah machte sie zu den größten Verlierern.', src: 'Quran 21:70' },
    { s: 'vers', t: 'Wer sich ganz auf Allah verlässt, den lässt Er nicht im Stich – selbst mitten im Feuer.', ar: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', ref: 'Quran 3:173', src: 'Sahih al-Bukhari 4563' }
  ]},
  { id: 'musa', cat: 'Propheten', title: 'Musa und das Meer', sub: 'Wenn es keinen Ausweg mehr zu geben scheint', scenes: [
    { s: 'wueste-nacht', t: 'Allah befahl Musa: Zieh nachts mit Meinen Dienern fort, denn ihr werdet verfolgt werden.', src: 'Quran 26:52' },
    { s: 'heer', t: 'Pharao sammelte ein großes Heer und jagte ihnen bei Sonnenaufgang nach.', src: 'Quran 26:53–60' },
    { s: 'meer', t: 'Vor ihnen lag das Meer, hinter ihnen das Heer. Die Gefährten Musas riefen: Wir werden eingeholt! Musa antwortete: Keineswegs! Mein Herr ist mit mir, Er wird mich leiten.', ar: 'كَلَّا إِنَّ مَعِيَ رَبِّي سَيَهْدِينِ', ref: 'Quran 26:62', src: 'Quran 26:61–62' },
    { s: 'meer-teilung', t: 'Allah gab ihm ein: Schlag mit deinem Stab auf das Meer! Da spaltete es sich, und jeder Teil war wie ein gewaltiger Berg.', src: 'Quran 26:63' },
    { s: 'weg', t: 'Musa und alle, die mit ihm waren, zogen sicher hindurch. Als Pharao und sein Heer folgten, schloss sich das Wasser über ihnen.', src: 'Quran 26:65–66, 20:77–78' },
    { s: 'sonne-meer', t: 'An diesem Tag fastete Musa aus Dankbarkeit. Darum fastete auch der Prophet Muhammad ﷺ den Tag von Aschura.', src: 'Sahih al-Bukhari 2004' },
    { s: 'vers', t: 'Darin ist wahrlich ein Zeichen. Wenn alle Wege verschlossen scheinen, öffnet Allah einen Weg, den niemand erwartet.', ar: 'إِنَّ فِي ذَٰلِكَ لَآيَةً', ref: 'Quran 26:67', src: 'Quran 26:67' }
  ]},
  { id: 'hira', cat: 'Leben des Propheten ﷺ', title: 'Die erste Offenbarung', sub: 'Eine Nacht in der Höhle Hira', scenes: [
    { s: 'mekka-nacht', t: 'Bevor er Prophet wurde, zog sich Muhammad ﷺ oft allein in die Höhle Hira zurück, auf einem Berg nahe Mekka, um nachzudenken und Allah anzubeten.', src: 'Sahih al-Bukhari 3' },
    { s: 'hoehle', t: 'Eines Nachts kam der Engel Jibril zu ihm und sagte: Lies! Er antwortete: Ich kann nicht lesen. Dreimal geschah dies.', src: 'Sahih al-Bukhari 3' },
    { s: 'licht', t: 'Dann sprach der Engel die ersten Worte des Quran: Lies im Namen deines Herrn, Der erschaffen hat.', ar: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ', ref: 'Quran 96:1', src: 'Quran 96:1–5; Sahih al-Bukhari 3' },
    { s: 'heimweg', t: 'Mit klopfendem Herzen kehrte er nach Hause zurück und sagte zu seiner Frau Khadija: Hüllt mich ein, hüllt mich ein!', src: 'Sahih al-Bukhari 3' },
    { s: 'haus', t: 'Khadija tröstete ihn: Allah wird dich niemals bloßstellen. Du hältst die Verwandtschaft aufrecht, trägst die Last der Schwachen, hilfst den Bedürftigen und ehrst den Gast.', src: 'Sahih al-Bukhari 3' },
    { s: 'sterne', t: 'Ihr Cousin Waraqa erkannte: Dies ist derselbe Engel, der auch zu Musa kam. So begann die Offenbarung, die 23 Jahre dauern sollte.', src: 'Sahih al-Bukhari 3' },
    { s: 'vers', t: 'Das allererste Wort der Offenbarung war: Lies. Wissen ist der Anfang des Glaubens.', ar: 'اقْرَأْ', ref: 'Quran 96:1', src: 'Quran 96:1–5' }
  ]},
  { id: 'hijra', cat: 'Leben des Propheten ﷺ', title: 'Die Hijra', sub: 'Die Auswanderung nach Medina', scenes: [
    { s: 'mekka', t: 'In Mekka wurden die Muslime jahrelang verfolgt. Schließlich erlaubte Allah ihnen, nach Yathrib auszuwandern, das später Medina hieß.', src: 'Sahih al-Bukhari 3905' },
    { s: 'stadt-nacht', t: 'Die Gegner schmiedeten einen Plan, den Propheten ﷺ zu töten. Doch Allah ist der beste Planer.', src: 'Quran 8:30' },
    { s: 'hoehle-thawr', t: 'In der Nacht verließ er Mekka zusammen mit Abu Bakr. Drei Nächte versteckten sie sich in der Höhle Thawr.', src: 'Sahih al-Bukhari 3905' },
    { s: 'hoehle-fuesse', t: 'Die Verfolger standen direkt vor der Höhle. Abu Bakr flüsterte: Wenn einer auf seine Füße schaut, sieht er uns. Der Prophet ﷺ sagte: Was denkst du von zweien, deren Dritter Allah ist?', src: 'Sahih al-Bukhari 3653' },
    { s: 'vers-dunkel', t: 'Allah erwähnt diesen Moment im Quran: Sei nicht traurig, Allah ist mit uns.', ar: 'لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا', ref: 'Quran 9:40', src: 'Quran 9:40' },
    { s: 'wueste', t: 'Dann zogen sie tagelang durch die Wüste, auf einem Umweg, damit niemand sie fand.', src: 'Sahih al-Bukhari 3905' },
    { s: 'medina', t: 'In Medina wurde er voller Freude empfangen. Mit dieser Auswanderung beginnt die islamische Zeitrechnung.', src: 'Sahih al-Bukhari 3906, 3934' }
  ]},
  { id: 'kahf', cat: 'Geschichten aus dem Quran', title: 'Die Leute der Höhle', sub: 'Junge Männer, die ihren Glauben bewahrten', scenes: [
    { s: 'stadt', t: 'In einer Stadt lebten junge Männer, die an ihren Herrn glaubten – obwohl alle um sie herum anderes anbeteten. Allah mehrte ihnen die Rechtleitung.', src: 'Quran 18:13–14' },
    { s: 'hoehle', t: 'Um ihren Glauben zu schützen, suchten sie Zuflucht in einer Höhle und beteten: Unser Herr, gib uns Barmherzigkeit von Dir und leite uns in unserer Sache recht.', ar: 'رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا', ref: 'Quran 18:10', src: 'Quran 18:10' },
    { s: 'hoehle-sonne', t: 'Allah ließ sie schlafen. Die Sonne zog morgens und abends an der Höhle vorbei, und ihr Hund lag mit ausgestreckten Pfoten an der Schwelle.', src: 'Quran 18:11, 18:17–18' },
    { s: 'zeit', t: 'So schliefen sie dreihundert Jahre, und noch neun dazu.', src: 'Quran 18:25' },
    { s: 'stadt-licht', t: 'Als sie erwachten, glaubten sie, nur einen Tag geschlafen zu haben. Einer ging mit einer Silbermünze in die Stadt, um Essen zu holen – und alles hatte sich verändert.', src: 'Quran 18:19' },
    { s: 'vers', t: 'So zeigte Allah den Menschen, dass Sein Versprechen wahr ist und an der Stunde der Auferstehung kein Zweifel besteht.', ar: 'أَنَّ وَعْدَ اللَّهِ حَقٌّ', ref: 'Quran 18:21', src: 'Quran 18:21' }
  ]},
  { id: 'fil', cat: 'Geschichten aus dem Quran', title: 'Das Heer mit dem Elefanten', sub: 'Das Jahr, in dem der Prophet ﷺ geboren wurde', scenes: [
    { s: 'kaaba', t: 'Vor langer Zeit wollte ein mächtiger Herrscher namens Abraha die Kaaba in Mekka zerstören, damit die Menschen zu seinem eigenen Bauwerk pilgern.', src: 'Tafsir zu Sure 105' },
    { s: 'elefant', t: 'Er zog mit einem großen Heer heran, und an der Spitze ging ein gewaltiger Elefant.', src: 'Quran 105:1' },
    { s: 'kaaba-nacht', t: 'Die Menschen von Mekka konnten sich nicht verteidigen und zogen sich in die Berge zurück. Abd al-Muttalib sagte: Das Haus hat einen Herrn, der es schützt.', src: 'Sira; Tafsir zu Sure 105' },
    { s: 'voegel', t: 'Da sandte Allah Scharen von Vögeln, die Steine aus gebranntem Ton auf das Heer warfen.', ar: 'وَأَرْسَلَ عَلَيْهِمْ طَيْرًا أَبَابِيلَ', ref: 'Quran 105:3', src: 'Quran 105:3–4' },
    { s: 'halme', t: 'Und Er machte sie wie abgefressene Halme. Ihr Plan war vollständig gescheitert.', src: 'Quran 105:2, 105:5' },
    { s: 'sterne', t: 'Im selben Jahr, dem Jahr des Elefanten, wurde in Mekka ein Kind geboren: Muhammad ﷺ.', src: 'Sira' },
    { s: 'vers', t: 'Keine Macht der Welt ist stärker als Allahs Schutz.', ar: 'أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَابِ الْفِيلِ', ref: 'Quran 105:1', src: 'Quran 105:1' }
  ]}
];
