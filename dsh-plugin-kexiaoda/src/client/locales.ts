export const zh = {
  productName: '课小搭',
  mark: '搭',
  headline: '课小搭',
  badge: '教育版',
} as const

export type KexiaodaLocaleKey = keyof typeof zh

export const en: Record<KexiaodaLocaleKey, string> = {
  productName: 'KeXiaoDa',
  mark: 'K',
  headline: 'KeXiaoDa',
  badge: 'Education',
}
