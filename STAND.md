# Familienplaner – Stand 2.11.2026 (Version 11)

Zum Nachschlagen für spätere Updates. Keine Passwörter oder geheimen Schlüssel hier drin.

## Regel für Updates (Wunsch von Sascha)
Bei kleinen Anpassungen (Optik, Texte, Kleinigkeiten, Fehlerbehebungen) KEINEN Eintrag in site/neuigkeiten.js anlegen, damit kein „Was ist neu?“-Fenster bei allen Mitgliedern aufgeht. Nur bei neuen oder geänderten Funktionen einen Eintrag machen. VERSION und sw.js-Cache trotzdem hochzählen.

## Version 22.99: Brückenbauer schwerer: Maximale Laenge pro Strich, neue Level 3-6 (Mittelpfeiler, Treppe, Schlucht, hohe Mauer) mit mehreren Brueckenstuecken; Striche stoppen einander (Trestle moeglich); Staebe haften besser am Fels und werden an Felsen gekuerzt (kein Absatz am Anfang). Alle 6 Level per Test loesbar, ein langer Strich allein reicht nicht. Kein Neuigkeiten-Eintrag.
## Version 22.98: Brückenbauer: Level-Knoepfe 1-6 zum freien Auswaehlen; Start immer bei Level 1 (vorher sprang das Spiel zum gespeicherten Level). Kein Neuigkeiten-Eintrag.
## Version 22.97: Brückenbauer: gezeichnete Linien sind jetzt starre, schwere Koerper (fallen, wenn sie nicht auf den Felsen aufliegen, und tragen das Auto); Level 5 leichter (niedrigere Mauer, staerkerer Antrieb); Auto startet weiter links. Alle 6 Level per Test loesbar. Kein Neuigkeiten-Eintrag.
## Version 22.96: Testseite: neues Spiel "Brückenbauer" (Linien zeichnen, Auto faehrt per Physik von A nach B, begrenzte Tinte, 6 Level, Sterne, selbst gezeichnetes Auto) unter /spiele-test/#bruecke. Alle Level per Test als loesbar geprueft. Noch nicht in der Spielhalle. Kein Neuigkeiten-Eintrag.
## Version 22.95: Testseite: neues Spiel "Kettenbruch" (Breakout mit wandernden Bomben, Kettenreaktionen, 5 Level, leichte 3D-Optik, alles selbst gezeichnet) unter /spiele-test/#kette. Noch nicht in der Spielhalle. Kein Neuigkeiten-Eintrag.
## Version 22.94: Wandanzeige: Tipp auf einen Namen oeffnet Profil-Fenster (Flammen-Fortschritt, Spielwoche aus arcade_scores, Sternzeichen aus Monat-Tag, Tageshoroskop, Spruch des Tages). Daten werden nur beim Antippen geholt: wall-data what=profile_info, Zwischenspeicher Tabelle daily_extras (sql/update-41). Horoskop: horoscope-app-api.vercel.app (englisch) + Uebersetzung MyMemory; Spruch: api.zitat-service.de mit Filter + Reserveliste. Funktion wall-data v18 veroeffentlicht. Neuigkeiten 22.94.
## Version 22.93: Flammen-Uebersicht nicht mehr auf der Startseite, sondern per Tipp auf das eigene Bild oben (Fenster). Neuigkeiten 22.93 (Eintrag 22.92 ersetzt).
## Version 22.92: Flammen zaehlen nach Kalendertagen (Berlin) statt 24-h-Fenstern (Migration flammen_kalendertage, sql/update-40; Anzeige in App/Wand angepasst). Neue Karte "Deine Flammen" (Fortschritt) auf der Startseite. Neuigkeiten 22.92.
## Version 22.91: Wand: Schrift der Geburtstagsleiste in allen Farbwelten erzwungen schwarz. Kein Neuigkeiten-Eintrag.
## Version 22.90: Wandanzeige: Schrift in der Geburtstags-Leiste schwarz, Countdown unter den Namen groesser und heller. Kein Neuigkeiten-Eintrag.
## Version 22.89: Geburtstag im Profil (Spalte profiles.birthdate, nur eigene Familie lesbar, nur man selbst aendert; 9 Geburtstage einmalig aus dem Kalender uebernommen, vom Besitzer bestaetigt: Sascha, Meggy, Amy, zoey, Elii=Elena, Sam, Jan, Agnes, Leo=Leonie). Wandanzeige: Countdown "noch X Tage" unter dem Namen (wall-data liefert nur Monat-Tag, nie das Jahr; Funktion neu veroeffentlicht). Geschenke automatisch loeschen: noch NICHT gebaut (Besitzer will erst nur speichern). Neuigkeiten 22.89, sql/update-39.
## Version 22.88: Termine koennen auch alle 2 oder alle 3 Wochen wiederholt werden (recurrence "biweekly"/"triweekly"; app.js REC_WEEKS, Wandanzeige, Erinnerungs-Funktion reminders neu veroeffentlicht; DB-Pruefung events_recurrence_chk erweitert, sql/update-38). Neuigkeiten-Eintrag 22.88.
## Version 22.87: Spiele-Zeichenflaeche: nach Hintergrund/Bildschirm-aus wurde auf manchen Handys (Samsung) alles winzig oben links gezeichnet (Zoom der Zeichenflaeche ging verloren). kit.js stellt den Zoom beim Zurueckkehren wieder her, Mampfi setzt ihn bei jedem Bild neu. Kein Neuigkeiten-Eintrag.
## Version 22.86: Mampfi leichter: kleineres Labyrinth (11x13 statt 15x17, 60 statt 121 Punkte, Figuren groesser), Geister langsamer (0,72 statt 0,88 der Spielertempo), Rueckzug in die Ecken alle 24 s, Geister im Haus laenger (4,5 s Abstand), 4 Leben + 1 Leben bei 1500 Punkten, "Bereit?"-Pause vor jedem Start, Eingabe-Puffer 1,6 s, Wischen ab 9 px, Kraftpille 9 s. Bisher 28 Spiele von 6 Personen (Bestwert 3420). Dazu Erinnerungs-Push: gleicher Termin (z. B. aus Treffen, jede Zusage legt eigenen Eintrag an) kommt nur noch 1x je Familie, bei persoenlichen Eintraegen nur an die Beteiligten (Funktion reminders, jetzt auch im Repo). Kein Neuigkeiten-Eintrag.
## Version 22.85: Flappy: Kueken wird selbst gezeichnet statt als Emoji (auf dem iPhone zeigte das Emoji nur einen Kopf, auf Android das ganze Kueken; jetzt ueberall gleich, mit Fluegelschlag). Kein Neuigkeiten-Eintrag.
## Version 22.84: Minigolf (Spiele-Test): mehr Tempo bei kurzem Ziehen (max. Ziehweg 58 statt 110, Schlagstaerke x16), neue bewegte Hindernisse auf allen Bahnen: Windmuehlen, wandernde Bloecke, Beschleunigungsstreifen, Teleporter; mehr Animation (Ballspur, Funken, Konfetti, wehende Fahne, leuchtendes Loch, pulsierende Bumper). Alle 9 Bahnen per Suchlauf als loesbar geprueft. Kein Neuigkeiten-Eintrag.
## Version 22.83: Spiele-Testseite: neues Spiel Minigolf (9 Bahnen mit Wand, Sand, Wasser, Bumpern und beweglicher Schranke; Ziehen wie bei einer Steinschleuder; Bestwert = wenigste Schlaege, nur auf dem Geraet). Alle Bahnen per Suchlauf als loesbar geprueft. Nicht in der Spielhalle. Kein Neuigkeiten-Eintrag.
## Push (22.12.): Chat "Alle" schickt jetzt auch Push an verbundene Familien (Migration chat_alle_push, sql/update-37). Vorher bekam nur die eigene Familie des Absenders eine Meldung. push-send: Aufbewahrung 1 Tag statt 1 Stunde (TTL 86400), Sendefehler stehen als "push-fehler" in den Supabase-Protokollen. Funktion in Supabase neu veroeffentlicht. Keine App-Aenderung, kein Neuigkeiten-Eintrag.
## Version 22.82: Wandanzeige fragt wieder alle 15 Sekunden nach (vorher 60 s wegen Datenlimit; jetzt Supabase Pro). Bei unveraenderten Daten kommt weiter nur {same:true}. Kein Neuigkeiten-Eintrag.
## Version 22.81: Wandanzeige: Blaettern geht in 7-Tage-Schritten ab der Live-Ansicht (vorher fehlten Tage: Live bis 24., naechste Seite ab 28.). Kein Neuigkeiten-Eintrag.

