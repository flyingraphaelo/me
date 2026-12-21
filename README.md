# Raphaels persönliche Website

Statische Seite (reines HTML/CSS, ein bisschen JavaScript), ausgeliefert über GitHub Pages.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `index.html` | Startseite: Über mich, Projekte, Veröffentlichungen, Kontakt |
| `impressum.html` | Impressum und Datenschutz |
| `data/news.json` | Aktuelles: date, title, text, url |
| `data/publications.json` | Liste der Veröffentlichungen, wird automatisch angezeigt (neueste zuerst) |
| `assets/style.css` | Gestaltung |
| `assets/main.js` | Lädt die Veröffentlichungen |
| `assets/fonts/` | Schriften Archivo und Newsreader (lokal, kein Google-Fonts-Abruf) |

Platzhalter sind in eckigen Klammern `[…]` geschrieben und auf der Seite orange markiert.

## Neue Veröffentlichung eintragen

In `data/publications.json` einen Eintrag ergänzen:

```json
{ "date": "2027-03-01", "type": "Artikel", "title": "Titel", "venue": "Wo erschienen", "url": "https://…" }
```

`url` ist optional. `date` reicht auch als `2027-03`.

## Lokal ansehen

```sh
python3 -m http.server 8000
```

Dann http://localhost:8000 öffnen.

## Veröffentlichen

GitHub Pages: Settings → Pages → „Deploy from a branch“ → `main` / `/ (root)`.
Für eine eigene Domain bei Strato kommt später eine `CNAME`-Datei dazu, plus DNS-Einträge bei Strato.
