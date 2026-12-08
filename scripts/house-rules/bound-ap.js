// Hausregel „Gebundene AP“ (#69, Spielrunde von TWolli, 2026-10-31): AP, die eine Heldin in Begleiter oder Gegenstände
// gesteckt hat, kehren bei deren endgültigem Verlust nicht aufs freie Konto zurück, sondern bleiben als gebundene AP
// ihrer Kategorie erhalten (verfallen nie). Frühestens einen Kalendermonat (Spielzeit) nach dem Verlust darf sie sie in
// neue Begleiter bzw. Gegenstände derselben Kategorie stecken, auf mehrere verteilbar, nicht in schon Vorhandenes.
//
// Ablauf: Verlust eintragen (Kategorie, Name, AP, Datum — Nachtragen mit früherem Datum geht) und gebundene AP
// einsetzen (Betrag, neues Ziel). Spieler stellen einen Antrag (Chatnachricht an die SL mit Freigeben/Ablehnen), die SL
// trägt direkt ein. Erst die Freigabe ändert Konto und AP: Eingesetzte AP gehen zurück aufs freie Konto
// (experience.spent sinkt), die Steigerung bezahlt die Heldin dann wie gewohnt über das System.
// Sonderfertigkeiten, die an einen verlorenen Gegenstand gebunden waren, entfernt die SL von Hand ohne Erstattung
// (Nutzerentscheidung 2026-12-02); die Chatnachricht zur Freigabe erinnert daran.
//
// Speicher: Actor-Flag boundAP = [{ id, category: 'companion'|'item', name, ap, lostAt, unlockAt, owned: [Namen],
// used: [{ ap, target, at }] }]. Zeiten sind game.time.worldTime; „ein Monat“ = gleicher Tag im nächsten regulären
// Monat des Kalenders (Namenlose Tage zählen nicht als Monat), ohne Kalender 30 Tage.
const MODULE_ID = 'dsa5-helpers';
export const FLAG = 'boundAP';
export const REQUEST_FLAG = 'boundApRequest';
export const CATEGORIES = ['companion', 'item'];
const L = 'DSA5HELPERS.HouseRules.boundAP.';
const DAY = 86400;

// ---------- Reine Rechenfunktionen (getestet ohne Foundry) ----------

export const remaining = entry => Math.max(0, (Number(entry.ap) || 0) - (entry.used ?? []).reduce((sum, use) => sum + (Number(use.ap) || 0), 0));
export const isUnlocked = (entry, now) => now >= (entry.unlockAt ?? Infinity);

/** Stand je Kategorie: gebunden (Rest), davon einsetzbar, nächster Freigabetermin. */
export function summary(entries = [], now = 0) {
  return Object.fromEntries(CATEGORIES.map(category => {
    const own = entries.filter(entry => entry.category === category && remaining(entry) > 0);
    const locked = own.filter(entry => !isUnlocked(entry, now));
    return [category, {
      bound: own.reduce((sum, entry) => sum + remaining(entry), 0),
      available: own.filter(entry => isUnlocked(entry, now)).reduce((sum, entry) => sum + remaining(entry), 0),
      nextUnlock: locked.length ? Math.min(...locked.map(entry => entry.unlockAt)) : null,
    }];
  }));
}

/** Verteilt einen Betrag auf die freigegebenen Verluste einer Kategorie, älteste zuerst; null, wenn er nicht reicht. */
export function allocate(entries, category, ap, now) {
  let rest = Number(ap) || 0;
  if (rest <= 0) return null;
  const out = [];
  for (const entry of [...entries].filter(e => e.category === category && isUnlocked(e, now)).sort((a, b) => a.lostAt - b.lostAt)) {
    const take = Math.min(rest, remaining(entry));
    if (take > 0) { out.push({ id: entry.id, ap: take }); rest -= take; }
    if (!rest) return out;
  }
  return null;
}

/** AP, die in der Loyalität eines Begleiters stecken: Steigerungskosten B von 0 bis zum Wert. */
export function loyaltyCost(value, costsB = []) {
  let sum = 0;
  for (let i = 0; i < (Number(value) || 0); i++) sum += Number(costsB[i]) || 0;
  return sum;
}

