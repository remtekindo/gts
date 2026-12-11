import { detectPlayMode, PLAY_QUERY_PARAM } from '~/utils/play-mode'

/**
 * Play (consumption-only) mode routing.
 *
 * Runs on the server for the first request too, so `/?play=1`
 * (the TWA start URL) renders without any purchase surface in the
 * SSR HTML. In Play mode the checkout route is unreachable: any
 * navigation to /checkout is redirected to the materials page,
 * which is where already-purchased materials are opened.
 */
export default defineNuxtRouteMiddleware((to) => {
  const { isPlay, setPlayMode } = usePlayMode()
  const raw = to.query[PLAY_QUERY_PARAM]
  const decided = detectPlayMode(typeof raw === 'string' ? raw : null, null, null)
  if (decided !== null && decided !== isPlay.value) setPlayMode(decided)

  if (isPlay.value && to.path === '/checkout') {
    return navigateTo('/materials', { replace: true })
  }
})
