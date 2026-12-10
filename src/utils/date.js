// Local-time ISO date (YYYY-MM-DD). Avoids toISOString(), which is UTC and
// returns "yesterday" for early-morning hours in Philippine time (UTC+8).
export function toIso(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayIso() {
  return toIso(new Date())
}

export function niceDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
}

export function longDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

export function formatTime(hhmm) {
  if (!hhmm) return ''
  const [h, m] = hhmm.split(':').map(Number)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`
}

// ["2026-09-09","2026-09-10","2026-09-14",...] -> "Sep 9–10, 2026 and Sep 14–17, 2026"
export function summarizeDates(isoList = []) {
  const dates = [...new Set(isoList)].sort()
  if (!dates.length) return ''

  const groups = []
  let start = dates[0]
  let end = dates[0]
  for (let i = 1; i < dates.length; i++) {
    const diff = Math.round((new Date(dates[i] + 'T00:00:00') - new Date(end + 'T00:00:00')) / 86400000)
    if (diff === 1) end = dates[i]
    else { groups.push([start, end]); start = end = dates[i] }
  }
  groups.push([start, end])

  const fmt = ([s, e]) => {
    if (s === e) return niceDate(s)
    const a = new Date(s + 'T00:00:00')
    const b = new Date(e + 'T00:00:00')
    if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
      const mon = a.toLocaleDateString([], { month: 'short' })
      return `${mon} ${a.getDate()}–${b.getDate()}, ${a.getFullYear()}`
    }
    return `${niceDate(s)} – ${niceDate(e)}`
  }

  const parts = groups.map(fmt)
  if (parts.length <= 2) return parts.join(' and ')
  return parts.slice(0, -1).join(', ') + ', and ' + parts[parts.length - 1]
}