## Version 22.80: Haus-Symbol in der App (Ladeansicht und Anmeldeseite) durch das Logo ersetzt. Kein Neuigkeiten-Eintrag.

## Version 22.79: Neues App-Icon (SP-Logo) und Ladebildschirm mit Logo und kreisender Ring-Animation (index.html, icon-*.png, apple-touch-icon.png, favicon.png, logo.png, manifest). Kein Neuigkeiten-Eintrag (Optik).

## Version 22.78: Wandanzeige: Wetter pro Tag in der Kopfzeile (Gladbeck, open-meteo.com, ohne Schluessel) und Geburtstags-Leiste ueber dem Kalender (naechste 14 Tage, "heute/morgen/in N Tagen"). Kein Neuigkeiten-Eintrag (Wandanzeige).

## Version 22.77: Wandanzeige: heute steht wieder in der Mitte (3 Tage zurueck, 3 voraus); die Aenderung aus 22.68 (gestern bis +5) ist zurueckgenommen. Kein Neuigkeiten-Eintrag.

## Version 22.76: Spielhalle: Bestenliste startet mit "Spiele" und "Diese Woche"; beim Wechsel zwischen Punkte und Spiele bleibt Woche/Allzeit stehen (vorher sprang es auf Allzeit). Kein Neuigkeiten-Eintrag.

## Version 22.75: Wunschliste: Link-Feld holt den Link aus eingefuegtem Text heraus (z. B. wenn beim Teilen Produktname plus Link kopiert wird) und erlaubt langen Text. Kein Neuigkeiten-Eintrag.

## Version 22.74: Mampfi: Labyrinth passt sich der Bildschirmhoehe an, damit alle vier Tasten ganz sichtbar sind. Kein Neuigkeiten-Eintrag.

## Version 22.73: Fehler aus 22.72 behoben: beim Aendern der Mampfi-Tasten war versehentlich fast das ganze Spielhalle-Design (spielhalle.css) geloescht worden, die Spieleliste sah kaputt aus. Datei wiederhergestellt; Mampfi-Tasten haben jetzt eine eigene Klasse (mpad), damit sie die Tasten anderer Spiele nicht stoeren. Kein Neuigkeiten-Eintrag.

## Version 22.72: Mampfi: Pfeiltasten groesser und enger zusammen (alles ohne Scrollen sichtbar). Kein Neuigkeiten-Eintrag.

## Version 22.71: Spielhalle: Mampfi heisst jetzt so (Anzeigename, Kennung bleibt mampfer) und hat Pfeiltasten unter dem Labyrinth (zusaetzlich zum Wischen). Kein neuer Neuigkeiten-Eintrag (Text 22.70 angepasst).

## Version 22.70: Spielhalle: neues Spiel "Mampfer" (Labyrinth, Wischen, 3 Leben, Level) mit Bestenliste; Spiel-Kennung mampfer (sql/update-36). Neuigkeiten-Eintrag 22.70.

## Version 22.69: Breakout Level 13 (Gitter) war nicht schaffbar (Stahlreihen ohne Luecke) -> Luecken eingebaut; alle 20 Level per Pruefskript auf Erreichbarkeit getestet. Kein Neuigkeiten-Eintrag.

## Version 22.68: Wandanzeige: Kalender nicht mehr scrollbar (alle Personen passen auf den Bildschirm, auch 5 Personen wie bei High Five), Live-Ansicht zeigt gestern bis +5 Tage (also auch das kommende Wochenende). Kein Neuigkeiten-Eintrag.

## Version 22.67: Tages-Chef: nur noch ein Feld fuer YouTube- oder Spotify-Link (wird am Link erkannt). Kein Neuigkeiten-Eintrag.

## Version 22.66: Tages-Chef: Song des Tages auch per Spotify-Link (neue Spalte daily_posts.sp, post_daily mit p_sp, sql/update-35). Neuigkeiten-Eintrag 22.66.

## Version 22.65: Spielhalle: Breakout hat 20 statt 10 Level (neue Muster 11-20, Tempo steigt bis Level 12 und bleibt dann gleich). Neuigkeiten-Eintrag 22.65.

## Version 22.64: Spielhalle: Reverse online (jeder am eigenen Handy mit Einladung). Neu: Tabelle reverse_games, Funktionen rv_invite/rv_poll/rv_answer/rv_state/rv_move/rv_forfeit (alle Zuege werden in der Datenbank geprueft), Push-Art "invite" (abwaehlbar), Einladungs-Hinweis in der Spielhalle (sql/update-34). Alte Funktion reverse_win entfernt, "Zu zweit am selben Handy" ohne Wertung. Neuigkeiten-Eintrag 22.64.

