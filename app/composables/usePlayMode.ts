import { PLAY_MODE_STORAGE_KEY } from '~/utils/play-mode'

/**
 * Shared Play (consumption-only) mode state. Set by the global
 * middleware from the `?play=` query (works during SSR, so the
 * first HTML already hides purchase surfaces) and by the init
 * plugin from localStorage / the TWA referrer on later launches.
 */
export function usePlayMode() {
  const isPlay = useState<boolean>('gts-play-mode', () => false)

  function setPlayMode(next: boolean): void {
    isPlay.value = next
    if (import.meta.client) {
      try {
        if (next) localStorage.setItem(PLAY_MODE_STORAGE_KEY, '1')
        else localStorage.removeItem(PLAY_MODE_STORAGE_KEY)
      } catch {
        /* storage unavailable */
      }
    }
  }

  return { isPlay, setPlayMode }
}
