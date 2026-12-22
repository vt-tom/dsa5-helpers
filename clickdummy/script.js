// Generationsvorschau ohne Foundry: ?foundry=13
const DUMMY_V13 = new URLSearchParams(location.search).get("foundry") === "13";
// Issue #89, Götterschips im Kopf: Variante C „je Gott ein Symbol mit Zahl“ (Nutzerentscheidung 2026-11-16, A/B
// verworfen). Testdaten (Menü › Diese Seite › Götterschips): keine, 3 oder 7 Götter. Reicht der Platz nicht, verschwinden
// die hinteren Götter hinter „+n“; Überfahren (Desktop) bzw. Antippen zeigt die Übersicht aller Götter (fitGodSchips()).
// Bilder sind Stellvertreter (System-Schip eingefärbt), im Modul bringt „Götter Aventuriens 2“ eigene mit.
let GOD_COUNT = 0;
// Gruppen-Schips (#109): System-Einstellung „aktuell/max“, die die Spielleitung verwaltet; 0/0 = nicht genutzt.
let GROUP_SCHIPS = { current: 0, max: 0 };
const ALL_GODS = [
  { name: "Praios", hue: 10, value: 2, current: 1 },
  { name: "Rondra", hue: 300, value: 1, current: 1 },
  { name: "Phex", hue: 170, value: 3, current: 2 },
  { name: "Efferd", hue: 200, value: 2, current: 2 },
  { name: "Travia", hue: 330, value: 1, current: 0 },
  { name: "Boron", hue: 240, value: 2, current: 1 },
  { name: "Hesinde", hue: 90, value: 1, current: 1 },
];
const GODS = () => ALL_GODS.slice(0, GOD_COUNT);
// Click-Dummy Renderer — reine Darstellungslogik, kein Foundry-Datenmodell.

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "style") node.style.cssText = v;
    else node.setAttribute(k, v);
  }
  for (const c of [].concat(children)) {
    if (c == null) continue;
    node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  }
  // Reine Symbol-Knöpfe (☾, 📖, ×, ⓘ …) bekommen ihren title als zugänglichen Namen — sonst liest ein Screenreader
  // nur das Zeichen vor (UI/UX-Review 2026-09-25, Punkt 4). Knöpfe mit sichtbarem Text behalten ihren Text als Namen.
  if (tag === "button" && attrs.title && !attrs["aria-label"] && !/[\p{L}\p{N}]/u.test(node.textContent)) {
    node.setAttribute("aria-label", attrs.title);
  }
  return node;
}

// Kopfzeilen-Label als eigenes Grid-Item, sonst laufen die Texte im CSS-Grid zusammen.
function head(...labels) {
  return labels.map((l) => el("span", {}, l));
}

function dieBg(dieName, big) {
  return `background-image:url('${A.die(dieName)}')`;
}

// Bildet die 3W20-Probe wie im DSA5-System ab (skillselect.hbs): drei Attribut-Chips statt einer fertig gewürfelten Qualitätsstufe.
// Die Chips nutzen dieselben Würfelgrafiken/-farben wie das Attribut-Band (System: .diet-mu/.diet-kl/… via CSS-Hintergrundbild).
const DIE_BY_ATTR = { MU: "d20mu", KL: "d20kl", IN: "d20in", CH: "d20ch", FF: "d20ff", GE: "d20ge", KO: "d20ko", KK: "d20kk" };
// Mit `name` wird die Würfelgruppe zu EINER auslösbaren Aktion („Sinnesschärfe würfeln“) statt drei einzelner
// Kürzel (UI/UX-Review 2026-09-25, Punkt 4); ohne `name` bleibt sie reine Anzeige.
function probeDice(probe, name) {
  const attrs = probe.split("/");
  const node = el(
    "span",
    { class: "probe-dice" },
    attrs.map((a) => el("span", { class: "probe-die", style: dieBg(DIE_BY_ATTR[a]), "aria-hidden": "true" }, a))
  );
  return name ? makeRollable(node, `${name} würfeln (${probe})`) : node;
}

const ATTR_LABELS = { MU: "Mut", KL: "Klugheit", IN: "Intuition", CH: "Charisma", FF: "Fingerfertigkeit", GE: "Gewandtheit", KO: "Konstitution", KK: "Körperkraft" };

// Macht ein beliebiges Element zu einer per Klick, Enter und Leertaste auslösbaren Würfelaktion mit sprechendem
// aria-label (UI/UX-Review 2026-09-25, Punkt 4). Der Click-Dummy hat keine Würfelmechanik — flashNotice() steht
// stellvertretend für die echte Probe; im Modul hängt dieselbe Rolle an den geerbten System-data-actions.
function makeRollable(node, label) {
  node.classList.add("rollable");
  node.setAttribute("role", "button");
  node.setAttribute("tabindex", "0");
  node.setAttribute("aria-label", label);
  node.title = label;
  const fire = (e) => {
    e.stopPropagation();
    flashNotice(`🎲 ${label}`);
  };
  node.addEventListener("click", fire);
  node.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    fire(e);
  });
  return node;
}

// AT/PA/FK-Würfel im Kampf-Reiter (.die-qs.lg) als auslösbare Aktion.
function combatDie(value, die, label) {
  return makeRollable(el("span", { class: "die-qs lg", style: dieBg(die) }, String(value)), label);
}

// Schadenswurf als erkennbarer Würfelknopf (rote Kante + rotes W6-Quadrat, Zoom bei Hover wie die übrigen Proben)
// statt reinem Text — Nutzer-Feedback 2026-09-28. Modul: .dsa5h-damage (weapon.hbs, favorite-values.hbs).
function damageBtn(tp, name) {
  const label = `Schaden von ${name} würfeln (${tp})`;
  const btn = el("button", { type: "button", class: "damage-roll", title: label, "aria-label": label }, tp);
  btn.addEventListener("click", (e) => { e.stopPropagation(); flashNotice(`🎲 ${label}`); });
  return btn;
}

// OnUse-Würfelknopf (Issue #9, 2026-09-30): grüner W6 (Farbe von systems/dsa5/icons/dice/d6green.svg) bei Items
// mit Anwendungseffekt (ON_USE_ITEMS in data.js). Modul: parts/onuse.hbs → Systemaktion onUseItem. Liefert null,
// wenn das Item keinen Effekt hat, damit es direkt in el()-Kinderlisten passt.
function onUseBtn(name) {
  if (!ON_USE_ITEMS.has(name)) return null;
  const label = `Anwendungseffekt: ${name}`;
  const btn = el("button", { type: "button", class: "onuse-btn", title: label, "aria-label": label });
  btn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><rect x="1" y="1" width="14" height="14" rx="3"/><circle cx="4.6" cy="4.6" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="11.4" cy="11.4" r="1.5"/></svg>';
  btn.addEventListener("click", (e) => { e.stopPropagation(); flashNotice(`🎲 ${label}`); });
  return btn;
}

// AP-Kosten-Engine — auf Nutzerwunsch 1:1 aus dem echten DSA5-System portiert, nichts Neu-Erfundenes:
// Tabelle DSA5.advancementCosts (systems/dsa5/modules/config/config-dsa5.js) + DSA5_Utility._calculateAdvCost()
// (systems/dsa5/modules/system/helpers/utility-dsa5.js). Index = aktueller Wert VOR der Änderung + modifier
// (modifier=1, Default: "was kostet der nächste Punkt", modifier=0: "was wird für den zuletzt gekauften Punkt
// zurückerstattet"). Steigerungsfaktor E gilt im System nur für Eigenschaften, A–D für Talente/Kampftalente/
// Zauber/Liturgien (deren StF steht direkt am jeweiligen Datenobjekt, siehe data.js-Kommentare bei SKILL_GROUPS).
// Wie im Original nicht über Index 25 hinaus definiert — an dieser Grenze wird das Steigern schlicht verweigert.
const ADVANCEMENT_COSTS = {
  A: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
  B: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28],
  C: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42],
  D: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56],
  E: [15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180],
};
function calcAdvCost(currentValue, stf, modifier = 1) {
  return ADVANCEMENT_COSTS[stf][currentValue + modifier];
}

// "AP verfügbar wird immer berechnet" (BEARBEITEN.md) — nie ein eigenes gespeichertes Feld, immer total-spent,
// analog zu Actordsa5.checkEnoughXP() im echten System.
function experienceAvailable() {
  return EXPERIENCE.total - EXPERIENCE.spent;
}

// Zieht `cost` AP ab (erhöht EXPERIENCE.spent) bzw. erstattet sie zurück (cost negativ) — Gegenstück zu
// Actordsa5._updateAPs(). Verweigert eine Verteuerung, wenn nicht genug AP verfügbar sind (checkEnoughXP() im
// System), und ändert dann nichts.
function spendAP(cost) {
  if (cost > 0 && experienceAvailable() < cost) {
    flashNotice("Nicht genug AP verfügbar");
    return false;
  }
  EXPERIENCE.spent += cost;
  return true;
}

// Kurze, sich selbst ausblendende Meldung (z.B. "Nicht genug AP verfügbar", "Maximalwert erreicht") — der
// Click-Dummy hat kein eigenes Benachrichtigungssystem wie Foundrys ui.notifications, daher dieser Mini-Ersatz.
let noticeTimer = null;
function flashNotice(msg) {
  let notice = document.getElementById("dsaNotice");
  if (!notice) {
    notice = el("div", { id: "dsaNotice", class: "dsa-notice" });
    document.querySelector(".sheet").appendChild(notice);
  }
  notice.textContent = msg;
  notice.classList.add("show");
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => notice.classList.remove("show"), 1800);
}

// Ein AP-gekoppeltes +/- Stepper-Paar (Eigenschaften, Ressourcen-Zukauf, Talente, Kampftalente, Zauber/
// Liturgien — überall dort, wo BEARBEITEN.md "+ und - zum Steigern mit AP-Kosten einblenden" fordert).
// getValue/setValue lesen/schreiben den aktuellen Wert, stf den Steigerungsfaktor (A-E), min die Untergrenze
// (0 normalerweise, z.B. 6 bei Kampftalenten wegen deren advanceMin im System), onChange rendert nach einer
// erfolgreichen Änderung neu. Gibt [minus, plus] zum Einbetten in die jeweilige Zeile zurück.
// `label` (optional) benennt das Ziel im aria-label („Klettern steigern (2 AP)“).
function advanceStepper(getValue, setValue, stf, min, onChange, label) {
  const current = getValue();
  const advanceCost = calcAdvCost(current, stf);
  const prefix = label ? `${label} ` : "";
  const minusTitle = current > min ? `${prefix}senken (${calcAdvCost(current, stf, 0)} AP zurück)` : `${prefix}Minimalwert erreicht`;
  const plusTitle = advanceCost !== undefined ? `${prefix}steigern (${advanceCost} AP)` : `${prefix}Maximalwert erreicht`;
  const minus = stepButton("minus adv-only", "−", minusTitle, current <= min, `adv-minus:${label}`);
  const plus = stepButton("plus adv-only", "+", plusTitle, advanceCost === undefined, `adv-plus:${label}`);
  plus.addEventListener("click", (e) => {
    e.stopPropagation();
    const v = getValue();
    const cost = calcAdvCost(v, stf);
    if (cost === undefined) return flashNotice("Maximalwert erreicht");
    if (!spendAP(cost)) return;
    setValue(v + 1);
    onChange();
  });
  minus.addEventListener("click", (e) => {
    e.stopPropagation();
    const v = getValue();
    if (v <= min) return;
    spendAP(-calcAdvCost(v, stf, 0));
    setValue(v - 1);
    onChange();
  });
  return [minus, plus];
}

// Generisches Modal-Fenster (bisher nur für die Taschen-Kacheln auf dem Ausrüstung-Tab, siehe openBagModal()).
// #modalRoot liegt in index.html direkt unter #content. UI-UX-REVIEW.md Priorität 1 Punkt 4: Rolle/aria-modal,
// initialer Fokus auf den Dialog selbst, eine einfache Tab-Fokusfalle (trapModalTab()) und Fokus-Rücksprung zum
// auslösenden Element in closeModal() — vorher gab es keins von beidem. `opts.label` liefert den aria-label
// (üblicherweise derselbe Text wie der sichtbare panel-title im Dialog).
let modalTriggerEl = null;

function trapModalTab(e) {
  if (e.key !== "Tab") return;
  const focusable = Array.from(e.currentTarget.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'));
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function openModal(contentEl, opts = {}) {
  const root = document.getElementById("modalRoot");
  root.innerHTML = "";
  modalTriggerEl = document.activeElement;
  const backdrop = el("div", { class: "modal-backdrop" });
  backdrop.addEventListener("click", closeModal);
  contentEl.classList.add("modal-box");
  contentEl.setAttribute("role", "dialog");
  contentEl.setAttribute("aria-modal", "true");
  if (opts.label) contentEl.setAttribute("aria-label", opts.label);
  contentEl.tabIndex = -1;
  contentEl.addEventListener("click", (e) => e.stopPropagation());
  contentEl.addEventListener("keydown", trapModalTab);
  root.appendChild(backdrop);
  root.appendChild(contentEl);
  contentEl.focus();
}
function closeModal() {
  document.getElementById("modalRoot").innerHTML = "";
  if (modalTriggerEl) {
    modalTriggerEl.focus();
    modalTriggerEl = null;
  }
}

let currentTab = "cover";

// Favoriten-Markierung (Titelblatt-Feature, siehe TITELBLATT.md): jedes Talent/jede Waffe/jeder Zauber/jede
// Liturgie kann per Stern markiert werden (item.fav auf dem jeweiligen Datenobjekt aus data.js), der Klick
// wirkt direkt auf das Objekt selbst — dieselbe Referenz taucht auf dem Titelblatt (renderCover) wieder auf,
// ein erneutes renderContent() dort reicht also, es gibt keinen separaten Favoriten-Datenspeicher.
function favStar(item) {
  const label = item.fav ? `${item.name}: Favorit entfernen` : `${item.name} als Favorit markieren`;
  const btn = el(
    "button",
    { type: "button", class: "fav-star" + (item.fav ? " active" : ""), title: label, "aria-label": label, "aria-pressed": String(!!item.fav), "data-fkey": `fav:${item.name}` },
    item.fav ? "★" : "☆"
  );
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    item.fav = !item.fav;
    renderContent();
  });
  return btn;
}

// Stern für Sonderfertigkeiten (Issue #30): die Demo-SF sind Namen statt Objekte, daher über FAV_SPECIALS (data.js).
function specFavStar(name) {
  const on = FAV_SPECIALS.has(name);
  const label = on ? `${name}: Favorit entfernen` : `${name} als Favorit markieren`;
  const btn = el("button", { type: "button", class: "fav-star chip-fav" + (on ? " active" : ""), title: label, "aria-label": label, "aria-pressed": String(on), "data-fkey": `fav:${name}` }, on ? "★" : "☆");
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (on) FAV_SPECIALS.delete(name); else FAV_SPECIALS.add(name);
    renderContent();
  });
  return btn;
}

// Generischer Inline-Editor (Text oder Zahl): macht `container` per Klick/Enter bearbeitbar, ersetzt seinen
// Inhalt durch ein <input>. Enter/Blur übernimmt den Wert über onCommit(neuerWert) — der Aufrufer ist für das
// Neu-Rendern zuständig (üblicherweise per renderHeader()/renderContent(), analog zu favStar()). Escape bricht
// ab. Bleibt der Wert unverändert, wird onCommit NICHT aufgerufen (spart ein unnötiges Re-Render) — stattdessen
// stellt sich das Feld selbst auf reine Anzeige zurück. Wiederverwendet überall, wo BEARBEITEN.md einen Wert als
// editierbar fordert (Kopfzeile LeP/AsP/KaP/Name, später Mod/Zukauf, Talent-FW, AP-Felder, …).
// type "textarea" (mehrzeiliger Freitext, z.B. Notizen-Tab): Enter fügt einen Zeilenumbruch ein statt zu
// übernehmen (Escape bricht weiterhin ab, Blur übernimmt weiterhin) — sonst wie type "text"/"number". Die
// Erstanzeige (container-Inhalt vor dem ersten Klick) bleibt wie gehabt Sache des Aufrufers, NICHT von
// makeEditable() selbst — nur restore() nach einem abgebrochenen/leeren Edit muss sie kennen, daher optional
// über opts.render (z.B. Notizen-Tab: mehrere <p> statt reinem Text) überschreibbar.
function makeEditable(container, value, onCommit, opts = {}) {
  const { type = "text", min, max, render } = opts;
  const show = render || ((c, v) => { c.textContent = String(v); });
  container.classList.add("editable-value");
  container.tabIndex = 0;
  container.title = type === "textarea" ? "Klicken zum Bearbeiten (Leerzeile = neuer Absatz)" : "Klicken zum Bearbeiten";
  const activate = () => {
    if (container.querySelector("input, textarea")) return;
    const input =
      type === "textarea"
        ? el("textarea", { class: "inline-edit-input inline-edit-textarea", rows: "6" }, String(value))
        : el("input", { type, value: String(value), class: "inline-edit-input" });
    container.textContent = "";
    container.appendChild(input);
    input.focus();
    if (type !== "textarea") input.select();
    const restore = () => { container.textContent = ""; show(container, value); };
    const commit = () => {
      if (type === "number") {
        let n = parseInt(input.value, 10);
        if (isNaN(n)) return restore();
        if (min !== undefined) n = Math.max(min, n);
        if (max !== undefined) n = Math.min(max, n);
        if (n === value) return restore();
        if (container.dataset.fkey) pendingFlash = container.dataset.fkey;
        onCommit(n);
      } else {
        const v = input.value.trim();
        if (!v || v === value) return restore();
        onCommit(v);
      }
    };
    input.addEventListener("blur", commit);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && type !== "textarea") input.blur();
      else if (e.key === "Escape") { input.value = String(value); input.blur(); }
    });
  };
  container.addEventListener("click", activate);
  container.addEventListener("keydown", (e) => { if (e.key === "Enter" && type !== "textarea") activate(); });
}

// UI-UX-REVIEW.md Priorität 1 Punkt 3: die Beschriftung steckte bisher ausschließlich im title-Attribut (nur per
// Hover erreichbar). Jetzt zusätzlich aria-label (jeder Button, für Screenreader/Touch) sowie aria-current="page"
// und ein sichtbares Text-Label (nur für den aktiven Tab — ".rail-label" in style.css, ausgeblendet unter 860px,
// wo die Rail ohnehin zu einer Icon-Reihe umklappt), damit die aktuelle Position auch ohne Hovern erkennbar ist.
function renderRail() {
  const rail = document.getElementById("rail");
  rail.innerHTML = "";
  TABS.filter((t) => !(companionTabHidden && t.id === "companions") && !(DUMMY_V13 && ["companions", "quests"].includes(t.id))).forEach((t) => {
    const active = t.id === currentTab;
    // Jeder Reiter trägt sein Label; CSS zeigt es beim aktiven Reiter dauerhaft, bei den übrigen zuverlässig bei
    // Hover UND Tastaturfokus (UI/UX-Review 2026-09-25 Punkt 7, Variante b) — kein title mehr, sonst doppelter Tooltip.
    const children = [t.glyph ? el("span", { class: "rail-glyph", "aria-hidden": "true" }, t.glyph) : el("img", { src: t.icon, alt: "" }), el("span", { class: "rail-label", "aria-hidden": "true" }, t.label)];
    const btn = el(
      "button",
      { type: "button", "aria-label": t.label, "aria-current": active ? "page" : "false", class: active ? "active" : "" },
      children
    );
    btn.addEventListener("click", () => setTab(t.id));
    rail.appendChild(btn);
  });
}

function setTab(id) {
  if (DUMMY_V13 && ["companions", "quests"].includes(id)) id = "cover";
  const prev = currentTab;
  // Issue #1: Lage der gemeinsamen Kopfteile VOR dem Wechsel merken („Gleiten“).
  const flipFirst = prev !== id ? flipMeasure() : null;
  currentTab = id;
  const tab = TABS.find((t) => t.id === id);
  document.getElementById("tabTitle").textContent = tab.title;
  document.getElementById("tabHint").textContent = tab.hint;
  // Steuert die auf dem Titelblatt prominentere Kopfzeile (größeres Porträt etc., siehe [data-tab="cover"] in
  // style.css) — Nutzer-Feedback 2026-09-14: die Kopfzeile soll sich NUR auf diesem einen Blatt verändern.
  document.querySelector(".sheet").setAttribute("data-tab", id);
  // Talente starten oben — also ist die erste Gruppe markiert.
  if (id === "skills") currentSkillGroup = 0;
  if (SECTION_TABS[id]) currentSection[id] = SECTION_TABS[id][0][0];
  renderRail();
  renderContent();
  renderSubNav();
  renderAttrOverlay();
  fitName();
  document.getElementById("content").scrollTop = 0;
  if (prev !== id) animateTabChange(flipFirst);
}

// Issue #1 „Animation zwischen Titelblatt und den anderen Seiten“, Variante „Gleiten“ (Nutzer-Entscheidung
// 2026-10-05; verworfen: Blättern, Überblenden): Porträt, Name, Schips, LeP/AsP/KaP und Eigenschaftswürfel wandern bei jedem
// Reiterwechsel von ihrem alten an den neuen Platz (Titelblatt ↔ Kopfzeile, FLIP-Technik), der übrige Inhalt blendet
// ein. Im Modul genauso mit der Web Animations API (_animateTabChange); bei „reduzierter Bewegung“ aus.
function flipTargets() {
  const map = new Map();
  const add = (key, node) => {
    if (!node) return;
    const r = node.getBoundingClientRect();
    if (r.width && r.height) map.set(key, { node, r });
  };
  add("portrait", document.getElementById("portrait"));
  add("name", document.querySelector("#headName h1"));
  add("fate", document.getElementById("fatePoints"));
  add("attr", document.getElementById("attrOverlay"));
  document.querySelectorAll(".orb").forEach((orb) => add(orb.querySelector("[data-fkey^='res:']")?.dataset.fkey || "", orb));
  return map;
}

function flipMeasure() {
  return new Map([...flipTargets()].map(([k, v]) => [k, v.r]));
}

function animateTabChange(flipFirst) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // Die Seitenleiste scrollt senkrecht; ohne overflow-x:hidden blitzt während des Gleitens ein waagerechter Rollbalken auf.
  const moved = new Set();
  const sidebar = document.getElementById("coverSidebar");
  sidebar.style.overflowX = "hidden";
  setTimeout(() => sidebar.style.removeProperty("overflow-x"), 450);
  flipTargets().forEach(({ node, r }, key) => {
    const old = flipFirst?.get(key);
    if (!old) return;
    const dx = old.left - r.left;
    const dy = old.top - r.top;
    const sx = old.width / r.width;
    const sy = old.height / r.height;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return;
    moved.add(node);
    node.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, transformOrigin: "0 0" },
      { transform: "none", transformOrigin: "0 0" },
    ], { duration: 380, easing: "cubic-bezier(.2,.75,.25,1)" });
  });
  ["content", "coverSidebar"].map((x) => document.getElementById(x)).filter(Boolean).forEach((p) =>
    p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out", delay: moved.size ? 60 : 0, fill: "backwards" }));
}

// Heldenname einpassen (Issue #25, wie _fitName() im Modul): Schrift ab der CSS-Höchstgröße (39px, Titelblatt 44px)
// so weit verkleinern (bis 22px), dass der Name ganz in die Zeile passt; danach kürzt text-overflow mit „…“.
function fitName() {
  const h1 = document.querySelector("#headName h1");
  if (!h1) return;
  h1.style.removeProperty("font-size");
  const max = parseFloat(getComputedStyle(h1).fontSize);
  if (h1.scrollWidth > h1.clientWidth) h1.style.fontSize = Math.max(22, Math.floor(max * h1.clientWidth / h1.scrollWidth)) + "px";
}

// Eigenschaften werden nur noch auf dem Attribute-Tab angezeigt (nicht mehr als globales Band auf allen Tabs).
// Kacheln bleiben immer in einer Reihe (kompakt, nur Würfel+Wert) — die Aufschlüsselung Start/Fortschr./Mod
// kommt als eigene, volle Breite nutzende Tabelle darunter und ist nur im Bearbeiten-Modus sichtbar (.edit-only).
function buildAttrTiles() {
  return el(
    "div",
    { class: "attr-tiles" },
    // Wert = initial + adv + mod (siehe ATTRS-Kommentar in data.js), live berechnet statt eines eigenen
    // gespeicherten Felds — sonst würde die Kachel nach dem Steigern/Editieren in buildAttrDetailPanel() veralten.
    ATTRS.map((a) =>
      el("div", { class: "attr-tile" }, [
        makeRollable(el("span", { class: "attr-die", style: dieBg(a.die) }, String(a.initial + a.adv + a.mod)), `Probe auf ${ATTR_LABELS[a.k]} würfeln`),
        el("span", { class: "attr-key" }, a.k),
      ])
    )
  );
}

function buildAttrDetailPanel() {
  // Eigenschaften als Spaltenköpfe (mit +/- Steppern neben der Abkürzung), Start/Fortschritte/Mod als Zeilen darunter —
  // hält die Tabelle flach statt 8 Zeilen hoch. Alle Werte editierbar (gerahmte Felder), analog zur Erfahrung.
  // Die Stepper steigern/senken "Fortschritte" (adv) mit echten AP-Kosten (Steigerungsfaktor E, siehe
  // advanceStepper()); die drei Zeilen selbst sind zusätzlich direkt editierbar (Freitext-Korrektur ohne
  // AP-Abzug) — beides gleichzeitig möglich, wie im Bearbeiten-Modus üblich (val-editable-Muster).
  const headerRow = el(
    "div",
    { class: "row attr-matrix-row attr-matrix-header" },
    [
      el("span", {}, ""),
      ...ATTRS.map((a) => {
        const [minus, plus] = advanceStepper(
          () => a.initial + a.adv,
          (v) => { a.adv = v - a.initial; },
          "E",
          a.initial,
          () => { renderContent(); renderHeader(); },
          ATTR_LABELS[a.k]
        );
        return el("span", { class: "attr-matrix-head" }, [minus, el("span", {}, a.k), plus]);
      }),
    ]
  );
  const valueRow = (label, field, min = 0) =>
    el("div", { class: "row attr-matrix-row" }, [
      el("span", { class: "left muted" }, label),
      ...ATTRS.map((a) => {
        const span = el("span", { class: "center attr-matrix-val" }, String(a[field]));
        if (sheetMode() === "edit") makeEditable(span, a[field], (v) => { a[field] = v; renderContent(); renderHeader(); }, { type: "number", min, max: 99 });
        return span;
      }),
    ]);

  return el("div", { class: "panel adv-only" }, [
    el("div", { class: "panel-title" }, "Start · Fortschritte · Modifikator"),
    headerRow,
    valueRow("Start", "initial"),
    valueRow("Fortschr.", "adv"),
    valueRow("Mod", "mod", -99),
  ]);
}

// Trefferzone (echtes DSA5.hitboxes aus systems/dsa5/modules/config/config-dsa5.js, Labels aus
// modules/dsa5-compendium/lang/de.json) bzw. Größenkategorie (system.details.size, Label "sizeCategory" in
// systems/dsa5/lang/de.json: "winzig, klein, mittel, groß, riesig") — beide echte Auswahllisten, nicht erfunden.
// Plain-String-Einträge dienen gleichzeitig als Wert UND Anzeige-Label (value===label).
const HITBOX_OPTIONS = [
  "Humanoid, mittel", "Humanoid, klein", "Humanoid, groß",
  "Nicht humanoid, klein", "Nicht humanoid, mittel", "Nicht humanoid, groß",
  "Nicht humanoid, sechs Gliedmaßen, groß", "Nicht humanoid, sechs Gliedmaßen, riesig",
  "Nicht humanoid, Fangarme, mittel bis riesig", "Nicht humanoid, keine Zonen",
];
const SIZE_CATEGORY_OPTIONS = ["winzig", "klein", "mittel", "groß", "riesig"];

// Initiativewürfel/Initiative-Mod. (system.status.initiative.die/.diemodifier, DSA5.initDies in config-dsa5.js)
// — hier braucht es echte {value,label}-Paare, da der leere Wert ("kein Zusatzwürfel") als "-" angezeigt wird.
const INIT_DIE_OPTIONS = [
  { value: "", label: "–" },
  { value: "1d6", label: "1W6" },
  { value: "2d6", label: "2W6" },
  { value: "3d6", label: "3W6" },
  { value: "4d6", label: "4W6" },
];

function selectOptionsFor(label) {
  if (label === "Trefferzone") return HITBOX_OPTIONS.map((o) => ({ value: o, label: o }));
  if (label === "Größenkategorie") return SIZE_CATEGORY_OPTIONS.map((o) => ({ value: o, label: o }));
  return INIT_DIE_OPTIONS; // Initiativewürfel / Initiative-Mod.
}

// selectWert-Zeile (Trefferzone/Größenkategorie/Initiativewürfel/Initiative-Mod.): im Bearbeiten-Modus ein
// echtes <select>, im Spielmodus reiner Text (Anzeige-Label statt Rohwert, z.B. "–" statt "").
function selectWertCell(d, extraStyle) {
  const mode = document.querySelector(".sheet").getAttribute("data-mode");
  const options = selectOptionsFor(d.label);
  if (mode !== "edit") {
    const label = (options.find((o) => o.value === d.wert) || { label: d.wert }).label;
    return el("span", { class: "center val-select", style: extraStyle }, String(label));
  }
  const select = document.createElement("select");
  select.className = "center val-select-input";
  if (extraStyle) select.style.cssText = extraStyle;
  options.forEach((o) => {
    const opt = document.createElement("option");
    opt.value = o.value;
    opt.textContent = o.label;
    if (o.value === d.wert) opt.selected = true;
    select.appendChild(opt);
  });
  select.addEventListener("click", (e) => e.stopPropagation());
  select.addEventListener("change", () => { d.wert = select.value; renderContent(); });
  return select;
}

// Ressourcen-Zeile: 4 Wertspalten (Wert/Mod/Zukauf/Max). hideInPlay-Zeilen (Regeneration/perm. Verlust)
// verschwinden im Spielmodus komplett, nicht nur ihre Stepper. Mod/Zukauf sind nur im Bearbeiten-Modus direkt
// editierbar (val-editable); die Stepper (nur bei Lebenskraft/Astralenergie/Karmaenergie) steigern/senken
// Zukauf zusätzlich mit echten AP-Kosten (Steigerungsfaktor D, wie system.status.lp/ae/ke.advances im echten
// System) und heben dabei den Max-Wert im Gleichschritt an (jeder gekaufte Punkt erhöht die Obergrenze um 1).
// Berechnungsformel als Tooltip am Namen jedes Grundwerts (Tester-Rückmeldung 2026-09-30). Texte wörtlich aus
// systems/dsa5/lang/de.json "FORMULA.*" — das Modul hängt nur data-tooltip="FORMULA.<key>" an, keine eigene Regellogik.
const FORMULAS = {
  "Lebenskraft": "Spezies-Grundwert + 2 × KO + Mod",
  "LeP-Regeneration": "Zusätzliche Lebensenergie-Regeneration (z. B. nach Rast).",
  "Astralenergie": "Grundwert (Vorteil Zauberer) + Leiteigenschaft + Mod",
  "AsP-Regeneration": "Zusätzliche Astralenergie-Regeneration (z. B. nach Rast).",
  "pAsP (perm. Verlust)": "Dauerhaft verbrauchte Astralenergie (z. B. Schaffung von Artefakten).",
  "Karmaenergie": "Grundwert (Vorteil Geweihter) + Leiteigenschaft + Mod",
  "KaP-Regeneration": "Zusätzliche Karmaenergie-Regeneration (z. B. nach Rast).",
  "pKaP (perm. Verlust)": "Dauerhaft verbrauchte Karmaenergie (z. B. Zeremonialgegenstände).",
  "Schicksalspunkte": "Punkte zum Beeinflussen von Proben und Kampf (z. B. Neuwurf oder Erster handeln).",
  "Seelenkraft": "Widerstand gegen geistige Einflüsse.\nSpezies-Grundwert + (MU + KL + IN) / 6 + Mod",
  "Zähigkeit": "Widerstand gegen körperliche Einflüsse wie Gift und Krankheit.\nSpezies-Grundwert + (KO + KO + KK) / 6 + Mod",
  "Kälteschutz": "Schutz gegen Kälte und Kälteschaden.",
  "Hitzeschutz": "Schutz gegen Hitze und Hitzeschaden.",
  "Geschwindigkeit": "Bewegungsweite in Schritt.\nSpezies-Grundwert + Mod",
  "Ausweichen": "GE / 2 + Mod",
  "Initiative": "Bestimmt die Handlungsreihenfolge im Kampf.\n(MU + GE) / 2 + Mod",
  "Initiativewürfel": "Würfel, der zur Initiative hinzuaddiert wird (üblicherweise 1W6).",
  "Initiative-Mod.": "Fester Bonus oder Malus auf den Initiativewurf.",
  "Größenkategorie": "Größe des Wesens für Reichweite, Trefferzonen und ähnliche Regeln.",
};
function formulaLabel(label) {
  return FORMULAS[label] ? el("span", { class: "formula-hint", title: FORMULAS[label] }, label) : label;
}

function buildResourceRow(d) {
  const mode = document.querySelector(".sheet").getAttribute("data-mode");

  const modSpan = el("span", { class: d.editMod ? "center val-editable" : "center" }, String(d.mod));
  if (d.editMod && mode === "edit") {
    makeEditable(modSpan, d.mod, (v) => { d.mod = v; renderContent(); renderHeader(); }, { type: "number", min: -99, max: 99 });
  }

  const zukaufSpan = el("span", { class: d.editZukauf ? "muted center val-editable" : "muted center" }, d.zukauf !== undefined ? String(d.zukauf) : "–");
  if (d.editZukauf && mode === "edit") {
    makeEditable(zukaufSpan, d.zukauf, (v) => { d.zukauf = Math.max(0, v); renderContent(); renderHeader(); }, { type: "number", min: 0, max: 99 });
  }

  const nameChildren = [formulaLabel(d.label)];
  if (d.stepper) {
    const [minus, plus] = advanceStepper(
      () => d.zukauf,
      (v) => {
        // Jeder gekaufte/zurückerstattete Zukauf-Punkt hebt/senkt den Max-Wert im Gleichschritt (im echten
        // System aus einer Formel berechnet, hier als direkte 1:1-Kopplung nachgebildet). Aktuellen Wert bei
        // einer Max-Senkung kappen, damit er nie über dem neuen Max liegt.
        d.max += v > d.zukauf ? 1 : -1;
        d.zukauf = v;
        if (d.wert > d.max) d.wert = d.max;
      },
      "D",
      0,
      () => { renderContent(); renderHeader(); },
      `${d.label} Zukauf`
    );
    nameChildren.push(minus, plus);
  }

  return el("div", { class: "row derived-row" + (d.hideInPlay ? " edit-only" : "") }, [
    el("span", { class: "derived-name left" }, nameChildren),
    el("span", { class: "muted center" }, String(d.wert)),
    modSpan,
    zukaufSpan,
    el("span", { class: "big center" }, String(d.max)),
  ]);
}

