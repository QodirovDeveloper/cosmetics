/* The signed-in customer: profile, registration steps, search history. */
import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from '@shared/api'
import type { Me, MePatch } from '@shared/types'
import { queryClient } from '../lib/client'
import { showError } from '../lib/toast'
import { tg } from '../lib/telegram'

/** Set at sign-in; read again only on purpose (pollMs while waiting for the phone or a location from the bot). */
export const useMe = (pollMs: number | false = false) =>
  useQuery({ queryKey: ['me'], queryFn: () => api<Me>('/me'), enabled: !!tg, staleTime: Infinity, refetchInterval: pollMs })

export async function reloadMe(): Promise<Me> {
  const me = await api<Me>('/me')
  queryClient.setQueryData(['me'], me)
  return me
}

export function useUpdateMe() {
  return useMutation({
    mutationFn: (patch: MePatch) => api<Me>('/me', { method: 'PATCH', body: patch }),
    onSuccess: me => queryClient.setQueryData(['me'], me),
  })
}

/** Fresh every time the search page shows it: the last search is added by the backend itself. */
export const useSearches = (enabled: boolean) =>
  useQuery({ queryKey: ['searches'], queryFn: () => api<string[]>('/me/searches'), enabled: !!tg && enabled, staleTime: 0 })

export function useClearSearches() {
  return useMutation({
    mutationFn: () => api('/me/searches', { method: 'DELETE' }),
    onSuccess: () => queryClient.setQueryData(['searches'], []),
    onError: showError,
  })
}
