/* ValleyRun Rewards — halki si ginti.
 *
 * ⚠️ Yahan se kabhi koi coupon code, email ya naam nahi jaata.
 * Sirf ek tay-shuda event ka naam. Server bhi sirf wahi naam
 * pehchanta hai aur baaki sab phenk deta hai.
 *
 * Page ko kabhi nahi rokta: fail ho to chup-chaap chhod deta hai.
 */

const ALLOWED = new Set([
  'banner_view', 'cta_click', 'page_view',
  'copy_click', 'validate_ok', 'validate_fail',
]);

/* Ek page par ek hi baar — banner har render par impression na gine */
const seen = new Set();

export function trackRewards(event, { variant = '', once = true } = {}) {
  if (typeof window === 'undefined') return;
  if (!ALLOWED.has(event)) return;

  const key = `${event}:${variant}`;
  if (once && seen.has(key)) return;
  seen.add(key);

  const url = `${process.env.NEXT_PUBLIC_API_URL}/api/coupon/rewards-track`;
  const body = JSON.stringify({ event });

  try {
    /* sendBeacon page chhodte waqt bhi pahunch jaata hai */
    if (navigator.sendBeacon) {
      navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
      return;
    }
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* ginti kho gayi to kho gayi */
  }
}