// Kein Monat im Sinn der Regel: Schalttage (intercalary) und Abschnitte unter einer Woche — der DSA-Kalender des Systems
// führt die Namenlosen Tage als 13. „Monat“ mit 5 Tagen, ohne Kennzeichen (geprüft live 2026-12-08).
const isRegularMonth = m => !m.intercalary && m.days >= 7;

/** Gleicher Tag im nächsten regulären Monat (Namenlose Tage übersprungen); ohne Kalender +30 Tage. */
export function addMonth(calendar, time) {
  const months = calendar?.months?.values;
  if (!months?.length || typeof calendar.timeToComponents !== 'function') return time + 30 * DAY;
  const c = calendar.timeToComponents(time);
  let month = c.month;
  let year = c.year;
  do {
    month += 1;
    if (month >= months.length) { month = 0; year += 1; }
  } while (!isRegularMonth(months[month]) && month !== c.month);
  const days = m => (c.leapYear ? (m.leapDays ?? m.days) : m.days);
  const dayOfMonth = Math.min(c.dayOfMonth, days(months[month]) - 1);
  const day = months.slice(0, month).reduce((sum, m) => sum + days(m), 0) + dayOfMonth;
  return calendar.componentsToTime({ year, day, hour: c.hour, minute: c.minute, second: c.second });
}

// Monats- und Jahresnamen übersetzt der Kalender des Systems selbst (DSAWorldCalendar.translate: „July“ → „Praios“).
const translate = (calendar, key) => (typeof calendar?.translate === 'function' ? calendar.translate(key) : game.i18n.localize(key));

/** Aventurisches Datum wie im System („15. Boron 1047 BF“); ohne Kalender der Tag als Zahl. */
export function formatDate(time, calendar = game.time?.calendar) {
  try {
    const c = calendar.timeToComponents(time);
    const month = calendar.months?.values?.[c.month];
    const name = month ? translate(calendar, month.name) : String(c.month + 1);
    const suffix = translate(calendar, CONFIG.time?.worldCalendarConfig?.years?.yearSuffix ?? '');
    return [`${c.dayOfMonth + 1}.`, name, c.year, suffix].filter(part => part !== '' && part !== undefined).join(' ');
  } catch {
    return String(Math.floor(time / DAY) + 1);
  }
}

// ---------- Daten am Akteur ----------

export const entriesOf = actor => foundry.utils.deepClone(actor?.getFlag?.(MODULE_ID, FLAG) ?? []);

/** Stand für den Modul-Bogen (Erfahrung): gebunden/einsetzbar je Kategorie. */
export function sheetData(actor) {
  const sum = summary(entriesOf(actor), game.time.worldTime);
  return { companion: sum.companion, item: sum.item, any: sum.companion.bound + sum.item.bound > 0 };
}

/** Begleiter der Heldin mit vorgeschlagenem AP-Betrag aus ihrer Loyalität (Talent mit flags.dsa5.loyaltyOwner). */
function companionsOf(actor) {
  const costs = game.dsa5?.config?.advancementCosts?.B ?? [];
  return Object.values(actor.system?.companions ?? {}).map(link => {
    let companion = null;
    try { companion = link?.uuid ? fromUuidSync(link.uuid) : null; } catch { /* Begleiter gelöscht */ }
    const loyalty = companion?.items?.find(item => item.type === 'skill' && item.getFlag?.('dsa5', 'loyaltyOwner') === actor.uuid);
    return { name: companion?.name ?? link?.name ?? '', ap: loyalty ? loyaltyCost(loyalty.system?.talentValue?.value, costs) : 0 };
  }).filter(c => c.name);
}

// ---------- Anwenden (nur SL) ----------

const esc = text => foundry.utils.escapeHTML(String(text ?? ''));
const catLabel = category => game.i18n.localize(L + 'Category.' + category);

async function chat(actor, html, whisper) {
  await ChatMessage.create({ content: `<div class="dsa5h-bound-card">${html}</div>`, speaker: ChatMessage.getSpeaker({ actor }), ...(whisper ? { whisper } : {}) });
}

