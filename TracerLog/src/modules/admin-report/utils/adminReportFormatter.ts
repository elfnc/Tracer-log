import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import type { AdminMapItem } from '../types/admin-report.types'

function formatIndoDate(dateStr: string, withCommaAfterDay: boolean): string {
  if (!dateStr) return ''
  try {
    const parsed = parseISO(dateStr)
    const pattern = withCommaAfterDay ? 'EEEE, d MMMM yyyy' : 'EEEE d MMMM yyyy'
    return format(parsed, pattern, { locale: idLocale })
  } catch {
    return dateStr
  }
}

export function formatAdminReportDateRange(startDate: string, endDate: string): string {
  if (!startDate && !endDate) return ''
  if (!endDate || startDate === endDate) {
    return formatIndoDate(startDate || endDate, true)
  }
  return `${formatIndoDate(startDate, false)} - ${formatIndoDate(endDate, true)}`
}

export function formatSppNumber(rawSpp: string, defaultSppPeriod?: string): string {
  const spp = rawSpp.trim()
  if (!spp) return ''
  if (spp.includes('/')) return spp
  const period = defaultSppPeriod?.trim()
  return period ? `${spp}/${period}` : spp
}

export function generateAdminReportText(
  title: string,
  startDate: string,
  endDate: string,
  items: AdminMapItem[],
  defaultSppPeriod?: string,
): string {
  const safeTitle = title.trim() || 'Laporan turun map di engraving'
  const dateLabel = formatAdminReportDateRange(startDate, endDate)
  const header = dateLabel ? `${safeTitle} hari, ${dateLabel}` : safeTitle

  const lines = items
    .filter((item) => item.rNumber.trim() || item.sppNumber.trim())
    .map((item) => {
      const rawR = item.rNumber.trim()
      const prefix = item.designType || 'R'
      const formattedR = rawR
        ? /^[RSD]-/i.test(rawR)
          ? rawR
          : `${prefix}-${rawR}`
        : ''
      const spp = formatSppNumber(item.sppNumber, defaultSppPeriod)
      if (formattedR && spp) return `${formattedR} SPP ${spp}`
      if (formattedR) return formattedR
      return `SPP ${spp}`
    })

  if (lines.length === 0) {
    return header
  }

  return `${header}\n\n${lines.join('\n')}`
}
