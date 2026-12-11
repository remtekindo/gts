<script setup lang="ts">
import { fetchSessionState } from '~/utils/server-auth'
import { clearAuth } from '~/utils/storage'

/**
 * Account deletion page — the web link Google Play requires next
 * to the in-app path (Profil → Hapus akun leads here too). A
 * signed-in user confirms and the account + data are deleted via
 * POST /api/profile/delete; a signed-out visitor is told to sign
 * in first, with the email fallback below.
 */
useHead({ title: 'Delete account — GTS (Global Testing System)' })

const { t } = useLocale()

const loaded = ref(false)
const signedIn = ref(false)
const email = ref('')
const confirmed = ref(false)
const deleting = ref(false)
const done = ref(false)
const failed = ref(false)

onMounted(async () => {
  const state = await fetchSessionState()
  signedIn.value = !!state.username
  email.value = state.email ?? ''
  loaded.value = true
})

async function deleteAccount(): Promise<void> {
  if (!confirmed.value || deleting.value) return
  deleting.value = true
  failed.value = false
  try {
    await $fetch('/api/profile/delete', { method: 'POST', body: { confirm: 'DELETE' } })
    clearAuth()
    done.value = true
  } catch {
    failed.value = true
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <main class="max-w-3xl mx-auto px-4 py-10">
    <h1 class="text-2xl font-bold mb-2">{{ t('deleteAccount.title') }}</h1>
    <p class="text-sm text-slate-500 dark:text-slate-400 mb-8">{{ t('deleteAccount.sub') }}</p>

    <div v-if="done" class="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 p-6">
      <h2 class="font-bold text-emerald-800 dark:text-emerald-200">{{ t('deleteAccount.doneTitle') }}</h2>
      <p class="mt-1 text-sm text-emerald-700 dark:text-emerald-300">{{ t('deleteAccount.doneBody') }}</p>
    </div>

    <template v-else>
      <h2 class="text-lg font-semibold mb-2">{{ t('deleteAccount.whatTitle') }}</h2>
      <p class="text-sm text-slate-600 dark:text-slate-300 mb-8">{{ t('deleteAccount.whatBody') }}</p>

      <div v-if="loaded && !signedIn" class="rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
        <p class="text-sm text-slate-600 dark:text-slate-300">{{ t('deleteAccount.signInFirst') }}</p>
        <NuxtLink
          to="/auth"
          class="mt-4 inline-block text-sm font-semibold px-5 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors"
        >
          {{ t('deleteAccount.signInCta') }}
        </NuxtLink>
      </div>

      <div v-else-if="loaded" class="rounded-2xl border border-red-200 dark:border-red-900/60 p-6">
        <p v-if="email" class="text-sm font-medium text-slate-700 dark:text-slate-200 mb-4">{{ email }}</p>
        <label class="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
          <input v-model="confirmed" type="checkbox" class="mt-0.5 h-4 w-4 accent-red-600" />
          <span>{{ t('deleteAccount.confirmLabel') }}</span>
        </label>
        <button
          type="button"
          :disabled="!confirmed || deleting"
          class="mt-5 text-sm font-semibold px-5 py-2.5 rounded-xl bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          @click="deleteAccount"
        >
          {{ deleting ? t('deleteAccount.deleting') : t('deleteAccount.deleteCta') }}
        </button>
        <p v-if="failed" class="mt-4 text-sm text-red-600 dark:text-red-400">{{ t('deleteAccount.errorBody') }}</p>
      </div>

      <p class="mt-8 text-sm text-slate-500 dark:text-slate-400">{{ t('deleteAccount.emailAlt') }}</p>
    </template>
  </main>
</template>
