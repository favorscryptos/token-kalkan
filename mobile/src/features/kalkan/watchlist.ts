import { useStore } from '@nanostores/react'
import { atom } from 'nanostores'
import * as Notifications from 'expo-notifications'
import { checkToken } from './api'
import { $lang, kv, tStatic } from './i18n'
import type { Level, TokenCheck } from './types'

export interface Watched {
  address: string
  symbol: string
  level: Level
  checkedAt: string
}

const KEY = 'watchlist'
const RANK: Record<Level, number> = { green: 0, yellow: 1, red: 2 }
const read = (): Watched[] => {
  try {
    return JSON.parse(kv.getString(KEY) || '[]')
  } catch {
    return []
  }
}
export const $watch = atom<Watched[]>(read())
$watch.listen((list) => kv.set(KEY, JSON.stringify(list)))
export const useWatchlist = () => useStore($watch)

export function watch(c: TokenCheck) {
  const item = { address: c.address, symbol: c.symbol || c.name || c.address.slice(0, 4), level: c.verdict.level, checkedAt: c.checkedAt }
  $watch.set([item, ...$watch.get().filter((w) => w.address !== c.address)])
}
export const unwatch = (address: string) => $watch.set($watch.get().filter((w) => w.address !== address))
export const isWatched = (address: string) => $watch.get().some((w) => w.address === address)

// Re-check every watched token. If one got riskier than last time, show a local notification.
// Runs from the background task and from the "Re-check now" button.
export async function recheckWatchlist(): Promise<number> {
  const list = $watch.get()
  const lang = $lang.get()
  let worse = 0
  const next: Watched[] = []
  for (const w of list) {
    try {
      const c = await checkToken(w.address)
      if (RANK[c.verdict.level] > RANK[w.level]) {
        worse++
        await Notifications.scheduleNotificationAsync({
          content: {
            title: tStatic('notifTitle', lang, { symbol: w.symbol }),
            body: c.verdict.text[lang] || c.verdict.text.en,
            data: { address: w.address },
          },
          trigger: null,
        })
      }
      next.push({ ...w, level: c.verdict.level, checkedAt: c.checkedAt })
    } catch {
      next.push(w)
    }
  }
  $watch.set(next)
  return worse
}
