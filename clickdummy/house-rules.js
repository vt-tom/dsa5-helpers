// Hausregelbuch (2026-10-05) im Click-Dummy: Nachbau des Fensters aus scripts/apps/house-rules.js mit denselben
// CSS-Klassen wie templates/house-rules*.hbs (Abschnitt 22 in style.css). Texte kommen aus der echten lang/de.json,
// Regelliste aus scripts/house-rules/rules.js — so bleiben Click-Dummy und Modul gleich. Umschalten wie die SL;
// „Spieler-Sicht“ zeigt nur den Stand. Bei aktiver Wundeinschätzung zeigt der Talente-Reiter
// den Hinweis an Heilkunde Wunden (woundCheckHint() in script.js), aktives Helfen den Knopf in Kampf › Körper
// (helpActionButton()); Proben und Chat gibt es nur in Foundry.
import { HOUSE_RULES as ALL_HOUSE_RULES, isRuleSupported } from "../scripts/house-rules/rules.js";
const legacy = new URLSearchParams(location.search).get('foundry') === '13';
const HOUSE_RULES = ALL_HOUSE_RULES.filter(rule => isRuleSupported(rule.id, legacy));

const lang = await fetch("../lang/de.json").then((r) => r.json());
const t = (key, data = {}) => {
  const text = key.split(".").reduce((o, k) => o?.[k], lang) ?? key;
  return String(text).replace(/\{(\w+)\}/g, (m, k) => data[k] ?? m);
};
const H = "DSA5HELPERS.HouseRules.";

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  node.append(...[].concat(children).filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}
// Font Awesome gibt es nur in Foundry — hier dieselben Klassen mit einem Zeichen als Ersatz.
const FA = { "fa-khanda": "⚔", "fa-shield-halved": "🛡", "fa-heart-pulse": "♥", "fa-handshake-angle": "🤝", "fa-book": "📖", "fa-book-open": "📖", "fa-list": "☰", "fa-chevron-left": "‹", "fa-chevron-right": "›" };
const icon = (cls) => el("i", { class: cls, inert: "" }, FA[cls.split(" ").find((c) => FA[c])] ?? "");

// page: 0 = Inhaltsverzeichnis, 1… = Regeln (wie im Modul); turn = Blätterrichtung für die Animation.
const state = { view: "list", page: 0, turn: 0, gm: true, active: {}, maneuvers: {} };
// Regeltext der Grundmanöver (#45) direkt aus der deutschen Template-Datei des Moduls, damit beide gleich bleiben.
const MANEUVER_PAGE = await fetch("../templates/house-rules/maneuvers-de.hbs").then((r) => r.text());
let win = null;

function toggle(rule) {
  const on = !!state.active[rule.id];
  const label = t(H + (on ? "Active" : "Inactive"));
  if (!state.gm) return el("span", { class: "dsa5h-hr-state" + (on ? " active" : "") }, label);
  return el("button", {
    type: "button", class: "dsa5h-hr-switch", role: "switch", "aria-checked": String(on), "aria-label": t(H + rule.id + ".Title"),
    onclick: () => { state.active[rule.id] = !on; render(); window.renderContent?.(); },
  }, [el("span", { class: "dsa5h-hr-switch-track", "aria-hidden": "true" }), el("span", {}, label)]);
}

function listView() {
  return [
    el("p", { class: "dsa5h-hr-intro" }, t(H + "Intro") + (state.gm ? "" : " " + t(H + "GMOnly"))),
    el("ul", { class: "dsa5h-hr-list" }, HOUSE_RULES.map((rule, index) => el("li", { class: "dsa5h-hr-entry" + (state.active[rule.id] ? " active" : "") }, [
      icon(rule.icon + " dsa5h-hr-icon"),
      el("div", { class: "dsa5h-hr-entry-text" }, [
        el("strong", {}, t(H + rule.id + ".Title")),
        el("span", {}, t(H + rule.id + ".Summary")),
        rule.credit ? el("small", {}, t(H + "Credit", { name: rule.credit })) : null,
      ]),
      toggle(rule),
      el("button", { type: "button", class: "dsa5h-hr-read", onclick: () => { state.view = "book"; state.page = index + 1; render(); } }, [icon("fas fa-book-open"), " " + t(H + "Read")]),
    ]))),
  ];
}