## Nachtrag 22.63 (nur Datenbank, keine neue App-Version): Rekord-Meldung auch bei Reverse (reverse_win und submit_score), siehe sql/update-33. Kein Neuigkeiten-Eintrag.

## Version 22.63: Spielhalle: Reverse zu zweit mit Wertung (Mitspieler und Farbe waehlen, Server-Funktion reverse_win schreibt dem Sieger seine Steine gut, Mitspieler nur aus eigener/verbundener Familie; Ergebnis 1..64). Neuigkeiten-Eintrag angelegt.

## Version 22.62: Spielhalle: Reverse mit Wertung gegen das Handy (Sieg = eigene Steine 33..64 als Ergebnis und Spielpunkte, submit_score-Zweig reverse, Constraint erweitert). Zu zweit weiter ohne Wertung. Neuigkeiten-Eintrag angelegt.

## Version 22.61: Spielhalle: Code knacken (Duell) entfernt (wurde nie gespielt): code.js geloescht, Einladungs-Hinweise in Spielhalle und App entfernt. Datenbank (duels, duel_* Funktionen) und alte Ergebnisse bleiben bestehen. Kein Neuigkeiten-Eintrag.

## Version 22.60: Spielhalle: Ballonjagd (ballon.js) und Huehnerjagd (huehner.js) aus spiele-test uebernommen, KIT.shell mit tools-Parameter; Reverse mit Computergegner (3 Stufen); sql/update-33 (submit_score ballon/huehner). Neuigkeiten-Eintrag angelegt.

## Version 22.59: Spielhalle: neues Spiel "Reverse" (reverse.js, 2 Spieler an einem Handy, noscore: keine Wertung/Bestenliste; Spielhalle blendet noscore-Spiele in Bestenliste aus). Neuigkeiten-Eintrag angelegt.

## Version 22.58: Spielhalle: Rekord-Meldung per Push (submit_score meldet neuen Bestwert an eigene und verbundene Familien, kind "record", abwaehlbar unter Benachrichtigungen; sql/update-32). Neuigkeiten-Eintrag angelegt.

## Version 22.57: Spielhalle: neues Spiel "Code solo" (codesolo.js, sql/update-31, submit_score-Zweig codesolo: Ergebnis (11-Versuche)*10, Spielpunkte /10). Neuigkeiten-Eintrag angelegt.

## Version 22.56: Spielhalle: Bestenliste neu geordnet (Umschalter Punkte/Spiele, Woche/Allzeit, Top 3 sichtbar, Rest aufklappbar, Spiele-Uebersicht mit Erstplatziertem je Spiel). Kein Neuigkeiten-Eintrag.

## Version 22.55: Push-Klick bei offener App: sw.js sucht jetzt das Fenster der Haupt-App (nicht Spielhalle/Wand) und springt dort zum Reiter; ist nur die Spielhalle offen, wird sie zur App umgeleitet. Kein Neuigkeiten-Eintrag.

## Version 22.54: Spielhalle: touch-action:none auf den Tasten (22.48) zurueckgenommen, weil die Tasten dadurch hakten. Stattdessen sperrt die Klasse "ingame" das Scrollen der Seite nur in den Action-Spielen (snake, flappy, frogger, breakout, weltraum). Kein Neuigkeiten-Eintrag.

## Version 22.53: Spielhalle: pro Spielrunde nur ein Ergebnis absenden (finish mit Sperre "done"), verhindert doppelte Eintraege und die Meldung "Zu schnell". Kein Neuigkeiten-Eintrag.

## Version 22.52: Snake: Vorzieh-Schritt bei Tastendruck (22.50) zurueckgenommen, Schlange wurde dadurch beim Steuern zu schnell. Tempo wie vorher, Richtungsspeicher bleibt bei 3. Kein Neuigkeiten-Eintrag.

## Version 22.51: Spielhalle: Meldung "Zu schnell - bitte kurz warten" (4-Sek-Sperre in submit_score) wird nicht mehr gezeigt, App wartet und sendet das Ergebnis nochmal. Kein Neuigkeiten-Eintrag.

## Version 22.50: Snake: Tastendruck wirkt sofort (Schlange zieht gleich weiter, statt auf den naechsten Takt zu warten), bis zu 3 Richtungen gemerkt. Kein Neuigkeiten-Eintrag.

## Version 22.49: Snake: Wischen reagiert schon waehrend des Wischens (vorher erst beim Loslassen), mehrere Wischer hintereinander. Kein Neuigkeiten-Eintrag.

## Version 22.48: Spielhalle: Tasten und Spielfeld (#stage) mit touch-action:none, Seite verrutscht beim Spielen nicht mehr; overscroll-behavior gegen Wisch-zum-Neuladen. Kein Neuigkeiten-Eintrag.

## Version 22.47: Chat-Anhaenge: Bild einlesen mit Ersatzwegen, Fehler und "Datei erhalten" werden als Meldung gezeigt (Foto kam nicht an). Kein Neuigkeiten-Eintrag.

## Version 22.46: Chat-Foto ging nicht raus: Das Datei-Auswahlfeld lag mitten in der Oberflaeche und war nach der Rueckkehr von der Kamera (App zeichnet neu) weg. Jetzt fest ausserhalb (attInput in extra.js). Kein Neuigkeiten-Eintrag.

## Version 22.45: Chat-Anhaenge: Sprachnachrichten (max 60 s), Bilder (werden verkleinert) und Dateien (max 5 MB). Privater Speicher chat-files, sql/update-30, Edge Function chat-cleanup (taeglich 03:30 per pg_cron, loescht Anhaenge nach 7 Tagen, Nachrichtentext bleibt). Neuigkeiten-Eintrag angelegt.

## Version 22.44: Push-Symbol: Statusleiste zeigte ein weisses Kaestchen (SVG geht dort nicht). Neu badge.png (weisses Haus, durchsichtig) und icon-192.png (blaues Bild in der Meldung), eingebunden in sw.js. Kein Neuigkeiten-Eintrag.

## Push (6.12.): push-send sendet jetzt mit urgency "high" (Android-Doze hielt Meldungen bis zum App-Oeffnen zurueck). Funktion in Supabase neu veroeffentlicht (Version 5). Keine App-Aenderung, kein Neuigkeiten-Eintrag.

## Version 22.43: Breakout 2: graue Stahlsteine knackbar (Feuerball geht durch/zerstoert sie, Sprengsteine beschaedigen sie 3 von 6). In Levels mit Stahl faellt alle 7 zerstoerte Steine ein Feuerball, wenn keiner aktiv/unterwegs ist. Hilfetext angepasst. Kein Neuigkeiten-Eintrag (Spielbalance).

