import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { contentService } from './content.service.js'

export const formatPublished = (value) => (value ? format(new Date(value), 'd MMM yyyy') : '')

const noRetryOn404 = (count, error) => error?.status !== 404 && error?.status !== 422 && count < 2

export function useBlogArticles(params = {}) {
  return useQuery({
    queryKey: ['content', 'blog', params],
    queryFn: () => contentService.getBlogArticles(params),
    placeholderData: keepPreviousData,
    staleTime: 0,
    retry: noRetryOn404,
  })
}

export function useBlogArticle(slug) {
  return useQuery({
    queryKey: ['content', 'blog', 'article', slug],
    queryFn: () => contentService.getBlogArticle(slug),
    enabled: Boolean(slug),
    staleTime: 0,
    retry: noRetryOn404,
  })
}

export function useFaq() {
  return useQuery({
    queryKey: ['content', 'faq'],
    queryFn: contentService.getFaq,
    staleTime: 0,
    retry: noRetryOn404,
  })
}
