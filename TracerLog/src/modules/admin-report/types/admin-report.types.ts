export type AdminTaskStatus =
  | 'completed'
  | 'progress'
  | 'revision_completed'
  | 'revision_progress'
  | 'unknown'

export type ParsingStatus = 'valid' | 'needs_review' | 'invalid'

export type ParsingWarningType =
  | 'missing_designer_name'
  | 'missing_job_number'
  | 'missing_customer_or_description'
  | 'missing_status'
  | 'unrecognized_status'
  | 'invalid_job_number'
  | 'duplicate_job_number'
  | 'conflicting_status'
  | 'date_mismatch'
  | 'unrecognized_format'

export interface AdminTask {
  id: string
  jobNumber: string
  customer?: string
  description?: string
  originalStatus: string
  status: AdminTaskStatus
  parsingStatus: ParsingStatus
  rawText: string
}

export interface DesignerReport {
  id: string
  designerName: string
  division?: string
  position?: string
  reportDate?: string
  timeRange?: {
    start: string
    end: string
  }
  tasks: AdminTask[]
  rawText: string
}

export interface ParsingWarning {
  id: string
  type: ParsingWarningType
  message: string
  designerId?: string
  taskId?: string
  rawText?: string
}

export interface ParsingResult {
  designerReports: DesignerReport[]
  warnings: ParsingWarning[]
  validationStatus: ParsingStatus
  totalDesigners: number
  totalTasks: number
  validTaskCount: number
  reviewTaskCount: number
}

export interface AdminReport {
  id: string
  reportDate: string // YYYY-MM-DD (default mengikuti tanggal pilihan admin)
  rawText: string
  designerReports: DesignerReport[]
  warnings: ParsingWarning[]
  validationStatus: ParsingStatus
  generatedContent: string
  createdAt: string
  updatedAt: string
}

export interface CreateAdminReportDto {
  reportDate: string
  rawText?: string
  designerReports?: DesignerReport[]
  warnings?: ParsingWarning[]
  validationStatus?: ParsingStatus
  generatedContent?: string
}