## Version 22.42: Fehler behoben: Push-Meldungen ersetzten sich gegenseitig (gleiches tag je Art, z. B. "msg"). sw.js: tag = Art + ":" + Eintrag-ID, jede Meldung bleibt einzeln stehen. Kein Neuigkeiten-Eintrag.

## Version 22.41: Wischen zwischen den Reitern (extra.js, ganz unten): Wisch >80px waagerecht, nicht am Rand, nicht in Kalender-Woche/Eingabefeldern/scrollbaren Listen/festen Fenstern. Neuigkeiten-Eintrag 22.41.

## Version 22.40: Fehler behoben: Chat-Push oeffnet jetzt den richtigen Chat (Familie oder Alle) anhand der Nachricht (extra.js goTo). Ohne erkennbare Nachricht: Chat-Liste. Kein Neuigkeiten-Eintrag.

## Aufraeumen (29.11.): Jobs mit Status paid/declined/cancelled werden nach 30 Tagen automatisch geloescht (pg_cron "jobs-aufraeumen", taeglich 03:50, sql/update-29). Keine App-Aenderung, kein Neuigkeiten-Eintrag.

## Version 22.39: Fehler behoben: Titel in Zeilen mit vielen Knoepfen (z. B. Belohnung erreicht + Uebergeben) wurden auf Buchstabenbreite gequetscht. design.css: .row darf umbrechen, .grow Mindestbasis 9em. Kein Neuigkeiten-Eintrag.

## Version 22.38: Wunschliste: wer etwas gekauft hat, sehen nur Admins und der Kaeufer selbst (RLS marks_read, sql/update-28); alle anderen sehen nur "gekauft" (RPC wish_marked_ids). Geteilte Link-Seite zeigt keinen Kaeufernamen mehr (public_wishlist liefert bought_by null). Kein Neuigkeiten-Eintrag.

## Version 22.37: Wandanzeige: klarere, leuchtende Farbwelten (neutraler Grund, Farbverlauf in der Kopfleiste); frei waehlbare Farbe fuer Tasten und heutigen Tag (families.wall_btn_color/wall_today_color, sql/update-27; Farbfelder + Regenbogen-Schieber im Admin). wall-data neu veroeffentlicht. Neuigkeiten-Eintrag 22.37.

## Version 22.36: Pyramide (Gipfelstuermer): alle 20 Punkte eine Stufe, Thron ab 200 Punkten (vorher 10/100). Kein Neuigkeiten-Eintrag.

## Version 22.35: App-Farbwelt jetzt pro Person (profiles.theme, sql/update-26; Familie -> Meine Farbwelt). Vorgabe solange NULL = families.theme. Wand-Farbwelt weiter nur Admins (Verwalten -> Wandanzeige). Neuigkeiten-Eintrag 22.35.

## Version 22.34: Wandanzeige hat eigene Farbwelt (families.wall_theme, sql/update-25; Admin -> Wandanzeige -> Farbwelt; wall-data liefert family.theme; wand.css Bloecke html[data-wt]). Standard = bisherige helle Wand. wall-data in Supabase neu veroeffentlicht (Version 14). Neuigkeiten-Eintrag 22.34.

## Version 23 = 22.33: Neues dunkles Design (site/design.css nach styles.css), Kopfleiste mit Verlauf, Reiter mit Linien, Seite wackelt nicht mehr seitlich; Farbwelten pro Familie (families.theme, Admin -> Farbwelt: standard/spinne/eisen/gold/bronze/ozean; sql/update-24). Wandanzeige und wunsch.html noch hell. Neuigkeiten-Eintrag 22.33.\n\n## Version 22.32: Wunschlisten per Link teilen (site/wunsch.html, ohne Anmeldung; Tabelle wish_shares, Funktionen wish_share_enable/disable, public_wishlist, public_wish_mark; wish_marks.by_name; sql/update-23). Neuigkeiten-Eintrag 22.32.

## Version 22.31: Weltraum-Abwehr: keine Extra-Leben mehr (Herz-Kapsel entfernt). Kein Neuigkeiten-Eintrag.

## Version 22.30: Weltraum-Abwehr wird mit den Wellen schwerer (ab Welle 5 haben Aliens mehr Leben, alle 4 Wellen eins mehr; schnelleres Schiessen, ab Welle 12 Doppelschuss). Bleibt endlos, Punkte/Sterne unveraendert. Kein Neuigkeiten-Eintrag.

## DB-Nachtrag 27.11. (ohne Versionssprung): submit_score nimmt bei breakout/weltraum bis 5.000.000 Punkte an (vorher 60000, lange Weltraum-Spiele gingen verloren).

## Version 22.29: Spielhalle: Pong und Reaktion ersetzt durch Breakout 2 und Weltraum-Abwehr (spiele/breakout.js, weltraum.js, kit.js; sql/update-22). Spielpunkte = Ergebnis/50, max. 300. Alte pong/reaktion-Werte bleiben in der Datenbank. Neuigkeiten-Eintrag 22.29.

## Spiele-Test (ohne Versionssprung): Neues Spiel "Breakout 2" in site/spiele-test (10 Level, Steine mit Haerte 1-4, Stahl, Sprengsteine, Extras W/N/M/G/S/P/L, Schlaeger schiesst, Baelle teilen sich). Noch nicht in der Spielhalle; soll spaeter Pong ersetzen.

## Version 22.28: Punktekonto: Auf-/Zuklapp-Pfeil liegt nicht mehr unter dem Info-Knopf i. Kein Neuigkeiten-Eintrag.

## Version 22.27: Neues deutlich markieren: Beim Oeffnen eines roten Reiters (To-Do, Einkauf, Chat, Termine) bekommen neue Eintraege roetlichen Hintergrund und dicke Schrift; im Kalender zusaetzlich Karte "Neu eingetragen" mit Sprung zur Woche des Termins. Kein Neuigkeiten-Eintrag.

## Version 22.26: Wunschliste: oben Karte "Wunsch eintragen"; eigene Wuensche stehen eingeklappt mit dem eigenen Namen in der Familienkarte. Kein Neuigkeiten-Eintrag.

## Version 22.25: Wunschliste: "Meine Wuensche" ebenfalls aufklappbar (standardmaessig offen). Kein Neuigkeiten-Eintrag.

## Version 22.24: Wunschliste: Wuensche der anderen nach Familie gruppiert, darunter Namen mit Anzahl je Anlass (Weihnachten/Geburtstag/Sonstiges), Liste klappt per Tipp auf. Kein Neuigkeiten-Eintrag.

## Version 22.23: Admin: Haken "Erweitert" bei Aufgaben -> wiederkehrende Aufgaben mit Wochentagen und Kalender-Auswahl (task_templates.weekdays/cal_for, sql/update-21); To-Do: Aufgaben direkt unter Punktestand, Punktekonto aufklappbar. Neuigkeiten-Eintrag 22.23.

