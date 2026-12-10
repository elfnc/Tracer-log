import { db } from '@/db'
import type { DesignMatchingReport } from '../types/design-matching.types'

export const designMatchingRepository = {
  async getAll(): Promise<DesignMatchingReport[]> {
    return await db.designMatchingReports.reverse().sortBy('reportDate')
  },

  async getByMonth(yearMonth: string): Promise<DesignMatchingReport[]> {
    const all = await db.designMatchingReports.reverse().sortBy('reportDate')
    return all.filter((r) => r.reportDate.startsWith(yearMonth))
  },

  async getByDate(reportDate: string): Promise<DesignMatchingReport | undefined> {
    return await db.designMatchingReports.where('reportDate').equals(reportDate).first()
  },

  async save(
    payload: Omit<DesignMatchingReport, 'createdAt' | 'updatedAt'>,
  ): Promise<DesignMatchingReport> {
    const now = new Date().toISOString()
    const existing =
      (await db.designMatchingReports.get(payload.id)) ??
      (await db.designMatchingReports.where('reportDate').equals(payload.reportDate).first())

    const record: DesignMatchingReport = {
      id: existing ? existing.id : payload.id,
      reportDate: payload.reportDate,
      items: payload.items,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
    }
    await db.designMatchingReports.put(record)
    return record
  },

  async delete(id: string): Promise<boolean> {
    const count = await db.designMatchingReports.where('id').equals(id).delete()
    return count > 0
  },
}
