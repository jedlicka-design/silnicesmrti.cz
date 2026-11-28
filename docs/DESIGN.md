# Vizuální směr
Reference: screenshots Waze v references/. Světlá minimalistická navigace, nikoli kopie značky. Mapa je dominantní, nahoře navigační instrukce a vzdálenost k manévru, dole ETA, zbývající čas a km, rychlost v samostatném prvku. Vozidlo spíše v dolní části obrazovky. Směr jízdy nahoru, kamera nakloněná. Žádné herní mince, životy nebo skóre v MVP. Vlastní ikony a identita, nepoužívat logo Waze. Referenční screenshoty nejsou produkční assety.

Nejdřív neupravený Positron. Později Maputnik: import https://tiles.openfreemap.org/styles/positron, úprava vrstev, export lokálního style JSON. Odstranit rušivé POI, turistické a cyklo vrstvy, ponechat silnice, obce, případně budovy a lesy. Návrhová paleta: pozadí #F3F5F5, lesy #D4EAD7, vedlejší silnice #D3D7DA, hlavní #FFFFFF, budovy #E0E3E3, trasa #6454D7, zdržení #ECA83D, kolona #E45745. Barvy jsou výchozí návrh, lze ladit.

Později Kenney Car Kit (GLB/glTF), Three.js custom layer v MapLibre; zvětšení vozidel pro čitelnost, billboard s doprovodnou čitelnou bublinou. Starší Kenney reference jsou inspirace, nikoli požadavek modelovat mapu.