// Einfache Zeile: 3 Wertspalten (Wert/Mod/Max), für Resistenzen/Grundwerte/Kampfwerte.
function buildSimpleRow(d) {
  const mode = document.querySelector(".sheet").getAttribute("data-mode");
  if (d.sameModMax !== undefined) {
    return el("div", { class: "row simple-row" }, [
      el("span", { class: "left" }, formulaLabel(d.label)),
      el("span", { class: "muted center" }, "–"),
      el("span", { class: "center" }, String(d.sameModMax)),
      el("span", { class: "big center" }, String(d.sameModMax)),
    ]);
  }
  // Auswahlliste ohne Mod/Max (z.B. Trefferzone): Wertfeld über die volle Restbreite statt in die schmale Wert-Spalte gequetscht.
  if (d.selectWert && d.mod === undefined && d.max === undefined) {
    return el("div", { class: "row simple-row" + (d.hideInPlay ? " edit-only" : "") }, [
      el("span", { class: "left" }, formulaLabel(d.label)),
      selectWertCell(d, "grid-column:2 / -1"),
    ]);
  }
  const modSpan = el("span", { class: d.editMod ? "center val-editable" : "center" }, d.mod !== undefined ? String(d.mod) : "–");
  if (d.editMod && mode === "edit") {
    makeEditable(modSpan, d.mod, (v) => { d.mod = v; renderContent(); renderHeader(); }, { type: "number", min: -99, max: 99 });
  }
  return el("div", { class: "row simple-row" }, [
    el("span", { class: "left" }, formulaLabel(d.label)),
    d.selectWert ? selectWertCell(d) : el("span", { class: "muted center" }, String(d.wert)),
    modSpan,
    el("span", { class: "big center" }, d.max !== undefined ? String(d.max) : "–"),
  ]);
}

// Chip mit Lösch-"×" (nur im Bearbeiten-Modus sichtbar, via .edit-only) — für alle Freitext-Listen (Vor-/
// Nachteile, Sonderfertigkeiten, Sprachen/Schriften, …), die laut BEARBEITEN.md löschbar sein sollen. `list` ist
// die Original-Array-Referenz aus data.js, `item` der zu löschende Eintrag (Mutation direkt auf den Daten,
// analog zu favStar()).
function deletableChip(iconSrc, label, list, item, extra = null) {
  const delLabel = `${typeof label === "string" ? label : "Eintrag"} löschen (AP zurückerstatten)`;
  const delBtn = el("button", { type: "button", class: "chip-delete adv-only", title: delLabel, "aria-label": delLabel }, "×");
  delBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const idx = list.indexOf(item);
    if (idx !== -1) list.splice(idx, 1);
    renderContent();
  });
  return el("span", { class: "chip" }, [el("img", { src: iconSrc, alt: "" }), label, typeof label === "string" ? onUseBtn(label) : null, extra, delBtn]);
}

// Info-Tooltip-Knopf (specblock.hbs:7, specialabilities.hbs:4,18,55: "data-tooltip-html={{specCategoryHelp cat}}")
// — jede Sonderfertigkeiten-/Vor-Nachteile-Kategorie hat im System einen ⓘ-Knopf mit Erklärtext. Ohne das
// kostenpflichtige dsa5-core-Modul (das echte Regelwiki-Texte je Kategorie mitbringt) liefert das Basissystem für
// JEDE Kategorie denselben generischen Fallback-Text (SpecCategoryHelp.getText() in speccategory-help.js, Text aus
// lang/de.json "SpecCategoryHelp._fallback") — deshalb hier bewusst ein einziger gemeinsamer Tooltip-Text statt
// erfundener, kategoriespezifischer Erklärungen.
const SPEC_HELP_TEXT = "Sonderfertigkeiten dieser Kategorie. Details im Regelwerk.";

function specHelpBtn() {
  if (DUMMY_V13) return null;
  return el("button", { type: "button", class: "spec-help-btn", title: SPEC_HELP_TEXT, "aria-label": "Hilfe zu dieser Kategorie" }, "ⓘ");
}

// Unterüberschrift mit angehängtem Info-Knopf (siehe specHelpBtn) — Ersatz für die einfache .subhead-Zeile überall
// dort, wo die Kategorie im System eine eigene groupbox mit Hilfe-Button ist (Vor-/Nachteile, Sonderfertigkeiten).
function subheadWithHelp(label) {
  return el("div", { class: "subhead flex" }, [el("span", {}, label), specHelpBtn()]);
}

// Gemeinsamer Baustein für alle Sonderfertigkeiten-Listen, die im System in mehrere Kategorien zerfallen
// (specblock.hbs: general/generalStyle/extGeneral/fatePoints auf Eigenschaften, combat/command auf Kampf,
// magical/magicalStyle auf Magie, clerical/clericalStyle auf Religion) — siehe SPECIALS/COMBAT_SPECIALS/
// MAGIC_SPECIALS/RELIGION_SPECIALS in data.js. Leere Kategorien werden weggelassen; Unterüberschriften erscheinen
// nur, wenn mehr als eine Kategorie tatsächlich Einträge hat (sonst wie bisher eine einzelne Chip-Reihe, der Info-
// Knopf wandert dann an den Panel-Titel, da dort die einzige Überschrift für diese eine Kategorie steht).
function specialsBlock(title, groups, fill = false) {
  const active = groups.filter((g) => g.items.length);
  const showSubheads = active.length > 1;
  return el(
    "div",
    { class: "panel" },
    [
      showSubheads || !active.length
        ? el("div", { class: "panel-title" }, title)
        : el("div", { class: "panel-title flex" }, [el("span", {}, title), specHelpBtn()]),
      ...active.flatMap((g) => [
        showSubheads ? subheadWithHelp(g.label) : null,
        el("div", { class: fill ? "chips chips-fill" : "chips" }, g.items.map((s) => deletableChip(A.abilityGeneral, s, g.items, s, specFavStar(s)))),
      ]),
    ]
  );
}

// Tausendertrennzeichen (Leerzeichen, wie im System/DSA5-üblich: "1 320" statt "1320").
function formatNum(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

// Eine Erfahrungs-Kachel (Gesamt/Verfügbar/Ausgegeben). "Verfügbar" hat keinen setter (immer berechnet, s.
// experienceAvailable()); Gesamt/Ausgegeben sind nur im Bearbeiten-Modus direkt editierbar.
function xpItem(label, value, setter, accent) {
  const mode = document.querySelector(".sheet").getAttribute("data-mode");
  const numSpan = el("div", { class: "xp-num xp-field" + (accent ? " accent" : "") }, formatNum(value));
  if (setter && mode === "edit") {
    makeEditable(numSpan, value, (v) => { setter(v); renderContent(); renderHeader(); }, { type: "number", min: 0, max: 99999 });
  }
  return el("div", { class: "xp-item" }, [numSpan, el("div", { class: "xp-label" }, label)]);
}

function renderMain() {
  // Ressourcen/Resistenzen/Grundwerte zu einer Tabelle "Grundwerte" zusammengefasst, mit Unterüberschriften je
  // Kategorie (Nutzerwunsch 2026-09-14) — gleiches Muster wie specialsBlock()/traitsPanel: ein Panel, Subhead pro
  // Kategorie. Zeilen-Layout (derived-row vs. simple-row) bleibt je Kategorie unterschiedlich, nur der Panel-Rahmen
  // wird geteilt.
  const basicsGroupPanel = el("div", { class: "panel" }, [
    el("div", { class: "panel-title" }, "Grundwerte"),
    el("div", { class: "subhead" }, "Ressourcen"),
    // "Wert" war nicht selbsterklärend: bei Ressourcen ist es der aktuelle Stand, bei berechneten Werten der
    // Grundwert vor Modifikatoren (UI/UX-Review 2026-09-25, Paket G).
    el("div", { class: "row-head derived-row" }, head("", "Aktuell", "Mod", "Zukauf", "Max")),
    ...RESOURCES.filter((d) => d.show !== false).map(buildResourceRow),
    el("div", { class: "subhead" }, "Resistenzen"),
    el("div", { class: "row-head simple-row" }, head("", "Basis", "Mod", "Max")),
    ...RESISTANCES.filter((d) => d.show !== false).map(buildSimpleRow),
    el("div", { class: "subhead" }, "Grundwerte"),
    el("div", { class: "row-head simple-row" }, head("", "Basis", "Mod", "Max")),
    // Ausweichen + Initiative auch hier (Tester-Rückmeldung 2026-09-30) — dieselben Objekte wie im Kampf-Reiter;
    // Initiativewürfel/-Mod. nur im Bearbeiten-Modus (hideInPlay, Nutzer 2026-09-30). Modul: main.hbs.
    ...[BASICS[0], ...COMBAT_DERIVED, ...BASICS.slice(1)].map(buildSimpleRow),
  ]);

  // Unter der Grundwerte-Tabelle in der linken Spalte (Nutzerwunsch 2026-09-14: dort blieb sonst viel Leerraum,
  // da die rechte Spalte mit Vor-/Nachteile+Sonderfertigkeiten+Sprachen deutlich länger ist). Gesamt/Ausgegeben
  // sind im Bearbeiten-Modus direkt editierbar (gerahmte Felder); Verfügbar wird IMMER berechnet (total-spent),
  // nie gespeichert/editierbar.
  const xpPanel = el("div", { class: "panel", style: "margin-top:16px" }, [
    el("div", { class: "panel-title flex" }, [el("span", {}, "Erfahrung"), el("small", {}, EXPERIENCE_LEVEL)]),
    el("div", { class: "xp-grid" }, [
      xpItem("Gesamt", EXPERIENCE.total, (v) => { EXPERIENCE.total = v; }, false),
      xpItem("Verfügbar", experienceAvailable(), null, true),
      xpItem("Ausgegeben", EXPERIENCE.spent, (v) => { EXPERIENCE.spent = v; }, false),
    ]),
    // Hausregel Gebundene AP (#69, Modul: main.hbs + bound-ap.js): Stand je Kategorie; Konto und Verlauf nur in Foundry.
    window.dsa5hHouseRules?.state.active.boundAP ? el("div", { class: "dsa5h-bound-row" }, [
      el("span", {}, "Gebundene AP"),
      el("small", {}, "Begleiter 24 · Gegenstände 0"),
      el("button", { type: "button", class: "dsa5h-house-quick", title: "Konto und Verlauf gibt es nur in Foundry" }, "Konto"),
    ]) : null,
  ]);

  const traitsPanel = el("div", { class: "panel" }, [
    el("div", { class: "panel-title" }, "Vor- & Nachteile"),
    subheadWithHelp("Vorteile"),
    el("div", { class: "chips chips-fill" }, ADVANTAGES.map((t) => deletableChip(A.advantage, t, ADVANTAGES, t, specFavStar(t)))),
    subheadWithHelp("Nachteile"),
    el("div", { class: "chips chips-fill" }, DISADVANTAGES.map((t) => deletableChip(A.disadvantage, t, DISADVANTAGES, t, specFavStar(t)))),
  ]);

  const specialsPanel = specialsBlock("Allgemeine Sonderfertigkeiten", SPECIALS, true);

  // Vorprägung (siehe IMPRINT-Kommentar in data.js): kein Info-Knopf im System, nur eine reine Namensliste, daher
  // hier ohne subheadWithHelp — nur gerendert, wenn tatsächlich befüllt.
  const imprintPanel = IMPRINT.length
    ? el("div", { class: "panel" }, [el("div", { class: "panel-title" }, "Vorprägung"), el("div", { class: "chips chips-fill" }, IMPRINT.map((s) => deletableChip(A.abilityGeneral, s, IMPRINT, s)))])
    : null;

  const languagesPanel = el("div", { class: "panel" }, [
    el("div", { class: "panel-title flex" }, [
      el("span", {}, "Sprache und Schrift"),
      LANGUAGE_POINTS ? el("small", {}, `Sprachpunkte ${LANGUAGE_POINTS.used}/${LANGUAGE_POINTS.value}`) : null,
    ]),
    el("div", { class: "subhead" }, "Sprachen"),
    el("div", { class: "chips chips-fill" }, LANGUAGES.map((l) => {
      // Issue #95: Beherrschungsgrad (I–III, keine Muttersprache MS, 2026-12-02) als Plakette vor dem Favoriten-Stern; der Tooltip nennt ihn ausgeschrieben.
      const { name, rank } = rankEntry(l, A.abilityLanguage);
      const badge = rank ? el("span", { class: "chip-level", title: `Stufe ${rank}` }, rank) : null;
      return deletableChip(A.abilityLanguage, name, LANGUAGES, l, el("span", { class: "chip-tail" }, [badge, specFavStar(l)]));
    })),
    el("div", { class: "subhead" }, "Schriften"),
    el("div", { class: "chips chips-fill" }, SCRIPTS.map((s) => deletableChip(A.abilityLanguage, s, SCRIPTS, s, specFavStar(s)))),
  ]);

  return el("div", {}, [
    // Issue #85: Kacheln nur beim Bearbeiten/Steigern, im Spielmodus die Würfelleiste wie auf allen Reitern.
    sheetMode() === "play" ? null : buildAttrTiles(),
    buildAttrDetailPanel(),
    el("div", { class: "grid-2" }, [
      el("div", { class: "col-gap" }, [traitsPanel, specialsPanel, imprintPanel, languagesPanel]),
      el("div", {}, [basicsGroupPanel, xpPanel]),
    ]),
  ]);
}

// Talente als 6 Unter-Tabs (5 Kategorien + Sammelproben) statt einer langen Spalten-Ansicht.
// currentSkillGroup: Index in SKILL_GROUPS, oder "agg" für Sammelproben.
let currentSkillGroup = 0;
// Talente „Sprungmarken“ (Tester-Rückmeldung 2026-09-30, Variante B gewählt): kein eigener Reiter „Alle“ — die
// Liste zeigt immer alle Gruppen untereinander, die Gruppen-Reiter springen nur an die passende Stelle; beim
// Scrollen wandert die Markierung mit. Seit der Live-Rückmeldung 2026-09-30 stehen auch die Sammelproben als
// letzter Abschnitt in derselben Liste (einheitlich scrollbar), Suche + „Nur gesteigerte“ bleiben oben stehen.
const skillGroupKey = (v) => (v === "agg" ? "agg" : Number(v));

// Abstand eines Panels zum oberen Rand — abzüglich der oben klebenden Suchleiste, sonst läge der Titel darunter.
function skillPanelTop(content, panel) {
  const bar = content.querySelector(".skills-search");
  return content.scrollTop + panel.getBoundingClientRect().top - content.getBoundingClientRect().top - (bar ? bar.offsetHeight : 0) - 4;
}

// Gruppen-Reiter scrollen die Gesamtliste an die Gruppe (aus einer Suche heraus erst zurück zur Liste). Solange der
// Sprung läuft, führt die Scroll-Mitführung die Markierung nicht mit (sonst flackert sie über die Gruppen dazwischen).
let skillJumping = false;
function jumpToSkillGroup(g) {
  const rerender = skillSearchQuery.trim();
  skillSearchQuery = "";
  currentSkillGroup = g;
  if (rerender) renderContent();
  renderSubNav();
  const content = document.getElementById("content");
  const panel = content.querySelector(`[data-skill-group="${g}"]`);
  if (!panel) return;
  const top = Math.max(0, Math.min(skillPanelTop(content, panel), content.scrollHeight - content.clientHeight));
  skillJumping = Math.abs(top - content.scrollTop) > 1;
  content.scrollTo({ top, behavior: "smooth" });
}

// Scroll-Mitführung: markiert die Gruppe, deren Panel gerade oben im Inhaltsbereich steht; ganz unten die letzte
// (die Sammelproben sind meist zu kurz, um bis nach oben zu kommen).
function initSkillScrollSpy() {
  const content = document.getElementById("content");
  content.addEventListener("scrollend", () => { skillJumping = false; sectionJumping = false; });
  // Abschnitts-Reiter (Issue #32): dieselbe Mitführung über die data-section-Elemente.
  content.addEventListener("scroll", () => {
    if (!SECTION_TABS[currentTab] || sectionJumping) return;
    const sections = [...content.querySelectorAll("[data-section]")];
    if (!sections.length) return;
    const top = content.getBoundingClientRect().top + 40;
    let current = sections[0].dataset.section;
    if (content.scrollTop + content.clientHeight >= content.scrollHeight - 2) current = sections.at(-1).dataset.section;
    else sections.forEach((sec) => { if (sec.getBoundingClientRect().top <= top) current = sec.dataset.section; });
    if (current !== currentSection[currentTab]) {
      currentSection[currentTab] = current;
      renderSubNav();
    }
  });
  content.addEventListener("scroll", () => {
    if (currentTab !== "skills" || skillSearchQuery.trim() || skillJumping) return;
    const panels = [...content.querySelectorAll("[data-skill-group]")];
    if (!panels.length) return;
    const bar = content.querySelector(".skills-search");
    const top = content.getBoundingClientRect().top + (bar ? bar.offsetHeight : 0) + 40;
    let current = skillGroupKey(panels[0].dataset.skillGroup);
    if (content.scrollTop + content.clientHeight >= content.scrollHeight - 2) current = skillGroupKey(panels.at(-1).dataset.skillGroup);
    else panels.forEach((p) => { if (p.getBoundingClientRect().top <= top) current = skillGroupKey(p.dataset.skillGroup); });
    if (current !== currentSkillGroup) {
      currentSkillGroup = current;
      renderSubNav();
    }
  });
}

// Belastung (system.burden.value im echten Skill-Datenmodell, s. Kommentar über SKILL_GROUPS in data.js): nur
// bei "yes"/"maybe" überhaupt etwas anzeigen — die Spalte soll nur dort "eingeblendet" sein, wo Belastung beim
// Talent tatsächlich berücksichtigt wird, nicht als Dauer-"Nein" in jeder Zeile.
function belastungCell(s) {
  if (s.belastung === "yes") return el("span", { class: "center belastung-yes" }, "Ja");
  if (s.belastung === "maybe") return el("span", { class: "center belastung-maybe" }, "Vielleicht");
  return el("span", {}, "");
}

// Eine Talent-Zeile — eigene Funktion statt Inline-Map, damit die Favoriten-Liste auf dem Titelblatt
// (renderCover) exakt dieselbe Zeile wiederverwenden kann statt sie zu duplizieren.
// Talentwert (FW) ist direkt editierbar (Freitext-Korrektur ohne AP-Abzug) UND per +/- Stepper mit echten
// AP-Kosten steigerbar (advanceStepper(), Steigerungsfaktor aus s.stf — 1:1 aus dem Talent-Kompendium, siehe
// SKILL_GROUPS-Kommentar in data.js), analog zum Eigenschaften-Tab.
// Hausregel Wundeinschätzung (Hausregelbuch, house-rules.js): Hinweis am Talent Heilkunde Wunden, nur bei aktiver
// Regel. Ohne markiertes Ziel ein Tooltip mit der Aufforderung (im Modul game.tooltip), sonst der Probendialog des
// Systems und das Ergebnis im Chat. Der Click-Dummy hat keine Tokens, daher „Ziel markieren (Demo)“ im Tooltip.
let WOUND_DEMO_TARGET = false;
function woundCheckHint(s, iconOnly = false) {
  if (s.name !== "Heilkunde Wunden" || !window.dsa5hHouseRules?.state.active.woundCheck) return null;
  const btn = el("button", { type: "button", class: "house-hint" + (iconOnly ? " house-hint-icon" : ""), title: "Hausregel Wundeinschätzung: Ziel markieren, dann klicken – schätzt per Probe auf Heilkunde Wunden ein, wie schwer das Ziel verletzt ist.", "aria-label": "Wundeinschätzung" }, iconOnly ? "♥" : "♥ Wundeinschätzung");
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    document.querySelector(".house-hint-tip")?.remove();
    if (WOUND_DEMO_TARGET) { flashNotice("🎲 Probendialog Heilkunde Wunden (Ork) → Ergebnis als Flüsternachricht im Chat"); return; }
    const mark = el("button", { type: "button" }, "Ziel markieren (Demo)");
    const tip = el("div", { class: "house-hint-tip", role: "tooltip" }, ["Bitte zuerst ein Ziel markieren (Token anklicken und T drücken), dann erneut klicken.", mark]);
    mark.addEventListener("click", () => { WOUND_DEMO_TARGET = true; tip.remove(); });
    const r = btn.getBoundingClientRect();
    Object.assign(tip.style, { left: `${r.left + scrollX}px`, top: `${r.bottom + scrollY + 6}px` });
    document.body.append(tip);
    setTimeout(() => document.addEventListener("click", function off(ev) { if (!tip.contains(ev.target)) { tip.remove(); document.removeEventListener("click", off); } }), 0);
  });
  return btn;
}

function skillRow(s) {
  const mode = document.querySelector(".sheet").getAttribute("data-mode");
  const [minus, plus] = advanceStepper(() => s.fw, (v) => { s.fw = v; }, s.stf, 0, () => { renderContent(); renderHeader(); }, s.name);
  const fwSpan = el("span", { class: "big val-editable" }, String(s.fw));
  if (mode === "edit") makeEditable(fwSpan, s.fw, (v) => { s.fw = v; renderContent(); renderHeader(); }, { type: "number", min: 0, max: 99 });
  return el("div", { class: "row skill-row" }, [
    el("img", { src: s.img, alt: "" }),
    el("span", { class: "left" }, [s.name, woundCheckHint(s)]),
    probeDice(s.probe, s.name),
    belastungCell(s),
    el("span", { class: "skill-fw" }, [minus, fwSpan, plus]),
    favStar(s),
  ]);
}

// `query` (bereits getrimmt/lowercased) filtert per Namens-Teilstring — UI-UX-REVIEW.md, im Browser bestätigter
// Befund: das Suchfeld auf dem Talente-Tab hatte bisher gar keinen input-Listener und zeigte daher nie eine
// Filterwirkung. Analog zu renderInventory()/inventorySearchQuery. Liefert bei aktiver Suche ohne Treffer `null`
// statt eines leeren Panels (renderSkills() zeigt dann bei mehreren durchsuchten Gruppen nur eine gemeinsame
// "nichts gefunden"-Meldung statt einer pro leerer Gruppe).
function renderSkillGroupPanel(g, query) {
  const items = g.items.filter((s) => (!query || s.name.toLowerCase().includes(query)) && (!skillOnlyLearned || s.fw > 0));
  if (query && !items.length) return null;
  return el("div", { class: "panel" }, [
    el("div", { class: "panel-title", style: `color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.55);background:${g.grad}` }, g.name),
    // Spaltenüberschrift "Talent" links über dem Talentnamen statt zentriert (.skill-row-Sonderfall in
    // style.css) — Nutzer-Feedback: soll wie die Namen darunter linksbündig stehen, nicht wie die übrigen
    // Kopfzeilen der Wert-Spalten zentriert sein.
    el("div", { class: "row-head skill-row" }, head("", "Talent", "Probe", "BE", "FW", "")),
    ...items.map(skillRow),
    ...(items.length ? [] : [el("div", { class: "drop-zone" }, "Keine gesteigerten Talente in dieser Gruppe.")]),
  ]);
}

// Sammelprobe = eine Kopfzeile (Name/Intervall/Versuchsbudget/angesammelte QS) + darunter bis zu 3 alternative
// Talente, auf die gewürfelt werden kann (siehe AGGREGATED-Kommentar in data.js). Die QS-Zahl (von max. 10)
// entscheidet über Erfolg, nicht die Versuchszahl allein — deshalb beide getrennt als eigene Spalten.
function renderAggregatedPanel() {
  return el("div", { class: "panel" }, [
    // "+" in beiden Modi (Nutzer-Feedback 2026-09-28: Sammelproben auch im Spielmodus anlegen); Modul: itemCreate.
    el("div", { class: "panel-title flex" }, [
      el("span", {}, "Sammelproben"),
      el("small", {}, "Gruppierte Proben über mehrere Intervalle"),
      (() => {
        const add = el("button", { type: "button", class: "title-icon-btn", title: "Sammelprobe hinzufügen", "aria-label": "Sammelprobe hinzufügen" }, "+");
        add.addEventListener("click", () => flashNotice("Neue Sammelprobe angelegt (Click-Dummy)"));
        return add;
      })(),
    ]),
    ...AGGREGATED.flatMap((a) => [
      el("div", { class: "row agg-head-row" }, [
        el("img", { src: A.aggregatedTest, alt: "" }),
        el("span", { class: "left" }, a.name),
        el("span", { class: "muted center" }, a.interval),
        el("span", { class: "center" }, `${a.usedTestCount} / ${a.allowedTestCount} Proben`),
        el("span", { class: "big center" }, `${a.cummulatedQS} / 10 QS`),
      ]),
      ...a.talents.map((t) =>
        el("div", { class: "row agg-talent-row" }, [
          el("span", { class: "left muted" }, t.name),
          probeDice(t.probe, t.name),
          el("strong", { class: "agg-fw", title: "Fertigkeitswert" }, String(t.fw)),
        ])
      ),
    ]),
  ]);
}

// Kategoriefarben stehen nur noch in den Panel-Titeln der Talenttabellen (renderSkillGroupPanel), nicht mehr
// auf den Unter-Tabs selbst — Nutzer-Feedback 2026-09-13: die farbigen Pillen passten optisch nicht zum Bogen.
// "-talente" im Tab-Label weggelassen, um Platz zu sparen (voller Name steht ohnehin im Panel-Titel darunter).
// Sitzt direkt neben der Reiter-Überschrift (#tabSubNav in index.html), nicht im Content-Bereich — siehe renderSkillSubNav().
function buildSkillSubTabs() {
  return el(
    "div",
    { class: "sub-tabs" },
    [
      // Während einer Suche zeigt die Liste Treffer aus ALLEN Gruppen — dann ist keine Gruppe markiert
      // (UI/UX-Review 2026-09-25 Punkt 8); nach dem Löschen der Suche gilt wieder currentSkillGroup.
      ...SKILL_GROUPS.map((g, i) => {
        const active = !skillSearchQuery.trim() && currentSkillGroup === i;
        const btn = el("button", { type: "button", class: "sub-tab" + (active ? " active" : ""), "aria-pressed": String(active) }, g.name.replace(/s?talente$/i, ""));
        btn.addEventListener("click", () => jumpToSkillGroup(i));
        return btn;
      }),
      (() => {
        const active = !skillSearchQuery.trim() && currentSkillGroup === "agg";
        const btn = el("button", { type: "button", class: "sub-tab" + (active ? " active" : ""), "aria-pressed": String(active) }, "Sammelproben");
        btn.addEventListener("click", () => jumpToSkillGroup("agg"));
        return btn;
      })(),
    ]
  );
}

// Notizen-Unterreiter (wie im Foundry-Modul, notes-Subnav): vier Freitextfelder als gleichwertige Bereiche, dazu
// seit Issue #26 die persönlichen Daten als eigener, erster Unterreiter (kein Freitext, daher ohne get/set).
const NOTES_SECTIONS = [
  { id: "details", label: "Persönliche Daten" },
  { id: "biography", label: "Hintergrundgeschichte", get: () => BIOGRAPHY_TEXT, set: (v) => { BIOGRAPHY_TEXT = v; } },
  { id: "notes", label: "Notizen", get: () => NOTES_TEXT, set: (v) => { NOTES_TEXT = v; } },
  { id: "ownernotes", label: "Private Notizen", get: () => PRIVATE_NOTES_TEXT, set: (v) => { PRIVATE_NOTES_TEXT = v; } },
  { id: "gmnotes", label: "GM-Notizen", get: () => GM_NOTES_TEXT, set: (v) => { GM_NOTES_TEXT = v; } },
];
// Unterreiter als Sprungmarken in allen Reitern (Issue #32, wie bei den Talenten seit 2026-09-30): jeder Reiter zeigt
// alle Abschnitte untereinander (Element mit data-section), ein Unterreiter scrollt nur dorthin, beim Scrollen wandert
// die Markierung mit (initSkillScrollSpy). Modul: _jumpSections()/_jumpTo()/_onContentScroll().
const SECTION_TABS = {
  personae: [["dramatis", "Dramatis Personae"], ["bestiary", "Bestiarium"]],
  combat: [["koerper", "Körper"], ["kampftalente", "Kampftalente"]],
  magic: [["spells", "Zauber"], ["items", "Ausrüstung"]],
  religion: [["liturgies", "Liturgien"], ["items", "Ausrüstung"]],
  notes: NOTES_SECTIONS.map(({ id, label }) => [id, label]),
};
const currentSection = Object.fromEntries(Object.entries(SECTION_TABS).map(([tab, list]) => [tab, list[0][0]]));
let sectionJumping = false;

// Abschnitt eines Reiters als Sprungziel.
function section(id, children) {
  return el("div", { class: "jump-section", "data-section": id }, [].concat(children));
}

function jumpToSection(tab, id) {
  currentSection[tab] = id;
  renderSubNav();
  const content = document.getElementById("content");
  const target = content.querySelector(`[data-section="${id}"]`);
  if (!target) return;
  const wanted = content.scrollTop + target.getBoundingClientRect().top - content.getBoundingClientRect().top - 4;
  const top = Math.max(0, Math.min(wanted, content.scrollHeight - content.clientHeight));
  sectionJumping = Math.abs(top - content.scrollTop) > 1;
  content.scrollTo({ top, behavior: "smooth" });
}

function buildSectionSubTabs(tab) {
  return el("div", { class: "sub-tabs" }, SECTION_TABS[tab].filter(([id]) => tab !== "notes" || permNoteVisible(id)).map(([id, label]) => {
    const active = currentSection[tab] === id;
    const btn = el("button", { type: "button", class: "sub-tab" + (active ? " active" : ""), "aria-pressed": String(active) }, label);
    btn.addEventListener("click", () => jumpToSection(tab, id));
    return btn;
  }));
}

// Nur auf Tabs gefüllt, die in gleichwertige Unter-Bereiche zerfallen (Talente/Kampf/Magie/Religion/Notizen), sonst geleert.
function renderSubNav() {
  const nav = document.getElementById("tabSubNav");
  nav.innerHTML = "";
  if (currentTab === "skills") nav.appendChild(buildSkillSubTabs());
  else if (SECTION_TABS[currentTab]) nav.appendChild(buildSectionSubTabs(currentTab));
}

// Nutzer-Feedback 2026-09-14: die Suche filterte bisher nur innerhalb der gerade aktiven Talentgruppe — ein Treffer
// in einer anderen Kategorie blieb unsichtbar, solange man nicht selbst dorthin wechselte. Jetzt wie bei
// renderInventory()/inventorySearchQuery: sobald ein Suchbegriff steht, werden alle 5 Talentgruppen durchsucht und
// als eigene Panels untereinander gezeigt (leere Gruppen entfallen), unabhängig vom aktiven Unter-Tab. Ohne
// Suchbegriff bleibt die gewohnte Ein-Gruppe-pro-Unter-Tab-Ansicht (inkl. Sammelproben) erhalten.
let skillSearchQuery = "";
// "Nur gesteigerte anzeigen" wie der Filter im System (actor-talents.hbs: .notLearned = FW 0, ausgeblendet solange
// .allTalents nicht .showAll trägt) — bisher nur ein Text ohne Funktion.
let skillOnlyLearned = false;

function renderSkills() {
  const searchInput = el("input", { type: "search", id: "skillSearch", placeholder: "Talent suchen …", value: skillSearchQuery });
  searchInput.addEventListener("input", () => {
    skillSearchQuery = searchInput.value;
    const pos = searchInput.selectionStart;
    renderContent();
    renderSubNav();
    const fresh = document.getElementById("skillSearch");
    fresh.focus();
    fresh.setSelectionRange(pos, pos);
  });
  const filterBtn = el("button", { type: "button", class: "filter-switch" + (skillOnlyLearned ? " on" : ""), role: "switch", "aria-checked": String(skillOnlyLearned) }, [
    el("span", { class: "filter-switch-track", "aria-hidden": "true" }, [el("span", { class: "filter-switch-thumb" })]),
    "Nur gesteigerte",
  ]);
  filterBtn.addEventListener("click", () => {
    skillOnlyLearned = !skillOnlyLearned;
    renderContent();
    document.querySelector(".filter-switch")?.focus();
  });
  // Klebt oben im Inhaltsbereich (.skills-search), damit Suche und Filter beim Scrollen erreichbar bleiben.
  const search = el("div", { class: "search-bar skills-search" }, [searchInput, filterBtn]);

  const q = skillSearchQuery.trim().toLowerCase();
  let content;
  if (q) {
    const panels = SKILL_GROUPS.map((g) => renderSkillGroupPanel(g, q)).filter(Boolean);
    const noResults = panels.length ? null : el("div", { class: "drop-zone" }, `Kein Talent gefunden für „${skillSearchQuery}“`);
    const clearBtn = el("button", { type: "button", class: "search-clear" }, "Suche löschen");
    clearBtn.addEventListener("click", () => {
      skillSearchQuery = "";
      renderContent();
      renderSubNav();
      document.getElementById("skillSearch")?.focus();
    });
    const info = el("div", { class: "search-info", role: "status" }, [`Suchergebnisse aus allen Gruppen für „${skillSearchQuery.trim()}“`, clearBtn]);
    content = el("div", {}, [info, ...panels, ...(noResults ? [noResults] : [])]);
  } else {
    const agg = renderAggregatedPanel();
    agg.dataset.skillGroup = "agg";
    content = el("div", {}, [
      ...SKILL_GROUPS.map((g, i) => {
        const panel = renderSkillGroupPanel(g, q);
        panel.dataset.skillGroup = String(i);
        return panel;
      }),
      agg,
    ]);
  }

  return el("div", {}, [search, content]);
}

// Waffen-/Rüstungsverschleiß (siehe structure-Kommentar bei MELEE in data.js): Verschleißgrad 0 (intakt) bis 4
// (zerstört) exakt wie EquipmentDamage.calculateWear() im System — value/max kommen aus dem structure-Feld,
// nicht aus einer eigenen Fortschrittsleiste wie bei der Munition.
function wearLevel(structure) {
  if (!structure || !structure.max) return 0;
  return Math.min(4, Math.max(0, Math.floor((1 - structure.value / structure.max) * 4)));
}

// Textzeile analog lang/de.json "WEAR.<type>.<grad>", für den title-Tooltip auf dem Waffen-/Rüstungsbild.
const WEAR_LABELS = {
  meleeweapon: ["In gutem Zustand", "leicht beschädigt, AT und PA um 1 erschwert", "beschädigt, AT und PA um 2 erschwert", "schwer beschädigt, kann nicht mehr benutzt werden", "zerstört"],
  rangeweapon: ["In gutem Zustand", "leicht beschädigt, AT um 1 erschwert", "beschädigt, AT um 2 erschwert", "schwer beschädigt, kann nicht mehr benutzt werden", "zerstört"],
  armor: ["In gutem Zustand", "leicht beschädigt, –1 RS", "beschädigt, +1 BE, –1 RS", "schwer beschädigt, kann nicht mehr getragen werden", "zerstört"],
};

