// Sprache (EN/DE), Listen aus data/*.json (neueste zuerst), Earthrise und Punkt-Porträt.
(function () {
  const DE = {
    "skip": "Zum Inhalt springen", "nav.label": "Hauptmenü",
    "nav.talks": "Vorträge", "nav.open": "Menü öffnen", "nav.close": "Menü schließen", "nav.exp": "Erfahrung", "nav.about": "Profil", "nav.contact": "Kontakt",
    "cover.spin": "dreh mal", "cover.from": "aus dem <a href=\"https://astro-wiki.com\" rel=\"noopener\">Astro-Wiki</a>",
    "portrait.label": "Punkt-Porträt von Raphael Hujeirat",
    "kicker": "Astropolitik, Weltraumpolitik und Strategie",
    "lede": "Wer im Weltraum Macht hat, welche Regeln dort gelten und was das für die Sicherheit auf der Erde bedeutet.",
    "roles.label": "Aktuelle Funktionen",
    "r.dlr.org": "Deutsche Raumfahrtagentur im DLR", "r.dlr": "studentischer Mitarbeiter, Raumfahrtstrategie und Industriepolitik",
    "and": "und", "r.astra": "Gründer und Vorsitzender",
    "r.dglr.org": "DGLR-Fachausschuss Verteidigung und Sicherheit", "r.dglr": "Co-Vorsitzender",
    "talks.h": "Vorträge und Veranstaltungen", "exp.h": "Erfahrung", "loading": "Wird geladen.",
    "projects.h": "Projekte",
    "astra.events": "Aktuelle Veranstaltungen", "soon": "bald online",
    "nav.projects": "Projekte", "r.astra.cap": "Gründer und Vorsitzender", "author": "Autor",
    "astra.short": "Forschung zum Weltraum als strategischem, politischem und technologischem Feld.", "with": "Mit", "unibonn": "Universität Bonn",
    "wiki.short": "Eine interaktive Enzyklopädie des Weltraums für alle: Geschichten in einer durchgehenden 3D-Welt, vom ältesten Bild des Himmels bis zur Politik im Orbit.",
    "f.easy": "Für alle Altersgruppen", "f.easy.s": "mit einem einfach erklärten Modus für Kinder", "f.range": "Von der Kosmologie bis zum Weltraumrecht", "f.range.s": "Philosophie, Astronomie, Politik, Recht, Wirtschaft",
    "about.h": "Profil",
    "approach.h": "Mein Ansatz",
    "approach.p1": "Was im Weltraum geschieht, betrifft immer mehr Teile unserer Gesellschaft. Ich bin überzeugt, dass wir es nur interdisziplinär verstehen können und dass erst ein ganzheitliches Verständnis gute Strategie ermöglicht.",
    "approach.p2": "Der Blick aus dem All verändert die Perspektive: Wir leben gemeinsam auf einem kleinen, fragilen blauen Planeten, dessen Grenzen nur auf Karten erscheinen. Der Weltraum ist das Erbe der gesamten Menschheit und gehört keinem Einzelnen. Das sollte unser Handeln leiten.",
    "about.p1": "In Fragen der Raumfahrtpolitik verbinde ich technisches Verständnis, Strategie- und Sicherheitsstudien sowie politische Philosophie.<br>Derzeit studiere ich Strategy and International Security am CASSIS und Philosophie in Bonn. Darüber hinaus arbeite ich als studentischer Mitarbeiter an Raumfahrtstrategie und Industriepolitik bei der Deutschen Raumfahrtagentur im DLR.",
    "about.p2": "Davor habe ich Politikwissenschaft und Philosophie an der Universität Freiburg studiert und drei Jahre in der Beratung für Verteidigung und Raumfahrt im öffentlichen Sektor bei KPMG gearbeitet. Angefangen habe ich mit Wirtschaftsingenieurwesen Maschinenbau mit Schwerpunkt Luft- und Raumfahrt an der TU Braunschweig.",
    "edu.h": "Ausbildung",
    "edu.4": "<strong>M.A. Strategy &amp; International Security</strong> (<a href=\"https://www.cassis.uni-bonn.de\" rel=\"noopener\">CASSIS</a>) und <strong>M.A. Philosophie</strong>, Universität Bonn, seit 2025",
    "edu.3": "<strong>Austauschsemester</strong>, Nagoya University, 2024/25",
    "edu.2": "<strong>B.A. Politikwissenschaft und Philosophie</strong>, Universität Freiburg",
    "edu.1": "<strong>Wirtschaftsingenieurwesen Maschinenbau</strong> (Luft- und Raumfahrt), TU Braunschweig",
    "more.h": "Weiteres",
    "more.1": "Stipendium der ESA Academy, ECSECO Summer School 2026",
    "more.2": "Privatpilotenlizenz (Flugzeuge)",
    "more.3": "Deutsch, Englisch; etwas Französisch und Arabisch",
    "members.h": "Mitgliedschaften",
    "members.dglr": "Deutsche Gesellschaft für Luft- und Raumfahrt (DGLR)", "members.gkr": "Gesellschaft für Kultur und Raumfahrt",
    "contact.h": "Kontakt", "contact.p": "Für Vorträge, Kooperationen oder ein Gespräch über Raumfahrt und Politik:",
    "email": "E-Mail", "imprint": "Impressum und Datenschutz", "credit": "Erde bei Nacht und Mond: NASA; Küsten: Natural Earth; beide gemeinfrei",
    "empty": "Hier kommt bald mehr.", "error": "Die Liste konnte nicht geladen werden. Bitte die Seite neu laden.",
    "type.talk": "Vortrag", "type.panel": "Panel", "type.workshop": "Workshop", "type.moderation": "Moderation", "type.organiser": "Organisation", "today": "heute"
  };
  const EN = { "empty": "More soon.", "error": "The list could not be loaded. Please reload the page.",
    "type.talk": "Talk", "type.panel": "Panel", "type.workshop": "Workshop", "type.moderation": "Moderation", "type.organiser": "Organiser", "today": "today", "nav.close": "Close menu" };
  document.querySelectorAll("[data-t]").forEach((e) => { EN[e.dataset.t] ??= e.innerHTML; });
  document.querySelectorAll("[data-t-label]").forEach((e) => { EN[e.dataset.tLabel] ??= e.getAttribute("aria-label"); });

  let lang = "en";
  try { lang = new URLSearchParams(location.search).get("lang") || localStorage.getItem("lang") || (navigator.language.startsWith("de") ? "de" : "en"); } catch {}
  if (lang !== "de") lang = "en";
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

  // neueste zuerst: laufende Einträge oben, dann nach Ende bzw. Datum
  const key = (i) => String(i.date ?? (i.to === null ? "9999" : i.to) ?? "");
  lists.forEach(async (l) => {
    try {
      const res = await fetch(l.el.dataset.src, { cache: "no-cache" });
      if (!res.ok) throw new Error(res.status);
      l.items = (await res.json()).sort((a, b) => key(b).localeCompare(key(a)));
    } catch { l.items = "error"; }
    draw(l);
  });

  function draw(l) {
    if (!l.items) return;
    if (l.items === "error") return l.el.replaceChildren(el("li", "feed__empty", t("error")));
    if (!l.items.length) return l.el.replaceChildren(el("li", "feed__empty", t("empty")));
    const r = l.el.classList.contains("cv") ? job : talk;
    l.el.replaceChildren(...l.items.map(r));
  }

  function talk(p) {
    const meta = el("div", "talk__meta");
    meta.append(date(p.date, "talk__date"), el("span", "talk__type", t("type." + p.type)));
    const body = el("div");
    body.append(link(p.url, pick(p.title), "talk__title"), el("span", "talk__venue" + (p.todo ? " todo" : ""), pick(p.venue)));
    if (p.text) body.append(el("p", "talk__text", pick(p.text)));
    const li = el("li", "talk");
    li.append(meta, body);
    return li;
  }

  function job(j) {
    const y = (v) => (v ? v.slice(0, 4) : t("today"));
    const a = y(j.from), b = y(j.to);
    const li = el("li", "cv__item");
    const body = el("div");
    body.append(el("span", "cv__org", pick(j.org)), el("span", "cv__role", pick(j.role)));
    li.append(el("span", "cv__years", a === b ? a : a + "–" + b), body);
    return li;
  }

  function date(value, cls) {
    const node = el("time", cls);
    node.dateTime = value;
    if (String(value).length === 4) { node.textContent = value; return node; }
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

  // the name: starts large at the top left of the cover and glides into the bar over the first part of the scroll
  const mark = document.querySelector(".mark"), bar = document.querySelector(".top__bar"), top = document.querySelector(".top");
  if (mark && bar) {
    document.documentElement.classList.add("js");
    let geo = null;
    const measure = () => {
      const b = bar.getBoundingClientRect(), pl = parseFloat(getComputedStyle(bar).paddingLeft), small = 15.2;
      const fs = parseFloat(getComputedStyle(mark.firstElementChild).fontSize);
      const narrow = innerWidth < 720;
      geo = { endX: pl, endY: (b.height - small * 1.1) / 2, startX: pl, startY: b.height + (narrow ? 18 : 34), s: small / fs, span: narrow ? 160 : 260 };
    };
    const place = () => {
      if (!geo) measure();
      let p = Math.min(1, Math.max(0, scrollY / geo.span)); p = p * p * (3 - 2 * p);
      const x = geo.startX + (geo.endX - geo.startX) * p, y = geo.startY + (geo.endY - geo.startY) * p, k = 1 + (geo.s - 1) * p;
      top.style.setProperty("--tb", p.toFixed(3)); mark.style.setProperty("--nx", x.toFixed(1) + "px"); mark.style.setProperty("--ny", y.toFixed(1) + "px"); mark.style.setProperty("--ns", k.toFixed(4));
    };
    let ticking = false;
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; place(); }); } }, { passive: true });
    addEventListener("resize", () => { geo = null; place(); });
    if (document.fonts) document.fonts.ready.then(() => { geo = null; place(); });
    place();
  }

  // the menu on narrow screens: a button opens the list below the bar
  const mbtn = document.querySelector(".menu__btn"), menu = document.getElementById("menu");
  if (mbtn && menu) {
    const set = (open) => { mbtn.setAttribute("aria-expanded", open); document.documentElement.classList.toggle("menu-open", open); mbtn.setAttribute("aria-label", t(open ? "nav.close" : "nav.open")); };
    mbtn.addEventListener("click", () => set(mbtn.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  }

  const cover = document.querySelector(".cover");
  if (cover && window.THREE && window.Earthrise) Earthrise.mount(cover, { ex: .34, ey: .36, er: .13, hy: -.02, ex_narrow: -.2, ey_narrow: .16, er_narrow: .1, hy_narrow: -.05 });
  const por = document.querySelector(".id__portrait canvas");
  if (por && window.Dots && window.RH_DOTS) Dots.mount(por);
  const orb = document.querySelector(".stage__canvas");
  if (orb && window.AstraOrbit) AstraOrbit.mount(orb);
})();
