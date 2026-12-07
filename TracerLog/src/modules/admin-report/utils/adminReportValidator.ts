import type { AdminMapItem } from '../types/admin-report.types'

export type AdminReportValidationStatus = 'valid' | 'needs_attention' | 'invalid'

export interface AdminReportValidationResult {
  status: AdminReportValidationStatus
  errors: string[]
  warnings: string[]
  duplicateRNumbers: string[]
  duplicateKeys: string[]
  totalMaps: number
  validItemCount: number
}

function resolveSppDisplay(rawSpp: string, defaultSppPeriod?: string): string {
  const spp = rawSpp.trim()
  if (!spp) return ''
  if (spp.includes('/')) return spp
  const period = defaultSppPeriod?.trim()
  return period ? `${spp}/${period}` : spp
}

export function validateAdminReport(
  title: string,
  startDate: string,
  endDate: string,
  items: AdminMapItem[],
  defaultSppPeriod?: string,
): AdminReportValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!title.trim()) {
    errors.push('Judul laporan wajib diisi.')
  }
  if (!startDate) {
    errors.push('Tanggal mulai wajib diisi.')
  }
  if (!endDate) {
    errors.push('Tanggal selesai wajib diisi.')
  }
  if (startDate && endDate && endDate < startDate) {
    errors.push('Tanggal selesai tidak boleh lebih awal dari tanggal mulai.')
  }

  if (items.length === 0) {
    errors.push('Tambahkan minimal 1 item map (Nomor Design & SPP).')
  }

  let validItemCount = 0
  let hasEmptyItemField = false
  const seenPairs = new Map<string, string>()
  const duplicateLabelSet = new Set<string>()
  const duplicateKeySet = new Set<string>()

  for (const item of items) {
    const r = item.rNumber.trim()
    const spp = item.sppNumber.trim()
    if (!r || !spp) {
      hasEmptyItemField = true
    } else {
      validItemCount++
    }

    if (r && spp) {
      const prefix = item.designType || 'R'
      const fullCode = /^[RSD]-/i.test(r) ? r : `${prefix}-${r}`
      const sppDisplay = resolveSppDisplay(spp, defaultSppPeriod)
      const key = `${fullCode.toLowerCase()}::${sppDisplay.toLowerCase()}`
      const label = `${fullCode} (SPP ${sppDisplay})`
      if (seenPairs.has(key)) {
        duplicateLabelSet.add(seenPairs.get(key)!)
        duplicateKeySet.add(key)
      } else {
        seenPairs.set(key, label)
      }
    }
  }

  if (hasEmptyItemField) {
    errors.push('Sebagian baris map masih memiliki Nomor Design atau SPP yang kosong.')
  }

  const duplicateRNumbers = Array.from(duplicateLabelSet)
  const duplicateKeys = Array.from(duplicateKeySet)
  if (duplicateRNumbers.length > 0) {
    warnings.push(`Terdeteksi duplikasi Nomor Design & SPP: ${duplicateRNumbers.join(', ')}`)
  }

  let status: AdminReportValidationStatus = 'valid'
  if (errors.length > 0) {
    status = 'invalid'
  } else if (warnings.length > 0) {
    status = 'needs_attention'
  }

  return {
    status,
    errors,
    warnings,
    duplicateRNumbers,
    duplicateKeys,
    totalMaps: items.length,
    validItemCount,
  }
}
