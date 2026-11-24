export const useTheme = () => {
  const isLight = useState('is-light-theme', () => false)

  const applyTheme = () => {
    if (import.meta.client) {
      document.documentElement.classList.toggle('light', isLight.value)
      localStorage.setItem('bibleconnect-theme', isLight.value ? 'light' : 'dark')
    }
  }

  const initializeTheme = () => {
    if (import.meta.client) {
      isLight.value = localStorage.getItem('bibleconnect-theme') === 'light'
      applyTheme()
    }
  }

  const toggleTheme = () => {
    isLight.value = !isLight.value
    applyTheme()
  }

  return { isLight, initializeTheme, toggleTheme }
}