// Waffen-/Rüstungsbild + schmaler Struktur-Balken darunter (analog .item-structure in actor-equipment.hbs/
// combat_weapon.hbs/combat_rangeweapon.hbs, hier als horizontaler Balken statt vertikalem Streifen, da die
// Spalte in unserem Grid dafür keinen Platz neben dem Bild hat) plus Verschleißfarbe am Bildrahmen, damit der
// Zustand auch ohne Tooltip auf einen Blick erkennbar ist.
function itemIcon(src, alt, structure, type) {
  if (!structure) return el("img", { src, alt: alt || "" });
  const wear = wearLevel(structure);
  const wrap = el("div", {
    class: `item-icon wear${wear}`,
    title: `Struktur ${structure.value}/${structure.max} — ${WEAR_LABELS[type][wear]}`,
  }, [
    el("img", { src, alt: alt || "" }),
    el("span", { class: "structure-bar" }, [
      el("span", { class: "fill", style: `width:${Math.max(0, (structure.value / structure.max) * 100)}%` }),
    ]),
  ]);
  return wrap;
}

// AT/PA (Nahkampf) bzw. AT (Fernkampf) inkl. Verschleißabzug, analog EquipmentDamage.weaponWearModifier(): Grad 1
// zieht 1, Grad 2 zieht 2 ab, ab Grad 3 ist die Waffe unbenutzbar (0). Im System stecken diese Abzüge schon in
// item.attack/item.parry, hier werden sie erst beim Rendern draufgerechnet, damit das rohe structure-Feld die
// Quelle der Wahrheit bleibt.
function effectiveMeleeStats(w) {
  const wear = wearLevel(w.structure);
  if (wear >= 3) return { at: 0, pa: 0 };
  return { at: Math.max(0, w.at - wear), pa: Math.max(0, w.pa - wear) };
}

function effectiveRangedStats(w) {
  const wear = wearLevel(w.structure);
  if (wear >= 3) return { at: 0 };
  return { at: Math.max(0, w.at - wear) };
}

// RS/BE inkl. Verschleißabzug, analog EquipmentDamage.armorWearModifier()/armorEncumbranceModifier(): Grad 1–2
// ziehen 1 RS ab und erschweren die Behinderung um 1, ab Grad 3 schützt die Rüstung gar nicht mehr.
function effectiveArmor(a) {
  const wear = wearLevel(a.structure);
  let rs = a.rs;
  if (wear === 1 || wear === 2) rs = Math.max(0, rs - 1);
  else if (wear >= 3) rs = 0;
  const be = a.be + (wear > 1 ? 1 : 0);
  return { rs, be };
}

// Munitionszelle einer Fernkampfwaffe (siehe RANGED-Kommentar in data.js) — Variante "Mischform" (Nutzer-
// Entscheidung 2026-09-28 nach Vergleich mit "alles im Menü" und "alles kompakt inline"): Nachladen und Magazin
// (im Kampf oft geklickt) direkt sichtbar, nur die selten geänderte Munitionswahl im Aufklapp-Menü.
let openAmmoWeapon = null;

function toggleAmmoMenu(weapon) {
  openAmmoWeapon = openAmmoWeapon === weapon ? null : weapon;
  renderContent();
}

// ammo === null = "Keine Munition" (im System selectAmmo mit data-ammo-id="clear").
function selectAmmo(weapon, ammo) {
  weapon.ammoTypes.forEach((a) => (a.selected = a === ammo));
  openAmmoWeapon = null;
  renderContent();
}

const selectedAmmo = (w) => w.ammoTypes.find((a) => a.selected) || null;
const isLoaded = (w) => !w.reloadTime || w.reloadProgress >= w.reloadTime;

// Wie actor-sheet.js _loadWeapon: Linksklick +1 bis LZ, nur mit gewählter Munition.
function advanceReload(weapon) {
  if (!selectedAmmo(weapon) || isLoaded(weapon)) return;
  weapon.reloadProgress++;
  renderContent();
}

// Wie actor-sheet.js _loadWeapon mit Rechtsklick: Lade- und Zielfortschritt auf 0.
function resetReload(weapon) {
  weapon.reloadProgress = 0;
  if (weapon.aim) weapon.aim.progress = 0;
  renderContent();
}

// Wie itemSwapMag: volles Magazin einsetzen, ein Magazin aus dem Vorrat verbrauchen.
function swapMag(weapon) {
  const ammo = selectedAmmo(weapon);
  if (!ammo?.mag || ammo.count < 1) return;
  ammo.count--;
  ammo.mag.current = ammo.mag.max;
  renderContent();
}

function stopClick(node, fn) {
  node.addEventListener("click", (e) => {
    e.stopPropagation();
    fn();
  });
  return node;
}

// Nachladen: Beschriftung + Segmentbalken (ein Segment je Aktion) + Stand, ↺ setzt zurück
// (im System sonst nur per Rechtsklick) — Modul: .dsa5h-reload in weapon.hbs.
function reloadWidget(w) {
  const loaded = isLoaded(w);
  const title = loaded ? "Geladen" : `Nachladen ${w.reloadProgress}/${w.reloadTime}`;
  const btn = el("button", { type: "button", class: "reload-btn" + (loaded ? " done" : ""), title, "aria-label": `${title}: ${w.name}` }, [
    el("span", {}, loaded ? "Geladen" : "Nachladen"),
    el("span", { class: "reload-bar", style: `--lz:${w.reloadTime}`, "aria-hidden": "true" }, [el("span", { style: `width:${Math.min(100, (w.reloadProgress / w.reloadTime) * 100)}%` })]),
    el("span", { class: "reload-count" }, `${Math.min(w.reloadProgress, w.reloadTime)}/${w.reloadTime}`),
  ]);
  if (loaded || !selectedAmmo(w)) btn.disabled = true;
  else stopClick(btn, () => advanceReload(w));
  const row = el("span", { class: "reload" }, [btn]);
  if (w.reloadProgress > 0) {
    row.appendChild(stopClick(el("button", { type: "button", class: "reload-reset", title: "Nachladen zurücksetzen", "aria-label": `Nachladen zurücksetzen: ${w.name}` }, "↺"), () => resetReload(w)));
  }
  return row;
}

// Zielen (Issue #8, 2026-09-30): reine Anzeige wie im Systembogen, nur wenn schon gezielt wurde (aim.progress > 0);
// erhöht wird im System im Probendialog, ↺ beim Nachladen setzt Laden + Zielen zurück. Modul: .dsa5h-aim in weapon.hbs.
function aimWidget(w) {
  const progress = Math.min(2, w.aim?.progress || 0);
  if (!progress) return null;
  const title = progress >= 2 ? "Gezielt" : `Zielen (${progress}/2)`;
  return el("span", { class: "aim" + (progress >= 2 ? " done" : ""), title, "aria-label": `Zielen: ${w.name} (${title})` }, [
    el("span", {}, "Zielen"),
    el("span", { class: "reload-bar", style: "--lz:2", "aria-hidden": "true" }, [el("span", { style: `width:${progress * 50}%` })]),
    el("span", { class: "reload-count" }, `${progress}/2`),
  ]);
}

// Magazinstand "Magazin 10/10" + ⇄ zum Tauschen.
function magWidget(w) {
  const ammo = selectedAmmo(w);
  if (!ammo?.mag) return null;
  const { current, max } = ammo.mag;
  const swapLabel = `Magazin tauschen (${ammo.count} im Vorrat)`;
  const swap = el("button", { type: "button", class: "mag-swap", title: swapLabel, "aria-label": `${swapLabel}: ${w.name}` }, "⇄");
  if (!ammo.count || current === max) swap.disabled = true;
  else stopClick(swap, () => swapMag(w));
  return el("span", { class: "mag" }, [
    el("span", { class: "muted" }, "Magazin"),
    el("span", { class: "mag-count", title: "Schuss im Magazin" }, `${current}/${max}`),
    swap,
  ]);
}

// Munitionsarten als Chips + "Keine Munition" (Aufklapp-Menü der Munitionswahl).
function ammoChips(w) {
  const chip = (label, active, ammo) =>
    stopClick(el("button", { type: "button", class: "ammo-chip" + (active ? " active" : ""), "aria-pressed": String(active) }, label), () => selectAmmo(w, ammo));
  return el("div", { class: "ammo-types" }, [...w.ammoTypes.map((a) => chip(`${a.name} ×${a.count}`, a.selected, a)), chip("Keine Munition", !selectedAmmo(w), null)]);
}

function ammoToggle(w, summary) {
  const isOpen = openAmmoWeapon === w;
  return stopClick(
    el("button", { type: "button", class: "ammo-toggle" + (isOpen ? " open" : ""), "aria-expanded": String(isOpen) }, [
      el("span", { class: "ammo-toggle-label" }, summary),
      el("span", { class: "ammo-toggle-caret" }, "▾"),
    ]),
    () => toggleAmmoMenu(w)
  );
}

// Munitionswahl in der Waffenkarte (#74): Die Karte schneidet Überstehendes ab (overflow: hidden), deshalb liegt das
// Menü als Popover in der obersten Ebene, unter dem Knopf bzw. darüber, wenn unten kein Platz ist. Modul: _placeAmmoMenu.
function floatAmmoMenu(menu) {
  menu.setAttribute("popover", "manual");
  queueMicrotask(() => {
    if (!menu.isConnected || !menu.showPopover) return;
    menu.showPopover();
    placeAmmoMenu(menu);
  });
  return menu;
}

function placeAmmoMenu(menu) {
  const anchor = menu.parentElement.querySelector(".ammo-toggle").getBoundingClientRect();
  const { width, height } = menu.getBoundingClientRect();
  const below = anchor.bottom + 3;
  menu.style.left = `${Math.max(8, Math.min(innerWidth - width - 8, anchor.left))}px`;
  menu.style.top = `${below + height <= innerHeight - 8 ? below : Math.max(8, anchor.top - 3 - height)}px`;
}

function ammoMenu(children) {
  const menu = el("div", { class: "ammo-menu" }, children.filter(Boolean));
  menu.addEventListener("click", (e) => e.stopPropagation());
  return menu;
}

// Kampftechnik der Waffe mit Kampftechnikwert (Tester-Rückmeldung 2026-09-30), Klick springt zur Zeile im Unterreiter
// „Kampftalente“. Modul später: Waffe kennt ihre Technik (system.combatskill.value), Technik-Item per Name wie im
// System. Liefert null, wenn es keine passende Technik gibt (z. B. „Angeboren“ bei Angriffen).
function combatSkillLink(group) {
  const cs = COMBAT_SKILLS.find((c) => c.name === group);
  if (!cs) return null;
  const btn = el("button", { type: "button", class: "weapon-sub ct-link", title: `Zur Kampftechnik ${cs.name}`, "aria-label": `${cs.name}, Kampftechnikwert ${cs.fw} — zur Kampftechnik springen` }, [
    cs.name, el("span", { class: "ct-link-ktw" }, `KtW ${cs.fw}`),
  ]);
  btn.addEventListener("click", (e) => { e.stopPropagation(); jumpToCombatSkill(cs.name); });
  return btn;
}

// Sprung: Unterreiter wechseln, Suche leeren, Zeile hinscrollen + kurz aufleuchten lassen (wie nach einer Änderung).
function jumpToCombatSkill(name) {
  combatSkillQuery = "";
  currentSection.combat = "kampftalente";
  renderContent();
  renderSubNav();
  const row = [...document.querySelectorAll("#content .combatskill-row")].find((r) => r.querySelector(".cs-name")?.textContent === name);
  if (!row) return;
  // Nur den Inhaltsbereich scrollen — scrollIntoView() verschiebt auch die Seite um den Bogen herum.
  const content = document.getElementById("content");
  const offset = row.getBoundingClientRect().top - content.getBoundingClientRect().top;
  content.scrollTo({ top: content.scrollTop + offset - (content.clientHeight - row.offsetHeight) / 2, behavior: "smooth" });
  row.classList.remove("just-changed");
  void row.offsetWidth;
  row.classList.add("just-changed");
}

// Vier Schnellwurf-Buttons (Ausweichen/Waffenloser Angriff/Waffenlose Verteidigung/Sturzschaden), siehe COMBAT_ACTIONS.
function renderCombatActions() {
  return el("div", { class: "actions-row" }, [...COMBAT_ACTIONS.map((a) =>
    el("button", { type: "button" }, [
      a.img ? el("img", { src: a.img, alt: "" }) : el("span", { class: "glyph" }, a.glyph),
      el("span", {}, a.value !== undefined ? `${a.label} (${a.value})` : a.label),
    ])
  ), helpActionButton()]);
}

// Hausregel Helfen (Hausregelbuch, house-rules.js): Knopf in den Schnellaktionen, nur bei aktiver Regel. Wählt ein
// Talent (im Modul DialogV2 mit <select> nach Talentgruppen), würfelt über den Probendialog des Systems und nennt die
// übrig behaltenen QS als Erleichterung im Chat — anrechnen muss der Unterstützte sie selbst (scripts/house-rules/help-action.js).
let HELP_LAST_SKILL = "";
// Grundmanöver (Hausregel Paladose, #45/#48) — Gegenstück zum Block in body.hbs (sheetData() in maneuvers.js). Die
// Manöver selbst wählt man im Probendialog (nur in Foundry); hier Stufen, Verteidigungshaltung, Zielen und
// Schwachpunkte erkennen (Klick durchläuft: keine → erkannt → mitgeteilt → keine; in Foundry Probe + QS-Dialog).
const MANEUVER_STATE = { stance: false, aim: 0, weakness: 0 };
function maneuverBlock() {
  const hr = window.dsa5hHouseRules?.state;
  if (DUMMY_V13 || !hr?.active.maneuvers) return null;
  const attr = (k) => ATTRS.find((a) => a.k === k);
  const val = (k) => { const a = attr(k); return a.initial + a.adv + a.mod; };
  const tier = (v) => (v >= 17 ? 3 : v >= 15 ? 2 : v >= 13 ? 1 : 0);
  const on = (id) => hr.maneuvers[id] !== false;
  const defs = [
    ["feint", "🎭", "Angriff antäuschen", "GE", (t) => `−1 … −${[2, 4, 6, 8][t]}`],
    ["targeted", "⌖", "Gezielter Angriff", "IN", (t) => `+${[0, 1, 2, 3][t]}`],
    ["mighty", "🔨", "Mächtiger Angriff", "KK", (t) => `−1 … −${[2, 4, 6, 8][t]} / TP +${[2, 4, 6, 8][t]}`],
    ["advance", "🏃", "Vorstoß", "MU", (t) => ["+2 / −4", "+2 / −2", "+4 / −2", "+4 / 0"][t]],
    ["stance", "🛡", "Verteidigungshaltung", "IN", (t) => `+${[2, 4, 6, 8][t]}`],
    ["aim", "◎", "Zielen", "FF", (t) => ["+1 / TP +1 × 2", "+2 / TP +1 × 2", "+2 / TP +2 × 3", "+3 / TP +2 × 3"][t]],
    ["weakness", "🔍", "Schwachpunkte erkennen", null, () => "PA / TP"],
  ].filter(([id]) => on(id));
  const rows = defs.map(([id, glyph, name, k, value]) => el("div", { class: "maneuver-row" }, [
    el("i", {}, glyph), el("span", { class: "maneuver-name" }, name), el("small", {}, k ? `${k} ${val(k)}` : "QS"), el("strong", {}, value(k ? tier(val(k)) : 0)),
  ]));
  const aimMax = [2, 2, 3, 3][tier(val("FF"))];
  const stanceBtn = on("stance") ? el("button", { type: "button", class: "maneuver-btn" + (MANEUVER_STATE.stance ? " active" : ""), "aria-pressed": String(MANEUVER_STATE.stance) }, MANEUVER_STATE.stance ? "🛡 Verteidigungshaltung aktiv" : "🛡 Verteidigungshaltung einnehmen") : null;
  stanceBtn?.addEventListener("click", () => { MANEUVER_STATE.stance = !MANEUVER_STATE.stance; renderContent(); });
  const aimBtn = on("aim") ? el("button", { type: "button", class: "maneuver-btn" + (MANEUVER_STATE.aim ? " active" : "") }, `◎ Zielen ${MANEUVER_STATE.aim}/${aimMax}`) : null;
  aimBtn?.addEventListener("click", () => { MANEUVER_STATE.aim = MANEUVER_STATE.aim >= aimMax ? 0 : MANEUVER_STATE.aim + 1; renderContent(); });
  const weakBtn = on("weakness") ? el("button", { type: "button", class: "maneuver-btn" + (MANEUVER_STATE.weakness ? " active" : ""), title: "Markierten Gegner analysieren: Probe, dann die QS auf PA und TP gegen ihn verteilen." }, "🔍 Schwachpunkte erkennen") : null;
  weakBtn?.addEventListener("click", () => { MANEUVER_STATE.weakness = (MANEUVER_STATE.weakness + 1) % 3; renderContent(); });
  const weakStatus = on("weakness") && MANEUVER_STATE.weakness ? el("span", { class: "maneuver-status maneuver-weakness" }, MANEUVER_STATE.weakness === 1 ? "🔍 Ork-Plünderer: PA +1 · TP +2" : "🔍 Ork-Plünderer: PA +1 · TP +2 (mitgeteilt, bis KR 4)") : null;
  const book = el("button", { type: "button", class: "maneuvers-book" }, "📖 Regeln lesen");
  book.addEventListener("click", () => { hr.view = "book"; hr.page = 3; window.dsa5hHouseRules.openHouseRules(); });
  return el("div", { class: "panel maneuvers-panel" }, [
    el("div", { class: "panel-title flex" }, [el("span", {}, "Grundmanöver"), book]),
    el("p", { class: "panel-note" }, "Stufe je Leiteigenschaft; die Manöver wählst du im Probendialog."),
    el("div", { class: "maneuver-rows" }, rows),
    stanceBtn || aimBtn || weakBtn ? el("div", { class: "maneuver-actions" }, [stanceBtn, aimBtn, weakBtn, weakStatus]) : null,
  ]);
}

// Passive Verteidigung (#56) — Gegenstück zum Block in body.hbs: womit der Held automatisch verteidigt. Optionen hier mit
// Demo-Werten; im Modul aus baseOptions() (scripts/house-rules/passive-defense.js).
let AUTO_DEFENSE = "manual";
const ALSO_WORN_DEMO = new URLSearchParams(location.search).has("alsoWorn");
function autoDefenseBlock() {
  if (!window.dsa5hHouseRules?.state.active.passiveDefense) return null;
  const choices = [["manual", "Selbst würfeln (normale Regel)"], ["best", "Automatisch: beste Verteidigung"], ["dodge", "Automatisch: Ausweichen (7)"], ["sword", "Automatisch: Langschwert (8)"], ["shield", "Automatisch: Holzschild (10)"]];
  const select = el("select", { "aria-label": "Verteidigung bei Angriffen" }, choices.map(([value, label]) => el("option", { value, selected: value === AUTO_DEFENSE ? "" : null }, label)));
  select.addEventListener("change", () => { AUTO_DEFENSE = select.value; });
  return el("div", { class: "panel auto-defense-panel" }, [
    el("div", { class: "panel-title" }, "Verteidigung bei Angriffen"),
    el("p", { class: "panel-note" }, "Gilt für Angriffe auf diesen Helden, solange die Hausregel aktiv ist."),
    select,
  ]);
}

function helpActionButton() {
  if (DUMMY_V13) return null;
  if (!window.dsa5hHouseRules?.state.active.helpAction) return null;
  const btn = el("button", { type: "button", class: "house-quick", title: "Hausregel Helfen: Talent wählen und würfeln – die übrig behaltenen QS erleichtern die nächste Probe eines Mitstreiters." }, [el("span", { class: "glyph" }, "🤝"), el("span", {}, "Helfen")]);
  btn.addEventListener("click", () => {
    const select = el("select", { name: "skill", size: "10" }, SKILL_GROUPS.map((g) => el("optgroup", { label: g.name }, g.items.map((sk) =>
      el("option", { value: sk.name }, `${sk.name} (${sk.fw})`)))));
    select.value = HELP_LAST_SKILL || select.options[0].value;
    // Suche wie attachSkillSearch() im Modul: filtert Talente und leere Gruppen, wählt den ersten Treffer.
    const search = el("input", { type: "search", placeholder: "Talent suchen …", autocomplete: "off" });
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      [...select.options].forEach((o) => { o.hidden = !!q && !o.textContent.toLowerCase().includes(q); });
      select.querySelectorAll("optgroup").forEach((g) => { g.hidden = ![...g.children].some((o) => !o.hidden); });
      if (!select.selectedOptions.length || select.selectedOptions[0].hidden) select.value = [...select.options].find((o) => !o.hidden)?.value ?? "";
    });
    search.addEventListener("keydown", (e) => { if (e.key === "Enter") roll.click(); });
    select.addEventListener("dblclick", () => roll.click());
    const closeBtn = el("button", { type: "button", class: "modal-close" }, "✕");
    closeBtn.addEventListener("click", closeModal);
    const roll = el("button", { type: "button", class: "reload-btn" }, "🎲 Probe würfeln");
    roll.addEventListener("click", () => {
      HELP_LAST_SKILL = select.value;
      closeModal();
      flashNotice(`🎲 Probendialog ${select.value}, Schalter „Als Hilfe würfeln“ schon an → Chat: „Layariel hilft mit ${select.value}: Die nächste Probe von Gerion ist um 2 erleichtert.“`);
    });
    openModal(el("div", { class: "panel fav-rule-modal help-action-modal" }, [
      el("div", { class: "panel-title flex" }, [el("span", {}, "Helfen"), closeBtn]),
      el("p", { class: "fav-rule-text" }, "Mit welchem Talent hilfst du? Die Probe kostet deine Aktion."),
      el("label", { class: "help-action-field" }, [el("span", {}, "Suche"), search]),
      el("label", { class: "help-action-field" }, [el("span", {}, "Talent"), select]),
      el("p", { class: "fav-rule-text muted" }, "Unterstützt: Gerion (markiertes Ziel, Demo)"),
      el("div", { class: "fav-rule-actions" }, [roll]),
    ]), { label: "Helfen" });
    search.focus();
  });
  return btn;
}

// Rüstung als Ausrüstungsreihe (Nutzerentscheidung 2026-09-19 nach Drei-Konzepte-Vergleich, siehe Git-Historie
// "UI-Vergleich 2026-09-17, Runde 3": Nutzerfeedback nach A–E war "von vorne beginnen", A–E waren letztlich alle
// Reskins derselben Grundidee — ein Bild + aufgelegte Werte für das ERSTE Rüstungsteil. Zur Wahl standen drei
// genuin unterschiedliche Vorbilder: "Verteidigung" (Rüstung + Ausweichen/Initiative in einem Panel, wie die
// Rüstungsklasse in D&D Beyond/Roll20), "Ausrüstungsreihe" (Diablo/WoW-artige Slot-Reihe, hier gewählt) und
// "Schutzsiegel" (Gesamtschutz als rundes Gold-Siegel). Diablo/WoW-artige Ausrüstungs-Slot-Reihe — Wiederverwendung
// des im Modul bereits etablierten Slot-Musters (.companion-slot, companionHotbar()) statt einer Sonderkachel für
// nur das erste Teil; jedes getragene Rüstungsteil ein gleichwertiger Icon-Slot mit RS/BE direkt sichtbar darunter
// (nicht erst per Hover), wächst/schrumpft einfach mit der Stückzahl über flex-wrap.

// Gesamtschutz (siehe MAGIC_ARMOR-Kommentar bei ARMOR in data.js): Summe aller getragenen, bereits
// verschleiß-bereinigten Rüstungsteile plus separat ausgewiesene magische Boni, exakt wie actor-combat.hbs:158
// ("protection ({{prepare.armorSum}}...)").
function computeArmorSum(list = ARMOR) {
  const sum = list.reduce((s, a) => s + effectiveArmor(a).rs, 0);
  const magicParts = [];
  if (MAGIC_ARMOR.spell) magicParts.push(`+${MAGIC_ARMOR.spell} Zauber`);
  if (MAGIC_ARMOR.liturgy) magicParts.push(`+${MAGIC_ARMOR.liturgy} Liturgie`);
  return { sum, magicParts };
}

// Reiter "Körper" (GitHub-Issue #6, Vorbild DSA4-Heldenbogen; Nutzerwunsch 2026-09-25: als eigener Reiter
// weiterentwickeln). Figur aus dem Artenbild des Helden, links die getragenen Rüstungsteile, rechts die beiden
// Hände. DSA5 kennt ohne Trefferzonen-Regel keine Körperzonen für Rüstungen — die Teile stehen deshalb als Liste
// neben der Figur, der Gesamtschutz liegt auf der Brust. Die Hand-Slots zeigen die Einschränkung aus dem Issue:
// pro Hand genau eine der ausgerüsteten Waffen; eine beidhändige Waffe belegt beide Hände. Nur Entwurf im
// Click-Dummy — im Modul liefe die Wahl über die Hand-Logik des Systems (equipWeaponToHand/swapWeaponHandSlot).
const HANDS = { main: null, off: null };

// Hände nebeneinander, TP-Knopf und Auswahl untereinander unter der Kachel (Variante B, Nutzer-Entscheidung
// 2026-09-30 nach Vergleich mit "untereinander" und "Knöpfe rechts"). Führt die Haupthand eine beidhändige Waffe,
// entfällt die Nebenhand ganz.

// Figur hinter Rüstung/Händen: Platzhalter (Artenbild) oder das Akteur-Porträt (Rückmeldung 2026-09-30).
// Umschalter nur im Bearbeiten-Modus; im Modul ein Actor-Flag, das Bild ist document.img. Der Click-Dummy hat kein
// echtes Ganzkörper-Porträt — dort steht stellvertretend das Menschen-Artenbild.
let BODY_FIGURE = "species";

// Issue #36 (Nutzer-Entscheidung 2026-10-20 aus „Kachel“ und „Wappenschild“): Rüstung mittig über der Figur statt
// als eigene Zeile darunter — Gesamtschutz im Wappenschild mit dem Bild der Hauptrüstung, weitere Teile nur bei mehr
// als einem Teil klein darunter. Mit Trefferzonen-Regel ein Zonenkreuz, die Waffenkarten werden dafür kompakter.
// Testschalter: Trefferzonen-Regel aktiv (im Modul: Einstellung aus Kompendium 1 / Rüstkammer 2) bzw. nur ein Teil.
let ARMOR_ZONES = true;
let ARMOR_ONE = false;
// Gewählte Hauptrüstung (Name; im Modul ein Actor-Flag). Ohne Wahl gilt das Teil mit dem höchsten RS.
let MAIN_ARMOR = null;

function wornArmor() {
  return ARMOR_ONE ? ARMOR.slice(0, 1) : ARMOR;
}

function mainArmorOf(list) {
  return list.find((a) => a.name === MAIN_ARMOR) || list.reduce((best, a) => (!best || effectiveArmor(a).rs > effectiveArmor(best).rs ? a : best), null);
}

// Trefferzonen wie system.protection (value = Torso). Aus Sicht des Betrachters: die Figur schaut einen an, ihr
// rechter Arm/rechtes Bein steht links — passt zur Haupthand links.
const ARMOR_ZONE_LIST = [
  ["head", "Kopf", "Kopf"], ["value", "Torso", "Torso"], ["rightarm", "Rechter Arm", "Arm r."], ["leftarm", "Linker Arm", "Arm l."],
  ["rightleg", "Rechtes Bein", "Bein r."], ["leftleg", "Linkes Bein", "Bein l."],
];

// RS einer Zone inkl. Verschleiß wie effectiveArmor(): Grad 1–2 ziehen 1 ab, ab Grad 3 kein Schutz.
function zoneArmor(list, zone) {
  const a = list.find((x) => x.zones && x.zones[zone] !== undefined);
  if (!a) return null;
  const wear = wearLevel(a.structure);
  const rs = wear >= 3 ? 0 : Math.max(0, a.zones[zone] - (wear >= 1 ? 1 : 0));
  return { item: a, rs };
}

function handWeapons() {
  return [...MELEE, ...RANGED].filter((w) => w.worn);
}

function initHands() {
  const worn = handWeapons();
  HANDS.main = worn.find((w) => !w.worn.offHand) || null;
  HANDS.off = HANDS.main && HANDS.main.worn.requiresBothHands ? null : worn.find((w) => w.worn.offHand && w !== HANDS.main) || null;
}

function handSlot(hand) {
  const isMain = hand === "main";
  const w = HANDS[hand];
  const select = el("select", { class: "val-select-input hand-select", "aria-label": isMain ? "Waffe in der Haupthand" : "Waffe in der Nebenhand" }, [
    el("option", { value: "" }, "— frei —"),
    ...handWeapons()
      .filter((x) => isMain || !x.worn.requiresBothHands)
      .map((x, i) => {
        const opt = el("option", { value: String(i) }, x.name + (x.worn.requiresBothHands ? " (beidhändig)" : "") + (x.container ? ` (in ${x.container.name})` : ""));
        if (x === w) opt.selected = true;
        return opt;
      }),
  ]);
  const options = handWeapons().filter((x) => isMain || !x.worn.requiresBothHands);
  select.addEventListener("change", () => {
    const pick = select.value === "" ? null : options[Number(select.value)];
    if (pick) delete pick.container;
    HANDS[hand] = pick;
    const other = isMain ? "off" : "main";
    if (pick && HANDS[other] === pick) HANDS[other] = null;
    if (isMain && pick && pick.worn.requiresBothHands) HANDS.off = null;
    renderContent();
  });
  // Freie Nebenhand kompakt (Vorschlag 2026-09-30): kleine gestrichelte Kachel „+“, die selbst die Auswahlliste ist
  // (unsichtbares <select> darüber), daneben „Nebenhand · frei“. Seit der Waffenkarte F eine gleich große, gestrichelte
  // Karte (CSS). Modul: body-hand.hbs (.dsa5h-hand-free).
  if (!isMain && !w) {
    select.classList.add("hand-free-select");
    return el("div", { class: "hand-slot hand-slot-free" }, [
      el("div", { class: "hand-tile empty compact", title: "Nebenhand frei — Waffe wählen" }, [el("span", { class: "hand-tile-note", "aria-hidden": "true" }, "+"), select]),
      el("span", { class: "hand-free-text" }, [el("small", { class: "figure-col-title" }, "Nebenhand"), el("small", { class: "hand-free-note" }, "frei")]),
    ]);
  }
  // Leere Haupthand: gestrichelte Karte mit Auswahl (Modul: .dsa5h-hand-empty).
  if (!w) {
    return el("div", { class: "hand-slot hand-empty" }, [
      el("small", { class: "figure-col-title" }, "Haupthand"),
      el("small", { class: "hand-empty-text" }, "frei"),
      select,
    ]);
  }
  // Beidhändige Waffe: Knopf „⇄“ verschiebt sie auf die andere Seite der Figur (Issue #29, nur Bearbeiten-Modus;
  // Modul: Actor-Flag, Umschalten nur für Owner).
  const editMode = document.querySelector(".sheet").getAttribute("data-mode") === "edit";
  let swap = null;
  if (isMain && w.worn.requiresBothHands && editMode) {
    const target = TWO_HANDED_SIDE === "left" ? "rechts" : "links";
    swap = el("button", { type: "button", class: "hand-swap-btn", title: `Waffe nach ${target} verschieben`, "aria-label": `Beidhändige Waffe nach ${target} verschieben` }, [el("span", { "aria-hidden": "true" }, "⇄"), ` nach ${target}`]);
    swap.addEventListener("click", () => { TWO_HANDED_SIDE = TWO_HANDED_SIDE === "left" ? "right" : "left"; renderContent(); });
  }
  // Griffwechsel ein-/beidhändig (Rückmeldung 2026-10-05), in beiden Modi; nur Nahkampf, nicht Dolche/Fechtwaffen
  // (wie das System). Beidhändig belegt die Haupthand und macht die Nebenhand frei. Modul: dsa5hSwapGrip in body-hand.hbs.
  let grip = null;
  if (MELEE.includes(w) && !["Dolche", "Fechtwaffen"].includes(w.group)) {
    const toTwo = !w.worn.requiresBothHands;
    grip = el("button", { type: "button", class: "hand-swap-btn" }, toTwo ? "Beidhändig führen" : "Einhändig führen");
    grip.addEventListener("click", () => {
      w.worn.requiresBothHands = toTwo;
      if (toTwo) { HANDS.main = w; HANDS.off = null; }
      renderContent();
    });
  }
  // Waffenkarte „Banner“ (Variante F, Issue #40, Nutzer-Entscheidung 2026-10-19): Wimpel mit der Hand, Name in eigener
  // Zeile oben, Bild frei auf einem Lichtschein (ohne Verschleiß-Rahmen, der Zustand steht im Strukturbalken), die Waffe
  // groß als blasses Wasserzeichen, Kampftechnik und Reichweite neben dem Bild, darunter AT/PA bzw. FK als Pillen und TP.
  // Die Handwahl ist das unsichtbare <select> über dem ⇄-Knopf. Modul: body-hand.hbs (.dsa5h-hand-card).
  const ranged = RANGED.includes(w);
  const stats = ranged ? effectiveRangedStats(w) : effectiveMeleeStats(w);
  const pill = (value, die, label, aria) => makeRollable(el("span", { class: "hand-pill" }, [el("span", { class: "hand-die", style: dieBg(die) }, String(value)), el("b", {}, label)]), aria);
  let extras = null;
  if (ranged) {
    // Munitionswahl, Nachladen/Zielen/Magazin (Issue #29, Vorschlag 2026-09-30). Modul: .dsa5h-hand-ranged.
    const ammo = w.ammoTypes ? selectedAmmo(w) : null;
    const ammoPick = w.ammoTypes ? el("span", { class: "ammo-pick" }, [ammoToggle(w, ammo ? `${ammo.name} ×${ammo.count}` : "Keine Munition"), openAmmoWeapon === w ? floatAmmoMenu(ammoMenu([ammoChips(w)])) : null]) : null;
    const list = [ammoPick, w.reloadTime ? reloadWidget(w) : null, aimWidget(w), magWidget(w)].filter(Boolean);
    if (list.length) extras = el("div", { class: "hand-ranged-extras" }, list);
  }
  const handLabel = isMain ? (w.worn.requiresBothHands ? "Beide Hände" : "Haupthand") : "Nebenhand";
  // Drei feste Bänder (Rückmeldung 2026-10-20: Elemente wirkten willkürlich verteilt): Kopf mit Name, Stern und
  // Anwendungswürfel, darunter Kampftechnik · KtW · RW; Mitte Bild | Würfelraster (AT | PA, TP über die volle Breite);
  // Fuß mit den Aktionen an der Unterkante.
  return el("div", { class: "hand-slot hand-card" + (ranged ? " ranged" : "") }, [
    el("img", { class: "hand-bg", src: w.img, alt: "", "aria-hidden": "true" }),
    el("small", { class: "hand-banner" }, handLabel),
    el("label", { class: "hand-pick", title: `Waffe in der ${isMain ? "Haupthand" : "Nebenhand"}` }, [el("span", { "aria-hidden": "true" }, "⇄"), select]),
    el("span", { class: "body-item-name hand-name" }, [el("span", {}, w.name), favStar(w), onUseBtn(w.name)]),
    el("div", { class: "hand-meta" }, [combatSkillLink(w.group), el("span", { class: "hand-reach" }, `RW ${w.reach}`)]),
    el("div", { class: "hand-media" }, [itemIcon(w.img, "", w.structure, ranged ? "rangeweapon" : "meleeweapon")]),
    el("div", { class: "hand-stats" }, [
      pill(stats.at, "d20mu", ranged ? "FK" : "AT", `${ranged ? "Fernkampf" : "Attacke"} mit ${w.name} würfeln`),
      !ranged && stats.pa !== undefined ? pill(stats.pa, "d20in", "PA", `Parade mit ${w.name} würfeln`) : null,
      damageBtn(w.tp, w.name),
    ]),
    extras || grip || swap ? el("div", { class: "hand-extra" }, [extras, grip, swap]) : null,
  ]);
}


