import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { referralService } from './referral.service.js'
import { clearCaptureIdempotencyKey, savePendingReferral } from './referral.storage.js'

const PAGE_SIZE = 20

export const REFERRAL_KEYS = {
  all: () => ['referrals'],
  mine: () => ['referrals', 'me'],
  summary: () => ['referrals', 'summary'],
  list: () => ['referrals', 'list'],
}

export function useReferralCapture() {
  return useMutation({
    mutationFn: (code) => referralService.captureWithRestart(code),
    onSuccess(result, code) {
      savePendingReferral({ ...result, code })
      clearCaptureIdempotencyKey()
    },
  })
}

export function useMyReferral() {
  return useQuery({
    queryKey: REFERRAL_KEYS.mine(),
    queryFn: referralService.getMine,
    refetchOnMount: 'always',
    retry: (count, error) => count < 1 && !(error?.status >= 400 && error?.status < 500),
  })
}

export function useIssueReferralCode() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: referralService.issueCode,
    onSuccess(share) {
      queryClient.setQueryData(REFERRAL_KEYS.mine(), share)
    },
  })
}

export function useReferralSummary() {
  return useQuery({
    queryKey: REFERRAL_KEYS.summary(),
    queryFn: referralService.getSummary,
    refetchOnMount: 'always',
  })
}

export function useReferralList() {
  return useInfiniteQuery({
    queryKey: REFERRAL_KEYS.list(),
    queryFn: ({ pageParam }) => referralService.list({ page: pageParam, perPage: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.meta.hasNextPage ? lastPage.meta.page + 1 : undefined),
    refetchOnMount: 'always',
  })
}
