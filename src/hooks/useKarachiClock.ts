import { useEffect, useState } from 'react'

const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Karachi',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

/** Live local time in Karachi (PKT), refreshed once a minute. */
export function useKarachiClock(): string {
  const [time, setTime] = useState(() => formatter.format(new Date()))

  useEffect(() => {
    const id = window.setInterval(() => setTime(formatter.format(new Date())), 20_000)
    return () => window.clearInterval(id)
  }, [])

  return time
}
