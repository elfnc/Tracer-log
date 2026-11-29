import { db } from '@/db'
import type { AdminReport, CreateAdminReportDto } from '../types/admin-report.types'

export const adminReportRepository = {
  async getAll(): Promise<AdminReport[]> {
    return await db.adminReports.reverse().sortBy('createdAt')
  },

  async getById(id: string): Promise<AdminReport | undefined> {
    return await db.adminReports.get(id)
  },

  async getByDate(reportDate: string): Promise<AdminReport[]> {
    return await db.adminReports.where('reportDate').equals(reportDate).toArray()
  },

  async create(dto: CreateAdminReportDto): Promise<AdminReport> {
    const now = new Date().toISOString()
    const newReport: AdminReport = {
      id: crypto.randomUUID(),
      reportDate: dto.reportDate,
      rawText: dto.rawText ?? '',
      designerReports: dto.designerReports ?? [],
      warnings: dto.warnings ?? [],
      validationStatus: dto.validationStatus ?? 'valid',
      generatedContent: dto.generatedContent ?? '',
      createdAt: now,
      updatedAt: now,
    }
    await db.adminReports.add(newReport)
    return newReport
  },

  async update(
    id: string,
    updates: Partial<Omit<AdminReport, 'id' | 'createdAt'>>,
  ): Promise<AdminReport | undefined> {
    const existing = await db.adminReports.get(id)
    if (!existing) return undefined

    const updated: AdminReport = {
      ...existing,
      ...updates,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    }
    await db.adminReports.put(updated)
    return updated
  },

  async delete(id: string): Promise<boolean> {
    const count = await db.adminReports.where('id').equals(id).delete()
    return count > 0
  },
}
