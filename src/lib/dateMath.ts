import { addDays, differenceInCalendarDays, format, parseISO, startOfDay } from 'date-fns'
import type { DateTriple } from '../types/appData'

export function todayStr(): string {
  return format(startOfDay(new Date()), 'yyyy-MM-dd')
}

export function daysUntil(dateStr: string): number {
  return differenceInCalendarDays(parseISO(dateStr), startOfDay(new Date()))
}

// 生产日期(start)、保质期天数(days)、到期日(end) 三个值，知道其中两个自动补全第三个
export function resolveDateTriple(t: DateTriple): DateTriple {
  const { startDate, days, endDate } = t
  if (startDate && days != null && !endDate) {
    return { startDate, days, endDate: format(addDays(parseISO(startDate), days), 'yyyy-MM-dd') }
  }
  if (startDate && endDate && days == null) {
    return { startDate, endDate, days: differenceInCalendarDays(parseISO(endDate), parseISO(startDate)) }
  }
  if (days != null && endDate && !startDate) {
    return { days, endDate, startDate: format(addDays(parseISO(endDate), -days), 'yyyy-MM-dd') }
  }
  return t
}

export type ExpiryUrgency = 'expired' | 'soon' | 'ok' | 'unknown'

export function expiryUrgency(endDate: string | undefined, soonThresholdDays = 3): ExpiryUrgency {
  if (!endDate) return 'unknown'
  const d = daysUntil(endDate)
  if (d < 0) return 'expired'
  if (d <= soonThresholdDays) return 'soon'
  return 'ok'
}
