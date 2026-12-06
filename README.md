# Epochenbruch

2D-Roguelite-Kartenspiel fürs Handy (Browser-PWA, Hochformat, Touch).
Ein Run führt durch fünf Epochen – Fantasy, Steampunk, Modern Warfare, Cyberpunk, Sci-Fi.
Deine Klasse bleibt, ihr Deck wechselt mit jeder Epoche. Am Aktende kommt der **Epochenbruch**:
Karten, Relikte und Gold werden zu Zeitsplittern eingeschmolzen, eine Karte bleibt als Erbstück.

## Stand: Stufe 1
- Akt 1 (Fantasy) komplett spielbar mit der Klasse **Vorhut** (Paladin)
- Wegkarte mit Kampf, Elite, Rast, Händler, Ereignis und Boss (Der Lichverweser)
- 26 Karten, 7 Gegnertypen, 10 Relikte (Dauerboni), 4 Ereignisse
- Spezial **Schildbrecher** (lädt sich über ausgespielte Karten, mehrfach pro Kampf)
- Finisher **Urteil des Lichts** (lädt sich über Schaden, einmal pro Kampf, mit Kinematik)
- Partikel-, Licht- und Kamera-Engine auf Canvas (Glow, Strahlen, Shake, Hitstop, Zeitlupe)
- Epochenbruch-Screen: Erbstück wählen, Einschmelzen, Splitter-Bilanz
- Speichern auf der Wegkarte (localStorage), installierbar als PWA

## Bedienung
- Karte antippen → hebt sich, nochmal antippen spielt sie (bei mehreren Gegnern: Gegner antippen)
- Oder Karte nach oben ziehen und über dem Ziel loslassen
- Gegner antippen zeigt Absicht und Status

## Geplant
- Stufe 2: Tauschhaus (Splitter → neue Karten/Dauerboni), Akt 2 Steampunk, weitere Klassen
- Später: Akte 3–5, Sound und Musik

## Technik
Reines HTML/CSS/JS ohne Build-Schritt. `sw.js`: HTML network-first, Rest cache-first – bei Updates `VERSION` hochzählen.
