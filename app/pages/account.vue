<script setup lang="ts">
import type { PersonalData } from '~/composables/usePersonalData'

definePageMeta({ title: 'Account' })
useSeoMeta({ title: 'Account', description: 'Optional BibleConnect account for securely syncing your reading progress.' })

const mode = ref<'login' | 'register'>('login')
const name = ref('')
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const importGuestProgress = ref(false)
const errorMessage = ref('')
const submitting = ref(false)
const { isLight, initializeTheme, toggleTheme } = useTheme()
const { user, checked, refresh, login, register } = useAuth()
const { data, initialize, replaceData, syncNow } = usePersonalData()
const hasGuestProgress = computed(() => data.value.quizAttempts.length > 0 || data.value.savedVerses.length > 0 || data.value.notes.length > 0 || data.value.readingActivity.length > 0 || data.value.scheduledReadings.length > 0 || Object.values(data.value.planProgress).some(days => days.length > 0))

const mergePersonalData = (local: PersonalData, remote: PersonalData): PersonalData => {
  const unique = <T>(items: T[], key: (item: T) => string) => [...new Map(items.map(item => [key(item), item])).values()]
  const planIds = new Set([...Object.keys(local.planProgress), ...Object.keys(remote.planProgress)])
  return {
    savedVerses: unique([...local.savedVerses, ...remote.savedVerses], item => item.key),
    notes: unique([...local.notes, ...remote.notes], item => item.id),
    quizAttempts: unique([...local.quizAttempts, ...remote.quizAttempts], item => item.id),
    planProgress: Object.fromEntries([...planIds].map(id => [id, [...new Set([...(local.planProgress[id] ?? []), ...(remote.planProgress[id] ?? [])])]])),
    readingActivity: unique([...local.readingActivity, ...remote.readingActivity], item => item.id),
    scheduledReadings: unique([...(local.scheduledReadings ?? []), ...(remote.scheduledReadings ?? [])], item => item.id)
  }
}

const adoptAccountData = async (guestData: PersonalData) => {
  initialize()
  const response = await $fetch<{ data: PersonalData }>('/api/user-data')
  const accountData = mergePersonalData(data.value, response.data)
  replaceData(importGuestProgress.value ? mergePersonalData(accountData, guestData) : accountData)
  await syncNow()
}

const submit = async () => {
  errorMessage.value = ''
  submitting.value = true
  try {
    const guestData = data.value
    if (mode.value === 'register') await register(name.value, email.value, password.value)
    else await login(email.value, password.value)
    await adoptAccountData(guestData)
    password.value = ''
    showPassword.value = false
    await navigateTo('/profile')
  } catch (error: any) {
    errorMessage.value = error?.data?.statusMessage || error?.statusMessage || 'Something went wrong. Please try again.'
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  initializeTheme()
  initialize()
  if (!checked.value) await refresh()
  if (user.value) await navigateTo('/profile', { replace: true })
})

watch([checked, user], ([ready, current]) => {
  if (import.meta.client && ready && current && !submitting.value) navigateTo('/profile', { replace: true })
})
</script>

