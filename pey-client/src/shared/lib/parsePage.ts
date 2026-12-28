// The URL can contain anything (?page=abc, ?page=-1); fall back to page 1 instead of asking the
// API for a page that can't exist.
export function parsePage(value: string | null) {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 ? page : 1
}