// Seite der beidhändigen Waffe (Issue #29): bleibt im Spielmodus auf der zuletzt gewählten Seite.
let TWO_HANDED_SIDE = "left";

// Zauber-/Liturgieliste als Dialog direkt aus dem Reiter "Körper" (Nutzer-Feedback 2026-09-28): im Kampf würfeln,
// ohne auf Magie/Religion zu wechseln. Zeile = Bild | Name | Probe (würfelbar) | FW | Kosten. Gegliedert nach
// Zauber/Rituale/Zaubertricks bzw. Liturgien/Zeremonien/Segnungen (Nutzer-Feedback 2026-09-30: Rituale, Zeremonien,
// Tricks und Segnungen fehlten). Tricks/Segnungen haben keine Probe und kosten 1 AsP/KaP — Knopf „wirken“ statt Würfel.
function openCastListModal(kind) {
  const isSpell = kind === "spell";
  const energy = isSpell ? "AsP" : "KaP";
  const sections = isSpell
    ? [["Zauber", SPELLS], ["Rituale", RITUALS]]
    : [["Liturgien", LITURGIES], ["Zeremonien", CEREMONIES]];
  const [cantripLabel, cantrips, cantripImg] = isSpell ? ["Zaubertricks", TRICKS, A.spellTrick] : ["Segnungen", BLESSINGS, A.blessing];
  const title = isSpell ? "Zauber, Rituale & Zaubertricks" : "Liturgien, Zeremonien & Segnungen";
  const closeBtn = el("button", { type: "button", class: "modal-close" }, "✕");
  closeBtn.addEventListener("click", closeModal);
  const castRow = (it) =>
    el("div", { class: "row cast-row" }, [
      el("img", { src: it.img, alt: "" }),
      el("span", { class: "left" }, it.name),
      probeDice(it.probe, it.name),
      el("span", { class: "center" }, String(it.fw)),
      el("span", { class: "center muted" }, String(it.cost)),
    ]);
  const cantripRow = (name) =>
    el("div", { class: "row cast-row" }, [
      el("img", { src: cantripImg, alt: "" }),
      el("span", { class: "left" }, name),
      makeRollable(el("span", { class: "cast-auto" }, isSpell ? "wirken" : "spenden"), `${name} ${isSpell ? "wirken" : "spenden"}`),
      el("span", { class: "center muted" }, "–"),
      el("span", { class: "center muted" }, "1"),
    ]);
  // Wie in Foundry: eine Probe (oder „wirken“/„spenden“) schließt den Dialog, damit das Probenfenster frei liegt
  // (Rückmeldung 2026-09-30). Capture-Phase, weil makeRollable() die Ausbreitung stoppt.
  const modalBox = el("div", { class: "panel cast-modal" }, [
      el("div", { class: "panel-title flex" }, [el("span", {}, title), closeBtn]),
      el("div", { class: "row-head cast-row" }, head("", "Name", "Probe", "FW", energy)),
      ...sections.filter(([, list]) => list.length).flatMap(([label, list]) => [el("div", { class: "subhead" }, label), ...list.map(castRow)]),
      ...(cantrips.length ? [el("div", { class: "subhead" }, cantripLabel), ...cantrips.map(cantripRow)] : []),
    ]);
  const closeOnRoll = (e) => { if (e.target.closest(".rollable") && (e.type === "click" || e.key === "Enter" || e.key === " ")) setTimeout(closeModal); };
  modalBox.addEventListener("click", closeOnRoll, true);
  modalBox.addEventListener("keydown", closeOnRoll, true);
  openModal(modalBox, { label: title });
}

function renderBody() {
  if (!HANDS.ready) {
    initHands();
    HANDS.ready = true;
  }
  const armor = wornArmor();
  const armorSum = computeArmorSum(armor);
  const be = armor.reduce((t, a) => t + effectiveArmor(a).be, 0);
  const inHands = [HANDS.main, HANDS.off].filter(Boolean);
  const twoHanded = !!(HANDS.main && HANDS.main.worn.requiresBothHands);
  const others = handWeapons().filter((w) => !inHands.includes(w));
  const stat = (label, value) => el("span", { class: "combat-stat" }, [el("small", {}, label), el("strong", {}, String(value))]);
  const editMode = document.querySelector(".sheet").getAttribute("data-mode") === "edit";
  const figureSrc = BODY_FIGURE === "portrait" ? A.speciesFigure("Mensch") : A.speciesFigure(IDENTITY.species.name);
  const segmented = (options, current, onPick, cls, label) =>
    el("div", { class: "body-seg " + cls, role: "group", "aria-label": label }, options.map(([value, text]) => {
      const b = el("button", { type: "button", class: value === current ? "active" : "", "aria-pressed": String(value === current) }, text);
      b.addEventListener("click", () => onPick(value));
      return b;
    }));
  const figureSwitch = editMode
    ? segmented([["species", "Platzhalter"], ["portrait", "Akteur-Porträt"]], BODY_FIGURE, (v) => { BODY_FIGURE = v; renderContent(); }, "body-figure-switch", "Figur im Hintergrund")
    : null;
  const magicText = armorSum.magicParts.length ? armorSum.magicParts.join(", ") : "";
  const ini = COMBAT_DERIVED[1].max;
  // Zauber/Liturgien nur für Figuren mit AsP/KaP (hier: nicht im "Nur LeP"-Test) — im Modul magic.hasSpells/hasPrayers.
  const castButtons = ONLY_LEP
    ? []
    : [
        ["spell", "Zauber", "✦"],
        ["liturgy", "Liturgien", "☀"],
      ].map(([kind, label, glyph]) => {
        const btn = el("button", { type: "button", class: "cast-btn" }, [el("span", { "aria-hidden": "true" }, glyph), `${label} …`]);
        btn.addEventListener("click", () => openCastListModal(kind));
        return btn;
      });

  // Hände links und rechts der Figur (Issue #29): wie man es als Betrachter liest — Haupthand links, Nebenhand
  // rechts. Eine beidhändige Waffe steht auf EINER Seite (TWO_HANDED_SIDE), die andere zeigt nur einen Hinweis.
  let left, right;
  if (twoHanded) {
    const slot = handSlot("main");
    const note = el("small", { class: "muted hand-2h-note" }, "Nebenhand: von der beidhändigen Waffe belegt");
    [left, right] = TWO_HANDED_SIDE === "left" ? [[slot], [note]] : [[note], [slot]];
  } else {
    left = [handSlot("main")];
    right = [handSlot("off")];
  }

  // Freie bzw. von der beidhändigen Waffe belegte Seite: im schmalen Panel nimmt sie die Rüstung auf (CSS, Abschnitt 18).
  const freeSide = twoHanded ? (TWO_HANDED_SIDE === "left" ? "right" : "left") : !HANDS.off ? "right" : !HANDS.main ? "left" : null;
  // Aufschlüsselung von Rüstungsschutz und Belastung je Teil als Tooltip des Wappenschilds.
  const shieldTip = [
    `Rüstungsschutz ${armorSum.sum}${magicText ? ` (${magicText})` : ""}`,
    ...armor.map((a) => { const st = effectiveArmor(a); return `  ${a.name}: RS ${st.rs}, BE ${st.be}`; }),
    `Belastung ${be}`,
  ].join("\n");
  const magicBonus = armorSum.magicParts.map((m) => Number(m.match(/\d+/)[0])).reduce((a, b) => a + b, 0);
  const top = el("div", { class: "body-top" }, [
    renderCombatActions(),
    el("div", { class: "body-top-stats" }, [el("div", { class: "body-bigstat" }, [el("small", {}, "Initiative"), el("strong", {}, String(ini))])]),
  ]);
  // Issue #36: Rüstung mittig über der Figur. Klick auf ein Teil öffnet das Item-Fenster (Modul: itemEdit); im
  // Bearbeiten-Modus macht ein Klick auf ein weiteres Teil es zur Hauptrüstung.
  const mainArmor = mainArmorOf(armor);
  const openArmor = (a) => openItemWindow({ name: a.name, img: a.img || A.armor });
  const extraChip = (a) => {
    const st = effectiveArmor(a);
    const label = editMode ? `${a.name} als Hauptrüstung zeigen` : `${a.name}: RS ${st.rs}, BE ${st.be}`;
    const b = el("button", { type: "button", class: "armor-extra", title: label, "aria-label": label }, [
      el("img", { src: a.img || A.armor, alt: "" }),
      el("span", { class: "armor-extra-name" }, a.name),
      el("span", { class: "armor-extra-rs" }, `RS ${st.rs}`),
    ]);
    b.addEventListener("click", () => { if (editMode) { MAIN_ARMOR = a.name; renderContent(); } else openArmor(a); });
    return b;
  };
  const extras = armor.length > 1
    ? el("div", { class: "armor-extras" }, [
        ...armor.filter((a) => a !== mainArmor).map(extraChip),
        editMode ? el("small", { class: "muted armor-extras-hint" }, "Klick wählt die Hauptrüstung") : null,
      ])
    : null;
  let armorCenter;
  if (ARMOR_ZONES) {
    // Trefferzonen-Regel: je Zone höchstens ein Teil, eigener RS je Zone; kein Gesamt-RS, nur BE (+ Zauberschutz).
    // Im Kreuz der Kurzname (lesbar groß in der schmalen Zelle), in der Kachelliste und im Tooltip der volle Name.
    const zoneCell = ([zone, label, short]) => {
      const z = zoneArmor(armor, zone);
      const tip = z ? `${label}: ${z.item.name}, RS ${z.rs}` : `${label}: keine Rüstung`;
      const cell = el(z ? "button" : "div", { class: `armor-zone zone-${zone}` + (z ? "" : " empty"), title: tip, "aria-label": tip, ...(z ? { type: "button" } : {}) }, [
        z ? el("img", { src: z.item.img || A.armor, alt: "" }) : null,
        el("span", { class: "armor-zone-label" }, [el("span", { class: "zl-short" }, short), el("span", { class: "zl-long" }, label)]),
        el("span", { class: "armor-zone-item" }, z ? z.item.name : "keine Rüstung"),
        el("strong", {}, z ? String(z.rs) : "–"),
      ]);
      if (z) cell.addEventListener("click", () => openArmor(z.item));
      return previewZone(cell, zone, label);
    };
    armorCenter = el("div", { class: "armor-center armor-center-zones" }, [
      el("div", { class: "armor-zone-cross" }, ARMOR_ZONE_LIST.map(zoneCell)),
      el("div", { class: "armor-sum-bar", title: `Belastung ${be}${magicText ? `\nZauber-/Liturgieschutz: ${magicText}` : ""}` }, [
        el("span", {}, [el("small", {}, "BE"), el("strong", {}, String(be))]),
        magicBonus ? el("span", {}, [el("small", {}, "Magie"), el("strong", {}, `+${magicBonus}`)]) : null,
      ]),
    ]);
  } else {
    // Wappenschild: Gesamtschutz auf dem Bild der Hauptrüstung, ihr Name als Band darunter.
    const crest = el("button", { type: "button", class: "armor-crest" + (mainArmor ? "" : " empty"), title: shieldTip, "aria-label": shieldTip.replace(/\n\s*/g, "; ") }, [
      mainArmor ? el("img", { class: "armor-crest-img", src: mainArmor.img || A.armor, alt: "" }) : null,
      el("span", { class: "armor-crest-rs" }, [el("small", {}, "RS"), el("strong", {}, String(armorSum.sum)), magicBonus ? el("small", { class: "armor-sum-magic" }, `+${magicBonus}`) : null]),
      el("span", { class: "armor-crest-be" }, [el("small", {}, "BE"), el("strong", {}, String(be))]),
    ]);
    if (mainArmor) crest.addEventListener("click", () => openArmor(mainArmor));
    armorCenter = el("div", { class: "armor-center armor-center-crest" }, [
      el("div", { class: "armor-crest-group" }, [
        crest,
        el("div", { class: "armor-crest-name", title: mainArmor ? mainArmor.name : "" }, mainArmor ? mainArmor.name : "Keine Rüstung"),
      ]),
      extras,
    ]);
  }

  // Kurzübersicht der übrigen Waffen statt der früheren Waffentabellen (Rückmeldung 2026-10-02: die Hände wählen die
  // Waffe, darunter reicht ein Überblick); alle Waffen außerhalb der Hände, nicht nur getragene (2026-10-05). Würfel
  // bleiben, damit auch Angriffe aus Eigenschaften (Biss …) würfelbar sind.
  const shortRow = (w, kind) => {
    const ranged = kind === "ranged";
    const trait = !!w.trait;
    const stats = trait ? { at: w.at, pa: w.pa } : ranged ? effectiveRangedStats(w) : effectiveMeleeStats(w);
    return el("div", { class: "row short-weapon-row" }, [
      trait ? el("img", { src: w.img || A.combatSkill, alt: "" }) : el("span", { class: "short-weapon-icon" }, [
        itemIcon(w.img, "", w.structure, ranged ? "rangeweapon" : "meleeweapon"),
        w.container ? el("img", { class: "in-container", src: w.container.img, alt: inContainerText(w), title: inContainerText(w) }) : null,
      ]),
      el("span", { class: "left weapon-name" }, [el("span", { title: w.name }, w.name), el("small", { class: "weapon-sub" }, trait ? "Angeboren" : w.group)]),
      el("span", { class: "short-weapon-dice" }, [
        combatDie(stats.at, "d20mu", `${ranged ? "Fernkampf" : "Attacke"} mit ${w.name} würfeln`),
        !ranged && stats.pa !== undefined ? combatDie(stats.pa, "d20in", `Parade mit ${w.name} würfeln`) : null,
      ]),
      damageBtn(w.tp, w.name),
      trait ? el("span", {}) : handEquipBtn(w),
      trait ? el("span", {}) : favStar(w),
    ]);
  };
  const inContainerText = (w) => `In „${w.container.name}“ verstaut – wird beim Anlegen herausgenommen`;
  // Ausrüsten-Schild wie in Foundry (Rückmeldung 2026-10-05): Klick nimmt die Waffe in die Hand wie das System mit
  // hand "auto" (beidhändig → Haupthand, sonst freie Hand, sonst Haupthand). Klon von equipToggle() ohne dessen Listener.
  const handEquipBtn = (w) => {
    const btn = equipToggle({ eq: false }).cloneNode(true);
    btn.title = "In die Hand nehmen";
    btn.addEventListener("click", () => {
      delete w.container;
      const twoHand = !!w.worn.requiresBothHands;
      const hand = twoHand || !HANDS.main || (HANDS.main.worn.requiresBothHands) || HANDS.off ? "main" : "off";
      HANDS[hand] = w;
      if (hand === "main" && twoHand) HANDS.off = null;
      renderContent();
    });
    return btn;
  };
  const shortList = [
    ...handWeapons().filter((w) => !inHands.includes(w)).map((w) => shortRow(w, RANGED.includes(w) ? "ranged" : "melee")),
    ...TRAITS.meleeAttack.map((t) => shortRow({ ...t, trait: true }, "melee")),
    ...TRAITS.rangeAttack.map((t) => shortRow({ ...t, trait: true }, "ranged")),
  ];

  return el("div", {}, [
    el("div", { class: "panel body-panel" }, [
      el("div", { class: "panel-title flex" }, [el("span", {}, "Ausrüstung am Körper"), castButtons.length ? el("span", { class: "cast-btns" }, castButtons) : null]),
      top,
      // Komplettes Artenbild als Hintergrund der ganzen Fläche, abgeblendet (Nutzer-Feedback 2026-09-28); als echtes
      // <img> (url() in einer CSS-Variable löst Chrome gegen den Stylesheet-Pfad auf, 2026-09-30).
      el("div", { class: "body-grid sides" + (twoHanded ? " two-handed" : "") + (ARMOR_ZONES ? " armor-zones" : "") + (freeSide ? ` free-${freeSide}` : ""), "data-figure": BODY_FIGURE }, [
        el("img", { class: "body-figure", src: figureSrc, alt: "", "aria-hidden": "true" }),
        figureSwitch,
        el("div", { class: "body-side left" }, left),
        armorCenter,
        el("div", { class: "body-side right" + (!twoHanded && !HANDS.off ? " off-free" : "") }, right),
      ]),
    ]),
    // „Ebenfalls angelegt“ (Gegenstück zu body.hbs, 2026-10-28): im Modul für angelegte Waffen ohne Hand; hier als Demo mit ?alsoWorn.
    ALSO_WORN_DEMO && shortList.length ? el("div", { class: "panel also-worn" }, [el("div", { class: "panel-title" }, "Ebenfalls angelegt"), el("p", { class: "panel-note" }, "Diese Waffen sind angelegt, aber keiner Hand zugeordnet. Würfeln geht trotzdem; „In die Hand“ ordnet sie über die Handwahl des Systems zu."), el("div", { class: "short-weapons" }, [shortList[0]])]) : null,
    shortList.length ? el("div", { class: "panel" }, [el("div", { class: "panel-title" }, "Weitere Waffen"), el("div", { class: "short-weapons" }, ALSO_WORN_DEMO ? shortList.slice(1) : shortList)]) : null,
    maneuverBlock(),
    autoDefenseBlock(),
    // Kampfsonderfertigkeiten auch hier, damit im Kampf alles auf einer Seite steht (Nutzer-Feedback 2026-09-30).
    specialsBlock("Kampfsonderfertigkeiten", COMBAT_SPECIALS),
  ]);
}

// Kampftalente-Unterreiter: die Kampftechniken einfach abgebildet (WAFFEN-TAB.md), aufgeteilt nach Waffentyp
// (im System "weapontype") in Nah- und Fernkampf — anhand PA "—" erkennbar, da Fernkampftechniken keine Parade haben.
// FW ist wie bei Talenten direkt editierbar UND per AP-gekoppeltem Stepper steigerbar (c.stf, echt aus dem
// Kompendium, siehe COMBAT_SKILLS-Kommentar in data.js); advanceMin 6, da Kampftechniken im System nie unter
// ihren ungeübten Basiswert 6 sinken (combatskill.js: get advanceMin() { return 6; }).
// Suche wie bei den Talenten (Nutzer-Feedback 2026-09-28) — filtert die Zeilen direkt im DOM statt neu zu
// rendern, damit der Fokus im Suchfeld bleibt; Modul: .combatSkillSearch/_applyCombatSkillSearch().
let combatSkillQuery = "";

function applyCombatSkillFilter(root) {
  const q = combatSkillQuery.trim().toLowerCase();
  root.querySelectorAll(".row.combatskill-row").forEach((row) => {
    const name = row.querySelector(".cs-name")?.textContent.toLowerCase() || "";
    row.hidden = !!q && !name.includes(q);
  });
}

function renderCombatSkills() {
  const mode = document.querySelector(".sheet").getAttribute("data-mode");
  const combatSkillsPanel = (title, list) =>
    el("div", { class: "panel" }, [
      el("div", { class: "panel-title" }, title),
      // Leiteigenschaft klein unter dem Namen statt eigener Spalte, wie die Technik unter dem Waffennamen — lange
      // Namen liefen sonst in die Leit.-Spalte (Nutzer-Entscheidung 2026-09-30). Modul: combat.hbs.
      el("div", { class: "row-head combatskill-row" }, head("", "Technik", "FW", "AT", "PA")),
      ...list.map((c) => {
        const [minus, plus] = advanceStepper(() => c.fw, (v) => { c.fw = v; }, c.stf, 6, () => { renderContent(); renderHeader(); }, c.name);
        const fwSpan = el("span", { class: "big val-editable" }, String(c.fw));
        if (mode === "edit") makeEditable(fwSpan, c.fw, (v) => { c.fw = Math.max(6, v); renderContent(); renderHeader(); }, { type: "number", min: 6, max: 99 });
        return el("div", { class: "row combatskill-row" }, [
          el("img", { src: A.combatSkill, alt: "" }),
          el("span", { class: "left weapon-name" }, [el("span", { class: "cs-name" }, c.name), el("small", { class: "weapon-sub", title: "Leiteigenschaft" }, c.guide)]),
          el("span", { class: "skill-fw" }, [minus, fwSpan, plus]),
          el("span", { class: "muted center" }, String(c.at)),
          el("span", { class: "muted center" }, String(c.pa)),
        ]);
      }),
    ]);

  const meleeSkills = COMBAT_SKILLS.filter((c) => c.pa !== "—");
  const rangedSkills = COMBAT_SKILLS.filter((c) => c.pa === "—");

  const search = el("input", { type: "search", class: "combat-skill-search", placeholder: "Kampftechniken suchen …", "aria-label": "Kampftechniken suchen", value: combatSkillQuery });
  search.addEventListener("input", () => { combatSkillQuery = search.value; applyCombatSkillFilter(wrap); });
  const wrap = el("div", {}, [el("div", { class: "search-bar" }, [search]), el("div", { class: "grid-2" }, [
    combatSkillsPanel("Nahkampftechniken", meleeSkills),
    combatSkillsPanel("Fernkampftechniken", rangedSkills),
  ])]);
  applyCombatSkillFilter(wrap);
  return wrap;
}

function renderCombat() {
  // "Körper" als Unterreiter (Nutzerwunsch 2026-09-28) — ob er die Übersicht ablöst, entscheidet der Nutzer später.
  // „Körper“ ersetzt die frühere Übersicht (Issue #29, Nutzer-Entscheidung 2026-10-02).
  return el("div", {}, [section("koerper", el("div", {}, [renderBody(), DUMMY_V13 && COMPANIONS.mount ? renderMount() : null])), section("kampftalente", renderCombatSkills())]);
}

// Erweiterungen-Icon (spell-section.hbs: item.extensions → Overlay-Icon mit Tooltip) und Mehrrunden-Auflade-
// Anzeige (item.LZ/item.progress, "showCharge"-Balken) — siehe SPELLS/LITURGIES/CEREMONIES-Kommentar in data.js.
// Statt des runden Conic-Gradient-Balkens aus dem System wird hier der schon vorhandene lineare Fill-Balken
// (wie structure-bar bei Waffen) wiederverwendet, das ist optisch konsistenter mit dem Rest des Bogens.
function advanceCharge(item) {
  item.progress = Math.min(item.LZ, (item.progress || 0) + 1);
  renderContent();
}

function magicIcon(item) {
  if (!(item.LZ > 1)) return el("img", { src: item.img, alt: "" });
  const charging = item.LZ > 1 && item.progress < item.LZ;
  const wrap = el("div", { class: "magic-icon" }, [
    el("img", { src: item.img, alt: "" }),
    item.LZ > 1
      ? (() => {
          const pct = Math.min(100, (item.progress / item.LZ) * 100);
          const bar = el(
            "span",
            { class: "charge-bar" + (charging ? "" : " done"), title: charging ? `Aufladen ${item.progress}/${item.LZ}` : "Bereit" },
            [el("span", { class: "charge-fill", style: `width:${pct}%` })]
          );
          if (charging) bar.addEventListener("click", (e) => { e.stopPropagation(); advanceCharge(item); });
          return bar;
        })()
      : null,
  ]);
  return wrap;
}

// Zeilen-Lösch-"×" für Tabellenzeilen (magicTable/artifactTable) — analog zu deletableChip(), aber für ganze
// Grid-Zeilen statt Chips: `list` ist die Original-Array-Referenz, `item` der zu löschende Eintrag.
// cls "adv-only" für Einträge, deren Entfernen AP erstattet (Zauber, Liturgien — Issue #34: Steigern + Bearbeiten).
// cls "" für Zustände und Statuseffekte: in allen Modi entfernbar (Issue #34, im Modul per Rechtsklick/Kontextmenü).
function rowDeleteBtn(list, item, cls = "edit-only") {
  const label = `${item.name || "Eintrag"} löschen${cls === "adv-only" ? " (AP zurückerstatten)" : ""}`;
  const btn = el("button", { type: "button", class: `row-delete ${cls}`, title: label, "aria-label": label }, "×");
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const idx = list.indexOf(item);
    if (idx !== -1) list.splice(idx, 1);
    renderContent();
  });
  return btn;
}

// Duplizieren (itemContextMenu → _getItemContextOptions() "SHEET.DuplicateItem", actor-sheet.js:1500-1503) — von
// den generischen Kontextmenü-Aktionen (Bearbeiten/Duplizieren/An Chat senden/Löschen) auf Zauber-/Liturgien-Zeilen
// (spell-section.hbs:65-67) ist nur Duplizieren ohne echtes Foundry-Item sinnvoll nachbaubar: "Bearbeiten" deckt
// unser Bogen schon per Inline-Editing der einzelnen Felder ab (kein zweiter Dialog nötig), "An Chat senden"
// braucht einen Chatlog, den es im Click-Dummy nicht gibt. Fügt eine tiefe Kopie direkt hinter dem Original ein.
function duplicateBtn(list, item) {
  const btn = el("button", { type: "button", class: "row-delete edit-only", title: "Duplizieren" }, "⧉");
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const idx = list.indexOf(item);
    if (idx === -1) return;
    list.splice(idx + 1, 0, JSON.parse(JSON.stringify(item)));
    renderContent();
  });
  return btn;
}

function rowActionsCell(list, item, lead = null) {
  return el("span", { class: "row-actions-cell" }, [lead, duplicateBtn(list, item), rowDeleteBtn(list, item, "adv-only")]);
}

// Gemeinsame Zeile/Tabelle für Zauber/Rituale/Liturgien/Zeremonien — im System (spell-section.hbs) identische
// Spalten für alle vier Proben-Listen: Bild/Name/Probe/FW(+/-)/Kosten/Wirkungsdauer/Reichweite. FW direkt
// editierbar UND per AP-gekoppeltem Stepper steigerbar (item.stf, echt aus dem Kompendium bzw. den vorgefertigten
// Akteuren der dsa5-magic-*-Module ausgelesen, siehe SPELLS-Kommentar in data.js), analog zu Talenten/Kampftalenten.
// Gelernte Erweiterungen aufklappen (#84, 2026-11-16): Knopf „✦ n“ mit +/− hinter dem Namen, aufgeklappt stehen die
// Erweiterungen des Helden mit Beschreibung unter der Zeile; Klick auf den Namen öffnet die Erweiterung (Modul:
// itemEdit). Der Zustand gilt je Zauber und bleibt beim Neuzeichnen erhalten (Modul: im Bogen gemerkt wie die
// Unterreiter). Ersetzt das ✦-Abzeichen am Bild mit Tooltip.
const EXT_OPEN = new Set();

function extToggle(item) {
  const open = EXT_OPEN.has(item.name);
  const n = item.extensions.length;
  const label = `${n} ${n === 1 ? "Erweiterung" : "Erweiterungen"} ${open ? "zuklappen" : "aufklappen"}`;
  const btn = el("button", { type: "button", class: "ext-toggle", "aria-expanded": String(open), title: label, "aria-label": label }, [
    el("span", { class: "ext-star", "aria-hidden": "true" }, "✦"),
    el("span", {}, String(n)),
    el("span", { class: "ext-sign", "aria-hidden": "true" }, open ? "−" : "+"),
  ]);
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (open) EXT_OPEN.delete(item.name);
    else EXT_OPEN.add(item.name);
    renderContent();
  });
  return btn;
}

function extList(item) {
  return el("div", { class: "ext-list" }, item.extensions.map((ext) =>
    el("div", { class: "ext-item" }, [
      el("span", { class: "ext-star", "aria-hidden": "true" }, "✦"),
      (() => {
        const b = el("button", { type: "button", class: "ext-name", title: "Erweiterung öffnen" }, ext.name);
        b.addEventListener("click", (e) => { e.stopPropagation(); openItemWindow({ name: ext.name, img: item.img, rule: ext.desc }); });
        return b;
      })(),
      el("span", { class: "ext-desc" }, ext.desc),
    ])
  ));
}

function magicRow(item, list) {
  const mode = document.querySelector(".sheet").getAttribute("data-mode");
  const [minus, plus] = advanceStepper(() => item.fw, (v) => { item.fw = v; }, item.stf, 0, () => { renderContent(); renderHeader(); }, item.name);
  const fwSpan = el("span", { class: "big val-editable" }, String(item.fw));
  if (mode === "edit") makeEditable(fwSpan, item.fw, (v) => { item.fw = v; renderContent(); renderHeader(); }, { type: "number", min: 0, max: 99 });
  return el("div", { class: "row magic-row" }, [
    magicIcon(item),
    el("span", { class: "left magic-name" }, [el("span", {}, item.name), item.extensions ? extToggle(item) : null]),
    probeDice(item.probe, item.name),
    el("span", { class: "skill-fw" }, [minus, fwSpan, plus]),
    el("span", { class: "center" }, String(item.cost)),
    el("span", { class: "muted center" }, item.dauer),
    el("span", { class: "muted center" }, item.reach),
    favStar(item),
    rowActionsCell(list, item),
  ]);
}

function magicRows(item, list) {
  const row = magicRow(item, list);
  return item.extensions && EXT_OPEN.has(item.name) ? [row, extList(item)] : [row];
}

function magicTable(title, items) {
  // Legende nur, wenn überhaupt ein Eintrag das ✦ trägt (UI/UX-Review 2026-09-25: Zeichen zugänglich erklären).
  const hasExt = items.some((it) => it.extensions);
  return el("div", { class: "panel" }, [
    el("div", { class: "panel-title" }, title),
    el("div", { class: "row-head magic-row" }, head("", "Name", "Probe", "FW", "Kosten", "Aktionsdauer", "Reichweite", "", "")),
    ...items.flatMap((it) => magicRows(it, items)),
    hasExt ? el("div", { class: "table-legend" }, [el("span", { class: "ext-badge-inline", "aria-hidden": "true" }, "✦"), " = gelernte Erweiterungen, „+“ klappt sie unter dem Eintrag auf"]) : null,
  ]);
}

// Traditionsgegenstände (Magie) / Kirchengeräte (Religion) — tradition-items.hbs: Name/Kategorie(/Ladung bei
// showVolume), Fähigkeiten je Gegenstand als Chips darunter. Löschbar (BEARBEITEN.md: "Traditionsartefakte
// löschbar" — dieselbe Funktion bedient auch die strukturell identischen Kirchengeräte auf Tab Religion).
// AsP-Kosten einer Traditionsgegenstand-/Kirchengerät-Fähigkeit bezahlen (siehe TRADITION_ARTIFACTS-Kommentar in
// data.js) — reduziert die Astralenergie-Ressource direkt, exakt wie actor.applyMana(cost, 'AsP') im System (dort
// unabhängig davon, ob es sich um ein magisches oder geweihtes Traditionsobjekt handelt, siehe Kommentar dort).
function payTraditionAbilityCost(ability) {
  const res = RESOURCES.find((r) => r.label === "Astralenergie");
  if (!res || res.wert < ability.cost) return;
  res.wert -= ability.cost;
  renderContent();
  renderHeader();
}

function artifactTable(title, items, showVolume) {
  return el("div", { class: "panel" }, [
    el("div", { class: "panel-title flex" }, [el("span", {}, title), specHelpBtn()]),
    el("div", { class: "row-head artifact-row" }, head("", "", "Kategorie", showVolume ? "Ladung" : "", "")),
    ...items.flatMap((it) => [
      el("div", { class: "row artifact-row" }, [
        el("img", { src: it.img, alt: "" }),
        el("span", { class: "left" }, it.name),
        el("span", { class: "muted center" }, it.category),
        el("span", { class: "center" }, showVolume ? it.volume : ""),
        rowDeleteBtn(items, it),
      ]),
      it.abilities
        ? el(
            "div",
            { class: "chips" },
            it.abilities.map((a) => {
              const res = RESOURCES.find((r) => r.label === "Astralenergie");
              const affordable = res && res.wert >= a.cost;
              const payBtn = el("button", { type: "button", class: "chip chip-pay" + (affordable ? "" : " disabled"), title: `${a.cost} AsP zahlen` }, `${a.name} (${a.cost} AsP)`);
              if (affordable) payBtn.addEventListener("click", () => payTraditionAbilityCost(a));
              else payBtn.disabled = true;
              const use = onUseBtn(a.name);
              return use ? el("span", { class: "chip-with-use" }, [payBtn, use]) : payBtn;
            })
          )
        : null,
    ]),
  ]);
}

// Wohlgefällige Talente (Religion-Tab, t.happyTalents nur bei RELIGION_TRADITION gesetzt): nach einem
// Drei-Varianten-Vergleich (2026-09-17) hat sich der Nutzer für "B · Einklappbar" entschieden (Umschalter +
// Varianten A "Textzeile"/C "Kachel" entfernt, siehe archive/DECISIONS.md) — genau wie im echten Modul
// (dsa5h-happy-talents-toggle in religion.hbs) standardmäßig auf eine einzeilige Andeutung mit Anzahl
// ("Wohlgefällige Talente (3)") eingeklappt, Klick blendet den vollen Text ein/aus. Im Bearbeiten-Modus immer
// aufgeklappt, damit das Feld dort ohne einen zusätzlichen Klick editierbar bleibt. happyTalentsExpanded ist
// eigener State (nicht Teil von RELIGION_TRADITION in data.js), da es reine Darstellungs-, keine
// Fachdaten-Information ist.
let happyTalentsExpanded = false;

function renderHappyTalentsCollapse(t) {
  const mode = document.querySelector(".sheet").getAttribute("data-mode");
  const expanded = happyTalentsExpanded || mode === "edit";
  const count = t.happyTalents.split(",").map((s) => s.trim()).filter(Boolean).length;
  const toggleBtn = el("button", { type: "button", class: "happy-talents-toggle", "aria-expanded": String(expanded) }, [
    el("span", { class: "happy-talents-caret" }, expanded ? "▾" : "▸"),
    el("span", {}, `Wohlgefällige Talente (${count})`),
  ]);
  toggleBtn.addEventListener("click", () => { happyTalentsExpanded = !happyTalentsExpanded; renderContent(); });
  if (!expanded) return el("div", { class: "trad-tiles-note happy-talents-note-collapsed" }, [toggleBtn]);
  const span = el("span", {}, t.happyTalents);
  if (mode === "edit" && !t.fromAbility) makeEditable(span, t.happyTalents, (v) => { t.happyTalents = v; renderContent(); }, { type: "text" });
  return el("div", { class: "trad-tiles-note happy-talents-note-collapsed" }, [toggleBtn, el("div", { class: "happy-talents-expanded" }, span)]);
}

