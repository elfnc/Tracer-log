import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import {
  capitalizeIfAllLowercase,
  toTitleCase,
  toTitleCaseIfAllLowercase,
} from '../../../utils/textFormatter.ts'
import type {
  CustomerCountItem,
  CustomerRecapRow,
  DailyDesignReportDraft,
  DesignerBreakdownItem,
  DivisionUpdateReportDraft,
} from '../types/daily-recap.types'

function capitalizeWords(text: string): string {
  return text.replace(/\b([a-z])/g, (char) => char.toUpperCase())
}

export function formatIndoUpperDate(dateStr: string): string {
  if (!dateStr) return ''
  try {
    const parsed = parseISO(dateStr)
    if (Number.isNaN(parsed.getTime())) return dateStr.toUpperCase()
    return format(parsed, 'EEEE, d MMMM yyyy', { locale: idLocale }).toUpperCase()
  } catch {
    return dateStr.toUpperCase()
  }
}

export function formatIndoTitleDate(dateStr: string): string {
  if (!dateStr) return ''
  try {
    const parsed = parseISO(dateStr)
    if (Number.isNaN(parsed.getTime())) return dateStr
    return capitalizeWords(format(parsed, 'EEEE, d MMMM yyyy', { locale: idLocale }))
  } catch {
    return dateStr
  }
}

export function sanitizeCount(value: number): number {
  const num = Number(value)
  if (!Number.isFinite(num) || num < 0) return 0
  return Math.floor(num)
}

export function getDesignerTotal(designer: DesignerBreakdownItem): number {
  return designer.customers.reduce((sum, item) => sum + sanitizeCount(item.count), 0)
}

export function sumCustomerItems(items: CustomerCountItem[]): number {
  return items.reduce((sum, item) => sum + sanitizeCount(item.count), 0)
}

export function aggregateCustomerRecap(designers: DesignerBreakdownItem[]): {
  rows: CustomerRecapRow[]
  grandTotal: number
} {
  const map = new Map<string, CustomerRecapRow>()
  let grandTotal = 0

  for (const designer of designers) {
    if (!designer.designerName.trim()) continue
    for (const entry of designer.customers) {
      const name = toTitleCaseIfAllLowercase(entry.customer)
      const count = sanitizeCount(entry.count)
      if (!name || count <= 0) continue

      const key = name.toLowerCase()
      const existing = map.get(key)
      if (existing) {
        existing.total += count
      } else {
        map.set(key, { customer: name, total: count })
      }
      grandTotal += count
    }
  }

  const rows = Array.from(map.values()).sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total
    return a.customer.localeCompare(b.customer)
  })

  return { rows, grandTotal }
}

export function generateDailyDesignReportText(draft: DailyDesignReportDraft): string {
  const dateLabel = formatIndoTitleDate(draft.reportDate)
  const header = dateLabel ? `Laporan Desain Hari ${dateLabel}` : 'Laporan Desain'

  const activeDesigners = draft.designers
    .filter((d) => d.designerName.trim().length > 0)
    .sort((a, b) =>
      a.designerName.trim().localeCompare(b.designerName.trim(), 'id', { sensitivity: 'base' }),
    )
  const designerBlocks: string[] = []

  activeDesigners.forEach((designer, idx) => {
    const total = getDesignerTotal(designer)
    const designerLabel = toTitleCaseIfAllLowercase(designer.designerName)
    const lines = [`${idx + 1}. ${designerLabel} : ${total} desain`]

    for (const c of designer.customers) {
      const customerName = toTitleCaseIfAllLowercase(c.customer)
      const count = sanitizeCount(c.count)
      if (customerName && count > 0) {
        lines.push(`   - Cust ${customerName} : ${count} desain`)
      }
    }

    designerBlocks.push(lines.join('\n'))
  })

  const { rows, grandTotal } = aggregateCustomerRecap(activeDesigners)
  const recapLines = [
    'Rekap per Customer :',
    ...rows.map((row) => `- Cust ${row.customer} : ${row.total} desain`),
    `- Total : ${grandTotal} desain`,
  ]

  const sections = [header]
  if (designerBlocks.length > 0) {
    sections.push(designerBlocks.join('\n'))
  }
  sections.push(`Total Desain : ${grandTotal} desain`)
  sections.push(recapLines.join('\n'))

  return sections.join('\n\n')
}

export function generateDivisionUpdateReportText(draft: DivisionUpdateReportDraft): string {
  const dateLabel = formatIndoTitleDate(draft.reportDate)
  const division = toTitleCaseIfAllLowercase(draft.divisionLabel) || 'Rotary'
  const headerLines = [
    ...(dateLabel ? [dateLabel] : []),
    `Update Design ${division} :`,
    `Gambar Selesai : ${sanitizeCount(draft.completedDrawings)}`,
    `Proofingan Selesai : ${sanitizeCount(draft.completedProofings)}`,
  ]

  const activeGroups = draft.processGroups.filter((g) => g.title.trim().length > 0)
  const onProcessLines = ['On Proses']
  const totalLines: string[] = []

  for (const group of activeGroups) {
    const groupTitle = toTitleCase(group.title)
    const validItems = group.items.filter((i) => i.customer.trim().length > 0)
    onProcessLines.push(groupTitle)
    for (const item of validItems) {
      const customerLabel = toTitleCaseIfAllLowercase(item.customer)
      onProcessLines.push(`- ${customerLabel} : ${sanitizeCount(item.count)}`)
    }

    const totalLabel = toTitleCase(group.totalLabel) || `Total ${groupTitle}`
    totalLines.push(`${totalLabel} : ${sumCustomerItems(validItems)}`)
  }

  const noteLines = draft.notes
    .map((n) => capitalizeIfAllLowercase(n))
    .filter((n) => n.length > 0)
    .map((n) => `- ${n}`)

  const footerLines = [...totalLines, ...noteLines]

  return [headerLines.join('\n'), onProcessLines.join('\n'), footerLines.join('\n')].join('\n\n')
}
