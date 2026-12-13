import Dexie, { type EntityTable } from 'dexie'
import type { Work, Profile, DailyReport, WorkAttachment } from '@/types'

export class TracerLogDatabase extends Dexie {
  works!: EntityTable<Work, 'id'>
  profiles!: EntityTable<Profile, 'id'>
  dailyReports!: EntityTable<DailyReport, 'id'>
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

    // v6: migrasi adminReports ke model Manual Map Report (title, startDate, endDate, items)
    this.version(6)
      .stores({
        works: 'id, rNumber, customer, status, workDate, createdAt, updatedAt',
        profiles: 'id',
        dailyReports: 'id, reportDate, createdAt',
        adminReports: 'id, startDate, endDate, createdAt, updatedAt',
        workAttachments: 'id, workId, createdAt',
      })
      .upgrade((tx) => {
        return tx
          .table('adminReports')
          .toCollection()
          .modify((report: Record<string, unknown>) => {
            const fallbackDate =
              typeof report.reportDate === 'string' ? report.reportDate : ''
            if (typeof report.title !== 'string') {
              report.title = 'Laporan turun map di engraving'
            }
            if (typeof report.startDate !== 'string') {
              report.startDate = fallbackDate
            }
            if (typeof report.endDate !== 'string') {
              report.endDate = fallbackDate
            }
            if (!Array.isArray(report.items)) {
              report.items = []
            }
            delete report.reportDate
            delete report.rawText
            delete report.designerReports
            delete report.warnings
            delete report.validationStatus
          })
      })

    // v7: tambah table adminReportAttachments untuk foto bukti multiple pada Admin Report
    this.version(7).stores({
      works: 'id, rNumber, customer, status, workDate, createdAt, updatedAt',
      profiles: 'id',
      dailyReports: 'id, reportDate, createdAt',
      adminReports: 'id, startDate, endDate, createdAt, updatedAt',
      workAttachments: 'id, workId, createdAt',
      adminReportAttachments: 'id, reportId, createdAt',
    })

    // v8: tambah table designMatchingReports untuk Laporan Harian Design & Color Matching
    this.version(8).stores({
      works: 'id, rNumber, customer, status, workDate, createdAt, updatedAt',
      profiles: 'id',
      dailyReports: 'id, reportDate, createdAt',
      adminReports: 'id, startDate, endDate, createdAt, updatedAt',
      workAttachments: 'id, workId, createdAt',
      adminReportAttachments: 'id, reportId, createdAt',
      designMatchingReports: 'id, reportDate, createdAt, updatedAt',
    })

    // v9: drop tabel admin setelah modul Admin dipisahkan ke project standalone AdminLog
    this.version(9).stores({
      works: 'id, rNumber, customer, status, workDate, createdAt, updatedAt',
      profiles: 'id',
      dailyReports: 'id, reportDate, createdAt',
      workAttachments: 'id, workId, createdAt',
      adminReports: null,
      adminReportAttachments: null,
      designMatchingReports: null,
    })
  }
}

export const db = new TracerLogDatabase()
