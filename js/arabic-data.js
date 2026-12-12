/* Arabisch: Alphabet, Vokalzeichen, Wortschatz, Rezitier-Übungen */
window.ARABIC = {
  /* [Buchstabe, Name, Umschrift, Aussprache, Name auf Arabisch, Beispiel, Beispiel-Umschrift, Bedeutung, verbindet nach links] */
  letters: [
    ['ا', 'Alif', 'ā', 'Träger für das lange a. Am Wortanfang trägt es meist ein Hamza (أ/إ) und klingt dann wie a, i oder u.', 'أَلِف', 'أَسَد', 'asad', 'Löwe', false],
    ['ب', 'Ba', 'b', 'Wie das deutsche b.', 'بَاء', 'بَاب', 'bāb', 'Tür', true],
    ['ت', 'Ta', 't', 'Wie das deutsche t, aber ohne Hauch.', 'تَاء', 'تَمْر', 'tamr', 'Datteln', true],
    ['ث', 'Tha', 'th', 'Wie das englische „th“ in „think“: Zungenspitze zwischen die Zähne.', 'ثَاء', 'ثَلَاثَة', 'thalātha', 'drei', true],
    ['ج', 'Dschim', 'dsch', 'Wie „dsch“ in „Dschungel“.', 'جِيم', 'جَبَل', 'dschabal', 'Berg', true],
    ['ح', 'Ha', 'ḥ', 'Ein kräftig gehauchtes h tief aus der Kehle – als würdest du eine Brille anhauchen.', 'حَاء', 'حُبّ', 'ḥubb', 'Liebe', true],
    ['خ', 'Kha', 'kh', 'Wie „ch“ in „Bach“.', 'خَاء', 'خُبْز', 'khubz', 'Brot', true],
    ['د', 'Dal', 'd', 'Wie das deutsche d.', 'دَال', 'دَار', 'dār', 'Haus', false],
    ['ذ', 'Dhal', 'dh', 'Wie das englische „th“ in „this“ – stimmhaft.', 'ذَال', 'ذَهَب', 'dhahab', 'Gold', false],
    ['ر', 'Ra', 'r', 'Ein mit der Zungenspitze gerolltes r.', 'رَاء', 'رَبّ', 'rabb', 'Herr', false],
    ['ز', 'Zay', 'z', 'Stimmhaftes s wie in „Sonne“.', 'زَاي', 'زَيْت', 'zayt', 'Öl', false],
    ['س', 'Sin', 's', 'Scharfes s wie in „Haus“.', 'سِين', 'سَلَام', 'salām', 'Frieden', true],
    ['ش', 'Schin', 'sch', 'Wie „sch“ in „Schule“.', 'شِين', 'شَمْس', 'schams', 'Sonne', true],
    ['ص', 'Sad', 'ṣ', 'Ein dunkles, „schweres“ s: Zungenrücken anheben, Mund voller.', 'صَاد', 'صَبْر', 'ṣabr', 'Geduld', true],
    ['ض', 'Dad', 'ḍ', 'Ein dunkles, schweres d. Arabisch heißt auch „Sprache des Dad“, weil es diesen Laut so nur hier gibt.', 'ضَاد', 'ضَوْء', 'ḍaw’', 'Licht', true],
    ['ط', 'Ta', 'ṭ', 'Ein dunkles, schweres t.', 'طَاء', 'طَرِيق', 'ṭarīq', 'Weg', true],
    ['ظ', 'Dha', 'ẓ', 'Ein dunkles, schweres „th“ wie in „this“.', 'ظَاء', 'ظِلّ', 'ẓill', 'Schatten', true],
    ['ع', 'Ayn', '‘', 'Ein gepresster Laut aus der Mitte der Kehle. Im Deutschen gibt es ihn nicht – am besten oft anhören.', 'عَيْن', 'عِلْم', '‘ilm', 'Wissen', true],
    ['غ', 'Ghayn', 'gh', 'Wie ein im Rachen geriebenes r, ähnlich dem französischen r.', 'غَيْن', 'غَيْم', 'ghaym', 'Wolke', true],
    ['ف', 'Fa', 'f', 'Wie das deutsche f.', 'فَاء', 'فِيل', 'fīl', 'Elefant', true],
    ['ق', 'Qaf', 'q', 'Ein tiefes k, ganz hinten im Rachen gebildet.', 'قَاف', 'قَلْب', 'qalb', 'Herz', true],
    ['ك', 'Kaf', 'k', 'Wie das deutsche k.', 'كَاف', 'كِتَاب', 'kitāb', 'Buch', true],
    ['ل', 'Lam', 'l', 'Wie das deutsche l.', 'لَام', 'لَيْل', 'layl', 'Nacht', true],
    ['م', 'Mim', 'm', 'Wie das deutsche m.', 'مِيم', 'مَاء', 'mā’', 'Wasser', true],
    ['ن', 'Nun', 'n', 'Wie das deutsche n.', 'نُون', 'نُور', 'nūr', 'Licht', true],
    ['ه', 'Ha', 'h', 'Ein leichtes h wie in „Haus“ – auch am Wortende hörbar.', 'هَاء', 'هِلَال', 'hilāl', 'Mondsichel', true],
    ['و', 'Waw', 'w / ū', 'Als Konsonant wie das englische w, als Dehnungsbuchstabe langes u.', 'وَاو', 'وَرْدَة', 'warda', 'Rose', false],
    ['ي', 'Ya', 'y / ī', 'Als Konsonant wie das deutsche j, als Dehnungsbuchstabe langes i.', 'يَاء', 'يَد', 'yad', 'Hand', true]
  ],

  vowels: [
    ['بَ', 'Fatha', 'a', 'Ein Strich über dem Buchstaben: kurzes a.'],
    ['بِ', 'Kasra', 'i', 'Ein Strich unter dem Buchstaben: kurzes i.'],
    ['بُ', 'Damma', 'u', 'Ein kleines Waw über dem Buchstaben: kurzes u.'],
    ['بْ', 'Sukun', '–', 'Ein kleiner Kreis: der Buchstabe hat keinen Vokal.'],
    ['بّ', 'Schadda', 'bb', 'Ein kleines „w“: der Buchstabe wird verdoppelt.'],
    ['بًا', 'Tanwin Fath', 'an', 'Doppelte Fatha: „-an“ am Wortende.'],
    ['بٍ', 'Tanwin Kasr', 'in', 'Doppelte Kasra: „-in“ am Wortende.'],
    ['بٌ', 'Tanwin Damm', 'un', 'Doppelte Damma: „-un“ am Wortende.'],
    ['بَا', 'Langes a', 'bā', 'Fatha + Alif: das a wird lang gezogen.'],
    ['بِي', 'Langes i', 'bī', 'Kasra + Ya: das i wird lang gezogen.'],
    ['بُو', 'Langes u', 'bū', 'Damma + Waw: das u wird lang gezogen.']
  ],

  /* [Arabisch, Umschrift, Deutsch] */
  words: [
    { name: 'Glaube', items: [
      ['اللَّه', 'Allah', 'Allah'], ['رَبّ', 'rabb', 'Herr'], ['دِين', 'dīn', 'Religion'], ['إِيمَان', 'īmān', 'Glaube'],
      ['صَلَاة', 'ṣalāh', 'Gebet'], ['صَوْم', 'ṣawm', 'Fasten'], ['زَكَاة', 'zakāh', 'Pflichtabgabe'], ['حَجّ', 'ḥadsch', 'Pilgerfahrt'],
      ['قُرْآن', 'qur’ān', 'Quran'], ['مَسْجِد', 'masdschid', 'Moschee'], ['نَبِيّ', 'nabiyy', 'Prophet'], ['جَنَّة', 'dschanna', 'Paradies'],
      ['رَحْمَة', 'raḥma', 'Barmherzigkeit'], ['دُعَاء', 'du‘ā’', 'Bittgebet']
    ]},
    { name: 'Ausdrücke', items: [
      ['بِسْمِ اللَّهِ', 'bismillāh', 'Im Namen Allahs'], ['الْحَمْدُ لِلَّهِ', 'al-ḥamdu lillāh', 'Alles Lob gebührt Allah'],
      ['سُبْحَانَ اللَّهِ', 'subḥānallāh', 'Gepriesen sei Allah'], ['اللَّهُ أَكْبَرُ', 'allāhu akbar', 'Allah ist größer'],
      ['إِنْ شَاءَ اللَّهُ', 'in schā’ allāh', 'Wenn Allah will'], ['مَا شَاءَ اللَّهُ', 'mā schā’ allāh', 'Was Allah will'],
      ['السَّلَامُ عَلَيْكُمْ', 'as-salāmu ‘alaykum', 'Friede sei mit euch'], ['وَعَلَيْكُمُ السَّلَامُ', 'wa ‘alaykumu s-salām', 'Und mit euch sei Friede'],
      ['جَزَاكَ اللَّهُ خَيْرًا', 'dschazākallāhu khayran', 'Allah belohne dich mit Gutem'], ['أَسْتَغْفِرُ اللَّهَ', 'astaghfirullāh', 'Ich bitte Allah um Vergebung']
    ]},
    { name: 'Alltag', items: [
      ['أُمّ', 'umm', 'Mutter'], ['أَب', 'ab', 'Vater'], ['أَخ', 'akh', 'Bruder'], ['أُخْت', 'ukht', 'Schwester'],
      ['صَدِيق', 'ṣadīq', 'Freund'], ['بَيْت', 'bayt', 'Haus'], ['مَاء', 'mā’', 'Wasser'], ['خُبْز', 'khubz', 'Brot'],
      ['كِتَاب', 'kitāb', 'Buch'], ['قَلْب', 'qalb', 'Herz'], ['نُور', 'nūr', 'Licht'], ['يَوْم', 'yawm', 'Tag'],
      ['شُكْرًا', 'schukran', 'Danke'], ['نَعَم', 'na‘am', 'Ja'], ['لَا', 'lā', 'Nein']
    ]}
  ],

  /* Suren für Rezitier-Übung */
  recite: [1, 112, 113, 114, 108, 103, 110, 109]
};
