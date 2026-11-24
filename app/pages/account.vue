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
const { data, initialize, replaceData, syncNow } = usePersonalData()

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
.account-page { min-height: calc(100vh - 68px); display: grid; grid-template-columns: minmax(0, 1fr) minmax(360px, 520px); align-items: center; gap: clamp(48px, 9vw, 140px); overflow: hidden; padding: clamp(42px, 6vw, 90px); background: radial-gradient(circle at 10% 45%, color-mix(in srgb, var(--red) 10%, transparent), transparent 34%), radial-gradient(circle at 92% 70%, color-mix(in srgb, var(--text) 8%, transparent), transparent 26%); }
.account-intro { max-width: 650px; }.eyebrow { color: var(--muted); font-size: 14px; font-weight: 700; letter-spacing: .2em; text-transform: uppercase; }
h1 { margin: 28px 0 24px; font: 500 clamp(48px, 6vw, 88px)/.94 'Playfair Display', serif; letter-spacing: -.04em; } h1 em { color: var(--red); }
.account-intro > p { max-width: 590px; color: var(--muted); font-size: clamp(15px, 1.4vw, 18px); line-height: 1.75; }
.benefits { display: flex; flex-wrap: wrap; gap: 12px 24px; margin-top: 35px; color: var(--text); font-size: 15px; }
.account-card { position: relative; padding: clamp(32px, 4.5vw, 64px); overflow: hidden; border: 1px solid color-mix(in srgb, var(--text) 14%, transparent); border-radius: 30px; background: color-mix(in srgb, var(--surface) 82%, transparent); box-shadow: 0 30px 80px color-mix(in srgb, #000 22%, transparent), inset 0 1px 0 color-mix(in srgb, #fff 55%, transparent); backdrop-filter: blur(24px); }
.orb { position: absolute; width: 160px; height: 160px; top: -90px; right: -65px; border-radius: 50%; background: linear-gradient(145deg, var(--red), color-mix(in srgb, var(--red) 35%, var(--text))); box-shadow: -20px 24px 50px color-mix(in srgb, var(--red) 30%, transparent); }
.account-mark { width: 50px; height: 50px; display: grid; place-items: center; margin-bottom: 34px; border: 1px solid color-mix(in srgb, var(--red) 35%, var(--line)); border-radius: 15px; color: var(--red); background: color-mix(in srgb, var(--red) 8%, var(--surface)); }
h2 { margin: 18px 0 8px; font: 500 clamp(30px, 3vw, 43px)/1.05 'Playfair Display', serif; }.muted { margin: 0 0 30px; color: var(--muted); font-size: 15px; }
form { display: grid; gap: 18px; } label { display: grid; gap: 8px; color: var(--text); font-size: 15px; font-weight: 700; }
input { width: 100%; min-height: 54px; padding: 0 16px; border: 1px solid var(--line); border-radius: 11px; outline: 0; background: color-mix(in srgb, var(--surface-2) 84%, transparent); color: var(--text); font: inherit; font-weight: 500; }
input:focus { border-color: var(--red); box-shadow: 0 0 0 3px color-mix(in srgb, var(--red) 13%, transparent); }
.submit-button, .primary-link { min-height: 56px; display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 4px; border: 0; border-radius: 11px; background: var(--red); color: white; font-weight: 700; box-shadow: 0 14px 30px color-mix(in srgb, var(--red) 27%, transparent); }
.submit-button:hover, .primary-link:hover { transform: translateY(-2px); }.submit-button:disabled { opacity: .6; }
.mode-switch, .sign-out { width: 100%; margin-top: 20px; border: 0; background: transparent; color: var(--muted); font-size: 15px; }.mode-switch:hover, .sign-out:hover { color: var(--red); }
.form-message { margin: 15px 0 0; padding: 10px 12px; border-radius: 8px; font-size: 15px; line-height: 1.5; }.error { background: color-mix(in srgb, var(--red) 10%, transparent); color: var(--red); }.success { background: color-mix(in srgb, #2e9e62 12%, transparent); color: #2e9e62; }
.privacy { margin: 28px 0 0; padding-top: 20px; border-top: 1px solid var(--line); color: var(--muted); font-size: 13px; letter-spacing: .08em; text-align: center; text-transform: uppercase; }
.signed-panel { display: grid; gap: 6px; margin: 28px 0; padding: 18px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface-2); }.signed-panel span { color: #2e9e62; font-size: 14px; font-weight: 700; text-transform: uppercase; }.signed-panel strong { font-size: 15px; }
@media (max-width: 950px) { .account-page { grid-template-columns: 1fr; padding-top: 70px; padding-bottom: 70px; }.account-card { width: min(100%, 620px); } }
@media (max-width: 580px) { .account-page { padding: 42px 18px 80px; gap: 42px; }.account-card { border-radius: 20px; }.benefits { display: grid; } }
</style>
