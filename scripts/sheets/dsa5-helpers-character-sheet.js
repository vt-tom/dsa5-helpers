/** Alternative presentation; all rule actions and actor updates are inherited from DSA5. */
import { systemApi, isFoundry13, contextMenuEntries, MERCHANT_SHEETS, sharedAreas } from '../compat/runtime.js';
import { openPowerSourceDialog, stackedPowerSources } from '../compat/powersource-dialog.js';
import { getPlannerTab, PLANNER_TAB_ID } from '../compat/steigerungsplaner.js';
import { bannerPath, canBrowseFiles, cssUrlPath, uploadBannerFromComputer } from '../banner-upload.js';
import { isRuleActive, runWoundCheck, findTreatWounds, helpAction, toggleStance, aimRound, recognizeWeakPoints, distractFoe, maneuverSheetData, defenseChoices, setDefenseMode, openBoundAP, boundApSheetData, awardBonusSchip } from '../house-rules/rules.js';
import { openHouseRules } from '../apps/house-rules.js';
import { openWallet, isExtraCurrency } from '../apps/wallet.js';
import { bindItemTooltips } from './item-tooltips.js';
import { almanacTabEnabled, loadQuests, loadPersonae, groupPersonae, openAlmanac, QUESTS_TAB, PERSONAE_TAB } from './almanac.js';
import { groupGodSchips, changeGodSchip, fitGodSchips, openGodOverview, closeGodOverview, renderGodOverview, godOverviewOpenFor } from './god-schips.js';
import { buildSuggestions, suggestionCount, suggestionsCollapsed, COLLAPSED_SETTING, COUNT_FLAG, COUNT_MIN, COUNT_MAX } from '../skill-suggestions/context.js';

// Händler-Modi des Systems (DSA5.merchantTypes ohne „none“) → Texte des Systems.
const MERCHANT_TYPE_LABELS = { merchant: 'MERCHANT.typeMerchant', loot: 'MERCHANT.typeLoot', epic: 'MERCHANT.typeEpic' };
const MODULE_ID = 'dsa5-helpers';
// Unter dieser Inhaltsbreite (px) zeigt der Desktop-Bogen das Titelblatt einspaltig wie auf dem Smartphone.
const NARROW_WIDTH = 560;

/**
 * Zeilen „Sprachen“ und „Schriften“ für die Persönlichen Daten auf dem Titelblatt (#99). Eintragsnamen wie
 * „Sprache (Garethi)“ werden auf den Namen in Klammern gekürzt, bei Sprachen folgt die Stufe (I–III). Schriften sind
 * die Einträge ohne Stufen (Höchststufe 0 bzw. keine).
 */
export function languageDetails(items) {
  const short = item => String(item.name ?? '').replace(/^[^(]*\(([^)]*)\)\s*$/, '$1').trim();
  const isScript = item => !(Number(item.system?.maxRank?.value ?? item.system?.max?.value) > 0);
  // wrap: lange Listen brechen in der Leiste um statt mit „…“ abgeschnitten zu werden (Rückmeldung 2026-12-02).
  const row = (label, list) => ({ label: game.i18n.localize(label), value: list.map(item => [short(item), item.dsa5hLevel].filter(Boolean).join(' ')).join(', '), wrap: true });
  return [row('DSA5HELPERS.Languages', items.filter(item => !isScript(item))), row('DSA5HELPERS.Scripts', items.filter(isScript))].filter(entry => entry.value);
}

