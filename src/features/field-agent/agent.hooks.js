import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { IS_PREVIEW, assertPreview } from '../../shared/lib/preview.js'

export const FIELD_AGENT_AVAILABLE = IS_PREVIEW

// Replace this loader with the real service once endpoints exist.
async function loadService() {
  assertPreview()
  if (import.meta.env.DEV) return (await import('./agent.sample.js')).agentSample
  return null
}

const call = (method, args) => loadService().then((service) => service[method](args))
const ROOT = ['field-agent']

export function useAgentStatus() {
  return useQuery({ queryKey: [...ROOT, 'status'], queryFn: () => call('getStatus') })
}

export function useAgentDashboard(period) {
  return useQuery({ queryKey: [...ROOT, 'dashboard', period], queryFn: () => call('getDashboard', period), placeholderData: (previous) => previous })
}

export function useAgentMonths() {
  return useQuery({ queryKey: [...ROOT, 'months'], queryFn: () => call('getMonths') })
}

export function useAgentSignUps() {
  return useQuery({ queryKey: [...ROOT, 'sign-ups'], queryFn: () => call('getSignUps') })
}

export function useSendSignUpCode() {
  return useMutation({ mutationFn: (details) => call('sendCode', details) })
}

export function useConfirmSignUpCode() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (details) => call('confirmCode', details),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ROOT }),
  })
}
