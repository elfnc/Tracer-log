import { db } from '@/db'
import type { AdminReportAttachment } from '../types/admin-report.types'

export const ALLOWED_ADMIN_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']
export const MAX_ADMIN_IMAGE_SIZE_BYTES = 2 * 1024 * 1024 // 2 MB

export const adminReportAttachmentRepository = {
  async getByReportId(reportId: string): Promise<AdminReportAttachment[]> {
    return await db.adminReportAttachments.where('reportId').equals(reportId).sortBy('createdAt')
  },

  async addFiles(reportId: string, files: File[]): Promise<AdminReportAttachment[]> {
    const now = new Date().toISOString()
    const records: AdminReportAttachment[] = files.map((file) => ({
      id: crypto.randomUUID(),
      reportId,
      blob: file,
      fileName: file.name,
      mimeType: file.type,
      size: file.size,
      createdAt: now,
    }))
    await db.adminReportAttachments.bulkAdd(records)
    return records
  },

  async deleteById(id: string): Promise<boolean> {
    const count = await db.adminReportAttachments.where('id').equals(id).delete()
    return count > 0
  },

  async deleteByReportId(reportId: string): Promise<number> {
    return await db.adminReportAttachments.where('reportId').equals(reportId).delete()
  },
}