export function createCharacterSheet(BaseCharacterSheet = systemApi()?.sheets?.ActorSheetdsa5Character) {
const Sheet = BaseCharacterSheet ? class extends BaseCharacterSheet {
  static DEFAULT_OPTIONS = {
    classes: ['dsa5-helpers-sheet'],
    // War 880×780 — spürbar größer als sowohl der echte DSA5-Bogen (784px) als auch der bewusst kompakt gehaltene
    // Click-Dummy (770×740, siehe clickdummy/style.css .sheet), Nutzer-Feedback 2026-09-19: sollte dem Click-
    // Dummy wieder angeglichen werden. Rechnerisch passen die festen Spaltenbreiten der breitesten Tabellen
    // (Waffen-/Kampftechnik-Zeilen) auch bei dieser Breite noch knapp unter die bestehende @container-Schwelle
    // von 700px (styles/dsa5-helpers-character-sheet.css) — die dortigen kompakten Varianten sollten also NICHT
    // ungewollt greifen (z. B. die gerade erst auf 4 Spalten überarbeitete Traditionsleiste würde dort auf 2
    // Spalten zurückfallen). Reine Rechnung, noch nicht live in Foundry geprüft — bei Bedarf zuerst hier
    // nachjustieren, bevor an der @container-Schwelle gedreht wird.
    position: { width: 770, height: 740 },
    actions: {
      dsa5hPowerSources: this._showPowerSources,
      dsa5hOpenBag: this._openBag,
      dsa5hSetTab: this._setTab,
      dsa5hSetSubTab: this._setSubTab,
      dsa5hOpenAlmanac: this._openAlmanac,
      dsa5hTheme: this._toggleTheme,
      dsa5hToggleCompanionTab: this._toggleCompanionTab,
      dsa5hBonusSchip: this._bonusSchip,
      dsa5hBoundAP: this._boundAP,
      dsa5hFavorite: this._toggleFavorite,
      dsa5hToggleHappyTalents: this._toggleHappyTalents,
      dsa5hToggleExtensions: this._toggleExtensions,
      dsa5hPersonaeFilter: this._personaeFilter,
      dsa5hPersonaeFaction: this._personaeFaction,
      dsa5hPersonaeView: this._personaeView,
      dsa5hToggleSuggestions: this._toggleSuggestions,
      dsa5hSuggestionCount: this._changeSuggestionCount,
      dsa5hOnlyLearned: this._toggleOnlyLearned,
      dsa5hClearTalentSearch: this._clearTalentSearch,
      postItem: this._postItem,
      dsa5hOpenCast: this._openCastDialog,
      dsa5hCloseCast: this._closeCastDialog,
      dsa5hJumpCombatSkill: this._jumpToCombatSkill,
      dsa5hCoverSideTab: this._setCoverSideTab,
      dsa5hOpenDetails: this._openPersonalDetails,
      dsa5hOpenManeuvers: this._openManeuverRules,
      // Geldbörse (#104): eigenes Fenster mit allen Währungen des Akteurs (scripts/apps/wallet.js).
      dsa5hOpenWallet: this._openWallet,
      // Schloss der Titelleiste (Systemaktion locksheet) öffnet die Auswahl Spielen · Steigern · Bearbeiten (Issue #34).
      locksheet: this._openModeMenu,
    },
    // DSA5's own roll/damage actions (attribute dice, combat rolls, advances, item toggles, …) live in
    // ownerRollActions/ownerActions, not the plain `actions` table above — a separate permission-gated dispatch
    // in DSA5's AppV2Mixin#_onClickAction. Re-declaring the subset our own templates call by name here (still
    // pointing at the same inherited static handlers via `this.<method>`) guarantees they resolve even if
    // anything about the inheritance chain changes upstream; found live 2026-09-16: attribute-die clicks
    // (chValue, main.hbs) silently did nothing before this.
    ownerRollActions: {
      dsa5hAnswerRequest: this._answerRequest,
      chValue: this._chValue,
      chStatus: this._chStatus,
      chRegenerate: this._chRegenerate,
      chWeaponless: this._chWeaponless,
      chFallingDamage: this._chFallingDamage,
      chRollCombat: this._chRollCombat,
      rollAggregatedProbe: { handler: this._handleAggregatedProbe, buttons: [0, 2] },
      rollDisease: this._rollDisease,
      dsa5hWoundCheck: this._woundCheck,
      dsa5hHelpAction: this._helpAction,
      dsa5hStance: this._maneuverStance,
      dsa5hAimRound: this._maneuverAim,
      dsa5hWeakness: this._maneuverWeakness,
      dsa5hDistract: this._maneuverDistract,
    },
    ownerActions: {
      dsa5hEditPowerSources: this._editPowerSources,
      schipUpdate: this._schipUdate,
      // Issue #89: Zusatz-Schips anderer Module (Hook dsa5.prepareActorSchips, z. B. Götterschips) je Gott mit Zahl;
      // Klick gibt einen aus, Rechtsklick stellt einen wieder her; „+n“ öffnet die Übersicht (god-schips.js).
      dsa5hGodSchip: { handler: this._godSchip, buttons: [0, 2] },
      dsa5hGodOverview: this._godOverview,
      startCharacterBuilder: this._startCharacterBuilder,
      deleteItem: this._deleteItemAction,
      // advanceWrapper bewusst NICHT hier: ActorSheetDsa5 deklariert ihn selbst und ApplicationV2 führt die
      // DEFAULT_OPTIONS der Klassenkette zusammen. Ein eigener Eintrag hielte die Funktion beim Laden fest, also vor
      // dem Umhüllen durch den Steigerungsplaner (ready) — Shift-Klick hätte dann sofort gesteigert und AP
      // abgezogen statt zu planen (Issue #17).
      statusAdd: { handler: this._statusAdd, buttons: [0, 2] },
      disableRegeneration: this._disableRegeneration,
      conditionValue: { handler: this._conditionValue, buttons: [0, 2] },
      dsa5hConditionDown: this._dsa5hConditionDown,
      itemToggle: this._itemToggle,
      dsa5hEquip: { handler: this._dsa5hEquip, buttons: [0, 2] },
      dsa5hTakeInHand: this._takeInHand,
      quantityClick: { handler: this._quantityClick, buttons: [0, 2] },
      onUseItem: { handler: this._onMacroUseItem, buttons: [0, 2] },
      chargeSpell: { handler: this._chargeSpell, buttons: [0, 2] },
      loadWeapon: { handler: this._loadWeapon, buttons: [0, 2] },
      dsa5hReloadReset: this._dsa5hReloadReset,
      selectAmmo: this._selectAmmo,
      itemSwapMag: this._itemSwapMag,
      swapWeaponHand: this._swapWeaponHand,
      swapWeaponHandSlot: this._swapWeaponHandSlot,
      unequippedWeaponMenu: { handler: this._unequippedWeaponMenu, buttons: [0] },
      traditionPayCost: { handler: this._payAeSpecialAbilityCost, buttons: [0, 2] },
      traditionItemDelete: this._deleteTraditionItem,
      selectTraditionItem: this._selectTraditionItem,
      dsa5hBodyFigure: this._setBodyFigure,
      dsa5hBannerPick: this._pickBanner,
      dsa5hBannerClear: this._clearBanner,
      dsa5hPortraitShape: this._togglePortraitShape,
      dsa5hTwoHandedSide: this._setTwoHandedSide,
      dsa5hMainArmor: this._setMainArmor,
      dsa5hRemoveCompanion: this._removeCompanion,
      dsa5hSwapGrip: this._swapGrip,
      dsa5hConsume: this._consume,
    },
    // Foundry concatenates majorButtons across the inheritance chain (ApplicationV2#_initializeApplicationOptions),
    // so this adds a third header-control icon next to DSA5's own eye/lock buttons instead of replacing them.
    majorButtons: [
      {
        action: 'dsa5hTheme',
        label: 'DSA5HELPERS.Theme',
        icon: function () { return `fas fa-${game.settings.get(MODULE_ID, 'theme') === 'dark' ? 'sun' : 'moon'}`; },
      },
    ],
  };
  static PARTS = {
    sheet: { template: 'modules/dsa5-helpers/templates/actors/dsa5-helpers-character-sheet.hbs', root: true, scrollable: ['.dsa5h-content'] },
  };
  // DSA5 uses LIMITEDPARTS (without underscore). The template renders public content only in this mode.
  static LIMITEDPARTS = this.PARTS;
  static HELPER_TABS = [
      // Aufgeschlagenes Buch statt des Auges, das dem der Eigenschaften zum Verwechseln ähnelte (Issue #20, Variante C).
      { id: "cover", label: "Titelblatt", icon: "systems/dsa5/icons/categories/Spellextension.webp", hint: "Übersicht · Favoriten" },
      { id: "main", label: "Eigenschaften", icon: "systems/dsa5/icons/categories/DSA-Auge.webp", hint: "Grundwerte · Erfahrung" },
      { id: "skills", label: "Talente", icon: "systems/dsa5/icons/categories/Skill.webp", hint: "" },
      { id: "combat", label: "Kampf", icon: "systems/dsa5/icons/categories/ability_combat.webp", hint: "" },
      { id: "magic", label: "Magie", icon: "systems/dsa5/icons/categories/Spell.webp", hint: "" },
      { id: "religion", label: "Religion", icon: "systems/dsa5/icons/categories/Liturgy.webp", hint: "" },
      { id: "inventory", label: "Ausrüstung", icon: "systems/dsa5/icons/categories/Equipment.webp", hint: "" },
      { id: "status", label: "Status", icon: "systems/dsa5/icons/categories/ability_ceremonial.webp", hint: "Zustände · Effekte · Krankheiten" },
      { id: "notes", label: "Notizen", icon: "systems/dsa5/icons/categories/Ability_Language.webp", hint: "Aussehen · Hintergrund · Verbindungen" },
      { id: "companion", label: "Gefährten", icon: "systems/dsa5/icons/categories/ability_animal.webp", hint: "Reittier · Vertraute · Begleiter" },
      // Aufträge und Personen aus dem Almanach des Systems (Issue #39), nur wenn eingeschaltet und Journale eingerichtet.
      { id: QUESTS_TAB, label: "Aufträge", icon: "systems/dsa5/icons/categories/Career.webp", hint: "" },
      { id: PERSONAE_TAB, label: "Personen", icon: "systems/dsa5/icons/categories/Weltliche.webp", hint: "" },
      // Nur mit aktivem „Lyynix: DSA5 - Steigerungsplaner“ und nur für Owner, wie dessen eigener Reiter (Issue #17).
      // Symbol des Planers selbst (dessen TABS-Eintrag ab 14.1.0) statt eines Systembilds, Nutzerentscheidung 2026-12-22.
      { id: PLANNER_TAB_ID, label: "Steigerungsplaner", iconClass: "fas fa-list-check", hint: "" },
    ];
  _currentTab = 'cover';
  // Reiter im Kasten der Titelblatt-Leiste: 'conditions' | 'details' (Variante G, Issues #27/#31).
  _coverSideTab = 'conditions';
  _coverSideTabs = ['conditions', 'details'];
  _subtabs = { skills: 'body', combat: 'body', magic: 'spells', religion: 'spells', notes: 'details', personae: 'dramatis' };
  _search = { talent: '', gear: '', combatskill: '', personae: '' };
  // Personen-Reiter (#91): Filter all|important|hidden, Gruppen nach Fraktion, Ansicht tiles|list — nur auf der Instanz.
  _personae = { filter: 'all', byFaction: true, view: 'tiles' };
  _favoritePending = false;
  // Wohlgefällige Talente (Religion-Tab) starten eingeklappt im Spielmodus, Klick blendet den vollen Text ein —
  // Nutzerentscheidung 2026-09-19 nach Click-Dummy-Vergleich dreier Varianten ("B · Einklappbar" gewählt, nahm
  // vorher als volle Textzeile "recht viel Platz weg"). Reine Anzeige, kein Dokument-Feld — wie _currentTab/
  // _subtabs auf der Instanz gehalten und über _applyCurrentTab() ins DOM übertragen, statt für einen simplen
  // Auf/Zu-Klick das ganze Sheet neu zu rendern.
  _happyTalentsExpanded = false;
  // Aufgeklappte Erweiterungen je Zauber/Liturgie (#84), wie _happyTalentsExpanded nur auf der Instanz gemerkt.
  _openExtensions = new Set();
  // "Nur gesteigerte" (Talente): blendet FW-0-Talente aus wie der Filter im System (actor-talents.hbs .notLearned),
  // aber über row.hidden statt der System-Klasse — .notLearned ist im System-CSS global display:none.
  _onlyLearned = false;

  // Der Bogen sieht in jedem DSA5-Design und bei hellem wie dunklem Foundry gleich aus (Nutzerentscheidung 2026-11-12);
  // Hell/Dunkel kommt nur aus der Modul-Einstellung „theme“ (data-theme). Darum fest Foundrys helles Thema — wie mobil
  // (mobile.js) — und ohne dsa-immersive-sheet: daran hängt DSA5 8.2 unter „Drachenleder“ (DSA5Skin.applyImmersiveSheetTheme)
  // Holzleiste, Drachen-Ornamente und Logo des Systembogens. Mit „themed“ in den Optionen lässt Foundry die Klassen bei
  // einem Wechsel des Farbschemas in Ruhe.
  _initializeApplicationOptions(options) {
    options = super._initializeApplicationOptions(options);
    const drop = ['dsa-immersive-sheet', 'themed', 'theme-dark', 'theme-light'];
    options.classes = [...(options.classes ?? []).filter(cls => !drop.includes(cls)), 'themed', 'theme-light'];
    return options;
  }

  _toggleDisabled(disabled) {
    super._toggleDisabled(disabled);
    // Observers may still navigate tabs even when Foundry disables document edits.
    this.element?.querySelectorAll('[data-action^="dsa5hSet"], [data-action="dsa5hTheme"], [data-action="dsa5hOnlyLearned"], [data-action="dsa5hClearTalentSearch"], [data-action="dsa5hJumpCombatSkill"], [data-action="dsa5hCoverSideTab"], [data-action="dsa5hOpenDetails"]')
      .forEach(button => { button.disabled = false; });
  }

  // Our single "sheet" PARTS entry renders every tab's markup at once, all but the active one marked `hidden` —
  // Foundry's own scrollable-part restore (see handlebars-application.mjs _syncPartState) runs right after
  // _replaceHTML, before _onRender()/_applyCurrentTab() below removes `hidden` from the active tab. With every
  // panel still hidden, .dsa5h-content has ~0 scrollHeight, so the restored scrollTop gets clamped straight back
  // to 0 (Nutzer-Feedback 2026-09-17: scrollbar jumps to top on every favorite toggle/item create). DSA5's own
  // ActorSheetdsa5Character has the same class of bug for a different reason (actor-sheet.js _replaceHTML) —
  // same fix shape: capture scroll before the render replaces the DOM, re-apply once the right tab is visible.
  async render(options = {}, _options = {}) {
    this._pendingScrollTop = this.element?.querySelector('.dsa5h-content')?.scrollTop;
    this._pendingFocus = this._focusKey();
    return await super.render(options, _options);
  }

  // Jede Wertänderung rendert den ganzen Bogen neu — ohne das hier landet der Tastaturfokus danach am
  // Fensteranfang, mehrfaches +/− per Tastatur wäre unmöglich (UI/UX-Review 2026-09-25, Punkt 4). Gemerkt wird
  // die Aktion plus die Daten, die das Element eindeutig machen (Item, Zustand, Eigenschaft, Wert …), nach dem
  // Rendern wird das passende neue Element wieder fokussiert.
  static RIGHT_CLICK_ACTIONS = ['dsa5hGodSchip', 'loadWeapon', 'quantityClick', 'chargeSpell', 'conditionValue', 'statusAdd', 'rollAggregatedProbe', 'traditionPayCost', 'onUseItem', 'dsa5hEquip']
    .map(action => `[data-action="${action}"]`).join(', ');
  // Alles, was im Kopf selbst bedienbar ist, startet kein Fenster-Ziehen (siehe pointerdown in _onRender).
  static DRAG_EXCLUDE = 'button, a, input:not([disabled]), select, textarea, label, details, [data-action], [contenteditable], [draggable="true"]';
  static FOCUS_KEYS = ['action', 'val', 'char', 'mode', 'hand', 'fct', 'attr', 'tab', 'subtab', 'parentTab', 'which'];

  // Eingabefelder (Rückmeldung 2026-10-05: nach einer Änderung in Notizen › Persönliche Daten sprang Tab auf die
  // Reiterleiste): Foundry stellt den Fokus selbst über id/name wieder her, aber noch bevor _applyCurrentTab() den Reiter
  // sichtbar macht — alle Reiter stecken in einem Part und kommen „hidden“ an, ein verstecktes Feld lässt sich nicht
  // fokussieren. Verschobene Kopfteile (Titelblatt) verlieren den Fokus beim Umhängen ebenfalls. Deshalb merken wir uns
  // auch Felder (wie Foundry über id bzw. name, dazu die Cursorposition) und fokussieren sie nach _applyCurrentTab() neu.
  _focusKey() {
    const active = document.activeElement;
    if (!active || !this.element?.contains(active)) return null;
    if (!active.dataset?.action) {
      const named = active.id ? null : active.closest?.('[name]');
      const selector = active.id ? `#${CSS.escape(active.id)}` : named?.name ? `${named.tagName}[name="${CSS.escape(named.name)}"]` : null;
      if (!selector) return null;
      let start = null;
      let end = null;
      try { start = active.selectionStart ?? null; end = active.selectionEnd ?? null; } catch { /* Feldtyp ohne Auswahl */ }
      return { selector, start, end };
    }
    const data = Object.fromEntries(this.constructor.FOCUS_KEYS.map(key => [key, active.dataset[key]]));
    data.itemId = active.closest('[data-item-id]')?.dataset.itemId;
    data.descriptor = active.closest('[data-descriptor]')?.dataset.descriptor;
    data.inSidebar = !!active.closest('[data-cover-sidebar]');
    return data;
  }

  _restoreFocus(key) {
    if (!key) return;
    if (key.selector) {
      const field = this.element.querySelector(key.selector);
      if (!field || field === document.activeElement) return;
      field.focus({ preventScroll: true });
      if (key.start !== null) {
        try { field.setSelectionRange(key.start, key.end); } catch { /* z. B. type=number */ }
      }
      return;
    }
    const match = [...this.element.querySelectorAll(`[data-action="${CSS.escape(key.action)}"]`)].find(el =>
      this.constructor.FOCUS_KEYS.every(k => el.dataset[k] === key[k])
      && el.closest('[data-item-id]')?.dataset.itemId === key.itemId
      && el.closest('[data-descriptor]')?.dataset.descriptor === key.descriptor
      && !!el.closest('[data-cover-sidebar]') === key.inSidebar);
    match?.focus({ preventScroll: true });
    this._flash(match);
  }

  // Kurzes Aufleuchten der geänderten Zeile nach einem Re-Render (UI/UX-Review 2026-09-25, Punkt 9): für Knöpfe
  // über _restoreFocus(), für Eingabefelder (z. B. LeP im Kopf) über den gemerkten Feldnamen aus dem change-Event.
  _flash(node) {
    const target = node?.closest('.row, .dsa5h-orb, .dsa5h-fate-points, .dsa5h-cover-condition');
    if (!target) return;
    target.classList.remove('dsa5h-just-changed');
    void target.offsetWidth;
    target.classList.add('dsa5h-just-changed');
  }

  // Händler-/Schatzmodus (#54, Nutzerentscheidung 2026-11-13): Laden und Schatzkiste zeigt nur der Händlerbogen des
  // Systems (eigene Bögen #77/#78). Unser Bogen ersetzt sie nicht, er sagt es nur; Typnamen aus den System-Texten.
  _merchantNotice() {
    const key = MERCHANT_TYPE_LABELS[this.actor.system.merchant?.merchantType];
    if (!key) return null;
    const type = game.i18n.localize(key);
    if (!this.actor.isOwner) return game.i18n.format('DSA5HELPERS.MerchantNotice.Viewer', { type });
    // Menüpunkt und Bogenname so, wie Foundry und die Übersetzung sie zeigen („Bogen anpassen“, „DSA5 - Händler/…“).
    const sheet = CONFIG.Actor.sheetClasses?.[this.actor.type]?.[MERCHANT_SHEETS[this.actor.type]]?.label;
    return game.i18n.format('DSA5HELPERS.MerchantNotice.Owner', { type, configure: game.i18n.localize('SHEETS.ConfigureSheet'), sheet: sheet ? game.i18n.localize(sheet) : type });
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const limited = this.showLimited();
    const prepare = context.prepare ?? {};
    const localize = key => game.i18n.localize(key);
    const magic = prepare.magic ?? {};
    // DSA7 liefert spell/ritual, DSA8 spellList/ritualList. Dieselben vorbereiteten
    // Systemlisten für Magie-Reiter, Favoriten und Kampf-Zauberdialog verwenden.
    magic.spellList ??= magic.spell ?? [];
    magic.ritualList ??= magic.ritual ?? [];
    // Same flags the inherited header partial already uses to hide the AsP/KaP resource cards (SHEET.hasSpells/hasPrayers ==
    // actor.system.isMage/isPriest) — reused here so Magie/Religion only appear in the rail for characters that can use them,
    // exactly like the real system's own ActorSheetDsa5#_prepareTabs.
    const planner = !limited && this.actor.isOwner ? getPlannerTab() : null;
    const tabs = this.constructor.HELPER_TABS
      .filter(tab => (tab.id !== 'magic' || magic.hasSpells) && (tab.id !== 'religion' || magic.hasPrayers) && (tab.id !== PLANNER_TAB_ID || planner)
        && (tab.id !== 'companion' || (typeof this.prepareCompanionTab === 'function' && !this.actor.getFlag?.(MODULE_ID, 'hideCompanionTab')))
        && (tab.id !== QUESTS_TAB || !isFoundry13())
        && ((tab.id !== QUESTS_TAB && tab.id !== PERSONAE_TAB) || (!limited && almanacTabEnabled(tab.id))))
      .map(tab => ({ ...tab, label: this._tabLabel(tab.id), hint: this._tabHint(tab.id) }));
    if (!tabs.some(tab => tab.id === this._currentTab)) this._currentTab = 'cover';
    // DSA5StatusEffects.prepareActiveEffects() hands us CONFIG.statusEffects in its raw config order (roughly by
    // severity/category) — the add-condition picker reads better alphabetically (Nutzer-Feedback 2026-09-19).
    if (Array.isArray(context.manualConditions)) {
      context.manualConditions = [...context.manualConditions].sort((a, b) => localize(a.name).localeCompare(localize(b.name), game.i18n.lang));
    }
    const favorites = Object.fromEntries((this.actor.getFlag(MODULE_ID, 'favorites') ?? []).filter(id => this.actor.items.has(id)).map(id => [id, true]));
    const skillGroups = Object.entries({ ...prepare.allSkillsLeft, ...prepare.allSkillsRight }).map(([id, items]) => ({ id, items }));
    const specs = {};
    for (const kind of ['general', 'combat', 'magical', 'clerical']) {
      specs[kind] = Array.from(prepare.sortedSpecs?.[kind] ?? []).filter(cat => kind !== 'general' || cat !== 'language')
        // DSA5 ab 8.2 führt Traditions-SF getrennt (prepare.traditionAbilities), bei uns stehen sie weiter in der Liste.
        .map(cat => ({ cat, items: [...(prepare.traditionAbilities?.[cat] ?? []), ...(prepare.specAbs?.[cat] ?? [])] })).filter(group => group.items.length);
    }
    // Own labels ("Nahkampfwaffen"/"Fernkampfwaffen") instead of the system's own 'closeCombatAttacks'/'rangeweapons'
    // strings ("Nahkampfangriffe") — Nutzer-Feedback 2026-09-19: the panel holds worn weapons, not "attacks", and
    // the system's own DE/EN wording can't be changed here without touching the vendored dsa5 lang files.
    const weaponGroups = [
      { label: 'DSA5HELPERS.MeleeWeapons', type: 'meleeweapon', items: [...(prepare.wornMeleeWeapons ?? []), ...(prepare.traits?.meleeAttack ?? [])] },
      { label: 'DSA5HELPERS.RangedWeapons', type: 'rangeweapon', ranged: true, items: [...(prepare.wornRangedWeapons ?? []), ...(prepare.traits?.rangeAttack ?? [])] },
    ];
    // weapontype 0 == melee (also used further down to decide whether a combat skill shows a parry value) —
    // matches the click-dummy's Nahkampftechniken/Fernkampftechniken split (COMBAT_SKILLS filtered by pa !== "—").
    const combatSkillGroups = [
      { label: 'DSA5HELPERS.MeleeSkills', items: (prepare.combatskills ?? []).filter(item => Number(item.system.weapontype.value) === 0) },
      { label: 'DSA5HELPERS.RangeSkills', ranged: true, items: (prepare.combatskills ?? []).filter(item => Number(item.system.weapontype.value) !== 0) },
    ];
    // Kampftechnik je Waffe (parts/combatskill-link.hbs): wie im System per Name gesucht (actor-dsa5.js
    // combatskills.find(s => s.name === item.system.combatskill.value)), mit Kampftechnikwert für die Anzeige.
    const combatSkillIndex = Object.fromEntries((prepare.combatskills ?? []).map(item => [item.name, { id: item._id, name: item.name, value: item.system.talentValue?.value }]));
    let energyZones = null;
    const armory = game.modules?.get('dsa5-armory2');
    if (!limited && armory?.active && armory.api?.isEnergyZonesActive?.(this.actor)) {
      try {
        // Derselbe Anzeigeweg wie Rüstkammer-IIs Bogen UND Bearbeiten-Dialog.
        // Die gespeicherten Actor-Felder können vor der ersten Initialisierung noch 0/0 sein.
        const { default: EnergyZones } = await import(foundry.utils.getRoute('modules/dsa5-armory2/modules/energyzones.js'));
        energyZones = EnergyZones.getZoneDisplayData(this.actor);
      } catch (error) {
        console.warn(`${MODULE_ID} | Zonenanzeige von Rüstkammer II nicht verfügbar`, error);
      }
    }
    const body = limited ? null : this._bodyContext(prepare, energyZones);
    // Favoriten-Waffen: alle Waffen wie unter „Weitere Waffen“, nicht nur getragene — das System führt nur Waffen in
    // den Händen als getragen (Issue #30). Ausrüstung samt Inhalt der Behältnisse, ohne Waffen (die stehen oben);
    // Sonderfertigkeiten aus allen Reitern (Issue #30).
    const unique = items => [...new Map(items.map(item => [item._id, item])).values()];
    const withChildren = items => items.flatMap(item => [item, ...withChildren(item.children ?? [])]);
    const equipment = withChildren(Object.values(prepare.inventory ?? {}).flatMap(section => section?.items ?? []))
      .filter(item => !['meleeweapon', 'rangeweapon'].includes(item.type))
      .map(item => Object.assign(item, { dsa5hConsumable: ['consumable', 'plant'].includes(item.type) }));
    // Stufe wie der roman-Helfer des Systems: nur bei mehrstufigen Einträgen (Vorteile max, Sonderfertigkeiten maxRank).
    const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
    const withLevel = items => items.map(item => {
      const max = Number(item.system?.maxRank?.value ?? item.system?.max?.value);
      const step = Number(item.system?.step?.value);
      // Sprachen (#95): Stufe I–III; Schriften ohne Stufen bleiben leer. Keine Muttersprache (MS): Sprachen gehen nur bis
      // Stufe III, und das System speichert nicht, welche Sprache die Muttersprache ist (Nutzerentscheidung 2026-12-02).
      const level = Number.isFinite(max) && max < 2 ? '' : ROMAN[step - 1] ?? '';
      return Object.assign(item, { dsa5hLevel: level, dsa5hLevelTip: level ? game.i18n.format('DSA5HELPERS.LevelOf', { level }) : '' });
    });
    const languages = withLevel(prepare.specAbs?.language ?? []);
    const favoriteGroups = [
      { label: 'skills', items: skillGroups.flatMap(group => group.items) },
      { label: 'DSA5HELPERS.Weapons', weapon: true, items: [...weaponGroups.flatMap(group => group.items), ...(body?.others ?? []).map(other => other.item)] },
      { label: 'spells', items: [...(magic.spellList ?? []), ...(magic.ritualList ?? []), ...(magic.spellActions ?? []).flatMap(group => group.items), ...(magic.ritualActions ?? []).flatMap(group => group.items)] },
      { label: 'liturgies', items: [...(magic.liturgy ?? []), ...(magic.ceremony ?? [])] },
      { label: 'DSA5HELPERS.Tabs.inventory', equipment: true, items: equipment },
      { label: 'DSA5HELPERS.SpecialAbilities', special: true, items: Object.values(specs).flatMap(groups => groups.flatMap(group => group.items)) },
      // Issues #81, #82: Vor-/Nachteile sowie Sprachen und Schriften mit Stufe, ohne Wurf.
      { label: 'DSA5HELPERS.AdvantagesDisadvantages', rank: true, items: withLevel([...(prepare.advantages ?? []), ...(prepare.disadvantages ?? [])]) },
      { label: 'SpecCategory.language', rank: true, items: languages },
    ].map(group => ({ ...group, items: unique(group.items.filter(item => favorites[item._id])) })).filter(group => group.items.length);
    // Talent-Vorschläge (Titelblatt, parts/suggestions.hbs): nur für Owner, die letzte Liste wirkt als leichter Bonus,
    // damit Karten nicht bei jedem Neuzeichnen springen.
    // Anzahl je Benutzer in den Moduleinstellungen, 0 = Panel aus (dann wird auch nichts berechnet).
    const count = !limited && context.owner ? suggestionCount(this.actor) : 0;
    const suggestions = count ? buildSuggestions(this.actor, skillGroups.flatMap(group => group.items), favorites, this._suggestionIds, count) : [];
    this._suggestionIds = suggestions.filter(entry => !entry.messageId).map(entry => entry.id);
    for (const entry of suggestions) {
      const modifier = entry.modifier ? ` · ${entry.modifier > 0 ? '+' : '−'}${Math.abs(entry.modifier)}` : '';
      entry.reasonLabel = localize('DSA5HELPERS.Suggestions.Reason.' + entry.reason) + modifier;
    }
    // Hintergrundgeschichte/Notizen/Private Notizen/GM-Notizen als Unter-Tabs statt vier gestapelter Volltext-Panels
    // (Nutzer-Feedback 2026-09-19) — Sichtbarkeit der letzten beiden Reiter folgt denselben Bedingungen wie bisher
    // die Panels selbst ({{#if owner}}/{{#if isGM}} in notes.hbs).
    const noteSubtabs = [
      // Persönliche Daten als eigener, erster Unterreiter statt dauerhafter Spalte links (Issue #26).
      { id: 'details', label: localize('personalDetails') },
      { id: 'biography', label: localize('biography') },
      { id: 'notes', label: localize('Notes') },
    ];
    if (context.owner) noteSubtabs.push({ id: 'ownernotes', label: localize('ownerNotes') });
    if (context.isGM) noteSubtabs.push({ id: 'gmnotes', label: localize('DSA5HELPERS.GMNotes') });
    // Smartphone-Oberfläche (Mobile Support, scripts/mobile/mobile.js setzt die Body-Klasse in init): einzelne Bausteine
    // nur dort, z. B. die Status-Kacheln. Am Desktop immer false.
    const phone = !!globalThis.document?.body?.classList?.contains('dsa5h-phone');
    const subnav = [
      // Own SKILL.* strings ("Körpertalente" etc.) end in "-talente" — dropped here to keep the sub-tabs compact,
      // matching the click-dummy's buildSkillSubTabs() (the full name still shows in the panel title below).
      { tab: 'skills', items: [...skillGroups.map(group => ({ id: group.id, label: localize('SKILL.' + group.id).replace(/s?talente$/i, '') })), { id: 'aggregated', label: localize('aggregatedTests') }] },
      // „Körper“ ersetzt die frühere „Übersicht“ (Issue #29, Nutzer-Entscheidung 2026-10-02); deren Waffentabellen
      // stehen jetzt unter dem Körper-Panel.
      // Smartphone (Mobile Support, MOBILE.md 14.3): ohne Körper-Silhouette heißt der erste Abschnitt „Waffen“, die Rüstung
      // bekommt eine eigene Sprungmarke (body.hbs setzt dafür data-sub-panel="combat:armor").
      { tab: 'combat', items: phone
        ? [{ id: 'body', label: localize('DSA5HELPERS.Mobile.Weapons') }, { id: 'armor', label: localize('Equipment.armor') }, { id: 'skills', label: localize('DSA5HELPERS.Mobile.CombatSkills') }]
        : [{ id: 'body', label: localize('DSA5HELPERS.Body') }, { id: 'skills', label: localize('TYPES.Item.combatskill') }] },
      ...['magic', 'religion'].map(tab => ({ tab, items: [{ id: 'spells', label: localize(tab === 'magic' ? 'spells' : 'liturgies') }, { id: 'equipment', label: localize('DSA5HELPERS.Tabs.inventory') }] })),
      { tab: 'notes', items: noteSubtabs },
      { tab: PERSONAE_TAB, items: [{ id: 'dramatis', label: localize('DSA5HELPERS.Personae.Dramatis') }, { id: 'bestiary', label: localize('DSA5HELPERS.Personae.Bestiary') }] },
    ];
    if (isFoundry13()) {
      const religion = subnav.find(nav => nav.tab === 'religion');
      if (religion) religion.items = religion.items.filter(item => item.id !== 'equipment');
    }
    // Nur vorbereitete Systemdaten; ältere Systeme ohne Ladedialog erhalten keinen Einstieg.
    const source = prepare.powersource;
    const powerSources = !limited && magic.hasSpells && source?.max > 0
      && typeof this.constructor._powersourceEdit === 'function' && source.segments?.length
      ? { value: source.value, max: source.max, segments: source.segments } : null;
    this._powerSources = powerSources;
    const status = this.actor.system.status;
    const tradition = this._traditionNames();
    context.dsa5h = {
      supportsCompanions: typeof this.prepareCompanionTab === 'function',
      legacySystem: isFoundry13(),
      suggestions,
      suggestionsCollapsed: count ? suggestionsCollapsed() : false,
      suggestionsCount: count,
      suggestionsFewer: count > COUNT_MIN,
      suggestionsMore: count < COUNT_MAX,
      suggestionsRequested: suggestions.filter(entry => entry.messageId).length,
      sheetId: this.id, powerSources, limited, tabs, subnav, skillGroups, favorites, favoriteGroups, weaponGroups, combatSkillGroups, combatSkillIndex, specs,
      phone,
      // Status-Kacheln auf dem Smartphone (MOBILE.md 14.3, Dummy 17): Schmerz und Belastung aus den Zuständen des Systems,
      // Traglast wie im Ausrüstungs-Reiter.
      statusTiles: phone ? ['inpain', 'encumbered'].map(id => ({ id, value: (context.conditions ?? []).find(c => c.descriptor === id)?.value ?? 0 })) : [],
      currentTab: this._currentTab,
      godSchips: groupGodSchips(prepare.extraSchips, this.actor),
      // Gruppen-Schips (#109) wie im Systembogen (schipspart.hbs): System-Einstellung dsa5.groupschips „aktuell/max“,
      // nur zur Ansicht; nur am Heldenbogen, ohne Gruppen-Schips in der Welt (max 0) leer.
      groupSchips: this.actor.type === 'character' ? groupSchipsView(prepare.groupschips) : null,
      money: this._moneyPanel(prepare),
      // Kopf „Wappenbanner“ (2026-10-19): Bannerbild und Porträtform je Held als Actor-Flags.
      // Pfad CSS-sicher (#87): Apostroph im Dateinamen ließ das Banner leer.
      banner: cssUrlPath(this.actor.getFlag?.(MODULE_ID, 'bannerImg') || ''),
      portraitRound: this.actor.getFlag?.(MODULE_ID, 'portraitShape') === 'round',
      currentTabLabel: tabs.find(tab => tab.id === this._currentTab)?.label,
      // Drei Modi (Issue #34): Schloss des Systems zu = Spielen; offen = Steigern oder Bearbeiten (Actor-Flag sheetMode).
      // editMode = direkte Änderungen ohne AP, advanceMode = AP-Stepper, Lernen und Entfernen mit Erstattung.
      mode: this._sheetMode(prepare),
      editMode: this._sheetMode(prepare) === 'edit',
      advanceMode: this._sheetMode(prepare) !== 'play',
      specGeneral: { groups: specs.general, showSubheads: specs.general.length > 1 },
      // Füllstand wie im Inhalt-Reiter des DSA5-Item-Sheets (item-sheet.js _prepareContext: weightSum = Summe
      // Gewicht × Anzahl der direkten Inhalte). system.bagweight taugt dafür nicht: kein Schema-Feld, geht in der
      // toObject(false)-Kopie des Systembogens verloren (Nutzer-Feedback 2026-09-25: Werte passten nicht zum Inhalt).
      // item.children setzt der Systembogen selbst (actor-dsa5.js _setBagContent).
      bags: (prepare.inventory?.bags?.items ?? []).map(item => {
        const sum = (item.children ?? []).reduce((total, child) => total + (Number(child.system?.weight?.value) || 0) * (Number(child.system?.quantity?.value) || 0), 0);
        const weight = parseFloat(sum.toFixed(3));
        const capacity = Number(item.system.capacity) || 0;
        return Object.assign(item, { dsa5hFill: { weight, capacity, over: capacity > 0 && weight > capacity } });
      }),
      traditionItems: this._traditionItems(),
      tradition,
      // Sammelproben (Nutzer-Notiz 2026-09-30): je Talent Probe + FW wie in der Talentliste. Das Talent wird wie im
      // System gesucht (item-dsa5.js rollAggregatedProbe: Name + Typ skill); gewürfelt wird weiter über rollAggregatedProbe.
      aggregated: (prepare.aggregatedtests ?? []).map(item => ({
        item,
        // DSA5 8.1.9: Ziel-QS je Sammelprobe einstellbar (targetQs, Anzeige qsProgressLabel) und 0 erlaubte Proben =
        // unbegrenzt („∞“, Helfer infiniteIfZero). Die vorbereitete Kopie verliert Getter, daher vom echten Item lesen;
        // ältere Systeme (ab 8.1.5) ohne diese Felder zeigen weiter „x / 10“ bzw. die Zahl.
        ...this._aggregatedProgress(item),
        talents: ['', '2', '3'].map(which => ({ which, name: item.system?.talent?.['value' + which] })).filter(t => t.name)
          .map(t => ({ ...t, skill: this.actor.items.find(entry => entry.type === 'skill' && entry.name === t.name) })),
      })),
      inventory: Object.entries(prepare.inventory ?? {}).filter(([id, section]) => id !== 'bags' && section.show).map(([id, section]) => ({ id, ...section })),
      // initiative.value has no .max and carries a fractional tie-breaker for the combat tracker's sort order
      // (baseactor.js calcInitiative(): Math.round(value) + 0.01*value) — floored here exactly like every real
      // system template does ({{floor document.system.status.initiative.value}} in actor-main.hbs etc.).
      // Grundwerte (Eigenschaften-Reiter): Initiative abgerundet wie oben und im Systembogen.
      initiative: Math.floor(status.initiative?.value ?? 0),
      regenerations: ['wounds', 'astralenergy', 'karmaenergy'].filter(id => this.actor.system.repeatingEffects?.startOfRound?.[id]?.length).map(id => ({ id, active: !this.actor.system.repeatingEffects.disabled?.[id] })),
      // Reiter „Persönliche Daten“ in der Titelblatt-Leiste (Variante G, Issues #27/#31): nur ausgefüllte Felder,
      // dieselben Felder und Beschriftungen wie unter Notizen › Persönliche Daten (notes.hbs).
      personalDetails: [['Gender', 'gender'], ['Family', 'family'], ['Age', 'age'], ['Height', 'height'], ['Weight', 'weight'], ['Home', 'Home'], ['Socialstate', 'socialstate'], ['Hair_color', 'haircolor'], ['Eye_color', 'eyecolor'], ['Distinguishing_mark', 'distinguishingmark']]
        // Auswahlfelder wie der Sozialstatus speichert das System als Zahl (0 = „-“, 1–5 = Unfrei … Hochadel) —
        // angezeigt wird wie im Systembogen der Name aus den Choices des Schemas; 0 gilt als nicht ausgefüllt.
        .map(([label, key]) => {
          const raw = this.actor.system.details?.[key]?.value;
          let choices = this.actor.system.schema?.getField?.(`details.${key}.value`)?.choices;
          if (typeof choices === 'function') choices = choices();
          const value = choices ? (raw ? choices[raw] ?? '' : '') : String(raw ?? '').trim();
          return { label: localize(label), value };
        })
        .filter(field => field.value).map(field => ({ ...field, value: localize(field.value) }))
        // Sprachen und Schriften (#99): „Sprache (Garethi)“ → „Garethi III“; Schriften sind die Einträge ohne Stufen.
        .concat(languageDetails(languages)),
      happyTalentsExpanded: this._happyTalentsExpanded,
      // Hausregel Wundeinschätzung: Hinweis am Talent Heilkunde Wunden, nur wenn die SL die Regel eingeschaltet hat.
      woundCheckSkill: !limited && isRuleActive('woundCheck') ? findTreatWounds(this.actor)?.id ?? null : null,
      // Hausregel Helfen: Knopf in den Schnellaktionen des Kampf-Reiters (quick-actions.hbs).
      helpAction: !limited && isRuleActive('helpAction'),
      // Grundmanöver (Paladose, #45): Stufen und Knöpfe im Kampf-Reiter.
      maneuvers: !limited && isRuleActive('maneuvers') ? maneuverSheetData(this.actor) : null,
      // Passive Verteidigung (#56): Auswahl je Held im Kampf-Reiter, nur für Besitzer.
      autoDefense: !limited && this.actor.isOwner && isRuleActive('passiveDefense') ? { choices: defenseChoices(this.actor) } : null,
      // Gebundene AP (#69): Stand und Knopf unter Erfahrung (Reiter Eigenschaften), nur Helden.
      boundAP: !limited && this.actor.type === 'character' && isRuleActive('boundAP') ? boundApSheetData(this.actor) : null,
      body,
      happyTalentsCount: String(tradition.clerical.happyTalents ?? this.actor.system.happyTalents?.value ?? '').split(',').map(s => s.trim()).filter(Boolean).length,
      merchantNotice: this._merchantNotice(),
      // Freigabe für das Recht „Beschränkt“ (#116); Notizen darf jeder über die Systemaktion editKeepField bearbeiten.
      shares: sharedAreas(context),
      foreignNotes: !this.actor.isOwner && !!this.options?.actions?.editKeepField,
    };
    // Eingeschränkte Ansicht: nur die Felder des Systems, ohne die ergänzten Sprachen (#99) – die zeigt es dort nicht.
    const languageCount = languageDetails(languages).length;
    context.dsa5h.limitedDetails = context.dsa5h.personalDetails.slice(0, context.dsa5h.personalDetails.length - languageCount);
    // The original sheet prepares this only for its separate companion part.
    if (!limited && typeof this.prepareCompanionTab === 'function') await this.prepareCompanionTab(context);
    // Aufträge/Personen (#39): Listen aus den Almanach-Journalen, nur wenn der Reiter da ist.
    // Gelernte Erweiterungen je Zauber/Ritual/Liturgie/Zeremonie (#84) zum Aufklappen unter der Zeile.
    context.dsa5h.spellExtensions = limited ? {} : await this._spellExtensions();
    if (tabs.some(tab => tab.id === QUESTS_TAB)) context.dsa5h.quests = await loadQuests();
    if (tabs.some(tab => tab.id === PERSONAE_TAB)) {
      const personae = await loadPersonae();
      const byFaction = this._personae.byFaction;
      context.dsa5h.personae = {
        ...personae,
        byFaction,
        canSeeHidden: !!game.user?.isGM,
        sections: [['dramatis', 'DSA5HELPERS.Personae.Dramatis'], ['bestiary', 'DSA5HELPERS.Personae.Bestiary']]
          .map(([id, label]) => ({ id, label, total: personae[id].length, groups: groupPersonae(personae[id], byFaction) })),
      };
    }
    // Daten des Planer-Reiters (plannerSections/-TotalCost/-AvailableXP) direkt vom Planer; `tabs` braucht sein
    // Template für die Klasse `active` (parts/planner.hbs).
    if (planner) {
      await planner.prepareContext(this, context);
      context.dsa5h.planner = { tabs: { [PLANNER_TAB_ID]: { cssClass: 'active', group: 'sheet' } } };
    }
    return context;
  }

  // DSA5 7.5.1 (v13) mit „Reiter außerhalb des Bogens“ (tabsOutsideSheet) hängt beim ersten Rendern ein leeres
  // .sheet-body samt .main-content ins Fenster und setzt vertical-tabs; unser Bogen hat keine .tab-Bereiche dafür, der
  // leere Kasten nahm per flex die halbe Höhe (Rückmeldung 2026-10-28: Inhalt nur im oberen Drittel). Wieder entfernen.
  async _onFirstRender(context, options) {
    await super._onFirstRender(context, options);
    for (const body of this.element.querySelectorAll(':scope > .window-content > .sheet-body')) {
      if (!body.querySelector('.dsa5h-main, .dsa5h-tab')) body.remove();
    }
    this.element.classList.remove('vertical-tabs');
  }

  async _onRender(context, options) {
    this._closePowerSources();
    await super._onRender(context, options);
    this.element.dataset.mode = context.dsa5h.mode;
    this._updateModeButton(context.dsa5h.mode);
    this.element.dataset.theme = game.settings.get(MODULE_ID, 'theme');
    this._applyCurrentTab();
    // Karte des Systems beim Überfahren von Namen (#52).
    bindItemTooltips(this);
    this._observeGodSchips();
    // Kraftspeicher-Rundmenü nur per Klick oder Pfeil nach unten, nicht beim Überfahren (#73: verdeckte sonst den Bogen).
    const sourceAnchor = this.element.querySelector('.dsa5h-power-satellite');
    sourceAnchor?.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown') { event.preventDefault(); this._openPowerSources(sourceAnchor, 0, true); }
    });
    // Listener des Planer-Reiters (Anwenden/Verwerfen) — jedes Rendern baut den Reiter neu, also jedes Mal.
    this.element.querySelector('.dsa5h-auto-defense-select')?.addEventListener('change', event => setDefenseMode(this.actor, event.target.value));
    const plannerElement = context.dsa5h.planner && this.element.querySelector('.steigerungsplaner-tab');
    if (plannerElement) getPlannerTab()?.attachListeners(this, plannerElement);
    if (this._pendingScrollTop) this.element.querySelector('.dsa5h-content')?.scrollTo({ top: this._pendingScrollTop });
    this._restoreFocus(this._pendingFocus);
    this._pendingFocus = null;
    // Einmal je Fenster-Element, nicht je Instanz: Foundry baut nach close() beim nächsten Öffnen ein neues Element
    // (isFirstRender → _renderFrame), die Bogen-Instanz bleibt aber dieselbe. Mit einem reinen Instanz-Flag fehlten
    // danach alle Listener hier bis F5 — u. a. war der Bogen nicht mehr am Kopf verschiebbar (Fehler 2026-09-30).
    if (this._listenerElement !== this.element) {
      this._listenerElement = this.element;
      this.element.addEventListener('change', event => { if (event.target?.name) this._flashName = event.target.name; });
      // Heldenname einpassen (Issue #25): beim Tippen, bei geänderter Fensterbreite und sobald die Schrift geladen ist.
      this.element.addEventListener('input', event => {
        if (event.target?.closest?.('.dsa5h-name')) this._fitName();
        if (event.target?.closest?.('.dsa5h-ident')) this._sizeIdentity();
      });
      let observedWidth = 0;
      new ResizeObserver(([entry]) => {
        if (entry.contentRect.width === observedWidth) return;
        observedWidth = entry.contentRect.width;
        if (this._applyNarrow()) this._applyCurrentTab();
        else this._fitName();
      }).observe(this.element);
      document.fonts?.ready.then(() => { this._fitName(); this._sizeIdentity(); });
      // Knöpfe mit eigener Rechtsklick-Bedeutung (Nachladen zurücksetzen, Zustand senken, Menge verringern …):
      // das contextmenu-Ereignis würde sonst bis zur Zeile hochlaufen und dort zusätzlich das Kontextmenü des
      // Systems öffnen (Nutzer-Feedback 2026-09-28). Die Aktion selbst kommt über auxclick und bleibt unberührt.
      // Capture-Phase, weil Foundrys ContextMenu am selben Element (this.element) in der Bubble-Phase lauscht.
      this.element.addEventListener('contextmenu', event => {
        if (!event.target?.closest?.(this.constructor.RIGHT_CLICK_ACTIONS)) return;
        event.preventDefault();
        event.stopPropagation();
      }, { capture: true });
      // Seit die Titelleiste nur noch eine kleine Knopfgruppe ist, war das Fenster nur dort verschiebbar (Nutzer-
      // Feedback 2026-09-30). Ein Druck auf eine freie Stelle im dunklen Kopf wird deshalb an Foundrys eigene
      // Zieh-Logik der .window-header weitergereicht (ApplicationV2 lauscht dort auf pointerdown und verfolgt
      // pointermove danach am ganzen Fenster). Nur der Kopf, nicht Seitenleiste/Reiterleiste (Rückmeldung
      // 2026-09-30); Hinweis für Spielende ist der Greif-Cursor (CSS .dsa5h-head).
      // Seit Issue #22 außerdem das obere Rahmenband (24px, border des Fensters — dort ist this.element selbst das Ziel).
      this.element.addEventListener('pointerdown', event => {
        if (event.button !== 0 || !this.window?.header || !this._isDragHandle(event)) return;
        this.window.header.dispatchEvent(new PointerEvent('pointerdown', {
          bubbles: true, button: 0, buttons: event.buttons, clientX: event.clientX, clientY: event.clientY,
          pointerId: event.pointerId, pointerType: event.pointerType, isPrimary: event.isPrimary
        }));
      });
      // Doppelklick auf dieselben freien Kopfstellen minimiert wie im Systembogen — Foundrys eigener Handler an der
      // .window-header (minimize/maximize, beachtet options.window.minimizable). Aufklappen dann über die Titelleiste.
      this.element.addEventListener('dblclick', event => {
        if (!this.window?.header || !this._isDragHandle(event)) return;
        this.window.header.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, clientX: event.clientX, clientY: event.clientY }));
      });
      // Hand-Auswahl im Reiter „Körper“: nur die Hand-Logik des Systems (actor-dsa5.js equipWeaponToHand) —
      // 1H-Waffe in die gewählte Hand (die dortige Waffe wird abgelegt), beidhändige Waffe belegt beide Hände.
      this.element.addEventListener('change', event => {
        const select = event.target?.closest?.('select[data-dsa5h-hand]');
        if (!select) return;
        event.stopPropagation();
        const hand = select.dataset.dsa5hHand;
        const id = select.value;
        if (id) this._takeOutOfContainer(id).then(() => this.actor.equipWeaponToHand(id, { hand, equip: true })).then(() => this._rememberHand(id, hand));
        else if (select.dataset.current) this.actor.equipWeaponToHand(select.dataset.current, { equip: false });
      }, { capture: true });
      // Zauber-/Liturgie-Dialog im Reiter „Körper“: showModal() legt ihn in den Top-Layer über alles, auch über Foundrys
      // Probenfenster (Rückmeldung 2026-09-30: Probe öffnete sich dahinter). Jede Aktion darin (Probe, Item öffnen …)
      // schließt ihn deshalb zuerst; die Aktion selbst läuft danach normal über Foundrys Handler in der Bubble-Phase.
      // Offen halten ginge ohnehin nicht: AsP/KaP-Verbrauch rendert den ganzen Bogen neu.
      this.element.addEventListener('click', event => {
        const action = event.target?.closest?.('[data-action]');
        const dialog = action?.closest('dialog.dsa5h-cast-dialog[open]');
        if (dialog && action.dataset.action !== 'dsa5hCloseCast') dialog.close();
      }, { capture: true });
      // scroll bubbelt nicht — Capture-Phase am Fenster, weil .dsa5h-content bei jedem Render neu entsteht.
      this.element.addEventListener('scroll', event => {
        if (event.target?.classList?.contains('dsa5h-content')) this._onContentScroll();
        // Das Munitionsmenü steht fest auf dem Bildschirm (Popover) und wandert beim Bildlauf mit seinem Knopf mit.
        this.element.querySelectorAll('details.dsa5h-ammo-pick[open]').forEach(details => this._placeAmmoMenu(details));
      }, { capture: true, passive: true });
      // toggle bubbelt nicht: Capture-Phase, damit auch neu gerenderte <details> erfasst werden.
      this.element.addEventListener('toggle', event => {
        if (event.target?.matches?.('details.dsa5h-ammo-pick')) this._placeAmmoMenu(event.target);
      }, { capture: true });
      this.element.addEventListener('scrollend', event => {
        if (event.target?.classList?.contains('dsa5h-content')) this._jumping = false;
      }, { capture: true, passive: true });
      // Munitionswahl (<details class="dsa5h-ammo-pick">) schließt sich bei einem Klick daneben wie ein Dropdown.
      this.element.addEventListener('click', event => {
        this.element.querySelectorAll('details.dsa5h-ammo-pick[open]').forEach(details => { if (!details.contains(event.target)) details.open = false; });
      });
    }
    if (this._flashName) {
      this._flash(this.element.querySelector(`[name="${CSS.escape(this._flashName)}"]`));
      this._flashName = null;
    }
    if (context.dsa5h.limited) return;
    const companion = this.element.querySelector('[data-tab-panel="companion"]');
    if (companion && typeof this.attachCompanionTabListeners === 'function') {
      this.attachCompanionTabListeners(companion);
      this._labelCompanionButtons(companion);
    }
    const searchHandlers = { talent: () => this._applyCurrentTab(), gear: () => this._applyGearSearch(), combatskill: () => this._applyCombatSkillSearch(), personae: () => this._applyPersonae() };
    for (const [kind, selector] of Object.entries({ talent: '.talentSearch', gear: '.gearSearch', combatskill: '.combatSkillSearch', personae: '.personaeSearch' })) {
      const input = this.element.querySelector(selector);
      if (!input) continue;
      input.value = this._search[kind];
      input.addEventListener('input', () => { this._search[kind] = input.value; searchHandlers[kind](); });
    }
    this._applyGearSearch();
    this._applyCombatSkillSearch();
    this._attachConditionSearch();
  }

  // „Zustand hinzufügen“ mit Suche (Issue #37): filtert die Knöpfe nach Namen, Enter fügt den einzigen Treffer hinzu,
  // Escape leert bzw. schließt. Beim Aufklappen leer und (nur mit Maus) fokussiert — auf Touch-Geräten würde sonst
  // sofort die Bildschirmtastatur das Blatt verdecken.
  _attachConditionSearch() {
    const picker = this.element.querySelector('.dsa5h-condition-picker');
    const input = picker?.querySelector('.dsa5h-condition-search');
    if (!input) return;
    const entries = [...picker.querySelectorAll('[data-action="statusAdd"]:not([data-id="custom"])')];
    const none = picker.querySelector('.dsa5h-condition-none');
    const visible = () => entries.filter(button => !button.hidden);
    const apply = () => {
      const query = input.value.trim().toLocaleLowerCase(game.i18n.lang);
      for (const button of entries) button.hidden = !!query && !button.textContent.toLocaleLowerCase(game.i18n.lang).includes(query);
      if (none) none.hidden = visible().length > 0;
    };
    input.addEventListener('input', apply);
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        const hits = visible();
        if (input.value.trim() && hits.length === 1) hits[0].click();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        if (input.value) { input.value = ''; apply(); }
        else { picker.open = false; picker.querySelector('summary')?.focus(); }
      }
    });
    picker.addEventListener('toggle', () => {
      if (!picker.open) return;
      input.value = '';
      apply();
      if (window.matchMedia('(pointer: fine)').matches) input.focus();
    });
  }

  // Gefährten-Reiter nutzt die Systemvorlage (actor-companion.hbs) unverändert; deren reine Symbolknöpfe bekommen
  // hier eine Kurzbeschriftung daneben (Paket G, 2026-09-28) — statt die ganze Vorlage zu kopieren.
  static COMPANION_BUTTON_LABELS = {
    openSkillSelection: 'DSA5HELPERS.CompanionShort.skills',
    toggleHotbarControl: 'DSA5HELPERS.CompanionShort.hotbar',
    trainCompanion: 'DSA5HELPERS.CompanionShort.train',
    toggleMount: 'DSA5HELPERS.CompanionShort.mount',
  };

  _labelCompanionButtons(root) {
    for (const [action, key] of Object.entries(this.constructor.COMPANION_BUTTON_LABELS)) {
      root.querySelectorAll(`button[data-action="${action}"]`).forEach(button => {
        if (button.querySelector('.dsa5h-btn-short')) return;
        const label = document.createElement('span');
        label.className = 'dsa5h-btn-short';
        label.textContent = game.i18n.localize(key);
        button.append(label);
        button.classList.add('dsa5h-labeled');
      });
    }
    // Knopfspalte aus der Loyalitätszeile in den Kartenkopf (vor das ⋮) — wie im Clickdummy (Knöpfe in der
    // Titelzeile). Neben Loyalität + 7er-Hotbar lief sie rechts aus der Karte (Nutzer-Feedback 2026-09-30). Die
    // System-Handler suchen nur .companion-header-ui (die ganze Karte), das Verschieben innerhalb bleibt also folgenlos.
    root.querySelectorAll('.companion-header-ui').forEach(card => {
      // Lange Namen werden per CSS gekürzt — der volle Name steht dann im Tooltip.
      const name = card.querySelector('.member-card h3 > a');
      if (name && !name.dataset.tooltip) name.dataset.tooltip = name.textContent.trim();
      const actions = card.querySelector('.companion-loyalty-row > .flexcol');
      const slot = card.querySelector('.member-card > .flex0');
      if (!actions || !slot) return;
      actions.classList.add('dsa5h-companion-actions');
      slot.prepend(actions);
    });
    // Begleiter entfernen sichtbar machen (Nutzer 2026-10-20: im ⋮-Menü zu versteckt) — beschrifteter Knopf im
    // Knopfraster der Karte (freie Zelle neben „Trick“), nur im Bearbeiten-Modus. Neben dem ⋮ lag er unter dem
    // Zahm/Wild-Auswahlfeld des Systems. Optik von den Systemknöpfen übernommen (ohne deren Symbolklasse).
    if (this._sheetMode() === 'edit') {
      root.querySelectorAll('.companion-header-ui .dsa5h-companion-actions').forEach(actions => {
        if (actions.querySelector('.dsa5h-companion-remove')) return;
        const sibling = actions.querySelector('button.dsa5h-labeled');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `${(sibling?.className ?? '').split(/\s+/).filter(c => c && !c.startsWith('fa-') && c !== 'fa-rotate-180').join(' ')} fas fa-trash dsa5h-labeled dsa5h-companion-remove`;
        button.dataset.action = 'dsa5hRemoveCompanion';
        const label = game.i18n.localize('DSA5HELPERS.CompanionRemove');
        button.dataset.tooltip = label;
        button.setAttribute('aria-label', label);
        const text = document.createElement('span');
        text.className = 'dsa5h-btn-short';
        text.textContent = game.i18n.localize('DSA5HELPERS.CompanionShort.remove');
        button.append(text);
        actions.append(button);
      });
    }
  }

  // Reiter „Körper“ (Kampf-Unterreiter, Issue #6/#29): Hände links und rechts der Figur (Haupthand links, Nebenhand
  // rechts), Rüstung mittig über der Figur (Issue #36). Haupt-/Nebenhand kommen aus den vom System vorbereiteten getragenen Waffen
  // (system.worn.offHand); beidhändig wie im System (weapon_hands.js isTwoHandedWeapon: Nahkampf über RuleChaos,
  // Fernkampf über worn.requiresBothHands). Eine beidhändige Waffe steht auf der per Actor-Flag gewählten Seite, die
  // andere Seite zeigt nur einen Hinweis.
  _bodyContext(prepare, energyZones = null) {
    const RuleChaos = systemApi()?.apps?.RuleChaos;
    const twoHanded = item => item.type === 'meleeweapon'
      ? (RuleChaos ? RuleChaos.isWieldedTwohanded(item) : !!item.wieldedTwoHand)
      : item.system?.worn?.requiresBothHands !== false;
    const worn = [...(prepare.wornMeleeWeapons ?? []), ...(prepare.wornRangedWeapons ?? [])];
    // Mit „Handbeschränkung ignorieren“ können mehrere Waffen in derselben Hand angelegt sein: dann zuerst die zuletzt
    // für diese Hand gewählte (Issue #79, _rememberHand), sonst wie bisher die erste.
    const choice = this.actor.getFlag?.(MODULE_ID, 'handChoice') ?? {};
    const inHand = (offHand, exclude) => {
      const candidates = worn.filter(w => w !== exclude && !!w.system?.worn?.offHand === offHand);
      return candidates.find(w => w._id === choice[offHand ? 'offhand' : 'main']) ?? candidates[0] ?? null;
    };
    const main = inHand(false);
    const mainTwoHanded = !!main && twoHanded(this.actor.items.get(main._id) ?? main);
    const off = mainTwoHanded ? null : inHand(true, main);
    const weapons = [...(this.actor.items?.values?.() ?? [])].filter(item => ['meleeweapon', 'rangeweapon'].includes(item.type))
      .sort((a, b) => a.name.localeCompare(b.name, game.i18n.lang));
    // Griffwechsel ein-/beidhändig an der Hand (Rückmeldung 2026-10-05): nur Nahkampfwaffen, die das System umschalten
    // lässt (meleeweapon.js swapNumberWeaponHands: nicht Dolche/Fechtwaffen); 'two' = auf beidhändig wechseln.
    const gripSwitch = data => {
      const item = data && this.actor.items.get(data._id);
      if (item?.type !== 'meleeweapon' || item.system.constructor.NOT_TWO_HANDED_WEAPON_TYPES?.has(game.i18n.localize('LocalizedCTs.' + item.system.combatskill.value))) return null;
      return twoHanded(item) ? 'one' : 'two';
    };
    const slot = (hand, item) => ({
      hand,
      label: hand === 'main' ? 'mainHand' : 'offHand',
      item,
      gripSwitch: gripSwitch(item),
      ranged: item?.type === 'rangeweapon',
      options: weapons.filter(w => hand === 'main' || !twoHanded(w)).map(w => ({ id: w.id, name: w.name, twoHanded: twoHanded(w), container: this._containerOf(w)?.name ?? '', selected: w.id === item?._id })),
    });
    const armor = prepare.wornArmor ?? [];
    const species = String(this.actor.system?.details?.species?.value ?? '');
    const placeholder = /elf/i.test(species) ? 'Elf' : /zwerg|dwarf/i.test(species) ? 'Zwerg' : 'Mensch';
    const portrait = this.actor.getFlag?.(MODULE_ID, 'bodyFigure') === 'portrait';
    const hands = mainTwoHanded ? [slot('main', main)] : [slot('main', main), slot('offhand', off)];
    const twoHandedSide = this.actor.getFlag?.(MODULE_ID, 'twoHandedSide') === 'right' ? 'right' : 'left';
    const weaponSide = { slot: hands[0], twoHanded: true, moveTo: twoHandedSide === 'left' ? 'right' : 'left' };
    const encumbrance = armor.reduce((sum, item) => sum + (Number(item.system?.calculatedEncumbrance) || 0), 0);
    // Schild-Tooltip: Rüstungsschutz der Teile (prepare.armorSum) und getrennt Zauber-/Liturgie-Schutz wie im
    // Systembogen (actor-combat.hbs „protection (armorSum, spellArmor, liturgyArmor)“), dazu die Belastung je Teil.
    const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const magicArmor = (Number(prepare.spellArmor) || 0) + (Number(prepare.liturgyArmor) || 0);
    const armorTooltip = [
      `<strong>${esc(game.i18n.localize('protection'))} ${prepare.armorSum ?? 0}</strong>`,
      ...armor.map(item => `${esc(item.name)}: ${esc(game.i18n.localize('CHARAbbrev.RS'))} ${item.system?.protection?.value ?? 0}, ${esc(game.i18n.localize('DSA5HELPERS.EncumbranceAbbr'))} ${item.system?.calculatedEncumbrance ?? 0}`),
      ...(prepare.spellArmor ? [`${esc(game.i18n.localize('spellArmor'))}: +${prepare.spellArmor}`] : []),
      ...(prepare.liturgyArmor ? [`${esc(game.i18n.localize('liturgyArmor'))}: +${prepare.liturgyArmor}`] : []),
      `<strong>${esc(game.i18n.localize('encumbrance'))} ${encumbrance}</strong>`,
    ].join('<br>');
    // Kurzübersicht „Weitere Waffen“: alle Waffen außerhalb der Hände und Angriffe aus Eigenschaften. Das System führt
    // nur Waffen in den Händen als getragen (equipWeaponToHand legt die bisherige ab), nicht getragene Waffen bereitet
    // es nicht vor — ihre Werte daher wie im Probendialog über Actordsa5._prepareMeleeWeapon/_prepareRangeWeapon
    // (ohne Nebenhand-Modifikator), auf einer frischen Kopie, damit die Inventardaten unberührt bleiben (Rückmeldung 2026-10-05).
    const ActorClass = this.actor.constructor;
    const ammo = [...(this.actor.items?.values?.() ?? [])].filter(item => item.type === 'ammunition').map(item => item.system.prepareEmbeddedItemSheet());
    // Waffen in einem Behälter führt das System nie als getragen, auch wenn „angelegt“ gesetzt ist — sie gehören hierher.
    const unworn = weapons.filter(item => !worn.some(w => w._id === item.id)).flatMap(item => {
      try {
        const data = item.system.prepareEmbeddedItemSheet();
        return [item.type === 'meleeweapon'
          ? ActorClass._prepareMeleeWeapon(data, prepare.combatskills ?? [], this.actor, [], false)
          : ActorClass._prepareRangeWeapon(data, ammo, prepare.combatskills ?? [], this.actor, false)];
      } catch (error) {
        console.warn(`${MODULE_ID} | Waffe ${item.name} konnte nicht vorbereitet werden`, error);
        return [];
      }
    });
    // Mehr als zwei angelegte Waffen ohne Handzuordnung (ältere Daten, Ziehen in den Kampf-Reiter des Systembogens; v13-Welt
    // 2026-10-28): das System liest wie wir nur Haupt- und Nebenhand, die übrigen bleiben angelegt. Eigener Abschnitt
    // „Ebenfalls angelegt“ statt unauffällig unter „Weitere Waffen“ (Nutzer-Entscheidung 2026-10-28), Daten unverändert.
    const alsoWorn = worn.filter(w => w !== main && w !== off).map(item => ({ item, ranged: item.type === 'rangeweapon', equip: true, takeInHand: true }));
    const others = [
      ...unworn.map(item => ({ item, ranged: item.type === 'rangeweapon', equip: true, container: this._containerInfo(item) })),
      ...(prepare.traits?.meleeAttack ?? []).map(item => ({ item, ranged: false })),
      ...(prepare.traits?.rangeAttack ?? []).map(item => ({ item, ranged: true })),
    ];
    // Rüstung mittig über der Figur (Issue #36, Nutzer-Entscheidung 2026-10-20 „Wappenschild“): Gesamtschutz auf dem
    // Bild der Hauptrüstung, weitere Teile nur bei mehr als einem darunter. Hauptrüstung = per Actor-Flag gewähltes
    // getragenes Teil, sonst das mit dem höchsten RS.
    const flagged = this.actor.getFlag?.(MODULE_ID, 'mainArmor');
    const mainArmor = armor.find(item => item._id === flagged)
      ?? armor.reduce((best, item) => (!best || (Number(item.system?.protection?.value) || 0) > (Number(best.system?.protection?.value) || 0) ? item : best), null);
    return {
      armor,
      mainArmor,
      // Weitere Teile mit Tooltip (Name, RS, BE; escaped wie das Schild) — im schmalen Bogen steht nur das Bild mit RS.
      extraArmor: armor.length > 1 ? armor.filter(item => item !== mainArmor).map(item => ({
        item,
        tooltip: `${esc(item.name)}: ${esc(game.i18n.localize('CHARAbbrev.RS'))} ${item.system?.protection?.value ?? 0}, ${esc(game.i18n.localize('DSA5HELPERS.EncumbranceAbbr'))} ${item.system?.calculatedEncumbrance ?? 0}`,
      })) : [],
      // Freie bzw. von der beidhändigen Waffe belegte Seite: im schmalen Bogen nimmt sie die Rüstung auf (CSS, Abschnitt 18).
      alsoWorn,
      freeSide: mainTwoHanded ? (twoHandedSide === 'left' ? 'right' : 'left') : !off ? 'right' : !main ? 'left' : null,
      zones: this._armorZones(armor, energyZones),
      encumbrance,
      armorTooltip,
      magicArmor,
      others,
      hands,
      single: mainTwoHanded,
      left: !mainTwoHanded ? { slot: hands[0] } : twoHandedSide === 'left' ? weaponSide : { note: true },
      right: !mainTwoHanded ? { slot: hands[1] } : twoHandedSide === 'right' ? weaponSide : { note: true },
      twoHandedSide,
      // Freie Nebenhand kompakt (40-px-Kachel „+“) statt einer leeren großen Kachel (Rückmeldung 2026-09-30).
      offFree: !mainTwoHanded && !off,
      portrait,
      figure: portrait ? this.actor.img : `systems/dsa5/icons/species/${placeholder}.webp`,
      initiative: Math.floor(this.actor.system?.status?.initiative?.value ?? 0),
    };
  }

  // Trefferzonen-Regel (Kompendium 1 „enableHitzones“ + Rüstkammer 2 „enableArmorZones“, wie dort registerSetup) —
  // nur für Charaktere. Je Zone die Summe der getragenen Teile (prepare.wornArmor, Verschleiß schon vom System
  // eingerechnet) plus system.totalArmor, wie Rüstkammer 2 renderArmorZones. Ohne die Regel null. Die Belastung bleibt
  // die des Wappenschilds (dsa5h.body.encumbrance).
  // Reihenfolge Kopf, Torso, Arme, Beine; im Kreuz steht der rechte Arm links (die Figur schaut einen an).
  _armorZones(armor, energyZones = null) {
    const active = id => game.modules?.get(id)?.active;
    const on = (module, key) => { try { return !!game.settings.get(module, key); } catch { return false; } };
    if (this.actor.type !== 'character' || !active('dsa5-compendium') || !active('dsa5-armory2')
      || !on('dsa5-compendium', 'enableHitzones') || !on('dsa5-armory2', 'enableArmorZones')) return null;
    const bonus = Number(this.actor.system?.totalArmor) || 0;
    const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const rsAbbr = game.i18n.localize('CHARAbbrev.RS');
    return ['head', 'value', 'rightarm', 'leftarm', 'rightleg', 'leftleg'].map(key => {
      const items = armor.filter(item => Number(item.system?.protection?.[key]) > 0);
      const label = game.i18n.localize(`DSA5HELPERS.Zone.${key}`);
      const rs = items.reduce((sum, item) => sum + Number(item.system.protection[key]), 0) + bonus;
      // Tooltip als HTML wie das Schild: Namen escaped, Foundry setzt den Inhalt per innerHTML.
      const tooltip = [`<strong>${esc(label)}: ${rsAbbr} ${rs}</strong>`, ...items.map(item => `${esc(item.name)}: ${rsAbbr} ${Number(item.system.protection[key])}`), ...(bonus ? [`${esc(game.i18n.localize('DSA5HELPERS.ArmorBonus'))}: +${bonus}`] : [])].join('<br>');
      return {
        key,
        label,
        short: game.i18n.localize(`DSA5HELPERS.ZoneShort.${key}`),
        energy: energyZones?.[key]
          ? { ...energyZones[key], editable: this.actor.isOwner,
              failureTooltip: game.i18n.localize(`LEZ.failure.${key}`) } : null,
        rs,
        names: items.map(item => item.name).join(', '),
        tooltip,
        img: items[0]?.img ?? '',
        itemId: items[0]?._id ?? '',
      };
    });
  }

  // Behälter-Kachel (Issue #80): öffnet das Item gleich auf dem System-Reiter „Behältnis“ (EquipmentSheet, Reiter
  // containerContent, Gruppe sheet) statt auf „Beschreibung“; geöffnet wird über den unveränderten System-Handler.
  static _openBag(event, target) {
    const item = this.actor.items.get(this._getItemId(target));
    const sheet = item?.system?.isBagWithContents ? item.sheet : null;
    if (sheet?.tabGroups) {
      if (sheet.rendered) sheet.changeTab('containerContent', 'sheet');
      else sheet.tabGroups.sheet = 'containerContent';
    }
    return this.constructor._itemEdit.call(this, event, target);
  }

  static async _editPowerSources() {
    return openPowerSourceDialog(this);
  }

  // Munitionswahl (#74): Das Menü liegt als Popover in der obersten Ebene, weil die Waffenkarte überstehende Inhalte
  // abschneidet (overflow: hidden für das Wasserzeichen). Unter dem Knopf, bei zu wenig Platz darüber, nie über den Rand.
  _placeAmmoMenu(details) {
    const menu = details.querySelector('.dsa5h-ammo-menu');
    if (!menu?.showPopover) return;
    if (!details.open) {
      if (menu.matches(':popover-open')) menu.hidePopover();
      return;
    }
    if (!menu.matches(':popover-open')) menu.showPopover();
    const anchor = details.querySelector('summary').getBoundingClientRect();
    const { width, height } = menu.getBoundingClientRect();
    const below = anchor.bottom + 3;
    const top = below + height <= innerHeight - 8 ? below : Math.max(8, anchor.top - 3 - height);
    menu.style.left = `${Math.max(8, Math.min(innerWidth - width - 8, anchor.left))}px`;
    menu.style.top = `${top}px`;
  }

  static _showPowerSources(event, target) {
    this._openPowerSources(target, 0, true);
  }

  _closePowerSources(restoreFocus = false) {
    const popup = this._powerPopup;
    if (!popup) return;
    this._powerPopup = null;
    popup.events.abort();
    popup.anchor.classList.remove('dsa5h-power-open');
    popup.anchor.setAttribute('aria-expanded', 'false');
    popup.panel.remove();
    if (restoreFocus && popup.anchor.isConnected) popup.anchor.focus({ preventScroll: true });
  }

  async close(options) {
    this._closePowerSources();
    this._godObserver?.disconnect();
    if (godOverviewOpenFor(this)) closeGodOverview();
    return super.close(options);
  }

  _openPowerSources(anchor, page = 0, keyboard = false) {
    this._closePowerSources();
    const sources = this._powerSources;
    if (!sources || !anchor?.isConnected || this.showLimited()) return;
    const loc = (key, data) => data ? game.i18n.format('DSA5HELPERS.PowerSources.' + key, data)
      : game.i18n.localize('DSA5HELPERS.PowerSources.' + key);
    const make = (tag, className, text) => {
      const node = document.createElement(tag);
      node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    };
    const pages = Math.ceil(sources.segments.length / 5);
    page = Math.max(0, Math.min(pages - 1, page));
    const panel = make('div', 'dsa5h-power-radial');
    panel.id = `${this.id}-powersources`;
    panel.setAttribute('popover', 'manual');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', loc('Title'));
    const ring = make('div', 'dsa5h-power-ring');
    panel.append(ring);
    const bubble = (className, label, value, max) => {
      const node = make('button', className);
      node.type = 'button';
      node.style.setProperty('--fill', `${max ? Math.max(0, Math.min(100, value / max * 100)) : 0}%`);
      node.append(make('span', '', label), make('strong', '', `${value} / ${max}`));
      node.setAttribute('aria-label', loc('Source', { name: label, value, max }));
      node.title = loc('Source', { name: label, value, max });
      node.disabled = !this.actor.isOwner;
      if (this.actor.isOwner) node.dataset.action = 'dsa5hEditPowerSources';
      return node;
    };
    const center = bubble('dsa5h-power-center', loc('Title'), sources.value, sources.max);
    center.append(make('small', '', loc('Total')));
    ring.append(center);
    const rect = anchor.getBoundingClientRect();
    const cx = Math.max(46, Math.min(innerWidth - 46, rect.left + rect.width / 2));
    const cy = Math.max(46, Math.min(innerHeight - 46, rect.top + rect.height / 2));
    const visible = sources.segments.slice(page * 5, page * 5 + 5);
    // An schmalen Rändern als Halbkreis nach innen; der Mittelpunkt bleibt an der Speicherkugel.
    const candidates = [[-90, 360], [90, 180], [-90, 180], [0, 180], [180, 180]];
    const angleAt = (arc, index) => (arc[0] + arc[1] * (visible.length === 1 ? 0 : index / (arc[1] === 360 ? visible.length : visible.length - 1))) * Math.PI / 180;
    const overflow = arc => visible.reduce((score, _, index) => {
      const angle = angleAt(arc, index);
      const x = cx + Math.cos(angle) * 99;
      const y = cy + Math.sin(angle) * 99;
      return score + Math.max(0, 40 - x, x + 40 - innerWidth) + Math.max(0, 40 - y, y + 40 - innerHeight);
    }, 0);
    const arc = candidates.reduce((best, candidate) => overflow(candidate) < overflow(best) ? candidate : best);
    visible.forEach((source, index) => {
      const angle = angleAt(arc, index);
      const node = bubble('dsa5h-power-source', source.label, source.value, source.max);
      node.style.setProperty('--x', `${Math.cos(angle) * 99}px`);
      node.style.setProperty('--y', `${Math.sin(angle) * 99}px`);
      ring.append(node);
    });
    const control = (label, text, handler) => {
      const button = make('button', '', text);
      button.type = 'button';
      button.dataset.observerEnabled = '';
      button.setAttribute('aria-label', label);
      button.addEventListener('click', handler);
      return button;
    };
    const close = control(game.i18n.localize('DSA5HELPERS.Close'), '×', () => this._closePowerSources(true));
    close.className = 'dsa5h-power-close';
    if (cx > innerWidth - 90) close.style.right = '176px';
    if (cy < 90) close.style.top = '150px';
    ring.append(close);
    if (pages > 1) {
      const pager = make('div', 'dsa5h-power-pager');
      const prev = control(loc('Previous'), '‹', () => this._openPowerSources(anchor, page - 1, true));
      const next = control(loc('Next'), '›', () => this._openPowerSources(anchor, page + 1, true));
      prev.disabled = page === 0;
      next.disabled = page === pages - 1;
      pager.append(prev, make('span', '', loc('Page', { page: page + 1, pages, count: sources.segments.length })), next);
      const pagerX = Math.max(8, Math.min(innerWidth - 212, cx - 102));
      const pagerY = cy > innerHeight - 180 ? cy - 154 : cy + 128;
      pager.style.left = `${pagerX - (cx - 150)}px`;
      pager.style.right = 'auto';
      pager.style.width = '204px';
      pager.style.top = `${Math.max(8, Math.min(innerHeight - 48, pagerY)) - (cy - 150)}px`;
      panel.append(pager);
    }
    const stacked = stackedPowerSources(this.actor, sources.segments);
    if (stacked.length) {
      const hint = make('p', 'dsa5h-power-stack-hint', stacked.map(entry => loc('Stacked', entry)).join(' '));
      const hintX = Math.max(8, Math.min(innerWidth - 252, cx - 122));
      // Unter dem Kreis (und unter dem Blätterband), am unteren Rand darüber.
      const below = cy <= innerHeight - 260;
      const hintY = below ? cy + 128 + (pages > 1 ? 40 : 0) : cy - 214 - (pages > 1 ? 40 : 0);
      hint.style.left = `${hintX - (cx - 150)}px`;
      hint.style.top = `${Math.max(8, Math.min(innerHeight - 80, hintY)) - (cy - 150)}px`;
      panel.append(hint);
    }
    this.element.append(panel);
    panel.showPopover();
    panel.style.left = `${cx - 150}px`;
    panel.style.top = `${cy - 150}px`;
    anchor.classList.add('dsa5h-power-open');
    anchor.setAttribute('aria-controls', panel.id);
    anchor.setAttribute('aria-expanded', 'true');
    const events = new AbortController();
    const signal = events.signal;
    this._powerPopup = { anchor, panel, events };
    panel.addEventListener('click', event => {
      if (event.target.closest('[data-action="dsa5hEditPowerSources"]')) {
        // Erst nach dem geerbten Action-Dispatch entfernen, sonst verliert Foundry das Ziel.
        queueMicrotask(() => this._closePowerSources(true));
      }
    });
    panel.addEventListener('focusout', () => queueMicrotask(() => {
      if (this._powerPopup?.panel === panel && !panel.contains(document.activeElement)) this._closePowerSources();
    }));
    document.addEventListener('pointerdown', event => {
      if (!panel.contains(event.target) && !anchor.contains(event.target)) this._closePowerSources();
    }, { capture: true, signal });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); this._closePowerSources(true); }
    }, { capture: true, signal });
    window.addEventListener('resize', () => this._closePowerSources(), { signal });
    document.addEventListener('scroll', () => this._closePowerSources(), { capture: true, signal });
    if (keyboard) (this.actor.isOwner ? center : close).focus({ preventScroll: true });
  }

  // Behälter, in dem ein Gegenstand liegt (system.parent_id), sonst null — wie das System nur, wenn es den Behälter gibt.
  _containerOf(item) {
    const parentId = item?.system?.parent_id;
    const id = item?.id ?? item?._id;
    return parentId && parentId !== id ? this.actor.items.get(parentId) ?? null : null;
  }

  // Für die Anzeige am Gegenstand: Symbol = Bild des Behälters, Tooltip mit Namen (Nutzer 2026-10-20).
  _containerInfo(item) {
    const bag = this._containerOf(item);
    return bag ? { name: bag.name, img: bag.img } : null;
  }

  // Gegenstände in Behältern zählt das System nie als getragen (prepare.wornMeleeWeapons …): Anlegen allein ließe die
  // Hand leer. Vorher herausnehmen wie das System beim Ziehen aus dem Behälter (Nutzer 2026-10-20).
  async _takeOutOfContainer(itemId) {
    const item = this.actor.items.get(itemId);
    if (this._containerOf(item)) await item.update({ 'system.parent_id': '' });
  }

  // Issue #79: Mit der Akteur-Einstellung „Handbeschränkung ignorieren“ (system.config.ignoreWeaponHandLimits; gilt im
  // System auch für Akteure ohne Helden-Datenvorbereitung) legt equipWeaponToHand die bisherige Waffe nicht ab — beide
  // stehen dann in derselben Hand, und der Bogen zeigte weiter die alte. Die Einstellung erlaubt mehrere angelegte
  // Waffen bewusst; daher bleibt die alte angelegt („Ebenfalls angelegt“), die gewählte merkt sich der Bogen für die Hand.
  async _rememberHand(itemId, hand) {
    // DSA7 (v13) kennt _ignoresWeaponHandLimits nicht, nur die Einstellung selbst (7.0.1).
    const ignores = typeof this.actor._ignoresWeaponHandLimits === 'function'
      ? this.actor._ignoresWeaponHandLimits()
      : !!this.actor.system?.config?.ignoreWeaponHandLimits;
    if (!ignores) return;
    const key = hand === 'offhand' ? 'offhand' : 'main';
    const choice = { ...(this.actor.getFlag(MODULE_ID, 'handChoice') ?? {}), [key]: itemId };
    await this.actor.setFlag(MODULE_ID, 'handChoice', choice);
  }

  // Freie Stelle im dunklen Kopf oder oberes Rahmenband: beide verschieben das Fenster / minimieren per Doppelklick.
  _isDragHandle(event) {
    const target = event.target;
    if (target === this.element) {
      const top = this.element.getBoundingClientRect().top;
      return event.clientY < top + parseFloat(getComputedStyle(this.element).borderTopWidth);
    }
    return !!target?.closest?.('.dsa5h-head') && !target.closest(this.constructor.DRAG_EXCLUDE);
  }

  // Modus des Bogens (Issue #34): ohne Bearbeitungsrecht oder bei geschlossenem Schloss Spielen; sonst das Actor-Flag
  // sheetMode ('advance' | 'edit', ohne Flag wie bisher Bearbeiten). Bearbeiten nur, wenn der Nutzer darf
  // (_mayEdit) — sonst fällt ein gespeichertes 'edit' für ihn auf Steigern zurück.
  _sheetMode(prepare = {}) {
    if (!this.isEditable || prepare.sheetLocked || this.actor.system?.sheetLocked?.value) return 'play';
    const mode = this.actor.getFlag?.(MODULE_ID, 'sheetMode') === 'advance' ? 'advance' : 'edit';
    return mode === 'edit' && !this._mayEdit() ? 'advance' : mode;
  }

  // Welt-Einstellung „Spieler dürfen bearbeiten“ (Issue #34, Standard ja); die Spielleitung darf immer.
  _mayEdit() {
    if (game.user?.isGM) return true;
    try { return game.settings.get(MODULE_ID, 'playersMayEdit') !== false; } catch { return true; }
  }

  static MODES = {
    play: { icon: 'fa-lock', label: 'DSA5HELPERS.Mode.play', hint: 'DSA5HELPERS.Mode.playHint' },
    advance: { icon: 'fa-arrow-up', label: 'DSA5HELPERS.Mode.advance', hint: 'DSA5HELPERS.Mode.advanceHint' },
    edit: { icon: 'fa-pen', label: 'DSA5HELPERS.Mode.edit', hint: 'DSA5HELPERS.Mode.editHint' },
  };

  // Schloss-Symbol der Titelleiste zeigt den Modus (das System kennt nur Schloss zu/offen).
  _updateModeButton(mode) {
    const button = this.element?.querySelector?.('[data-action="locksheet"]');
    if (!button) return;
    const { icon, label } = this.constructor.MODES[mode];
    button.classList.remove('fa-lock', 'fa-unlock', 'fa-arrow-up', 'fa-pen');
    button.classList.add(icon);
    const text = `${game.i18n.localize('DSA5HELPERS.Mode.title')}: ${game.i18n.localize(label)}`;
    button.dataset.tooltip = text;
    button.setAttribute('aria-label', text);
    button.setAttribute('aria-haspopup', 'menu');
  }

  // Kleines Auswahlmenü unter einem Knopf der Titelleiste bzw. des Kopfs (Modus #34, Bannerbild #46): Einträge
  // { icon, label, hint, active, disabled, onClick }. Schließt bei Klick daneben oder Escape.
  _popupMenu(target, ariaLabel, entries) {
    this.element.querySelector('.dsa5h-popup-menu')?.remove();
    const menu = document.createElement('div');
    menu.className = 'dsa5h-popup-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', ariaLabel);
    const close = () => { menu.remove(); document.removeEventListener('pointerdown', onDoc, true); document.removeEventListener('keydown', onKey, true); };
    const onDoc = ev => { if (!menu.contains(ev.target)) close(); };
    // Escape schließt nur das Menü: Foundry hört erst am window darauf und schlösse sonst alle Fenster samt Bogen.
    const onKey = ev => {
      if (ev.key !== 'Escape') return;
      ev.preventDefault();
      ev.stopPropagation();
      close();
      target?.focus?.({ preventScroll: true });
    };
    for (const entry of entries) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'dsa5h-popup-item' + (entry.active ? ' active' : '');
      item.setAttribute('role', entry.active === undefined ? 'menuitem' : 'menuitemradio');
      if (entry.active !== undefined) item.setAttribute('aria-checked', String(!!entry.active));
      item.disabled = !!entry.disabled;
      item.innerHTML = `<i class="fas ${entry.icon}" aria-hidden="true"></i><span><strong></strong><small></small></span>`;
      item.querySelector('strong').textContent = entry.label;
      item.querySelector('small').textContent = entry.hint ?? '';
      item.addEventListener('click', ev => { ev.stopPropagation(); close(); entry.onClick(); });
      menu.append(item);
    }
    const box = this.element.getBoundingClientRect();
    const anchor = target?.getBoundingClientRect?.();
    menu.style.top = `${anchor ? anchor.bottom - box.top + 4 : 30}px`;
    menu.style.right = `${anchor ? Math.max(4, box.right - anchor.right - 8) : 8}px`;
    this.element.append(menu);
    setTimeout(() => { document.addEventListener('pointerdown', onDoc, true); document.addEventListener('keydown', onKey, true); });
    menu.querySelector('.active, button:not(:disabled)')?.focus();
  }

  // Auswahl unter dem Schloss: Spielen · Steigern · Bearbeiten (Bearbeiten ausgegraut, wenn die Welt es Spielern
  // nicht erlaubt).
  static _openModeMenu(event, target) {
    event?.preventDefault?.();
    const current = this._sheetMode();
    const may = this._mayEdit();
    const localize = key => game.i18n.localize(key);
    this._popupMenu(target ?? event?.target, localize('DSA5HELPERS.Mode.title'), Object.entries(this.constructor.MODES).map(([mode, info]) => {
      const locked = mode === 'edit' && !may;
      return { icon: info.icon, label: localize(info.label), hint: localize(locked ? 'DSA5HELPERS.Mode.gmOnly' : info.hint), active: mode === current, disabled: locked, onClick: () => this._setMode(mode) };
    }));
  }

  // Modus setzen: Spielen schließt das Schloss des Systems, Steigern/Bearbeiten öffnen es und merken die Wahl am Helden.
  async _setMode(mode) {
    if (!this.actor.isOwner) return;
    if (mode === 'edit' && !this._mayEdit()) return ui.notifications.warn('DSA5HELPERS.Mode.gmOnly', { localize: true });
    if (mode === 'play') return this.actor.update({ 'system.sheetLocked.value': true });
    await this.actor.update({ 'system.sheetLocked.value': false, [`flags.${MODULE_ID}.sheetMode`]: mode });
  }

  // Im Spielmodus nichts Neues lernen (Issue #34): Sonderfertigkeiten, Vor-/Nachteile, Zauber, Liturgien … kosten AP
  // und gehören zum Steigern; Ausrüstung lässt sich weiter hineinziehen.
  static LEARNABLE_TYPES = new Set(['advantage', 'disadvantage', 'specialability', 'spell', 'liturgy', 'ritual', 'ceremony', 'blessing', 'magictrick', 'spellextension', 'species', 'culture', 'career', 'itempackage']);

  async _onDropItem(event, item) {
    if (this._sheetMode() === 'play' && this.constructor.LEARNABLE_TYPES.has(item?.type) && item.parent?.uuid !== this.actor.uuid) {
      return ui.notifications.info('DSA5HELPERS.Mode.dropLocked', { localize: true });
    }
    return super._onDropItem(event, item);
  }

  // Menü „⋮“ der Titelleiste: Reiter Gefährten je Held aus-/einblenden (Issue #21, Variante A — immer erreichbar,
  // auch wenn der Reiter weg ist). Foundry baut das Menü bei jedem Öffnen neu, die Beschriftung folgt dem Flag.
  _getHeaderControls() {
    const controls = super._getHeaderControls();
    // Sitzungs-Schips (#70): Bonus-Schip im Kopfmenü, nur SL und nur bei Helden.
    if (this.actor.type === 'character' && isRuleActive('sessionSchips')) {
      controls.push({ action: 'dsa5hBonusSchip', icon: 'fas fa-hourglass-start', label: 'DSA5HELPERS.HouseRules.sessionSchips.Bonus', visible: () => game.user.isGM });
    }
    if (typeof this.prepareCompanionTab !== 'function') return controls;
    const hidden = !!this.actor.getFlag?.(MODULE_ID, 'hideCompanionTab');
    controls.push({
      action: 'dsa5hToggleCompanionTab',
      icon: hidden ? 'fas fa-paw' : 'fas fa-eye-slash',
      label: hidden ? 'DSA5HELPERS.CompanionTab.Show' : 'DSA5HELPERS.CompanionTab.Hide',
      visible: function () { return this.actor.isOwner; },
    });
    return controls;
  }

  // Actor-Flag hideCompanionTab; das Update rendert neu, ein aktiver Gefährten-Reiter fällt dann aufs Titelblatt zurück.
  static async _toggleCompanionTab() {
    if (!this.actor.isOwner) return;
    await this.actor.setFlag(MODULE_ID, 'hideCompanionTab', !this.actor.getFlag(MODULE_ID, 'hideCompanionTab'));
  }

  // Figur im Reiter „Körper“: Platzhalter (Artenbild) oder Akteur-Porträt — Actor-Flag, nur im Bearbeiten-Modus.
  static async _setBodyFigure(_event, target) {
    if (!this.isEditable) return;
    await this.actor.setFlag(MODULE_ID, 'bodyFigure', target.dataset.figure === 'portrait' ? 'portrait' : 'placeholder');
  }

  // Götterschips (#89): Zeile nach jedem Rendern und bei jeder Größenänderung einpassen (Kopf, Titelblatt-Leiste und
  // Smartphone haben unterschiedlich Platz; die Zeile wandert mit dem Reiter), offene Übersicht nachziehen. Überfahren
  // von „+n“ zeigt die Übersicht ohne Knöpfe (nur mit Maus), Klick heftet sie an (Aktion dsa5hGodOverview).
  _observeGodSchips() {
    this._godObserver?.disconnect();
    const row = this.element?.querySelector('.dsa5h-fate-points');
    const more = row?.querySelector('.dsa5h-god-more');
    // Gruppen-Schips (#109) werden mit eingepasst (fitGodSchips), auch ohne Götter.
    if (more || row?.querySelector('.dsa5h-group-schips')) {
      fitGodSchips(row);
      this._godObserver = new ResizeObserver(() => fitGodSchips(row));
      this._godObserver.observe(row);
    }
    if (!more) {
      if (godOverviewOpenFor(this)) closeGodOverview();
      return;
    }
    if (godOverviewOpenFor(this)) renderGodOverview(this);
    more.addEventListener('mouseenter', () => {
      if (globalThis.matchMedia?.('(hover: hover)').matches && !godOverviewOpenFor(this)) openGodOverview(this, more, false);
    });
    more.addEventListener('mouseleave', () => setTimeout(() => {
      if (godOverviewOpenFor(this, { pinned: false }) && !document.querySelector('.dsa5h-god-pop:hover')) closeGodOverview();
    }, 150));
  }

  static async _godSchip(event, target) {
    await changeGodSchip(this.actor, target.dataset.path, event.button === 2 ? 1 : -1);
  }

  static _godOverview(event, target) {
    openGodOverview(this, target, true);
  }

  // Bannerbild im Kopf (2026-10-19): Pfad als Actor-Flag bannerImg. Kein mitgeliefertes Bild — ohne eigenes Bild bleibt
  // der dunkle Kopf (Systemgrafiken wie das DSA5-Banner sind © Ulisses und nicht für uns gedacht). Issue #46: wer den
  // Foundry-Dateibrowser öffnen darf (SL, Spieler mit Recht), wählt zwischen Hochladen vom Rechner und Dateibrowser;
  // alle anderen laden direkt vom Rechner hoch (scripts/banner-upload.js, über die SL in deren Standardordner).
  static async _pickBanner(event, target) {
    if (!this.isEditable) return;
    if (!canBrowseFiles()) return uploadBannerFromComputer(this.actor);
    const localize = key => game.i18n.localize(key);
    this._popupMenu(target ?? event?.target, localize('DSA5HELPERS.BannerPick'), [
      { icon: 'fa-upload', label: localize('DSA5HELPERS.Banner.FromComputer'), hint: localize(bannerPath() ? 'DSA5HELPERS.Banner.FromComputerHint' : (game.user.isGM ? 'DSA5HELPERS.Banner.NoPathGM' : 'DSA5HELPERS.Banner.NoPath')), onClick: () => uploadBannerFromComputer(this.actor) },
      { icon: 'fa-folder-open', label: localize('DSA5HELPERS.Banner.FromFoundry'), hint: localize('DSA5HELPERS.Banner.FromFoundryHint'), onClick: () => this._pickBannerFoundry() },
    ]);
  }

  async _pickBannerFoundry() {
    const Picker = foundry.applications.apps?.FilePicker?.implementation ?? globalThis.FilePicker;
    await new Picker({
      type: 'image',
      current: this.actor.getFlag(MODULE_ID, 'bannerImg') || '',
      callback: path => this.actor.setFlag(MODULE_ID, 'bannerImg', path),
    }).render(true);
  }

  static async _clearBanner() {
    if (!this.isEditable) return;
    await this.actor.unsetFlag(MODULE_ID, 'bannerImg');
  }

  // Porträtform eckig (Standard) / rund (2026-10-19): Actor-Flag portraitShape; Umschalter mit beiden Symbolen am
  // Porträt (Rückmeldung 2026-10-19: ein Knopf mit der Zielform war nicht eindeutig), nur im Bearbeiten-Modus.
  static async _togglePortraitShape(_event, target) {
    if (!this.isEditable) return;
    await this.actor.setFlag(MODULE_ID, 'portraitShape', target.dataset.shape === 'round' ? 'round' : 'octagon');
  }

  // Seite der beidhändigen Waffe im Reiter „Körper“ (Issue #29): Actor-Flag, Knopf nur im Bearbeiten-Modus.
  static async _setTwoHandedSide(_event, target) {
    if (!this.isEditable) return;
    await this.actor.setFlag(MODULE_ID, 'twoHandedSide', target.dataset.side === 'right' ? 'right' : 'left');
  }

  // Begleiter entfernen (Nutzer 2026-10-20): das System bietet das nur im Kontextmenü am ⋮ an
  // (CompanionHandler._companionContextMenuAction → _removeCompanionAction, Klasse nicht öffentlich). Nach Rückfrage
  // öffnen wir dieses Menü und führen seinen Eintrag „Löschen“ aus — so läuft genau die Systemlogik (Verknüpfung,
  // Loyalität, Begleiter-Merkmal).
  static async _removeCompanion(event, target) {
    const card = target.closest('.companion-header-ui');
    const trigger = card?.querySelector('[data-action="memberContextMenu"]');
    const handler = this.options.ownerActions?.memberContextMenu ?? this.options.actions?.memberContextMenu;
    if (!trigger || !handler) return;
    const name = card.querySelector('.member-card h3 > a')?.textContent.trim() ?? '';
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: 'DSA5HELPERS.CompanionRemove' },
      content: `<p>${game.i18n.format('DSA5HELPERS.CompanionRemoveConfirm', { name: foundry.utils.escapeHTML(name) })}</p>`,
    });
    if (!ok) return;
    await (handler.handler ?? handler).call(this, event, trigger);
    const menu = ui.context;
    const entry = menu?.menuItems?.find(item => String(item.icon ?? '').includes('fa-trash'));
    await menu?.close?.({ animate: false });
    if (entry) await entry.onClick?.(event, trigger);
    else ui.notifications.warn('DSA5HELPERS.CompanionRemoveFailed', { localize: true });
  }

  // Hauptrüstung im Reiter „Körper“ (Issue #36): Actor-Flag mit der Item-ID, nur im Bearbeiten-Modus wählbar.
  static async _setMainArmor(_event, target) {
    if (!this.isEditable) return;
    const id = this._getItemId(target);
    if (this.actor.items.get(id)?.type === 'armor') await this.actor.setFlag(MODULE_ID, 'mainArmor', id);
  }

  // Griffwechsel an der Hand im Reiter „Körper“ (Rückmeldung 2026-10-05: dort fehlte der Wechsel auf beidhändig).
  // Nur System-Logik: swapNumberWeaponHands schaltet wrongGrip um; wird die Waffe dadurch beidhändig, legt
  // equipWeaponToHand (Zweig „twohanded“) die übrigen Waffen ab und setzt sie in die Haupthand.
  static async _swapGrip(_event, target) {
    const item = this.actor.items.get(this._getItemId(target));
    if (!this.actor.isOwner || item?.type !== 'meleeweapon') return;
    await item.system.swapNumberWeaponHands();
    if (item.system.worn.value && systemApi().apps.RuleChaos.isWieldedTwohanded(item)) {
      await this.actor.equipWeaponToHand(item.id, { hand: 'auto', equip: true });
      await this._rememberHand(item.id, 'main');
    }
  }

  // Charakterbauer (#10): wie im System, merkt sich aber die bisherige Bogenwahl ('' = Standard), die der
  // preUpdateActor-Hook in scripts/dsa5-helpers.js beim Abschließen statt des fest gesetzten Systembogens einsetzt.
  static async _startCharacterBuilder() {
    await this.actor.update({ 'flags.core.sheetClass': 'dsa5.DSACharBuilder', [`flags.${MODULE_ID}.preChargenSheet`]: this.actor.getFlag('core', 'sheetClass') ?? '' });
  }

  // Zauber-/Liturgieliste als Dialog im Reiter „Körper“ (im Kampf würfeln, ohne den Reiter zu wechseln). Natives
  // <dialog> im Bogen, damit die Würfelknöpfe über die normalen Sheet-Aktionen laufen (skillSelect usw.).
  static _openCastDialog(_event, target) {
    this.element.querySelector(`dialog[data-cast-dialog="${CSS.escape(target.dataset.kind)}"]`)?.showModal();
  }

  static _closeCastDialog(_event, target) {
    target.closest('dialog')?.close();
  }

  // Bis DSA5 8.1 steht die Tradition nur als Textfeld (system.tradition.magical/clerical) am Helden; das zugehörige
  // Item ist die Sonderfertigkeit „Tradition (…)“ — gleiche Erkennung wie das System (LocalizedIDs.assumeTradition).
  // Ab 8.2 tragen Traditions-SF `isTradition` samt Leiteigenschaft, Energiefaktor und glücklichen Talenten.
  _findTradition(kind) {
    if (this._traditionsFromAbility()) {
      const hit = this.actor.items.find(item => item.type === 'specialability' && item.system.isTradition && item.system.category?.value === kind);
      if (hit) return hit;
    }
    const prefix = game.i18n.localize('LocalizedIDs.assumeTradition');
    return this.actor.items.find(item => item.type === 'specialability' && item.name.startsWith(prefix) && item.system.category?.value === kind);
  }

  _traditionsFromAbility() {
    return !!globalThis.CONFIG?.Item?.dataModels?.specialability?.schema?.fields?.isTradition;
  }

  // Wie das System ab 8.2 (Datenvorbereitung des Akteurs): nur bei genau einer Traditions-SF je Art gelten deren
  // Werte, dann überschreibt das System system.guidevalue/energyfactor; die Felder am Helden wirken nicht mehr.
  _derivedTradition(kind) {
    if (!this._traditionsFromAbility()) return null;
    const items = this.actor.items.filter(item => item.type === 'specialability' && item.system.isTradition && item.system.category?.value === kind);
    return items.length === 1 ? items[0] : null;
  }

  _traditionItems() {
    return { magical: this._findTradition('magical')?.id, clerical: this._findTradition('clerical')?.id };
  }

  // Name fürs Traditions-Badge (Issue #23): wie im System (item-dsa5.js: traditionItem?.name || system.tradition.*)
  // zuerst die Sonderfertigkeit — „Tradition (Hesindekirche)“ → „Hesindekirche“ —, sonst das Freitextfeld. Das System
  // füllt das Feld beim Hinzufügen der Sonderfertigkeit nicht, das Badge blieb dann leer.
  _traditionNames() {
    const names = {};
    for (const kind of ['magical', 'clerical']) {
      const item = this._findTradition(kind);
      const fromItem = item ? (item.name.match(/\(([^)]*)\)\s*$/)?.[1] ?? item.name).trim() : '';
      const derived = this._derivedTradition(kind);
      names[kind] = { name: fromItem || this.actor.system.tradition?.[kind] || '', fromItem, derived: !!derived };
      if (derived && kind === 'clerical') names[kind].happyTalents = derived.system.happyTalents ?? '';
    }
    return names;
  }

  // Ausrüsten-Schild in der Ausrüstungsliste: Linksklick = System-Umschalter (_itemToggle), Rechtsklick bei Waffen =
  // Griffwahl Haupthand / Nebenhand / Beidhändig (Nutzer-Feedback 2026-09-24). Die Menüeinträge rufen nur die
  // Hand-Logik des Systems auf (actor-dsa5.js equipWeaponToHand/swapWeaponHandSlot, meleeweapon.js
  // swapNumberWeaponHands); Menü-Aufbau wie im System (creature-sheet.js _traitCompanionContextMenu).
  // „In die Hand“ an ebenfalls angelegten Waffen: dieselbe Handauswahl wie der Rechtsklick auf das Schild.
  static _takeInHand(_event, target) {
    return this.constructor._dsa5hEquip.call(this, { button: 2, preventDefault() {} }, target);
  }

  static async _dsa5hEquip(event, target) {
    if (event.button !== 2) {
      const toggled = this.actor.items.get(this._getItemId(target));
      if (toggled && !toggled.system.worn?.value) await this._takeOutOfContainer(toggled.id);
      return this.constructor._itemToggle.call(this, event, target);
    }
    const item = this.actor.items.get(this._getItemId(target));
    if (!['meleeweapon', 'rangeweapon'].includes(item?.type)) return;
    event.preventDefault();
    const actor = this.actor;
    const worn = !!item.system.worn.value;
    const melee = item.type === 'meleeweapon';
    const twoHanded = melee ? systemApi().apps.RuleChaos.isWieldedTwohanded(item) : item.system.worn.requiresBothHands !== false;
    const gripSwitchable = melee && !item.system.constructor.NOT_TWO_HANDED_WEAPON_TYPES?.has(game.i18n.localize('LocalizedCTs.' + item.system.combatskill.value));
    const oneHandPossible = !twoHanded || gripSwitchable;
    const toHand = async hand => {
      await this._takeOutOfContainer(item.id);
      if (twoHanded && gripSwitchable) await item.system.swapNumberWeaponHands();
      if (worn) await actor.swapWeaponHandSlot(item.id, hand);
      else await actor.equipWeaponToHand(item.id, { hand, equip: true });
      await this._rememberHand(item.id, hand);
    };
    const icon = (active, fallback) => `<i class="fas fa-${active ? 'check' : fallback} fa-fw"></i>`;
    const menu = new foundry.applications.ux.ContextMenu(this.element, '', contextMenuEntries([
      { label: 'mainHand', icon: icon(worn && !twoHanded && !item.system.worn.offHand, 'hand'), visible: oneHandPossible, onClick: () => toHand('main') },
      { label: 'offHand', icon: icon(worn && !twoHanded && !!item.system.worn.offHand, 'shield-halved'), visible: oneHandPossible, onClick: () => toHand('offhand') },
      {
        label: 'DSA5HELPERS.GripTwoHanded', icon: icon(worn && twoHanded, 'hands'), visible: gripSwitchable || (melee && twoHanded),
        onClick: async () => {
          await this._takeOutOfContainer(item.id);
          if (!twoHanded) await item.system.swapNumberWeaponHands();
          if (!worn) await actor.equipWeaponToHand(item.id, { hand: 'auto', equip: true });
          await this._rememberHand(item.id, 'main');
        },
      },
      { label: 'SHEET.UnEquipItem', icon: '<i class="fas fa-xmark fa-fw"></i>', visible: worn, onClick: () => actor.equipWeaponToHand(item.id, { equip: false }) },
    ]), { jQuery: false, fixed: true, eventName: 'none' });
    ui.context?.close();
    await menu.render(target, { animate: true });
    ui.context = menu;
  }

  // Getrennter Minus-Knopf für Zustände (UI/UX-Review 2026-09-25, Punkt 1 + 4): das System senkt nur per
  // Rechtsklick auf seinen einen Wert-Knopf — per Tastatur unerreichbar. Ruft unverändert denselben
  // System-Handler auf, nur mit Rechtsklick-Semantik (actor-sheet.js _conditionValue → removeCondition).
  static _dsa5hConditionDown(_event, target) {
    return this.constructor._conditionValue.call(this, { button: 2 }, target);
  }

  // Sichtbarer Zurücksetzen-Knopf fürs Nachladen (Nutzer-Feedback 2026-09-28): das System setzt Lade- und
  // Zielfortschritt nur per Rechtsklick auf seinen Ladeknopf zurück. Ruft denselben System-Handler mit
  // Rechtsklick-Semantik auf (actor-sheet.js _loadWeapon), wie _dsa5hConditionDown.
  static _dsa5hReloadReset(_event, target) {
    return this.constructor._loadWeapon.call(this, { button: 2 }, target);
  }

  static _setTab(_event, target) {
    if (!this.constructor.HELPER_TABS.some(tab => tab.id === target.dataset.tab)) return;
    const changed = this._currentTab !== target.dataset.tab;
    const before = changed ? this._measureGlide() : null;
    this._currentTab = target.dataset.tab;
    this._applyCurrentTab();
    if (changed) this._animateTabChange(before);
    this.element.querySelector('.dsa5h-content')?.scrollTo({ top: 0 });
    // Die Liste steht wieder oben — also ist der erste Abschnitt markiert (Talente und alle Reiter mit Unterreitern, #32).
    const first = this._jumpSections(this._currentTab)[0];
    if (first) this._subtabs[this._currentTab] = first.id;
    this._applySubTabButtons();
    // Switching to Talente should let the user start typing a search immediately, no extra click needed.
    if (this._currentTab === 'skills') this.element.querySelector('.talentSearch')?.focus();
  }

  // Reiterwechsel „Gleiten“ (Issue #1, Nutzer-Entscheidung 2026-10-05 nach drei Varianten im Click-Dummy; verworfen:
  // Blättern, Überblenden): Porträt, Name, Schips, LeP/AsP/KaP und Eigenschaftswürfel wandern von ihrem alten an den
  // neuen Platz (Titelblatt-Seitenleiste ↔ Kopfzeile), der übrige Inhalt blendet ein. FLIP-Technik über die Web
  // Animations API: Lage vor dem Wechsel messen, danach die Verschiebung als Startwert animieren. Kein Umbau des DOM,
  // bei „reduzierter Bewegung“ aus.
  _glideTargets() {
    const root = this.element;
    const map = new Map();
    const selectors = { portrait: '.dsa5h-portrait-medal', name: '.dsa5h-name', fate: '.dsa5h-fate-points', attr: '[data-attr-overlay]', lep: '.dsa5h-res-lep', asp: '.dsa5h-res-asp', kap: '.dsa5h-res-kap' };
    for (const [key, selector] of Object.entries(selectors)) {
      const node = root?.querySelector(selector);
      const rect = node?.getBoundingClientRect();
      if (rect?.width && rect.height) map.set(key, { node, rect });
    }
    return map;
  }

  _measureGlide() {
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null;
    return new Map([...this._glideTargets()].map(([key, { rect }]) => [key, rect]));
  }

  _animateTabChange(before) {
    if (!before) return;
    let moved = 0;
    for (const [key, { node, rect }] of this._glideTargets()) {
      const old = before.get(key);
      if (!old) continue;
      const dx = old.left - rect.left;
      const dy = old.top - rect.top;
      const sx = old.width / rect.width;
      const sy = old.height / rect.height;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) continue;
      moved++;
      node.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, transformOrigin: '0 0' },
        { transform: 'none', transformOrigin: '0 0' },
      ], { duration: 380, easing: 'cubic-bezier(.2,.75,.25,1)' });
    }
    // Die Seitenleiste scrollt senkrecht; ohne overflow-x:hidden blitzt während des Gleitens ein waagerechter Rollbalken auf.
    const sidebar = this.element.querySelector('[data-cover-sidebar]');
    if (sidebar) {
      sidebar.style.overflowX = 'hidden';
      setTimeout(() => sidebar.style.removeProperty('overflow-x'), 450);
    }
    for (const part of this.element.querySelectorAll('.dsa5h-content, [data-cover-sidebar]')) {
      part.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out', delay: moved ? 60 : 0, fill: 'backwards' });
    }
  }

  static _setCoverSideTab(_event, target) {
    // Erlaubte Reiter je Bogenart (_coverSideTabs; Kreatur: Werte | Zustände), Unbekanntes fällt auf den ersten zurück.
    const tabs = this._coverSideTabs;
    this._coverSideTab = tabs.includes(target.dataset.sideTab) ? target.dataset.sideTab : tabs[0];
    this._applyCurrentTab();
  }

  // Beschriftung und Hinweis eines Reiters; der Kreaturbogen überschreibt einzelne (Ausrüstung → Beute).
  _tabLabel(id) {
    return game.i18n.localize('DSA5HELPERS.Tabs.' + id);
  }

  _tabHint(id) {
    return game.i18n.localize('DSA5HELPERS.Hints.' + id);
  }

  _aggregatedProgress(item) {
    const system = this.actor.items?.get?.(item._id)?.system ?? item.system ?? {};
    const target = Number(system.targetQs?.value) || 10;
    const allowed = system.allowedTestCount?.value ?? item.system?.allowedTestCount?.value;
    const unlimited = system.targetQs !== undefined && Number(allowed) === 0;
    return {
      progress: system.qsProgressLabel ?? `${system.cummulatedQS?.value ?? 0} / ${target}`,
      allowed: unlimited ? game.i18n.localize('GROUPCHECK.unlimited') : allowed,
    };
  }

  // „Bearbeiten → Notizen“ im Reiter Persönliche Daten der Titelblatt-Leiste: zum Abschnitt Persönliche Daten springen.
  /** Geld-Panel (#104): nur die Zahlungsmittel in der Zeile, weitere Währungen (system.subcategory 1) zählt der Knopf
   *  „Geldbörse“ und zeigt das Fenster. Reihenfolge wie im System (prepare.money.coins, nach Wert absteigend). */
  _moneyPanel(prepare) {
    const coins = prepare.money?.coins ?? [];
    const extra = coin => isExtraCurrency(coin.system?.subcategory !== undefined ? coin : this.actor.items?.get?.(coin._id));
    return { coins: coins.filter(coin => !extra(coin)), extraCount: coins.filter(extra).length };
  }

  static _openWallet() {
    return openWallet(this.actor);
  }

  static _openPersonalDetails(event) {
    this.constructor._setTab.call(this, event, { dataset: { tab: 'notes' } });
    this._subtabs.notes = 'details';
    this._applyCurrentTab();
    this._jumpTo('notes', 'details');
  }

  static _setSubTab(_event, target) {
    const tab = target.dataset.parentTab;
    const id = target.dataset.subtab;
    if (!Object.hasOwn(this._subtabs, tab)) return;
    this._subtabs[tab] = id;
    // Gruppenwahl beendet eine laufende Talentsuche (wie im Click-Dummy jumpToSkillGroup()).
    if (tab === 'skills') this._resetTalentSearch();
    this._applyCurrentTab();
    this._jumpTo(tab, id);
  }

  // Aufträge/Personen (#39): Almanach des Systems öffnen, mit Eintrag direkt an dieser Stelle.
  static _openAlmanac(_event, target) {
    const { almanacTab, pageUuid, entryKey } = target.dataset;
    return openAlmanac(almanacTab, pageUuid, entryKey);
  }

  // Unterreiter als „Sprungmarken“ (Talente seit der Tester-Rückmeldung 2026-09-30, alle anderen Reiter seit Issue #32):
  // jeder Reiter zeigt alle Abschnitte untereinander, die Unterreiter scrollen nur an die passende Stelle. Bei den
  // Talenten sind das die Gruppen ([data-skill-panel], die Sammelproben als letzter Abschnitt), sonst die Unterreiter-
  // Abschnitte ([data-sub-panel="tab:id"]). Suche + „Nur gesteigerte“ kleben bei den Talenten oben (CSS), deshalb wird
  // ihre Höhe abgezogen. Solange ein Sprung läuft, führt _onContentScroll() die Markierung nicht mit (sonst flackert sie
  // über die Abschnitte dazwischen) — Ende über das scrollend-Ereignis (Listener in _onRender).
  _jumpSections(tab) {
    const root = this.element;
    if (!root) return [];
    if (tab === 'skills') {
      return [...root.querySelectorAll('[data-tab-panel="skills"] [data-skill-panel]')].filter(panel => !panel.hidden).map(el => ({ id: el.dataset.skillPanel, el }));
    }
    return [...root.querySelectorAll(`[data-tab-panel="${tab}"] [data-sub-panel^="${tab}:"]`)].filter(panel => !panel.hidden).map(el => ({ id: el.dataset.subPanel.split(':')[1], el }));
  }

  _jumpStickyOffset(tab, content) {
    // Klebende Werkzeugleisten (Talente, Personen #91) verdecken sonst das Sprungziel.
    return ['skills', 'personae'].includes(tab) ? content.querySelector(`[data-tab-panel="${tab}"] > .dsa5h-search-bar`)?.offsetHeight ?? 0 : 0;
  }

  _jumpTo(tab, id) {
    const content = this.element?.querySelector('.dsa5h-content');
    const section = this._jumpSections(tab).find(entry => entry.id === id);
    if (!content || !section) return;
    const wanted = section.el.getBoundingClientRect().top - content.getBoundingClientRect().top + content.scrollTop - this._jumpStickyOffset(tab, content) - 4;
    const top = Math.max(0, Math.min(wanted, content.scrollHeight - content.clientHeight));
    this._jumping = Math.abs(top - content.scrollTop) > 1;
    content.scrollTo({ top, behavior: 'smooth' });
  }

  // Scroll-Mitführung: markiert den Abschnitt, der gerade oben im Inhaltsbereich steht; ganz unten den letzten
  // (kurze letzte Abschnitte wie die Sammelproben kommen sonst nie nach oben). Während einer Talentsuche ist keine
  // Gruppe markiert.
  _onContentScroll() {
    const tab = this._currentTab;
    if (!Object.hasOwn(this._subtabs, tab) || this._jumping || (tab === 'skills' && this._search.talent.trim())) return;
    const content = this.element?.querySelector('.dsa5h-content');
    const sections = this._jumpSections(tab);
    if (!content || !sections.length) return;
    const top = content.getBoundingClientRect().top + this._jumpStickyOffset(tab, content) + 40;
    let current = sections[0].id;
    if (content.scrollTop + content.clientHeight >= content.scrollHeight - 2) current = sections.at(-1).id;
    else sections.forEach(section => { if (section.el.getBoundingClientRect().top <= top) current = section.id; });
    if (current === this._subtabs[tab]) return;
    this._subtabs[tab] = current;
    this._applySubTabButtons();
  }

  // Sprung von der Kampftechnik einer Waffe (parts/combatskill-link.hbs) zur Zeile im Unterreiter „Kampftechniken“:
  // Unterreiter wechseln, Suche leeren, Zeile in die Mitte scrollen und kurz aufleuchten lassen (Tester 2026-09-30).
  static _jumpToCombatSkill(_event, target) {
    this._subtabs.combat = 'skills';
    this._search.combatskill = '';
    const input = this.element.querySelector('.combatSkillSearch');
    if (input) input.value = '';
    this._applyCurrentTab();
    this._applyCombatSkillSearch();
    const content = this.element.querySelector('.dsa5h-content');
    const row = content?.querySelector(`[data-sub-panel="combat:skills"] [data-item-id="${CSS.escape(target.dataset.skillId ?? '')}"]`);
    if (!row) return;
    const offset = row.getBoundingClientRect().top - content.getBoundingClientRect().top;
    content.scrollTo({ top: content.scrollTop + offset - (content.clientHeight - row.offsetHeight) / 2, behavior: 'smooth' });
    row.querySelector('[data-action="itemEdit"]')?.focus({ preventScroll: true });
    this._flash(row);
  }

  static _toggleOnlyLearned() {
    this._onlyLearned = !this._onlyLearned;
    this._applyTalentSearch();
  }

  static _clearTalentSearch() {
    this._resetTalentSearch();
    this._applyCurrentTab();
    this.element.querySelector('.talentSearch')?.focus();
  }

  _resetTalentSearch() {
    this._search.talent = '';
    const input = this.element?.querySelector('.talentSearch');
    if (input) input.value = '';
  }

  // Vorschläge ein-/ausklappen (Rückmeldung 2026-10-07): Zustand je Benutzer als Client-Setting, Umschalten direkt im DOM
  // ohne Neuzeichnen — die übrigen offenen Bögen übernehmen ihn beim nächsten Neuzeichnen.
  static async _toggleSuggestions(_event, target) {
    const panel = target.closest('.dsa5h-suggest');
    const collapsed = target.getAttribute('aria-expanded') === 'true';
    target.setAttribute('aria-expanded', String(!collapsed));
    panel?.classList.toggle('is-collapsed', collapsed);
    const grid = panel?.querySelector('.dsa5h-suggest-grid');
    if (grid) grid.hidden = collapsed;
    const caret = target.querySelector('.dsa5h-suggest-caret');
    if (caret) caret.textContent = collapsed ? '▸' : '▾';
    await game.settings.set(MODULE_ID, COLLAPSED_SETTING, collapsed);
  }

  // Anzahl der Vorschläge im Bogen ändern (− / +, Zweierschritte 2–12): je Benutzer und Held als User-Flag, danach
  // neu zeichnen — ein User-Flag zeichnet den Bogen nicht von selbst neu.
  static async _changeSuggestionCount(_event, target) {
    const next = Math.min(COUNT_MAX, Math.max(COUNT_MIN, suggestionCount(this.actor) + Number(target.dataset.step || 0)));
    await game.user.setFlag(MODULE_ID, COUNT_FLAG, { [this.actor.id]: next });
    this.render();
  }

  /**
   * Erweiterungen je Zauber-Item (#84): wie SpellExtension.forSource des Systems (Typ spellextension, system.source =
   * Name, system.category = Typ; sortiert nach FW-Voraussetzung, dann Name), Beschreibung des Items angereichert.
   */
  async _spellExtensions() {
    const extensions = this.actor.items.filter(item => item.type === 'spellextension');
    if (!extensions.length) return {};
    const TextEditor = globalThis.foundry?.applications?.ux?.TextEditor?.implementation ?? globalThis.TextEditor;
    const enrich = (html, ext) => TextEditor?.enrichHTML ? TextEditor.enrichHTML(html, { relativeTo: ext, secrets: this.actor.isOwner }) : html;
    const result = {};
    for (const spell of this.actor.items) {
      if (!['spell', 'ritual', 'liturgy', 'ceremony'].includes(spell.type)) continue;
      const own = extensions.filter(ext => ext.system.source === spell.name && ext.system.category === spell.type)
        .sort((a, b) => (Number(a.system.talentValue) || 0) - (Number(b.system.talentValue) || 0) || a.name.localeCompare(b.name, game.i18n.lang));
      if (!own.length) continue;
      result[spell.id] = await Promise.all(own.map(async ext => ({
        id: ext.id,
        name: ext.name,
        description: await enrich(ext.system.description?.value ?? '', ext),
      })));
    }
    return result;
  }

  static _toggleExtensions(event, target) {
    const id = target.dataset.extFor;
    if (this._openExtensions.has(id)) this._openExtensions.delete(id);
    else this._openExtensions.add(id);
    this._applyExtensions();
  }

  _applyExtensions() {
    const root = this.element;
    if (!root) return;
    root.querySelectorAll('[data-ext-for]').forEach(button => {
      const open = this._openExtensions.has(button.dataset.extFor);
      button.setAttribute('aria-expanded', String(open));
      const sign = button.querySelector('.dsa5h-ext-sign');
      if (sign) sign.textContent = open ? '−' : '+';
    });
    root.querySelectorAll('[data-ext-list]').forEach(list => { list.hidden = !this._openExtensions.has(list.dataset.extList); });
  }

  static _personaeFilter(event, target) {
    this._personae.filter = target.dataset.personaFilter || 'all';
    this._applyPersonae();
  }

  static _personaeView(event, target) {
    this._personae.view = target.dataset.personaViewChoice === 'list' ? 'list' : 'tiles';
    this._applyPersonae();
  }

  static _personaeFaction() {
    this._personae.byFaction = !this._personae.byFaction;
    this.render();
  }

  /** Personen-Reiter (#91): Suche (Name, Untertitel, Fraktion), Filter und Ansicht ohne Neuzeichnen; Zähler je Abschnitt. */
  _applyPersonae() {
    const tab = this.element?.querySelector('[data-tab-panel="personae"]');
    if (!tab) return;
    const { filter, view } = this._personae;
    tab.dataset.personaView = view;
    tab.querySelectorAll('[data-persona-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.personaFilter === filter)));
    tab.querySelectorAll('[data-persona-view-choice]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.personaViewChoice === view)));
    const raw = this._search.personae.trim();
    const query = raw.toLowerCase();
    tab.querySelectorAll('[data-persona-section]').forEach(section => {
      const cards = [...section.querySelectorAll('.dsa5h-persona-card')];
      let shown = 0;
      for (const card of cards) {
        const visible = (filter !== 'important' || card.hasAttribute('data-persona-important'))
          && (filter !== 'hidden' || card.hasAttribute('data-persona-hidden'))
          && (!query || (card.dataset.personaSearch ?? '').toLowerCase().includes(query));
        card.hidden = !visible;
        if (visible) shown++;
      }
      section.querySelectorAll('[data-persona-group]').forEach(group => {
        const count = group.querySelectorAll('.dsa5h-persona-card:not([hidden])').length;
        group.hidden = !count;
        const label = group.querySelector('[data-group-count]');
        if (label) label.textContent = `(${count})`;
      });
      const counter = section.querySelector('[data-persona-count]');
      if (counter) counter.textContent = cards.length && shown !== cards.length ? game.i18n.format('DSA5HELPERS.Personae.Count', { shown, total: cards.length }) : String(cards.length);
      const noMatch = section.querySelector('[data-persona-nomatch]');
      if (noMatch) {
        noMatch.hidden = !cards.length || !!shown;
        noMatch.textContent = raw ? game.i18n.format('DSA5HELPERS.Personae.NoMatch', { query: raw }) : game.i18n.localize('DSA5HELPERS.Personae.NoneForFilter');
      }
    });
  }

  static _toggleHappyTalents() {
    this._happyTalentsExpanded = !this._happyTalentsExpanded;
    this._applyCurrentTab();
  }

  _applyCurrentTab() {
    this._closePowerSources();
    const root = this.element;
    if (!root) return;
    // Drives the cover tab's full-height sidebar grid (CSS: .dsa5-helpers-sheet[data-tab="cover"] .dsa5h-main).
    root.dataset.tab = this._currentTab;
    // Das System fragt den aktiven Reiter über tabGroups.sheet ab (gleiche IDs wie unsere Reiter) — u. a. erkennt
    // _onDropActor daran den Gefährten-Reiter und legt eine Kreatur auf der Favoriten-Fläche als Beschwörungs-
    // Favorit an statt als Begleiter (Issue #15); ebenso CreatureDropDialog und das Anlegen von Rüstung im Kampf.
    this.tabGroups.sheet = this._currentTab;
    const title = root.querySelector('[data-tab-title-label]');
    if (title) title.textContent = this._tabLabel(this._currentTab);
    const hint = root.querySelector('[data-tab-hint]');
    if (hint) hint.textContent = this._tabHint(this._currentTab);
    root.querySelectorAll('[data-tab-panel]').forEach(el => { el.hidden = el.dataset.tabPanel !== this._currentTab; });
    root.querySelectorAll('[data-tab-rail-target]').forEach(el => {
      const active = el.dataset.tabRailTarget === this._currentTab;
      el.classList.toggle('active', active);
      el.setAttribute('aria-current', active ? 'page' : 'false');
    });
    root.querySelectorAll('[data-subnav]').forEach(el => { el.hidden = el.dataset.subnav !== this._currentTab; });
    this._applySubTabButtons();
    this._applyTalentSearch();
    // Wohlgefällige Talente (Religion-Tab): im Bearbeiten-Modus immer aufgeklappt (sonst kein Zugriff aufs Feld
    // ohne Extra-Klick), im Spielmodus per _happyTalentsExpanded gesteuert.
    const happyExpanded = root.dataset.mode === 'edit' || this._happyTalentsExpanded;
    const happyToggle = root.querySelector('[data-happy-talents-toggle]');
    if (happyToggle) {
      happyToggle.hidden = root.dataset.mode === 'edit';
      happyToggle.setAttribute('aria-expanded', String(happyExpanded));
      const caret = happyToggle.querySelector('[data-happy-talents-caret]');
      if (caret) caret.textContent = happyExpanded ? '▾' : '▸';
    }
    const happyField = root.querySelector('[data-happy-talents-field]');
    if (happyField) happyField.hidden = !happyExpanded;
    this._applyExtensions();
    this._applyPersonae();
    root.querySelectorAll('[data-side-tab]').forEach(el => el.setAttribute('aria-selected', String(el.dataset.sideTab === this._coverSideTab)));
    root.querySelectorAll('[data-side-panel]').forEach(el => { el.hidden = el.dataset.sidePanel !== this._coverSideTab; });
    // Issue #85: im Spielmodus überall dieselbe Würfelleiste, auch auf dem Eigenschaften-Reiter; dessen Kacheln
    // (mit Steigern/Senken) nur beim Bearbeiten und Steigern.
    root.querySelector('[data-attr-overlay]')?.toggleAttribute('hidden', this._currentTab === 'main' && root.dataset.mode !== 'play');
    // Move the same controls, so the overview never duplicates named form fields. Smartphone (Mobile Support): Porträt,
    // Ressourcen und Schips bleiben auf allen Reitern im Kopf (MOBILE.md 14, Ü2).
    // Schmales Fenster am Desktop ebenso (_applyNarrow).
    this._applyNarrow();
    const keepInHead = !!document.body?.classList.contains('dsa5h-phone') || !!root.classList?.contains('dsa5h-narrow');
    root.querySelectorAll('[data-cover-move]').forEach(el => {
      const slot = el.dataset.coverMove;
      if (this._currentTab === 'cover' && !keepInHead) root.querySelector('[data-cover-slot="' + slot + '"]')?.append(el);
      else root.querySelector('[data-header-slot="' + slot + '"]')?.after(el);
    });
    this._fitName();
    this._sizeIdentity();
  }

  // Schmales Fenster (Inhalt < NARROW_WIDTH, Nutzer-Entscheidung 2026-10-20): Titelblatt wie auf dem Smartphone — Kopf
  // oben, Kasten „Statuseffekte | Persönliche Daten“ (die ganze Leiste) unter den Favoriten, keine Seitenleiste. Per
  // Klasse statt Container-Abfrage: der Container wäre .dsa5h-main selbst, dessen Raster umgestellt werden muss. Das
  // Smartphone hat eigene Regeln (mobile.js). Liefert true, wenn sich der Zustand geändert hat.
  _applyNarrow() {
    const root = this.element;
    if (!root?.classList) return false;
    const phone = !!document.body?.classList.contains('dsa5h-phone');
    const width = root.querySelector('.window-content')?.clientWidth ?? 0;
    const narrow = !phone && width > 0 && width < NARROW_WIDTH;
    const changed = root.classList.contains('dsa5h-narrow') !== narrow;
    root.classList.toggle('dsa5h-narrow', narrow);
    const aside = root.querySelector('[data-cover-sidebar]');
    const cover = root.querySelector('[data-tab-panel="cover"]');
    const main = root.querySelector('.dsa5h-main');
    if (aside && cover && main) {
      if (narrow && aside.parentElement !== cover) cover.append(aside);
      else if (!narrow && aside.parentElement !== main) main.prepend(aside);
    }
    return changed;
  }

  // Spezies · Kultur · Profession (Kopf „Wappenbanner“): jedes Feld genau so breit wie sein Text in Großbuchstaben mit
  // Sperrung — das autosizing des Systems ((Zeichen + 1) ch) wäre dafür zu schmal. Gemessen per Canvas wie _fitName();
  // zu lange Werte kürzt max-width im CSS mit „…“ (Tooltip am Wrapper).
  _sizeIdentity() {
    const inputs = this.element?.querySelectorAll('.dsa5h-ident input');
    if (!inputs?.length) return;
    const context = (this._nameCanvas ??= document.createElement('canvas')).getContext('2d');
    for (const input of inputs) {
      const style = getComputedStyle(input);
      const text = (input.value || input.placeholder || '');
      const shown = style.textTransform === 'uppercase' ? text.toLocaleUpperCase(game.i18n.lang) : text;
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const spacing = (parseFloat(style.letterSpacing) || 0) * shown.length;
      const pad = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
      input.style.width = Math.ceil(context.measureText(shown).width + spacing + pad + 2) + 'px';
    }
  }

  // Heldenname (Issue #25): Schrift so weit verkleinern (bis 22 px), dass der ganze Name in die Zeile passt — die
  // Höchstgröße kommt aus dem CSS (39 px, Titelblatt 44 px). Was dann noch nicht passt, kürzt text-overflow mit „…“
  // (voller Name im Tooltip). Gemessen per Canvas, weil ein <input> keine Textbreite liefert. Aufrufe: jeder
  // Reiterwechsel (_applyCurrentTab), Fenstergröße und Eingabe im Namensfeld (Listener in _onRender).
  _fitName() {
    const heading = this.element?.querySelector('.dsa5h-name');
    const input = heading?.querySelector('input');
    if (!input) return;
    heading.style.removeProperty('font-size');
    const style = getComputedStyle(input);
    const max = parseFloat(style.fontSize);
    const context = (this._nameCanvas ??= document.createElement('canvas')).getContext('2d');
    context.font = `${style.fontWeight} ${max}px ${style.fontFamily}`;
    const width = context.measureText(input.value || input.placeholder).width;
    const available = input.clientWidth;
    if (available > 0 && width > available) heading.style.fontSize = Math.max(22, Math.floor(max * available / width)) + 'px';
  }

  // Während einer Talentsuche stehen Treffer aus ALLEN Gruppen da — dann ist keine Gruppe markiert
  // (UI/UX-Review 2026-09-25 Punkt 8).
  _applySubTabButtons() {
    const talentSearching = !!this._search.talent.trim();
    this.element?.querySelectorAll('[data-subtab]').forEach(el => {
      const active = this._subtabs[el.dataset.parentTab] === el.dataset.subtab && !(el.dataset.parentTab === 'skills' && talentSearching);
      el.classList.toggle('active', active);
      el.setAttribute('aria-pressed', String(active));
    });
  }

  // The category panels live under data-skill-panel; while a search is active every category with a hit stays
  // visible (matching the real system's own SearchFilter#_filterTalents, which forces .allTalents into "showAll")
  // and individual rows are filtered by name. "Nur gesteigerte" (_onlyLearned) additionally hides FW-0 rows.
  // Without a search all groups are shown one below the other ("Sprungmarken", 2026-09-30), followed by the
  // Sammelproben panel (outside .allTalents), which is hidden during a search.
  _applyTalentSearch() {
    const root = this.element;
    if (!root) return;
    const query = this._search.talent.trim().toLowerCase();
    root.querySelectorAll('[data-skill-panel]').forEach(panel => {
      const grouped = panel.closest('.allTalents');
      if (!grouped) {
        panel.hidden = !!query;
        return;
      }
      let visible = 0;
      panel.querySelectorAll('.dsa5h-skill-row.item').forEach(row => {
        const name = row.querySelector('.talentName')?.textContent?.toLowerCase() ?? '';
        row.hidden = (!!query && !name.includes(query)) || (this._onlyLearned && Number(row.dataset.fw) === 0);
        if (!row.hidden) visible++;
      });
      panel.hidden = !!query && !visible;
      const empty = panel.querySelector('[data-only-learned-empty]');
      if (empty) empty.hidden = !(this._onlyLearned && !visible && panel.querySelector('.dsa5h-skill-row.item'));
    });
    const info = root.querySelector('[data-talent-search-info]');
    if (info) {
      info.hidden = !query;
      const text = info.querySelector('[data-talent-search-text]');
      if (text) text.textContent = game.i18n.format('DSA5HELPERS.SearchAllGroups', { query: this._search.talent.trim() });
    }
    const filter = root.querySelector('[data-action="dsa5hOnlyLearned"]');
    if (filter) {
      filter.setAttribute('aria-checked', String(this._onlyLearned));
      filter.classList.toggle('on', this._onlyLearned);
    }
  }

  // Kampftechniken filtern wie die Talente (Nutzer-Feedback 2026-09-28): Namens-Teilstring, beide Spalten (Nah-/
  // Fernkampf) bleiben stehen, leere Treffer zeigen einen Hinweis.
  _applyCombatSkillSearch() {
    const root = this.element;
    if (!root) return;
    const query = this._search.combatskill.trim().toLowerCase();
    root.querySelectorAll('[data-sub-panel="combat:skills"] .panel').forEach(panel => {
      let visible = 0;
      panel.querySelectorAll('.dsa5h-combatskill-row.item').forEach(row => {
        const name = row.querySelector('[data-action="itemEdit"]')?.textContent?.toLowerCase() ?? '';
        row.hidden = !!query && !name.includes(query);
        if (!row.hidden) visible++;
      });
      const empty = panel.querySelector('[data-search-empty]');
      if (empty) empty.hidden = !query || visible > 0;
    });
  }

  _applyGearSearch() {
    const root = this.element;
    if (!root) return;
    const query = this._search.gear.trim().toLowerCase();
    root.querySelectorAll('[data-tab-panel="inventory"] .item').forEach(entry => {
      const title = entry.querySelector('.equipment-item-name [data-action="itemEdit"]')?.textContent?.toLowerCase() ?? '';
      entry.hidden = query && title ? !title.includes(query) : false;
    });
  }

  static async _toggleTheme() {
    const theme = game.settings.get(MODULE_ID, 'theme') === 'dark' ? 'light' : 'dark';
    await game.settings.set(MODULE_ID, 'theme', theme);
    this.element.dataset.theme = theme;
    const headerButton = this.element.querySelector('.header-control[data-action="dsa5hTheme"]');
    headerButton?.classList.toggle('fa-sun', theme === 'dark');
    headerButton?.classList.toggle('fa-moon', theme !== 'dark');
  }

  // „Verbrauchen“ auf dem Titelblatt (Issue #30): derselbe Weg wie der Eintrag im Item-Kontextmenü des Systems
  // (ActorSheetDsa5#consumeItem: Rückfrage, dann item.setupEffect).
  static async _consume(_event, target) {
    const item = this.actor.items.get(this._getItemId(target));
    if (item) await this.consumeItem(item);
  }

  // Offene Probenanfrage aus den Talent-Vorschlägen beantworten: über den RollRequestService des Systems (nur DSA8),
  // damit die Chatkarte der SL das Ergebnis bekommt.
  static async _answerRequest(_event, target) {
    if (!this.actor.isOwner) return;
    const service = systemApi()?.queries?.RollRequestService;
    if (!service || !target.dataset.which) return;
    await service.triggerRollFromCard(target.dataset.which, this.actor.id);
  }

  // Hausregel Wundeinschätzung (Knigge): ohne markiertes Ziel nur ein Hinweis direkt am Knopf, sonst der normale
  // Probendialog des Systems und danach der Ablauf aus scripts/house-rules/wound-check.js.
  static async _woundCheck(_event, target) {
    await runWoundCheck(this.actor, target);
  }

  // Grundmanöver (#45): Verteidigungshaltung an/aus, Zielen eine Runde mehr; Regeln im Hausregelbuch.
  static async _maneuverStance() {
    await toggleStance(this.actor);
  }

  static async _maneuverAim() {
    await aimRound(this.actor);
  }

  // Schwachpunkte erkennen (#48): markierten Gegner analysieren, QS auf PA/TP verteilen.
  static async _maneuverWeakness() {
    await recognizeWeakPoints(this.actor, this.getTokenId?.());
  }

  // Stören und Ablenken (#66): markierten Gegner ablenken (Wurfwaffen oder Einschüchtern).
  static async _maneuverDistract() {
    await distractFoe(this.actor, this.getTokenId?.());
  }

  static _openManeuverRules() {
    openHouseRules('maneuvers');
  }

  // Sitzungs-Schips (#70) und Gebundene AP (#69): Abläufe in scripts/house-rules/session-schips.js bzw. bound-ap.js.
  static async _bonusSchip() {
    await awardBonusSchip(this.actor);
  }

  static async _boundAP() {
    await openBoundAP(this.actor);
  }

  // Hausregel Helfen: Talent wählen, Probe über den Probendialog des Systems, Hinweis im Chat (help-action.js).
  static async _helpAction() {
    await helpAction(this.actor, this.getTokenId?.());
  }

  static async _toggleFavorite(_event, target) {
    if (!this.isEditable || this._favoritePending) return;
    const id = target.dataset.itemId ?? target.closest('[data-item-id]')?.dataset.itemId;
    if (!this.actor.items.has(id)) return;
    this._favoritePending = true;
    try {
      const ids = new Set(this.actor.getFlag(MODULE_ID, 'favorites') ?? []);
      if (ids.has(id)) ids.delete(id); else ids.add(id);
      await this.actor.setFlag(MODULE_ID, 'favorites', [...ids].filter(key => this.actor.items.has(key)));
    } finally { this._favoritePending = false; }
  }
} : null;
  if (Sheet && isFoundry13()) {
    Sheet.DEFAULT_OPTIONS.ownerActions = {
      ...Sheet.DEFAULT_OPTIONS.ownerRollActions,
      ...Sheet.DEFAULT_OPTIONS.ownerActions,
      selectTraditionItem: Sheet._selectTraditionArtifact,
      traditionItemDelete: Sheet._deleteTraditionArtifact,
    };
  }
  return Sheet;
}
// Anonyme Klasse beibehalten: bestehende Akteure speichern die Bogen-ID dsa5-helpers.
export const Dsa5HelpersCharacterSheet = createCharacterSheet();

/** Gruppen-Schips (#109) aus prepare.groupschips des Systems: Symbole samt „aktuell/max“ für Kopf und Beschriftung. */
function groupSchipsView(schips = []) {
  if (!Array.isArray(schips) || !schips.length) return null;
  return { schips, current: schips.filter(entry => entry.cssClass === 'fullSchip').length, max: schips.length };
}
