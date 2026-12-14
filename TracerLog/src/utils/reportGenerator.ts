import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import type { Work, Profile, WorkStatus, ReportTaskFilter } from '@/types'
import { toTitleCaseIfAllLowercase, capitalizeIfAllLowercase } from './textFormatter.ts'

const STATUS_LABELS: Record<WorkStatus, string> = {
  TODO: 'Belum dimulai',
  IN_PROGRESS: 'Progress',
  FINISHED: 'Selesai',
}

export interface ReportTimeSlot {
  start: string // HH:mm
  end: string // HH:mm
}

export function formatReportDateHeader(dateStr: string): string {
  try {
    const d = parseISO(dateStr)
    const dayName = format(d, 'EEEE', { locale: idLocale })
    const dateFormatted = format(d, 'dd - MM - yyyy')
    return `Rekap laporan, ${dayName} ${dateFormatted}`
  } catch {
    return `Rekap laporan, ${dateStr}`
  }
}

export function generateDailyReportContent(
  reportDate: string,
  works: Work[],
  profile: Profile,
  timeSlot?: ReportTimeSlot,
  taskFilter: ReportTaskFilter = 'design',
): string {
  const header = formatReportDateHeader(reportDate)
  const nameLine = `Nama : ${profile.name}`
  const divisionLine = `Divisi : ${profile.division}`
  const positionLine = `Bagian : ${profile.position}`

  const filteredByType = works.filter((w) => {
    const type = w.taskType ?? 'design'
    if (taskFilter === 'design') return type === 'design'
    if (taskFilter === 'general') return type === 'general'
    return true
  })

  // Sort works by createdAt ascending (waktu input awal)
  const sortedWorks = [...filteredByType].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )

  const workLines = sortedWorks.map((w) => {
    const type = w.taskType ?? 'design'
    const customer = w.customer ? toTitleCaseIfAllLowercase(w.customer) : ''
    const desc = capitalizeIfAllLowercase(w.description ?? '')
    const statusFormatted = STATUS_LABELS[w.status] || 'Belum dimulai'

    if (type === 'general') {
      const titleText = capitalizeIfAllLowercase(w.title || '') || w.rNumber || 'Task'
      const parts = [titleText]
      if (customer) parts.push(customer)
      if (desc) parts.push(desc)
      parts.push(statusFormatted)
      return parts.join(' / ')
    }

    // Design task (format WhatsApp desainer tetap tidak berubah):
    // Ada description → PREFIX-Nomor / Customer / description / Status
    // Tanpa description → PREFIX-Nomor / Customer / Status
    const prefix = w.designType || 'R'
    if (desc) {
      return `${prefix}-${w.rNumber} / ${customer} / ${desc} / ${statusFormatted}`
    }
    return `${prefix}-${w.rNumber} / ${customer} / ${statusFormatted}`
  })

  const lines = [header]

  // Sisipkan slot waktu jika diisi
  if (timeSlot?.start && timeSlot?.end) {
    lines.push(`${timeSlot.start} - ${timeSlot.end}`)
  }

  lines.push(nameLine, divisionLine, positionLine, '', ...workLines)

  return lines.join('\n')
}
