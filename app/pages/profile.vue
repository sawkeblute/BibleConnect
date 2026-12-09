<script setup lang="ts">
definePageMeta({ title: 'Profile' })
useSeoMeta({ title: 'Profile', description: 'View and update your BibleConnect personal information.' })

const { user, checked, refresh, logout, updateProfile } = useAuth()
const { initialize: initializePersonalData } = usePersonalData()
const editingName = ref(false)
const displayName = ref('')
const savingName = ref(false)
const signingOut = ref(false)
const securityOpen = ref(false)
const changingPassword = ref(false)
const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const passwordError = ref('')
const visiblePasswords = reactive({ current: false, next: false, confirm: false })
const message = ref('')
const errorMessage = ref('')
const initial = computed(() => user.value?.name?.charAt(0).toUpperCase() || 'G')

watch(user, (current) => {
  if (!editingName.value) displayName.value = current?.name ?? ''
}, { immediate: true })

function cancelEdit() {
  editingName.value = false
  displayName.value = user.value?.name ?? ''
  errorMessage.value = ''
}

async function saveName() {
  errorMessage.value = ''
  message.value = ''
  savingName.value = true
  try {
    await updateProfile(displayName.value)
    editingName.value = false
    message.value = 'Your name has been updated.'
  } catch (error: any) {
    errorMessage.value = error?.data?.statusMessage || error?.statusMessage || 'Could not save your name. Please try again.'
  } finally {
    savingName.value = false
  }
}

function closeSecurity() {
  securityOpen.value = false
  currentPassword.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
  passwordError.value = ''
  visiblePasswords.current = false
  visiblePasswords.next = false
  visiblePasswords.confirm = false
}

async function changePassword() {
  passwordError.value = ''
  message.value = ''
  if (newPassword.value !== confirmPassword.value) {
    passwordError.value = 'The new passwords do not match.'
    return
  }
  changingPassword.value = true
  try {
    await $fetch('/api/auth/change-password', {
      method: 'POST',
      body: { currentPassword: currentPassword.value, newPassword: newPassword.value }
    })
    closeSecurity()
    message.value = 'Your password was changed. Other sessions were signed out.'
  } catch (error: any) {
    passwordError.value = error?.data?.statusMessage || error?.statusMessage || 'Could not change your password. Please try again.'
  } finally {
    changingPassword.value = false
  }
}

async function signOut() {
  errorMessage.value = ''
  message.value = ''
  signingOut.value = true
  try {
    await logout()
    closeSecurity()
    initializePersonalData()
    message.value = 'You have signed out.'
  } catch (error: any) {
    errorMessage.value = error?.data?.statusMessage || error?.statusMessage || 'Could not sign out. Please try again.'
  } finally {
    signingOut.value = false
  }
}

onMounted(async () => {
  if (!checked.value) await refresh()
})
</script>