// Traditions-Kopfleiste ganz oben auf Magie/Religion (2026-09-13, Nutzerwunsch: "ganz oben auf beiden Tabs" statt
// rechter Sidebar-Box). Nutzer hat sich nach Vergleich dreier Optiken für die Kachel-Variante entschieden
// (Umschalter/Alternativen entfernt) — vier gleich breite Spalten mit Trennlinien statt frei fließender,
// unterschiedlich breiter Blöcke, damit die Leiste die volle Panel-Breite ruhig ausfüllt statt löchrig zu wirken.
// Leiteigenschaft/Merkmal/Faktor sind im Bearbeiten-Modus direkt editierbar (BEARBEITEN.md); "Tradition" selbst
// ist dort NICHT gelistet und bleibt bewusst reine Anzeige. happyTalents ("Wohlgefällige Talente", nur bei
// RELIGION_TRADITION vorhanden) ebenfalls editierbar, siehe BEARBEITEN.md Tab-Religion-Zusatzpunkt und
// renderHappyTalentsCollapse()-Kommentar oben.
// "Wappen-Badge"-Layout — Nutzer-Entscheidung 2026-09-18 nach Vergleich dreier Ansätze im Click-Dummy (siehe
// STATUS.md): Tradition soll klar herausstechen, die drei Nebenwerte (Leiteigenschaft/Merkmal/Faktor) sollen
// zweitrangig wirken. Tradition jetzt als akzentfarbene Pille mit passendem System-Icon (kind "magic" →
// icons/traditionen, "religion" → icons/months — Freitextfeld, daher nur Teilstring-Match, siehe
// A.magicTraditionIcon/A.godIcon in assets-map.js), die drei Nebenwerte als schmale Schlüssel-Wert-Spalte
// daneben (.trad-tile-meta).
function traditionHeader(t, kind) {
  const mode = document.querySelector(".sheet").getAttribute("data-mode");
  const tile = (label, rawValue, valClass, field, key) => {
    const type = typeof rawValue === "number" ? "number" : "text";
    const valEl = el("div", { class: "trad-tile-val" + (valClass ? " " + valClass : "") }, String(rawValue));
    // Leiteigenschaft/Faktor gibt ab DSA5 8.2 die Traditions-SF vor (t.fromAbility), Merkmal bleibt bearbeitbar.
    if (field && mode === "edit" && !(t.fromAbility && field !== "feature")) {
      makeEditable(valEl, rawValue, (v) => { t[field] = v; renderContent(); }, { type, min: type === "number" ? 0 : undefined, max: type === "number" ? 99 : undefined });
    }
    return el("div", { class: "trad-tile" + (key ? " trad-tile-" + key : "") }, [el("div", { class: "trad-tile-label" }, label), valEl]);
  };
  const traditionTile = tile("Tradition", t.tradition, "trad-tile-val-name", null, "tradition");
  const iconSrc = kind === "religion" ? A.godIcon(t.tradition) : A.magicTraditionIcon(t.tradition);
  if (iconSrc) traditionTile.prepend(el("img", { class: "trad-tile-icon", src: iconSrc, alt: "" }));
  // Klick öffnet die Tradition (in Foundry: Sonderfertigkeit „Tradition (…)“ im DSA5-Item-Sheet) — hier nur Hinweis.
  traditionTile.setAttribute("role", "button");
  traditionTile.title = "Tradition öffnen";
  traditionTile.addEventListener("click", () => flashNotice(`📜 Sonderfertigkeit „Tradition (${t.tradition})“ würde geöffnet`));
  const metaTiles = el("div", { class: "trad-tile-meta", ...(t.fromAbility ? { title: "Vorgegeben durch die Traditions-Sonderfertigkeit" } : {}) }, [
    tile("Leiteigenschaft", t.guidevalue, null, "guidevalue", "guidevalue"),
    tile("Merkmal", t.feature, null, "feature", "feature"),
    tile("Faktor", t.energyfactor, "accent", "energyfactor", "energyfactor"),
  ]);
  const happyTalentsBelow = t.happyTalents !== undefined ? renderHappyTalentsCollapse(t) : null;
  return el("div", { class: "trad-header" }, [
    el("div", { class: "trad-tiles-grid" }, [traditionTile, metaTiles]),
    happyTalentsBelow,
  ]);
}

// Unter-Tab "Zauber": Traditions-Kopfleiste → Proben-Tabellen → Zaubertricks (TODOS.md: direkt unter Rituale,
// vor den Sonderfertigkeiten) → Sonderfertigkeiten (Kategorie "magical"). Traditionsgegenstände/Magische
// Zeichen sind auf den zweiten Unter-Tab gewandert (renderMagicItems).
function renderMagicSpells(withHeader = true) {
  return el("div", {}, [
    withHeader ? traditionHeader(MAGIC_TRADITION, "magic") : null,
    magicTable("Zauber", SPELLS),
    magicTable("Rituale", RITUALS),
    // Issue #38: Chip-Panels zweispaltig.
    el("div", { class: "panel-cols" }, [
      el("div", { class: "panel" }, [
        el("div", { class: "panel-title" }, "Zaubertricks"),
        el("div", { class: "chips" }, TRICKS.map((t) => deletableChip(A.spellTrick, t, TRICKS, t))),
      ]),
      specialsBlock("Sonderfertigkeiten (Magie)", MAGIC_SPECIALS),
      PATRONS.length ? el("div", { class: "panel" }, [
        el("div", { class: "panel-title" }, "Patron"),
        el("div", { class: "chips" }, PATRONS.map((p) => el("span", { class: "chip" }, p))),
      ]) : null,
    ]),
  ]);
}

// Unter-Tab "Ausrüstung": Traditions-Kopfleiste → Traditionsgegenstände → Magische Zeichen.
function renderMagicItems(withHeader = true) {
  return el("div", {}, [
    withHeader ? traditionHeader(MAGIC_TRADITION, "magic") : null,
    artifactTable("Traditionsgegenstände", TRADITION_ARTIFACTS, true),
    el("div", { class: "panel" }, [
      el("div", { class: "panel-title" }, "Magische Zeichen"),
      el("div", { class: "chips" }, MAGICAL_SIGNS.map((s) => el("span", { class: "chip" }, s))),
    ]),
  ]);
}

function renderMagic() {
  // Traditions-Kopf einmal über beiden Abschnitten (Issue #32).
  return el("div", {}, [traditionHeader(MAGIC_TRADITION, "magic"), section("spells", renderMagicSpells(false)), section("items", renderMagicItems(false))]);
}

// Unter-Tab "Liturgien": Traditions-Kopfleiste → Proben-Tabellen → Segnungen (TODOS.md: direkt unter
// Zeremonien, vor den Sonderfertigkeiten) → Sonderfertigkeiten (Kategorie "clerical").
function renderReligionLiturgies(withHeader = true) {
  return el("div", {}, [
    withHeader ? traditionHeader(RELIGION_TRADITION, "religion") : null,
    magicTable("Liturgien", LITURGIES),
    magicTable("Zeremonien", CEREMONIES),
    // Issue #38: Chip-Panels zweispaltig.
    el("div", { class: "panel-cols" }, [
      el("div", { class: "panel" }, [
        el("div", { class: "panel-title" }, "Segnungen"),
        el("div", { class: "chips" }, BLESSINGS.map((b) => deletableChip(A.blessing, b, BLESSINGS, b))),
      ]),
      specialsBlock("Sonderfertigkeiten (Religion)", RELIGION_SPECIALS),
    ]),
  ]);
}

// Unter-Tab "Ausrüstung": Traditions-Kopfleiste → Kirchengeräte. Kein Äquivalent zu "Magische Zeichen" bei
// Religion, daher hier nur ein Panel statt zwei wie bei renderMagicItems.
function renderReligionItems(withHeader = true) {
  if (DUMMY_V13) return null;
  return el("div", {}, [withHeader ? traditionHeader(RELIGION_TRADITION, "religion") : null, artifactTable("Kirchengeräte", CEREMONIAL_ITEMS, false)]);
}

function renderReligion() {
  return el("div", {}, [traditionHeader(RELIGION_TRADITION, "religion"), section("liturgies", renderReligionLiturgies(false)), section("items", renderReligionItems(false))]);
}

// Nahkampfwaffen/Fernkampfwaffen/Rüstung tragen hier dieselben structure-Werte wie ihr Gegenstück in
// MELEE/RANGED/ARMOR (data.js) und zeigen daher denselben Verschleiß-Rahmen+Balken (itemIcon()/wearLevel())
// wie auf dem Kampf-Tab — bisher fehlte die Struktur-Anzeige auf der allgemeinen Ausrüstungsliste komplett.
// Ausrüsten-Zelle (Schild, equipToggle()) ist anklickbar (schaltet i.eq um, in BEIDEN Modi — BEARBEITEN.md "Ausrüstung ist
// ausrüstbar"); `list` (die Original-Array-Referenz) macht die Zeile zusätzlich löschbar (nur Bearbeiten-Modus,
// rowDeleteBtn()). Wird sowohl für die Kategorie-Tabellen als auch für Taschen-Inhalte (openBagModal) genutzt.
// Mengen-Schnelländerung (actor-sheet.js:1007-1013 _quantityClick() → RuleChaos.increment(): Linksklick +1,
// Rechtsklick −1, mit Strg jeweils ×10, nie unter 0) — wie gripCell/eqCell in BEIDEN Modi bedienbar, da eine
// laufende Bestandsänderung (Munition verbraucht, Beute aufgesammelt) keine Bearbeiten-Modus-Einstellung ist.
function quantityCell(item) {
  const span = el("span", { class: "center qty-click" }, String(item.qty));
  span.title = "Klick: +1 · Rechtsklick: −1 · mit Strg: ×10";
  span.addEventListener("click", (e) => {
    e.stopPropagation();
    item.qty = Math.max(0, item.qty + (e.ctrlKey ? 10 : 1));
    renderContent();
  });
  span.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    e.stopPropagation();
    item.qty = Math.max(0, item.qty - (e.ctrlKey ? 10 : 1));
    renderContent();
  });
  return span;
}

// Offenes Griff-Menü (Rechtsklick aufs Ausrüsten-Schild einer Waffe), siehe equipToggle().
let openGripMenu = null;

// Ausrüsten-Schalter als Schild (wie icon-equip.hbs im Foundry-Modul, Nutzerwahl 2026-09-24 statt ✓/–):
// blasser Umriss = nicht ausgerüstet, gefülltes Schild in Akzentfarbe = ausgerüstet.
function equipToggle(item, extraClass = "") {
  const btn = el("button", { type: "button", class: "equip-toggle" + (extraClass ? " " + extraClass : ""), title: item.eq ? "Ablegen" : "Ausrüsten", "aria-pressed": String(!!item.eq) });
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("class", "icon-equip");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M10 2l6.5 2.5v5c0 4-2.7 6.9-6.5 8.5-3.8-1.6-6.5-4.5-6.5-8.5v-5z");
  svg.appendChild(path);
  btn.appendChild(svg);
  btn.addEventListener("click", (e) => { e.stopPropagation(); item.eq = !item.eq; renderContent(); });
  if (!item.structType || !item.structType.endsWith("weapon")) return btn;
  // Waffen: Rechtsklick = Griffwahl (in Foundry das DSA5-Kontextmenü mit Haupthand/Nebenhand/Beidhändig/Ablegen).
  btn.title = "Ausrüsten · Rechtsklick: Haupthand / Nebenhand / Beidhändig";
  btn.addEventListener("contextmenu", (e) => { e.preventDefault(); e.stopPropagation(); openGripMenu = openGripMenu === item ? null : item; renderContent(); });
  if (openGripMenu !== item) return btn;
  const grip = item.grip || "main";
  const entry = (key, label) => {
    const b = el("button", { type: "button", class: "reload-btn" }, (item.eq && grip === key ? "✓ " : "") + label);
    b.addEventListener("click", (e) => { e.stopPropagation(); openGripMenu = null; if (key === "off") { item.eq = false; item.grip = "main"; } else { item.eq = true; item.grip = key; } renderContent(); });
    return b;
  };
  const menu = el("div", { class: "ammo-menu" }, [entry("main", "Haupthand"), entry("offhand", "Nebenhand"), item.structType === "meleeweapon" ? entry("both", "Beidhändig") : null, item.eq ? entry("off", "Ablegen") : null]);
  menu.addEventListener("click", (e) => e.stopPropagation());
  return el("span", { class: "grip-menu-wrap" }, [btn, menu]);
}

function inventoryRow(i, list) {
  const eqCell = i.eq === undefined ? el("span", {}) : el("span", { class: "center" }, [equipToggle(i)]);
  return el("div", { class: "row inv-row" }, [
    i.structure ? itemIcon(i.img, "", i.structure, i.structType) : el("img", { src: i.img, alt: "" }),
    el("span", { class: "left" }, i.name),
    eqCell,
    quantityCell(i),
    el("span", { class: "muted center" }, i.weight),
    el("span", { class: "center" }, i.price),
    list ? rowActionsCell(list, i, onUseBtn(i.name)) : el("span", {}, [onUseBtn(i.name)]),
    favStar(i),
  ]);
}

// Vorschlag 2026-09-13, überarbeitet nach Nutzer-Feedback (RUECKMELDUNG.md): Taschen/Rucksäcke stehen nicht mehr
// als Zeilen in der Kategorie-Tabelle mit auf-/zuklappbaren Unterzeilen, sondern als Kacheln oben im Tab; Klick
// auf eine Kachel öffnet den Inhalt in einem eigenen Fenster (siehe openModal()).
// Getrenntes Leer-/Inhaltsgewicht (actor-equipment.hbs:55-59 item.system.bagweight = Gewicht des tatsächlich
// getragenen Inhalts, separat vom Eigengewicht der leeren Tasche selbst = bag.weight) — Inhaltsgewicht ist hier aus
// den Kindergewichten aufsummiert statt eines eigenen Felds, da die Kindgewichte schon die Quelle der Wahrheit sind.
function bagFillPercent(bag) {
  return bag.capacity ? Math.round(parseFloat(bagContentWeight(bag).replace(",", ".")) / bag.capacity * 100) : 0;
}

function bagContentWeight(bag) {
  const sum = (bag.children || []).reduce((total, c) => total + (parseFloat(String(c.weight).replace(",", ".")) || 0), 0);
  return sum.toFixed(1).replace(".", ",");
}

// Steht im Click-Dummy stellvertretend für das DSA5-Item-Sheet des Behältnisses, das das Foundry-Modul beim Klick
// auf die Kachel öffnet (Nutzer-Feedback 2026-09-24) — dort Inhaltsliste + Drop-Zone zum Einpacken.
function openBagModal(bag) {
  const rows = bag.children && bag.children.length ? bag.children.map((c) => inventoryRow(c, bag.children)) : [el("div", { class: "drop-zone" }, "Leer")];
  const closeBtn = el("button", { type: "button", class: "modal-close" }, "✕");
  closeBtn.addEventListener("click", closeModal);
  openModal(
    el("div", { class: "panel" }, [
      el("div", { class: "panel-title flex" }, [el("span", {}, bag.name), closeBtn]),
      el("div", { class: "armor-sum-line" }, `Leergewicht ${bag.weight} Stein · Inhalt ${bagContentWeight(bag)} Stein`),
      el("div", { class: "row-head inv-row" }, head("", "Gegenstand", "Angelegt", "Anzahl", "Gewicht", "Wert", "", "")),
      ...rows,
      el("div", { class: "drop-zone" }, "Gegenstände hierher ziehen, um sie einzupacken"),
    ]),
    { label: bag.name }
  );
}

// Ein Geldbeutel-Wert (Dukaten/Silber/Heller/Kreuzer) — in BEIDEN Modi direkt editierbar (BEARBEITEN.md), analog
// zu den LeP/AsP/KaP-Werten in der Kopfzeile (vitalBar()).
// Geld-Panel „Zeile“ (Variante A, Nutzer-Entscheidung 2026-09-30 nach Vergleich mit Kacheln/Summe): eine gemeinsame
// Geldbörse, vier Segmente mit feinen Trennern, je Münze Bild + großer Wert + Kürzel.
const COINS = [
  { field: "d", name: "Dukaten", abbr: "D", img: () => A.moneyD, inSilver: 10 },
  { field: "s", name: "Silbertaler", abbr: "S", img: () => A.moneyS, inSilver: 1 },
  { field: "h", name: "Heller", abbr: "H", img: () => A.moneyH, inSilver: 0.1 },
  { field: "k", name: "Kreuzer", abbr: "K", img: () => A.moneyK, inSilver: 0.01 },
];

// Übergabe an das Fenster „Geldbörse“ (wallet.js, #104): dieselben Münzen, derselbe Beutel, dieselbe Liste weiterer Währungen.
window.dsa5hMoney = { WALLET, COINS: COINS.map((c) => ({ ...c, img: c.img() })), EXTRA: EXTRA_CURRENCIES, ALL: EXTRA_CURRENCIES_ALL, A };

function coinValue(coin) {
  const span = el("span", { class: "coin-value" }, String(WALLET[coin.field]));
  makeEditable(span, WALLET[coin.field], (v) => { WALLET[coin.field] = v; renderContent(); }, { type: "number", min: 0, max: 99999 });
  span.setAttribute("aria-label", `${coin.name}: ${WALLET[coin.field]}`);
  return span;
}

function walletLine() {
  return el("div", { class: "wallet-line" }, COINS.map((c) =>
    el("span", { class: "wallet-coin", title: c.name }, [el("img", { src: c.img(), alt: "" }), coinValue(c), el("small", { "aria-hidden": "true" }, c.abbr)])
  ));
}


// Suchfunktion (bisher gefehlt, siehe BEARBEITEN.md-Kopfnotiz "Es fehlt hier noch eine Suchfunktion."): filtert
// alle Kategorie-Tabellen (nicht die Taschen-Kacheln) per Namens-Teilstring, Groß-/Kleinschreibung egal. Da
// renderContent() bei jeder Änderung den kompletten Content-Bereich neu aufbaut, geht sonst bei jedem Tastenanschlag
// der Fokus verloren — deshalb wird Fokus+Cursorposition nach dem Rendern explizit wiederhergestellt.
let inventorySearchQuery = "";

// Offenes ⋮-Menü einer Behältnis-Kachel (Platzhalter für das DSA5-Kontextmenü im Foundry-Modul).
let openBagMenu = null;

function renderInventory() {
  // Geld und Gewicht als zwei gleich aufgebaute Panels nebeneinander (Panel-Titel + Inhalt) wie im Foundry-Modul
  // (inventory.hbs): Münznamen nur als Tooltip, Gewicht = Balken, darunter aktuell/max und die Belastungsstufe.
  const top = el("div", { class: "info-cards" }, [
    el("div", { class: "panel wallet-panel" }, [
      el("div", { class: "panel-title wallet-title" }, [el("span", {}, "Geld"), walletOpenButton()]),
      walletLine(),
    ]),
    el("div", { class: "panel carry-panel", title: "Tragkraft" }, [
      el("div", { class: "panel-title" }, "Gewicht"),
      el("div", { class: "carry-body" }, [
        el("div", { class: "carry-bar" }, [el("div", { class: "carry-fill", style: "width:66%" })]),
        el("div", { class: "carry-values" }, [el("span", {}, "14,5 / 22 Stein"), el("span", { class: "muted" }, "Belastung 0")]),
      ]),
    ]),
  ]);

  const searchInput = el("input", { type: "search", id: "inventorySearch", placeholder: "Ausrüstung suchen …", value: inventorySearchQuery });
  searchInput.addEventListener("input", () => {
    inventorySearchQuery = searchInput.value;
    const pos = searchInput.selectionStart;
    renderContent();
    const fresh = document.getElementById("inventorySearch");
    fresh.focus();
    fresh.setSelectionRange(pos, pos);
  });
  const searchBar = el("div", { class: "search-bar" }, [searchInput]);

  const bagsCategory = INVENTORY_CATEGORIES.find((cat) => cat.label === "Taschen & Behältnisse");
  const bagsPanel = bagsCategory && bagsCategory.items.length
    ? el("div", { class: "panel" }, [
        el("div", { class: "panel-title" }, bagsCategory.label),
        el("div", { class: "bag-tiles" }, bagsCategory.items.map((bag) => {
          // Kachel wie im Foundry-Modul: Klickfläche öffnet das Behältnis (dort das DSA5-Item-Sheet), darunter
          // Ausrüsten-Schild + ⋮-Menü (dort das System-Kontextmenü; hier nur ein Platzhalter-Menü).
          const open = el("div", { class: "bag-tile-open", role: "button", tabindex: "0", title: "Behältnis öffnen (Gegenstände hierher ziehen, um sie einzupacken)" }, [
            el("img", { src: bag.img, alt: "" }),
            el("span", { class: "bag-tile-name" }, bag.name),
            // Füllstand wie in Foundry (inventory.hbs): Inhaltsgewicht / Fassungsvermögen als Wert + Balken.
            el("span", { class: "bag-tile-meta" }, `${bagContentWeight(bag)} / ${bag.capacity}`),
            el("span", { class: "bag-fill-bar" + (bagFillPercent(bag) > 100 ? " over" : "") }, [el("span", { class: "bag-fill", style: `width:${Math.min(100, bagFillPercent(bag))}%` })]),
          ]);
          open.addEventListener("click", () => openBagModal(bag));
          const isMenuOpen = openBagMenu === bag;
          const menuBtn = el("button", { type: "button", class: "bag-action-btn" + (isMenuOpen ? " open" : ""), title: "Weitere Aktionen", "aria-label": "Weitere Aktionen" }, "⋮");
          menuBtn.addEventListener("click", (e) => { e.stopPropagation(); openBagMenu = isMenuOpen ? null : bag; renderContent(); });
          const actions = el("span", { class: "bag-tile-actions" }, [bag.eq === undefined ? null : equipToggle(bag, "bag-action-btn"), menuBtn]);
          if (isMenuOpen) {
            const entry = (label, fn) => {
              const b = el("button", { type: "button", class: "reload-btn" }, label);
              b.addEventListener("click", (e) => { e.stopPropagation(); openBagMenu = null; fn(); renderContent(); });
              return b;
            };
            const menu = el("div", { class: "ammo-menu" }, [
              entry("Bearbeiten", () => openBagModal(bag)),
              entry("Im Chat posten", () => flashNotice(`💬 ${bag.name} im Chat gepostet`)),
              entry("Löschen", () => bagsCategory.items.splice(bagsCategory.items.indexOf(bag), 1)),
            ]);
            menu.addEventListener("click", (e) => e.stopPropagation());
            actions.appendChild(menu);
          }
          return el("div", { class: "bag-tile" }, [open, actions]);
        })),
      ])
    : null;

  // Eine Gruppenbox je Ausrüstungs-Kategorie (Nahkampfwaffen/Fernkampfwaffen/Rüstung/Munition/…) statt einer
  // einzigen Tabelle mit Freitext-"Typ"-Spalte — siehe INVENTORY_CATEGORIES-Kommentar in data.js. Taschen &
  // Behältnisse laufen separat über bagsPanel oben. Leere Kategorien (auch nach der Suchfilterung) werden weggelassen.
  const q = inventorySearchQuery.trim().toLowerCase();
  const categoryPanels = INVENTORY_CATEGORIES.filter((cat) => cat !== bagsCategory)
    .map((cat) => ({ label: cat.label, items: q ? cat.items.filter((it) => it.name.toLowerCase().includes(q)) : cat.items }))
    .filter((cat) => cat.items.length)
    .map((cat) =>
      el("div", { class: "panel" }, [
        el("div", { class: "panel-title" }, cat.label),
        el("div", { class: "row-head inv-row" }, head("", "Gegenstand", "Angelegt", "Anzahl", "Gewicht", "Wert", "", "")),
        ...cat.items.map((it) => inventoryRow(it, INVENTORY_CATEGORIES.find((c) => c.label === cat.label).items)),
      ])
    );
  const noResults = q && categoryPanels.length === 0 ? el("div", { class: "drop-zone" }, `Keine Ausrüstung gefunden für „${inventorySearchQuery}“`) : null;

  return el("div", {}, [top, searchBar, ...(bagsPanel ? [bagsPanel] : []), ...categoryPanels, ...(noResults ? [noResults] : [])]);
}

// +/−-Knopf als echter <button> mit benanntem Ziel (UI/UX-Review 2026-09-25, Punkt 1 + 4): größere Trefferfläche
// über .step in style.css, am Limit sichtbar gedämpft.
// Am Limit nur aria-disabled statt disabled, damit der Tastaturfokus nach dem Neu-Rendern nicht verloren geht.
function stepButton(cls, glyph, label, disabled, fkey) {
  const btn = el("button", { type: "button", class: `step ${cls}`, title: label, "aria-label": label, "data-fkey": fkey }, glyph);
  if (disabled) {
    btn.setAttribute("aria-disabled", "true");
    btn.classList.add("disabled");
  }
  return btn;
}

// "−"-Schritt zum Reduzieren eines Zustands-/Effekt-Werts (BEARBEITEN.md "Effekte und Zustände Wert
// reduzieren") — in BEIDEN Modi bedienbar, anders als das Löschen (rowDeleteBtn(), nur Bearbeiten-Modus).
// `label` benennt den Wert im aria-label („Furcht senken“).
function reduceStep(getValue, setValue, min, onChange, label = "Wert") {
  const btn = stepButton("minus", "−", `${label} senken`, getValue() <= min, `minus:${label}`);
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const v = getValue();
    if (v <= min) return;
    setValue(v - 1);
    onChange();
  });
  return btn;
}

// "+"-Gegenstück zu reduceStep() — Zustand verschlimmern (z.B. durch Zauber/Falle/Verletzung), ebenfalls in
// BEIDEN Modi bedienbar.
function increaseStep(getValue, setValue, max, onChange, label = "Wert") {
  const btn = stepButton("plus", "+", `${label} erhöhen`, getValue() >= max, `plus:${label}`);
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const v = getValue();
    if (v >= max) return;
    setValue(v + 1);
    onChange();
  });
  return btn;
}

// Zustände-Panel als eigene Funktion (statt inline in renderStatus), damit die Titelblatt-Leiste dieselben Zeilen im
// Reiter „Statuseffekte“ wiederverwenden kann (coverSideTabs()). Wert (gefüllte Pips) in BEIDEN Modi reduzierbar,
// ganze Zeile nur im Bearbeiten-Modus löschbar. `limit` deckelt die Liste optional mit einem Sprung-Button zum Status-Tab.
function buildConditionsPanel(limit, withPicker = false) {
  const capped = limit && CONDITIONS.length > limit;
  const shown = capped ? CONDITIONS.slice(0, limit) : CONDITIONS;
  const panel = el("div", { class: "panel" }, [
    el("div", { class: "panel-title" }, "Zustände"),
    withPicker ? conditionPicker() : null,
    ...shown.map((c) =>
      el("div", { class: "list-row" }, [
        el("span", { class: "name" }, c.name),
        reduceStep(() => c.filled, (v) => { c.filled = v; }, 0, () => renderContent(), c.name),
        el(
          "span",
          { class: "pips" },
          Array.from({ length: c.pips }, (_, i) => el("span", { class: `pip ${i < c.filled ? "filled" : "empty"}` }))
        ),
        el("span", { class: "cond-count", "aria-label": `Stufe ${c.filled} von ${c.pips}` }, `${c.filled}/${c.pips}`),
        increaseStep(() => c.filled, (v) => { c.filled = v; }, c.pips, () => renderContent(), c.name),
        rowDeleteBtn(CONDITIONS, c, ""),
      ])
    ),
  ]);
  if (capped) {
    const more = el("button", { type: "button", class: "show-all-btn" }, `+${CONDITIONS.length - limit} weitere → Status`);
    more.addEventListener("click", () => setTab("status"));
    panel.appendChild(more);
  }
  return panel;
}

// „Zustand hinzufügen“ wie im Modul (status.hbs .dsa5h-condition-picker): Aufklapper mit Raster und Suche über die
// Namen (Issue #37). Enter fügt den einzigen Treffer hinzu, Escape leert bzw. schließt; „Eigener Zustand“ bleibt sichtbar.
function conditionPicker() {
  const add = (choice) => {
    const existing = CONDITIONS.find((c) => c.name === choice.name);
    if (existing) existing.filled = Math.min(existing.pips, existing.filled + 1);
    else CONDITIONS.push({ name: choice.name, pips: choice.pips, filled: 1 });
    renderContent();
  };
  const buttons = CONDITION_CHOICES.map((choice) => {
    const btn = el("button", { type: "button" }, [el("span", { class: "cond-plate", "aria-hidden": "true" }), el("span", {}, choice.name)]);
    btn.addEventListener("click", () => add(choice));
    return btn;
  });
  const custom = el("button", { type: "button" }, "Eigener Zustand");
  custom.addEventListener("click", () => flashNotice("Eigener Zustand: in Foundry öffnet sich der Effekt-Dialog des Systems"));
  const none = el("p", { class: "cond-none muted", hidden: "" }, "Keine Treffer.");
  const input = el("input", { type: "search", class: "cond-search", placeholder: "Zustand suchen …", "aria-label": "Zustand suchen …" });
  const visible = () => buttons.filter((b) => !b.hidden);
  const apply = () => {
    const q = input.value.trim().toLocaleLowerCase("de");
    buttons.forEach((b) => { b.hidden = !!q && !b.textContent.toLocaleLowerCase("de").includes(q); });
    none.hidden = visible().length > 0;
  };
  input.addEventListener("input", apply);
  const picker = el("details", { class: "condition-picker" }, [el("summary", {}, "Zustand hinzufügen"), el("div", { class: "condition-grid" }, [input, ...buttons, none, custom])]);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const hits = visible();
      if (input.value.trim() && hits.length === 1) hits[0].click();
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (input.value) { input.value = ""; apply(); }
      else { picker.open = false; picker.querySelector("summary").focus(); }
    }
  });
  picker.addEventListener("toggle", () => {
    if (!picker.open) return;
    input.value = "";
    apply();
    if (window.matchMedia("(pointer: fine)").matches) input.focus();
  });
  return picker;
}

function buildActiveEffectsPanel() {
  return el("div", { class: "panel" }, [
    el("div", { class: "panel-title" }, "Aktive Effekte"),
    ...EFFECTS.map((e) => el("div", { class: "list-row" }, [el("span", { class: "name" }, e.name), el("span", { class: "cost" }, e.dur), rowDeleteBtn(EFFECTS, e, "")])),
  ]);
}

function renderStatus() {
  const conditionsPanel = buildConditionsPanel(undefined, true);

  // Kumulative und übertragene Zustandseffekte sind im System eigene Blöcke neben den normalen Zuständen
  // (status_effects.hbs), bisher komplett ohne Entsprechung — siehe CUMULATIVE_CONDITIONS/TRANSFERRED_CONDITIONS
  // in data.js. Beide Panels erscheinen nur, wenn es tatsächlich Einträge gibt (im System genauso bedingt gerendert).
  const cumulativePanel = CUMULATIVE_CONDITIONS.length
    ? el("div", { class: "panel" }, [
        el("div", { class: "panel-title" }, "Kumulative Zustandseffekte"),
        ...CUMULATIVE_CONDITIONS.map((c) => el("div", { class: "list-row" }, [
          el("span", { class: "name" }, c.name),
          reduceStep(() => c.stacks, (v) => { c.stacks = v; }, 0, () => renderContent(), c.name),
          el("span", { class: "cost" }, `× ${c.stacks}`),
          rowDeleteBtn(CUMULATIVE_CONDITIONS, c, ""),
        ])),
      ])
    : null;

  const transferredPanel = TRANSFERRED_CONDITIONS.length
    ? el("div", { class: "panel" }, [
        el("div", { class: "panel-title" }, "Übertragene Zustandseffekte"),
        ...TRANSFERRED_CONDITIONS.map((c) =>
          el("div", { class: "list-row-2line" }, [
            el("div", { class: "list-row-main" }, [
              el("span", { class: "name" }, c.name),
              el("span", { class: "cost" }, c.dur),
              rowDeleteBtn(TRANSFERRED_CONDITIONS, c, ""),
            ]),
            el("div", { class: "source-line" }, `von ${c.source}`),
          ])
        ),
      ])
    : null;

  const effectsPanel = buildActiveEffectsPanel();

  // Modifikatoren-Tabelle (prepare.itemModifiers): zeigt für jeden aktiven Effekt/Gegenstand Ziel/Wert/Quelle —
  // bisher nirgends abgebildet, obwohl das oft der einzige Weg ist zu verstehen, warum ein Wert vom Grundwert abweicht.
  const modifiersPanel = MODIFIERS.length
    ? el("div", { class: "panel" }, [
        el("div", { class: "panel-title" }, "Modifikatoren"),
        el("div", { class: "row-head modifier-row" }, head("Ziel", "Wert", "Quelle")),
        ...MODIFIERS.map((m) =>
          el("div", { class: "row modifier-row" }, [el("span", { class: "left" }, m.target), el("span", { class: "big center" }, m.value), el("span", { class: "muted left" }, m.source)])
        ),
      ])
    : null;

  // Dämonenmal (siehe DEMONMARKS-Kommentar in data.js) — eigener bedingter Block, nur gerendert wenn befüllt.
  const demonmarkPanel = DEMONMARKS.length
    ? el("div", { class: "panel" }, [
        el("div", { class: "panel-title" }, "Dämonenmal"),
        el("div", { class: "row-head demonmark-row" }, head("", "Kreis", "Domänen")),
        ...DEMONMARKS.map((d) => el("div", { class: "row demonmark-row" }, [el("span", { class: "left" }, d.name), el("span", { class: "muted center" }, d.circle), el("span", { class: "muted center" }, d.domains)])),
      ])
    : null;

  // Jede Tabelle volle Breite, Zeilen abwechselnd links/rechts (Nutzer-Feedback 2026-09-28, wie "row-section wrap"
  // im Systembogen) — Krankheiten und „Akteur konfigurieren“ bleiben einspaltig (keine Tabellen im engeren Sinn).
  return el("div", { class: "status-stack" }, [
    ...[conditionsPanel, cumulativePanel, transferredPanel, effectsPanel, modifiersPanel, demonmarkPanel].filter(Boolean).map(twoColPanel),
    renderDiseasePanel(),
    regenConfigPanel(),
  ]);
}

// Verteilt die Zeilen eines Panels (alles nach dem Titel) auf zwei Spalten; eine Kopfzeile wird für die rechte
// Spalte verdoppelt, Knöpfe wie "+N weitere" laufen über beide Spalten.
function twoColPanel(panel) {
  const [title, ...rows] = [...panel.children];
  const grid = el("div", { class: "two-col" });
  rows.forEach((r) => grid.appendChild(r));
  const headRow = grid.firstElementChild;
  if (headRow && headRow.classList.contains("row-head")) {
    const dup = headRow.cloneNode(true);
    dup.setAttribute("aria-hidden", "true");
    headRow.after(dup);
  }
  panel.appendChild(grid);
  return panel;
}

