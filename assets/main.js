// Füllt Listen mit data-src aus JSON-Dateien in data/, neueste zuerst.
// Vorträge (data/publications.json): date, type, title, venue, url
// Aktuelles (data/news.json): date, title, text, url
(function () {
  document.getElementById("year").textContent = new Date().getFullYear();

  // Bewegung abschalten, wenn das System reduzierte Bewegung wünscht.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelector(".orbit svg")?.pauseAnimations();
  }

  const month = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" });

  document.querySelectorAll("[data-src]").forEach(async (list) => {
    const render = list.classList.contains("news") ? renderNews : renderPub;
    try {
      const res = await fetch(list.dataset.src, { cache: "no-cache" });
      if (!res.ok) throw new Error(res.status);
      const items = await res.json();
      items.sort((a, b) => String(b.date).localeCompare(String(a.date)));
      if (!items.length) {
        list.replaceChildren(el("li", "feed__empty", "Hier kommt bald mehr."));
        return;
      }
      list.replaceChildren(...items.map(render));
    } catch {
      list.replaceChildren(el("li", "feed__empty", "Die Liste konnte nicht geladen werden. Bitte die Seite neu laden."));
    }
  });

  function renderPub(p) {
    const meta = el("div", "pub__meta");
    meta.append(date(p.date, "pub__date"), el("span", "pub__type", p.type));
    const body = el("div", "pub__body");
    body.append(link(p, "pub__title"), el("span", "pub__venue", p.venue));
    const li = el("li", "pub");
    li.append(meta, body);
    return li;
  }

  function renderNews(n) {
    const li = el("li", "item");
    const h = el("h3", "item__title");
    h.append(link(n, ""));
    li.append(date(n.date, "item__date"), h, el("p", "item__text", n.text));
    return li;
  }

  function date(value, cls) {
    const t = el("time", cls);
    t.dateTime = value;
    const d = new Date(String(value).length === 7 ? value + "-01" : value);
    t.textContent = isNaN(d) ? value : month.format(d);
    return t;
  }

  function link(item, cls) {
    const a = el(item.url ? "a" : "span", cls, item.title);
    if (item.url) { a.href = item.url; a.rel = "noopener"; }
    return a;
  }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
})();
