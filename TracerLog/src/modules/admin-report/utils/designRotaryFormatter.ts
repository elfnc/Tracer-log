import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import type {
  CustomerCountItem,
  CustomerRecapRow,
  DailyDesignReportDraft,
  DesignerBreakdownItem,
  RotaryUpdateReportDraft,
} from '../types/design-rotary.types'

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
      const name = entry.customer.trim()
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
  const dateLabel = formatIndoUpperDate(draft.reportDate)
  const header = dateLabel ? `LAPORAN DESAIN HARI ${dateLabel}` : 'LAPORAN DESAIN'

  const activeDesigners = draft.designers
    .filter((d) => d.designerName.trim().length > 0)
    .sort((a, b) =>
      a.designerName.trim().localeCompare(b.designerName.trim(), 'id', { sensitivity: 'base' }),
    )
  const designerBlocks: string[] = []

  activeDesigners.forEach((designer, idx) => {
    const total = getDesignerTotal(designer)
    const lines = [`${idx + 1}. ${designer.designerName.trim()} : ${total} desain`]

    for (const c of designer.customers) {
      const customerName = c.customer.trim()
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

export function generateRotaryUpdateReportText(draft: RotaryUpdateReportDraft): string {
  const dateLabel = formatIndoTitleDate(draft.reportDate)
  const headerLines = [
    ...(dateLabel ? [dateLabel] : []),
    'Update design rotary :',
    `Gambar selesai : ${sanitizeCount(draft.completedDrawings)}`,
    `Proofingan selesai : ${sanitizeCount(draft.completedProofings)}`,
  ]

  const drawingItems = draft.onProcessDrawings.filter((i) => i.customer.trim().length > 0)
  const matchingItems = draft.onProcessMatchings.filter((i) => i.customer.trim().length > 0)

  const onProcessLines = ['On Proses', 'Proses gambar']
  for (const item of drawingItems) {
    onProcessLines.push(`- ${item.customer.trim()} : ${sanitizeCount(item.count)}`)
  }
  onProcessLines.push('Proses matching')
  for (const item of matchingItems) {
    onProcessLines.push(`- ${item.customer.trim()} : ${sanitizeCount(item.count)}`)
  }

  const totalDrawings = sumCustomerItems(drawingItems)
  const totalMatchings = sumCustomerItems(matchingItems)

  const noteLines = draft.notes
    .map((n) => n.trim())
    .filter((n) => n.length > 0)
    .map((n) => `- ${n}`)

  const footerLines = [
    `Total gambar : ${totalDrawings}`,
    `Total matching : ${totalMatchings}`,
    ...noteLines,
  ]

  return [headerLines.join('\n'), onProcessLines.join('\n'), footerLines.join('\n')].join('\n\n')
}
