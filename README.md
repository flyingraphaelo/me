# Raphael Hujeirat – personal website

Static site (HTML, CSS, a little JavaScript), served via GitHub Pages. English by default, German via the EN/DE switch.

## Files

| File | Content |
| --- | --- |
| `index.html` | Home page: Earthrise cover (the caption links to astro-wiki.com), dot portrait, roles, approach, projects, talks and events, experience, about, contact |
| `impressum.html` | Imprint and privacy (German) |
| `data/talks.json` | Talks and events: `date`, `type` (talk, panel, moderation, organiser, workshop), `title`, `venue`, `url`, optional `text` |
| `data/experience.json` | Experience: `from`, `to` (`null` = ongoing), `org` {en, de}, `role` {en, de} |
| `assets/main.js` | Language switch (German texts live here), lists, the name that glides into the bar, the phone menu, starts Earthrise, the portrait and the ASTRA animation |
| `assets/earthrise.js` | Earthrise from the Astro-Wiki model: the Earth as in the library night view (`earth-map.jpg` from Natural Earth, `earth-lights.jpg` NASA) rises over the cratered Moon (`moon-tex.jpg`, NASA); all public domain. The Earth can be turned by dragging |
| `assets/astra-orbit.js`, `assets/astra-loader-*.png` | ASTRA Bonn logo animation in the project card (star orbits, arcs, hides over the letters); logo files from astra-bonn.space |
| `assets/wiki-earth.jpg` | The Earth from the Astro-Wiki library, background of the Astro-Wiki project card |
| `assets/dots.js`, `assets/portrait-dots.js` | Dot portrait in the Astro-Wiki style, flat; a soft light follows the pointer and the shadow falls away from it. The canvas is larger than the portrait so the dots fly in from all around. `portrait-dots.js` holds the dots made from the photo |
| `assets/vendor/three.min.js` | three.js 0.149, self-hosted |
| `assets/fonts/` | Inter and Caveat (the handwritten hint at the Earth), self-hosted (no Google Fonts) |

Lists are sorted newest first automatically (ongoing experience on top). `date` can be `2027-03` or `2027-03-14`.
Placeholders are in `[…]` and show up orange and italic.

Style: English headings and titles are in Title Case (lowercase a, an, the, and, or, of, in, on, at, to, for, by, from, with); body text is sentence case. German follows normal German spelling.

## Preview locally

```sh
python3 -m http.server 8000
```

## Publish

GitHub Pages: Settings → Pages → "Deploy from a branch" → `main` / `/ (root)`. Custom domain: raphaelhujeirat.com (file `CNAME`).
