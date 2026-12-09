export const translations = [
  { id: 'webp', code: 'WEBP', name: 'World English Bible', source: 'https://ebible.org/details.php?id=engwebp' },
  { id: 'bsb', code: 'BSB', name: 'Berean Standard Bible', source: 'https://berean.bible/licensing.htm' },
  { id: 'asv', code: 'ASV', name: 'American Standard Version', source: 'https://ebible.org/eng-asv/' },
] as const
export type TranslationId = typeof translations[number]['id']
export function validTranslation(value: unknown): value is TranslationId {
  return translations.some(translation => translation.id === value)
}
export const translationOptions = translations.map(item => ({ value: item.id, label: `${item.code} · ${item.name}` }))