async function applyLoss(actor, data) {
  const entry = { id: foundry.utils.randomID(), category: data.category, name: data.name, ap: Number(data.ap) || 0, lostAt: data.lostAt, unlockAt: addMonth(game.time.calendar, data.lostAt), owned: data.owned ?? [], used: [] };
  await actor.setFlag(MODULE_ID, FLAG, [...entriesOf(actor), entry]);
  const text = game.i18n.format(L + 'Chat.Loss', { name: actor.name, what: entry.name, category: catLabel(entry.category), ap: entry.ap, date: formatDate(entry.lostAt), unlock: formatDate(entry.unlockAt) });
  await chat(actor, `<p>${esc(text)}</p>${entry.category === 'item' ? `<p class="dsa5h-bound-note">${esc(game.i18n.localize(L + 'Chat.RemoveAbilities'))}</p>` : ''}`);
}

async function applyUse(actor, data) {
  const entries = entriesOf(actor);
  const plan = allocate(entries, data.category, data.ap, game.time.worldTime);
  if (!plan) return ui.notifications.warn(L + 'NotEnough', { localize: true });
  const at = game.time.worldTime;
  for (const part of plan) entries.find(e => e.id === part.id).used.push({ ap: part.ap, target: data.target, at });
  const spent = Number(actor.system.details?.experience?.spent) || 0;
  await actor.update({ 'system.details.experience.spent': Math.max(0, spent - Number(data.ap)), [`flags.${MODULE_ID}.${FLAG}`]: entries });
  await chat(actor, `<p>${esc(game.i18n.format(L + 'Chat.Use', { name: actor.name, ap: data.ap, category: catLabel(data.category), target: data.target }))}</p>`);
}

/** SL wendet direkt an, Spieler schicken einen Antrag an die SL. */
async function submit(actor, kind, data) {
  if (game.user.isGM) return kind === 'loss' ? applyLoss(actor, data) : applyUse(actor, data);
  if (!game.users.activeGM) return ui.notifications.warn(L + 'NoGM', { localize: true });
  const what = kind === 'loss'
    ? game.i18n.format(L + 'Request.Loss', { what: data.name, category: catLabel(data.category), ap: data.ap, date: formatDate(data.lostAt) })
    : game.i18n.format(L + 'Request.Use', { ap: data.ap, category: catLabel(data.category), target: data.target });
  const gms = ChatMessage.getWhisperRecipients('GM').map(user => user.id);
  await ChatMessage.create({
    content: `<div class="dsa5h-request-card"><p><b>${esc(actor.name)}</b> ${esc(what)}</p><p class="dsa5h-request-status" data-dsa5h-request-status></p><div class="dsa5h-request-actions" data-dsa5h-request-actions><button type="button" data-dsa5h-bound="approve">${esc(game.i18n.localize(L + 'Request.Approve'))}</button><button type="button" data-dsa5h-bound="decline">${esc(game.i18n.localize(L + 'Request.Decline'))}</button></div></div>`,
    speaker: ChatMessage.getSpeaker({ actor }),
    whisper: [...new Set([...gms, game.user.id])],
    flags: { [MODULE_ID]: { [REQUEST_FLAG]: { actor: actor.uuid, kind, data, status: 'open' } } },
  });
  ui.notifications.info(L + 'Request.Sent', { localize: true });
}

async function answerRequest(message, approve) {
  const request = message?.getFlag(MODULE_ID, REQUEST_FLAG);
  if (!game.user.isGM || request?.status !== 'open') return;
  await message.update({ [`flags.${MODULE_ID}.${REQUEST_FLAG}.status`]: approve ? 'approved' : 'declined' });
  if (!approve) return;
  const actor = await fromUuid(request.actor);
  if (actor) await (request.kind === 'loss' ? applyLoss(actor, request.data) : applyUse(actor, request.data));
}

