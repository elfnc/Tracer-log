import { format } from 'date-fns'
import type {
  DailyDesignReportDraft,
  DailyRecapStorageState,
  DivisionUpdateReportDraft,
} from '../types/daily-recap.types'

export const DAILY_RECAP_STORAGE_KEY = 'tracerlog_admin_daily_recap_draft_v1'
const LEGACY_STORAGE_KEY = 'tracerlog_admin_design_rotary_draft_v1'

export const DEFAULT_DESIGNER_NAMES = [
  'Elfrian',
  'Siswanto',
  'Ramli',
  'Heri',
  'Razka',
  'Ferdi',
  'Andre',
  'Edi',
] as const

export const DEFAULT_CUSTOMER_NAMES = ['GP', 'Saleh', 'Jembes'] as const

export const DIVISION_PRESETS = ['Rotary', 'Digital'] as const

export const DEFAULT_PROCESS_CUSTOMERS = ['Saleh', 'Jembes', 'GP'] as const

export const DEFAULT_DIVISION_NOTES = [
  'Gambar baru dan revisi',
  'Matching design baru dan tambah CW',
] as const

function makeId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function createDefaultDailyDesignDraft(dateStr?: string): DailyDesignReportDraft {
  const today = dateStr || format(new Date(), 'yyyy-MM-dd')
  return {
    reportDate: today,
    designers: DEFAULT_DESIGNER_NAMES.map((name) => ({
      id: makeId(),
      designerName: name,
      customers: [{ id: makeId(), customer: 'GP', count: 0 }],
    })),
  }
}

export function createDefaultDivisionUpdateDraft(dateStr?: string): DivisionUpdateReportDraft {
  const today = dateStr || format(new Date(), 'yyyy-MM-dd')
  return {
    reportDate: today,
    divisionLabel: 'Rotary',
    completedDrawings: 0,
    completedProofings: 0,
    processGroups: [
      {
        id: makeId(),
        title: 'Proses Gambar',
        totalLabel: 'Total Gambar',
        items: DEFAULT_PROCESS_CUSTOMERS.map((customer) => ({
          id: makeId(),
          customer,
          count: 0,
        })),
      },
      {
        id: makeId(),
        title: 'Proses Matching',
        totalLabel: 'Total Matching',
        items: DEFAULT_PROCESS_CUSTOMERS.map((customer) => ({
          id: makeId(),
          customer,
          count: 0,
        })),
      },
    ],
    notes: [...DEFAULT_DIVISION_NOTES],
  }
}

export function loadDailyRecapState(): DailyRecapStorageState {
  const today = format(new Date(), 'yyyy-MM-dd')
  const fallback: DailyRecapStorageState = {
    designDraft: createDefaultDailyDesignDraft(today),
    divisionDraft: createDefaultDivisionUpdateDraft(today),
  }

  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback
  }

  try {
    const raw =
      window.localStorage.getItem(DAILY_RECAP_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (!parsed || typeof parsed !== 'object') return fallback

    const rawDesign = parsed.designDraft as DailyDesignReportDraft | undefined
    const rawDivision = (parsed.divisionDraft ?? parsed.rotaryDraft) as
      | (Partial<DivisionUpdateReportDraft> & {
          onProcessDrawings?: { id: string; customer: string; count: number }[]
          onProcessMatchings?: { id: string; customer: string; count: number }[]
        })
      | undefined

    let divisionDraft = fallback.divisionDraft
    if (rawDivision && typeof rawDivision === 'object') {
      if (Array.isArray(rawDivision.processGroups)) {
        divisionDraft = {
          ...fallback.divisionDraft,
          ...rawDivision,
          divisionLabel:
            rawDivision.divisionLabel === 'rotary'
              ? 'Rotary'
              : rawDivision.divisionLabel === 'digital'
                ? 'Digital'
                : rawDivision.divisionLabel || 'Rotary',
          processGroups: rawDivision.processGroups,
          notes: Array.isArray(rawDivision.notes) ? rawDivision.notes : fallback.divisionDraft.notes,
        }
      } else if (
        Array.isArray(rawDivision.onProcessDrawings) &&
        Array.isArray(rawDivision.onProcessMatchings)
      ) {
        divisionDraft = {
          reportDate: rawDivision.reportDate || today,
          divisionLabel: 'Rotary',
          completedDrawings: rawDivision.completedDrawings || 0,
          completedProofings: rawDivision.completedProofings || 0,
          processGroups: [
            {
              id: makeId(),
              title: 'Proses Gambar',
              totalLabel: 'Total Gambar',
              items: rawDivision.onProcessDrawings,
            },
            {
              id: makeId(),
              title: 'Proses Matching',
              totalLabel: 'Total Matching',
              items: rawDivision.onProcessMatchings,
            },
          ],
          notes: Array.isArray(rawDivision.notes) ? rawDivision.notes : fallback.divisionDraft.notes,
        }
      }
    }

    return {
      designDraft:
        rawDesign && Array.isArray(rawDesign.designers) ? rawDesign : fallback.designDraft,
      divisionDraft,
    }
  } catch {
    return fallback
  }
}

export function saveDailyRecapState(state: DailyRecapStorageState): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(DAILY_RECAP_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore storage quota errors
  }
}

export function resetCountsKeepStructure(state: DailyRecapStorageState): DailyRecapStorageState {
  const today = format(new Date(), 'yyyy-MM-dd')
  return {
    designDraft: {
      reportDate: today,
      designers: state.designDraft.designers.map((d) => ({
        ...d,
        customers: d.customers.map((c) => ({ ...c, count: 0 })),
      })),
    },
    divisionDraft: {
      ...state.divisionDraft,
      reportDate: today,
      completedDrawings: 0,
      completedProofings: 0,
      processGroups: state.divisionDraft.processGroups.map((g) => ({
        ...g,
        items: g.items.map((c) => ({ ...c, count: 0 })),
      })),
    },
  }
}
