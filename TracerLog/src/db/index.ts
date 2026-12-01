import Dexie, { type EntityTable } from 'dexie'
import type { Work, Profile, DailyReport, WorkAttachment } from '@/types'
import type { AdminReport } from '@/modules/admin-report/types/admin-report.types'

export class TracerLogDatabase extends Dexie {
  works!: EntityTable<Work, 'id'>
  profiles!: EntityTable<Profile, 'id'>
  dailyReports!: EntityTable<DailyReport, 'id'>
  adminReports!: EntityTable<AdminReport, 'id'>
  workAttachments!: EntityTable<WorkAttachment, 'id'>

  constructor() {
    super('tracerlog_db')
    this.version(1).stores({
      works: 'id, rNumber, customer, status, workDate, createdAt, updatedAt',
      profiles: 'id',
      dailyReports: 'id, reportDate, createdAt',
    })

    // v2: tambah field description ke Work
    this.version(2)
      .stores({
        works: 'id, rNumber, customer, status, workDate, createdAt, updatedAt',
        profiles: 'id',
        dailyReports: 'id, reportDate, createdAt',
      })
      .upgrade((tx) => {
        return tx
          .table('works')
          .toCollection()
          .modify((work) => {
            if (work.description === undefined) {
              work.description = ''
            }
          })
      })

    // v3: tambah table adminReports untuk modul Admin Report Generator
    this.version(3).stores({
      works: 'id, rNumber, customer, status, workDate, createdAt, updatedAt',
      profiles: 'id',
      dailyReports: 'id, reportDate, createdAt',
      adminReports: 'id, reportDate, createdAt, updatedAt',
    })

    // v4: tambah table workAttachments untuk lampiran gambar per pekerjaan
    this.version(4).stores({
      works: 'id, rNumber, customer, status, workDate, createdAt, updatedAt',
      profiles: 'id',
      dailyReports: 'id, reportDate, createdAt',
      adminReports: 'id, reportDate, createdAt, updatedAt',
      workAttachments: 'id, workId, createdAt',
    })

    // v5: simplifikasi status menjadi PROGRESS & SELESAI
    this.version(5)
      .stores({
        works: 'id, rNumber, customer, status, workDate, createdAt, updatedAt',
        profiles: 'id',
        dailyReports: 'id, reportDate, createdAt',
        adminReports: 'id, reportDate, createdAt, updatedAt',
        workAttachments: 'id, workId, createdAt',
      })
      .upgrade((tx) => {
        return tx
          .table('works')
          .toCollection()
          .modify((work) => {
            if (work.status === 'REVISI PROGRESS') {
              work.status = 'PROGRESS'
            } else if (work.status === 'REVISI SELESAI') {
              work.status = 'SELESAI'
            }
          })
      })
  }
}

export const db = new TracerLogDatabase()
