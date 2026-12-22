// Click-Dummy: Blätter von unten am Anfasser nach unten ziehen und so schließen (#118). Nachbau von
// scripts/mobile/sheet-drag.js; geschlossen wird wie beim Tipp neben das Blatt (Klick auf den Hintergrund).
(() => {
  let drag = null;
  const isScrim = el => el?.classList.contains("scrim") || (el && getComputedStyle(el).backgroundColor === "rgba(0, 0, 0, 0.5)");
  addEventListener("pointerdown", ev => {
    let sheet = ev.target.closest?.("[data-grip], .grip");
    if (!sheet || drag) return;
    while (sheet && !isScrim(sheet.parentElement)) sheet = sheet.parentElement;
    if (!sheet) return;
    drag = { id: ev.pointerId, sheet, y0: ev.clientY, y: ev.clientY };
    sheet.setPointerCapture(ev.pointerId);
    sheet.style.transition = "none";
    sheet.style.userSelect = "none"; // sonst startet der Browser nach markiertem Text sein eigenes Ziehen
  });
  addEventListener("pointermove", ev => {
    if (ev.pointerId !== drag?.id) return;
    drag.y = ev.clientY;
    drag.sheet.style.transform = `translateY(${Math.max(0, drag.y - drag.y0)}px)`;
  });
  const end = ev => {
    if (ev.pointerId !== drag?.id) return;
    const { sheet, y0, y } = drag;
    drag = null;
    sheet.style.transition = "transform 160ms ease-out";
    if (ev.type === "pointercancel" || y - y0 < Math.min(110, sheet.offsetHeight / 4)) { sheet.style.transform = ""; return; }
    sheet.style.transform = "translateY(100%)";
    setTimeout(() => sheet.isConnected && sheet.parentElement.click(), 160);
  };
  addEventListener("pointerup", end);
  addEventListener("pointercancel", end);
})();
