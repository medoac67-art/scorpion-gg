import { create } from 'zustand'

/**
 * الإعدادات محفوظة محلياً. لا مفاتيح API — Steam Storefront يعمل بدون مفاتيح.
 * اللسان English فقط.
 */
export const useStore = create<{ locale: 'en' }>()(() => ({
  locale: 'en',
}))
