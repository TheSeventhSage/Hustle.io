import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { IS_PREVIEW, assertPreview } from '../../shared/lib/preview.js'

export const REWARDS_AVAILABLE = IS_PREVIEW

// Replace this loader with the real service once endpoints exist.
async function loadService() {
  assertPreview()
  if (import.meta.env.DEV) return (await import('./rewards.sample.js')).rewardsSample
  return null
}

const call = (method, args) => loadService().then((service) => service[method](args))

export const REWARD_KEYS = {
  all: () => ['rewards'],
  earnings: (scope) => ['rewards', 'earnings', scope],
  people: () => ['rewards', 'people'],
  payouts: (scope) => ['rewards', 'payouts', scope],
  accounts: () => ['rewards', 'accounts'],
}

export function useEarnings(scope = 'referral') {
  return useQuery({ queryKey: REWARD_KEYS.earnings(scope), queryFn: () => call('getEarnings', scope), enabled: REWARDS_AVAILABLE })
}

export function useReferredPeople() {
  return useQuery({ queryKey: REWARD_KEYS.people(), queryFn: () => call('getPeople'), enabled: REWARDS_AVAILABLE })
}

export function usePayouts(scope = 'referral') {
  return useQuery({ queryKey: REWARD_KEYS.payouts(scope), queryFn: () => call('getPayouts', scope), enabled: REWARDS_AVAILABLE })
}

export function usePayoutAccounts(enabled = true) {
  return useQuery({ queryKey: REWARD_KEYS.accounts(), queryFn: () => call('getAccounts'), enabled: REWARDS_AVAILABLE && enabled })
}

export function useAddPayoutAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (account) => call('addAccount', account),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: REWARD_KEYS.accounts() }),
  })
}

export function useWithdrawEarnings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request) => call('withdraw', request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: REWARD_KEYS.all() }),
  })
}