## Version 22.22: Anleitungen (ⓘ) fuer alle Spiele: Snake, Memory, Reaktion, Flappy, Frogger, Pong, Farbenspiel (mit Erklaerung, wie Ergebnis und Spielpunkte ⭐ berechnet werden); Bonbon-Match um Spielpunkte ergaenzt. Neuigkeiten-Eintrag 22.22.

## Version 22.21: Bonbon-Match: Knopf "Neu mischen" (1x pro Spiel, kostet keinen Zug) und Kombinationen zweier Sonder-Bonbons (Streifen+Streifen, Streifen+Bombe, Bombe+Bombe, Regenbogen+Streifen/Bombe/Regenbogen; +150 Punkte). Anleitung (ⓘ) ergaenzt. Neuigkeiten-Eintrag 22.21.

## Version 22.20: Wochensieger der Spielhalle: Funktion arcade_last_week (letzte abgeschlossene Woche Mo-Mo Berlin, Top 3 Familien + Top 3 Personen). Spielhalle: Karte "Wochensieger" mit Thron-Familie; App-Startseite: Thron-Hinweis in der Spielhalle-Karte. Neuigkeiten-Eintrag 22.20.

## Datenbank 22.19+: Push-Meldungen gehen nicht mehr an die Person, die etwas anlegt (Einkauf, Termine, neue Jobs). Migration push_ersteller_ausnehmen, sql/update-19-push-ersteller.sql. Keine App-Aenderung noetig.

## Version 22.19: Wuensche koennen bearbeitet werden (✎ neben ×: Titel, Link, Preis, Anlass, Notiz). Neuigkeiten-Eintrag 22.19.

## Version 22.18: To-do-Liste und Admin-Liste zeigen „erstellt von <Name>" (Feld created_by). Kein Neuigkeiten-Eintrag.

## Version 22.17: Punktekonto (Admin): Auswahl steht jetzt standardmaessig auf „Gutschreiben" (vorher „Abziehen"). Kein Neuigkeiten-Eintrag.

## Version 22.16: Duell-Einladung (Code knacken) kommt auch ausserhalb der Spielhalle an: Migration duell_einladung_push (duel_invite ohne Spielhallen-Pflicht, Trigger duel_push -> push-send mit tab 'duell', duels im Realtime), App zeigt Hinweisleiste #duelnote (duelCheck in extra.js, per Realtime/Start/Sichtbarkeit), goTo('duell') oeffnet die Spielhalle, Code knacken listet auch Offline-Personen. Spielhalle fragt Einladungen wieder alle 4 s. Neuigkeiten-Eintrag 22.16.

## Version 22.15: Samsung Internet dunkelt Spielhalle trotz color-scheme ab (Gold wird braun): meta color-scheme "light dark" + supported-color-schemes + prefers-color-scheme-Regeln in der Spielhalle. Falls es nicht hilft: Einstellung auf dem Handy (Samsung Internet Nachtmodus/Dunkelmodus fuer Webseiten). Kein Neuigkeiten-Eintrag.

## Version 22.14: Farben auf Android im Dunkelmodus (Samsung/Chrome "Webinhalte abdunkeln") verfaelscht (Bonbons braun, Ringe rötlich): meta color-scheme + :root color-scheme gesetzt (App: light dark, Wand: light; Spielhalle, Spiele-Test: dark). Kein Neuigkeiten-Eintrag.

## Version 22.13: Noch weniger Datenverbrauch: Wand fragt alle 60 s (statt 30 s). Spielhalle fragt im Hintergrund (Tab/Handy gesperrt) nicht mehr nach, Einladungen alle 8 s statt 4 s. Kein Neuigkeiten-Eintrag.

## Version 22.12: Datenverbrauch (Supabase-Egress 5 GB voll): Wandanzeige fragte alle 30 s die kompletten Daten inkl. Profilfotos ab. Jetzt: wall-data v13 schickt Profilfotos getrennt (what=photos, nur bei Aenderung), und bei unveraenderten Daten nur {same:true} (etag). wand.js merkt sich Etag/Fotos; Bild-des-Tages wird pro Schluessel nur einmal geholt (shotKey). Kein Neuigkeiten-Eintrag.

## Version 22.11: Abgesagte Treffen koennen vom Veranstalter (oder Admin seiner Familie) geloescht werden (Knopf im Treffen-Fenster, RPC delete_meetup, sql/update-17). Kein Neuigkeiten-Eintrag.

## Version 22.10: Push-Tap auf Termin: Kalender springt jetzt in die Woche des Termins (goTo in extra.js), danach blinkt der Eintrag. Vorher zeigte der Kalender nur die aktuelle Woche, der Termin war nicht auf der Seite. Kein Neuigkeiten-Eintrag.

## Version 22.9: Bild des Tages: Foto-Feld (#chefimg) liegt jetzt dauerhaft ausserhalb der neu gezeichneten Seite (chefInput() in app.js), Knopf "Bild auswaehlen oder aufnehmen" (ACT.chefPick). Ersetzt die Loesung aus 22.8. Kein Neuigkeiten-Eintrag.

## Version 22.8: Bild des Tages: Auf Samsung/Android meldet die Foto-Auswahl die Datei erst nach Rueckkehr in die App; die Seite wurde dazwischen neu gezeichnet und das Feld ersetzt (Anzeige "Keine ausgewaehlt"). Jetzt bleibt das Foto-Feld #chefimg beim Neuzeichnen erhalten (saveInputs/restoreInputs) und die Auswahl wird nachgeholt. Kein Neuigkeiten-Eintrag.

## Version 22.7: Bild des Tages: Foto-Umwandlung robuster (createImageBitmap mit Drehung, Fallback Bild-Element, Meldungen bei leerer Datei/falschem Format, Hinweis "Bild wird verarbeitet" und "Bild ausgewählt"). Kein Neuigkeiten-Eintrag.

## Spiele-Test (ohne Versionsnummer): eigene Testseite /spiele-test/ (site/spiele-test/index.html, eine Datei) mit Weltraum-Abwehr, Ballon-Pfeil, Reversi, Hühnerjagd. Nicht aus der App verlinkt, nicht in der Spielhalle, kein Neuigkeiten-Eintrag. Noindex.

## Version 22.6: Spielhalle: Info-Knopf (ⓘ) im Spiel mit Anleitung und Beispielbildern (Spiel-Feld help() in ARCADE.register; derzeit Bonbon-Match und Code knacken). Oeffnet beim ersten Start automatisch (localStorage arcade_help_<id>). Kein Neuigkeiten-Eintrag.

