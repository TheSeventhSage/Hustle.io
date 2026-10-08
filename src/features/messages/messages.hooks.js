import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { messagesService } from './messages.service.js'
import useUIStore from '../../shared/store/ui.store.js'
import { getApiMessage } from '../../shared/utils/apiResponse.js'

export function useConversations() {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: messagesService.getConversations,
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
    refetchIntervalInBackground: false,
    select: (response) => response?.data?.data?.items ?? response?.data?.items ?? [],
  })
}

export function useConversationThread(conversationId) {
  return useQuery({
    queryKey: ['conversations', 'thread', conversationId],
    queryFn: () => messagesService.getConversation(conversationId),
    enabled: Boolean(conversationId),
    staleTime: 10 * 1000,
    refetchInterval: 30 * 1000,
    refetchIntervalInBackground: false,
    select: (response) => response?.data?.data?.messages ?? response?.data?.messages ?? [],
  })
}

export function useSendMessage(conversationId) {
  const queryClient = useQueryClient()
  const { toastSuccess, toastError } = useUIStore()

  return useMutation({
    mutationFn: ({ convId, body }) =>
      messagesService.sendMessage(convId, { message_body: body }),
    onSuccess(response) {
      queryClient.invalidateQueries({ queryKey: ['conversations', 'thread', conversationId] })
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
      toastSuccess(getApiMessage(response, 'Message sent.'))
    },
    onError(error) {
      toastError(error?.message ?? 'Failed to send message.')
    },
  })
}
