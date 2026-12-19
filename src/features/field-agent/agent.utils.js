import { format, parse } from 'date-fns'

const toMonthDate = (key) => parse(key, 'yyyy-MM', new Date())

export const formatMonth = (key, pattern = 'MMMM yyyy') => format(toMonthDate(key), pattern)

export function buildMonthOptions(months, suffix = '') {
  const total = months.reduce((sum, month) => sum + month.signUps, 0)
  const thisMonth = format(new Date(), 'yyyy-MM')
  const thisYear = thisMonth.slice(0, 4)
  const best = months.filter((month) => month.key.startsWith(thisYear)).sort((a, b) => b.signUps - a.signUps)[0]?.key

  return [
    { value: 'all', label: 'All months', count: `${total}${suffix}` },
    ...months.map((month) => ({
      value: month.key,
      label: formatMonth(month.key, 'MMMM'),
      longLabel: formatMonth(month.key),
      group: month.key.slice(0, 4),
      count: `${month.signUps}${suffix}`,
      badge: month.key === best ? 'Best' : month.key === thisMonth ? 'So far' : null,
    })),
  ]
}

export function maskPhone(dialCode, phone) {
  return `${dialCode} ${phone.slice(0, 2)} ••• ${phone.slice(-4)}`
}

export function normalizePhone(value) {
  return value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 12)
}
