import { useEffect, useState } from 'react'

// Returns the current time and re-renders the component every second.
// It reads the clock each time instead of counting down by 1: browsers slow down timers in
// background tabs, so a counter would fall behind, while the clock is always right.
export function useNow() {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)

    // Runs when the component leaves the screen; without it the timer would keep running forever.
    return () => clearInterval(id)
  }, []) // Empty list: start the timer once, not after every render.

  return now
}