function decorate(message, html) {
  const request = message.getFlag?.(MODULE_ID, REQUEST_FLAG);
  const root = html instanceof HTMLElement ? html : html?.[0];
  if (!request || !root) return;
  const actions = root.querySelector('[data-dsa5h-request-actions]');
  if (actions) actions.hidden = request.status !== 'open' || !game.user.isGM;
  const status = root.querySelector('[data-dsa5h-request-status]');
  if (status) status.textContent = game.i18n.localize(L + 'Request.Status.' + request.status);
  root.querySelectorAll('[data-dsa5h-bound]').forEach(button => button.addEventListener('click', event => {
    event.preventDefault();
    answerRequest(message, button.dataset.dsa5hBound === 'approve');
  }));
}

// ---------- Dialoge ----------

async function prompt(title, content, okLabel, read) {
  try {
    return await foundry.applications.api.DialogV2.prompt({ window: { title }, content, ok: { label: okLabel, callback: (_e, button) => read(button.form) }, rejectClose: false });
  } catch { return null; }
}

/** Verlust eintragen: Kategorie, Name (Begleiter zur Auswahl), AP (bei Begleitern aus der Loyalität vorgeschlagen), Datum. */
export async function recordLoss(actor) {
  const calendar = game.time.calendar;
  const now = calendar.timeToComponents(game.time.worldTime);
  const companions = companionsOf(actor);
  const months = (calendar.months?.values ?? []).map((m, i) => `<option value="${i}" ${i === now.month ? 'selected' : ''}>${esc(translate(calendar, m.name))}</option>`).join('');
  const content = `<div class="dsa5h-bound-form">
    <label><span>${esc(game.i18n.localize(L + 'Field.Category'))}</span><select name="category">${CATEGORIES.map(c => `<option value="${c}">${esc(catLabel(c))}</option>`).join('')}</select></label>
    <label><span>${esc(game.i18n.localize(L + 'Field.Name'))}</span><input type="text" name="name" list="dsa5h-bound-companions" required></label>
    <datalist id="dsa5h-bound-companions">${companions.map(c => `<option value="${esc(c.name)}">${esc(game.i18n.format(L + 'Field.Suggest', { ap: c.ap }))}</option>`).join('')}</datalist>
    <label><span>${esc(game.i18n.localize(L + 'Field.AP'))}</span><input type="number" name="ap" min="1" step="1" required></label>
    <fieldset><legend>${esc(game.i18n.localize(L + 'Field.Date'))}</legend>
      <input type="number" name="day" min="1" max="30" value="${now.dayOfMonth + 1}" aria-label="${esc(game.i18n.localize(L + 'Field.Day'))}">
      <select name="month" aria-label="${esc(game.i18n.localize(L + 'Field.Month'))}">${months}</select>
      <input type="number" name="year" value="${now.year}" aria-label="${esc(game.i18n.localize(L + 'Field.Year'))}"></fieldset>
    <p class="dsa5h-bound-note">${esc(game.i18n.localize(L + 'LossHint'))}</p></div>`;
  const data = await prompt(L + 'Record', content, L + (game.user.isGM ? 'Save' : 'Request.Send'), form => {
    const e = form.elements;
    const month = Number(e.month.value) || 0;
    const day = (calendar.months?.values ?? []).slice(0, month).reduce((sum, m) => sum + m.days, 0) + Math.max(0, (Number(e.day.value) || 1) - 1);
    const lostAt = typeof calendar.componentsToTime === 'function' ? calendar.componentsToTime({ year: Number(e.year.value) || 0, day }) : game.time.worldTime;
    const name = e.name.value.trim();
    const category = e.category.value;
    // Zum Verlustzeitpunkt vorhandene Begleiter: auf sie darf nichts übertragen werden.
    const owned = category === 'companion' ? companions.map(c => c.name).filter(n => n !== name) : [];
    return { category, name, ap: Math.max(0, Math.floor(Number(e.ap.value) || 0)), lostAt, owned };
  });
  if (!data?.name || !data.ap) return;
  await submit(actor, 'loss', data);
}

