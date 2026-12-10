import type { DesignType } from '@/types'

export interface DesignMatchingOrderItem {
  id: string
  designType: DesignType // 'R' | 'S' | 'D'
  designNumber: string
  orderReceivedDate: string // YYYY-MM-DD
  designDoneDate: string // YYYY-MM-DD
  matchingDoneDate: string // YYYY-MM-DD (kosong = belum selesai matching)
  thumbnailDataUrl?: string
  thumbnailFileName?: string
  order: number
}

export interface DesignMatchingReport {
  id: string
  reportDate: string // YYYY-MM-DD
  items: DesignMatchingOrderItem[]
  createdAt: string // ISO
  updatedAt: string // ISO
}

export interface DesignMatchingOrderMetrics {
  fullCode: string
  designDuration: number | null
  matchingDuration: number | null
  totalLeadTime: number | null
  isMatchingCompleted: boolean
}

export interface DesignMatchingMetrics {
  completedMatchingToday: number
  avgDesignDaysMonth: number | null
  avgMatchingDaysMonth: number | null
  avgTotalLeadTimeMonth: number | null
}
