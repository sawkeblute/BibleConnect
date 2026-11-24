<script setup lang="ts">
import type { PersonalData } from '~/composables/usePersonalData'

definePageMeta({ title: 'Account' })
useSeoMeta({ title: 'Account', description: 'Optional BibleConnect account for securely syncing your reading progress.' })

const mode = ref<'login' | 'register'>('login')
const name = ref('')
const email = ref('')
const password = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const submitting = ref(false)
const { user, checked, refresh, login, register, logout } = useAuth()
const { data, initialize, replaceData, clearData, syncNow } = usePersonalData()

const mergePersonalData = (local: PersonalData, remote: PersonalData): PersonalData => {
  const unique = <T>(items: T[], key: (item: T) => string) => [...new Map(items.map(item => [key(item), item])).values()]
  const planIds = new Set([...Object.keys(local.planProgress), ...Object.keys(remote.planProgress)])
  return {
    savedVerses: unique([...local.savedVerses, ...remote.savedVerses], item => item.key),
    notes: unique([...local.notes, ...remote.notes], item => item.id),
    quizAttempts: unique([...local.quizAttempts, ...remote.quizAttempts], item => item.id),
    planProgress: Object.fromEntries([...planIds].map(id => [id, [...new Set([...(local.planProgress[id] ?? []), ...(remote.planProgress[id] ?? [])])]])),
    readingActivity: unique([...local.readingActivity, ...remote.readingActivity], item => item.id)
  }
}

const adoptAccountData = async () => {
  const response = await $fetch<{ data: PersonalData }>('/api/user-data')
  replaceData(mergePersonalData(data.value, response.data))
  await syncNow()
}

const submit = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  submitting.value = true
  try {
    if (mode.value === 'register') await register(name.value, email.value, password.value)
    else await login(email.value, password.value)
    await adoptAccountData()
    password.value = ''
    successMessage.value = 'Your local progress is now securely synced to this account.'
  } catch (error: any) {
    errorMessage.value = error?.data?.statusMessage || error?.statusMessage || 'Something went wrong. Please try again.'
  } finally {
    submitting.value = false
  }
}

const signOut = async () => {
  await logout()
  clearData()
  successMessage.value = 'Signed out. Your reading tools still work on this device.'
}

onMounted(async () => {
  initialize()
  if (!checked.value) await refresh()
})
</script>

<template>
  <main class="account-page page-pad">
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
      <template v-if="user">
        <span class="account-mark" aria-hidden="true">✓</span>
        <p class="eyebrow">Your BibleConnect account</p>
        <h2>Welcome, {{ user.name }}.</h2>
        <p class="muted">{{ user.email }}</p>
        <div class="signed-panel"><span>Sync is active</span><strong>Your personal study data is backed up.</strong></div>
        <NuxtLink class="primary-link" to="/read">Continue reading <span>→</span></NuxtLink>
        <button class="sign-out" type="button" @click="signOut"><span aria-hidden="true">↪</span> Sign out</button>
      </template>

      <template v-else>
        <p class="eyebrow">Your personal space</p>
        <h2>{{ mode === 'login' ? 'Welcome back.' : 'Create your account.' }}</h2>
        <p class="muted">{{ mode === 'login' ? 'Sign in to sync your reading journey.' : 'Your Bible access will always remain free and public.' }}</p>
        <form @submit.prevent="submit">
          <label v-if="mode === 'register'">Name<input v-model="name" required minlength="2" maxlength="60" autocomplete="name"></label>
          <label>Email address<input v-model="email" required type="email" autocomplete="email"></label>
          <label>Password<input v-model="password" required type="password" minlength="10" maxlength="128" :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"></label>
          <button class="submit-button" type="submit" :disabled="submitting">{{ submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account' }} <span>→</span></button>
          <p v-if="errorMessage" class="form-message error" role="alert">{{ errorMessage }}</p>
        </form>
        <button class="mode-switch" type="button" @click="mode = mode === 'login' ? 'register' : 'login'; errorMessage = ''">{{ mode === 'login' ? 'New to BibleConnect? Create an account' : 'Already have an account? Sign in' }}</button>
      </template>
      <p v-if="successMessage" class="form-message success" role="status">{{ successMessage }}</p>
      <p class="privacy">Private by design · Passwords are never stored as plain text</p>
    </section>
  </main>
</template>

<style scoped>
.account-page { min-height: calc(100vh - 68px); display: grid; grid-template-columns: minmax(0, 1fr) minmax(360px, 520px); align-items: center; gap: clamp(48px, 9vw, 140px); overflow: hidden; padding: clamp(42px, 6vw, 90px); background: radial-gradient(circle at 10% 45%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 34%), radial-gradient(circle at 92% 70%, color-mix(in srgb, var(--text) 8%, transparent), transparent 26%); }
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
.submit-button, .primary-link { min-height: 56px; display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 4px; border: 0; border-radius: 11px; background: var(--accent); color: white; font-weight: 700; box-shadow: 0 14px 30px color-mix(in srgb, var(--accent) 27%, transparent); }
.submit-button:hover, .primary-link:hover { transform: translateY(-2px); }.submit-button:disabled { opacity: .6; }
.mode-switch, .sign-out { width: 100%; margin-top: 20px; border: 0; background: transparent; color: var(--muted); font-size: 15px; }.mode-switch:hover, .sign-out:hover { color: var(--accent); }
.form-message { margin: 15px 0 0; padding: 10px 12px; border-radius: 8px; font-size: 15px; line-height: 1.5; }.error { background: color-mix(in srgb, var(--accent) 10%, transparent); color: var(--accent); }.success { background: color-mix(in srgb, #2e9e62 12%, transparent); color: #2e9e62; }
.privacy { margin: 28px 0 0; padding-top: 20px; border-top: 1px solid var(--line); color: var(--muted); font-size: 13px; letter-spacing: .08em; text-align: center; text-transform: uppercase; }
.signed-panel { display: grid; gap: 6px; margin: 28px 0; padding: 18px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface-2); }.signed-panel span { color: #2e9e62; font-size: 14px; font-weight: 700; text-transform: uppercase; }.signed-panel strong { font-size: 15px; }
@media (min-width: 951px) { .account-page { height: calc(100dvh - 68px); min-height: 0; } }
@media (max-width: 950px) {
  .account-page { grid-template-columns: 1fr; justify-items: center; gap: 34px; overflow: visible; padding: 42px clamp(24px, 7vw, 68px) 64px; }
  .account-intro, .account-card { width: min(100%, 680px); }
  .account-intro h1 { margin: 18px 0 16px; font-size: clamp(48px, 8vw, 62px); }
  .account-intro > p { line-height: 1.65; }
  .benefits { margin-top: 22px; }
  .account-card { width: min(100%, 620px); }
}
@media (max-width: 580px) {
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
  .privacy { margin-top: 18px; padding-top: 14px; font-size: 10px; letter-spacing: .04em; }
  .orb { transform: scale(.68); transform-origin: top right; }
}
@media (max-width: 370px) { .account-page { padding-inline: 8px; }.mobile-account-title h1 { font-size: 34px; }.account-card { padding-inline: 15px; }.mode-switch { line-height: 1.45; } }
@media (min-width: 951px) and (max-height: 760px) { .account-page { gap: 48px; padding: 32px 48px; }.account-intro h1 { margin-block: 18px; font-size: 54px; }.benefits { margin-top: 22px; }.account-card { padding: 32px 38px; } }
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
  .privacy { margin-top: 14px; padding-top: 12px; font-size: 10px; }
}
</style>
