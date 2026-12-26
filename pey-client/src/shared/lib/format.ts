// Created once and reused: building an Intl formatter is slow compared to using it.
const priceFormatter = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })
const dateTimeFormatter = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })

// 1250 -> "₺1.250,00"
export function formatPrice(amount: number) {
  return priceFormatter.format(amount)
}

// The API sends UTC; Date converts it to the visitor's own time zone.
export function formatDateTime(isoDate: string) {
  return dateTimeFormatter.format(new Date(isoDate))
}

// "4 gün 2 saat" when at least a day is left, otherwise "02:18:45".
export function formatRemaining(milliseconds: number) {
  if (milliseconds <= 0) {
    return 'Süre doldu'
  }

  const totalSeconds = Math.floor(milliseconds / 1000)
  const days = Math.floor(totalSeconds / 86_400)
  const hours = Math.floor((totalSeconds % 86_400) / 3600)

  if (days > 0) {
    return hours > 0 ? `${days} gün ${hours} saat` : `${days} gün`
  }

  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':')
}