// Regeneration ein-/ausschaltbar (siehe REGEN_DISABLED-Kommentar in data.js) — eigenes Panel „Akteur konfigurieren“
// (status_effects.hbs:401-441 "SHEET.actorConfig"), nur Zeilen für Ressourcen, die die Figur überhaupt hat.
function regenConfigPanel() {
  const rows = [
    { type: "wounds", label: "Lebenskraft", show: true },
    { type: "astralenergy", label: "Astralenergie", show: HAS_ASP },
    { type: "karmaenergy", label: "Karmaenergie", show: HAS_KAP },
  ].filter((r) => r.show);
  return el("div", { class: "panel" }, [
    el("div", { class: "panel-title" }, "Akteur konfigurieren"),
    ...rows.map((r) => {
      const disabled = REGEN_DISABLED[r.type];
      const btn = el(
        "button",
        { type: "button", class: "row-delete", style: `color:${disabled ? "var(--muted)" : "#3a8f3a"};font-size:16px`, title: disabled ? "Regeneration deaktiviert (klicken zum Aktivieren)" : "Regeneration aktiv (klicken zum Deaktivieren)" },
        disabled ? "☐" : "☑"
      );
      btn.addEventListener("click", () => { REGEN_DISABLED[r.type] = !REGEN_DISABLED[r.type]; renderContent(); });
      return el("div", { class: "list-row" }, [el("span", { class: "name" }, `Regeneration (${r.label})`), btn]);
    }),
  ]);
}

// Vorschlag 2026-09-13 (bisher deferred, "GM-only-Neugestaltung von Krankheiten/Vergiftungen") — siehe
// AFFLICTIONS-Kommentar in data.js. Da der Click-Dummy kein echtes Berechtigungssystem hat, wird die Spieler-/
// GM-Unterscheidung hier als Umschalter direkt im Panel simuliert statt tatsächlich verborgen. Zur Diskussion:
// ob GM-Ansicht wirklich "mehr Felder derselben Karte" sein soll (wie hier gebaut) oder eher eigene GM-Werkzeuge.
let diseaseView = "player";

function setDiseaseView(mode) {
  diseaseView = mode;
  renderContent();
}

function renderDiseasePanel() {
  const toggle = el(
    "div",
    { class: "panel-toggle" },
    ["player", "gm"].map((m) => {
      const active = diseaseView === m;
      const btn = el("button", { type: "button", class: active ? "active" : "", "aria-pressed": String(active) }, m === "player" ? "Spieler-Ansicht" : "GM-Ansicht");
      btn.addEventListener("click", () => setDiseaseView(m));
      return btn;
    })
  );
  // Umschalter unter der Überschrift statt daneben — daneben brach "Krankheiten & Gifte" ungünstig um (UI/UX-Review
  // 2026-09-25). Der Spieler-/GM-Umschalter ist nur ein Test-Schalter des Dummys; im Modul entscheidet die Rechteprüfung.
  const title = el("div", {}, [el("div", { class: "panel-title" }, "Krankheiten & Gifte"), el("div", { class: "panel-subbar" }, [el("small", { class: "muted" }, "Test-Ansicht:"), toggle])]);

  if (!AFFLICTIONS.length) {
    return el("div", { class: "panel" }, [
      title,
      el("div", { class: "drop-zone" }, [el("img", { src: A.disease, alt: "" }), "Krankheit oder Gift hierher ziehen"]),
    ]);
  }

  if (diseaseView === "player") {
    return el("div", { class: "panel" }, [
      title,
      ...AFFLICTIONS.map((a) => el("div", { class: "list-row" }, [el("span", { class: "name" }, a.name), el("span", { class: "cost" }, a.type)])),
    ]);
  }

  // GM-Ansicht: rollbarer Krankheits-Würfel (status_effects.hbs:334, rein dekorativ wie alle anderen Würfel-
  // Chips im Click-Dummy — es gibt nirgends echte Foundry-Rolls) und Schnellbutton "→ Zustand 'Krank' anlegen"
  // (status_effects.hbs:337 statusAdd data-id="sick"): legt die Bedingung in CONDITIONS an bzw. erhöht sie um 1
  // Stufe, falls schon vorhanden.
  function addSickCondition() {
    const existing = CONDITIONS.find((c) => c.name === "Krank");
    if (existing) existing.filled = Math.min(existing.pips, existing.filled + 1);
    else CONDITIONS.push({ name: "Krank", pips: 4, filled: 1 });
    renderContent();
  }

  const row = (label, value) => el("div", { class: "appearance-row" }, [el("span", { class: "k" }, label), el("span", {}, value)]);
  return el("div", { class: "panel" }, [
    title,
    ...AFFLICTIONS.flatMap((a) => [
      el("div", { class: "subhead flex" }, [
        el("span", {}, `${a.name} (${a.type}, Stufe ${a.step})`),
        el("span", { class: "disease-gm-actions" }, [
          el("span", { class: "die-qs", style: dieBg("d20mu"), title: "Krankheitsprobe (rein dekorativ, keine echten Rolls im Click-Dummy)" }),
          (() => {
            const btn = el("button", { type: "button", class: "row-delete", title: "Zustand 'Krank' anlegen/erhöhen" }, "☣");
            btn.addEventListener("click", addSickCondition);
            return btn;
          })(),
        ]),
      ]),
      row("Inkubationszeit", a.incubation),
      row("Schaden", a.damage),
      row("Dauer", a.duration),
      row("Resistenz", a.resistance),
      row("Behandlung", a.treatment),
      row("Gegenmittel", a.antidot),
    ]),
  ]);
}

// "alle Textfelder sollten hier bearbeitet werden können" (BEARBEITEN.md) — Aussehen-Werte, alle vier
// Notizen-Fließtexte und Verbindungen (Name+Rolle) sind daher alle im Bearbeiten-Modus editierbar (kein
// separater Spielmodus-Punkt dazu, also wie überall sonst nur dort).
function renderNotes() {
  return el("div", {}, NOTES_SECTIONS.filter((n) => permNoteVisible(n.id)).map((n) => section(n.id, renderNotesSection(n))));
}

// --- Titelblatt-Leiste, Variante G (Issues #27/#31, Nutzer-Entscheidung 2026-10-05) ---
// LeP/AsP/KaP als flache Leisten, Schips + Regeneration in einer Zeile, darunter ein Kasten mit zwei Reitern
// „Statuseffekte | Persönliche Daten“, der den Rest der Leiste füllt (nur der Inhalt scrollt). Die Daten werden
// weiter unter Notizen bearbeitet. Verworfen: A Steckbrief-Kasten über den Favoriten (zu viel Platz),
// B Porträt-Rückseite, C Datenzeile im Kopf, D Titelblatt-Unterreiter, E Hover-Karte am Porträt, F eigener Reiter „Held“.
// Modul: parts/cover-sidebar.hbs, _coverSideTab/_applyCurrentTab, dsa5h.personalDetails.
// Sprachen und Schriften (#99): „Sprache (Garethi) III“ → „Garethi III“; Modul: languageDetails() im Heldenbogen.
const languageAppearance = () => {
  const short = (n) => n.replace(/^[^(]*\(([^)]*)\)\s*(.*)$/, (_m, name, level) => [name, level].filter(Boolean).join(" "));
  return [{ k: "Sprachen", v: LANGUAGES.map(short).join(", "), wrap: true }, { k: "Schriften", v: SCRIPTS.map(short).join(", "), wrap: true }].filter((e) => e.v);
};
const filledAppearance = () => [...APPEARANCE.filter((a) => String(a.v ?? "").trim()), ...languageAppearance()];
let COVER_SIDE_TAB = "conditions";

function coverResourcesCompact() {
  const group = resourceGroup(true);
  const regen = group.querySelector(".regen-btn");
  regen.remove();
  return el("div", { class: "cover-resources compact" }, [group, el("div", { class: "cover-res-row" }, [fatePointsRow(), regen])]);
}

function coverSideTabs() {
  const tabs = ACTOR_TYPE?.coverTabs || [["conditions", "Statuseffekte"], ["details", "Persönliche Daten"]];
  const bar = el("div", { class: "side-tabs", role: "tablist", "aria-label": "Titelblatt" }, tabs.map(([id, label]) => {
    const on = COVER_SIDE_TAB === id;
    const b = el("button", { type: "button", role: "tab", class: "side-tab" + (on ? " active" : ""), "aria-selected": String(on) }, label);
    b.addEventListener("click", () => { COVER_SIDE_TAB = id; renderContent(); });
    return b;
  }));
  let body;
  // Eigene Bogenarten (actor-types.js: Werte bei NSC/Kreatur, Überblick der Gruppe) füllen einzelne Reiter selbst.
  const custom = ACTOR_TYPE?.coverSideBody?.(COVER_SIDE_TAB);
  if (custom) body = custom;
  else if (COVER_SIDE_TAB === "conditions") {
    const list = buildConditionsPanel();
    list.querySelector(".panel-title").remove();
    const more = el("button", { type: "button", class: "show-all-btn" }, "Alle Zustände und Effekte → Status");
    more.addEventListener("click", () => setTab("status"));
    body = [...list.childNodes, more];
  } else {
    const fields = filledAppearance();
    const edit = el("button", { type: "button", class: "show-all-btn" }, "Bearbeiten → Notizen");
    edit.addEventListener("click", () => { setTab("notes"); jumpToSection("notes", "details"); });
    body = [
      fields.length
        ? el("dl", { class: "side-details" }, fields.map((a) => el("div", { title: `${a.k}: ${a.v}`, ...(a.wrap ? { class: "side-wrap" } : {}) }, [el("dt", {}, a.k), el("dd", {}, a.v)])))
        : el("p", { class: "muted side-empty" }, "Noch keine persönlichen Daten eingetragen."),
      edit,
    ];
  }
  return el("div", { class: "panel side-tabs-panel" }, [bar, el("div", { class: "side-tabs-body", role: "tabpanel" }, body)]);
}

// Freigabe je Bereich für das Zugriffsrecht „Beschränkt“ (#116), im System system.limitedShare: Besitzer schalten in der
// Hinweiszeile, die eingeschränkte Ansicht (renderLimited) zeigt nur Freigegebenes.
const SHARE_KEYS = { details: true, biography: true, description: true, notes: true };
const LIMITED_SHARE = { details: true, biography: true, description: true, notes: true };
function shareNote(id) {
  const shown = LIMITED_SHARE[id];
  const text = shown ? "Auch für Benutzer mit Zugriffsrecht „Beschränkt“ sichtbar." : "Vor Benutzern mit Zugriffsrecht „Beschränkt“ verborgen.";
  const icon = el("span", { class: "share-eye" + (shown ? "" : " off"), "aria-hidden": "true" }, "👁");
  if (PERM !== "owner") return el("div", { class: "notes-visibility" }, [icon, " ", text]);
  const button = el("button", { type: "button", class: "notes-visibility share-toggle", "aria-pressed": String(shown), title: shown ? "Vor „Beschränkt“ verbergen" : "Für „Beschränkt“ anzeigen" }, [icon, text]);
  button.addEventListener("click", () => { LIMITED_SHARE[id] = !shown; renderContent(); });
  return button;
}

function renderNotesSection(section) {
  const mode = document.querySelector(".sheet").getAttribute("data-mode");

  // Wie im Foundry-Modul (notes.hbs): je Unter-Tab genau ein Panel — das Persönliche-Daten-Grid (Issue #26) oder
  // ein Freitextfeld (Hintergrundgeschichte/Notizen/Private Notizen/GM-Notizen, Nutzer-Feedback 2026-09-19).
  // Wesenszug, GM-Geheimnisse und Verbindungen gibt es dort nicht (kommen im offiziellen Bogen nicht vor).
  if (section.id === "details") {
    return el("div", { class: "panel" }, [
      el("div", { class: "panel-title" }, section.label),
      shareNote("details"),
      el("div", { class: "details-grid" }, APPEARANCE.map((a) => {
        const valSpan = el("span", { class: "val-editable" }, a.v);
        if (mode === "edit") makeEditable(valSpan, a.v, (v) => { a.v = v; renderContent(); }, { type: "text" });
        return el("div", { class: "details-field" }, [el("span", { class: "k" }, a.k), valSpan]);
      })),
    ]);
  }

  const renderParagraphs = (c, v) => v.split(/\n\n+/).forEach((para) => c.appendChild(el("p", {}, para)));
  const textEl = el("div", { class: "notes-text" }, []);
  renderParagraphs(textEl, section.get());
  let editBtn = null;
  if (mode === "edit") {
    makeEditable(textEl, section.get(), (v) => { section.set(v); renderContent(); }, { type: "textarea", render: renderParagraphs });
    // Sichtbarer Bearbeiten-Knopf oben rechts wie im Foundry-Modul (dort Foundrys prose-mirror-Toggle, im
    // Bearbeiten-Modus dauerhaft eingeblendet — Nutzer-Feedback 2026-09-24).
    editBtn = el("button", { type: "button", class: "notes-edit-btn", title: "Bearbeiten", "aria-label": "Bearbeiten" }, "✎");
    editBtn.addEventListener("click", () => textEl.click());
  }
  // Wer sieht den Text? (UI/UX-Review 2026-09-25) — Hinweiszeile je Unterreiter; im Modul entspricht das den
  // Bedingungen owner/isGM in notes.hbs.
  const VISIBILITY = {
    ownernotes: "Privat: nur für Besitzer des Helden und die Spielleitung sichtbar.",
    gmnotes: "Nur für die Spielleitung sichtbar.",
  };
  return el("div", { class: "panel notes-text" }, [
    el("div", { class: "panel-title" }, section.label),
    SHARE_KEYS[section.id] ? shareNote(section.id) : el("div", { class: "notes-visibility" }, ["👁 ", section.visibility || VISIBILITY[section.id] || ""]),
    el("div", { class: "notes-text-wrap" }, [textEl, editBtn]),
  ]);
}

// Vorschlag 2026-09-13 (bisher deferred, "komplett neuer Gefährten-Tab") — siehe COMPANIONS-Kommentar in data.js.
// Reittier-Kachel im selben Stil wie die Rüstungskachel (renderArmorPanel: Bild + LeP-Badge), Kennwerte
// (appearance-row) rechts daneben statt darunter — Nutzer-Feedback 2026-09-13 (RUECKMELDUNG.md).
// Überarbeitet 2026-09-14: Name steht jetzt über dem Portrait statt darunter und ist deutlicher hervorgehoben
// (.companion-name); dieselbe Karte (Name über Bild, Kennwerte rechts) wird jetzt auch für jeden einzelnen
// Vertrauten/Begleiter verwendet (.companion-card = kompaktere Variante), da auch die ein Bild haben.
// Immer bedienbares <select> (nicht auf den Bearbeiten-Modus beschränkt wie selectWertCell) — Fortbewegungsart/
// Reitweise sind im System ganz normale, jederzeit umschaltbare <select>-Felder (parts/horse.hbs:36-43), keine
// Bearbeiten-Modus-Einstellung wie z.B. die Grundwerte-Aufschlüsselung.
function alwaysSelect(options, value, onChange) {
  const select = document.createElement("select");
  select.className = "val-select-input";
  options.forEach((o) => {
    const opt = document.createElement("option");
    opt.value = o;
    opt.textContent = o;
    if (o === value) opt.selected = true;
    select.appendChild(opt);
  });
  select.addEventListener("click", (e) => e.stopPropagation());
  select.addEventListener("change", () => onChange(select.value));
  return select;
}

// 14-Slot-Hotbar (companion-card.hbs:134-159, 2 Reihen à 7) — gefüllte Slots lösen im System die Fähigkeit direkt
// aus; hier (keine echten Rolls im Click-Dummy) entfernt ein Klick auf einen gefüllten Slot ihn stattdessen aus
// der Hotbar (kein Widerspruch zur Vereinfachung: Hinzufügen läuft über den Skill-Auswahl-Dialog per Klick statt
// Drag&Drop, Entfernen passiert im System ebenfalls per Klick in genau diesem Dialog, hier direkt in der Hotbar).
function companionHotbar(c) {
  const rows = [c.hotbar.slice(0, 7), c.hotbar.slice(7, 14)];
  return el(
    "div",
    { class: "companion-hotbar" },
    rows.map((row) =>
      el(
        "div",
        { class: "companion-hotbar-row" },
        row.map((slot, i) => {
          const el_ = el("div", { class: "companion-slot" + (slot ? "" : " empty"), title: slot ? slot.tooltip : "" }, slot ? [el("img", { src: slot.img, alt: "" })] : []);
          if (slot) {
            el_.addEventListener("click", () => {
              const idx = c.hotbar.indexOf(slot);
              if (idx !== -1) c.hotbar[idx] = null;
              renderContent();
            });
          }
          return el_;
        })
      )
    )
  );
}

// Skill-Auswahl-Dialog (companion-skill-selection.hbs) — vereinfacht: Klick auf eine verfügbare Fähigkeit legt sie
// in den ersten freien Hotbar-Slot, statt sie per Drag&Drop in einen bestimmten Slot zu ziehen.
function openCompanionSkillSelection(c) {
  const closeBtn = el("button", { type: "button", class: "modal-close" }, "✕");
  closeBtn.addEventListener("click", closeModal);
  const grid = el(
    "div",
    { class: "companion-skill-grid" },
    c.availableSkills.map((s) => {
      const slot = el("div", { class: "companion-slot" + (c.hotbar.includes(s) ? " active" : "") }, [el("img", { src: s.img, alt: "" })]);
      slot.title = s.name;
      slot.addEventListener("click", () => {
        if (c.hotbar.includes(s)) return;
        const freeIdx = c.hotbar.indexOf(null);
        if (freeIdx === -1) return;
        c.hotbar[freeIdx] = { name: s.name, img: s.img, tooltip: s.name };
        closeModal();
        renderContent();
      });
      return slot;
    })
  );
  openModal(
    el("div", { class: "panel" }, [
      el("div", { class: "panel-title flex" }, [el("span", {}, `Fähigkeiten von ${c.name}`), closeBtn]),
      el("p", { class: "notes-text", style: "padding:8px 11px 0" }, [el("span", {}, "Klick auf eine Fähigkeit belegt den nächsten freien Hotbar-Slot.")]),
      grid,
    ]),
    { label: `Fähigkeiten von ${c.name}` }
  );
}

// Ausbildung (companion-card.hbs:177-180 trainCompanion → companion-training-app.js/training.hbs): das echte
// System öffnet dafür einen eigenen Dialog mit Tierart-/Trick-Auswahl inkl. artspezifischer Trainingsmodifikatoren
// — hier bewusst vereinfacht auf eine kurze Demo-Auswahl neuer Tricks, da die volle Arten-/Modifikatortabelle für
// den Click-Dummy wenig Mehrwert hätte (Tierart steht bei einem bereits vorhandenen Begleiter ohnehin fest).
const TRICK_POOL = ["Männchen machen", "Bei Fuß", "Apportieren", "Wache halten"];

function openTrainingDialog(c) {
  const closeBtn = el("button", { type: "button", class: "modal-close" }, "✕");
  closeBtn.addEventListener("click", closeModal);
  const list = el(
    "div",
    { class: "chips" },
    TRICK_POOL.map((name) => {
      const btn = el("button", { type: "button", class: "chip chip-pay" }, name);
      btn.addEventListener("click", () => {
        c.trainingTests.push({ name: `Trick: ${name}`, interval: "1 Tag", used: 0, allowed: 5, qs: 0, apCost: 3 });
        closeModal();
        renderContent();
      });
      return btn;
    })
  );
  openModal(
    el("div", { class: "panel" }, [el("div", { class: "panel-title flex" }, [el("span", {}, `Neuen Trick trainieren: ${c.name}`), closeBtn]), list]),
    { label: `Neuen Trick trainieren: ${c.name}` }
  );
}

// Ausbildungs-Sammelproben-Tabelle (companion-card.hbs:195-273) — gleiche Struktur wie AGGREGATED auf dem
// Talente-Tab (renderAggregatedPanel()), nur pro Begleiter statt pro Hauptfigur. "Abschließen" erscheint erst,
// wenn cummulatedQS die 10 erreicht (isCompleted im System), entfernt den Trainingseintrag dann wieder.
function companionTrainingTable(c) {
  if (!c.trainingTests.length) return null;
  return el(
    "div",
    { class: "groupbox" },
    c.trainingTests.map((t) => {
      const completed = t.qs >= 10;
      const finishBtn = el("button", { type: "button", class: "row-delete", title: "Training abschließen", style: completed ? "color:#3a8f3a" : "opacity:.35" }, "✓");
      if (completed) finishBtn.addEventListener("click", () => { c.trainingTests.splice(c.trainingTests.indexOf(t), 1); renderContent(); });
      else finishBtn.disabled = true;
      const delBtn = el("button", { type: "button", class: "row-delete", title: "Abbrechen" }, "×");
      delBtn.addEventListener("click", () => { c.trainingTests.splice(c.trainingTests.indexOf(t), 1); renderContent(); });
      return el("div", { class: "row training-row" }, [
        el("span", { class: "left" }, t.name),
        el("span", { class: "muted center" }, t.interval),
        el("span", { class: "center" }, `${t.used} / ${t.allowed}`),
        el("span", { class: "center" }, `${t.qs} / 10`),
        el("span", { class: "muted center" }, `${t.apCost} AP`),
        el("span", { class: "row-actions-cell" }, [finishBtn, delBtn]),
      ]);
    })
  );
}

// Eine Begleiter-Karte (companion-card.hbs) — deckt Vertraute/Tierische Begleiter/Beschworene Kreaturen gleichermaßen
// ab, unterscheidet sich nur in Loyalität-vs-Dienste-Zeile (loyalty vs. services) und den Natur-/Arten-Badges.
function companionCard(c, list) {
  const badges = [];
  if (c.isFamiliar) badges.push(el("span", { class: "companion-badge", title: "Vertrauter" }, "🧹"));
  if (c.isHomunculus) badges.push(el("span", { class: "companion-badge", title: "Homunkulus" }, "⚗️"));

  let natureToggle = null;
  if (c.isDomesticated !== undefined) {
    const btn = el("button", { type: "button", class: "companion-badge companion-nature-btn", title: c.isDomesticated ? "Domestiziert (klicken für Wild)" : "Wild (klicken für Domestiziert)" }, c.isDomesticated ? "🏠" : "🌿");
    btn.addEventListener("click", () => { c.isDomesticated = !c.isDomesticated; renderContent(); });
    natureToggle = btn;
  }

  const loyaltyRow = c.loyalty
    ? el("div", { class: "companion-loyalty-row" }, [
        el("span", { class: "name" }, "Loyalität"),
        probeDice(c.loyalty.probe, `Loyalität (${c.name})`),
        el("span", { class: "big center" }, String(c.loyalty.value)),
      ])
    : el("div", { class: "companion-loyalty-row" }, [
        el("span", { class: "name" }, "Dienste"),
        reduceStep(() => c.services.value, (v) => { c.services.value = v; }, 0, () => renderContent(), "Dienste"),
        el("span", { class: "big center" }, `${c.services.value} / ${c.services.max}`),
        increaseStep(() => c.services.value, (v) => { c.services.value = v; }, c.services.max, () => renderContent(), "Dienste"),
      ]);

  // Symbol + kurze Beschriftung statt reiner Symbole (UI/UX-Review 2026-09-25: Buch/Knochen waren ohne Vorwissen unklar).
  const skillSelectBtn = el("button", { type: "button", class: "title-icon-btn labeled", title: "Fähigkeiten wählen" }, ["📖", el("span", {}, "Fähigkeiten")]);
  skillSelectBtn.addEventListener("click", () => openCompanionSkillSelection(c));
  const sideButtons = [skillSelectBtn];
  if (c.isTrainable) {
    const trainBtn = el("button", { type: "button", class: "title-icon-btn labeled", title: "Neuen Trick trainieren" }, ["🦴", el("span", {}, "Trick")]);
    trainBtn.addEventListener("click", () => openTrainingDialog(c));
    sideButtons.push(trainBtn);
  }
  if (c.isMountPossible) {
    const mountBtn = el("button", { type: "button", class: "title-icon-btn labeled" + (c.isMountActive ? " active" : ""), title: c.isMountActive ? "Als Reittier entfernen" : "Als Reittier verwenden" }, ["🐴", el("span", {}, "Reittier")]);
    mountBtn.addEventListener("click", () => { c.isMountActive = !c.isMountActive; renderContent(); });
    sideButtons.push(mountBtn);
  }

  return el("div", { class: "panel companion-full-card" }, [
    el("div", { class: "panel-title flex" }, [
      el("span", { title: c.name }, [c.name, ...badges, natureToggle]),
      el("div", { class: "panel-title-actions" }, [rowDeleteBtn(list, c)]),
    ]),
    el("div", { class: "companion-layout" }, [
      el("div", { class: "companion-portrait-col companion-portrait-col-flat" }, [el("div", { class: "armor-hero" }, [el("img", { src: c.img, alt: c.name })]), el("div", { class: "armor-name" }, c.role)]),
      // Name allein in der Titelzeile, Knöpfe als 2×2-Raster darunter (Rückmeldung 2026-09-30, zweite Runde: bei
      // langem Namen liefen die Knöpfe in Foundry rechts aus der Karte).
      el("div", { class: "companion-info-col" }, [loyaltyRow, el("div", { class: "companion-actions" }, sideButtons)]),
      companionHotbar(c),
    ]),
    companionTrainingTable(c),
  ]);
}

function companionSection(title, list, extraHeader) {
  if (!list.length && !extraHeader) return null;
  return el("div", { class: "panel" }, [
    el("div", { class: "panel-title flex" }, [el("span", {}, title), extraHeader || null]),
    ...(list.length ? list.map((c) => companionCard(c, list)) : [el("div", { class: "drop-zone" }, "Keiner zugeordnet")]),
  ]);
}

function renderMount() {
  const m = COMPANIONS.mount;
  const row = (label, value) => el("div", { class: "appearance-row" }, [el("span", { class: "k" }, label), el("span", {}, value)]);

  // TODOS.md: "Das Reittier kann aktuell nicht entfernt werden" — der Slot bekommt jetzt einen eigenen
  // Entfernen-Button im Panel-Titel (wie renderDiseasePanel()), der COMPANIONS.mount leert statt ihn aus einer
  // Liste zu splicen (rowDeleteBtn passt hier nicht, da mount kein Array-Eintrag ist). Danach fällt der Slot
  // auf den "Kein Reittier zugeordnet"-Zustand zurück.
  const removeMountBtn = el("button", { type: "button", class: "row-delete edit-only", title: "Reittier entfernen" }, "×");
  removeMountBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    COMPANIONS.mount = null;
    renderContent();
  });

  const mountPanel = !m
    ? el("div", { class: "panel" }, [el("div", { class: "panel-title" }, "Reittier"), el("div", { class: "drop-zone" }, "Kein Reittier zugeordnet")])
    : el("div", { class: "panel" }, [
        el("div", { class: "panel-title flex" }, [el("span", {}, "Reittier"), removeMountBtn]),
        el("div", { class: "companion-layout" }, [
          el("div", { class: "companion-portrait-col" }, [
            el("div", { class: "companion-name" }, m.name),
            el("div", { class: "armor-hero" }, [el("img", { src: m.img, alt: m.name }), el("span", { class: "badge-rs" }, `LeP ${m.lep.value}/${m.lep.max}`)]),
            el("div", { class: "armor-name" }, m.type),
          ]),
          el("div", { class: "companion-stats-col" }, [
            el("div", { class: "appearance-row" }, [el("span", { class: "k" }, "Gangart"), alwaysSelect(HORSE_SPEED_OPTIONS, m.speedKey, (v) => { m.speedKey = v; renderContent(); })]),
            el("div", { class: "appearance-row" }, [el("span", { class: "k" }, "Reitweise"), alwaysSelect(RIDING_MODE_OPTIONS, m.ridingMode, (v) => { m.ridingMode = v; renderContent(); })]),
            row("Höchstgeschwindigkeit", String(m.maxSpeed)),
            row("Initiative", String(m.initiative)),
            el("div", { class: "appearance-row" }, [el("span", { class: "k" }, "Loyalität"), el("span", { class: "loyalty-inline" }, [probeDice(m.loyalty.probe, "Loyalität"), el("span", { class: "big" }, String(m.loyalty.value))])]),
          ]),
        ]),
      ]);

  return mountPanel;
}

function renderCompanions() {
  const mountPanel = renderMount();
  const summonHeader = COMPANIONS.canSummon
    ? (() => {
        const btn = el("button", { type: "button", class: "title-icon-btn", title: "Beschwörung starten" }, "🎩");
        const favs = COMPANIONS.conjurationFavorites.length
          ? el("div", { class: "companion-skill-grid" }, COMPANIONS.conjurationFavorites.map((f) => el("span", { class: "companion-slot", title: f.name }, [el("img", { src: f.img, alt: "" })])))
          : null;
        return el("div", { class: "panel-title-actions" }, favs ? [favs, btn] : [btn]);
      })()
    : null;

  return el("div", {}, [
    mountPanel,
    companionSection("Vertraute", COMPANIONS.companions.filter((c) => c.category === "familiar")),
    companionSection("Tierische Begleiter", COMPANIONS.companions.filter((c) => c.category === "regular")),
    companionSection("Beschworene Kreaturen", COMPANIONS.summoned, summonHeader),
  ]);
}

// Titelblatt (TITELBLATT.md) — eigenständige Startseite, die es im echten DSA5-Systembogen nicht gibt. Dritte
// Iteration 2026-09-14: Name/Badges/AP stehen weiter in der Kopfzeile (.head), die auf diesem Tab jetzt deutlich
// kleiner ausfällt, weil Porträt UND LeP/AsP/KaP/Schips in eine eigene, durchgehend dunkle linke Leiste
// (#coverSidebar in index.html) umgezogen sind — optisch identisch zur Kopfzeile (gleiches --head-Gradient) und
// nahtlos darunter anschließend, siehe [data-tab="cover"] in style.css. Nutzer-Feedback: "Die linke Leiste soll
// genau so aussehen wie der Header und nahtlos darin übergehen. So kann der Header deutlich kleiner sein, da nur
// der Name dort enthalten ist und das Portrait mit in die linke Leiste integriert wird." Das Porträt-Element
// (id="portrait") wird dafür per DOM-Umzug (kein zweites Element) zwischen .head-inner und #coverSidebar hin-
// und hergeschoben, siehe renderContent() unten. Die Leiste zeigt darunter Zustände/Aktive Effekte (wiederver-
// wendet aus buildConditionsPanel/buildActiveEffectsPanel); der normale Content-Bereich rechts zeigt nur noch
// die Favoriten-Übersicht (Sterne aus Talente/Kampf/Magie/Religion, siehe favStar()).

// Kurze Item-Vorschau im bestehenden Modal (openModal()), analog zu openBagModal() — der Click-Dummy hat keine
// echten Foundry-Dokumente, daher nur Bild+Beschreibungstext statt eines vollständigen Item-Sheets. Wird von den
// anklickbaren Spezies-/Kultur-/Profession-Badges in der Kopfzeile aufgerufen (renderHeadBadges()).
function openIdentityModal(data) {
  const closeBtn = el("button", { type: "button", class: "modal-close" }, "✕");
  closeBtn.addEventListener("click", closeModal);
  openModal(
    el("div", { class: "panel" }, [
      el("div", { class: "panel-title flex" }, [el("span", {}, data.name), closeBtn]),
      el("div", { class: "identity-modal-body" }, [el("img", { src: data.icon, alt: "" }), el("p", {}, data.desc)]),
    ]),
    { label: data.name }
  );
}

// IDEEN.md: simuliert den echten Foundry-FilePicker für das Kopfzeilen-Hintergrundbild — der Click-Dummy hat
// keinen echten Dateizugriff, zeigt daher statt eines Datei-Browsers eine feste Auswahl vorhandener
// DSA5-System-Assets (A.bgHeaderOptions in assets-map.js) als Kachel-Raster, analog zu openBagModal()/
// openIdentityModal(). Klick auf eine Kachel setzt HEADER_BG direkt und rendert die Kopfzeile neu.
function openHeaderBgPicker() {
  const closeBtn = el("button", { type: "button", class: "modal-close" }, "✕");
  closeBtn.addEventListener("click", closeModal);

  const grid = el(
    "div",
    { class: "filepicker-grid" },
    A.bgHeaderOptions.map((opt) => {
      const tile = el("button", { type: "button", class: "filepicker-tile" + (HEADER_BG === opt ? " active" : "") }, [el("img", { src: opt.img, alt: "" }), el("span", {}, opt.label)]);
      tile.addEventListener("click", () => {
        HEADER_BG = opt;
        closeModal();
        renderHeader();
      });
      return tile;
    })
  );

  const clearBtn = el("button", { type: "button", class: "fav-remove-btn" }, "Kein Bannerbild");
  clearBtn.addEventListener("click", () => {
    HEADER_BG = null;
    closeModal();
    renderHeader();
  });

  openModal(
    el("div", { class: "panel" }, [el("div", { class: "panel-title flex" }, [el("span", {}, "Bannerbild wählen"), closeBtn]), grid, clearBtn]),
    { label: "Bannerbild wählen" }
  );
}

function initHeaderBgPicker() {
  // Issue #46: Auswahl „Vom Computer hochladen“ (im Modul über die SL in deren Standardordner) / „Foundry-Dateibrowser“
  // (SL und Spieler mit Recht). Ohne Dateibrowser-Recht startet im Modul direkt das Hochladen.
  const btn = document.getElementById("headerBgBtn");
  btn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    document.querySelector(".banner-menu")?.remove();
    const entry = (glyph, label, hint, onClick) => {
      const b = el("button", { type: "button", class: "fwc-mode" }, [el("span", { class: "fwc-mode-glyph", "aria-hidden": "true" }, glyph), el("span", { class: "fwc-mode-text" }, [el("strong", {}, label), el("small", {}, hint)])]);
      b.addEventListener("click", () => { menu.remove(); onClick(); });
      return b;
    };
    const menu = el("div", { class: "fwc-menu fwc-mode-menu banner-menu", role: "menu" }, [
      entry("⤒", "Vom Computer hochladen", "Bild auswählen, es wird verkleinert und im Standardordner gespeichert", () => flashNotice("📁 Datei-Dialog des Rechners (im Modul: Upload über die Spielleitung)")),
      entry("🗁", "Foundry-Dateibrowser", "Vorhandenes Bild auf dem Server wählen", openHeaderBgPicker),
    ]);
    const box = document.querySelector(".sheet").getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    menu.style.top = `${r.bottom - box.top + 4}px`;
    menu.style.right = `${box.right - r.right}px`;
    document.querySelector(".sheet").appendChild(menu);
    setTimeout(() => document.addEventListener("click", () => menu.remove(), { once: true }));
  });
}

// Ersetzt die früher statischen <span class="badge"> in index.html (#headBadges) — dieselbe Optik, aber
// anklickbar (öffnet die Item-Vorschau oben). Einmalig beim Laden gefüllt, siehe initHeadBadges() unten.
function identityBadge(data) {
  const btn = el("button", { type: "button", class: "ident-link", title: data.name }, data.name);
  btn.addEventListener("click", () => openIdentityModal(data));
  return btn;
}

// Heldenerschaffung (Issue #10): im Modul steht der Knopf statt der Spezies, solange der Held keine Spezies hat und
// der Charakterbauer (dsa5-core) installiert ist. Im Click-Dummy per ?chargen in der URL zu sehen.
const SHOW_CHARGEN = new URLSearchParams(location.search).has("chargen");

function chargenButton() {
  const btn = el("button", { type: "button", class: "badge chargen", title: "Charakterbauer starten" }, "✎ Heldenerschaffung");
  btn.addEventListener("click", () => alert("Im Modul öffnet sich hier der Charakterbauer des DSA5-Systems."));
  return btn;
}

