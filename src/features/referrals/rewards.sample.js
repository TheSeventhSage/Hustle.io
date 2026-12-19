import { getSampleScenario, sampleDelay } from '../../shared/lib/preview.js'

const person = (id, name, joinedAt, steps, completedAt = null) => ({ id, name, joinedAt, steps, completedAt })

const PEOPLE = [
  person(1, 'Ama Owusu', '2026-12-08', 1),
  person(2, 'Kofi Asante', '2026-12-12', 2),
  person(3, 'Yaw Boateng', '2026-12-12', 2),
  person(4, 'Esi Mensah', '2026-12-13', 2),
  person(5, 'Akua Sarpong', '2026-11-18', 3, '2026-11-20'),
  person(6, 'Kojo Addo', '2026-11-30', 3, '2026-12-03'),
  person(7, 'Adwoa Nyarko', '2026-12-10', 3, '2026-12-12'),
]

const EMPTY_EARNINGS = { totalEarned: 0, available: 0, paid: 0 }
const SHARED = { currency: 'GHS', minWithdrawal: 20, fee: 0 }

const state = {
  referral: {
    earnings: { totalEarned: 55, available: 35, paid: 20 },
    rewardAmount: 5,
    payouts: [
      { id: 'p1', kind: 'withdrawal', amount: 20, status: 'completed', date: '2026-12-14', reference: 'WD-20918' },
      { id: 'p2', kind: 'bonus', amount: 5, status: 'completed', date: '2026-12-12', reference: 'RB-3107' },
      { id: 'p3', kind: 'withdrawal', amount: 15, status: 'failed', date: '2026-12-10', reference: 'WD-20877' },
      { id: 'p4', kind: 'bonus', amount: 5, status: 'reversed', date: '2026-12-03', reference: 'RB-3064' },
      { id: 'p5', kind: 'withdrawal', amount: 20, status: 'completed', date: '2026-11-28', reference: 'WD-20790' },
      { id: 'p6', kind: 'bonus', amount: 5, status: 'completed', date: '2026-11-20', reference: 'RB-2988' },
    ],
  },
  agent: {
    earnings: { totalEarned: 775, available: 265, paid: 420 },
    rewardAmount: 10,
    payouts: [
      { id: 'a1', kind: 'withdrawal', amount: 220, status: 'completed', date: '2026-12-11', reference: 'WD-20902' },
      { id: 'a2', kind: 'bonus', amount: 10, status: 'completed', date: '2026-12-09', reference: 'RB-3091' },
      { id: 'a3', kind: 'withdrawal', amount: 200, status: 'completed', date: '2026-11-25', reference: 'WD-20771' },
      { id: 'a4', kind: 'bonus', amount: 5, status: 'completed', date: '2026-11-22', reference: 'RB-3001' },
    ],
  },
  accounts: [
    { id: 'm1', network: 'MTN Mobile Money', shortName: 'MTN MoMo', number: '055 ••• 4567', name: 'Chimaroke Sage' },
    { id: 'm2', network: 'Telecel Cash', shortName: 'Telecel Cash', number: '020 ••• 1122', name: 'Chimaroke Sage' },
  ],
}

const isEmpty = () => getSampleScenario() === 'empty'

export const rewardsSample = {
  async getEarnings(scope) {
    await sampleDelay(250)
    const { earnings, rewardAmount } = state[scope]
    const low = getSampleScenario() === 'low' ? { available: 15 } : {}
    return { ...SHARED, rewardAmount, ...(isEmpty() ? EMPTY_EARNINGS : { ...earnings, ...low }) }
  },

  async getPeople() {
    await sampleDelay(250)
    return isEmpty() ? [] : PEOPLE
  },

  async getPayouts(scope) {
    await sampleDelay(250)
    return isEmpty() ? [] : [...state[scope].payouts]
  },

  async getAccounts() {
    await sampleDelay(150)
    return [...state.accounts]
  },

  async addAccount({ network, number }) {
    await sampleDelay()
    const account = {
      id: `m${state.accounts.length + 1}`,
      network,
      shortName: network === 'MTN Mobile Money' ? 'MTN MoMo' : network,
      number: `${number.slice(0, 3)} ••• ${number.slice(-4)}`,
      name: 'Chimaroke Sage',
    }
    state.accounts.push(account)
    return account
  },

  async withdraw({ scope, amount, account }) {
    await sampleDelay(1800)
    if (getSampleScenario() === 'withdraw-fail') throw new Error('The transfer failed. Your money is still in your earnings.')

    const source = state[scope]
    source.earnings = {
      ...source.earnings,
      available: source.earnings.available - amount,
      paid: source.earnings.paid + amount,
    }
    const payout = {
      id: `w${Date.now()}`,
      kind: 'withdrawal',
      amount,
      status: 'completed',
      date: new Date().toISOString(),
      reference: `WD-${20931 + source.payouts.length}`,
      account,
    }
    source.payouts = [payout, ...source.payouts]
    return payout
  },
}
