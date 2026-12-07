export interface CustomerCountItem {
  id: string
  customer: string
  count: number
}

export interface DesignerBreakdownItem {
  id: string
  designerName: string
  customers: CustomerCountItem[]
}

export interface DailyDesignReportDraft {
  reportDate: string // YYYY-MM-DD
  designers: DesignerBreakdownItem[]
}

export interface ProcessGroupItem {
  id: string
  title: string // e.g. 'Proses gambar', 'Proses matching', 'Proses layout'
  totalLabel: string // e.g. 'Total gambar', 'Total matching'
  items: CustomerCountItem[]
}

export interface DivisionUpdateReportDraft {
  reportDate: string // YYYY-MM-DD
  divisionLabel: string // e.g. 'rotary', 'digital'
  completedDrawings: number
  completedProofings: number
  processGroups: ProcessGroupItem[]
  notes: string[]
}

export interface CustomerRecapRow {
  customer: string
  total: number
}

export interface DailyRecapStorageState {
  designDraft: DailyDesignReportDraft
  divisionDraft: DivisionUpdateReportDraft
}
