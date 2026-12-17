import type { SteamGame } from '../types/steam'

export type CurrencyCode = 'USD' | 'MAD' | 'EUR'

// Approximate static conversion rates from USD cents (for local display only)
const RATES: Record<CurrencyCode, number> = {
  USD: 1,
  MAD: 10,
  EUR: 0.92,
}

export function formatUsdCents(cents: number, currency: CurrencyCode = 'USD'): string {
  const usd = cents / 100
  const converted = usd * (RATES[currency] ?? 1)
  if (currency === 'MAD') return `${converted.toFixed(0)} MAD`
  if (currency === 'EUR') return `€${converted.toFixed(2)}`
  return `$${converted.toFixed(2)}`
}

export function formatGamePrice(game: SteamGame, currency: CurrencyCode = 'USD'): string {
  if (game.is_free) return 'Free'
  if (!game.price_overview) return ''
  return formatUsdCents(game.price_overview.final, currency)
}
