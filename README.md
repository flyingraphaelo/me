# Raphaels persönliche Website

Statische Seite (reines HTML/CSS, ein bisschen JavaScript), ausgeliefert über GitHub Pages.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `index.html` | Startseite: Über mich, Projekte, Veröffentlichungen, Kontakt |
| `impressum.html` | Impressum und Datenschutz |
| `data/publications.json` | Liste der Veröffentlichungen, wird automatisch angezeigt (neueste zuerst) |
| `assets/style.css` | Gestaltung |
| `assets/main.js` | Lädt die Veröffentlichungen |

Platzhalter sind in eckigen Klammern `[…]` geschrieben und auf der Seite orange markiert.

## Neue Veröffentlichung eintragen

In `data/publications.json` einen Eintrag ergänzen:

```json
{ "year": 2027, "title": "Titel", "venue": "Wo erschienen", "type": "Artikel", "url": "https://…" }
```

`url` und `note` sind optional.

## Lokal ansehen

```sh
python3 -m http.server 8000
```

Dann http://localhost:8000 öffnen.

## Veröffentlichen

GitHub Pages: Settings → Pages → „Deploy from a branch“ → `main` / `/ (root)`.
Für eine eigene Domain bei Strato kommt später eine `CNAME`-Datei dazu, plus DNS-Einträge bei Strato.