// Spezies · Kultur · Profession als gesperrte Kapitälchen-Zeile mit Trennpunkten (Kopf-Variante A, 2026-10-19;
// vorher gerahmte Badges), jeder Name bleibt ein Knopf.
function initHeadBadges() {
  const wrap = document.getElementById("headBadges");
  if (ACTOR_TYPE?.headBadges) return ACTOR_TYPE.headBadges(wrap);
  const sep = () => el("span", { class: "ident-sep", "aria-hidden": "true" }, "·");
  wrap.append(SHOW_CHARGEN ? chargenButton() : identityBadge(IDENTITY.species), sep(), identityBadge(IDENTITY.culture), sep(), identityBadge(IDENTITY.career));
}

// Sammelt alle per favStar() markierten Einträge aus genau den vier auf dem Titelblatt geforderten Kategorien
// (TITELBLATT.md: "Favoriten (Auswahl Talente, Waffen, Zauber, Liturgien)"). Rituale/Zeremonien zählen als
// Unterarten von Zauber/Liturgie mit dazu, da sie in denselben Proben-Tabellen stehen (siehe magicRow()).
function collectFavorites() {
  return {
    talents: SKILL_GROUPS.flatMap((g) => g.items.filter((s) => s.fav)),
    weapons: [...MELEE, ...RANGED].filter((w) => w.fav),
    spells: [...SPELLS, ...RITUALS].filter((s) => s.fav),
    liturgies: [...LITURGIES, ...CEREMONIES].filter((l) => l.fav),
    // Issue #30: Ausrüstung (auch in Behältnissen) und Sonderfertigkeiten aller Reiter.
    equipment: INVENTORY_CATEGORIES.flatMap((c) => c.items.flatMap((i) => [i, ...(i.children || [])])).filter((i) => i.fav),
    specials: [...SPECIALS, ...COMBAT_SPECIALS, ...MAGIC_SPECIALS, ...RELIGION_SPECIALS]
      .flatMap((g) => g.items).filter((n) => FAV_SPECIALS.has(n))
      .map((n) => ({ name: n, img: A.abilityGeneral, rule: SPEC_RULES[n] || "Kein Regeltext hinterlegt." })),
    // Issues #81, #82: Vor-/Nachteile sowie Sprachen und Schriften, Stufe als Wert (römische Ziffer am Namensende).
    traits: [...ADVANTAGES.map((n) => rankEntry(n, A.advantage)), ...DISADVANTAGES.map((n) => rankEntry(n, A.disadvantage))].filter((e) => FAV_SPECIALS.has(e.key)),
    languages: [...LANGUAGES, ...SCRIPTS].map((n) => rankEntry(n, A.abilityLanguage)).filter((e) => FAV_SPECIALS.has(e.key)),
  };
}

function rankEntry(key, img) {
  const m = key.match(/^(.*?)\s([IVX]+)$/);
  return { key, name: m ? m[1] : key, rank: m ? m[2] : "", img };
}

// Favoriten-Zeile (Paket E, UI/UX-Review 2026-09-25 Punkt 5 + GitHub-Issue #5): statt unterschiedlich langer
// Etiketten ein gemeinsames Raster — feste Bereiche für Bild | Name | Wert | Probe | Stern, lange Namen brechen um,
// Wert und Würfel bleiben an ihrem Platz. Waffen zeigen ihre Werte beschriftet ("AT", "TP"). Die bestehende
// Entscheidung "Bild + Name + Stern + Wert + klickbare Würfel, kein Hover-Aufklappen" bleibt unverändert; im
// echten Modul lösen die Würfel echte Proben/Angriffe aus (skillSelect/chRollCombat, favorite-values.hbs).
function favCard(item, kind) {
  const icon = el("img", { class: "fav-card-icon", src: item.img, alt: "" });
  // Klick auf den Namen öffnet das Foundry-Fenster des Eintrags (Item-Sheet, Systemaktion itemEdit) — für alle
  // Favoriten gleich (Nutzer-Entscheidung 2026-10-05, Issue #30; statt Tooltip/Aufklappen/eigenem Fenster für den
  // SF-Regeltext). Der Click-Dummy zeigt stellvertretend eine Vorschau (openItemWindow()).
  // Beim Überfahren zeigt der Name seit #52 die Karte des Systems (item-tooltips.js), kein title mehr.
  const name = el("button", { type: "button", class: "fav-card-name", "aria-label": `${item.name} öffnen` }, item.name);
  name.addEventListener("click", () => openItemWindow(item));
  let value;
  let roll;
  if (kind === "weapon") {
    const ranged = RANGED.includes(item);
    const stats = ranged ? effectiveRangedStats(item) : effectiveMeleeStats(item);
    const atLabel = `${ranged ? "Fernkampf" : "Attacke"} mit ${item.name} würfeln`;
    const atDie = el("button", { type: "button", class: "probe-die fav-chip-roll", style: dieBg("d20mu"), title: atLabel, "aria-label": atLabel }, String(stats.at));
    atDie.addEventListener("click", () => flashNotice(`🎲 ${atLabel}`));
    roll = el("span", { class: "fav-card-roll fav-card-weapon" }, [el("small", {}, ranged ? "FK" : "AT"), atDie]);
    const dmgLabel = `Schaden von ${item.name} würfeln (${item.tp})`;
    const dmg = el("button", { type: "button", class: "damage-roll", title: dmgLabel, "aria-label": dmgLabel }, [el("small", {}, "TP"), item.tp]);
    dmg.addEventListener("click", () => flashNotice(`🎲 ${dmgLabel}`));
    value = el("span", { class: "fav-card-value" }, [dmg]);
  } else if (kind === "equipment") {
    // Benutzen (Issue #30, Nutzerwahl 2026-10-05): Verbrauchsgegenstand → „Verbrauchen“ wie im System-Kontextmenü
    // (sheet.consumeItem), sonst der OnUse-Würfel, falls vorhanden. Als Wert die Anzahl.
    let use = onUseBtn(item.name);
    if (item.consumable) {
      const label = `${item.name} verbrauchen`;
      use = el("button", { type: "button", class: "fav-use-btn", title: label, "aria-label": label }, "Verbrauchen");
      use.addEventListener("click", () => { if (item.qty > 0) item.qty -= 1; flashNotice(`🧪 ${label}`); renderContent(); });
    }
    roll = el("span", { class: "fav-card-roll" }, [use]);
    value = el("span", { class: "fav-card-value", title: "Anzahl" }, `×${item.qty}`);
  } else if (kind === "rank") {
    roll = el("span", { class: "fav-card-roll" });
    value = el("span", { class: "fav-card-value" }, item.rank);
  } else if (kind === "special") {
    roll = el("span", { class: "fav-card-roll" }, [onUseBtn(item.name)]);
    value = el("span", { class: "fav-card-value" });
  } else {
    value = el("span", { class: "fav-card-value", title: "Fertigkeitswert" }, String(item.fw));
    const dice = probeDice(item.probe, item.name);
    dice.classList.add("fav-chip-roll");
    roll = el("span", { class: "fav-card-roll" }, [dice]);
  }
  // Reihenfolge Name | Probe | Wert | Stern (Nutzer-Feedback 2026-09-28); Waffen: AT/FK-Würfel als Probe, TP als Wert.
  const star = kind === "special" ? specFavStar(item.name) : kind === "rank" ? specFavStar(item.key) : favStar(item);
  // Hausregel Wundeinschätzung: Herz neben Heilkunde Wunden auch hier (Rückmeldung 2026-10-05).
  const nameCell = el("span", { class: "fav-card-name-cell" }, [name, kind === "talent" ? woundCheckHint(item, true) : null]);
  return el("div", { class: "fav-card" }, [icon, nameCell, roll, value, star]);
}

// Stellvertreter für das DSA5-Item-Sheet, das im Modul ein Klick auf den Favoriten-Namen öffnet (itemEdit). Bei
// Sonderfertigkeiten steht dort der Regeltext (system.rule.value), „Im Chat posten“ entspricht postItem.
function openItemWindow(item) {
  const closeBtn = el("button", { type: "button", class: "modal-close" }, "✕");
  closeBtn.addEventListener("click", closeModal);
  const post = el("button", { type: "button", class: "reload-btn" }, "Im Chat posten");
  post.addEventListener("click", () => { flashNotice(`💬 ${item.name} im Chat gepostet`); closeModal(); });
  openModal(el("div", { class: "panel fav-rule-modal" }, [
    el("div", { class: "panel-title flex" }, [el("span", {}, item.name), closeBtn]),
    el("div", { class: "identity-modal-body" }, [
      el("img", { src: item.img, alt: "" }),
      el("p", { class: "fav-rule-text" }, item.rule || "Hier öffnet sich in Foundry das Item-Fenster des Systems (Beschreibung, Werte, Effekte)."),
    ]),
    el("div", { class: "fav-rule-actions" }, [post]),
  ]), { label: item.name });
}

// Ein Panel "Favoriten" mit einer Unterüberschrift je Kategorie (Talente/Waffen/Zauber/Liturgien), analog zu
// specialsBlock()/traitsPanel — leere Kategorien werden weggelassen (wie bei specialsBlock), ein Gesamt-
// Platzhalter erscheint nur, wenn wirklich noch gar nichts markiert wurde.
function favoritesPanel() {
  const fav = collectFavorites();
  const groups = [
    { label: "Talente", items: fav.talents, kind: "talent" },
    { label: "Waffen", items: fav.weapons, kind: "weapon" },
    { label: "Zauber", items: fav.spells, kind: "spell" },
    { label: "Liturgien", items: fav.liturgies, kind: "liturgy" },
    { label: "Ausrüstung", items: fav.equipment, kind: "equipment" },
    { label: "Sonderfertigkeiten", items: fav.specials, kind: "special" },
    { label: "Vor- & Nachteile", items: fav.traits, kind: "rank" },
    { label: "Sprache und Schrift", items: fav.languages, kind: "rank" },
  ];
  const active = groups.filter((g) => g.items.length);
  return el("div", { class: "panel" }, [
    el("div", { class: "panel-title" }, "Favoriten"),
    ...(active.length
      ? active.flatMap((g) => [el("div", { class: "subhead" }, g.label), el("div", { class: "fav-grid" }, g.items.map((it) => favCard(it, g.kind)))])
      : [el("div", { class: "drop-zone" }, "Noch keine Favoriten markiert — Stern bei Talenten, Waffen, Zaubern, Liturgien, Ausrüstung, Sonderfertigkeiten, Vor- und Nachteilen oder Sprachen anklicken")]),
  ]);
}

function resourceByLabel(label) {
  return RESOURCES.find((r) => r.label === label);
}

// Eine LeP/AsP/KaP-Kugel (Kopf-Variante B „Kugeln“, Nutzer-Entscheidung 2026-10-19; vorher flache Leisten): runde
// Glaskugel, von unten bis zum Füllstand gefüllt, darin Kürzel, aktueller Wert und „/ Max“. Von renderHeader()
// (Kopf) UND coverResourcesCompact() (Titelblatt-Leiste) genutzt. Der aktuelle Wert ist in BEIDEN Modi editierbar
// (BEARBEITEN.md) — Klick auf die Zahl öffnet das Eingabefeld in der Kugel.
function vitalOrb(cls, label, prefix) {
  const r = resourceByLabel(label);
  const pct = Math.max(0, Math.min(100, Math.round((r.wert / r.max) * 100)));
  const valSpan = el("span", { class: "orb-cur" }, String(r.wert));
  valSpan.dataset.fkey = `res:${prefix}`;
  makeEditable(valSpan, r.wert, (n) => { r.wert = n; renderHeader(); renderContent(); }, { type: "number", min: 0, max: r.max });
  return el("div", { class: "orb " + cls, title: `${label}: ${r.wert} von ${r.max}`, style: `--pct:${pct}%` }, [
    el("div", { class: "orb-liquid" }),
    el("div", { class: "orb-val" }, [
      el("span", { class: "orb-key" }, prefix),
      valSpan,
      el("span", { class: "orb-max" }, "/ " + r.max),
    ]),
  ]);
}

// Testschalter (initOnlyLepToggle()): Vorschau einer Figur ohne Astral-/Karmaenergie (kein Zauberer/Geweihter) —
// rein visuell, blendet AsP/KaP in der Ressourcengruppe aus, ändert RESOURCES in data.js nicht.
let ONLY_LEP = false;

// LeP/AsP/KaP-Kugeln + gemeinsamer Regenerations-Knopf (Kopf UND Titelblatt-Leiste). `colLayout` = Titelblatt:
// dort steht der Regenerations-Knopf nicht in der Reihe, sondern neben den Schips (coverResourcesCompact()).
function resourceGroup(colLayout) {
  const orbs = [vitalOrb("orb-lep", "Lebenskraft", "LeP")];
  if (!ONLY_LEP) {
    const astral = vitalOrb("orb-asp", "Astralenergie", "AsP");
    const satellite = previewPower();
    orbs.push(satellite ? el("div", { class: "preview-astral-cluster" }, [astral, satellite]) : astral);
    if (PREVIEW_062.faith) orbs.push(vitalOrb("orb-kap", "Karmaenergie", "KaP"));
  }
  return el("div", { class: "resource-frame" + (colLayout ? " resource-frame-cover" : "") }, [
    ...orbs,
    el("button", { type: "button", class: "regen-btn", title: "Regeneration (LeP/AsP/KaP)" }, "☾"),
  ]);
}

// Schicksalspunkte-Symbolreihe (Kopfzeile UND Titelblatt-Leiste, siehe vitalBar()-Kommentar). Zeigt max Symbole,
// davon `used` ausgeblichen (bereits ausgegeben) — Klick auf ein Symbol schaltet es zwischen verfügbar/
// ausgegeben um (analog zu favStar()'s Klick-Umschaltung direkt auf dem Datenobjekt).
function fatePointsRow() {
  const r = resourceByLabel("Schicksalspunkte");
  const used = r.used || 0;
  const avail = r.max - used;
  const wrap = el("div", { class: "fate-points", role: "group", "aria-label": `Schicksalspunkte: ${avail} von ${r.max} verfügbar` });
  // Jeder Punkt ist ein echter <button> mit Zustand + Handlung im Label (UI/UX-Review 2026-09-25, Punkt 4).
  for (let i = 0; i < r.max; i++) {
    const isUsed = i >= r.max - used;
    const label = `${isUsed ? "Schicksalspunkt wiederherstellen" : "Schicksalspunkt ausgeben"} (${avail} von ${r.max} verfügbar)`;
    const btn = el("button", { type: "button", class: "fate-point-btn", title: label, "aria-label": label, "data-fkey": `fate:${i}` }, [
      el("img", { src: `../../../systems/dsa5/icons/${isUsed ? "gray_schip" : "schip"}.webp`, alt: "", class: isUsed ? "dim" : "" }),
    ]);
    btn.addEventListener("click", () => {
      r.used = isUsed ? used - 1 : used + 1;
      renderHeader();
      renderContent();
    });
    wrap.appendChild(btn);
  }
  if (!GOD_COUNT) return appendGroupSchips(wrap);
  // Je Gott ein Symbol mit „verfügbar/gesamt“; Klick gibt einen aus, Rechtsklick stellt einen wieder her.
  GODS().forEach((g) => {
    const label = `${g.name}-Schips: ${g.current} von ${g.value}. Klick gibt einen aus, Rechtsklick stellt einen wieder her`;
    const btn = el("button", { type: "button", class: "fate-point-btn god-count", title: label, "aria-label": label }, [godImg(g, g.current > 0), el("small", {}, `${g.current}/${g.value}`)]);
    btn.addEventListener("click", () => { if (g.current > 0) g.current -= 1; rerenderGods(); });
    btn.addEventListener("contextmenu", (e) => { e.preventDefault(); if (g.current < g.value) g.current += 1; rerenderGods(); });
    wrap.appendChild(btn);
  });
  const more = el("button", { type: "button", class: "fate-point-btn god-more", hidden: "", "aria-haspopup": "dialog" }, "");
  more.addEventListener("click", (e) => { e.stopPropagation(); openGodOverview(more, true); });
  more.addEventListener("mouseenter", () => { if (matchMedia("(hover: hover)").matches && !godPop?.pinned) openGodOverview(more, false); });
  more.addEventListener("mouseleave", () => { if (!godPop?.pinned) setTimeout(() => { if (!godPop?.pinned && !godPop?.node.matches(":hover")) closeGodOverview(); }, 150); });
  wrap.appendChild(more);
  // Erst im Dokument lässt sich messen; bei jeder Größenänderung neu verteilen.
  requestAnimationFrame(() => fitGodSchips(wrap));
  godObservers = godObservers.filter(([w, ro]) => (w.isConnected ? true : (ro.disconnect(), false)));
  const ro = new ResizeObserver(() => fitGodSchips(wrap));
  ro.observe(wrap);
  godObservers.push([wrap, ro]);
  return appendGroupSchips(wrap);
}

// Gruppen-Schips (#109) wie im Systembogen: hinter den eigenen und den Götterschips, nur zur Ansicht (verwaltet von der
// Spielleitung), durch einen feinen Strich abgesetzt. Ohne Gruppen-Schips in der Welt (max 0) entfällt die Gruppe.
function appendGroupSchips(wrap) {
  const { current, max } = GROUP_SCHIPS;
  if (!max) return wrap;
  const label = `Gruppen-Schips: ${current} von ${max} verfügbar (verwaltet die Spielleitung)`;
  const group = el("span", { class: "group-schips", role: "img", title: label, "aria-label": label });
  for (let i = 0; i < max; i++) {
    group.appendChild(el("img", { src: `../../../systems/dsa5/icons/${i < current ? "schip" : "gray_schip"}.webp`, alt: "", class: i < current ? "" : "dim" }));
  }
  group.appendChild(el("small", { class: "group-schips-count" }, `${current}/${max}`));
  wrap.appendChild(group);
  // Ohne Götter misst fitGodSchips() nicht von selbst: hier einmal einpassen (kompakt bei Platzmangel).
  if (!GOD_COUNT) requestAnimationFrame(() => fitGodSchips(wrap));
  return wrap;
}

let godObservers = [];
const godImg = (g, full) => el("img", { src: "../../../systems/dsa5/icons/schip.webp", alt: "", class: full ? "" : "dim", style: `filter: hue-rotate(${g.hue}deg) saturate(1.8)${full ? "" : " grayscale(1)"}` });
function rerenderGods() {
  renderHeader();
  renderContent();
  if (godPop?.pinned) refreshGodOverview();
}

// Platz reicht nicht (Plakette im Kopf, Schips-Zeile im Titelblatt): hintere Götter ausblenden, „+n“ zeigt wie viele.
// Die eigenen Schips bleiben immer sichtbar. Modul: dieselbe Messung nach dem Rendern (ResizeObserver).
function fitGodSchips(wrap) {
  if (!wrap.isConnected) return;
  const gods = [...wrap.querySelectorAll(".god-count")];
  const more = wrap.querySelector(".god-more");
  const over = () => wrap.scrollWidth > wrap.clientWidth + 1;
  // Gruppen-Schips (#109): bei Platzmangel zuerst ein Symbol mit „aktuell/max“, erst danach Götter hinter „+n“.
  const group = wrap.querySelector(".group-schips");
  gods.forEach((b) => { b.hidden = false; });
  if (more) more.hidden = true;
  group?.classList.remove("compact");
  if (group && over()) group.classList.add("compact");
  if (!more) return;
  let hidden = 0;
  while (over() && hidden < gods.length) {
    gods[gods.length - 1 - hidden].hidden = true;
    hidden += 1;
    more.hidden = false;
    more.textContent = `+${hidden}`;
  }
  const list = GODS().map((g) => `${g.name} ${g.current}/${g.value}`).join(", ");
  more.setAttribute("aria-label", `${hidden} weitere Götter. Übersicht aller Götterschips: ${list}`);
}

// Übersicht aller Götterschips: beim Überfahren als Tooltip, per Klick/Tippen angeheftet mit − / + je Gott.
let godPop = null;
function openGodOverview(anchor, pin) {
  if (godPop && godPop.pinned && pin) return closeGodOverview();
  closeGodOverview();
  const node = el("div", { class: "god-pop", role: "dialog", "aria-label": "Götterschips" });
  node.addEventListener("mouseleave", () => { if (!godPop?.pinned) closeGodOverview(); });
  node.addEventListener("click", (e) => e.stopPropagation());
  document.body.append(node);
  godPop = { node, anchor, pinned: pin };
  refreshGodOverview();
}
function refreshGodOverview() {
  const { node, anchor, pinned } = godPop;
  const step = (g, d) => {
    const b = el("button", { type: "button", class: "god-step", "aria-label": `${g.name}: ${d < 0 ? "einen ausgeben" : "einen wiederherstellen"}` }, d < 0 ? "−" : "+");
    if ((d < 0 && !g.current) || (d > 0 && g.current >= g.value)) b.disabled = true;
    b.addEventListener("click", () => { g.current += d; rerenderGods(); });
    return b;
  };
  node.replaceChildren(...[
    el("div", { class: "god-pop-title" }, "Götterschips"),
    ...GODS().map((g) => el("div", { class: "god-pop-row" }, [godImg(g, g.current > 0), el("span", { class: "god-pop-name" }, g.name),
      pinned ? step(g, -1) : null, el("b", {}, `${g.current}/${g.value}`), pinned ? step(g, 1) : null])),
    pinned ? null : el("small", { class: "god-pop-hint" }, "Klicken heftet an, dann − / + je Gott"),
  ].filter(Boolean));
  // Anker kann nach dem Neu-Rendern ersetzt sein: neuen „+n“-Knopf suchen.
  const a = anchor.isConnected ? anchor : document.querySelector(".god-more:not([hidden])");
  if (!a) return closeGodOverview();
  godPop.anchor = a;
  const r = a.getBoundingClientRect();
  node.style.top = `${r.bottom + 6}px`;
  node.style.left = `${Math.max(8, Math.min(innerWidth - node.offsetWidth - 8, r.right - node.offsetWidth))}px`;
}
function closeGodOverview() {
  godPop?.node.remove();
  godPop = null;
}
document.addEventListener("click", () => { if (godPop?.pinned) closeGodOverview(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeGodOverview(); });

// Porträt-Medaillon (#portrait): Bild in der gewählten Form (PORTRAIT_SHAPE: eckig mit Goldfassung oder rund mit
// Goldring, Kopf-Varianten A/B 2026-10-19), darunter das AP-Band (Element aus Variante B) mit AP-Wert und freien AP —
// „frei“ wird immer aus total − spent berechnet (experienceAvailable()). Im Bearbeiten-Modus schaltet der kleine
// Knopf am Porträt die Form um (im Modul ein Actor-Flag). Das Element wandert mit auf das Titelblatt.
function renderPortrait() {
  const wrap = document.getElementById("portrait");
  const mode = document.querySelector(".sheet").getAttribute("data-mode");
  const round = PORTRAIT_SHAPE === "round";
  wrap.classList.toggle("shape-round", round);
  // ?cutout: freigestelltes Testbild (Spezies-Bild des Systems), um die Aura (Issue #35) zu sehen.
  const portrait = new URLSearchParams(location.search).has("cutout") ? PORTRAIT_CUTOUT : PORTRAIT_IMG;
  // Umschalter mit beiden Formen als Symbol, die aktive golden hinterlegt (Rückmeldung 2026-10-19: ein Knopf mit der
  // Zielform war nicht eindeutig).
  const shapeBtn = el("div", { class: "portrait-shapes", role: "group", "aria-label": "Porträtform" }, [["octagon", "Porträt eckig"], ["round", "Porträt rund"]].map(([shape, label]) => {
    const btn = el("button", { type: "button", title: label, "aria-label": label, "aria-pressed": String(PORTRAIT_SHAPE === shape) }, el("i", { class: "shape-ico " + shape }));
    btn.addEventListener("click", () => {
      PORTRAIT_SHAPE = shape;
      renderHeader();
    });
    return btn;
  }));
  wrap.replaceChildren(...[
    el("div", { class: "portrait-frame" }, el("div", { class: "portrait" }, el("div", {
      class: "portrait-img",
      role: "img",
      "aria-label": `Porträt von ${CHARACTER_NAME}`,
      style: `background-image:url('${portrait.img}');background-size:${portrait.size};background-position:${portrait.pos}`,
    }))),
    ACTOR_TYPE?.noAP ? null : el("div", { class: "ap-ribbon", title: `Abenteuerpunkte: ${formatNum(EXPERIENCE.total)} gesamt, ${formatNum(experienceAvailable())} frei` }, [
      el("span", { class: "ap-ribbon-total" }, `${formatNum(EXPERIENCE.total)} AP`),
      el("span", { class: "ap-ribbon-free" }, `${formatNum(experienceAvailable())} frei`),
    ]),
  ].filter(Boolean));
  if (mode === "edit") wrap.append(shapeBtn);
}

// Kopfzeile (Charaktername + LeP/AsP/KaP-Kugeln + Schicksalspunkte): einzige Stelle, die #headName/#bars/
// #fatePoints (index.html) befüllt — anders als der übrige Bogeninhalt liegt die Kopfzeile außerhalb von
// #content und wird daher nicht von renderContent() mit erneuert, sondern separat bei jeder Änderung aufgerufen
// (Werteditor-Commits, Modus-Umschalter). Name ist nur im Bearbeiten-Modus editierbar (BEARBEITEN.md
// Kopf-Abschnitt), die übrigen Werte in beiden Modi.
function renderHeader() {
  const restoreFocus = rememberFocus();
  const mode = document.querySelector(".sheet").getAttribute("data-mode");

  // Bannerbild (HEADER_BG in data.js) im Streifen oben — .has-bg blendet es ein, sonst bleibt ein dunkler Verlauf.
  const head = document.querySelector(".head");
  head.classList.toggle("has-bg", !!HEADER_BG);
  const bgLayer = document.getElementById("headBgLayer");
  bgLayer.style.backgroundImage = HEADER_BG ? `url('${HEADER_BG.img}')` : "";
  bgLayer.style.backgroundPosition = HEADER_BG?.pos || "";
  bgLayer.style.backgroundSize = HEADER_BG?.size || "";

  renderPortrait();

  const headName = document.getElementById("headName");
  headName.innerHTML = "";
  const h1 = el("h1", { title: CHARACTER_NAME }, CHARACTER_NAME);
  headName.appendChild(h1);
  if (mode === "edit") makeEditable(h1, CHARACTER_NAME, (v) => { CHARACTER_NAME = v; renderHeader(); }, { type: "text" });
  fitName();

  const bars = document.getElementById("bars");
  bars.innerHTML = "";
  bars.appendChild(resourceGroup(false));

  const fp = document.getElementById("fatePoints");
  fp.innerHTML = "";
  fp.appendChild(fatePointsRow());
  // Ohne Schicksalspunkte (z. B. Kreaturen, actor-types.js) keine leere Plakette.
  fp.closest(".head-plaque").style.display = resourceByLabel("Schicksalspunkte").max ? "" : "none";

  restoreFocus();
}

// Befüllt #coverSidebar (Porträt + Werte + Status) und verschiebt das einzige Porträt-Element aus der Kopfzeile
// hierher. Wird von renderContent() bei jedem Wechsel auf/innerhalb des Titelblatts aufgerufen; leaveCoverSidebar()
// unten holt das Porträt beim Verlassen des Tabs wieder in die Kopfzeile zurück.
function renderCoverSidebar() {
  const sidebar = document.getElementById("coverSidebar");
  const portrait = document.getElementById("portrait");
  sidebar.innerHTML = "";
  // Schmales Fenster (.narrow, initNarrowSheet()): wie im Modul (_applyNarrow) bleibt das Porträt im Kopf, die Leiste
  // mit nur dem Reiterkasten steht im Inhalt unter den Favoriten.
  if (document.querySelector(".sheet").classList.contains("narrow")) {
    document.querySelector(".head-inner").prepend(portrait);
    sidebar.append(coverSideTabs());
    document.getElementById("content").append(sidebar);
    return;
  }
  sidebar.appendChild(portrait);
  // Variante G (Issues #27/#31): kompakte Ressourcen + Reiterkasten „Statuseffekte | Persönliche Daten“.
  sidebar.append(coverResourcesCompact(), coverSideTabs());
}

// Gegenstück zu renderCoverSidebar(): Porträt zurück an seinen Stammplatz in der Kopfzeile, bevor die (dann
// wieder leere) Leiste beim nächsten Cover-Aufruf neu befüllt wird.
function leaveCoverSidebar() {
  const portrait = document.getElementById("portrait");
  const headInner = document.querySelector(".head-inner");
  if (portrait.parentElement !== headInner) headInner.prepend(portrait);
}

// Schmales Fenster (Nutzer-Entscheidung 2026-10-20, wie .dsa5h-narrow im Modul): unter 560 px Inhaltsbreite ist das
// Titelblatt einspaltig — Kopf oben, Reiterkasten „Statuseffekte | Persönliche Daten“ unter den Favoriten.
function initNarrowSheet() {
  const sheet = document.querySelector(".sheet");
  new ResizeObserver(() => {
    const narrow = sheet.clientWidth < 560;
    if (narrow === sheet.classList.contains("narrow")) return;
    sheet.classList.toggle("narrow", narrow);
    if (currentTab === "cover") renderContent();
  }).observe(sheet);
}

// Talent-Vorschläge (Nutzerwunsch 2026-10-06): im Modul berechnet scripts/skill-suggestions/ die Auswahl (offene
// Probenanfragen der SL, Nutzung, Erfolgschance, Spezialist, Kampf, Steigerung, Klassiker). Der Click-Dummy zeigt nur
// die Darstellung: sechs Nicht-Favoriten mit dem höchsten FW und je einem Beispiel-Grund, die erste als Anfrage.
// Ein-/ausgeklappt (Rückmeldung 2026-10-07): im Modul je Benutzer als Client-Setting gemerkt, hier in localStorage.
// Anzahl im Bogen (− / +, 2–12; im Modul je Benutzer und Held als User-Flag, Rückmeldung 2026-10-07).
let suggestionCountDemo = 6;
let suggestionsCollapsed = (() => { try { return localStorage.getItem("dsa5h-suggestions-collapsed") === "1"; } catch { return false; } })();
const SUGGESTION_REASONS = ["Angefragt · −1", "Oft gewürfelt", "Bester der Gruppe", "Kürzlich gesteigert", "Gute Erfolgschance", "Häufige Probe"];
function suggestionsPanel() {
  const picks = SKILL_GROUPS.flatMap((g) => g.items).filter((s) => !s.fav && s.fw > 0).sort((a, b) => b.fw - a.fw).slice(0, suggestionCountDemo);
  if (!picks.length) return null;
  const cards = picks.map((item, i) => {
    const name = el("button", { type: "button", class: "fav-card-name", "aria-label": `${item.name} öffnen` }, item.name);
    name.addEventListener("click", () => openItemWindow(item));
    const dice = probeDice(item.probe, item.name);
    dice.classList.add("fav-chip-roll");
    return el("div", { class: "fav-card suggest-card" + (i === 0 ? " suggest-requested" : "") }, [
      el("span", { class: "suggest-name" }, [name, favStar(item)]),
      el("span", { class: "fav-card-value", title: "Fertigkeitswert" }, String(item.fw)),
      el("small", { class: "suggest-reason" }, SUGGESTION_REASONS[i] ?? "Gute Erfolgschance"),
      el("span", { class: "fav-card-roll" }, [dice]),
    ]);
  });
  const grid = el("div", { class: "suggest-grid" }, cards);
  grid.hidden = suggestionsCollapsed;
  const caret = el("span", { class: "suggest-caret", "aria-hidden": "true" }, suggestionsCollapsed ? "▸" : "▾");
  // Eingeklappt: Hinweis auf offene Anfragen (Beispiel: die erste Karte ist angefragt).
  const badge = el("span", { class: "suggest-badge" }, "1 angefragt");
  badge.hidden = !suggestionsCollapsed;
  const toggle = el("button", { type: "button", class: "suggest-toggle", "aria-expanded": String(!suggestionsCollapsed) }, [caret, el("span", { class: "suggest-title" }, "Vorschläge"), badge]);
  const stepBtn = (step, label) => {
    const next = suggestionCountDemo + step;
    const b = el("button", { type: "button", title: label, "aria-label": label }, step < 0 ? "−" : "+");
    b.disabled = next < 2 || next > 12;
    b.addEventListener("click", () => { suggestionCountDemo = next; renderContent(); });
    return b;
  };
  const counter = el("span", { class: "suggest-count", role: "group", "aria-label": "Anzahl der Vorschläge" }, [stepBtn(-2, "Weniger Vorschläge"), el("span", {}, String(suggestionCountDemo)), stepBtn(2, "Mehr Vorschläge")]);
  counter.hidden = suggestionsCollapsed;
  toggle.addEventListener("click", () => {
    suggestionsCollapsed = !suggestionsCollapsed;
    try { localStorage.setItem("dsa5h-suggestions-collapsed", suggestionsCollapsed ? "1" : "0"); } catch {}
    grid.hidden = suggestionsCollapsed;
    badge.hidden = !suggestionsCollapsed;
    caret.textContent = suggestionsCollapsed ? "▸" : "▾";
    toggle.setAttribute("aria-expanded", String(!suggestionsCollapsed));
    counter.hidden = suggestionsCollapsed;
  });
  return el("div", { class: "panel" }, [el("div", { class: "panel-title suggest-head" }, [toggle, counter]), grid]);
}

function renderCover() {
  const frag = document.createDocumentFragment();
  const suggestions = suggestionsPanel();
  if (suggestions) frag.appendChild(suggestions);
  frag.appendChild(favoritesPanel());
  return frag;
}

// Steigerungsplaner (GitHub-Issue #17): im Modul ein eigener Reiter, wenn „Lyynix: DSA5 - Steigerungsplaner“ aktiv
// ist (Inhalt = dessen Template, Optik auf unsere Panels umgestellt). Im Click-Dummy per ?planner in der URL zu sehen,
// mit festen Demo-Schritten. Geplant wird im Modul per Shift-Klick auf „+“/„−“ im Bearbeiten-Modus (der Planer).
const SHOW_PLANNER = new URLSearchParams(location.search).has("planner");
// Im Modul das Font-Awesome-Symbol des Planers (fas fa-list-check); der Dummy hat kein Font Awesome, daher ein Zeichen als Stellvertreter.
if (SHOW_PLANNER) TABS.push({ id: "steigerungsplaner", label: "Steigerungsplaner", glyph: "\u2611", title: "Steigerungsplaner", hint: "" });
const step = (from, to, cost) => ({ from, to, cost });
const PLANNER_DEMO = [
  { label: "Eigenschaften", groups: [{ label: "Mut", icon: ICONS + "/dice/d20mu.svg", steps: [step(13, 14, 15)] }] },
  { label: "Körpertalente", groups: [
    { label: "Körperbeherrschung", icon: A.tabSkills, steps: [step(8, 9, 4), step(9, 10, 4), step(10, 11, 4)] },
    { label: "Klettern", icon: A.tabSkills, steps: [step(4, 5, 2)] },
  ] },
  { label: "Zauber", groups: [{ label: "Balsam Salabunde", icon: A.tabMagic, steps: [step(7, 8, 6), step(8, 9, 6), step(9, 10, 6), step(10, 11, 6)] }] },
];

function renderPlanner() {
  const free = EXPERIENCE.total - EXPERIENCE.spent;
  const sections = PLANNER_DEMO.map((s) => ({ ...s, groups: s.groups.filter((g) => g.steps.length) })).filter((s) => s.groups.length);
  const total = sections.reduce((sum, s) => sum + s.groups.reduce((t, g) => t + g.steps.reduce((u, st) => u + st.cost, 0), 0), 0);
  const groupRow = (g) => {
    let left = free;
    let reachable = true;
    const tiles = g.steps.map((st, i) => {
      reachable = reachable && st.cost <= left;
      if (reachable) left -= st.cost;
      const tile = el("button", { type: "button", class: "planner-step" + (reachable ? "" : " unaffordable"), title: "Schritte bis hier anwenden" }, [el("span", { class: "planner-step-values" }, `${st.from} » ${st.to}`), el("span", { class: "planner-step-cost" }, `${st.cost} AP`)]);
      tile.addEventListener("click", () => { g.steps.splice(0, i + 1); renderContent(); });
      return tile;
    });
    const discard = el("button", { type: "button", class: "planner-discard", "aria-label": `Geplante Steigerungen für ${g.label} verwerfen` }, "🗑");
    discard.addEventListener("click", () => { g.steps.length = 0; renderContent(); });
    return el("div", { class: "row planner-row" }, [el("img", { src: g.icon, alt: "" }), el("span", { class: "left" }, g.label), el("span", { class: "planner-steps" }, tiles), discard]);
  };
  return el("div", { class: "planner-tab" }, [
    el("div", { class: "planner-summary" }, [el("span", {}, `Verfügbare AP: ${free}`), el("span", {}, `Geplante Kosten: ${total}`)]),
    ...(sections.length
      ? sections.map((s) => el("div", { class: "panel" }, [el("div", { class: "panel-title" }, s.label), ...s.groups.map(groupRow)]))
      : [el("p", { class: "panel planner-empty" }, "Keine Steigerungen geplant. Shift-Klick auf + im Charakterbogen um eine zu planen.")]),
  ]);
}

// Issue #39: Aufträge und Personen im Bogen — Liste aus den Journalen des Almanachs; ein Klick öffnet die Details im
// Almanach des Systems (dort auch Notizen). Im Modul nur, wenn die SL das Feature eingeschaltet und Journale eingerichtet hat.
const QUEST_STATUS = ["Offen", "Beendet", "Fehlgeschlagen"];
const QUEST_PRIORITY = ["Hauptauftrag", "Nebenauftrag", "Persönlich"];
function openInAlmanac(kind, name) {
  flashNotice(`📖 Almanach öffnet sich: ${kind} „${name}“`);
}

// Kachel immer gleich groß (Nutzer 2026-10-21): Titel und Stand der Ziele bzw. Status, sonst nichts; Details im Almanach.
function questCard(q) {
  const done = q.objectives.filter((o) => o.status === 1).length;
  const total = q.objectives.length;
  const info = q.status ? el("small", { class: `quest-status status-${q.status}` }, QUEST_STATUS[q.status])
    : total ? el("small", {}, `Ziele ${done}/${total}`) : el("small", {}, "Offen");
  const card = el("button", { type: "button", class: "almanac-tile quest-card" + (q.status ? " closed" : ""), title: q.title }, [
    el("img", { src: q.img || A.questPlaceholder, alt: "" }),
    el("span", { class: "tile-text" }, [
      el("strong", {}, q.title),
      info,
      !q.status && total ? el("span", { class: "quest-progress", style: `--pct:${Math.round(done / total * 100)}%` }) : null,
    ]),
  ]);
  card.addEventListener("click", () => openInAlmanac("Auftrag", q.title));
  return card;
}

function renderQuests() {
  const open = QUESTS.filter((q) => !q.status);
  const closed = QUESTS.filter((q) => q.status);
  const group = (label, list) => list.length ? el("div", { class: "panel" }, [el("div", { class: "panel-title" }, label), el("div", { class: "tile-grid" }, list.map(questCard))]) : null;
  const almanac = el("button", { type: "button", class: "almanac-btn" }, "📖 Almanach öffnen");
  almanac.addEventListener("click", () => openInAlmanac("Reiter", "Aufträge"));
  return el("div", {}, [
    el("div", { class: "almanac-bar" }, [el("small", { class: "muted" }, "Freigegebene Aufträge der Gruppe. Details und Notizen im Almanach."), almanac]),
    group("Hauptaufträge", open.filter((q) => q.priority === 0)),
    group("Nebenaufträge", open.filter((q) => q.priority === 1)),
    group("Persönliche Aufträge", open.filter((q) => q.priority === 2)),
    closed.length ? el("details", { class: "panel quest-closed" }, [el("summary", { class: "panel-title" }, `Abgeschlossen (${closed.length})`), el("div", { class: "tile-grid" }, closed.map(questCard))]) : null,
  ]);
}

// Personen-Reiter (#91, 2026-11-16): Suche (Name, Untertitel, Fraktion), Filter Alle/Wichtige/Verborgene (Verborgene
// nur für die SL), Gruppen nach Fraktion (Schalter) und Ansicht Kacheln/Liste. Die Werkzeugleiste klebt oben wie die
// Talentsuche; die Einstellungen gelten für beide Abschnitte (Dramatis Personae, Bestiarium). Modul: Zustand im Bogen
// gemerkt wie die Unterreiter, Daten aus loadPersonae() (faction/important/hidden liegen dort schon vor).
let personaeQuery = "";
let personaeFilter = "all";
let personaeByFaction = true;
let personaeView = "tiles";
const NO_FACTION = "Ohne Fraktion";

function personaCard(p) {
  // ★ vor dem Namen und „verborgen“ vor dem Untertitel, damit die Kürzung mit „…“ sie nicht verschluckt.
  const star = p.important ? el("span", { class: "persona-important", title: "Wichtig" }, "★ ") : null;
  const hiddenMark = p.hidden ? el("span", { class: "persona-hidden", title: "Für Spieler nicht freigegeben" }, "verborgen") : null;
  const sub = [hiddenMark, hiddenMark && p.subtitle ? " · " : null, p.subtitle || null];
  const list = personaeView === "list";
  const card = el("button", { type: "button", class: (list ? "persona-row" : "almanac-tile persona-card") + (p.hidden ? " is-hidden" : ""), title: p.name }, list
    ? [
        el("img", { src: p.img, alt: "" }),
        el("strong", {}, [star, p.name]),
        el("small", {}, sub),
        personaeByFaction ? null : el("small", { class: "persona-faction" }, p.faction || ""),
      ]
    : [
        el("img", { src: p.img, alt: "" }),
        el("span", { class: "tile-text" }, [el("strong", {}, [star, p.name]), p.subtitle || p.hidden ? el("small", {}, sub) : null]),
      ]);
  card.addEventListener("click", () => openInAlmanac(p.type ? "Bestiarium" : "Dramatis Personae", p.name));
  return card;
}

function personaeMatches(p) {
  if (p.hidden && AS_PLAYER) return false;
  if (personaeFilter === "important" && !p.important) return false;
  if (personaeFilter === "hidden" && !p.hidden) return false;
  const q = personaeQuery.trim().toLowerCase();
  return !q || [p.name, p.subtitle, p.faction].some((v) => (v || "").toLowerCase().includes(q));
}

function personaeCollection(people) {
  const grid = (items) => el("div", { class: personaeView === "list" ? "persona-list" : "tile-grid" }, items.map(personaCard));
  if (!personaeByFaction) return grid(people);
  const groups = new Map();
  for (const p of people) {
    const key = p.faction || NO_FACTION;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }
  const keys = [...groups.keys()].sort((a, b) => (a === NO_FACTION) - (b === NO_FACTION) || a.localeCompare(b, "de"));
  return el("div", {}, keys.map((k) => el("div", { class: "persona-group" }, [
    el("div", { class: "persona-group-title" }, [k, el("span", { class: "muted" }, ` (${groups.get(k).length})`)]),
    grid(groups.get(k)),
  ])));
}

function segmented(label, options, value, onChange) {
  return el("div", { class: "seg-group", role: "group", "aria-label": label }, options.map(([v, text]) => {
    const btn = el("button", { type: "button", class: "seg-btn", "aria-pressed": String(v === value) }, text);
    btn.addEventListener("click", () => { onChange(v); renderContent(); });
    return btn;
  }));
}

function renderPersonae() {
  const almanac = el("button", { type: "button", class: "almanac-btn" }, "📖 Almanach öffnen");
  almanac.addEventListener("click", () => openInAlmanac("Reiter", "Dramatis Personae"));
  if (AS_PLAYER && personaeFilter === "hidden") personaeFilter = "all";

  const search = el("input", { type: "search", id: "personaeSearch", placeholder: "Name, Fraktion …", value: personaeQuery, "aria-label": "Personen durchsuchen" });
  search.addEventListener("input", () => {
    personaeQuery = search.value;
    const pos = search.selectionStart;
    renderContent();
    const fresh = document.getElementById("personaeSearch");
    fresh.focus();
    fresh.setSelectionRange(pos, pos);
  });
  const factionSwitch = el("button", { type: "button", class: "filter-switch" + (personaeByFaction ? " on" : ""), role: "switch", "aria-checked": String(personaeByFaction) }, [
    el("span", { class: "filter-switch-track", "aria-hidden": "true" }, [el("span", { class: "filter-switch-thumb" })]),
    "Nach Fraktion",
  ]);
  factionSwitch.addEventListener("click", () => { personaeByFaction = !personaeByFaction; renderContent(); });
  const filters = [["all", "Alle"], ["important", "★ Wichtige"]];
  if (!AS_PLAYER) filters.push(["hidden", "Verborgene"]);
  const tools = el("div", { class: "search-bar personae-tools" }, [
    search,
    segmented("Filter", filters, personaeFilter, (v) => { personaeFilter = v; }),
    factionSwitch,
    segmented("Ansicht", [["tiles", "Kacheln"], ["list", "Liste"]], personaeView, (v) => { personaeView = v; }),
  ]);

  const block = (key, title, type) => {
    const all = PERSONAE.filter((p) => p.type === type && (!p.hidden || !AS_PLAYER));
    const shown = all.filter(personaeMatches).sort((a, b) => (!!b.important - !!a.important) || a.name.localeCompare(b.name, "de"));
    const count = shown.length === all.length ? `${all.length}` : `${shown.length} von ${all.length}`;
    const body = shown.length
      ? personaeCollection(shown)
      : el("p", { class: "persona-empty" }, personaeQuery.trim() ? `Keine Treffer für „${personaeQuery.trim()}“.` : "Keine Einträge für diesen Filter.");
    return section(key, [el("div", { class: "panel" }, [el("div", { class: "panel-title flex" }, [el("span", {}, title), el("small", { class: "panel-count" }, count)]), body])]);
  };
  return el("div", {}, [
    el("div", { class: "almanac-bar" }, [el("small", { class: "muted" }, "Freigegebene Personen und Wesen. Notizen der Gruppe im Almanach."), almanac]),
    tools,
    block("dramatis", "Dramatis Personae", 0),
    block("bestiary", "Bestiarium", 1),
  ]);
}

const RENDERERS = {
  cover: renderCover,
  main: renderMain,
  skills: renderSkills,
  combat: renderCombat,
  magic: renderMagic,
  religion: renderReligion,
  inventory: renderInventory,
  status: renderStatus,
  notes: renderNotes,
  companions: renderCompanions,
  quests: renderQuests,
  personae: renderPersonae,
  steigerungsplaner: renderPlanner,
};

// #107/#116: Eingeschränkte Ansicht (Foundry LIMITED) wie im Systembogen: Bild, Name, Spezies und die freigegebenen Bereiche
// Persönliche Daten, Hintergrundgeschichte bzw. Beschreibung und Notizen (LIMITED_SHARE, Schalter unter Notizen).
function renderLimited() {
  const panels = NOTES_SECTIONS.filter((n) => SHARE_KEYS[n.id] && LIMITED_SHARE[n.id]).map((n) => {
    if (n.id === "details") {
      return el("div", { class: "panel" }, [el("div", { class: "panel-title" }, n.label),
        el("div", { class: "details-grid" }, APPEARANCE.filter((a) => a.v).map((a) => el("div", { class: "details-field" }, [el("span", { class: "k" }, a.k), el("span", {}, a.v)])))]);
    }
    const text = el("div", { class: "notes-text" }, []);
    n.get().split(/\n\n+/).forEach((para) => text.appendChild(el("p", {}, para)));
    const title = el("div", { class: "panel-title" + (n.id === "notes" ? " flex" : "") }, [el("span", {}, n.label)]);
    // Notizen dürfen im System auch ohne Besitzrecht bearbeitet werden (editKeepField, gespeichert über die SL).
    if (n.id === "notes") {
      const edit = el("button", { type: "button", class: "foreign-notes" }, "✎ Bearbeiten");
      edit.addEventListener("click", () => flashNotice("Foundry: Editor des Systems, gespeichert über die Spielleitung"));
      title.appendChild(edit);
    }
    return el("div", { class: "panel notes-text" }, [title, text]);
  });
  const img = el("div", { class: "limited-img", role: "img", "aria-label": CHARACTER_NAME });
  img.style.backgroundImage = `url('${PORTRAIT_IMG.img}')`;
  img.style.backgroundSize = PORTRAIT_IMG.size;
  img.style.backgroundPosition = PORTRAIT_IMG.pos;
  return el("div", { class: "limited-view" }, [
    img,
    el("h1", {}, CHARACTER_NAME),
    ...(IDENTITY.species?.name ? [el("p", { class: "muted" }, IDENTITY.species.name)] : []),
    ...panels,
  ]);
}

// Schaltet die Berechtigungsstufe um: Klassen am Bogen (CSS blendet Bedienelemente aus), Modus auf Spielen,
// Hinweisleiste für Beobachter, Notiz-Unterreiter neu.
function applyPermission() {
  const sheet = document.querySelector(".sheet");
  sheet.classList.toggle("perm-observer", PERM === "observer");
  sheet.classList.toggle("perm-limited", PERM === "limited");
  document.getElementById("permNotice").hidden = !(PERM === "observer" && PERM_NOTICE);
  if (PERM !== "owner") setMode("play");
  if (SECTION_TABS.notes && !permNoteVisible(currentSection.notes)) currentSection.notes = SECTION_TABS.notes.find(([id]) => permNoteVisible(id))[0];
  renderHeader();
  renderSubNav();
  renderContent();
}

function initPermission() {
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.('fieldset[data-group="perm"] button[data-v], fieldset[data-group="permnotice"] button[data-v]');
    if (!b) return;
    const group = b.closest("fieldset").dataset.group;
    if (group === "perm") PERM = b.dataset.v;
    else PERM_NOTICE = b.dataset.v === "on";
    b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    applyPermission();
  });
}

