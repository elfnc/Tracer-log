import { db } from '@/db'
import type { WorkAttachment } from '@/types'

export const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024 // 2 MB

export const attachmentRepository = {
  async getByWorkId(workId: string): Promise<WorkAttachment[]> {
    return await db.workAttachments.where('workId').equals(workId).sortBy('createdAt')
  },

  async getAllByWorkIds(workIds: string[]): Promise<Record<string, WorkAttachment[]>> {
    if (workIds.length === 0) return {}
    const items = await db.workAttachments.where('workId').anyOf(workIds).toArray()
    const grouped: Record<string, WorkAttachment[]> = {}
    for (const item of items) {
      if (!grouped[item.workId]) grouped[item.workId] = []
      grouped[item.workId]!.push(item)
    }
    for (const workId of Object.keys(grouped)) {
      grouped[workId]!.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    }
    return grouped
  },

  async addFiles(workId: string, files: File[]): Promise<WorkAttachment[]> {
    const now = new Date().toISOString()
    const records: WorkAttachment[] = files.map((file) => ({
      id: crypto.randomUUID(),
      workId,
      blob: file,
      fileName: file.name,
      mimeType: file.type,
      size: file.size,
      createdAt: now,
    }))
    await db.workAttachments.bulkAdd(records)
    return records
  },

  async deleteById(id: string): Promise<boolean> {
    const count = await db.workAttachments.where('id').equals(id).delete()
    return count > 0
  },

  async deleteByWorkId(workId: string): Promise<number> {
    return await db.workAttachments.where('workId').equals(workId).delete()
  },
}
