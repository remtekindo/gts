/**
 * POST /api/profile/delete — permanently delete the signed-in
 * user's account and data (Google Play requires an in-app account
 * deletion path plus a web link; the web link is /delete-account,
 * which calls this same endpoint).
 *
 * Body must be { confirm: 'DELETE' } so an accidental or forged
 * bare POST cannot wipe an account. On success the session cookie
 * is cleared. 401 when not signed in, 400 without the explicit
 * confirmation, 503 when the user store is unavailable.
 */
import { clearSessionCookie, getUserSession } from '../../utils/auth'
import { deleteUserData, getRequestDb } from '../../utils/user-store'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session) {
    throw createError({ statusCode: 401, statusMessage: 'Sign-in required.', data: { code: 'not-signed-in' } })
  }
  const body = await readBody<{ confirm?: unknown }>(event).catch(() => null)
  if (body?.confirm !== 'DELETE') {
    throw createError({ statusCode: 400, statusMessage: 'Explicit confirmation required.', data: { code: 'confirm-required' } })
  }
  const db = getRequestDb(event)
  if (!db) {
    throw createError({ statusCode: 503, statusMessage: 'User store is not available on this server.', data: { code: 'unavailable' } })
  }
  try {
    const { cleared } = await deleteUserData(db, session.sub, session.email)
    clearSessionCookie(event)
    return { ok: true, cleared }
  } catch (e) {
    throw createError({
      statusCode: 503,
      statusMessage: `Account deletion failed: ${(e as Error).message}`,
      data: { code: 'unavailable' }
    })
  }
})
