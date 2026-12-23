const FESTIVALS = [
  { key: 'christmas', start: '2026-12-22', end: '2027-01-03' },
]

const pad = (n) => String(n).padStart(2, '0')
const toLocalYmd = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const getActiveFestival = (date = new Date()) => {
  const ymd = toLocalYmd(date)
  const festival = FESTIVALS.find(f => ymd >= f.start && ymd <= f.end)
  return festival ? festival.key : null
}
