# Raphael Hujeirat – personal website

Static site (HTML, CSS, a little JavaScript), served via GitHub Pages. English by default, German via the EN/DE switch.

## Files

| File | Content |
| --- | --- |
| `index.html` | Home page: Earthrise cover (links to astro-wiki.com), dot portrait, roles, news, talks, experience, projects, about, contact |
| `impressum.html` | Imprint and privacy (German) |
| `data/news.json` | News: `date`, `title` {en, de}, `text` {en, de}, `url` |
| `data/talks.json` | Talks and panels: `date`, `type` (talk, panel, workshop), `title`, `venue`, `url` |
| `data/experience.json` | Experience: `from`, `to` (`null` = ongoing), `org` {en, de}, `role` {en, de} |
| `assets/main.js` | Language switch (German texts live here), lists, starts Earthrise and the portrait |
| `assets/earthrise.js` | 3D Earthrise scene with the Astro-Wiki look: Earth at night in gold, Moon in front (`earth-lights.jpg`, `moon-tex.jpg`, NASA, public domain) |
| `assets/dots.js`, `assets/portrait-dots.js` | Dot portrait in the Astro-Wiki style; `portrait-dots.js` holds the dot data made from the photo |
| `assets/vendor/three.min.js` | three.js 0.149, self-hosted |
| `assets/fonts/` | Inter, self-hosted (no Google Fonts) |

Lists are sorted newest first automatically (ongoing experience on top). `date` can be `2027-03` or `2027-03-14`.
Placeholders are in `[…]` and show up orange and italic.

## Preview locally

```sh
python3 -m http.server 8000
```

## Publish

GitHub Pages: Settings → Pages → "Deploy from a branch" → `main` / `/ (root)`.
