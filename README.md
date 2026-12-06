# Epochenbruch

2D-Roguelite-Kartenspiel fürs Handy (Browser-PWA, Hochformat, Touch).
Ein Run führt durch fünf Epochen – Fantasy, Steampunk, Modern Warfare, Cyberpunk, Sci-Fi.
Deine Klasse bleibt, ihr Deck wechselt mit jeder Epoche. Am Aktende kommt der **Epochenbruch**:
Karten, Relikte und Gold werden zu Zeitsplittern eingeschmolzen, eine Karte bleibt als Erbstück.

## Stand: Stufe 2
- **Alle 5 Akte spielbar mit der Vorhut:** Paladin → Taucheranzug-Koloss → Breacher → Chrom-Brecher → Exo-Marine
- Je Epoche: eigene Kulisse mit Ambient (Glut, Blasen, Asche, Regen, Schwebeteilchen), 6 Gegner + Boss,
  eigene Karten-Namen/Symbole, 2 Epochen-Unikate, eigene Spezialattacke und eigener Finisher
  (Urteil des Lichts · Druckkammer-Kollaps · Luftschlag · Systemabsturz · Singularität)
- **Ausrüstung:** Waffe + Rüstung (30 Gegenstände), sichtbar an der Figur, aus Elite-Kämpfen, Händler, Ereignissen und Tauschhaus
- **Verbesserte Karten** mit rotierendem Kristallrahmen, Strahlen, Funkeln und stärkeren Treffereffekten
- **Epochenbruch → Tauschhaus:** Karten, Relikte, Ausrüstung und Gold werden zu Zeitsplittern; im Tauschhaus der nächsten Epoche tauschst du sie gegen Karten, Dauerboni und Ausrüstung. Ein Erbstück überdauert.
- Werte skalieren je Akt (Karten ×1,0 bis ×1,8, Gegner entsprechend stärker)

## Bedienung
- Karte antippen → hebt sich, nochmal antippen spielt sie (bei mehreren Gegnern: Gegner antippen)
- Oder Karte nach oben ziehen und über dem Ziel loslassen
- Gegner antippen zeigt Absicht und Status

## Geplant
- Weitere Klassen (Schütze, Arkanist, Schatten)
- Sound und Musik

## Technik
Reines HTML/CSS/JS ohne Build-Schritt. `sw.js`: HTML network-first, Rest cache-first – bei Updates `VERSION` hochzählen.
