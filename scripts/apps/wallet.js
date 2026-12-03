// Geldbörse (#104; Click-Dummy clickdummy/wallet.js): eigenes Fenster je Akteur, geöffnet über den Knopf im Geld-Panel
// des Beute-Reiters. Eine Liste: oben die Zahlungsmittel, nach einer Trennzeile die weiteren Währungen.
//
// Daten aus dem System (DSA5 8.2): Münzen sind Items vom Typ „money“ (system.quantity.value = Anzahl,
// system.price.value = Wert eines Stücks in Silbertalern). system.subcategory == 1 = weitere Währung: zählt nicht in die
// Zahlungssumme und wird beim Bezahlen nicht angefasst (so auch das System, z. B. _actorsMoney). Weitere Währungen sind
// Items, die Spieler oder SL auf den Bogen ziehen; das Modul bringt keine mit (Nutzerentscheidung 2026-12-03).
// Umrechnen nur als Anzeige (Nutzerentscheidung 2026-12-03): Gegenwert = Menge × Wert je Stück, kein Umtauschen.
const MODULE_ID = 'dsa5-helpers';
const EXTRA = 1;
const MAX_QUANTITY = 99999;
let WalletApp;

/** Weitere Währung (nicht Zahlungsmittel) laut system.subcategory. */
export function isExtraCurrency(item) {
  return Number(item?.system?.subcategory) === EXTRA;
}

/** Münz-Items eines Akteurs, nach Wert absteigend wie im System (prepareItems). */
export function moneyItems(actor) {
  return (actor?.items?.filter?.(item => item.type === 'money') ?? [])
    .sort((a, b) => (Number(b.system?.price?.value) || 0) - (Number(a.system?.price?.value) || 0));
}

const formatSilver = value => new Intl.NumberFormat(game.i18n.lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
const worthOf = item => (Number(item.system?.quantity?.value) || 0) * (Number(item.system?.price?.value) || 0);

/** Fenster-Id je Akteur (UUID ohne Punkte, damit sie als HTML-id taugt). */
const appId = actor => `${MODULE_ID}-wallet-${actor.uuid.replace(/\./g, '-')}`;

/** Klasse erst bei Bedarf bauen — beim Import (Tests, früher init) ist foundry.applications evtl. nicht da. */
export function getWalletApp() {
  if (WalletApp) return WalletApp;
  const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
  WalletApp = class Dsa5HelpersWallet extends HandlebarsApplicationMixin(ApplicationV2) {
    static DEFAULT_OPTIONS = {
      classes: ['dsa5-helpers-wallet'],
      window: { title: 'DSA5HELPERS.Wallet.Title', icon: 'fas fa-coins', resizable: true },
      position: { width: 480, height: 'auto' },
      actions: { askRemove: this._askRemove, confirmRemove: this._confirmRemove, cancelRemove: this._cancelRemove, openItem: this._openItem },
    };

    static PARTS = { main: { template: `modules/${MODULE_ID}/templates/wallet.hbs`, scrollable: ['.dsa5h-wallet-body'] } };

    /** Id des Items, dessen Entfernen gerade nachgefragt wird (Rückfrage an Ort und Stelle, kein zweites Fenster). */
    confirm = null;

    constructor(options = {}) {
      super(options);
      this.actor = options.actor;
    }

    get title() {
      return `${game.i18n.localize('DSA5HELPERS.Wallet.Title')}: ${this.actor.name}`;
    }

    async _prepareContext(options) {
      const context = await super._prepareContext(options);
      const editable = this.actor.canUserModify?.(game.user, 'update') ?? this.actor.isOwner;
      const items = moneyItems(this.actor);
      const row = item => {
        const worth = worthOf(item);
        return {
          id: item.id,
          name: game.i18n.localize(item.name),
          img: item.img,
          quantity: Number(item.system?.quantity?.value) || 0,
          worth: isExtraCurrency(item) && Number(item.system?.price?.value) > 0 ? formatSilver(worth) : null,
          confirm: this.confirm === item.id,
        };
      };
      const payment = items.filter(item => !isExtraCurrency(item));
      const extra = items.filter(isExtraCurrency);
      return Object.assign(context, {
        editable,
        payment: payment.map(row),
        extra: extra.map(row),
        sum: formatSilver(payment.reduce((total, item) => total + worthOf(item), 0)),
      });
    }

    _onRender(context, options) {
      super._onRender(context, options);
      this.element.dataset.theme = game.settings.get(MODULE_ID, 'theme');
      for (const input of this.element.querySelectorAll('input.dsa5h-wallet-qty')) {
        input.addEventListener('change', event => this._onQuantity(event));
      }
    }

    _onFirstRender(context, options) {
      super._onFirstRender(context, options);
      // Neu zeichnen, wenn sich Münzen des Akteurs ändern (auch aus dem Bogen, von anderen Nutzern oder beim Bezahlen).
      const refresh = item => { if (item?.parent === this.actor && item.type === 'money') this.render(); };
      this._hooks = ['createItem', 'updateItem', 'deleteItem'].map(hook => [hook, Hooks.on(hook, refresh)]);
      this._hooks.push(['updateActor', Hooks.on('updateActor', actor => { if (actor === this.actor) this.render(); })]);
      this._hooks.push(['deleteActor', Hooks.on('deleteActor', actor => { if (actor === this.actor) this.close(); })]);
    }

    _onClose(options) {
      super._onClose(options);
      for (const [hook, id] of this._hooks ?? []) Hooks.off(hook, id);
      this._hooks = [];
      this.confirm = null;
    }

    async _onQuantity(event) {
      const input = event.currentTarget;
      const item = this.actor.items.get(input.closest('[data-item-id]')?.dataset.itemId);
      if (!item) return;
      const value = Math.max(0, Math.min(MAX_QUANTITY, Math.floor(Number(input.value) || 0)));
      input.value = String(value);
      await item.update({ 'system.quantity.value': value });
    }

    static _askRemove(_event, target) {
      this.confirm = target.closest('[data-item-id]')?.dataset.itemId ?? null;
      this.render();
    }

    static _cancelRemove() {
      this.confirm = null;
      this.render();
    }

    /** Nur weitere Währungen; Zahlungsmittel bleiben fest. Entfernen = Item löschen (wie im System). */
    static async _confirmRemove(_event, target) {
      const item = this.actor.items.get(target.closest('[data-item-id]')?.dataset.itemId);
      this.confirm = null;
      if (item && isExtraCurrency(item)) await item.delete();
      else this.render();
    }

    static _openItem(_event, target) {
      this.actor.items.get(target.closest('[data-item-id]')?.dataset.itemId)?.sheet?.render(true);
    }
  };
  return WalletApp;
}

/** Öffnet (oder holt nach vorn) die Geldbörse eines Akteurs. */
export function openWallet(actor) {
  if (!actor) return null;
  const App = getWalletApp();
  const app = foundry.applications.instances.get(appId(actor)) ?? new App({ id: appId(actor), actor });
  return app.render({ force: true });
}
