/* Neuigkeiten-Fenster: zeigt nach einem Update einmal pro Gerät, was neu ist.
   Neue Version? -> oben in NEWS einen Eintrag einfügen (neueste zuerst). Der Rest läuft von selbst. */

const NEWS = [
  { v: "22.94", date: "30.12.2026", items: [
    "An der Wandanzeige: Tippe auf einen Namen. Dann siehst du die Flammen, die Spielwoche, das Sternzeichen mit Tageshoroskop (wenn der Geburtstag im Profil steht) und einen Spruch des Tages."
  ] },
  { v: "22.93", date: "30.12.2026", items: [
    "Tippe oben auf dein Bild: Dort siehst du „Deine Flammen“ und wie viele Tage oder Aufgaben dir noch für jede Flamme fehlen, wie viele Tage oder Aufgaben dir noch für jede Flamme fehlen. Außerdem zählen die Flammen jetzt pro Kalendertag, nicht mehr in 24-Stunden-Fenstern."
  ] },
  { v: "22.89", date: "29.12.2026", items: [
    "Dein Geburtstag steht jetzt in deinem Profil (unter „Mein Profil“) und lässt sich dort ändern. In der Wandanzeige steht unter jedem Namen, wie viele Tage es noch bis zum Geburtstag sind. Das Geburtsjahr wird dort nicht angezeigt."
  ] },
  { v: "22.88", date: "27.12.2026", items: [
    "Termine können sich jetzt auch alle 2 oder alle 3 Wochen wiederholen, nicht nur jede Woche. Du findest es im Termin-Formular unter „Wiederholen“. Gilt auch für die Wandanzeige und die Erinnerungen."
  ] },
  { v: "22.70", date: "19.12.2026", items: [
    "Neues Spiel in der Spielhalle: Mampfi. Ein Labyrinth, in dem du alle Punkte frisst und Gespenstern ausweichst. Mit großen Punkten kannst du die Gespenster sogar jagen. Mit Pfeiltasten oder Wischen, Bestenliste und Spielpunkten."
  ] },
  { v: "22.66", date: "15.12.2026", items: [
    "Song des Tages: Der Tages-Chef kann jetzt auch einen Spotify-Link einstellen (Song, Album oder Playlist). Alle können ihn direkt in der App anhören."
  ] },
  { v: "22.65", date: "07.12.2026", items: [
    "Breakout hat jetzt 20 Level statt 10. Die neuen Level 11 bis 20 haben neue Muster wie Herz, Spirale, Käfig und einen zweiten Endgegner."
  ] },
  { v: "22.64", date: "07.12.2026", items: [
    "Reverse online: Jeder spielt an seinem eigenen Handy. Du lädst eine Person ein, sie bekommt eine Nachricht und nimmt in der Spielhalle an. Dann seid ihr abwechselnd dran, der Sieger bekommt seine Steine als Punkte. Die Einladungs-Nachricht kannst du in den Einstellungen abwählen."
  ] },
  { v: "22.63", date: "07.12.2026", items: [
    "Reverse zu zweit: Vor dem Spiel wählst du Mitspieler und Farbe (Schwarz oder Weiß). Auf dem Brett stehen die Namen, und wer gewinnt, bekommt seine Steine als Punkte. Als Gast spielt ihr ohne Wertung."
  ] },
  { v: "22.62", date: "07.12.2026", items: [
    "Reverse: Gewinnst du gegen das Handy, zählen deine Steine als Punkte (33 bis 64) und kommen in die Bestenliste. Zu zweit an einem Handy gibt es weiterhin keine Wertung."
  ] },
  { v: "22.60", date: "07.12.2026", items: [
    "Spielhalle: Drei neue Spiele. 🎈 Ballonjagd (Ballons mit Pfeilen zerteilen), 🐔 Hühnerjagd (60 Sekunden Hühner abschießen) und bei Reverse kannst du jetzt auch gegen das Handy spielen (Leicht, Mittel, Schwer)."
  ] },
  { v: "22.59", date: "07.12.2026", items: [
    "Spielhalle: Neues Spiel „Reverse“ ⚫⚪ für zwei Spieler an einem Handy. Schwarz gegen Weiß, abwechselnd Steine legen und die des Gegners einklemmen. Das Spiel hat keine Bestenliste."
  ] },
  { v: "22.58", date: "07.12.2026", items: [
    "Rekord-Meldung: Wenn jemand in der Spielhalle einen neuen Rekord aufstellt (auch in den verbundenen Familien), bekommst du eine Meldung aufs Handy. Abstellen kannst du das unter „Benachrichtigungen“ beim Punkt „🏆 Neuer Rekord in der Spielhalle“."
  ] },
  { v: "22.57", date: "07.12.2026", items: [
    "Spielhalle: Neues Spiel „Code solo“ 🔓. Knacke den Farbcode des Computers allein in 10 Versuchen. Je weniger Versuche, desto mehr Punkte. Die Bestenliste ist außerdem übersichtlicher: oben „Punkte“ oder „Spiele“ wählen, die ersten 3 Plätze sind sichtbar, den Rest klappst du per Pfeil auf."
  ] },
  { v: "22.45", date: "06.12.2026", items: [
    "Chat: Du kannst jetzt kurze Sprachnachrichten (bis 1 Minute), Fotos und Dateien (bis 5 MB) schicken. Büroklammer = Datei oder Bild, Mikrofon = aufnehmen. Anhänge werden nach 7 Tagen automatisch gelöscht, der Text der Nachricht bleibt."
  ] },
  { v: "22.41", date: "02.12.2026", items: [
    "Wischen zwischen den Reitern: Mit dem Finger nach links oder rechts über den Bildschirm wechselst du zum nächsten oder vorherigen Reiter. Im Kalender wischst du weiter die Woche um, in Listen zum Seitwärtsscrollen und in Spielen bleibt alles wie bisher.",
  ] },
  { v: "22.37", date: "28.11.2026", items: [
    "Wandanzeige: Die Farbwelten sind jetzt klarer und leuchtender. Admins können dazu die Farbe der Tasten und des heutigen Tages frei wählen (Farbfelder oder Regenbogen-Schieber) unter „Verwalten“ → „📺 Wandanzeige“.",
  ] },
  { v: "22.35", date: "28.11.2026", items: [
    "Farbwelt für jeden selbst: Unter „Familie“ → „🎨 Meine Farbwelt“ wählt jede Person ihre eigene Farbe für die App. Wer noch nichts gewählt hat, behält die bisherige Farbe. Die Farbe der Wandanzeige stellen weiterhin die Eltern (Admins) unter „Verwalten“ ein.",
  ] },
  { v: "22.34", date: "28.11.2026", items: [
    "Wandanzeige mit Farbwelt: Ein Admin kann unter „Verwalten“ → „📺 Wandanzeige“ die gleichen Farbwelten wie in der App auch für das Display wählen. „Standard“ bleibt die bisherige helle Wand.",
  ] },
  { v: "22.33", date: "27.11.2026", items: [
    "Neues Design: Die App ist jetzt dunkel, mit Farbverlauf in der Kopfleiste und klaren Linien zwischen den Reitern.",
    "Farbwelten: Ein Admin kann unter „Verwalten“ → „🎨 Farbwelt“ für die ganze Familie wählen: Standard, Spinnenheld (Rot und Blau), Eisenheld (Rot und Gold), Gold, Bronze oder Ozean (Blau).",
  ] },
  { v: "22.32", date: "27.11.2026", items: [
    "Wunschlisten teilen: In „Wünsche“ den Namen aufklappen und „🔗 Liste teilen“ antippen. Der Link geht per WhatsApp & Co. an Oma, Opa, Tanten … Sie brauchen kein Konto, sehen die Wünsche und können „Gekauft“ anhaken (mit ihrem Namen), damit nichts doppelt gekauft wird. Jeder kann seine eigene Liste teilen, auch die Kinder. Mit „🚫 Link beenden“ ist der Link wieder tot.",
  ] },
  { v: "22.29", date: "27.11.2026", items: [
    "Spielhalle: Zwei neue Spiele! „Breakout 2“ mit 10 Leveln, Extras (Schläger größer oder kleiner, Bälle teilen sich, Schläger schießt) und Steinen mit verschiedenen Härtegraden. Und „Weltraum-Abwehr“: Aliens abwehren und Extras sammeln. Beide bringen Spielpunkte ⭐ und kommen in die Bestenliste.",
    "Pong und Reaktion gibt es in der Spielhalle nicht mehr. Alte Punkte bleiben erhalten.",
  ] },
  { v: "22.23", date: "24.11.2026", items: [
    "Admin: Aufgaben mit Haken „Erweitert“ – dann kannst du wiederkehrende Aufgaben anlegen. Wochentage anhaken (auch mehrere) und per Liste wählen, in welchem Kalender sie bei den Kindern erscheinen sollen. Die Aufgabe kommt dann an diesen Tagen von selbst in die To-Do-Liste.",
    "To-Do: Die Aufgaben stehen jetzt direkt unter dem Punktestand. Das Punktekonto lässt sich ein- und aufklappen.",
  ] },
  { v: "22.22", date: "23.11.2026", items: [
    "Spielhalle: Jedes Spiel hat jetzt oben rechts einen Info-Knopf ⓘ mit einer Anleitung. Dort steht auch, wie die Punkte berechnet werden und wie viele ⭐ es fürs Punktekonto gibt (zum Beispiel bei Memory). Beim ersten Spielen öffnet sich die Anleitung von selbst.",
  ] },
  { v: "22.21", date: "23.11.2026", items: [
    "Bonbon-Match: Neuer Knopf „Neu mischen“ unter dem Spielfeld. Du darfst ihn einmal pro Spiel drücken, wenn du keine gute Möglichkeit mehr siehst. Das kostet keinen Zug.",
    "Bonbon-Match: Sonder-Bonbons lassen sich jetzt miteinander tauschen. Zum Beispiel Streifen + Bombe, Bombe + Bombe oder Regenbogen + Streifen. Das gibt riesige Explosionen und Extrapunkte. Die Anleitung (ⓘ) zeigt alle Kombinationen.",
  ] },
  { v: "22.20", date: "23.11.2026", items: [
    "Spielhalle: Wer die Wochen-Challenge gewonnen hat, steht jetzt da. Die Siegerfamilie sitzt mit Krone auf dem Thron, dazu die besten Einzelspieler der letzten Woche. Du siehst es in der Spielhalle ganz oben und auf der Startseite in der Spielhalle-Karte.",
  ] },
  { v: "22.19", date: "22.11.2026", items: [
    "Wünsche: Du kannst einen Wunsch jetzt nachträglich ändern. Tippe auf den Stift ✎ neben dem Wunsch und passe Titel, Link, Preis, Anlass oder Notiz an.",
  ] },
  { v: "22.16", date: "21.11.2026", items: [
    "Code knacken: Eine Einladung zum Duell kommt jetzt auch an, wenn die andere Person gar nicht in der Spielhalle ist. Sie bekommt eine Meldung aufs Handy und in der App oben einen Hinweis mit „Zur Spielhalle“.",
  ] },
  { v: "22.0", date: "18.11.2026", items: [
    "Aufgeräumt: Die kleinen Erklärtexte stehen jetzt hinter einem eingekreisten „i“ oben rechts in den Karten. Antippen zeigt eine kurze Anleitung. Der Chat ist von der Startseite verschwunden, du findest ihn im Reiter Chat.",
    "Neues in den Reitern: Ein Reiter leuchtet rot, wenn es dort etwas Neues gibt (Chat, Aufgaben, Einkauf, Termine, Jobs). Sobald du ihn öffnest, ist das Rot weg. Tippst du eine Push-Meldung an, springt die App direkt an die richtige Stelle und der Eintrag blinkt kurz.",
    "Flammen: Unter deinem Profilbild erscheinen Flammen, wenn du die App mehrere Tage hintereinander öffnest, etwas tust (Stimmung, Aufgabe, Chat, Spielen) und regelmäßig Aufgaben erledigst. Bei der 3. Flamme steht dein Bild in Flammen. Verpasst du etwas, geht nur die betroffene Flamme aus.",
    "🃏 Weitergeben-Karte: Bei einer Aufgabe, die dir zugeteilt ist, tippst du auf die Karte. Gegen Punkte gibst du sie an eine bestimmte Person oder offen an alle weiter. Wer sie erledigt, bekommt die Punkte der Aufgabe.",
    "Spielhalle: Neues Duell „Code knacken“. Zwei Spieler sind gleichzeitig online und jeder knackt seinen geheimen Farbcode. Wer ihn zuerst hat, gewinnt. Das geht auch gegen verbundene Familien.",
    "Admins: Unter ⚙️ Verwalten stellt ihr bei „Flammen, Karte & Meldungen“ ein, was an ist, welches Symbol es gibt (Flamme, Herz oder Haufen) und wie viele Tage oder Aufgaben nötig sind.",
  ] },
  { v: "21.11", date: "17.11.2026", items: [
    "Jobs: Wer bei einem Treffen zusagt, hat den Termin jetzt automatisch im eigenen Kalender. Bei einer Absage verschwindet er wieder.",
  ] },
  { v: "21.5", date: "16.11.2026", items: [
    "Spielhalle: Ganz oben steht jetzt, wer gerade online ist und wer was spielt (🟢). Unter jedem Spiel steht außerdem, wer es zuletzt gespielt hat und wann.",
  ] },
  { v: "21.4", date: "16.11.2026", items: [
    "Admins: Auf der Seite ⚙️ Verwalten gibt es bei wartenden Aufgaben jetzt den Knopf „↩ Nicht ok“. Damit geht eine nicht richtig erledigte Aufgabe wieder auf offen. Das Kind bekommt keine Punkte.",
  ] },
  { v: "21.3", date: "16.11.2026", items: [
    "Stimmung: Die 5 ⭐ gibt es jetzt einmal pro Tag. Um 0 Uhr geht es von vorne los, du musst nicht mehr 24 Stunden warten.",
  ] },
  { v: "21.2", date: "16.11.2026", items: [
    "Chat: Der Zurück-Pfeil im Chatraum bleibt jetzt immer sichtbar oben stehen. Man muss nicht mehr hochscrollen, um zurückzukommen.",
  ] },
  { v: "21.1", date: "16.11.2026", items: [
    "Der Chat sieht jetzt aus wie WhatsApp: Zuerst kommt die Chat-Liste mit „Familie“ und „Alle Verbundenen“, mit letzter Nachricht und Zähler für Ungelesenes. Antippen öffnet den Raum mit Sprechblasen, Tagesangabe und Uhrzeit. Mit dem Pfeil oben links geht es zurück zur Liste.",
  ] },
  { v: "21.0", date: "16.11.2026", items: [
    "Chat mit zwei Räumen: Sobald eine Familie verbunden ist, kannst du im Chat zwischen „Eigene Familie“ und „Alle Verbundenen“ umschalten. Im Raum für alle schreiben die verbundenen Familien miteinander, der Familien-Chat bleibt privat.",
    "Der Text unter „Mit anderen Familien verbinden“ stimmt wieder: Verbunden heißt Wunschlisten, Chat, Jobs und Spielhalle.",
  ] },
  { v: "20.9", date: "16.11.2026", items: [
    "Spielhalle: Neues Spiel „Bonbon-Match“. Tausche Nachbar-Bonbons, 3 gleiche in einer Reihe verschwinden. 4er-Reihe = Streifen-Bonbon, 5er = Regenbogen, L- oder T-Form = Bombe. 25 Züge, Ketten geben mehr Punkte.",
  ] },
  { v: "20.8", date: "16.11.2026", items: [
    "Spielhalle: Siegertreppchen mit Animation für Familien und Einzelpersonen. Dazu die Wochen-Challenge mit Countdown, wie lange die Woche noch läuft. Die Woche beginnt jeden Montag um 0 Uhr bei Null.",
  ] },
  { v: "20.7", date: "16.11.2026", items: [
    "Spielhalle sieht jetzt aus wie eine Handy-App: Oben die Bestenliste mit Familien und Einzelpersonen (Woche oder Gesamt, auch pro Spiel), darunter die Spiele als App-Symbole, unten eine Leiste zum Umschalten.",
  ] },
  { v: "20.6", date: "16.11.2026", items: [
    "Spielhalle: Neues Spiel „Farbenspiel“. Der Computer zeigt eine Reihenfolge aus Farben und Tönen, du tippst sie nach. Jede Runde kommt eine Farbe dazu.",
  ] },
  { v: "20.5", date: "16.11.2026", items: [
    "Spielhalle: Die Pfeiltasten sind jetzt als Kreuz angeordnet. Hoch oben, links und rechts daneben, runter unten. Die Mitte bleibt frei, so drückt man seltener daneben.",
  ] },
  { v: "20.4", date: "16.11.2026", items: [
    "Spielhalle: Die Steuerungstasten sind jetzt viel größer und weiter auseinander. Pong hat jetzt auch zwei große Tasten links und rechts.",
  ] },
  { v: "20.3", date: "16.11.2026", items: [
    "Spielhalle auf der Startseite: Deine Spielpunkte und die Familien-Bestenliste der letzten 7 Tage stehen jetzt direkt in der App, weiter oben auf der Startseite.",
  ] },
  { v: "20.2", date: "16.11.2026", items: [
    "Spielhalle: 3 neue Spiele! Flappy (durch die Lücken fliegen), Frogger (Straße und Fluss überqueren) und Pong (gegen den Computer).",
  ] },
  { v: "20.1", date: "16.11.2026", items: [
    "Wandpanel: Das Bild des Tages ist kein Bildschirmschoner mehr. Es erscheint klein oben links im Kalender. Antippen zeigt es 3 Minuten groß, nochmal tippen schließt es. Der Kalender bleibt immer vorne.",
  ] },
  { v: "20.0", date: "16.11.2026", items: [
    "Neu: Spielhalle! Auf der Startseite gibt es den Button „Zur Spielhalle“ mit den Minispielen Snake, Memory und Reaktion.",
    "Es gibt Bestenlisten und einen Familien-Battle mit den verbundenen Familien. Die Spielpunkte haben nichts mit den Aufgaben-Punkten zu tun.",
  ] },
  { v: "19.0", date: "16.11.2026", items: [
    "Neu: Reiter „Jobs“. Admins vergeben Aufgaben mit Punkten an Mitglieder verbundener Familien. Die Eltern des Empfängers nehmen den Job an, nach dem Erledigen bestätigt der Auftraggeber und die Punkte werden gutgeschrieben.",
  ] },
  { v: "18.4", date: "16.11.2026", items: [
    "Punktekonto: Die Liste zeigt nur noch die letzten 10 Einträge. Admins können jeden Eintrag mit × aus der Liste ausblenden – die Punkte bleiben dabei erhalten.",
  ] },
  { v: "18.3", date: "15.11.2026", items: [
    "Im Termin-Formular wählst du oben „Termin“ oder „Geburtstag“. Ein Geburtstag ist automatisch ganztägig und jährlich, mit Geburtsjahr zeigt die App das Alter.",
  ] },
  { v: "18.2", date: "15.11.2026", items: [
    "Das Termin-Formular ist aufgeräumt: Titel, Datum, dann „Mehrere Tage“ und „Mit Uhrzeit“ zum Anhaken, danach „Wiederholen“. Felder wie „Bis“, Uhrzeit und Geburtsjahr erscheinen nur, wenn sie gebraucht werden.",
  ] },
  { v: "18.1", date: "15.11.2026", items: [
    "Termine über mehrere Tage: Beim Eintragen und Ändern gibt es jetzt „Letzter Tag“ (z. B. Urlaub oder Klassenfahrt). Der Termin erscheint an jedem Tag, mit „bis …“.",
  ] },
  { v: "18.0", date: "15.11.2026", items: [
    "Neu: Admins haben oben rechts ein ⚙️ „Verwalten“. Dort stehen Freigeben, Aufgaben-Punkte, Belohnungen, Punktekonto, Familie und Technik geordnet an einem Ort. Eine rote Zahl zeigt, was auf eine Freigabe wartet.",
    "Alle anderen Seiten sehen jetzt für alle gleich aus.",
  ] },
  { v: "17.1", date: "15.11.2026", items: [
    "Familien verbinden: Unter „Familie“ gibt es einen Verbindungs-Code. Gibt ein Admin den Code einer anderen Familie ein, sehen sich beide Familien die Wunschlisten und können „Gekauft“ abhaken.",
  ] },
  { v: "17.0", date: "15.11.2026", items: [
    "Neu: Reiter „Wünsche“. Jeder trägt Wünsche ein (mit Link, Preis, Anlass). Die anderen sehen sie und haken „Gekauft“ ab.",
    "Du selbst siehst die Haken bei deinen eigenen Wünschen nicht – so bleibt es eine Überraschung.",
  ] },
  { v: "16.3", date: "15.11.2026", items: [
    "Der Tages-Chef gibt es jetzt in jeder Familie. Die Reihenfolge richtet sich nach dem Beitritt, neue Mitglieder kommen automatisch dazu.",
  ] },
  { v: "16.2", date: "15.11.2026", items: [
    "Neu: „Passwort vergessen?“ bei der Anmeldung. Du bekommst per E-Mail einen Link für ein neues Passwort.",
    "Unter Familie gibt es außerdem „Passwort ändern“.",
  ] },
  { v: "16.1", date: "15.11.2026", items: [
    "Neu: Der Tages-Chef trägt jetzt eine Krone 👑 über seinem Profilbild (App und Wand).",
  ] },
  { v: "16", date: "15.11.2026", items: [
    "Neu: Tages-Chef! Jeden Tag ist reihum jemand dran: Amy, Elena, Sophie, Meggy, Sascha.",
    "Der Chef stellt ein Bild und/oder einen YouTube-Song des Tages ein und bekommt dafür 5 ⭐.",
    "Alle sehen das Bild und hören den Song auf der Startseite. Auf der Wand läuft das Bild als Bildschirmschoner.",
  ] },
  { v: "15.4", date: "15.11.2026", items: [
    "Neu: Für das Eintragen der Stimmung gibt es 5 ⭐ – aber nur einmal in 24 Stunden.",
    "Wer die Stimmung öfter ändert, bekommt dafür keine weiteren Punkte.",
  ] },
  { v: "15.3", date: "15.11.2026", items: [
    "Neu: Nach einem Update zeigt die App dieses Fenster mit den Änderungen.",
  ] },
  { v: "15", date: "15.11.2026", items: [
    "Neu: Stimmung. Auf der Startseite fragt die App „Wie geht’s dir heute?“.",
    "Ein Ring ums Profilbild zeigt die Stimmung: bunt = gut, gelb = geht so, rot = schlecht.",
    "Mit dem SOS-Smiley „Ich möchte reden“ bekommen die Eltern eine Meldung.",
  ] },
];

