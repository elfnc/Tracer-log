export type DesignType = 'R' | 'S' | 'D'

export const DESIGN_TYPES: { label: string; value: DesignType; desc: string }[] = [
  { label: 'Rotary', value: 'R', desc: 'Rotary Printing' },
  { label: 'Sublim', value: 'S', desc: 'Sublimation' },
  { label: 'Direct', value: 'D', desc: 'Direct Printing' },
]

export type WorkStatus = 'PROGRESS' | 'SELESAI'

export const WORK_STATUSES: WorkStatus[] = ['PROGRESS', 'SELESAI']

export interface Work {
  id: string
  designType?: DesignType // 'R' | 'S' | 'D' (default 'R' untuk data lama)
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

export type ReportImageTheme = 'pearl-glass' | 'clean-corporate' | 'clean-colorful'

export const REPORT_IMAGE_THEMES: {
  id: ReportImageTheme
  label: string
  desc: string
  swatches: [string, string, string]
}[] = [
  {
    id: 'pearl-glass',
    label: 'Pearl Glass',
    desc: 'Pastel lembut & glassmorphism',
    swatches: ['#9ADBE8', '#CDBDF4', '#5B5BD6'],
  },
  {
    id: 'clean-corporate',
    label: 'Clean Korporat',
    desc: 'Rapi dengan shape geometris',
    swatches: ['#F8FAFC', '#1E3A8A', '#2563EB'],
  },
  {
    id: 'clean-colorful',
    label: 'Clean Colorful',
    desc: 'Ceria dengan ornamen background',
    swatches: ['#FFFDF9', '#FB7185', '#38BDF8'],
  },
]
