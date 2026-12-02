import type { DesignType } from '@/types'

export interface AdminMapItem {
  id: string
  designType?: DesignType // 'R' | 'S' | 'D' (default 'R')
  rNumber: string
  sppNumber: string
  order: number
}

export interface AdminReportAttachment {
  id: string
  reportId: string
  blob: Blob
  fileName: string
  mimeType: string
  size: number
  createdAt: string // ISO
}

export interface AdminReport {
  id: string
  title: string
  startDate: string // YYYY-MM-DD
  endDate: string // YYYY-MM-DD
  items: AdminMapItem[]
  generatedContent: string
  createdAt: string // ISO
  updatedAt: string // ISO
}

export interface CreateAdminReportDto {
  id?: string
  title: string
  startDate: string
  endDate: string
  items?: AdminMapItem[]
  generatedContent?: string
}
