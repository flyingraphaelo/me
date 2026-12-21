# Raphael Hujeirat – personal website

Static site (HTML, CSS, a little JavaScript), served via GitHub Pages. English by default, German via the EN/DE switch.

## Files

| File | Content |
| --- | --- |
| `index.html` | Home page: hero with Earthrise, roles, news, talks, projects, about, contact |
| `impressum.html` | Imprint and privacy (German) |
| `data/news.json` | News: `date`, `title` {en, de}, `text` {en, de}, `url` |
| `data/talks.json` | Talks and panels: `date`, `type` (talk, panel, workshop), `title`, `venue`, `url` |
| `assets/main.js` | Language switch (German texts live here), lists, Earthrise |
| `assets/earthrise.js` | 3D Earthrise scene (stand-in until the Astro-Wiki model is added) |
| `assets/vendor/three.min.js` | three.js 0.149, self-hosted |
| `assets/fonts/` | Archivo and Inter, self-hosted (no Google Fonts) |

Lists are sorted newest first automatically. `date` can be `2027-03` or `2027-03-14`.
Placeholders are in `[…]` and show up orange and italic.

## Preview locally

```sh
python3 -m http.server 8000
```

## Publish

GitHub Pages: Settings → Pages → "Deploy from a branch" → `main` / `/ (root)`.