<template>
  <main class="account-page page-pad">
    <button class="account-theme-toggle" type="button" :aria-label="isLight ? 'Switch to dark mode' : 'Switch to light mode'" @click="toggleTheme">
      <AppIcon :name="isLight ? 'moon' : 'sun'" />
    </button>
    <section class="account-intro">
      <span class="eyebrow">Optional account</span>
      <h1>Scripture is open<br><em>to everyone.</em></h1>
      <p>You never need an account to read the Bible, search Scripture, explore the timeline, or take a quiz. Sign in only when you want your personal progress available across devices.</p>
      <div class="benefits"><span>✓ Synced saved verses</span><span>✓ Private notes</span><span>✓ Study and quiz history</span></div>
    </section>

    <header v-if="!user" class="mobile-account-title">
      <span>{{ mode === 'login' ? 'Welcome back' : 'Join BibleConnect' }}</span>
      <h1>{{ mode === 'login' ? 'Continue your' : 'Begin your' }} <em>journey.</em></h1>
    </header>

    <section class="account-card">
      <div class="orb" aria-hidden="true" />
      <template v-if="!user">
        <p class="eyebrow">Your personal space</p>
        <h2>{{ mode === 'login' ? 'Welcome back.' : 'Create your account.' }}</h2>
        <p class="muted">{{ mode === 'login' ? 'Sign in to sync your reading journey.' : 'Your Bible access will always remain free and public.' }}</p>
        <form @submit.prevent="submit">
          <label v-if="mode === 'register'">Name<input v-model="name" required minlength="2" maxlength="60" autocomplete="name"></label>
          <label>Email address<input v-model="email" required type="email" autocomplete="email"></label>
          <div class="password-field">
            <label for="account-password">Password</label>
            <div class="password-input-wrap">
              <input id="account-password" v-model="password" required :type="showPassword ? 'text' : 'password'" minlength="10" maxlength="128" :autocomplete="mode === 'login' ? 'current-password' : 'new-password'">
              <button type="button" class="password-toggle" :aria-label="showPassword ? 'Hide password' : 'Show password'" :aria-pressed="showPassword" @click="showPassword = !showPassword"><AppIcon :name="showPassword ? 'eye-off' : 'eye'" /></button>
            </div>
          </div>
          <label v-if="hasGuestProgress" class="import-option"><input v-model="importGuestProgress" type="checkbox"><span><strong>Import my guest progress</strong><small>Bring quiz results, notes, and saved activity from this device into this account.</small></span></label>
          <button class="submit-button" type="submit" :disabled="submitting">{{ submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account' }} <span>→</span></button>
          <p v-if="errorMessage" class="form-message error" role="alert">{{ errorMessage }}</p>
        </form>
        <button class="mode-switch" type="button" @click="mode = mode === 'login' ? 'register' : 'login'; showPassword = false; errorMessage = ''">{{ mode === 'login' ? 'New to BibleConnect? Create an account' : 'Already have an account? Sign in' }}</button>
        <div class="guest-choice" aria-label="Continue without an account">
          <span>OR READ WITHOUT AN ACCOUNT</span>
          <NuxtLink class="guest-link" to="/read">Continue as guest <span aria-hidden="true">→</span></NuxtLink>
        </div>
      </template>
      <p class="privacy">Private by design · Passwords are never stored as plain text</p>
    </section>
  </main>
</template>

<style scoped>
.account-page { position: relative; min-height: 100vh; display: grid; grid-template-columns: minmax(0, 1fr) minmax(360px, 520px); align-items: center; gap: clamp(48px, 9vw, 140px); overflow: hidden; padding: clamp(42px, 6vw, 90px); background: radial-gradient(circle at 10% 45%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 34%), radial-gradient(circle at 92% 70%, color-mix(in srgb, var(--text) 8%, transparent), transparent 26%); }
.account-theme-toggle { position: absolute; z-index: 2; top: 20px; right: 24px; width: 42px; height: 42px; display: grid; place-items: center; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); color: var(--text); box-shadow: 0 8px 24px rgb(0 0 0 / .08); }
.account-theme-toggle:hover { border-color: var(--accent); background: var(--accent-soft); }
.account-theme-toggle :deep(svg) { width: 20px; height: 20px; }
.mobile-account-title { display: none; }
.account-intro { max-width: 650px; }.eyebrow { color: var(--muted); font-size: 14px; font-weight: 700; letter-spacing: .2em; text-transform: uppercase; }
h1 { margin: 28px 0 24px; font: 500 clamp(48px, 6vw, 88px)/.94 'Playfair Display', serif; letter-spacing: -.04em; } h1 em { color: var(--accent); }
.account-intro > p { max-width: 590px; color: var(--muted); font-size: clamp(15px, 1.4vw, 18px); line-height: 1.75; }
.benefits { display: flex; flex-wrap: wrap; gap: 12px 24px; margin-top: 35px; color: var(--text); font-size: 15px; }
.account-card { position: relative; padding: clamp(32px, 4.5vw, 64px); overflow: hidden; border: 1px solid color-mix(in srgb, var(--text) 14%, transparent); border-radius: 30px; background: color-mix(in srgb, var(--surface) 82%, transparent); box-shadow: 0 30px 80px color-mix(in srgb, #000 22%, transparent), inset 0 1px 0 color-mix(in srgb, #fff 55%, transparent); backdrop-filter: blur(24px); }
.orb { position: absolute; width: 160px; height: 160px; top: -90px; right: -65px; border-radius: 50%; background: linear-gradient(145deg, var(--accent), color-mix(in srgb, var(--accent) 35%, var(--text))); box-shadow: -20px 24px 50px color-mix(in srgb, var(--accent) 30%, transparent); }
.account-mark { width: 50px; height: 50px; display: grid; place-items: center; margin-bottom: 34px; border: 1px solid color-mix(in srgb, var(--accent) 35%, var(--line)); border-radius: 15px; color: var(--accent); background: color-mix(in srgb, var(--accent) 8%, var(--surface)); }
h2 { margin: 18px 0 8px; font: 500 clamp(30px, 3vw, 43px)/1.05 'Playfair Display', serif; }.muted { margin: 0 0 30px; color: var(--muted); font-size: 15px; }
form { display: grid; gap: 18px; } label { display: grid; gap: 8px; color: var(--text); font-size: 15px; font-weight: 700; }
input { width: 100%; min-height: 54px; padding: 0 16px; border: 1px solid var(--line); border-radius: 11px; outline: 0; background: color-mix(in srgb, var(--surface-2) 84%, transparent); color: var(--text); font: inherit; font-weight: 500; }
input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 13%, transparent); }
.password-field { display: grid; gap: 8px; }
.password-input-wrap { position: relative; }
.password-input-wrap input { padding-right: 58px; }
.password-toggle { position: absolute; top: 50%; right: 6px; width: 42px; height: 42px; display: grid; place-items: center; transform: translateY(-50%); border: 0; border-radius: 8px; background: transparent; color: var(--muted); font-size: 20px; }
.password-toggle:hover { background: var(--surface-3); color: var(--text); }
.import-option { display: flex; align-items: flex-start; gap: 11px; padding: 12px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface-2); cursor: pointer; }
.import-option input { width: 18px; min-height: 18px; height: 18px; flex: 0 0 auto; margin: 2px 0 0; padding: 0; accent-color: var(--accent); }
.import-option span { display: grid; gap: 2px; }
.import-option strong { font-size: 13px; }
.import-option small { color: var(--muted); font-size: 11px; font-weight: 500; line-height: 1.4; }
.submit-button, .primary-link { min-height: 56px; display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 4px; border: 0; border-radius: 11px; background: var(--accent); color: white; font-weight: 700; box-shadow: 0 14px 30px color-mix(in srgb, var(--accent) 27%, transparent); }
.submit-button:hover, .primary-link:hover { transform: translateY(-2px); }.submit-button:disabled { opacity: .6; }
.mode-switch, .sign-out { width: 100%; margin-top: 20px; border: 0; background: transparent; color: var(--muted); font-size: 15px; }.mode-switch:hover, .sign-out:hover { color: var(--accent); }
.guest-choice { display: grid; gap: 10px; margin-top: 18px; text-align: center; }
.guest-choice > span { display: flex; align-items: center; gap: 12px; color: var(--muted); font-size: 11px; font-weight: 700; letter-spacing: .1em; white-space: nowrap; }
.guest-choice > span::before, .guest-choice > span::after { height: 1px; flex: 1; background: var(--line); content: ''; }
.guest-link { min-height: 48px; display: flex; align-items: center; justify-content: center; gap: 10px; border: 1px solid var(--line); border-radius: 11px; background: var(--surface-2); color: var(--text); font-weight: 700; text-decoration: none; transition: border-color .18s, background .18s, transform .18s; }
.guest-link:hover, .guest-link:focus-visible { border-color: var(--accent); background: var(--accent-soft); color: var(--text); transform: translateY(-1px); }
.guest-link:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.form-message { margin: 15px 0 0; padding: 10px 12px; border-radius: 8px; font-size: 15px; line-height: 1.5; }.error { background: color-mix(in srgb, var(--accent) 10%, transparent); color: var(--accent); }.success { background: color-mix(in srgb, #2e9e62 12%, transparent); color: #2e9e62; }
.privacy { margin: 28px 0 0; padding-top: 20px; border-top: 1px solid var(--line); color: var(--muted); font-size: 13px; letter-spacing: .08em; text-align: center; text-transform: uppercase; }
.signed-panel { display: grid; gap: 6px; margin: 28px 0; padding: 18px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface-2); }.signed-panel span { color: #2e9e62; font-size: 14px; font-weight: 700; text-transform: uppercase; }.signed-panel strong { font-size: 15px; }
@media (min-width: 951px) { .account-page { height: 100dvh; min-height: 0; } }
@media (max-width: 950px) {
  .account-page { grid-template-columns: 1fr; justify-items: center; gap: 34px; overflow: visible; padding: 42px clamp(24px, 7vw, 68px) 64px; }
  .account-intro, .account-card { width: min(100%, 680px); }
  .account-intro h1 { margin: 18px 0 16px; font-size: clamp(48px, 8vw, 62px); }
  .account-intro > p { line-height: 1.65; }
  .benefits { margin-top: 22px; }
  .account-card { width: min(100%, 620px); }
}
@media (max-width: 580px) {
  .account-theme-toggle { top: 16px; right: 16px; width: 38px; height: 38px; }
  .account-page { min-height: auto; display: block; padding: 18px 12px 28px; }
  .account-intro { display: none; }
  .mobile-account-title { width: min(100%, 520px); display: block; margin: 2px auto 16px; padding: 0 6px; }
  .mobile-account-title > span { display: flex; align-items: center; gap: 9px; color: var(--muted); font-size: 11px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
  .mobile-account-title > span::before { width: 22px; height: 2px; border-radius: 2px; background: var(--accent); content: ''; }
  .mobile-account-title h1 { margin: 8px 0 0; font-size: clamp(36px, 10vw, 48px); line-height: .98; letter-spacing: -.035em; }
  .account-card { width: min(100%, 520px); margin: 0 auto; padding: 22px 18px; border-radius: 17px; }
  .account-card .eyebrow { font-size: 11px; letter-spacing: .14em; }
  .account-card h2 { margin: 12px 0 6px; font-size: 32px; }
  .account-card .muted { margin-bottom: 20px; font-size: 14px; }
  .account-card form { gap: 14px; }
  .account-card label { gap: 6px; font-size: 14px; }
  .account-card input { min-height: 48px; }
  .account-card .submit-button, .account-card .primary-link { min-height: 50px; }
  .mode-switch { margin-top: 15px; font-size: 14px; line-height: 1.45; }
  .guest-choice { margin-top: 14px; }
  .privacy { margin-top: 18px; padding-top: 14px; font-size: 10px; letter-spacing: .04em; }
  .orb { transform: scale(.68); transform-origin: top right; }
}
@media (max-width: 370px) { .account-page { padding-inline: 8px; }.mobile-account-title h1 { font-size: 34px; }.account-card { padding-inline: 15px; }.mode-switch { line-height: 1.45; } }
@media (min-width: 951px) and (max-height: 760px) { .account-page { gap: 48px; padding: 32px 48px; }.account-intro h1 { margin-block: 18px; font-size: 54px; }.benefits { margin-top: 22px; }.account-card { padding: 32px 38px; } }
@media (min-width: 951px) and (max-height: 760px) {
  .account-card { padding: 20px 34px; }
  .account-card h2 { margin: 8px 0 5px; font-size: 32px; }
  .account-card .muted { margin-bottom: 13px; }
  .account-card form { gap: 9px; }
  .account-card input { min-height: 43px; }
  .account-card .submit-button { min-height: 45px; }
  .mode-switch { margin-top: 10px; }
  .guest-choice { margin-top: 10px; gap: 7px; }
  .guest-link { min-height: 42px; }
  .privacy { margin-top: 12px; padding-top: 10px; }
}
@media (min-width: 951px) and (max-height: 650px) {
  .account-page { padding-block: 20px; }
  .account-intro h1 { margin-block: 12px; font-size: 46px; }
  .account-intro > p { line-height: 1.55; }
  .benefits { margin-top: 14px; }
  .account-card { padding: 22px 30px; border-radius: 22px; }
  .account-card h2 { margin-top: 10px; font-size: 32px; }
  .account-card .muted { margin-bottom: 16px; }
  .account-card form { gap: 11px; }
  .account-card input { min-height: 46px; }
  .account-card .submit-button, .account-card .primary-link { min-height: 48px; }
  .mode-switch { margin-top: 12px; }
  .guest-choice { margin-top: 12px; gap: 7px; }
  .guest-link { min-height: 42px; }
  .privacy { margin-top: 14px; padding-top: 12px; font-size: 10px; }
}
</style>