## Version 22.5: Push-Antippen: Aufleuchten 10 s und deutlich auffaelliger (blinkbig, gelb mit Glow); Zurueck-Taste (Handy/Browser) fuehrt erst zum Home-Reiter (extra.js navSync/popstate). Kein Neuigkeiten-Eintrag.

## Version 22.4: Snake: Pfeiltasten naeher beisammen (gleiche Groesse und Anordnung). Kein Neuigkeiten-Eintrag.

## Version 22.3: Flammen/Herz/Haufen auch an kleinen Profilbildern (Kopfzeile, Belohnungen, Wandanzeige-Überschriften; Klasse .flw.sm, kleinere Symbole und Glühen) und in der Pyramide (Symbole unter dem Namen, window.flameInfo / flameInfoW). Kein Neuigkeiten-Eintrag.

## Version 22.2: Avatar glueht/brennt nur noch, wenn alle 3 Flammen da sind (Flammen 1-3 zeigen sich weiter einzeln als Symbole). Kein Neuigkeiten-Eintrag.

## Version 22.1: Flammen auch auf der Wandanzeige (wall-data v12 liefert flames, wand.js flameWrapW, wand.css). Kein Neuigkeiten-Eintrag (Wunsch).

## Version 22.0 (18.11.2026): Grosses Update – sql/update-17-flammen-karte-duell.sql, neue Datei site/extra.js (vor app.js geladen)
- Ladebalken beim Start (S.booting, viewLoading) statt flackerndem Reiter. Chat nicht mehr auf der Startseite (Wandanzeige behaelt ihn).
- "i"-Knopf (info(key), Texte in extra.js INFO) ersetzt die kleinen Hinweistexte in den Reitern.
- Rote Reiter bei Neuem (Chat, Aufgaben/Jobs, Einkauf, Termine): localStorage tabseen_<reiter>, tabNew/tabMark. Admin-Schalter families.red_tabs_on.
- Push-Tipp springt zum Reiter + Eintrag (push-send: tab/item, sw.js notificationclick, ?go=&item=, data-item, Klasse blinkme). Schalter families.push_blink_on.
- Flammen: ein Symbol (flame|heart|poop) fuer alle drei. Flamme 1 = App geoeffnet X Tage in Folge (flame1_days), Flamme 2 = Interaktion Y Tage (flame2_days), Flamme 3 = X Aufgaben pro Woche (flame3_tasks, Avatar brennt). Gleitende 24 Std (flame_state, flame_bump/flame_open/flame_week), jede Flamme geht einzeln aus. Stimmungspunkte setzen weiter um 0 Uhr zurueck. Schalter families.flame_on.
- Weitergeben-Karte (UNO-Look): pass_task(p_task, p_to), Fixpreis families.pass_price (Standard 10), offen oder an Person, bleibt offen bis jemand uebernimmt, nur eigene Familie, point_log kind 'pass'. Schalter families.pass_on.
- Spielhalle: Duell "Code knacken" (spiele/code.js, Tabellen duels/duel_secrets/duel_guesses, RPC duel_invite/answer/guess/forfeit/poll/state, Polling). Nur live wenn beide online, familienuebergreifend. Punkte vergibt die DB: Sieg 30, Niederlage 5, Unentschieden 10, Aufgabe 15 (arcade_scores game 'code').
- Admin: Karte "Flammen, Karte & Meldungen" (cardSettings in extra.js).
- Offen: Alexa-Skill auf Eis, weitere UNO-Karten, wochenweise neue Spiele.

## Version 21.11: Treffen: Zusage legt automatisch Termin im Kalender an (events.meetup_id, Trigger meetup_invite_event / meetup_cancel_events, keine Push dafuer)

## Version 21.10: Treffen: Teilnahme bestaetigen erst ab Beginn (auch in finish_meetup), Push-Titel "Neuer Job wurde eingestellt" (Jobs + Treffen-Einladung)

## Version 21.9: Treffen: kompakte Liste, Details und Neu-Anlegen in eigenen Fenstern

## Version 21.8: Treffen: Teilnehmerliste mit Name + zwei Haken (kommt / kommt nicht), ohne Neuigkeiten-Fenster

## Version 21.7: Treffen im Reiter Jobs (meetups, meetup_invites, create_meetup/answer_meetup/finish_meetup/cancel_meetup, 10 Punkte bei Zusage nach Bestaetigung). Bewusst OHNE Neuigkeiten-Fenster (Wunsch). Jobs fuer mehrere Mitglieder: Push wie bei Einzel-Jobs.

## Version 21.6: Jobs fuer mehrere Mitglieder (create_jobs, app.job_silent = keine Push bei mehreren)

## Version 21.5: Spielhalle: "Jetzt online / spielt gerade" (Tabelle arcade_presence, Ping alle 20 Sek., online = Ping < 60 Sek.) und "zuletzt gespielt von" pro Spiel (Funktionen arcade_ping/arcade_leave/arcade_online/arcade_last) - sql/update-16-spielhalle-online.sql

## Version 21.4: Verwalten: Knopf Nicht ok (Aufgabe zurueck auf offen)

## Version 21.3: Stimmungs-Punkte (5 Stk.) werden um 0 Uhr (Europe/Berlin) zurueckgesetzt statt 24-Std-Sperre (DB-Funktion mood_award, sql/update-8-stimmung.sql)

## Version 21.2: Chat: Kopfleiste mit Zurueck-Pfeil bleibt sichtbar (sticky unter der oberen Leiste, --twh)

## Version 21.1: Chat im WhatsApp-Stil (Chat-Liste, Raum oeffnen, Sprechblasen, Ungelesen-Zaehler per localStorage chatseen_<raum>); S.chatRoom null=Liste

## Version 21.0: Chat-Raeume (messages.scope family|all, RLS: all sichtbar fuer verbundene Familien; Umschalter nur bei verbundener Familie; Wandanzeige/Push nur Familienraum) – sql/update-15-chat-raeume.sql

## Version 20.9: Spielhalle: Bonbon-Match (spiele/bonbon.js, game-ID bonbon, Punkte = Score/100 max 300)

## Version 20.8: Spielhalle: Siegertreppchen + Wochen-Countdown; Woche = Kalenderwoche ab Montag 0 Uhr Berlin (arcade_*-Funktionen, p_days=7)

## Version 20.7: Spielhalle als App-Layout, Bestenliste Familien+Personen (Funktion arcade_people)

## Version 20.6: Spielhalle: Farbenspiel (spiele/farben.js, game-ID farben, Punkte = Runden*2 max 200)

## Version 20.5: Spielhalle: Pfeiltasten als Kreuz (runter unten)

