export type TaskType = 'design' | 'general'
export type ReportTaskFilter = 'design' | 'general' | 'all'

export type DesignType = 'R' | 'S' | 'D'

export const DESIGN_TYPES: { label: string; value: DesignType; desc: string }[] = [
  { label: 'Rotary', value: 'R', desc: 'Rotary Printing' },
  { label: 'Sublim', value: 'S', desc: 'Sublimation' },
  { label: 'Direct', value: 'D', desc: 'Direct Printing' },
]

export type WorkStatus = 'TODO' | 'IN_PROGRESS' | 'FINISHED'

export const WORK_STATUSES: WorkStatus[] = ['TODO', 'IN_PROGRESS', 'FINISHED']

export const WORK_STATUS_LABELS: Record<WorkStatus, string> = {
  TODO: 'Belum dimulai',
  IN_PROGRESS: 'Progress',
  FINISHED: 'Selesai',
}

export interface Work {
  id: string
  taskType?: TaskType // 'design' | 'general' (default 'design' untuk data lama)
  title?: string // judul untuk general task
  designType?: DesignType // 'R' | 'S' | 'D' (default 'R' untuk design task)
  rNumber: string
  customer: string
  status: WorkStatus
  description: string // keterangan pekerjaan — masuk laporan, menggantikan status jika diisi
  notes: string // catatan internal — tidak masuk laporan
  workDate: string // YYYY-MM-DD
  createdAt: string // ISO
  updatedAt: string // ISO
}

export interface Profile {
  id: string
  name: string
  division: string
  position: string
  pinHash?: string
  pinSalt?: string
}

export interface DailyReport {
  id: string
  reportDate: string
  content: string
  createdAt: string
  updatedAt: string
}

export interface WorkAttachment {
  id: string
  workId: string
  blob: Blob
  fileName: string
  mimeType: string
  size: number
  createdAt: string // ISO
}
