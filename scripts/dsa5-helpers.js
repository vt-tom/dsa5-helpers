import { initSkillSuggestions } from './skill-suggestions/tracking.js';
import { initDetachedRail } from './sheets/detached-rail.js';
import { Dsa5HelpersCharacterSheet as ImportedCharacterSheet, createCharacterSheet } from './sheets/dsa5-helpers-character-sheet.js';
import { Dsa5HelpersCreatureSheet as ImportedCreatureSheet, createCreatureSheet } from './sheets/dsa5-helpers-creature-sheet.js';
import { Dsa5HelpersNpcSheet as ImportedNpcSheet, createNpcSheet } from './sheets/dsa5-helpers-npc-sheet.js';
import { createGroupSheet } from './sheets/dsa5-helpers-group-sheet.js';
import { createVehicleSheet } from './sheets/dsa5-helpers-vehicle-sheet.js';
import { initGroupRequests } from './sheets/group-requests.js';
import { clearCharacterBuilderFlag, isFoundry13 } from './compat/runtime.js';
import { getChangelogApp, showChangelogIfUpdated } from './apps/changelog.js';
import { initSteigerungsplaner } from './compat/steigerungsplaner.js';
import { registerDiceStatsSettings, readyDiceStats } from './dice-stats/settings.js';
import { getDiceStatsApp, openDiceStats, initDiceStatsLiveUpdate } from './apps/dice-stats.js';
import { registerHouseRules } from './house-rules/rules.js';
import { initHud } from './hud.js';
import { registerAlmanacTabs } from './sheets/almanac.js';
import { getHouseRulesApp, openHouseRules } from './apps/house-rules.js';
import { initSheetSwitcher } from './sheet-switcher.js';
import { registerMerchantSheets } from './sheets/dsa5-helpers-merchant-sheet.js';
import { initMerchantReturn } from './compat/merchant-return.js';
import { initBagDrag } from './compat/bag-drag.js';
import { initMobile, mobileMode } from './mobile/mobile.js';
import { initRollDialogs } from './mobile/roll-dialog.js';
import { registerBannerSettings, initBannerSocket } from './banner-upload.js';
import { getSheetSettingsApp, getDisplaySettingsApp } from './apps/sheet-settings.js';
import { registerItemTooltipSetting } from './sheets/item-tooltips.js';

// Freitext-Traditionsfelder (system.tradition.magical/.clerical) haben im System keine feste Werteliste (siehe
// lang/de.json "traditionMagical": "z. B. Gildenmagier, Hexen." / "traditionClerical": "z. B. Praioskirche.") —
// die Zuordnung zu einem System-Icon (icons/traditionen bzw. icons/months) ist daher nur über einen
// Teilstring-Abgleich gegen die bekannten Dateinamen möglich, kein exaktes Enum-Match (Nutzerwunsch 2026-09-18:
// Tradition-Badge im Magie-/Religions-Tab soll das passende Icon zeigen).
const MAGIC_TRADITION_ICONS = ['animisten', 'druiden', 'elfen', 'geoden', 'gildenmagier', 'hexen', 'magiedilettanten', 'scharlatane', 'zauberalchimisten', 'zauberbarden', 'zaubertaenzer', 'zibiljas'];
const GOD_ICONS = ['Achaz', 'Angrosch', 'Aves', 'Boron', 'Brazoragh', 'Chrssirssr', 'Efferd', 'Ferkina', 'Firun', 'Fjarninger', 'Gjalsker', 'Gravesh', 'Hesinde', 'Hszint', 'Ifirn', 'Ingerimm', 'Kor', 'Namenloser', 'Nandus', 'Nivesen', 'Peraine', 'Phex', 'Praios', 'Rahja', 'Rikai', 'Rondra', 'Shinxir', 'Swafnir', 'Tahaya', 'Tairach', 'Travia', 'Trollzacker', 'Tsa', 'Zsahh', 'levthan', 'marbo', 'numinoru'];

