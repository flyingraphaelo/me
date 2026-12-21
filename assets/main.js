// Rendert die Veröffentlichungen aus data/publications.json (neueste zuerst).
(async function () {
  document.getElementById("year").textContent = new Date().getFullYear();

  const list = document.getElementById("publications");
  try {
    const res = await fetch("data/publications.json", { cache: "no-cache" });
    const pubs = await res.json();
    pubs.sort((a, b) => (b.year || 0) - (a.year || 0));
    list.replaceChildren(...pubs.map(render));
    if (!pubs.length) list.innerHTML = '<li class="muted">Bald mehr.</li>';
  } catch (e) {
    list.innerHTML = '<li class="muted">Die Liste konnte nicht geladen werden.</li>';
  }

  function render(p) {
    const li = document.createElement("li");
    const year = document.createElement("span");
    year.className = "pub-year";
    year.textContent = p.year || "";
    const body = document.createElement("div");
    const title = document.createElement(p.url ? "a" : "span");
    title.className = "pub-title";
    title.textContent = p.title;
    if (p.url) { title.href = p.url; title.rel = "noopener"; }
    const meta = document.createElement("div");
    meta.className = "pub-meta";
    meta.textContent = [p.type, p.venue, p.note].filter(Boolean).join(" · ");
    body.append(title, meta);
    li.append(year, body);
    return li;
  }
})();
