import { differenceInCalendarDays, format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import type {
  DesignMatchingMetrics,
  DesignMatchingOrderItem,
  DesignMatchingOrderMetrics,
  DesignMatchingReport,
} from '../types/design-matching.types'

function capitalizeWords(text: string): string {
  return text.replace(/\b([a-z])/g, (char) => char.toUpperCase())
}

export function calculateCalendarDays(startDate: string, endDate: string): number | null {
  if (!startDate || !endDate) return null
  try {
    const start = parseISO(startDate)
    const end = parseISO(endDate)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null
    const diff = differenceInCalendarDays(end, start)
    return diff >= 0 ? diff : null
  } catch {
    return null
  }
}

export function formatShortIndoDate(dateStr: string): string {
  if (!dateStr) return '-'
  try {
    const parsed = parseISO(dateStr)
    if (Number.isNaN(parsed.getTime())) return dateStr
    return format(parsed, 'd MMM', { locale: idLocale })
  } catch {
    return dateStr
  }
}

export function formatFullIndoDate(dateStr: string): string {
  if (!dateStr) return ''
  try {
    const parsed = parseISO(dateStr)
    if (Number.isNaN(parsed.getTime())) return dateStr
    return capitalizeWords(format(parsed, 'EEEE, d MMMM yyyy', { locale: idLocale }))
  } catch {
    return dateStr
  }
}

export function formatNumberId(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace('.', ',')
}

export function formatDurationLabel(days: number | null): string {
  if (days === null) return '-'
  return `${days} hari`
}

export function formatOrderCode(item: Pick<DesignMatchingOrderItem, 'designType' | 'designNumber'>): string {
  const raw = item.designNumber.trim()
  if (!raw) return ''
  if (/^[RSD]-/i.test(raw)) return raw
  return `${item.designType || 'R'}-${raw}`
}

export function computeOrderRowMetrics(item: DesignMatchingOrderItem): DesignMatchingOrderMetrics {
  const fullCode = formatOrderCode(item)
  const designDuration = calculateCalendarDays(item.orderReceivedDate, item.designDoneDate)
  const matchingDuration = item.matchingDoneDate
    ? calculateCalendarDays(item.designDoneDate, item.matchingDoneDate)
    : null
  const totalLeadTime = item.matchingDoneDate
    ? calculateCalendarDays(item.orderReceivedDate, item.matchingDoneDate)
    : null

  const isMatchingCompleted = Boolean(
    item.matchingDoneDate && matchingDuration !== null && totalLeadTime !== null,
  )

  return {
    fullCode,
    designDuration,
    matchingDuration,
    totalLeadTime,
    isMatchingCompleted,
  }
}

function average(values: number[]): number | null {
  if (values.length === 0) return null
  const sum = values.reduce((acc, v) => acc + v, 0)
  return sum / values.length
}

export function computeMonthlyPerformance(
  reportDate: string,
  currentItems: DesignMatchingOrderItem[],
  monthlyReports: DesignMatchingReport[],
): DesignMatchingMetrics {
  const completedMatchingToday = currentItems.filter(
    (item) => computeOrderRowMetrics(item).isMatchingCompleted,
  ).length

  const yearMonth = reportDate ? reportDate.slice(0, 7) : ''
  const combinedItems: DesignMatchingOrderItem[] = []

  for (const report of monthlyReports) {
    if (yearMonth && !report.reportDate.startsWith(yearMonth)) continue
    if (report.reportDate === reportDate) continue
    combinedItems.push(...report.items)
  }
  combinedItems.push(...currentItems)

  const designDurations: number[] = []
  const matchingDurations: number[] = []
  const totalLeadTimes: number[] = []

  for (const item of combinedItems) {
    const m = computeOrderRowMetrics(item)
    if (m.designDuration !== null) {
      designDurations.push(m.designDuration)
    }
    if (m.isMatchingCompleted && m.matchingDuration !== null && m.totalLeadTime !== null) {
      matchingDurations.push(m.matchingDuration)
      totalLeadTimes.push(m.totalLeadTime)
    }
  }

  return {
    completedMatchingToday,
    avgDesignDaysMonth: average(designDurations),
    avgMatchingDaysMonth: average(matchingDurations),
    avgTotalLeadTimeMonth: average(totalLeadTimes),
  }
}

export function generateDesignMatchingWhatsAppText(
  reportDate: string,
  metrics: DesignMatchingMetrics,
): string {
  const dateLabel = formatFullIndoDate(reportDate)
  const avgDesign =
    metrics.avgDesignDaysMonth !== null ? `${formatNumberId(metrics.avgDesignDaysMonth)} hari` : '-'
  const avgMatching =
    metrics.avgMatchingDaysMonth !== null
      ? `${formatNumberId(metrics.avgMatchingDaysMonth)} hari`
      : '-'
  const avgTotal =
    metrics.avgTotalLeadTimeMonth !== null
      ? `${formatNumberId(metrics.avgTotalLeadTimeMonth)} hari`
      : '-'

  return [
    '*LAPORAN HARIAN DESIGN & COLOR MATCHING*',
    ...(dateLabel ? [dateLabel] : []),
    '',
    '*PENYELESAIAN HARI INI*',
    `Total ${metrics.completedMatchingToday} order selesai matching.`,
    '',
    '*RINGKASAN PROSES*',
    `- Rata-rata durasi desain bulan ini: ${avgDesign}`,
    `- Rata-rata durasi matching bulan ini: ${avgMatching}`,
    `- Rata-rata total lead time: ${avgTotal}`,
    '',
    '*CATATAN*',
    'Seluruh order yang tercantum pada laporan telah menyelesaikan proses desain dan color matching.',
    '',
    'Detail order dan thumbnail desain terlampir pada gambar laporan.',
  ].join('\n')
}