function checkNews() {
  if (!S.me || isDisplay() || document.getElementById("newsBox")) return;
  let seen = null;
  try { seen = localStorage.getItem("newsSeen"); } catch (_) { /* egal */ }
  const cur = NEWS[0].v;
  if (seen === cur) return;
  const idx = NEWS.findIndex(n => n.v === seen);
  // Unbekannter oder erster Start: nur den neuesten Eintrag zeigen; sonst alles seit dem letzten Mal (höchstens 5)
  const list = idx < 0 ? [NEWS[0]] : NEWS.slice(0, Math.min(idx, 5));
  const box = document.createElement("div");
  box.id = "newsBox";
  box.className = "news-back";
  box.innerHTML = `<div class="news-card" role="dialog" aria-modal="true" aria-labelledby="newsTitle">
    <h2 id="newsTitle">🎉 Was ist neu?</h2>
    ${list.map(n => `<h3>Version ${esc(n.v)} <span>${esc(n.date)}</span></h3><ul>${n.items.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`).join("")}
    <button class="news-ok" id="newsOk">Alles klar</button>
  </div>`;
  document.body.appendChild(box);
  const close = () => {
    try { localStorage.setItem("newsSeen", cur); } catch (_) { /* egal */ }
    box.remove();
  };
  document.getElementById("newsOk").onclick = close;
  box.addEventListener("click", e => { if (e.target === box) close(); });
}
