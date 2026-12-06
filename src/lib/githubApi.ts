import type { AppData, MealPlanEntry } from '../types/appData'
import { emptyAppData } from '../types/appData'
import { withTimeout } from './withTimeout'

// 令牌权限锁定在 chef-data 这一个私有仓库，Contents 读写，即使泄露影响范围也有限
// （和"行程管家网页版"一样的取舍：这个令牌最终会打包进发布到网页上的 JS 文件里，
// 这是"前端直连GitHub"方案本身的取舍，不是能避免的）
const GITHUB_TOKEN = import.meta.env.VITE_GITHUB_TOKEN as string
const GITHUB_REPO = 'demonqimo-arch/chef-data'
const DATA_FILE_PATH = 'data.json'
const FETCH_TIMEOUT_MS = 15000

export class GithubApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function githubFetch(path: string, init?: RequestInit): Promise<Response> {
  return withTimeout(
    fetch(`https://api.github.com${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
        ...init?.headers,
      },
    }),
    FETCH_TIMEOUT_MS,
  )
}

function decodeBase64Utf8(b64: string): string {
  return decodeURIComponent(escape(atob(b64.replace(/\n/g, ''))))
}

function encodeUtf8Base64(str: string): string {
  return btoa(unescape(encodeURIComponent(str)))
}

export interface AppDataPayload {
  data: AppData
  sha: string | null
}

// 排餐计划以前是"一天一份菜单"（dishIds），现在改成按早/中/晚分开（meals）。
// 旧数据没有 meals 字段，统一归到"午餐"里，不丢数据
function migrateMealPlan(raw: unknown): MealPlanEntry[] {
  if (!Array.isArray(raw)) return []
  return raw.map((entry: { date: string; meals?: MealPlanEntry['meals']; dishIds?: string[] }) => {
    if (entry.meals) return { date: entry.date, meals: entry.meals }
    if (entry.dishIds) return { date: entry.date, meals: { lunch: entry.dishIds } }
    return { date: entry.date, meals: {} }
  })
}

export async function fetchAppData(): Promise<AppDataPayload> {
  const res = await githubFetch(`/repos/${GITHUB_REPO}/contents/${DATA_FILE_PATH}`)
  if (res.status === 404) {
    return { data: emptyAppData(), sha: null }
  }
  if (!res.ok) throw new GithubApiError(res.status, await res.text())
  const payload = (await res.json()) as { content: string; sha: string }
  const raw = JSON.parse(decodeBase64Utf8(payload.content)) as AppData
  const data: AppData = { ...raw, mealPlan: migrateMealPlan(raw.mealPlan) }
  return { data, sha: payload.sha }
}

export async function saveAppData(data: AppData, sha: string | null): Promise<string> {
  const res = await githubFetch(`/repos/${GITHUB_REPO}/contents/${DATA_FILE_PATH}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `update data ${new Date().toISOString()}`,
      content: encodeUtf8Base64(JSON.stringify(data, null, 2)),
      ...(sha ? { sha } : {}),
    }),
  })
  if (!res.ok) throw new GithubApiError(res.status, await res.text())
  const payload = (await res.json()) as { content: { sha: string } }
  return payload.content.sha
}