<template>
  <div class="profile-page page-wrap">
    <header class="profile-heading">
      <span class="eyebrow">Your account</span>
      <h1>Personal <em>information.</em></h1>
      <p>View your details and choose how your name appears in BibleConnect.</p>
    </header>

    <section class="profile-hero" aria-label="Profile summary">
      <div class="hero-avatar" aria-hidden="true">{{ initial }}</div>
      <div class="hero-copy">
        <span class="status-label"><span class="status-dot" />{{ user ? 'SIGNED IN' : 'GUEST' }}</span>
        <h2>{{ user?.name || 'Guest reader' }}</h2>
        <p>{{ user?.email || 'You are using BibleConnect without an account.' }}</p>
      </div>
    </section>


    <p v-if="message" class="profile-message success" role="status">{{ message }}</p>
    <p v-if="errorMessage" class="profile-message error" role="alert">{{ errorMessage }}</p>

    <section class="profile-card" aria-labelledby="information-title">
      <div class="card-heading">
        <span class="card-icon"><AppIcon name="user" /></span>
        <div><h2 id="information-title">Personal details</h2><p>{{ user ? 'Your account information' : 'Sign in to see and manage your details' }}</p></div>
      </div>

      <template v-if="user">
        <div class="detail-row">
          <div><span class="detail-label">Display name</span><strong>{{ user.name }}</strong></div>
          <button v-if="!editingName" class="text-action" type="button" @click="editingName = true">Edit name</button>
        </div>
        <form v-if="editingName" class="name-form" @submit.prevent="saveName">
          <label for="profile-name">New display name</label>
          <input id="profile-name" v-model="displayName" autocomplete="name" minlength="2" maxlength="60" required>
          <div class="form-actions"><button type="button" class="quiet-button" @click="cancelEdit">Cancel</button><button type="submit" class="save-button" :disabled="savingName">{{ savingName ? 'Saving…' : 'Save changes' }}</button></div>
        </form>
        <div class="detail-row last"><div><span class="detail-label">Email address</span><strong>{{ user.email }}</strong></div></div>
      </template>
      <div v-else class="guest-details">
        <p>You can read the Bible as a guest. Create an account only if you want a personal profile.</p>
        <NuxtLink class="account-link" to="/account">Sign in or create an account <span aria-hidden="true">→</span></NuxtLink>
      </div>
    </section>

    <section v-if="user" class="profile-card security-card" aria-labelledby="security-title">
      <div class="security-top">
        <div class="card-heading">
          <span class="card-icon"><AppIcon name="lock" /></span>
          <div><h2 id="security-title">Password & security</h2><p>Update the password for your account.</p></div>
        </div>
        <button type="button" class="text-action security-action" :aria-expanded="securityOpen" aria-controls="password-form" @click="securityOpen ? closeSecurity() : securityOpen = true">{{ securityOpen ? 'Cancel' : 'Change password' }}</button>
      </div>
      <form v-if="securityOpen" id="password-form" class="password-form" @submit.prevent="changePassword">
        <div class="password-field"><label for="current-password">Current password</label><div class="password-input"><input id="current-password" v-model="currentPassword" :type="visiblePasswords.current ? 'text' : 'password'" autocomplete="current-password" required><button type="button" :aria-label="visiblePasswords.current ? 'Hide current password' : 'Show current password'" :aria-pressed="visiblePasswords.current" @click="visiblePasswords.current = !visiblePasswords.current"><AppIcon :name="visiblePasswords.current ? 'eye-off' : 'eye'" /></button></div></div>
        <div class="password-field"><label for="new-password">New password</label><div class="password-input"><input id="new-password" v-model="newPassword" :type="visiblePasswords.next ? 'text' : 'password'" autocomplete="new-password" minlength="10" maxlength="128" required><button type="button" :aria-label="visiblePasswords.next ? 'Hide new password' : 'Show new password'" :aria-pressed="visiblePasswords.next" @click="visiblePasswords.next = !visiblePasswords.next"><AppIcon :name="visiblePasswords.next ? 'eye-off' : 'eye'" /></button></div></div>
        <div class="password-field"><label for="confirm-password">Confirm new password</label><div class="password-input"><input id="confirm-password" v-model="confirmPassword" :type="visiblePasswords.confirm ? 'text' : 'password'" autocomplete="new-password" minlength="10" maxlength="128" required><button type="button" :aria-label="visiblePasswords.confirm ? 'Hide confirmation password' : 'Show confirmation password'" :aria-pressed="visiblePasswords.confirm" @click="visiblePasswords.confirm = !visiblePasswords.confirm"><AppIcon :name="visiblePasswords.confirm ? 'eye-off' : 'eye'" /></button></div></div>
        <p class="password-hint">Use at least 10 characters. Changing your password signs out other devices.</p>
        <p v-if="passwordError" class="password-error" role="alert">{{ passwordError }}</p>
        <button type="submit" class="password-submit" :disabled="changingPassword">{{ changingPassword ? 'Updating password…' : 'Update password' }}</button>
      </form>
    </section>


    <div v-if="user" class="session-row">
      <span>Signed in as {{ user.email }}</span>
      <button type="button" class="sign-out-button" :disabled="signingOut" @click="signOut"><AppIcon name="logout" />{{ signingOut ? 'Signing out…' : 'Sign out' }}</button>
    </div>
  </div>
