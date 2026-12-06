import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { fetchAppData, GithubApiError, saveAppData, type AppDataPayload } from '../lib/githubApi'
import type { AppData } from '../types/appData'

const QUERY_KEY = ['appData']

interface DataStoreValue {
  data: AppData | undefined
  isLoading: boolean
  error: unknown
  isSaving: boolean
  saveError: string | null
  mutate: (fn: (data: AppData) => AppData) => Promise<void>
}

const DataStoreContext = createContext<DataStoreValue | null>(null)

export function DataStoreProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const { data: payload, isLoading, error } = useQuery<AppDataPayload>({
    queryKey: QUERY_KEY,
    queryFn: fetchAppData,
    staleTime: 30_000,
  })

  const mutate = useCallback(
    async (fn: (data: AppData) => AppData) => {
      const current = queryClient.getQueryData<AppDataPayload>(QUERY_KEY)
      if (!current) return
      setIsSaving(true)
      setSaveError(null)
      try {
        const nextData = fn(current.data)
        const newSha = await saveAppData(nextData, current.sha)
        queryClient.setQueryData<AppDataPayload>(QUERY_KEY, { data: nextData, sha: newSha })
      } catch (err) {
        if (err instanceof GithubApiError && err.status === 409) {
          // 多端几乎同时写入导致 sha 冲突：这次改动作废，重新拉取最新数据，提示用户再试一次
          await queryClient.invalidateQueries({ queryKey: QUERY_KEY })
          setSaveError('保存冲突：有其他设备同时改了数据，已刷新成最新内容，请重新操作一次')
        } else {
          setSaveError(err instanceof Error ? err.message : String(err))
        }
        throw err
      } finally {
        setIsSaving(false)
      }
    },
    [queryClient],
  )

  return (
    <DataStoreContext.Provider value={{ data: payload?.data, isLoading, error, isSaving, saveError, mutate }}>
      {children}
    </DataStoreContext.Provider>
  )
}

export function useDataStore(): DataStoreValue {
  const ctx = useContext(DataStoreContext)
  if (!ctx) throw new Error('useDataStore must be used within DataStoreProvider')
  return ctx
}
