import { format } from 'date-fns'
import { getSampleScenario, sampleDelay } from '../../shared/lib/preview.js'

const MONTHLY_SIGN_UPS = {
  2025: [20, 22, 24, 25, 26, 27, 28, 29, 30, 31, 32, 32],
  2026: [19, 22, 25, 30, 27, 34, 36, 40, 44, 52, 35, 48],
}
const FIRST_NAMES = ['Kofi', 'Abena', 'Nii', 'Yaa', 'Kwame', 'Akosua', 'Kojo', 'Efua', 'Yaw', 'Adwoa', 'Kwabena', 'Ama']
const LAST_NAMES = ['Asante', 'Badu', 'Odoi', 'Tetteh', 'Mensah', 'Owusu', 'Boateng', 'Addo', 'Sarpong', 'Nyarko', 'Darko']
const pad = (value) => String(value).padStart(2, '0')
const toDate = (person) => new Date(person.joinedAt)

function buildMonth(year, month, total) {
  const lastDay = year === 2026 && month === 11 ? 15 : 27
  return Array.from({ length: total }, (_, index) => {
    const day = lastDay - Math.floor((index * lastDay) / total)
    const rank = (index * 7) % total
    const steps = rank / total < 0.3 ? 3 : rank / total < 0.72 ? 2 : 1
    const joinedAt = `${year}-${pad(month + 1)}-${pad(day)}T09:00:00`
    return {
      id: `${year}-${month}-${index}`,
      name: `${FIRST_NAMES[(index + month) % FIRST_NAMES.length]} ${LAST_NAMES[(index * 3 + month) % LAST_NAMES.length]}`,
      kind: index % 4 === 1 ? 'Provider' : 'Customer',
      joinedAt,
      steps,
      completedAt: steps === 3 ? joinedAt : null,
    }
  })
}

let people = Object.entries(MONTHLY_SIGN_UPS)
  .flatMap(([year, months]) => months.flatMap((total, month) => buildMonth(Number(year), month, total)))
  .sort((a, b) => b.joinedAt.localeCompare(a.joinedAt))

const isEmpty = () => getSampleScenario() === 'empty'
const visiblePeople = () => (isEmpty() ? [] : people)

function summarise(list) {
  const finished = list.filter((person) => person.steps >= 2).length
  const booked = list.filter((person) => person.steps === 3).length
  return { signUps: list.length, finished, booked, earned: finished * 10 + booked * 5, withdrawn: 0 }
}

function getRange(period) {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const monthName = (offset) => format(new Date(year, month + offset, 1), 'MMM')

  const ranges = {
    this_month: { start: new Date(year, month, 1), end: new Date(year, month + 1, 1), before: new Date(year, month - 1, 1), label: monthName(-1) },
    last_month: { start: new Date(year, month - 1, 1), end: new Date(year, month, 1), before: new Date(year, month - 2, 1), label: monthName(-2) },
    last_3_months: { start: new Date(year, month - 2, 1), end: new Date(year, month + 1, 1), before: new Date(year, month - 5, 1), label: 'previous 3' },
    this_year: { start: new Date(year, 0, 1), end: new Date(year + 1, 0, 1), before: new Date(year - 1, 0, 1), label: String(year - 1), chartYear: year },
    last_year: { start: new Date(year - 1, 0, 1), end: new Date(year, 0, 1), chartYear: year - 1 },
    all_time: { start: new Date(0), end: new Date(year + 1, 0, 1) },
  }
  return ranges[period]
}

const between = (list, start, end) => list.filter((person) => toDate(person) >= start && toDate(person) < end)

export const agentSample = {
  async getStatus() {
    await sampleDelay(200)
    return { isActive: getSampleScenario() !== 'removed', rewards: { currency: 'GHS', profile: 10, firstBooking: 5 } }
  },

  async getDashboard(period) {
    await sampleDelay(250)
    const list = visiblePeople()
    const range = getRange(period)
    const stats = summarise(between(list, range.start, range.end))
    const previous = range.before ? between(list, range.before, range.start).length : null

    return {
      ...stats,
      comparison: previous ? { difference: stats.signUps - previous, label: range.label } : null,
      chartYear: range.chartYear ?? null,
      recent: list.slice(0, 4),
    }
  },

  async getMonths() {
    await sampleDelay(200)
    const groups = new Map()
    visiblePeople().forEach((person) => {
      const key = person.joinedAt.slice(0, 7)
      groups.set(key, [...(groups.get(key) ?? []), person])
    })
    return [...groups].map(([key, list]) => ({ key, ...summarise(list) }))
  },

  async getSignUps() {
    await sampleDelay(250)
    return visiblePeople()
  },

  async sendCode({ phone }) {
    await sampleDelay()
    return { alreadyRegistered: phone.endsWith('0000') }
  },

  async confirmCode({ code, name, kind }) {
    await sampleDelay()
    if (code === '000000') throw new Error('That code is wrong or has expired.')
    const person = { id: `new-${Date.now()}`, name, kind, joinedAt: format(new Date(), "yyyy-MM-dd'T'HH:mm:ss"), steps: 1, completedAt: null }
    people = [person, ...people]
    return person
  },
}
