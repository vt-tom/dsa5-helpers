// Hausregel „Sitzungs-Schips“ (#70, Spielrunde von TWolli, 2026-10-31): Zu Beginn jeder Sitzung hat jeder Spielerheld
// mindestens einen Schip. Wer noch Schips hat, behält sie und bekommt keinen dazu. Bonus-Schips (SL) zählen zum
// persönlichen Pool, Gruppen-Schips füllen sich nie von selbst auf (SL vergibt sie, z. B. am Abenteuerende).
// Auslöser (Nutzerentscheidung 2026-12-02): beim Einloggen der SL kommt die Frage „Neue Sitzung beginnen?“ mit
// Ja/Später, keine automatische Erkennung des Spieltags. Von Hand: Buchseite und HUD-Reiter (nur SL).
// Obergrenze: system.status.fatePoints.max (Glück/Pech rechnet das System ein); darüber gibt es keinen Bonus-Schip.
// Gruppen-Schips: System-Einstellung dsa5.groupschips als „aktuell/max“, wie im Spielleitermenü des Systems.
const MODULE_ID = 'dsa5-helpers';
const L = 'DSA5HELPERS.HouseRules.sessionSchips.';
let isActive = () => false;

/** Schip-Stand eines Helden für Plan und Dialog. */
export function heroSchips(actor) {
  const fate = actor?.system?.status?.fatePoints ?? {};
  return { id: actor?.id, name: actor?.name ?? '', value: Math.max(0, Number(fate.value) || 0), max: Math.max(0, Number(fate.max) || 0) };
}

/** Sitzungsstart: Wer 0 Schips hat (und eine Obergrenze von mindestens 1), bekommt einen; alle anderen behalten ihren Stand. */
export function sessionPlan(heroes) {
  return heroes.map(hero => ({ ...hero, gain: hero.value < 1 && hero.max >= 1 ? 1 : 0 }));
}

/** „aktuell/max“ der System-Einstellung als Zahlen. */
export function parseGroupSchips(text) {
  const [current, max] = String(text || '0/0').split('/').map(n => Math.max(0, Number(n) || 0));
  return { current: current ?? 0, max: max ?? 0 };
}

/** Spielerhelden der Welt (Typ Held mit Spielerbesitz) — die Vorauswahl des Sitzungsstarts. */
export function playerHeroes() {
  return (game.actors?.contents ?? []).filter(actor => actor.type === 'character' && actor.hasPlayerOwner);
}

const esc = text => foundry.utils.escapeHTML(String(text ?? ''));
const chat = content => ChatMessage.create({ content: `<div class="dsa5h-schip-card">${content}</div>`, speaker: ChatMessage.getSpeaker({ user: game.user }) });

/** Nur SL: Dialog „Neue Sitzung beginnen“ — alle Spielerhelden vorausgewählt, einzelne abwählbar. */
export async function openSessionStart() {
  if (!game.user.isGM) return;
  const plan = sessionPlan(playerHeroes().map(heroSchips));
  if (!plan.length) return ui.notifications.info(L + 'NoHeroes', { localize: true });
  const rows = plan.map(hero => `<li><label><input type="checkbox" name="hero" value="${esc(hero.id)}" checked> <span>${esc(hero.name)}</span></label>
    <small>${esc(game.i18n.format(L + (hero.gain ? 'Gains' : hero.max < 1 ? 'NoMax' : 'Keeps'), { value: hero.value, max: hero.max }))}</small></li>`).join('');
  let ids;
  try {
    ids = await foundry.applications.api.DialogV2.prompt({
      window: { title: L + 'Start', icon: 'fas fa-hourglass-start' },
      content: `<div class="dsa5h-rule-dialog"><p>${esc(game.i18n.localize(L + 'StartIntro'))}</p><ul class="dsa5h-session-list">${rows}</ul></div>`,
      ok: { label: L + 'StartConfirm', callback: (_event, button) => [...button.form.querySelectorAll('input[name="hero"]:checked')].map(input => input.value) },
      rejectClose: false,
    });
  } catch { return; }
  if (!ids) return;
  await startSession(plan.filter(hero => ids.includes(hero.id)));
}

/** Plan anwenden und als Chatnachricht zusammenfassen. */
async function startSession(plan) {
  for (const hero of plan.filter(h => h.gain)) await game.actors.get(hero.id)?.update({ 'system.status.fatePoints.value': hero.value + hero.gain });
  const lines = plan.map(hero => `<li>${esc(game.i18n.format(L + (hero.gain ? 'ChatGains' : 'ChatKeeps'), { name: hero.name, value: hero.value + hero.gain, max: hero.max }))}</li>`).join('');
  await chat(`<h3>${esc(game.i18n.localize(L + 'ChatTitle'))}</h3>${lines ? `<ul>${lines}</ul>` : ''}`);
}

/** Nur SL: ein Bonus-Schip für einen Helden, höchstens bis zur Obergrenze. */
export async function awardBonusSchip(actor) {
  if (!game.user.isGM || !actor) return;
  const hero = heroSchips(actor);
  if (hero.value >= hero.max) return ui.notifications.warn(game.i18n.format(L + 'AtMax', { name: hero.name, max: hero.max }));
  await actor.update({ 'system.status.fatePoints.value': hero.value + 1 });
  await chat(esc(game.i18n.format(L + 'ChatBonus', { name: hero.name, value: hero.value + 1, max: hero.max })));
}

/** Nur SL: ein Gruppen-Schip (z. B. Abenteuerabschluss), höchstens bis zum Höchstwert aus dem Spielleitermenü. */
export async function awardGroupSchip() {
  if (!game.user.isGM) return;
  const { current, max } = parseGroupSchips(game.settings.get('dsa5', 'groupschips'));
  if (current >= max) return ui.notifications.warn(game.i18n.format(L + 'GroupAtMax', { max }));
  await game.settings.set('dsa5', 'groupschips', `${current + 1}/${max}`);
  await chat(esc(game.i18n.format(L + 'ChatGroup', { value: current + 1, max })));
}

/** Frage beim Einloggen der SL (nur die aktive SL, damit mehrere SL nicht doppelt gefragt werden). */
export async function askOnLogin() {
  if (!isActive() || !game.user.isGM || game.users.activeGM?.id !== game.user.id || !playerHeroes().length) return;
  const start = await foundry.applications.api.DialogV2.confirm({
    window: { title: L + 'Start', icon: 'fas fa-hourglass-start' },
    content: `<p class="dsa5h-rule-dialog">${esc(game.i18n.localize(L + 'AskLogin'))}</p>`,
    yes: { label: L + 'AskYes' },
    no: { label: L + 'AskLater' },
    rejectClose: false,
  });
  if (start) await openSessionStart();
}

export function initSessionSchips(active) {
  isActive = active;
  Hooks.once('ready', () => { askOnLogin().catch(error => console.error(`${MODULE_ID} | Sitzungs-Schips`, error)); });
}