function findTraditionIcon(text, names, folder) {
  if (!text) return '';
  const lower = String(text).toLowerCase();
  const hit = names.find(n => lower.includes(n.toLowerCase()));
  return hit ? `systems/dsa5/icons/${folder}/${hit}.webp` : '';
}

Hooks.once('init', async () => {
  // DSA7 veröffentlicht game.dsa5 erst in seinem init-Hook, DSA8 schon beim Import.
  const Dsa5HelpersCharacterSheet = ImportedCharacterSheet ?? createCharacterSheet();
  // Changelog als erstes Menü — Foundry zeigt Menüs in der Reihenfolge ihrer Registrierung (Nutzer 2026-10-20).
  game.settings.registerMenu('dsa5-helpers', 'changelog', { name: 'DSA5HELPERS.Changelog.Title', label: 'DSA5HELPERS.Changelog.Open', hint: 'DSA5HELPERS.Changelog.Hint', icon: 'fas fa-scroll', type: getChangelogApp(), restricted: false });
  game.settings.register('dsa5-helpers', 'theme', { scope: 'client', config: false, type: String, default: 'light', choices: { light: 'Light', dark: 'Dark' } });
  // Standard-Bogen für Helden (Issue #13): nur der Foundry-Weg über makeDefault — eine ausdrückliche Wahl am Akteur
  // oder unter „Standard-Bögen konfigurieren“ hat weiter Vorrang (Nutzerentscheidung 2026-09-30).
  // Untermenü „Heldenbogen“ (Nutzer 2026-10-20: Einstellungen gruppieren): Standard-Bogen, Bearbeiten-Modus für Spieler,
  // Ordner für Bannerbilder, Talent-Vorschläge — die Einstellungen selbst stehen dort, nicht in der langen Liste
  // (config: false). Für alle offen (#75): Spieler sehen darin nur die Talent-Vorschläge, Welt-Einstellungen nur die SL.
  game.settings.registerMenu('dsa5-helpers', 'sheetSettings', { name: 'DSA5HELPERS.Settings.SheetMenu.Title', label: 'DSA5HELPERS.Settings.SheetMenu.Label', hint: 'DSA5HELPERS.Settings.SheetMenu.Hint', icon: 'fas fa-id-card', type: getSheetSettingsApp(), restricted: false });
  game.settings.register('dsa5-helpers', 'defaultSheet', { name: 'DSA5HELPERS.Settings.DefaultSheet.Name', hint: 'DSA5HELPERS.Settings.DefaultSheet.Hint', scope: 'world', config: false, restricted: true, type: Boolean, default: false, requiresReload: true });
  // Standard-Bogen für Kreaturen (#54, Nutzerwunsch 2026-11-13): wie beim Helden nur über makeDefault, nur v14 hat den Kreaturbogen.
  game.settings.register('dsa5-helpers', 'defaultCreatureSheet', { name: 'DSA5HELPERS.Settings.DefaultCreatureSheet.Name', hint: 'DSA5HELPERS.Settings.DefaultCreatureSheet.Hint', scope: 'world', config: false, restricted: true, type: Boolean, default: false, requiresReload: true });
  // Standard-Bögen für NSC, Gruppen und Fahrzeuge (Nutzerwunsch 2026-11-18, wie bei Helden und Kreaturen: für alle Bögen eine
  // Option). Angewendet bei „ready“ (applyDefaultSheets), denn diese Bögen stehen erst dann bereit; nur v14.
  for (const [key, name] of [['defaultNpcSheet', 'DefaultNpcSheet'], ['defaultGroupSheet', 'DefaultGroupSheet'], ['defaultVehicleSheet', 'DefaultVehicleSheet']]) {
    game.settings.register('dsa5-helpers', key, { name: `DSA5HELPERS.Settings.${name}.Name`, hint: `DSA5HELPERS.Settings.${name}.Hint`, scope: 'world', config: false, restricted: true, type: Boolean, default: false, requiresReload: true });
  }
  // Bannerbild ohne Dateibrowser (Issue #46): Standardordner der SL für Bilder der Spieler.
  registerBannerSettings();
  // Drei Modi (Issue #34): dürfen Spieler den Bearbeiten-Modus nutzen (Werte ohne AP ändern)? Die SL darf immer.
  // Reiter Aufträge/Personen (Issue #39): einzeln abschaltbar (Untermenü „Heldenbogen“).
  registerAlmanacTabs();
  game.settings.register('dsa5-helpers', 'playersMayEdit', { name: 'DSA5HELPERS.Settings.PlayersMayEdit.Name', hint: 'DSA5HELPERS.Settings.PlayersMayEdit.Hint', scope: 'world', config: false, restricted: true, type: Boolean, default: true });
  // Zuletzt gesehene Version je Nutzer (Issue #11) — auch Spieler und Erstinstallation bekommen den Changelog.
  game.settings.register('dsa5-helpers', 'lastSeenVersion', { scope: 'client', config: false, type: String, default: '' });
  // Würfelstatistik (Issue #28): Einstellungen, Zustimmung, Erfassung — unabhängig vom Bogen.
  registerDiceStatsSettings();
  game.settings.registerMenu('dsa5-helpers', 'diceStats', { name: 'DSA5HELPERS.DiceStats.Title', label: 'DSA5HELPERS.DiceStats.Menu.Label', hint: 'DSA5HELPERS.DiceStats.Menu.Hint', icon: 'fas fa-dice-d20', type: getDiceStatsApp(), restricted: false });
  initDiceStatsLiveUpdate();
  // Hausregelbuch (2026-10-05): optionale Regeln, die SL schaltet sie je Welt ein; lesen dürfen alle.
  registerHouseRules();
  // Eigenes HUD: Reiter in der DSA-Leiste (Helfen, Wundeinschätzung, Manöver, Würfelstatistik).
  initHud();
  game.settings.registerMenu('dsa5-helpers', 'houseRules', { name: 'DSA5HELPERS.HouseRules.Title', label: 'DSA5HELPERS.HouseRules.Menu.Label', hint: 'DSA5HELPERS.HouseRules.Menu.Hint', icon: 'fas fa-book', type: getHouseRulesApp(), restricted: false });
  // Untermenü „Darstellung und Geräte“ (Nutzer 2026-11-02: nur noch Knöpfe in der Liste): Probendialoge am Desktop,
  // hybrides Spiel; für alle offen, Welt-Einstellungen darin sieht nur die SL.
  game.settings.registerMenu('dsa5-helpers', 'displaySettings', { name: 'DSA5HELPERS.Settings.DisplayMenu.Title', label: 'DSA5HELPERS.Settings.DisplayMenu.Label', hint: 'DSA5HELPERS.Settings.DisplayMenu.Hint', icon: 'fas fa-display', type: getDisplaySettingsApp(), restricted: false });
  // Für Makros und das spätere HUD des Moduls.
  game.modules.get('dsa5-helpers').api = { ...(game.modules.get('dsa5-helpers').api ?? {}), openDiceStats, openHouseRules };
  // Mobile Support (docs/MOBILE.md 13): Welt-Einstellung „Hybrides Spiel“, Oberfläche je Gerät.
  initMobile();
  // Probendialoge im Modul-Design (mobil und Desktop, Issue #63)
  initRollDialogs(mobileMode);
  // Tooltips im Bogen (#52): Benutzer-Einstellung unter „Heldenbogen einrichten“.
  registerItemTooltipSetting();
  // Bogen-Umschalter in der Titelleiste aller Heldenbögen, auch des Systembogens.
  initSheetSwitcher();
  initMerchantReturn();
  // Reiterleiste bleibt im herausgelösten Bogenfenster sichtbar (#105).
  initDetachedRail();
  initBagDrag();
  initSkillSuggestions();
  // Anfragen der Spieler an die SL aus dem Gruppenbogen (#55): Chatkarte mit Ausführen/Ablehnen.
  initGroupRequests();
  if (!Dsa5HelpersCharacterSheet) { console.error('DSA5 Helpers | DSA5 character sheet unavailable.'); return; }
  Handlebars.registerHelper('dsa5hPercent', (value, max) => Number(max) > 0 ? Math.max(0, Math.min(100, Math.round(Number(value) / Number(max) * 100))) : 0);
  Handlebars.registerHelper('dsa5hFormatNum', value => String(value ?? 0).replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
  // Kürzel einer Münze im Geld-Panel (Dukaten → D): Münzen sind Items, auch eigene Währungen bekommen so ein Kürzel.
  Handlebars.registerHelper('dsa5hInitial', text => String(text ?? '').trim().charAt(0).toUpperCase());
  Handlebars.registerHelper('dsa5hCharacteristics', item => [1, 2, 3].map(n => item.system['characteristic' + n]?.value).filter(Boolean));
  Handlebars.registerHelper('dsa5hTraditionIcon', (text, kind) => findTraditionIcon(text, kind === 'religion' ? GOD_ICONS : MAGIC_TRADITION_ICONS, kind === 'religion' ? 'months' : 'traditionen'));
  await foundry.applications.handlebars.loadTemplates([
  "modules/dsa5-helpers/templates/changelog.hbs",
  "modules/dsa5-helpers/templates/sheet-settings.hbs",
  "modules/dsa5-helpers/templates/dice-stats.hbs",
  "modules/dsa5-helpers/templates/house-rules.hbs",
  "modules/dsa5-helpers/templates/house-rules/toggle.hbs",
  "modules/dsa5-helpers/templates/house-rules/wound-check.hbs",
  "modules/dsa5-helpers/templates/house-rules/help-action.hbs",
  "modules/dsa5-helpers/templates/house-rules/maneuvers.hbs",
  "modules/dsa5-helpers/templates/house-rules/maneuvers-de.hbs",
  "modules/dsa5-helpers/templates/house-rules/maneuvers-en.hbs",
  "modules/dsa5-helpers/templates/house-rules/maneuver-toggle.hbs",
  "modules/dsa5-helpers/templates/house-rules/passive-defense.hbs",
  "modules/dsa5-helpers/templates/house-rules/bound-ap.hbs",
  "modules/dsa5-helpers/templates/house-rules/session-schips.hbs",
  "modules/dsa5-helpers/templates/actors/dsa5-helpers-character-sheet.hbs",
  "modules/dsa5-helpers/templates/actors/parts/body.hbs",
  "modules/dsa5-helpers/templates/actors/parts/attr-tiles.hbs",
  "modules/dsa5-helpers/templates/actors/parts/auto-defense.hbs",
  "modules/dsa5-helpers/templates/actors/parts/creature-card.hbs",
  "modules/dsa5-helpers/templates/actors/parts/creature-combat.hbs",
  "modules/dsa5-helpers/templates/actors/parts/creature-combat-stats.hbs",
  "modules/dsa5-helpers/templates/actors/parts/creature-cover.hbs",
  "modules/dsa5-helpers/templates/actors/parts/creature-main.hbs",
  "modules/dsa5-helpers/templates/actors/parts/creature-notes.hbs",
  "modules/dsa5-helpers/templates/actors/parts/energy-zone.hbs",
  "modules/dsa5-helpers/templates/actors/parts/npc-cover.hbs",
  "modules/dsa5-helpers/templates/actors/dsa5-helpers-group-sheet.hbs",
  "modules/dsa5-helpers/templates/actors/group/members.hbs",
  "modules/dsa5-helpers/templates/actors/group/overview.hbs",
  "modules/dsa5-helpers/templates/actors/group/skills.hbs",
  "modules/dsa5-helpers/templates/actors/group/gm.hbs",
  "modules/dsa5-helpers/templates/actors/group/camp.hbs",
  "modules/dsa5-helpers/templates/actors/dsa5-helpers-vehicle-sheet.hbs",
  "modules/dsa5-helpers/templates/actors/vehicle/overview.hbs",
  "modules/dsa5-helpers/templates/actors/vehicle/actions.hbs",
  "modules/dsa5-helpers/templates/actors/vehicle/crew-strip.hbs",
  "modules/dsa5-helpers/templates/actors/merchant/shop.hbs",
  "modules/dsa5-helpers/templates/actors/merchant/shop-tab.hbs",
  "modules/dsa5-helpers/templates/actors/merchant/merchant-admin.hbs",
  "systems/dsa5/templates/actors/merchant/parts/shop-purse.hbs",
  "systems/dsa5/templates/actors/merchant/parts/shop-trade-log.hbs",
  "systems/dsa5/templates/actors/merchant/parts/shop-presentation-body.hbs",
  "systems/dsa5/templates/actors/merchant/merchant-stock.hbs",
  "systems/dsa5/templates/actors/merchant/merchant-shop-config.hbs",
  "systems/dsa5/templates/actors/merchant/merchant-access.hbs",
  "systems/dsa5/templates/system/dsatabs.hbs",
  "modules/dsa5-helpers/templates/actors/group/notes.hbs",
  // Inventar und Reise des Gruppenbogens zeigen vorerst die Vorlagen des Systems in unserem Rahmen.
  "systems/dsa5/templates/actors/group/group-inventory.hbs",
  "systems/dsa5/templates/actors/group/group-travel.hbs",
  "modules/dsa5-helpers/templates/actors/parts/body-hand.hbs",
  "modules/dsa5-helpers/templates/actors/parts/ammo-pick.hbs",
  "modules/dsa5-helpers/templates/actors/parts/cast-list.hbs",
  "modules/dsa5-helpers/templates/actors/parts/chips.hbs",
  "modules/dsa5-helpers/templates/actors/parts/combat.hbs",
  "modules/dsa5-helpers/templates/actors/parts/combatskill-link.hbs",
  "modules/dsa5-helpers/templates/actors/parts/companion.hbs",
  "modules/dsa5-helpers/templates/actors/parts/quests.hbs",
  "modules/dsa5-helpers/templates/actors/parts/quest-card.hbs",
  "modules/dsa5-helpers/templates/actors/parts/personae.hbs",
  "modules/dsa5-helpers/templates/actors/parts/persona-card.hbs",
  "modules/dsa5-helpers/templates/actors/parts/cover.hbs",
  "modules/dsa5-helpers/templates/actors/parts/cover-sidebar.hbs",
  "modules/dsa5-helpers/templates/actors/parts/favorite.hbs",
  "modules/dsa5-helpers/templates/actors/parts/favorite-values.hbs",
  "modules/dsa5-helpers/templates/actors/parts/header.hbs",
  "modules/dsa5-helpers/templates/actors/parts/icon-chat.hbs",
  "modules/dsa5-helpers/templates/actors/parts/icon-equip.hbs",
  "modules/dsa5-helpers/templates/actors/parts/inventory-row.hbs",
  "modules/dsa5-helpers/templates/actors/parts/inventory.hbs",
  "modules/dsa5-helpers/templates/actors/parts/magic.hbs",
  "modules/dsa5-helpers/templates/actors/parts/main.hbs",
  "modules/dsa5-helpers/templates/actors/parts/notes.hbs",
  "modules/dsa5-helpers/templates/actors/parts/share-note.hbs",
  "modules/dsa5-helpers/templates/actors/parts/foreign-notes.hbs",
  "modules/dsa5-helpers/templates/actors/parts/limited-view.hbs",
  "modules/dsa5-helpers/templates/actors/parts/onuse.hbs",
  "modules/dsa5-helpers/templates/actors/parts/planner.hbs",
  "modules/dsa5-helpers/templates/actors/parts/probe.hbs",
  "modules/dsa5-helpers/templates/actors/parts/quick-actions.hbs",
  "modules/dsa5-helpers/templates/actors/parts/ranged-status.hbs",
  "modules/dsa5-helpers/templates/actors/parts/religion.hbs",
  "modules/dsa5-helpers/templates/actors/parts/skill-value.hbs",
  "modules/dsa5-helpers/templates/actors/parts/skills.hbs",
  "modules/dsa5-helpers/templates/actors/parts/specs.hbs",
  "modules/dsa5-helpers/templates/actors/parts/spell-list.hbs",
  "modules/dsa5-helpers/templates/actors/parts/status.hbs",
  "modules/dsa5-helpers/templates/actors/parts/suggestions.hbs",
  "modules/dsa5-helpers/templates/actors/parts/tradition-items.hbs",
  "modules/dsa5-helpers/templates/actors/parts/weapon-short.hbs",
  ...(typeof Dsa5HelpersCharacterSheet.prototype.prepareCompanionTab === 'function' ? [
    "systems/dsa5/templates/actors/companions/actor-companion.hbs",
    "systems/dsa5/templates/actors/companions/companion-card.hbs",
    "systems/dsa5/templates/actors/parts/member-card-header.hbs",
  ] : []),
  "systems/dsa5/templates/actors/parts/horse.hbs"
]);
  foundry.applications.apps.DocumentSheetConfig.registerSheet(foundry.documents.Actor, 'dsa5-helpers', Dsa5HelpersCharacterSheet, { types: ['character'], makeDefault: game.settings.get('dsa5-helpers', 'defaultSheet'), label: 'DSA5HELPERS.SheetLabel' });
  // Kreaturbogen (Issue #54): zusätzlich wählbar, per Einstellung Standard; erbt vom Kreaturbogen des Systems.
  const Dsa5HelpersCreatureSheet = ImportedCreatureSheet ?? createCreatureSheet();
  if (Dsa5HelpersCreatureSheet) foundry.applications.apps.DocumentSheetConfig.registerSheet(foundry.documents.Actor, 'dsa5-helpers', Dsa5HelpersCreatureSheet, { types: ['creature'], makeDefault: game.settings.get('dsa5-helpers', 'defaultCreatureSheet'), label: 'DSA5HELPERS.CreatureSheetLabel' });
  // NSC- und Gruppenbogen (Issues #53/#55): zusätzlich wählbar über den Bogen-Umschalter bzw. „Bogen konfigurieren“.
  const Dsa5HelpersNpcSheet = ImportedNpcSheet ?? createNpcSheet();
  if (Dsa5HelpersNpcSheet) foundry.applications.apps.DocumentSheetConfig.registerSheet(foundry.documents.Actor, 'dsa5-helpers', Dsa5HelpersNpcSheet, { types: ['npc'], makeDefault: false, label: 'DSA5HELPERS.NpcSheetLabel' });
  // Reiter „Steigerungsplaner“, falls Lyynix' Planer aktiv ist (Issue #17).
  await initSteigerungsplaner();
});

// Gruppenbogen (#55): Der Gruppenbogen des Systems (GroupActorSheet) steht nicht in game.dsa5.sheets. Foundry v14 sammelt
// Registrierungen aus init/setup und trägt sie erst vor „ready“ ein (DocumentSheetConfig.initializeSheets, live geprüft
// 13.11.2026) – die Klasse ist also erst hier erreichbar; ab game.ready registriert Foundry sofort.
export function registerGroupSheet() {
  const Dsa5HelpersGroupSheet = createGroupSheet(CONFIG.Actor.sheetClasses?.group?.['dsa5.GroupActorSheet']?.cls);
  if (Dsa5HelpersGroupSheet) foundry.applications.apps.DocumentSheetConfig.registerSheet(foundry.documents.Actor, 'dsa5-helpers', Dsa5HelpersGroupSheet, { types: ['group'], makeDefault: false, label: 'DSA5HELPERS.GroupSheetLabel' });
  else console.warn('DSA5 Helpers | Gruppenbogen des Systems nicht gefunden, eigener Gruppenbogen nicht verfügbar.');
}

// Fahrzeugbogen (#93, nur v14): wie der Gruppenbogen erst bei „ready“. Die Vorlagen des Systembogens (Bordwaffen,
// Besatzung, Ausrüstung, Status, Beschreibung) bindet unser Bogen ein; sie werden hier geladen, damit ihre Teilvorlagen
// auch dann bereitstehen, wenn der Systembogen nie geöffnet wurde.
export async function registerVehicleSheet() {
  if (isFoundry13()) return;
  const SystemVehicleSheet = CONFIG.Actor.sheetClasses?.vehicle?.['dsa5.ActorSheetdsa5Vehicle']?.cls;
  const Dsa5HelpersVehicleSheet = createVehicleSheet(SystemVehicleSheet);
  if (!Dsa5HelpersVehicleSheet) return console.warn('DSA5 Helpers | Fahrzeugbogen des Systems nicht gefunden, eigener Fahrzeugbogen nicht verfügbar.');
  const templates = Object.values(SystemVehicleSheet.PARTS ?? {}).flatMap(part => [part?.template, ...(part?.templates ?? [])]).filter(Boolean);
  await foundry.applications.handlebars.loadTemplates(templates);
  foundry.applications.apps.DocumentSheetConfig.registerSheet(foundry.documents.Actor, 'dsa5-helpers', Dsa5HelpersVehicleSheet, { types: ['vehicle'], makeDefault: false, label: 'DSA5HELPERS.VehicleSheetLabel' });
}

// Standard-Bogen je Akteurtyp (Nutzerentscheidung 2026-11-18): auf Tablet und Smartphone immer unser Bogen, sonst nach der
// Welt-Einstellung des Typs. Wirkt nur im Register dieses Clients (CONFIG), ausdrücklich gewählte Bögen am Akteur bleiben.
const DEFAULT_SHEET_SETTINGS = { character: 'defaultSheet', creature: 'defaultCreatureSheet', npc: 'defaultNpcSheet', group: 'defaultGroupSheet', vehicle: 'defaultVehicleSheet' };
export function applyDefaultSheets() {
  if (isFoundry13()) return;
  for (const [type, setting] of Object.entries(DEFAULT_SHEET_SETTINGS)) {
    const sheets = CONFIG.Actor.sheetClasses?.[type];
    if (!sheets) continue;
    const ours = Object.entries(sheets).find(([id]) => id.startsWith('dsa5-helpers.') && !id.includes('Merchant'))?.[0];
    let wanted = !!mobileMode;
    try { wanted ||= !!game.settings.get('dsa5-helpers', setting); } catch { /* Einstellung fehlt */ }
    if (!ours || !wanted) continue;
    for (const [id, entry] of Object.entries(sheets)) entry.default = id === ours;
  }
}

Hooks.once('ready', async () => {
  registerGroupSheet();
  await registerVehicleSheet();
  applyDefaultSheets();
  // Händler- und Schatzbögen (#77/#78): wie der Gruppenbogen erst hier, die Klassen des Systems stehen vorher nicht bereit.
  await registerMerchantSheets();
  initBannerSocket();
  showChangelogIfUpdated();
  readyDiceStats();
});

// Rückweg aus dem Charakterbauer (#10, Nutzerfreigabe 2026-09-30): dsa5-core setzt beim Abschließen fest
// flags.core.sheetClass = "dsa5.ActorSheetdsa5Character". Wurde der Bauer aus unserem Bogen gestartet
// (Flag preChargenSheet, siehe _startCharacterBuilder), stattdessen die vorherige Wahl wiederherstellen —
// '' heißt Standard-Bogen, damit auch die Einstellung „Standard für alle Helden“ (#13) wieder greift.
Hooks.on('preUpdateActor', (actor, changes) => {
  const { getProperty, hasProperty, setProperty } = foundry.utils;
  const previous = actor.getFlag('dsa5-helpers', 'preChargenSheet');
  if (previous === undefined || !hasProperty(changes, 'flags.core.sheetClass')) return;
  const next = getProperty(changes, 'flags.core.sheetClass');
  if (next === 'dsa5.DSACharBuilder') return;
  if (next === 'dsa5.ActorSheetdsa5Character' && actor.getFlag('core', 'sheetClass') === 'dsa5.DSACharBuilder') setProperty(changes, 'flags.core.sheetClass', previous);
  clearCharacterBuilderFlag(changes);
});
