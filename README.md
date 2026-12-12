# Nur – Gebet, Quran und Dhikr

Etappe 1: Gebetszeiten (GPS), Qibla-Kompass, Dhikr mit Szenen.

## Kostenlos online stellen (GitHub Pages)
1. Kostenloses Konto auf github.com anlegen.
2. Neues Repository „nur“ erstellen (Public).
3. „Add file“ → „Upload files“ → alle Dateien und Ordner aus diesem Paket hochladen → „Commit changes“.
4. Settings → Pages → Source: „Deploy from a branch“, Branch „main“, Ordner „/ (root)“ → Save.
5. Nach 1–2 Minuten läuft die Seite unter https://DEINNAME.github.io/nur/

Auf dem Handy: Seite öffnen → „Zum Home-Bildschirm“ → läuft wie eine App.

## Inhalte und Lizenzen
- Quran-Text (Uthmani) und Umschrift: quranenc.com / tanzil.net über das Paket „quran-json“ (CC BY-SA 4.0).
- Deutsche Übersetzung (Bubenheim/Elyas) und Audio (Mishary Alafasy) werden online von alquran.cloud bzw. islamic.network geladen.
- Schriften Amiri und Amiri Quran: SIL Open Font License (fonts/OFL-Amiri.txt).
- Quizfragen: Quellen stehen bei jeder Frage. Hadith-Nummern nach sunnah.com. Bitte von einer kundigen Person gegenlesen lassen.

## Freunde-Funktion einrichten (Supabase, kostenlos)
1. Auf supabase.com kostenlos registrieren → „New project“ (Region: Frankfurt, Passwort merken).
2. Links „SQL Editor“ → „New query“ → Inhalt von supabase-setup.sql einfügen → „Run“.
3. „Authentication“ → „URL Configuration“ → Site URL = deine Website (z. B. https://DEINNAME.github.io/nur/).
4. „Project Settings“ → „API“: Project URL und anon public Key in js/config.js eintragen.
5. Geänderte js/config.js auf GitHub hochladen.