// Schalter eines einzelnen Grundmanövers (templates/house-rules/maneuver-toggle.hbs).
function maneuverToggle(id) {
  const on = state.maneuvers[id] !== false;
  const label = t(H + (on ? "Active" : "Inactive"));
  if (!state.gm) return el("span", { class: "dsa5h-hr-state" + (on ? " active" : "") }, label);
  return el("button", {
    type: "button", class: "dsa5h-hr-switch dsa5h-hr-switch-small", role: "switch", "aria-checked": String(on), "aria-label": t(H + "maneuvers." + id + ".Name"),
    onclick: () => { state.maneuvers[id] = !on; render(); window.renderContent?.(); },
  }, [el("span", { class: "dsa5h-hr-switch-track", "aria-hidden": "true" }), el("span", {}, label)]);
}

// Seiteninhalt je Regel — Gegenstück zu templates/house-rules/<regel>.hbs.
const PAGES = {
  passiveDefense: () => {
    const P = H + "passiveDefense.Page.";
    return [
      el("section", { class: "dsa5h-hr-section" }, [el("p", {}, t(P + "Intro")), el("p", { class: "dsa5h-hr-note" }, t(P + "Formula"))]),
      el("section", { class: "dsa5h-hr-section" }, [el("h3", {}, t(P + "ScopeTitle")), el("p", {}, t(P + "Scope"))]),
      el("section", { class: "dsa5h-hr-section" }, [el("h3", {}, t(H + "HowTo")), el("ol", {}, [1, 2, 3, 4].map((n) => el("li", {}, t(P + "Step" + n))))]),
      el("section", { class: "dsa5h-hr-section" }, [el("h3", {}, t(H + "Notes")), el("ul", {}, [1, 2, 3, 4].map((n) => el("li", {}, t(P + "Note" + n))))]),
    ];
  },
  maneuvers: () => {
    const box = document.createElement("div");
    box.innerHTML = MANEUVER_PAGE.replace(/\{\{!.*?\}\}/gs, "").replace(/\{\{> "[^"]*maneuver-toggle\.hbs" id="(\w+)"\}\}/g, '<span data-toggle="$1"></span>');
    box.querySelectorAll("[data-toggle]").forEach((slot) => slot.replaceWith(maneuverToggle(slot.dataset.toggle)));
    // Sprungleiste (wie jumpToSection in scripts/apps/house-rules.js): zum Abschnitt scrollen, unter der klebenden Leiste.
    box.querySelectorAll("[data-jump]").forEach((btn) => btn.addEventListener("click", () => {
      const root = btn.closest(".dsa5-helpers-house-rules") ?? document;
      const body = root.querySelector(".dsa5h-hr-body");
      const section = root.querySelector(`[data-jump-target="${btn.dataset.jump}"]`);
      if (!body || !section) return;
      const bar = root.querySelector(".dsa5h-hr-jump")?.offsetHeight ?? 0;
      body.scrollTo({ top: Math.max(0, section.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - bar - 8), behavior: "smooth" });
    }));
    return [...box.children];
  },
  helpAction: () => {
    const P = H + "helpAction.Page.";
    return [
      el("section", { class: "dsa5h-hr-section" }, [el("p", {}, t(P + "Intro")), el("p", { class: "dsa5h-hr-note" }, t(P + "Example"))]),
      el("section", { class: "dsa5h-hr-section" }, [el("h3", {}, t(H + "HowTo")), el("ol", {}, [1, 2, 3, 4].map((n) => el("li", {}, t(P + "Step" + n))))]),
      el("section", { class: "dsa5h-hr-section" }, [el("h3", {}, t(H + "Notes")), el("ul", {}, [1, 2, 3].map((n) => el("li", {}, t(P + "Note" + n))))]),
    ];
  },
  // Gebundene AP (#69) und Sitzungs-Schips (#70): Gegenstücke zu bound-ap.hbs bzw. session-schips.hbs; die Knöpfe
  // der Sitzungs-Schips (nur SL, aktive Regel) zeigt der Dummy, Abläufe gibt es nur in Foundry.
  boundAP: () => {
    const P = H + "boundAP.Page.";
    return [
      el("section", { class: "dsa5h-hr-section" }, [1, 2, 3].map((n) => el("p", {}, t(P + "Rule" + n)))),
      el("section", { class: "dsa5h-hr-section" }, [el("h3", {}, t(H + "HowTo")), el("ol", {}, [1, 2, 3, 4].map((n) => el("li", {}, t(P + "Step" + n))))]),
      el("section", { class: "dsa5h-hr-section" }, [el("h3", {}, t(H + "Notes")), el("ul", {}, [1, 2, 3].map((n) => el("li", {}, t(P + "Note" + n))))]),
    ];
  },
  sessionSchips: () => {
    const P = H + "sessionSchips.Page.";
    const S = H + "sessionSchips.";
    const actions = state.gm && state.active.sessionSchips ? el("div", { class: "dsa5h-hr-actions" }, [
      el("button", { type: "button", title: "nur in Foundry" }, t(S + "Start")),
      el("button", { type: "button", title: "nur in Foundry" }, t(S + "Group")),
    ]) : null;
    return [
      el("section", { class: "dsa5h-hr-section" }, [el("p", {}, t(P + "Rule"))]),
      el("section", { class: "dsa5h-hr-section" }, [el("h3", {}, t(H + "HowTo")), el("ol", {}, [1, 2, 3, 4].map((n) => el("li", {}, t(P + "Step" + n)))), actions]),
      el("section", { class: "dsa5h-hr-section" }, [el("h3", {}, t(H + "Notes")), el("ul", {}, [1, 2].map((n) => el("li", {}, t(P + "Note" + n))))]),
    ];
  },
  woundCheck: () => {
    const P = H + "woundCheck.Page.";
    return [
      el("section", { class: "dsa5h-hr-section" }, [el("p", {}, t(P + "Intro"))]),
      el("section", { class: "dsa5h-hr-section" }, [el("h3", {}, t(H + "HowTo")), el("ol", {}, [1, 2, 3, 4].map((n) => el("li", {}, t(P + "Step" + n))))]),
      el("section", { class: "dsa5h-hr-section" }, [
        el("h3", {}, t(P + "TableTitle")),
        el("table", { class: "dsa5h-hr-table" }, [
          el("thead", {}, el("tr", {}, [el("th", {}, t(P + "QS")), el("th", {}, t(P + "Result"))])),
          el("tbody", {}, [["–", 0], ["1", 1], ["2", 2], ["3", 3], ["4", 4], ["5+", 5]].map(([label, n]) => el("tr", {}, [el("td", {}, label), el("td", {}, t(P + "QS" + n))]))),
        ]),
        el("p", { class: "dsa5h-hr-note" }, t(P + "Conditions")),
      ]),
      el("section", { class: "dsa5h-hr-section" }, [el("h3", {}, t(H + "Notes")), el("ul", {}, [1, 2, 3].map((n) => el("li", {}, t(P + "Note" + n))))]),
    ];
  },
};

function goTo(page) {
  if (page < 0 || page > HOUSE_RULES.length || page === state.page) return;
  state.turn = page > state.page ? 1 : -1;
  state.page = page;
  render();
}

function tocPage() {
  return el("article", { class: "dsa5h-hr-page dsa5h-hr-toc" }, [
    el("header", { class: "dsa5h-hr-page-head" }, [el("h2", {}, [icon("fas fa-book"), " " + t(H + "Title")]), el("p", { class: "dsa5h-hr-credit" }, t(H + "Intro"))]),
    el("h3", { class: "dsa5h-hr-toc-title" }, t(H + "Contents")),
    el("ol", { class: "dsa5h-hr-toc-list" }, HOUSE_RULES.map((rule, index) => el("li", {}, el("button", { type: "button", onclick: () => goTo(index + 1) }, [
      el("span", {}, `${index + 1}. ${t(H + rule.id + ".Title")}`),
      rule.credit ? el("small", {}, t(H + "Credit", { name: rule.credit })) : null,
      el("span", { class: "dsa5h-hr-toc-dots", "aria-hidden": "true" }),
      el("span", { class: "dsa5h-hr-state" + (state.active[rule.id] ? " active" : "") }, t(H + (state.active[rule.id] ? "Active" : "Inactive"))),
    ])))),
  ]);
}

function rulePage(index) {
  const rule = HOUSE_RULES[index];
  return el("article", { class: "dsa5h-hr-page" + (state.active[rule.id] ? " active" : "") }, [
    el("header", { class: "dsa5h-hr-page-head" }, [
      el("div", { class: "dsa5h-hr-page-top" }, [el("small", {}, t(H + "Number", { number: index + 1 })), toggle(rule)]),
      el("h2", {}, [icon(rule.icon), " " + t(H + rule.id + ".Title")]),
      rule.credit ? el("p", { class: "dsa5h-hr-credit" }, t(H + "CreditLong", { name: rule.credit })) : null,
    ]),
    ...PAGES[rule.id](),
  ]);
}

function bookView() {
  const page = Math.min(state.page, HOUSE_RULES.length);
  const turn = (to, label, cls) => el("button", { type: "button", class: "dsa5h-hr-turn", "aria-label": t(H + label), disabled: to < 0 || to > HOUSE_RULES.length ? "" : null, onclick: () => goTo(to) }, icon(cls));
  return [el("div", { class: "dsa5h-hr-spread" }, [turn(page - 1, "Prev", "fas fa-chevron-left"), page ? rulePage(page - 1) : tocPage(), turn(page + 1, "Next", "fas fa-chevron-right")])];
}

function pager() {
  const page = Math.min(state.page, HOUSE_RULES.length);
  return el("div", { class: "dsa5h-hr-pager", "aria-live": "polite" }, [t(H + "Page", { page: page + 1, count: HOUSE_RULES.length + 1 }) + " · ", el("small", {}, t(H + "KeysHint"))]);
}

function render() {
  if (!win) return;
  const list = state.view === "list";
  const viewBtn = (view, label, cls) => el("button", { type: "button", class: state.view === view ? "active" : "", "aria-pressed": String(state.view === view), onclick: () => { state.view = view; render(); } }, [icon(cls), " " + t(H + label)]);
  const role = el("button", { type: "button", class: "hr-demo-role", onclick: () => { state.gm = !state.gm; render(); } }, state.gm ? "Ansicht: SL" : "Ansicht: Spieler");
  const content = win.querySelector(".window-content");
  content.replaceChildren(el("div", { class: "dsa5h-hr" }, [
    el("div", { class: "hr-demo-bar" }, [el("nav", { class: "dsa5h-hr-views", role: "group", "aria-label": t(H + "Views") }, [viewBtn("list", "List", "fas fa-list"), viewBtn("book", "Book", "fas fa-book-open")]), role]),
    el("div", { class: "dsa5h-hr-body" }, list ? listView() : bookView()),
    list ? null : pager(),
  ]));
  // Blättern wie im Modul: die neue Seite schwingt um die linke (vorwärts) bzw. rechte Kante (zurück) herein.
  const page = content.querySelector(".dsa5h-hr-page");
  if (state.turn && page && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const origin = state.turn > 0 ? "left center" : "right center";
    page.animate([
      { transform: `perspective(1400px) rotateY(${state.turn > 0 ? 60 : -60}deg)`, transformOrigin: origin, opacity: 0.2 },
      { transform: "perspective(1400px) rotateY(0deg)", transformOrigin: origin, opacity: 1 },
    ], { duration: 380, easing: "cubic-bezier(.25,.8,.3,1)" });
  }
  state.turn = 0;
}

export function openHouseRules() {
  win?.remove();
  win = el("section", { class: "ds-window dsa5-helpers-house-rules", role: "dialog", "aria-label": t(H + "Title") }, [
    el("header", { class: "ds-window-header" }, [el("h2", {}, [icon("fas fa-book"), " " + t(H + "Title")]), el("button", { type: "button", class: "ds-close", "aria-label": "Schließen", onclick: () => { win.remove(); win = null; } }, "✕")]),
    el("div", { class: "window-content" }),
  ]);
  win.setAttribute("data-theme", document.querySelector(".sheet")?.getAttribute("data-theme") || "light");
  win.addEventListener("keydown", (e) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (state.view === "book" && step) { e.preventDefault(); goTo(state.page + step); }
  });
  document.body.append(win);
  render();
}

document.getElementById("houseRulesBtn")?.addEventListener("click", openHouseRules);
document.getElementById("themeToggle")?.addEventListener("click", () => setTimeout(() => win?.setAttribute("data-theme", document.querySelector(".sheet").getAttribute("data-theme"))));
if (new URLSearchParams(location.search).has("houserules")) openHouseRules();
window.dsa5hHouseRules = { openHouseRules, state, render };