/** Gebundene AP einsetzen: Kategorie mit freigegebenen AP, Betrag, neuer Begleiter bzw. Gegenstand. */
export async function useBound(actor) {
  const entries = entriesOf(actor);
  const sum = summary(entries, game.time.worldTime);
  const open = CATEGORIES.filter(c => sum[c].available > 0);
  if (!open.length) return ui.notifications.info(L + 'NothingAvailable', { localize: true });
  const content = `<div class="dsa5h-bound-form">
    <label><span>${esc(game.i18n.localize(L + 'Field.Category'))}</span><select name="category">${open.map(c => `<option value="${c}">${esc(catLabel(c))} (${esc(game.i18n.format(L + 'AvailableShort', { ap: sum[c].available }))})</option>`).join('')}</select></label>
    <label><span>${esc(game.i18n.localize(L + 'Field.AP'))}</span><input type="number" name="ap" min="1" step="1" required></label>
    <label><span>${esc(game.i18n.localize(L + 'Field.Target'))}</span><input type="text" name="target" required></label>
    <p class="dsa5h-bound-note">${esc(game.i18n.localize(L + 'UseHint'))}</p></div>`;
  const data = await prompt(L + 'Use', content, L + (game.user.isGM ? 'Save' : 'Request.Send'), form => ({
    category: form.elements.category.value, ap: Math.max(0, Math.floor(Number(form.elements.ap.value) || 0)), target: form.elements.target.value.trim(),
  }));
  if (!data?.ap || !data.target) return;
  if (data.ap > sum[data.category].available) return ui.notifications.warn(L + 'NotEnough', { localize: true });
  const owned = entries.filter(e => e.category === data.category).flatMap(e => e.owned ?? []);
  if (owned.some(name => name.toLowerCase() === data.target.toLowerCase())) return ui.notifications.warn(game.i18n.format(L + 'AlreadyOwned', { name: data.target }));
  await submit(actor, 'use', data);
}

/** Übersicht: Stand je Kategorie und Verlauf, Knöpfe zum Eintragen und Einsetzen. */
export async function openBoundAP(actor) {
  if (!actor) return;
  const entries = entriesOf(actor);
  const now = game.time.worldTime;
  const sum = summary(entries, now);
  const cats = CATEGORIES.map(c => `<li><strong>${esc(catLabel(c))}</strong> <span>${esc(game.i18n.format(L + 'SummaryLine', { bound: sum[c].bound, available: sum[c].available }))}</span>${sum[c].nextUnlock !== null ? ` <small>${esc(game.i18n.format(L + 'NextUnlock', { date: formatDate(sum[c].nextUnlock) }))}</small>` : ''}</li>`).join('');
  const history = entries.length ? `<ol class="dsa5h-bound-history">${[...entries].sort((a, b) => b.lostAt - a.lostAt).map(e => `<li>
      <span>${esc(game.i18n.format(L + 'History.Loss', { what: e.name, category: catLabel(e.category), ap: e.ap, date: formatDate(e.lostAt), unlock: formatDate(e.unlockAt) }))}</span>
      ${(e.used ?? []).map(u => `<small>${esc(game.i18n.format(L + 'History.Use', { ap: u.ap, target: u.target, date: formatDate(u.at) }))}</small>`).join('')}</li>`).join('')}</ol>`
    : `<p>${esc(game.i18n.localize(L + 'History.Empty'))}</p>`;
  const editable = actor.isOwner;
  const choice = await foundry.applications.api.DialogV2.wait({
    window: { title: game.i18n.format(L + 'WindowTitle', { name: actor.name }), icon: 'fas fa-link' },
    classes: ['dsa5h-bound-dialog'],
    content: `<div class="dsa5h-rule-dialog"><ul class="dsa5h-bound-summary">${cats}</ul><h3>${esc(game.i18n.localize(L + 'History.Title'))}</h3>${history}</div>`,
    buttons: [
      ...(editable ? [{ action: 'loss', label: L + 'Record', icon: 'fas fa-heart-crack' }, { action: 'use', label: L + 'Use', icon: 'fas fa-arrow-rotate-left', disabled: !(sum.companion.available + sum.item.available) }] : []),
      { action: 'close', label: L + 'Close', default: true },
    ],
    rejectClose: false,
  });
  if (choice === 'loss') await recordLoss(actor);
  if (choice === 'use') await useBound(actor);
}

export function initBoundAP() {
  Hooks.on('renderChatMessageHTML', decorate);
}