</template>

<style scoped>
.profile-page { width: min(860px, calc(100% - 92px)); padding-block: clamp(36px, 5vw, 68px) 76px; }
.profile-heading { margin-bottom: 26px; }
.profile-heading h1 { margin: 11px 0 8px; font-size: clamp(39px, 4.4vw, 58px); }
.profile-heading p { margin: 0; color: var(--muted); font-size: 16px; }
.profile-hero { position: relative; min-height: 176px; display: flex; align-items: center; gap: 24px; overflow: hidden; padding: clamp(24px, 4vw, 38px); border: 1px solid var(--line); border-radius: 22px; background: linear-gradient(110deg, var(--surface), color-mix(in srgb, var(--accent) 10%, var(--surface-2))); box-shadow: 0 14px 38px rgb(0 0 0 / .08); }
.profile-hero::after { position: absolute; right: -86px; top: -140px; width: 290px; height: 290px; border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent); border-radius: 50%; box-shadow: 0 0 0 48px color-mix(in srgb, var(--accent) 5%, transparent); content: ''; pointer-events: none; }
.hero-avatar { z-index: 1; width: 86px; height: 86px; display: grid; flex: 0 0 auto; place-items: center; border: 3px solid var(--surface); border-radius: 24px; background: #dfe5eb; color: #111217; box-shadow: 0 10px 25px rgb(0 0 0 / .13); font: 600 40px/1 var(--serif); }
.hero-copy { z-index: 1; min-width: 0; }
.status-label { display: inline-flex; align-items: center; gap: 8px; color: var(--accent-bright); font-size: 11px; font-weight: 700; letter-spacing: .14em; }
.status-dot { width: 8px; height: 8px; flex: 0 0 auto; border-radius: 50%; background: var(--accent); }
.hero-copy h2 { margin: 9px 0 3px; font: 500 clamp(27px, 3vw, 38px)/1.16 var(--serif); overflow-wrap: anywhere; }
.hero-copy p { margin: 0; color: var(--muted); overflow-wrap: anywhere; }
.profile-card { margin-top: 18px; padding: clamp(24px, 3.4vw, 36px); border: 1px solid var(--line); border-radius: 20px; background: var(--surface); }
.card-heading { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
.card-icon { width: 46px; height: 46px; display: grid; flex: 0 0 auto; place-items: center; border-radius: 13px; background: var(--accent-soft); color: var(--accent-bright); font-size: 22px; }
.card-heading h2 { margin: 0 0 2px; font: 500 24px/1.2 var(--serif); }
.card-heading p { margin: 0; color: var(--muted); font-size: 14px; }
.detail-row { min-height: 76px; display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 12px 0; border-bottom: 1px solid var(--line); }
.detail-row.last { border-bottom: 0; padding-bottom: 0; }
.detail-label { display: block; margin-bottom: 4px; color: var(--muted); font-size: 13px; }
.detail-row strong { font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }
.text-action { flex: 0 0 auto; padding: 9px 12px; border: 0; border-radius: 9px; background: var(--accent-soft); color: var(--accent-bright); font-size: 13px; font-weight: 700; }
.text-action:hover { background: color-mix(in srgb, var(--accent) 20%, var(--surface)); }
.name-form { display: grid; gap: 9px; padding: 17px; border-bottom: 1px solid var(--line); border-radius: 10px; background: var(--surface-2); }
.name-form label { font-size: 13px; font-weight: 700; }
.name-form input { width: 100%; min-height: 44px; padding: 0 12px; border: 1px solid var(--line); border-radius: 9px; background: var(--surface); color: var(--text); }
.form-actions { display: flex; justify-content: flex-end; gap: 8px; }
.form-actions button { min-height: 38px; padding: 0 13px; border-radius: 8px; font-size: 13px; font-weight: 700; }
.quiet-button { border: 1px solid var(--line); background: var(--surface); color: var(--text); }
.save-button { border: 1px solid var(--accent); background: var(--accent); color: #fff; }
.save-button:disabled, .sign-out-button:disabled { opacity: .6; cursor: wait; }
.guest-details p { margin: 0 0 19px; color: var(--muted); line-height: 1.6; }
.account-link { min-height: 46px; display: inline-flex; align-items: center; gap: 11px; padding: 0 16px; border: 1px solid var(--accent); border-radius: 10px; background: var(--accent); color: #fff; font-size: 14px; font-weight: 700; }
.account-link:hover { transform: translateY(-2px); box-shadow: 0 10px 22px color-mix(in srgb, var(--accent) 20%, transparent); }
.security-card { margin-top: 18px; }
.security-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.security-top .card-heading { margin-bottom: 0; }
.security-action { white-space: nowrap; }
.password-form { display: grid; gap: 16px; margin-top: 24px; padding-top: 22px; border-top: 1px solid var(--line); }
.password-field { display: grid; gap: 7px; }
.password-field label { font-size: 14px; font-weight: 700; }
.password-input { position: relative; }
.password-input input { width: 100%; min-height: 48px; padding: 0 56px 0 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface-2); color: var(--text); }
.password-input input:focus { border-color: var(--accent); outline: 2px solid color-mix(in srgb, var(--accent) 22%, transparent); }
.password-input button { position: absolute; right: 5px; top: 50%; width: 40px; height: 40px; display: grid; place-items: center; transform: translateY(-50%); border: 0; border-radius: 8px; background: transparent; color: var(--muted); font-size: 20px; }
.password-input button:hover { background: var(--surface-3); color: var(--text); }
.password-hint { margin: -2px 0 0; color: var(--muted); font-size: 13px; }
.password-error { margin: 0; padding: 10px 12px; border-radius: 9px; background: var(--accent-soft); color: var(--accent-bright); font-size: 14px; }
.password-submit { min-height: 46px; justify-self: start; padding: 0 17px; border: 1px solid var(--accent); border-radius: 10px; background: var(--accent); color: #fff; font-weight: 700; }
.password-submit:disabled { opacity: .6; cursor: wait; }
.session-row { display: flex; align-items: center; justify-content: space-between; gap: 15px; margin-top: 18px; padding: 0 5px; }
.session-row > span { color: var(--muted); font-size: 13px; overflow-wrap: anywhere; }
.sign-out-button { min-height: 44px; display: inline-flex; flex: 0 0 auto; align-items: center; gap: 9px; padding: 0 15px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); color: var(--text); font-weight: 700; }
.sign-out-button:hover { border-color: var(--accent); color: var(--accent-bright); }
.sign-out-button :deep(svg) { font-size: 19px; }
.profile-message { margin: 15px 0 -3px; padding: 12px 15px; border-radius: 10px; font-size: 14px; }
.profile-message.success { border: 1px solid color-mix(in srgb, #2e9e62 30%, var(--line)); background: color-mix(in srgb, #2e9e62 10%, var(--surface)); color: var(--text); }
.profile-message.error { border: 1px solid color-mix(in srgb, var(--accent) 30%, var(--line)); background: var(--accent-soft); color: var(--accent-bright); }
@media (max-width: 850px) { .profile-page { width: calc(100% - 48px); } }
@media (max-width: 580px) { .profile-page { width: calc(100% - 28px); padding-top: 26px; }.profile-heading h1 { font-size: 38px; }.profile-heading p { font-size: 14px; }.profile-hero { min-height: 140px; gap: 14px; padding: 20px; border-radius: 17px; }.hero-avatar { width: 62px; height: 62px; border-radius: 18px; font-size: 30px; }.hero-copy h2 { font-size: 27px; }.hero-copy p { font-size: 13px; }.profile-card { padding: 20px; border-radius: 17px; }.security-top { align-items: flex-start; flex-direction: column; }.security-action, .password-submit { width: 100%; }.session-row { align-items: flex-start; flex-direction: column; }.sign-out-button { width: 100%; justify-content: center; } }
@media (max-width: 370px) { .profile-page { width: calc(100% - 20px); }.profile-hero { padding: 16px; }.card-heading { align-items: flex-start; }.detail-row { align-items: flex-start; flex-direction: column; gap: 5px; } }
</style>
