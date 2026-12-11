import type { Locale } from '~/i18n'
import type { Theme } from '~/composables/useTheme'
import { detectPlayMode, PLAY_MODE_STORAGE_KEY, PLAY_QUERY_PARAM } from '~/utils/play-mode'

/** Restore persisted locale + theme before first paint, and restore
 * the Play (consumption-only) marker from localStorage / the TWA
 * referrer so later app launches stay purchase-free even when the
 * start URL query is gone. An explicit ?play= value always wins. */
export default defineNuxtPlugin(() => {
  const locale = useState<Locale>('gts-locale', () => 'id')
  const theme = useState<Theme>('gts-theme', () => 'light')
  try {
    const savedLocale = localStorage.getItem('gts_locale')
    if (savedLocale === 'en' || savedLocale === 'id') locale.value = savedLocale
    if (localStorage.getItem('gts_theme') === 'dark') {
      theme.value = 'dark'
      document.documentElement.classList.add('dark')
    }
  } catch {
    /* storage unavailable */
  }
  try {
    const query = new URLSearchParams(window.location.search).get(PLAY_QUERY_PARAM)
    const stored = localStorage.getItem(PLAY_MODE_STORAGE_KEY)
    const decided = detectPlayMode(query, stored, document.referrer)
    if (decided !== null) usePlayMode().setPlayMode(decided)
  } catch {
    /* storage unavailable — the middleware query check still applies */
  }
})