## Version 20.4: Spielhalle: grosse Steuerungstasten mit mehr Abstand, Pong mit Links/Rechts-Tasten

## Version 20.3: Startseite: Spielhalle-Karte mit Familien-Bestenliste (7 Tage) und weiter oben

## Version 20.2: Spielhalle um Flappy, Frogger, Pong erweitert (spiele/flappy.js, frogger.js, pong.js; Punkte-Regeln in submit_score)

## Version 20.1: Wandpanel: Bild des Tages klein im Eck oben links statt automatischem Bildschirmschoner (Antippen = 3 Min gross)

## Version 20.0: Spielhalle (eigene Seite site/spielhalle/, Spiele in spiele/, Tabelle arcade_scores, Funktionen submit_score/arcade_board/arcade_battle/arcade_me)

## Version 19.0: Reiter Jobs (Tabelle jobs, Funktionen create/answer/finish/pay/reopen/cancel_job, Push, push-send user_ids)

## Version 18.3: Termin-Formular mit Auswahl Termin / Geburtstag

## Version 18.2: Termin-Formular aufgeraeumt (Haken Mehrere Tage / Mit Uhrzeit, Geburtsjahr nur bei jaehrlich)

## Version 18.1: Mehrtägige Termine (Feld Letzter Tag beim Eintragen/Ändern, Anzeige bis …)

## Version 18.0: Admin-Seite ⚙️ Verwalten, Oberfläche für alle gleich

## Version 17.1: Familien verbinden per Code (family_links, link_code; nur Wunschlisten geteilt)

## Version 17.0: Wunschliste (Reiter Wünsche, Tabellen wishes + wish_marks; Wünschender sieht Gekauft-Haken nicht, per RLS)

## Version 16.3: Tages-Chef für alle Familien (Reihenfolge: chef_order, dann übrige nach Beitritt; Funktion family_chef_order, App chefFor, wall-data)

## Version 16.2: Passwort vergessen (E-Mail-Link, supabase resetPasswordForEmail) + Passwort ändern unter Familie. Voraussetzung: in Supabase unter Authentication -> URL Configuration muss die Site URL auf https://familienplaner.pagemaster77.workers.dev stehen (und dort als Redirect URL erlaubt sein).

## Version 16.1: Krone über dem Profilbild des Tages-Chefs (window.CHEF_ID, crownWrap in stimmung.js)

## Version 16 (15.11.2026): Tages-Chef. Reihum Amy, Elena, Sophie, Meggy, Sascha (families.chef_order, Start 15.11.). Chef stellt Bild und/oder YouTube-Link ein, bekommt einmal pro Tag 5 Punkte. Bild erscheint nach 3 Min ohne Berührung als Bildschirmschoner auf der Wand (nachts und bei SOS nicht); in der App Karte auf Start. Bilder werden nach 14 Tagen gelöscht.

## Version 15.3 (15.11.2026): Neuigkeiten-Popup nach Updates. Datei site/neuigkeiten.js: Liste NEWS (neueste zuerst); bei jedem Update dort oben einen Eintrag mit neuer Version einfügen (gleiche Nummer wie VERSION in app.js). Das Fenster erscheint einmal pro Gerät (localStorage "newsSeen"), zeigt alles seit dem letzten Mal (max. 5), nicht auf Wandanzeige/Tablet-Ansicht.

## Version 15 (15.11.2026): Stimmung. Karte „Wie geht’s dir heute?“ auf Start; Ring um das Profilbild (gut = bunter Verlauf, geht so = gelb, schlecht = rot, Hilfe = blinkend rot mit SOS). Gilt 24 Stunden. Hilfe schickt nur den Eltern (Admins) eine Push-Meldung, Wand zeigt Banner und Ton. Dateien: site/stimmung.js, DB-Spalten profiles.mood/mood_at

## Version 14.10: Wandtöne deutlich lauter; rote Zahl + Blinken an To-Do/Einkauf/Chat bei Neuem (verschwindet beim Öffnen)

## Version 14.8: Wand-Klingeltöne: Chat (Zweiklang), Termin in 10 Min (Ding-Dong), neu auf Liste (Blubb), Punkte vergeben (Münze); nur Wand, nachts stumm, im Menü schaltbar

## Version 14.7: Pyramide spielt eigene Trompeten-Fanfare (laenger mit Thron)

## Version 14.6: Wandanzeige mit Tönen (Tick, Wusch beim Wischen/Blättern); im Menü ein-/ausschaltbar, nachts stumm

## Version 14.4: Wandanzeige-Menü (Familienname antippen): Seite neu laden, Kiosk beenden, Neustart; Hilfsprogramm pi/wand-helper.py auf dem Pi

## Version 14.3: Termine-Ansicht in der App beginnt mit HEUTE (7 Tage ab heute, heute farbig markiert); Wischen zurück = Rückblick

## Version 14 (6.11.2026)
- Wiederkehrende Aufgaben: in 14.2 wieder entfernt (nicht gewünscht); Cron-Job abgeschaltet
- Termin-Erinnerungen per Push (Cron `event-reminders`, alle 5 Min; nur eigene Termine, keine Google/iCloud-Termine)
- Geburtstage mit Geburtsjahr: Titel zeigt das Alter, z. B. „Oma (77)“ (App und Wandanzeige)
- Datensicherung: automatisch sonntags (Cron `weekly-backup`, Funktion `backup`, Bucket `backups`, letzte 12), plus Knopf „Sicherung herunterladen“ unter Familie (Admin)
- Wandanzeige-Nachtmodus: 22–6 Uhr dunkel mit schwacher Uhr nach 60 s ohne Berührung; Antippen weckt (Konstanten NIGHT_FROM/NIGHT_TO in wand.js)
- Belohnung erreicht: Konfetti, Banner und Trompeten-Fanfare (`feier.js`, selbst erzeugter Ton, einmal pro Belohnung und Gerät; nachts auf der Wand still). Ton wird nach der ersten Berührung freigeschaltet.
- SQL-Änderungen dieser Version wurden direkt per Supabase-Verbindung eingespielt (Tabelle `task_templates`, Spalte `events.birth_year`, pg_cron, Bucket `backups`).