function renderContent() {
  const restoreFocus = rememberFocus();
  const content = document.getElementById("content");
  // Im schmalen Fenster steckt #coverSidebar im Inhalt (renderCoverSidebar()) — vor dem Leeren an ihren Platz zurück.
  const sidebar = document.getElementById("coverSidebar");
  if (content.contains(sidebar)) document.getElementById("attrOverlay").before(sidebar);
  content.innerHTML = "";
  if (PERM === "limited") {
    content.appendChild(renderLimited());
    restoreFocus();
    return;
  }
  content.appendChild(RENDERERS[currentTab]());
  // Porträt+Werte+Status leben nur auf dem Titelblatt in #coverSidebar (siehe renderCoverSidebar()) — beim
  // Verlassen des Tabs holt leaveCoverSidebar() das Porträt zurück in die Kopfzeile.
  if (currentTab === "cover") renderCoverSidebar();
  else leaveCoverSidebar();
  restoreFocus();
}

// Tastaturfokus über ein Neu-Rendern retten (UI/UX-Review 2026-09-25, Punkt 4): Knöpfe mit data-fkey (Stepper,
// Schicksalspunkte, Favoritensterne) werden nach dem Neuaufbau über Schlüssel + Position wiedergefunden — sonst
// landet der Fokus nach jedem +/− wieder am Seitenanfang.
function rememberFocus() {
  const active = document.activeElement;
  const key = active?.dataset?.fkey;
  if (!key) return () => flashChanged();
  pendingFlash = key;
  const sel = `[data-fkey="${CSS.escape(key)}"]`;
  const idx = [...document.querySelectorAll(sel)].indexOf(active);
  return () => {
    if (document.activeElement?.dataset?.fkey !== key) document.querySelectorAll(sel)[idx]?.focus();
    flashChanged();
  };
}

// Kurzes Aufleuchten der geänderten Zeile/des geänderten Werts nach einer Änderung (UI/UX-Review 2026-09-25,
// Punkt 9). pendingFlash setzt rememberFocus() (Knöpfe mit data-fkey) bzw. makeEditable() beim Übernehmen;
// renderHeader() und renderContent() laufen oft direkt nacheinander, deshalb wird der Schlüssel erst im nächsten
// Tick gelöscht.
let pendingFlash = null;
function flashChanged() {
  if (!pendingFlash) return;
  const key = pendingFlash;
  document.querySelectorAll(`[data-fkey="${CSS.escape(key)}"]`).forEach((node) => {
    const target = node.closest(".list-row, .row, .orb, .fate-points, .companion-loyalty-row") || node;
    target.classList.remove("just-changed");
    void target.offsetWidth;
    target.classList.add("just-changed");
  });
  setTimeout(() => { if (pendingFlash === key) pendingFlash = null; }, 0);
}

// Befüllt #attrOverlay (siehe index.html) mit denselben Werten wie buildAttrTiles(), nur kompakter
// (.attr-die-mini) — auf jedem Tab sichtbar; auf dem Eigenschaften-Tab nur im Spielmodus, beim Bearbeiten und
// Steigern stehen dort die vollen Kacheln (Issue #85, 2026-11-15; vorher fehlte die Leiste dort ganz). Auf dem Titelblatt bekommt #attrOverlay über
// [data-tab="cover"] #attrOverlay{grid-area:attrbar} (style.css) eine eigene Grid-Zeile zwischen Kopf und
// Tab-Titel, sonst würde es dort in die Grid-Spalte von #coverSidebar rutschen.
function renderAttrOverlay() {
  const host = document.getElementById("attrOverlay");
  if (!host) return;
  const show = currentTab !== "main" || sheetMode() === "play";
  host.classList.toggle("show", show);
  host.innerHTML = "";
  if (!show) return;
  ATTRS.forEach((a) => {
    const value = a.initial + a.adv + a.mod;
    // Kürzel im Würfel über dem Wert (Issue #71, Variante B, Nutzerentscheidung 2026-10-31).
    const key = el("span", { class: "attr-mini-key", "aria-hidden": "true" }, a.k);
    // Würfel-Icon als echtes Kind-Element (.attr-die-mini-face), nicht als eigener Hintergrund von
    // .attr-die-mini — siehe Kommentar bei .attr-die-mini in style.css (Hover-Zoom-Bug mit der Wachssiegel-
    // Fassung, Nutzer-Feedback 2026-09-15 dritte Runde).
    const face = el("span", { class: "attr-die-mini-face", style: dieBg(a.die) }, [key, el("span", {}, String(value))]);
    const die = makeRollable(el("span", { class: "attr-die-mini" }, [face]), `Probe auf ${ATTR_LABELS[a.k]} (${value}) würfeln`);
    host.appendChild(die);
  });
}

function initThemeToggle() {
  const sheet = document.querySelector(".sheet");
  const btn = document.getElementById("themeToggle");
  btn.addEventListener("click", () => {
    const dark = sheet.getAttribute("data-theme") === "dark";
    sheet.setAttribute("data-theme", dark ? "light" : "dark");
    btn.textContent = dark ? "Dunkles Thema" : "Helles Thema";
  });
}

// Drei Modi (Issue #34, Festlegung 2026-10-20): "play" Spielen (nur Spielwerte, LeP/Zustände/Anzahl bleiben änderbar),
// "advance" Steigern (nur AP-gekoppelte +/−, Neues lernen und Entfernen mit Erstattung — .adv-only), "edit" Bearbeiten
// (zusätzlich direkte Änderungen ohne AP — .edit-only, makeEditable). Im Modul: Schloss des Systems zu = Spielen, offen
// = Steigern/Bearbeiten, Unterschied als Actor-Flag. Umschalten über das Schloss in der Plakette (Auswahl) oder die
// Werkzeugleiste. PLAYERS_MAY_EDIT bildet die Welt-Einstellung „Spieler dürfen bearbeiten“ nach (Testschalter).
const MODE_INFO = {
  play: { glyph: "🔒", label: "Spielen", hint: "Würfeln, LeP und Zustände — nichts versehentlich ändern" },
  advance: { glyph: "⬆", label: "Steigern", hint: "Werte mit AP steigern oder zurücknehmen" },
  edit: { glyph: "✎", label: "Bearbeiten", hint: "Alles frei ändern, ohne AP" },
};
let PLAYERS_MAY_EDIT = true;
let AS_PLAYER = false;
// #107: Berechtigungsstufe des Betrachters (Foundry: OWNER / OBSERVER / LIMITED) und Option „Hinweisleiste Beobachter“.
// Entscheidungen 2026-11-24: Beobachter sieht den vollen Bogen schreibgeschützt und darf würfeln, Hintergrundgeschichte,
// Private und SL-Notizen sind verborgen; Eingeschränkt zeigt seit #116 Bild, Name, Spezies und die
// freigegebenen Bereiche wie im Systembogen.
let PERM = "owner";
let PERM_NOTICE = true;
const PERM_HIDDEN_NOTES = { owner: [], observer: ["biography", "ownernotes", "gmnotes"], limited: ["biography", "ownernotes", "gmnotes"] };
const permNoteVisible = (id) => !PERM_HIDDEN_NOTES[PERM].includes(id) && !(id === "gmnotes" && AS_PLAYER);

function sheetMode() {
  return document.querySelector(".sheet").getAttribute("data-mode");
}

function canEdit() {
  return PERM === "owner" && (PLAYERS_MAY_EDIT || !AS_PLAYER);
}

function setMode(mode) {
  if (PERM !== "owner" && mode !== "play") mode = "play";
  if (mode === "edit" && !canEdit()) return flashNotice("Bearbeiten ist in dieser Welt der Spielleitung vorbehalten");
  document.querySelector(".sheet").setAttribute("data-mode", mode);
  document.querySelectorAll("#modeSwitch button").forEach((b) => {
    b.classList.toggle("active", b.dataset.mode === mode);
    b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
  });
  const lock = document.getElementById("modeLockBtn");
  lock.textContent = MODE_INFO[mode].glyph;
  lock.title = `Modus: ${MODE_INFO[mode].label} — wechseln`;
  // Mehrere Editierbarkeiten hängen vom Modus ab (Name in der Kopfzeile, Mod/Zukauf/Trefferzone/Löschen im
  // Content-Bereich) und müssen beim Umschalten sofort neu gerendert werden, nicht erst beim nächsten Klick.
  renderHeader();
  renderContent();  renderAttrOverlay();
}

function initGodVariant() {
  document.addEventListener("click", (e) => {
    const g = e.target.closest?.('fieldset[data-group="groupschips"] button[data-v]');
    if (g) {
      const [current, max] = g.dataset.v.split("/").map(Number);
      GROUP_SCHIPS = { current, max };
      g.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === g)));
      renderHeader();
      renderContent();
      return;
    }
    const b = e.target.closest?.('fieldset[data-group="godschips"] button[data-v]');
    if (!b) return;
    GOD_COUNT = Number(b.dataset.v) || 0;
    b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    closeGodOverview();
    renderHeader();
    renderContent();
  });
}

function initModeSwitch() {
  document.getElementById("modeSwitch").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-mode]");
    if (btn) setMode(btn.dataset.mode);
  });
  // Schloss in der Plakette: kleine Auswahl wie das Fenstermenü „⋮“.
  const lock = document.getElementById("modeLockBtn");
  lock.addEventListener("click", (ev) => {
    ev.stopPropagation();
    document.querySelector(".fwc-menu")?.remove();
    const items = Object.entries(MODE_INFO).map(([mode, info]) => {
      const locked = mode === "edit" && !canEdit();
      const b = el("button", { type: "button", role: "menuitemradio", "aria-checked": String(sheetMode() === mode), class: "fwc-mode" + (sheetMode() === mode ? " active" : ""), title: locked ? "Nur die Spielleitung darf bearbeiten (Welt-Einstellung)" : info.hint }, [
        el("span", { class: "fwc-mode-glyph", "aria-hidden": "true" }, info.glyph),
        el("span", { class: "fwc-mode-text" }, [el("strong", {}, info.label), el("small", {}, locked ? "nur Spielleitung" : info.hint)]),
      ]);
      if (locked) b.disabled = true;
      b.addEventListener("click", () => { menu.remove(); setMode(mode); });
      return b;
    });
    const menu = el("div", { class: "fwc-menu fwc-mode-menu", role: "menu", "aria-label": "Modus des Bogens" }, items);
    lock.closest(".fake-window-chrome").appendChild(menu);
    setTimeout(() => document.addEventListener("click", () => menu.remove(), { once: true }));
  });
  // Testschalter: als Spieler ansehen + Welt-Einstellung „Spieler dürfen bearbeiten“.
  const flag = (id, get, set) => {
    const btn = document.getElementById(id);
    btn.addEventListener("click", () => {
      set(!get());
      btn.classList.toggle("active", get());
      btn.setAttribute("aria-pressed", String(get()));
      if (sheetMode() === "edit" && !canEdit()) setMode("advance");
    });
  };
  flag("asPlayerToggle", () => AS_PLAYER, (v) => { AS_PLAYER = v; });
  flag("playersEditToggle", () => !PLAYERS_MAY_EDIT, (v) => { PLAYERS_MAY_EDIT = !v; });
}

// Fensterrahmen + Titelleiste (GitHub-Issue #22, Nutzer-Entscheidung 2026-10-01): Nachbau des Systemrahmens mit
// breiterem oberem Band (styles/dsa5-helpers-frame.svg, wie im Modul), Knöpfe in einer aufgesetzten Plakette.
// Ziehen an der Plakette und am oberen Rahmenband (der Rand gehört der .sheet: Ereignisziel ist sie selbst, die
// Höhe prüft der Abstand zur Innenkante), Doppelklick minimiert — wie im Modul über Foundrys .window-header.
function initWindowFrame() {
  const sheet = document.querySelector(".sheet");
  const chrome = sheet.querySelector(".fake-window-chrome");
  chrome.querySelector(".fwc-title").textContent = CHARACTER_NAME;
  const onTopBorder = (ev) => ev.target === sheet && ev.clientY < sheet.getBoundingClientRect().top + parseFloat(getComputedStyle(sheet).borderTopWidth);
  const isHandle = (ev) => !ev.target.closest("button") && (chrome.contains(ev.target) || onTopBorder(ev));
  let drag = null;
  sheet.addEventListener("pointerdown", (ev) => {
    if (ev.button !== 0 || !isHandle(ev)) return;
    const [x, y] = (sheet.style.translate || "0px 0px").split(" ").map(parseFloat);
    drag = { sx: ev.clientX, sy: ev.clientY, x: x || 0, y: y || 0 };
    ev.preventDefault();
  });
  document.addEventListener("pointermove", (ev) => {
    if (drag) sheet.style.translate = `${drag.x + ev.clientX - drag.sx}px ${drag.y + ev.clientY - drag.sy}px`;
  });
  document.addEventListener("pointerup", () => { drag = null; });
  sheet.addEventListener("dblclick", (ev) => {
    if (isHandle(ev)) sheet.classList.toggle("minimized");
  });
}

// Fenstermenü „⋮“ (GitHub-Issue #21, Variante A): wie im Modul (_getHeaderControls) ein Eintrag, der den Reiter
// Gefährten für diesen Helden aus-/einblendet — im Modul als Actor-Flag hideCompanionTab gespeichert.
let companionTabHidden = false;

function initWindowMenu() {
  const btn = document.getElementById("windowMenuBtn");
  btn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    document.querySelector(".fwc-menu")?.remove();
    const item = el("button", { type: "button" }, companionTabHidden ? "🐾 Reiter Gefährten einblenden" : "🚫 Reiter Gefährten ausblenden");
    const menu = el("div", { class: "fwc-menu", role: "menu" }, [item]);
    item.addEventListener("click", () => {
      menu.remove();
      companionTabHidden = !companionTabHidden;
      if (companionTabHidden && currentTab === "companions") setTab("cover");
      else renderRail();
    });
    btn.closest(".fake-window-chrome").appendChild(menu);
    setTimeout(() => document.addEventListener("click", () => menu.remove(), { once: true }));
  });
}

// Testschalter "Nur LeP" (#onlyLepToggle in index.html) — siehe ONLY_LEP/resourceGroup()-Kommentar.
function initOnlyLepToggle() {
  const btn = document.getElementById("onlyLepToggle");
  btn.addEventListener("click", () => {
    ONLY_LEP = !ONLY_LEP;
    btn.classList.toggle("active", ONLY_LEP);
    btn.setAttribute("aria-pressed", String(ONLY_LEP));
    renderHeader();
    renderContent();
  });
}

// Issue #36: Testschalter Trefferzonen-Regel / ein Rüstungsteil (index.html).
function initArmorToggles() {
  const flag = (id, get, set) => {
    const btn = document.getElementById(id);
    btn.addEventListener("click", () => {
      set(!get());
      btn.classList.toggle("active", get());
      btn.setAttribute("aria-pressed", String(get()));
      renderContent();
    });
  };
  flag("armorOneToggle", () => ARMOR_ONE, (v) => { ARMOR_ONE = v; });
}

// #54: Testschalter „Als Schatz“ — Akteur im Händler-/Schatzmodus des Systems; der Bogen zeigt nur einen Hinweis.
function initMerchantToggle() {
  const btn = document.getElementById("merchantModeToggle");
  btn.addEventListener("click", () => {
    const on = btn.getAttribute("aria-pressed") !== "true";
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", String(on));
    document.getElementById("merchantNotice").hidden = !on;
  });
}

// Knopf „Geldbörse“ im Geld-Panel (#104): öffnet das Fenster; zeigt, wie viele weitere Währungen es gibt (die Münzen selbst
// stehen nur noch als die vier Zahlungsmittel im Panel, sonst bricht die Zeile um und schiebt das Gewicht-Panel schief).
function walletOpenButton() {
  const extra = EXTRA_CURRENCIES.length;
  const btn = el("button", { type: "button", class: "wallet-open", title: "Geldbörse öffnen" }, ["Geldbörse", extra ? el("small", {}, ` +${extra} weitere`) : null]);
  btn.addEventListener("click", () => window.dsa5hWallet?.open());
  return btn;
}

// Testschalter „Weitere Währungen“ (#104): schaltet die Beispieldaten zwischen 0, 2 und 5 weiteren Währungen um.
function initExtraCurrencyToggle() {
  const btn = document.getElementById("extraCurrencyToggle");
  btn.addEventListener("click", () => {
    const next = { 0: 2, 2: 5, 5: 0 }[Number(btn.dataset.count)] ?? 2;
    EXTRA_CURRENCIES.splice(0, EXTRA_CURRENCIES.length, ...EXTRA_CURRENCIES_ALL.slice(0, next).map((c) => ({ ...c })));
    btn.dataset.count = String(next);
    btn.textContent = `Weitere Währungen: ${next} (Test)`;
    renderContent();
    window.dsa5hWallet?.render();
  });
}

// Ziehgriff unten rechts wie am Foundry-Fenster (Nutzerwunsch 2026-09-25): Standardgröße bleibt 770×740 (style.css
// .sheet), der Griff setzt nur width/height inline; Doppelklick stellt die Standardgröße wieder her. Die Breite
// wächst doppelt so schnell wie die Mausbewegung, weil .sheet-wrap Bogen + Rail zentriert (die rechte Kante wandert
// sonst nur um die halbe Strecke mit).
function initSheetResize() {
  const sheet = document.querySelector(".sheet");
  const handle = el("div", { class: "sheet-resize", title: "Größe ändern (Doppelklick: Standardgröße)" });
  sheet.appendChild(handle);
  handle.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    const start = { x: e.clientX, y: e.clientY, w: sheet.offsetWidth, h: sheet.offsetHeight };
    const move = (ev) => {
      sheet.style.width = `${Math.max(420, start.w + 2 * (ev.clientX - start.x))}px`;
      sheet.style.height = `${Math.max(480, start.h + ev.clientY - start.y)}px`;
    };
    const up = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
  });
  handle.addEventListener("dblclick", () => {
    sheet.style.width = "";
    sheet.style.height = "";
  });
}

// Munitionsmenü (renderAmmoCell) schließt sich bei jedem Klick außerhalb, wie ein normales Dropdown.
function initAmmoMenuOutsideClick() {
  const close = () => {
    if (openAmmoWeapon) {
      openAmmoWeapon = null;
      renderContent();
    }
  };
  document.addEventListener("click", close);
  // Das Popover steht fest und wandert beim Bildlauf mit seinem Knopf mit (#74).
  document.addEventListener("scroll", () => document.querySelectorAll(".ammo-menu:popover-open").forEach(placeAmmoMenu), { capture: true, passive: true });
}

function initModalEscape() {
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

// Umschalter Bogenart und Foundry-Generation in der Werkzeugleiste: setzen den URL-Parameter und laden neu, weil
// actor-types.js bzw. DUMMY_V13 beim Laden ausgewertet werden.
function initPageSwitches() {
  const params = new URLSearchParams(location.search);
  document.querySelectorAll("#actorSwitch button, #foundrySwitch button").forEach((b) => {
    const on = (params.get(b.dataset.param) ?? "") === b.dataset.value;
    b.classList.toggle("active", on);
    b.setAttribute("aria-pressed", String(on));
    b.addEventListener("click", () => {
      if (b.dataset.value) params.set(b.dataset.param, b.dataset.value);
      else params.delete(b.dataset.param);
      location.search = params.toString();
    });
  });
}

// NSC-/Kreaturbogen (?actor=nsc|kreatur, actor-types.js): abweichende Reiter einhängen, bevor zum ersten Mal gerendert wird.
ACTOR_TYPE?.setup();
setTab(currentTab);
initHeadBadges();
renderHeader();
initThemeToggle();
initModeSwitch();
initGodVariant();
initPermission();
initPageSwitches();
initOnlyLepToggle();
initArmorToggles();
initMerchantToggle();
initExtraCurrencyToggle();
new ResizeObserver(() => fitName()).observe(document.querySelector(".sheet"));
document.fonts.ready.then(fitName);
initWindowMenu();
initWindowFrame();
initSkillScrollSpy();
initSheetResize();
initNarrowSheet();
initHeaderBgPicker();
initAmmoMenuOutsideClick();
initModalEscape();

// Direktaufruf für Screenshots und Vergleiche (nur Click-Dummy): ?tab=<Reiter-id>&mode=edit&portrait=round
const START_PARAMS = new URLSearchParams(location.search);
if (START_PARAMS.get("portrait") === "round") { PORTRAIT_SHAPE = "round"; renderHeader(); }
if (["advance", "edit"].includes(START_PARAMS.get("mode"))) setMode(START_PARAMS.get("mode"));
if (TABS.some((t) => t.id === START_PARAMS.get("tab"))) setTab(START_PARAMS.get("tab"));
initPreview062();
