// Blätter von unten mit dem Finger schließen (#118): Der Anfasser oben an jedem Blatt (.dsa5h-m-grip) und die Titelzeile
// lassen sich nach unten ziehen. Das Blatt folgt dem Finger; weit genug oder schnell genug gezogen schließt es, sonst
// springt es zurück. Geschlossen wird über denselben Weg wie beim Tipp neben das Blatt (Klick auf den Hintergrund),
// damit jedes Blatt sein eigenes Aufräumen behält (Konto-Menü, Bogen-Menü, Kraftspeicher, Almanach, Wurfergebnis, Journal).
const SHEET = '.dsa5h-m-sheet, .dsa5h-m-more-sheet';
const ZONE = '.dsa5h-m-grip, .dsa5h-m-me, .dsa5h-m-sheet-title, .dsa5h-m-power-head, .dsa5h-m-alm-head';
const CLOSE_PX = 110;
const FLICK_PX = 24;
const FLICK_SPEED = .5; // px je ms
const SLIDE_MS = 160;

let drag = null;

/** Schließen? Weit genug (höchstens ein Viertel der Höhe) oder kurz und schnell nach unten. */
export function shouldClose(distance, speed, height) {
  return distance >= Math.min(CLOSE_PX, height / 4) || (distance >= FLICK_PX && speed >= FLICK_SPEED);
}

function onDown(ev) {
  if (drag || !ev.isPrimary || ev.button !== 0) return;
  const zone = ev.target.closest?.(ZONE);
  const sheet = zone?.closest(SHEET);
  if (!sheet || ev.target.closest('button, a, input')) return;
  drag = { id: ev.pointerId, sheet, y0: ev.clientY, y: ev.clientY, t: ev.timeStamp, speed: 0 };
  sheet.setPointerCapture?.(ev.pointerId);
  sheet.style.transition = 'none';
}

function onMove(ev) {
  if (ev.pointerId !== drag?.id) return;
  const dt = ev.timeStamp - drag.t;
  if (dt > 0) drag.speed = (ev.clientY - drag.y) / dt;
  drag.y = ev.clientY;
  drag.t = ev.timeStamp;
  drag.sheet.style.transform = `translateY(${Math.max(0, drag.y - drag.y0)}px)`;
}

function onUp(ev) {
  if (ev.pointerId !== drag?.id) return;
  const { sheet, y0, y, t } = drag;
  // Vor dem Loslassen stehen geblieben: kein Schwung mehr
  const speed = ev.timeStamp - t > 100 ? 0 : drag.speed;
  drag = null;
  const slide = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : SLIDE_MS;
  sheet.style.transition = slide ? `transform ${slide}ms ease-out` : 'none';
  if (ev.type === 'pointercancel' || !shouldClose(y - y0, speed, sheet.offsetHeight)) {
    sheet.style.transform = '';
    return;
  }
  sheet.style.transform = 'translateY(100%)';
  setTimeout(() => sheet.isConnected && sheet.parentElement.click(), slide);
}

/** Im init-Hook aufrufen (nur in der Tablet-/Smartphone-Oberfläche). */
export function initSheetDrag() {
  document.addEventListener('pointerdown', onDown);
  document.addEventListener('pointermove', onMove);
  document.addEventListener('pointerup', onUp);
  document.addEventListener('pointercancel', onUp);
}
