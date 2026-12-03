// Geldbörse (#104) im Click-Dummy: eigenes Fenster statt aufgeblähtem Geld-Panel im Beute-Reiter. In Foundry wird das ein
// ApplicationV2-Fenster des Moduls, geöffnet aus dem Beute-Reiter; hier per Knopf im Geld-Panel (?wallet öffnet direkt,
// ?extra=0|2|5 stellt die Beispieldaten ein).
//
// Datenlage im echten System (DSA5 8.2, gesichtet 2026-11-23): Münzen sind Items vom Typ „money“ am Akteur
// (system.quantity.value = Anzahl, system.price.value = Wert in Silbertalern). Mit system.subcategory == 1 gelten sie als
// weitere Währung: sie zählen nicht in die Zahlungssumme und werden beim Bezahlen nicht angefasst. Entfernen = Item löschen,
// Hinzufügen = Item auf den Bogen ziehen.
//
// Weitere Währungen sind Items, die Spieler oder SL auf den Bogen ziehen; das Modul bringt keine mit (Nutzerentscheidung
// 2026-12-03). Umrechnen = nur anzeigen (Nutzerentscheidung 2026-12-03): je weiterer Währung der Gegenwert aus Menge ×
// system.price.value in Silbertalern; kein Umtauschen, der Bestand bleibt unberührt.
//
// Aufbau „Eine Liste“ (Variante B, Nutzerentscheidung 2026-12-02; Variante A „Zwei Bereiche“ mit Münzkacheln verworfen):
// alle Währungen in einer Liste, eine Trennzeile setzt die Zahlungsmittel ab.
const M = () => window.dsa5hMoney;
const params = new URLSearchParams(location.search);
const state = { confirm: null };
let win = null;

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

const format = (n) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const silverSum = () => M().COINS.reduce((sum, coin) => sum + M().WALLET[coin.field] * coin.inSilver, 0);

function changed() {
  render();
  window.renderContent?.();
}

function numberField(value, label, onChange) {
  const input = el("input", { type: "number", class: "money-change", min: "0", max: "99999", step: "1", value: String(value), "aria-label": label });
  input.addEventListener("change", () => {
    const next = Math.max(0, Math.min(99999, Math.floor(Number(input.value) || 0)));
    onChange(next);
    changed();
  });
  return input;
}

const baseField = (coin) => numberField(M().WALLET[coin.field], coin.name, (v) => { M().WALLET[coin.field] = v; });
const extraField = (currency) => numberField(currency.qty, currency.name, (v) => { currency.qty = v; });

// Entfernen mit Rückfrage an Ort und Stelle (kein zweites Fenster): Knopf → „Entfernen?“ Ja / Nein.
function removeControl(currency) {
  if (state.confirm !== currency.name) {
    return el("button", { type: "button", class: "dsa5h-wallet-remove", "aria-label": `${currency.name} entfernen`, onclick: () => { state.confirm = currency.name; render(); } }, "Entfernen");
  }
  return el("span", { class: "dsa5h-wallet-confirm", role: "group", "aria-label": `${currency.name} entfernen?` }, [
    el("span", {}, "Entfernen?"),
    el("button", { type: "button", class: "dsa5h-wallet-yes", onclick: () => { const list = M().EXTRA; list.splice(list.indexOf(currency), 1); state.confirm = null; changed(); } }, "Ja"),
    el("button", { type: "button", onclick: () => { state.confirm = null; render(); } }, "Nein"),
  ]);
}

const sumLine = () => el("p", { class: "dsa5h-wallet-sum" }, [el("span", {}, "Zahlungsmittel zusammen"), el("b", {}, `${format(silverSum())} Silbertaler`)]);

const extraHint = () => el("p", { class: "dsa5h-wallet-hint" }, "Zählen nicht beim Bezahlen. Neue Währungen als Gegenstand auf den Bogen ziehen (aus der Gegenstandsliste oder einem Kompendium).");

// Gegenwert in Silbertalern, nur Anzeige; ohne Wert am Item keine Zeile.
function worthLine(currency) {
  if (!(currency.inSilver > 0)) return null;
  return el("small", { class: "dsa5h-wallet-worth" }, `≈ ${format(currency.qty * currency.inSilver)} Silbertaler`);
}

function extraRow(currency) {
  return el("li", { class: "dsa5h-wallet-row" }, [
    el("img", { src: M().A.moneyS, alt: "", class: "dsa5h-wallet-img extra" }),
    el("span", { class: "dsa5h-wallet-name" }, [currency.name, worthLine(currency)]),
    extraField(currency),
    removeControl(currency),
  ]);
}

// Eine Liste, Trennzeile zwischen Zahlungsmitteln und weiteren Währungen.
function walletList() {
  return [
    el("ul", { class: "dsa5h-wallet-list" }, [
      el("li", { class: "dsa5h-wallet-divider" }, "Zahlungsmittel"),
      ...M().COINS.map((coin) => el("li", { class: "dsa5h-wallet-row" }, [
        el("img", { src: coin.img, alt: "", class: "dsa5h-wallet-img" }),
        el("span", { class: "dsa5h-wallet-name" }, coin.name),
        baseField(coin),
        el("span", { class: "dsa5h-wallet-fixed" }, "fest"),
      ])),
      el("li", { class: "dsa5h-wallet-divider" }, "Weitere Währungen"),
      ...(M().EXTRA.length ? M().EXTRA.map(extraRow) : [el("li", { class: "dsa5h-wallet-empty" }, "Keine weiteren Währungen.")]),
    ]),
    sumLine(),
    extraHint(),
  ];
}

export function render() {
  if (!win) return;
  win.querySelector(".window-content").replaceChildren(el("div", { class: "dsa5h-wallet" }, walletList()));
}

export function open() {
  win?.remove();
  win = el("section", { class: "ds-window dsa5h-wallet-window", role: "dialog", "aria-label": "Geldbörse" }, [
    el("header", { class: "ds-window-header" }, [
      el("h2", {}, "Geldbörse"),
      el("button", { type: "button", class: "ds-close", "aria-label": "Schließen", onclick: close }, "✕"),
    ]),
    el("div", { class: "window-content" }),
  ]);
  win.setAttribute("data-theme", document.querySelector(".sheet")?.getAttribute("data-theme") || "light");
  win.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  document.body.append(win);
  render();
  win.querySelector("input")?.focus();
}

function close() {
  win?.remove();
  win = null;
  state.confirm = null;
}

if (params.has("extra") && M()) {
  const count = Math.max(0, Math.min(M().ALL.length, Number(params.get("extra")) || 0));
  M().EXTRA.splice(0, M().EXTRA.length, ...M().ALL.slice(0, count).map((c) => ({ ...c })));
  const toggle = document.getElementById("extraCurrencyToggle");
  if (toggle) { toggle.dataset.count = String(count); toggle.textContent = `Weitere Währungen: ${count} (Test)`; }
  window.renderContent?.();
}
document.getElementById("walletBtn")?.addEventListener("click", open);
document.getElementById("themeToggle")?.addEventListener("click", () => setTimeout(() => win?.setAttribute("data-theme", document.querySelector(".sheet").getAttribute("data-theme"))));
if (params.has("wallet")) open();
window.dsa5hWallet = { open, close, render, state };
