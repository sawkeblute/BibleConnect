export interface AccountUser {
  id: string
  email: string
  name: string
  role: 'user' | 'admin'
}

export const useAuth = () => {
  const user = useState<AccountUser | null>('account-user', () => null)
  const checked = useState('account-checked', () => false)
  const pending = useState('account-pending', () => false)

  const refresh = async () => {
    if (pending.value) return user.value
    pending.value = true
    try {
      const response = await $fetch<{ user: AccountUser | null }>('/api/auth/me')
      user.value = response.user
      checked.value = true
      return user.value
    } finally {
      pending.value = false
    }
  }

  const login = async (email: string, password: string) => {
    const response = await $fetch<{ user: AccountUser }>('/api/auth/login', { method: 'POST', body: { email, password } })
    user.value = response.user
    checked.value = true
    return response.user
  }

  const register = async (name: string, email: string, password: string) => {
    const response = await $fetch<{ user: AccountUser }>('/api/auth/register', { method: 'POST', body: { name, email, password } })
    user.value = response.user
    checked.value = true
    return response.user
  }

  const logout = async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    checked.value = true
  }

  const updateProfile = async (name: string) => {
    const response = await $fetch<{ user: AccountUser }>('/api/auth/profile', { method: 'PATCH', body: { name } })
    user.value = response.user
    return response.user
  }

  return { user, checked, pending, refresh, login, register, logout, updateProfile }
}