## Was die App kann
- Profile (Name, Farbe, kleines Foto oder Symbol), Familie per Einladungscode, Familienname änderbar (Admin)
- Admin-Rechte: wer die Familie anlegt, ist Admin; Admins vergeben Admin-Titel, ändern den Familiennamen, löschen Chat-Nachrichten, vergeben Punkte
- To-Do mit Punkten (Punkte nur durch Admins; selbst angelegte Aufgaben der Kinder zählen 0 Punkte)
- Aufgaben können mehreren ausgewählten Mitgliedern zugewiesen werden (nichts gewählt = für alle); Aufgaben, Einkaufseinträge und Gerichte sind über ✎ änderbar (abgehakte Einkaufseinträge: ✎ → „Wieder auf die Liste“ mit neuer Menge)
- Belohnungen: Admins legen pro Mitglied fest, was es bei X Punkten bekommt (Karte „Belohnungen“ im To-Do-Tab); „Übergeben“ hakt sie ab
- Einkaufsliste, Chat, Essensplan und -wünsche (Bild, Rezept, Zutaten → Einkaufsliste, Chefkoch-Link-Import)
- Kalender: eigene Termine plus Import per iCal-Link (Google/iCloud, nur lesend)
- Tablet-Ansicht `#display` (mit Anmeldung) mit großem Monats-/Wochenkalender
- Push-Meldungen (pro Gerät aktivieren; pro Art einstellbar: Einkauf, Aufgaben, Chat, Termine). iPhone nur mit App auf dem Home-Bildschirm. Importierte Google-Termine lösen keine Meldung aus.
- Wandanzeige `wand.html`: nur ansehen, ohne Anmeldung, Kopplung per 6-stelligem Code (Familie → Wandanzeige)

- Alexa-Skill „Familien Planer“: Einkaufsliste per Sprache (Artikel hinzufügen, vorlesen). Jede Familie legt ihn selbst in der Alexa-Entwicklerkonsole an (Entwicklungsphase, keine Veröffentlichung). Anleitung und Text: Ordner `alexa/`. Kopplung per Code (Familie → Alexa). Stand 30.10.: läuft und getestet im Alexa-Simulator (Skill „Familien Planer“, Entwicklungsphase, Konto des Nutzers; Kopplung klappt, Artikel landen in der App). Sprechen: „Alexa, sag Familien Planer, setze Kaffee auf die Einkaufsliste“ (Name muss immer mit). Echtheitsprüfung der Anfragen (verify.ts) liest Zertifikat selbst aus, weil die Supabase-Laufzeit X509-Felder nicht liefert. Echte Geräte (Echo, Alexa-App) antworten trotz Entwicklungsmodus und vollständiger Angaben mit „wird auf diesem Gerät nicht unterstützt“, Vermutung: Alexa+ führt Entwickler-Skills nicht aus (nicht bestätigt). Vergleichstest 30.10.: Auch Amazons eigener Hello-World-Beispielskill („test eins“) meldet auf allen Geräten dasselbe, also liegt es nicht am Skill. Amazons Hilfe nennt Alexa+ als Grund (Entwickler-Skills auf echten Geräten wohl nicht unterstützt, Simulator geht). Erneut testen, wenn Amazon das ändert. Entscheidung 30.10.: Alexa+ bleibt, kein Ersatz-Knopf in der App; Skill ruht. Aufrufname im Skill zuletzt „sascha planer“ (Modell-Datei im Ordner alexa/ nennt noch „familien planer“). Zweite Familie: erst anlegen, wenn der Test auf echten Geräten klappt.

## Wo was liegt
- Seite: https://family-kleiner-peters-siuda.netlify.app (Netlify, baut automatisch aus GitHub `pagemaster77/familienplaner`, Zweig `main`, Ordner `site/`)
- Datenbank/Funktionen: Supabase-Projekt `wpiqwoprnoasuckrdwlr`
- Edge Functions: `ical-proxy`, `recipe-import`, `push-send` (nur von der Datenbank aufgerufen), `wall-data` (Wandanzeige, ohne Login, geschützt durch Zugangs-Token), `alexa-skill` (ohne Login, prüft Amazon-Signatur)
- SQL-Änderungen: Ordner `sql/` (ältere Stände) plus Migrationen direkt in Supabase: `push_notifications`, `wall_token`, `wall_pairing`, `alexa_skill`, `tasks_assignees_rewards`
- Tabellen: families (mit `wall_token`), profiles, tasks, shopping_items, messages, meals, events, push_subs, push_config (gesperrt, enthält Push-Schlüssel), wall_pairings (gesperrt), alexa_links und alexa_pairings (gesperrt), rewards (Belohnungen; tasks hat zusätzlich `assignees`)

## Update einspielen (Ablauf)
1. Änderung im Ordner `site/` bzw. `supabase/functions/`, Datenbank per Supabase-Migration
2. Commit mit Autor `pagemaster77 <pagemaster77@users.noreply.github.com>` und Push auf `main` (sonst blockiert Netlify: „Unrecognized Git contributor“)
3. Netlify veröffentlicht nach ca. 1 Minute, aber nur bei Änderungen in `site/` oder `netlify.toml` (spart Credits; Gratis-Tarif hat 300 Credits pro Monat, jede Veröffentlichung kostet welche). Am 30.10. waren 75 % verbraucht. Version steht unter Familie ganz unten; `VERSION` in `site/app.js` und Cache-Name in `site/sw.js` bei jedem Update erhöhen
4. Edge Functions separat über Supabase deployen (nicht Teil des Netlify-Baus)

## Bekannte Grenzen
- Kalender nur lesend (kein Zurückschreiben nach Google/iCloud)
- Netlify-Schild „Powered by Netlify“ kann unten rechts erscheinen (in Netlify abschaltbar)
- Nur ein Git-Nutzer im Netlify-Gratis-Tarif bei privaten Repos (Repo ist aktuell öffentlich)
- Push auf iPhone nur über Home-Bildschirm-App; Zustellung nicht von hier testbar

## Ideen für später
- Kalender zurückschreiben, Wandanzeige: Wetter / Schriftgrößen für das echte Tablet, Chat auf der Wand ausblendbar


## Version 12.2: Termine ganztägig (events.all_day), Geburtstage ohne Uhrzeit

## Version 12.1 (3.11.2026): Termine lange gedrückt halten = ändern oder löschen, Wiederholungs-Text entfernt

## Version 12 (3.11.2026)
- Erledigte Aufgaben warten auf Freigabe ("Wartet auf Freigabe"). Punkte zaehlen erst, wenn ein Admin "Freigeben" drueckt (tasks.approved). Admin-Haken = sofort freigegeben. Kinder koennen Freigegebenes nicht zuruecknehmen.
- Beim Aendern einer Aufgabe (Stift) koennen Admins die Punkte aendern.
- Termine: Wiederholung Nein / jede Woche / jeden Monat / jedes Jahr (events.recurrence), in App und Wandanzeige. Loeschen entfernt alle Wiederholungen.
- Hosting: Cloudflare Workers (familienplaner.pagemaster77.workers.dev), Deploy automatisch bei Push auf main (wrangler.jsonc). Netlify noch nicht abgeschaltet.
