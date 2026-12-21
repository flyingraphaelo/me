// Füllt "Vorträge & Texte" aus data/publications.json, neueste zuerst.
(async function () {
  document.getElementById("year").textContent = new Date().getFullYear();

  // Bewegung abschalten, wenn das System reduzierte Bewegung wünscht.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelector(".orbit svg")?.pauseAnimations();
  }

  const list = document.getElementById("publications");
  const fmt = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" });

  try {
    const res = await fetch("data/publications.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(res.status);
    const items = await res.json();
    items.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    if (!items.length) {
      list.innerHTML = '<li class="pubs__empty">Hier erscheinen bald Vorträge und Texte.</li>';
      return;
    }
    list.replaceChildren(...items.map(render));
  } catch {
    list.innerHTML = '<li class="pubs__empty">Die Liste konnte nicht geladen werden. Bitte die Seite neu laden.</li>';
  }

  function render(p) {
    const li = el("li", "pub");
    const when = el("time", "pub__date");
    when.dateTime = p.date;
    const d = new Date(p.date);
    when.textContent = isNaN(d) ? p.date : fmt.format(d);

    const kind = el("span", "pub__type", p.type || "");
    const title = el(p.url ? "a" : "span", "pub__title", p.title);
    if (p.url) { title.href = p.url; title.rel = "noopener"; }
    const venue = el("span", "pub__venue", p.venue || "");

    const meta = el("div", "pub__meta");
    meta.append(when, kind);
    const body = el("div", "pub__body");
    body.append(title, venue);
    li.append(meta, body);
    return li;
  }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
})();
