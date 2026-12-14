/**
 * Reiterleiste im herausgelösten Fenster (Issue #105). Die Leiste hängt außerhalb des Bogens (CSS .dsa5h-rail:
 * left calc(100% + 10px)). Foundry öffnet das Browserfenster zunächst groß genug für Bogen samt Leiste; bei jeder
 * Größenänderung setzt sein Fenster-Harness die Bogenbreite aber auf die volle Fensterbreite (ResizeManager.onResize →
 * setPosition({ width: innerWidth - left })), und die Leiste liegt dann außerhalb des sichtbaren Bereichs. Deshalb zieht
 * dieser Eingriff die Breite der Leiste von der Bogenbreite ab, solange der Bogen im eigenen Fenster liegt.
 * Geht das Fenster schon beim Herauslösen zu schmal auf (Issue #111, gemeldet mit Brave; denkbar auch bei Browser-Zoom
 * oder vom Betriebssystem begrenzter Größe), kommt kein Größen-Ereignis: Dann verbreitert fitDetachedWindow das Fenster
 * um den fehlenden Platz und setzt, falls der Browser das nicht zulässt, den Bogen schmaler.
 * Im Hauptfenster und in Foundry 13 (kein windowId) ändert sich nichts.
 */

/** Wie weit die Leiste rechts über den Bogen hinausragt (px); 0, wenn sie im Fluss liegt (schmales Fenster, Smartphone). */
export function railOverhang(app) {
  const element = app?.element;
  const rail = element?.querySelector?.('nav.dsa5h-rail');
  if (!rail) return 0;
  const view = element.ownerDocument.defaultView;
  if (view.getComputedStyle(rail).position !== 'absolute') return 0;
  return Math.max(0, Math.ceil(rail.getBoundingClientRect().right - element.getBoundingClientRect().right));
}

/** Wie weit die Leiste über den rechten Rand des Browserfensters ragt (px); 0, wenn sie hineinpasst oder im Fluss liegt. */
export function railWindowOverflow(app) {
  const element = app?.element;
  const rail = element?.querySelector?.('nav.dsa5h-rail');
  if (!rail) return 0;
  const view = element.ownerDocument.defaultView;
  if (view.getComputedStyle(rail).position !== 'absolute') return 0;
  return Math.max(0, Math.ceil(rail.getBoundingClientRect().right - view.innerWidth));
}

/**
 * Passt das eigene Fenster an, wenn die Leiste hinausragt (Issue #111): zuerst das Fenster verbreitern, im nächsten
 * Frame nachmessen und, falls es noch nicht passt (Bildschirmrand, Browser verweigert resizeBy), den Bogen schmaler setzen.
 */
function fitDetachedWindow(app, setPosition) {
  if (app._dsa5hFitPending) return;
  const overflow = railWindowOverflow(app);
  if (!overflow) return;
  const view = app.element.ownerDocument.defaultView;
  app._dsa5hFitPending = true;
  try { view.resizeBy(overflow, 0); } catch { /* nicht erlaubt, dann unten schmaler */ }
  view.requestAnimationFrame(() => {
    app._dsa5hFitPending = false;
    if (!app.rendered || !(app.window?.windowId === app.id) || !railWindowOverflow(app)) return;
    const left = Number(app.position?.left) || 0;
    const width = view.innerWidth - left - railOverhang(app);
    if (width > 0) setPosition.call(app, { width });
  });
}

/** Umhüllt ApplicationV2#setPosition einmalig; wirkt nur auf Bögen mit der Klasse dsa5-helpers-sheet. */
export function initDetachedRail() {
  const proto = foundry.applications?.api?.ApplicationV2?.prototype;
  if (!proto || proto.setPosition.dsa5hDetachedRail) return;
  const original = proto.setPosition;
  proto.setPosition = function setPosition(position = {}) {
    const detached = !!this.window?.windowId && this.window.windowId === this.id;
    // Klasse für die Etiketten der Leiste (CSS „Herausgelöstes Fenster“): links statt rechts, rechts endet das Fenster.
    if (this.options?.classes?.includes('dsa5-helpers-sheet')) this.element?.classList?.toggle('dsa5h-detached', detached);
    if (detached && Number.isFinite(position?.width)
      && this.options?.classes?.includes('dsa5-helpers-sheet')) {
      const overhang = railOverhang(this);
      if (overhang) position = { ...position, width: Math.max(0, position.width - overhang) };
    }
    const result = original.call(this, position);
    if (detached && this.options?.classes?.includes('dsa5-helpers-sheet')) fitDetachedWindow(this, original);
    return result;
  };
  proto.setPosition.dsa5hDetachedRail = true;
}
