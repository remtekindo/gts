/**
 * Play (consumption-only) mode marker.
 *
 * The Google Play build is a TWA loading this same site. Sales stay
 * on the web, so the Play build must never show a purchase surface
 * (pricing cards, checkout, pay links, purchase API calls). The TWA
 * start URL carries the marker — `/?play=1` (see twa-manifest.json)
 * — the client persists it in localStorage, and every purchase
 * surface checks `usePlayMode()` before rendering or fetching.
 *
 * `?play=0` clears the marker (manual escape hatch for testing the
 * web flow on the same device). A TWA launch also sets
 * `document.referrer` to `android-app://<package>`, which counts as
 * the marker even if the start URL ever loses its query string.
 *
 * This is a display gate, not a security boundary: the purchase
 * endpoints stay alive for the web, and material access is still
 * resolved server-side from grants either way.
 */

export const PLAY_MODE_STORAGE_KEY = 'gts_play_mode'
export const PLAY_QUERY_PARAM = 'play'

/**
 * Decide Play mode from the available signals. An explicit query
 * value wins over everything (`1` = Play, `0` = web); otherwise a
 * persisted marker or an `android-app://` referrer means Play.
 * Returns null when nothing decides it (keep the current state).
 */
export function detectPlayMode(
  queryValue: string | null | undefined,
  storedValue: string | null | undefined,
  referrer: string | null | undefined
): boolean | null {
  if (queryValue === '1') return true
  if (queryValue === '0') return false
  if (storedValue === '1') return true
  if (referrer && referrer.startsWith('android-app://')) return true
  return null
}
