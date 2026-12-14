import Dexie, { type EntityTable } from 'dexie'
import type { Work, Profile, DailyReport, WorkAttachment } from '@/types'

export class TracerLogDatabase extends Dexie {
  works!: EntityTable<Work, 'id'>
  profiles!: EntityTable<Profile, 'id'>
  dailyReports!: EntityTable<DailyReport, 'id'>
  workAttachments!: EntityTable<WorkAttachment, 'id'>
  adminReports!: EntityTable<Record<string, unknown>, 'id'>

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

    // v9: pertahankan tabel admin sementara agar user yang belum export JSON masih bisa backup ke RekapIn
    this.version(9).stores({
      works: 'id, rNumber, customer, status, workDate, createdAt, updatedAt',
      profiles: 'id',
      dailyReports: 'id, reportDate, createdAt',
      workAttachments: 'id, workId, createdAt',
      adminReports: 'id, startDate, endDate, createdAt, updatedAt',
      adminReportAttachments: 'id, reportId, createdAt',
      designMatchingReports: 'id, reportDate, createdAt, updatedAt',
    })

    // v10: Universal Task Management (taskType, title, status TODO / IN_PROGRESS / FINISHED)
    this.version(10)
      .stores({
        works: 'id, taskType, rNumber, customer, status, workDate, createdAt, updatedAt',
        profiles: 'id',
        dailyReports: 'id, reportDate, createdAt',
        workAttachments: 'id, workId, createdAt',
        adminReports: 'id, startDate, endDate, createdAt, updatedAt',
        adminReportAttachments: 'id, reportId, createdAt',
        designMatchingReports: 'id, reportDate, createdAt, updatedAt',
      })
      .upgrade((tx) => {
        return tx
          .table('works')
          .toCollection()
          .modify((work: Record<string, unknown>) => {
            if (work.taskType !== 'design' && work.taskType !== 'general') {
              work.taskType = 'design'
            }
            if (typeof work.title !== 'string') {
              work.title = ''
            }
            const rawStatus = String(work.status || '')
            if (rawStatus === 'SELESAI' || rawStatus === 'REVISI SELESAI' || rawStatus === 'FINISHED') {
              work.status = 'FINISHED'
            } else if (
              rawStatus === 'PROGRESS' ||
              rawStatus === 'REVISI PROGRESS' ||
              rawStatus === 'IN_PROGRESS'
            ) {
              work.status = 'IN_PROGRESS'
            } else if (rawStatus !== 'TODO') {
              work.status = 'TODO'
            }
          })
      })
  }
}

export const db = new TracerLogDatabase()
