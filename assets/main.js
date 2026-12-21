// Sprache (EN/DE), Listen aus data/*.json (neueste zuerst) und die Earthrise-Szene.
(function () {
  const DE = {
    "skip": "Zum Inhalt springen",
    "nav.roles": "Funktionen", "nav.news": "Aktuelles", "nav.talks": "Vorträge", "nav.about": "Profil", "nav.contact": "Kontakt",
    "claim": "Ich beschäftige mich mit dem Weltraum als strategischem, politischem und technologischem Raum: wer dort welche Macht hat, welche Regeln gelten und was das für die Sicherheit auf der Erde bedeutet.",
    "scene.label": "Earthrise, öffnet astro-wiki.com",
    "scene.cap": "ziehen zum Drehen, klicken für astro-wiki.com",
    "roles.h": "Aktuelle Funktionen", "and": "und",
    "roles.r1": "Gründer und Vorsitzender",
    "roles.o2": "Deutsche Gesellschaft für Luft- und Raumfahrt (DGLR), Fachausschuss Verteidigung und Sicherheit",
    "roles.r2": "Co-Vorsitzender", "roles.r3": "Sounding Board", "since": "seit [Jahr]",
    "news.h": "Aktuelles", "talks.h": "Vorträge und Panels", "loading": "Wird geladen.",
    "projects.h": "Projekte",
    "astra.p1": "Eine studentische Forschungsgruppe an der Universität Bonn, die den Weltraum als strategisches, politisches und technologisches Feld untersucht. Bei uns treffen sich Leute aus Strategie, Politik, Recht, Wirtschaft, Philosophie und MINT.",
    "astra.p2": "ASTRA organisiert Vorträge, Workshops und eine Ringvorlesung, etwa zu Weltraumrecht, Weltraumschrott, Erdbeobachtung und Menschenrechten oder Space Diplomacy. ASTRA ist Jugendgruppe der Deutschen Gesellschaft für Luft- und Raumfahrt (DGLR), arbeitet mit CASSIS zusammen und wird von der Otto Wolff Stiftung unterstützt.",
    "astra.events": "Aktuelle Veranstaltungen", "soon": "bald online",
    "wiki.p": "[Ein bis zwei Sätze, was Astro-Wiki wird und für wen.]",
    "about.h": "Profil",
    "about.p1": "Ich komme aus der Technik: Angefangen habe ich mit Wirtschaftsingenieurwesen Maschinenbau mit Schwerpunkt Luft- und Raumfahrt an der TU Braunschweig. Irgendwann haben mich die Fragen hinter den Maschinen mehr interessiert als die Maschinen selbst. Deshalb habe ich in Freiburg Politikwissenschaft und Philosophie studiert.",
    "about.p2": "Heute studiere ich in Bonn Philosophie und, am Center for Advanced Security, Strategic and Integration Studies (CASSIS), Strategy and International Security. Dort kommt beides zusammen: das technische Verständnis von Raumfahrt und die Frage, wie Staaten, Unternehmen und Gesellschaften mit dem Weltraum umgehen.",
    "career.h": "Werdegang",
    "career.4": "<strong>Gründer und Vorsitzender</strong> von ASTRA Bonn",
    "career.3": "<strong>M.A. Philosophie</strong> und <strong>M.A. Strategy and International Security</strong> (CASSIS), Universität Bonn",
    "career.2": "<strong>B.A. Politikwissenschaft und Philosophie</strong>, Universität Freiburg",
    "career.1": "<strong>Wirtschaftsingenieurwesen Maschinenbau</strong> (Luft- und Raumfahrt), TU Braunschweig",
    "members.h": "Mitgliedschaften",
    "members.dglr": "Deutsche Gesellschaft für Luft- und Raumfahrt (DGLR)",
    "members.gkr": "Gesellschaft für Kultur und Raumfahrt",
    "contact.h": "Kontakt", "contact.p": "Für Vorträge, Kooperationen oder ein Gespräch über Raumfahrt und Politik:",
    "email": "E-Mail", "imprint": "Impressum und Datenschutz",
    "empty": "Hier kommt bald mehr.", "error": "Die Liste konnte nicht geladen werden. Bitte die Seite neu laden.",
    "type.talk": "Vortrag", "type.panel": "Panel", "type.workshop": "Workshop"
  };
  const EN = { "empty": "More soon.", "error": "The list could not be loaded. Please reload the page.", "type.talk": "Talk", "type.panel": "Panel", "type.workshop": "Workshop" };
  document.querySelectorAll("[data-t]").forEach((e) => { EN[e.dataset.t] ??= e.innerHTML; });
  document.querySelectorAll("[data-t-label]").forEach((e) => { EN[e.dataset.tLabel] ??= e.getAttribute("aria-label"); });

  let lang = "en";
  try { lang = localStorage.getItem("lang") || (navigator.language.startsWith("de") ? "de" : "en"); } catch {}
  const t = (k) => (lang === "de" ? DE[k] : EN[k]) ?? EN[k] ?? k;
  const pick = (v) => (v && typeof v === "object" ? v[lang] ?? v.en : v);

  const lists = [...document.querySelectorAll("[data-src]")].map((el) => ({ el, items: null }));

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach((e) => { e.innerHTML = t(e.dataset.t); });
    document.querySelectorAll("[data-t-label]").forEach((e) => e.setAttribute("aria-label", t(e.dataset.tLabel)));
    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    lists.forEach(draw);
  }
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => {
    lang = b.dataset.lang;
    try { localStorage.setItem("lang", lang); } catch {}
    apply();
  }));

  // Listen laden, neueste zuerst
  lists.forEach(async (l) => {
    try {
      const res = await fetch(l.el.dataset.src, { cache: "no-cache" });
      if (!res.ok) throw new Error(res.status);
      l.items = (await res.json()).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    } catch { l.items = "error"; }
    draw(l);
  });

  function draw(l) {
    if (!l.items) return;
    if (l.items === "error") return l.el.replaceChildren(el("li", "feed__empty", t("error")));
    if (!l.items.length) return l.el.replaceChildren(el("li", "feed__empty", t("empty")));
    l.el.replaceChildren(...l.items.map(l.el.classList.contains("news") ? news : talk));
  }

  function news(n) {
    const h = el("h3", "news__title");
    h.append(link(n.url, pick(n.title)));
    const li = el("li", "news__item");
    li.append(date(n.date, "news__date"), h, el("p", "news__text", pick(n.text)));
    return li;
  }

  function talk(p) {
    const meta = el("div", "talk__meta");
    meta.append(date(p.date, "talk__date"), el("span", "talk__type", t("type." + p.type)));
    const body = el("div");
    body.append(link(p.url, pick(p.title), "talk__title"), el("span", "talk__venue", pick(p.venue)));
    const li = el("li", "talk");
    li.append(meta, body);
    return li;
  }

  function date(value, cls) {
    const node = el("time", cls);
    node.dateTime = value;
    const d = new Date(String(value).length === 7 ? value + "-01" : value);
    node.textContent = isNaN(d) ? value : new Intl.DateTimeFormat(lang === "de" ? "de-DE" : "en-GB", { month: "long", year: "numeric" }).format(d);
    return node;
  }

  function link(url, text, cls) {
    const a = el(url ? "a" : "span", cls, text);
    if (url) { a.href = url; a.rel = "noopener"; }
    return a;
  }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  document.getElementById("year").textContent = new Date().getFullYear();
  apply();

  // Earthrise im Kopfbereich
  const scene = document.querySelector(".hero .scene");
  if (scene && window.THREE && window.Earthrise) {
    const wide = () => innerWidth > 860;
    Earthrise.mount(scene, { offsetX: wide() ? 6 : 0, z: -40 });
  }
})();
