// <input type="datetime-local"> works with local time in the form "2026-12-31T18:30".
// toISOString() would give UTC (3 hours behind in Türkiye), so shift by the difference first.
export function toDateTimeInput(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
}
