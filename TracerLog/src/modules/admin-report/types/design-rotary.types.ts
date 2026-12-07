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

export interface RotaryUpdateReportDraft {
  reportDate: string // YYYY-MM-DD
  completedDrawings: number
  completedProofings: number
  onProcessDrawings: CustomerCountItem[]
  onProcessMatchings: CustomerCountItem[]
  notes: string[]
}

export interface CustomerRecapRow {
  customer: string
  total: number
}

export interface DesignRotaryStorageState {
  designDraft: DailyDesignReportDraft
  rotaryDraft: RotaryUpdateReportDraft
}
