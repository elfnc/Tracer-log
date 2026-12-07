import { format } from 'date-fns'
import type {
  DailyDesignReportDraft,
  DesignRotaryStorageState,
  RotaryUpdateReportDraft,
} from '../types/design-rotary.types'

export const DESIGN_ROTARY_STORAGE_KEY = 'tracerlog_admin_design_rotary_draft_v1'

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

export const DEFAULT_ROTARY_CUSTOMERS = ['Saleh', 'Jembes', 'GP'] as const

export const DEFAULT_ROTARY_NOTES = [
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

export function createDefaultRotaryUpdateDraft(dateStr?: string): RotaryUpdateReportDraft {
  const today = dateStr || format(new Date(), 'yyyy-MM-dd')
  return {
    reportDate: today,
    completedDrawings: 0,
    completedProofings: 0,
    onProcessDrawings: DEFAULT_ROTARY_CUSTOMERS.map((customer) => ({
      id: makeId(),
      customer,
      count: 0,
    })),
    onProcessMatchings: DEFAULT_ROTARY_CUSTOMERS.map((customer) => ({
      id: makeId(),
      customer,
      count: 0,
    })),
    notes: [...DEFAULT_ROTARY_NOTES],
  }
}

export function loadDesignRotaryState(): DesignRotaryStorageState {
  const today = format(new Date(), 'yyyy-MM-dd')
  const fallback: DesignRotaryStorageState = {
    designDraft: createDefaultDailyDesignDraft(today),
    rotaryDraft: createDefaultRotaryUpdateDraft(today),
  }

  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback
  }

  try {
    const raw = window.localStorage.getItem(DESIGN_ROTARY_STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<DesignRotaryStorageState>
    if (!parsed || typeof parsed !== 'object') return fallback

    return {
      designDraft:
        parsed.designDraft && Array.isArray(parsed.designDraft.designers)
          ? parsed.designDraft
          : fallback.designDraft,
      rotaryDraft:
        parsed.rotaryDraft &&
        Array.isArray(parsed.rotaryDraft.onProcessDrawings) &&
        Array.isArray(parsed.rotaryDraft.onProcessMatchings)
          ? {
              ...fallback.rotaryDraft,
              ...parsed.rotaryDraft,
              notes: Array.isArray(parsed.rotaryDraft.notes)
                ? parsed.rotaryDraft.notes
                : fallback.rotaryDraft.notes,
            }
          : fallback.rotaryDraft,
    }
  } catch {
    return fallback
  }
}

export function saveDesignRotaryState(state: DesignRotaryStorageState): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(DESIGN_ROTARY_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore storage quota errors
  }
}

export function resetCountsKeepStructure(
  state: DesignRotaryStorageState,
): DesignRotaryStorageState {
  const today = format(new Date(), 'yyyy-MM-dd')
  return {
    designDraft: {
      reportDate: today,
      designers: state.designDraft.designers.map((d) => ({
        ...d,
        customers: d.customers.map((c) => ({ ...c, count: 0 })),
      })),
    },
    rotaryDraft: {
      ...state.rotaryDraft,
      reportDate: today,
      completedDrawings: 0,
      completedProofings: 0,
      onProcessDrawings: state.rotaryDraft.onProcessDrawings.map((c) => ({ ...c, count: 0 })),
      onProcessMatchings: state.rotaryDraft.onProcessMatchings.map((c) => ({ ...c, count: 0 })),
    },
  }
}
