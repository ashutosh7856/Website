// The auto-opening pop-ups (quick enquiry, login prompt) take turns: only one
// may be open at a time. The slot is claimed synchronously, before React draws
// anything, so two timers that fire in the same tick (Chrome bunches timers in
// a background tab and runs them together when the visitor comes back) cannot
// both open. Checking the DOM for the other pop-up missed exactly that case.
let holder: string | null = null;

/** Take the slot for `id`; false if another pop-up holds it. */
export function claimPopupSlot(id: string): boolean {
  if (holder !== null && holder !== id) return false;
  holder = id;
  return true;
}

/** Give the slot back (no-op unless `id` holds it). */
export function releasePopupSlot(id: string): void {
  if (holder === id) holder = null;
}
