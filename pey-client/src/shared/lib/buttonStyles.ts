const base =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2 text-center font-medium ' +
  'whitespace-nowrap disabled:cursor-default disabled:opacity-50 '

// The looks a button can have. Classes and not a component, because half of our "buttons" are links:
// <button className={buttonStyles.primary}> and <Link className={buttonStyles.primary}> look the same.
export const buttonStyles = {
  primary: `${base} border-accent bg-accent text-page hover:border-accent-hover hover:bg-accent-hover`,
  secondary: `${base} border-line bg-panel hover:bg-line`,
  dark: `${base} border-line bg-page hover:bg-line`,
  danger: `${base} border-danger bg-danger-soft text-red-200 hover:bg-danger`,
  success: `${base} border-success bg-success text-page hover:opacity-90`,
}
