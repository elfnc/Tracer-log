<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  Check,
  Copy,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Settings2,
  Trash2,
  Users,
} from '@lucide/vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import type {
  CustomerCountItem,
  DailyRecapStorageState,
} from '../types/daily-recap.types'
import {
  DEFAULT_CUSTOMER_NAMES,
  DEFAULT_PROCESS_CUSTOMERS,
  DIVISION_PRESETS,
  loadDailyRecapState,
  resetCountsKeepStructure,
  saveDailyRecapState,
} from '../utils/dailyRecapDefaults'
import {
  aggregateCustomerRecap,
  generateDailyDesignReportText,
  generateDivisionUpdateReportText,
  getDesignerTotal,
  sanitizeCount,
  sumCustomerItems,
} from '../utils/dailyRecapFormatter'

const emit = defineEmits<{
  (e: 'toast', message: string): void
}>()

const state = ref<DailyRecapStorageState>(loadDailyRecapState())
const copiedKey = ref<'design' | 'division' | 'all' | null>(null)

watch(
  state,
  (next) => {
    saveDailyRecapState(next)
  },
  { deep: true },
)

const designRecap = computed(() => aggregateCustomerRecap(state.value.designDraft.designers))
const processSummaries = computed(() =>
  state.value.divisionDraft.processGroups
    .filter((g) => g.title.trim().length > 0)
    .map((g) => ({
      id: g.id,
      label: g.totalLabel.trim() || g.title.trim(),
      total: sumCustomerItems(g.items),
    })),
)

const generatedDesignText = computed(() => generateDailyDesignReportText(state.value.designDraft))
const generatedDivisionText = computed(() =>
  generateDivisionUpdateReportText(state.value.divisionDraft),
)

function addDesigner() {
  state.value.designDraft.designers.push({
    id: crypto.randomUUID(),
    designerName: '',
    customers: [{ id: crypto.randomUUID(), customer: 'GP', count: 0 }],
  })
}

function removeDesigner(index: number) {
  state.value.designDraft.designers.splice(index, 1)
}

function addDesignerCustomer(designerIndex: number) {
  const designer = state.value.designDraft.designers[designerIndex]
  if (!designer) return
  const existing = new Set(designer.customers.map((c) => c.customer.trim().toLowerCase()))
  const nextSuggestion =
    DEFAULT_CUSTOMER_NAMES.find((name) => !existing.has(name.toLowerCase())) || ''

  designer.customers.push({
    id: crypto.randomUUID(),
    customer: nextSuggestion,
    count: 0,
  })
}

function removeDesignerCustomer(designerIndex: number, customerIndex: number) {
  const designer = state.value.designDraft.designers[designerIndex]
  if (!designer) return
  designer.customers.splice(customerIndex, 1)
}

function stepCount(item: CustomerCountItem, delta: number) {
  item.count = sanitizeCount((item.count || 0) + delta)
}

function stepDivisionMetric(field: 'completedDrawings' | 'completedProofings', delta: number) {
  state.value.divisionDraft[field] = sanitizeCount((state.value.divisionDraft[field] || 0) + delta)
}

function addProcessGroup() {
  state.value.divisionDraft.processGroups.push({
    id: crypto.randomUUID(),
    title: 'Proses Baru',
    totalLabel: 'Total Proses',
    items: DEFAULT_PROCESS_CUSTOMERS.map((customer) => ({
      id: crypto.randomUUID(),
      customer,
      count: 0,
    })),
  })
}

function removeProcessGroup(groupIndex: number) {
  state.value.divisionDraft.processGroups.splice(groupIndex, 1)
}

function addProcessRow(groupIndex: number) {
  const group = state.value.divisionDraft.processGroups[groupIndex]
  if (!group) return
  group.items.push({
    id: crypto.randomUUID(),
    customer: '',
    count: 0,
  })
}

function removeProcessRow(groupIndex: number, itemIndex: number) {
  const group = state.value.divisionDraft.processGroups[groupIndex]
  if (!group) return
  group.items.splice(itemIndex, 1)
}

function addDivisionNote() {
  state.value.divisionDraft.notes.push('')
}

function removeDivisionNote(index: number) {
  state.value.divisionDraft.notes.splice(index, 1)
}

function handleResetCounts() {
  state.value = resetCountsKeepStructure(state.value)
  emit('toast', 'Angka laporan hari ini direset ke 0 (daftar nama tetap tersimpan).')
}

async function copyText(kind: 'design' | 'division' | 'all') {
  const text =
    kind === 'design'
      ? generatedDesignText.value
      : kind === 'division'
        ? generatedDivisionText.value
        : `${generatedDesignText.value}\n\n${generatedDivisionText.value}`

  try {
    await navigator.clipboard.writeText(text)
    copiedKey.value = kind
    emit(
      'toast',
      kind === 'design'
        ? 'Laporan Desain berhasil disalin!'
        : kind === 'division'
          ? 'Update Design berhasil disalin!'
          : 'Kedua laporan berhasil disalin!',
    )
    setTimeout(() => {
      if (copiedKey.value === kind) copiedKey.value = null
    }, 2000)
  } catch {
    emit('toast', 'Gagal menyalin teks ke clipboard.')
  }
}
</script>

<template>
  <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
    <datalist id="design-customer-suggestions">
      <option v-for="cust in DEFAULT_CUSTOMER_NAMES" :key="cust" :value="cust" />
    </datalist>

    <!-- Left Pane: Forms -->
    <div class="min-w-0 lg:col-span-7 space-y-5">
      <!-- Section 1: Laporan Desain Harian -->
      <section class="glass-card rounded-[12px] p-4 sm:p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div class="flex items-center gap-2">
            <Users class="size-4 text-primary" />
            <div>
              <h2 class="text-sm font-semibold text-ink">
                Laporan Desain Harian
                <span
                  class="ml-1.5 inline-flex items-center rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-bold tabular-nums text-primary"
                >
                  {{ designRecap.grandTotal }} desain
                </span>
              </h2>
              <p class="text-[11px] text-muted">
                Isi jumlah desain per customer untuk setiap desainer; rekap otomatis terhitung.
              </p>
            </div>
          </div>

          <BaseButton type="button" size="sm" variant="secondary" @click="addDesigner">
            <Plus class="size-3.5" />
            <span>Tambah Desainer</span>
          </BaseButton>
        </div>

        <div class="max-w-xs">
          <BaseInput
            v-model="state.designDraft.reportDate"
            label="Tanggal Laporan Desain"
            type="date"
          />
        </div>

        <div class="space-y-3">
          <div
            v-for="(designer, dIdx) in state.designDraft.designers"
            :key="designer.id"
            class="rounded-[10px] border border-line bg-panel/75 p-3 space-y-2.5"
          >
            <div class="flex items-center gap-2">
              <span
                class="flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-panel-elevated text-[11px] font-bold tabular-nums text-ink-secondary"
              >
                {{ dIdx + 1 }}
              </span>

              <input
                v-model="designer.designerName"
                type="text"
                placeholder="Nama desainer (cth: Elfrian)"
                aria-label="Nama desainer"
                class="flex-1 min-w-0 rounded-[6px] border border-line bg-app px-2.5 py-1.5 text-xs font-semibold text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />

              <span
                class="shrink-0 rounded-full bg-panel-elevated px-2.5 py-1 text-[11px] font-bold tabular-nums text-ink-secondary"
              >
                {{ getDesignerTotal(designer) }} desain
              </span>

              <button
                type="button"
                title="Hapus desainer"
                class="flex size-7 shrink-0 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] transition-colors cursor-pointer"
                @click="removeDesigner(dIdx)"
              >
                <Trash2 class="size-3.5" />
              </button>
            </div>

            <div class="pl-8 space-y-2">
              <div
                v-for="(cust, cIdx) in designer.customers"
                :key="cust.id"
                class="flex flex-wrap items-center gap-2"
              >
                <div
                  class="flex flex-1 min-w-[140px] items-center rounded-[6px] border border-line bg-app focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
                >
                  <span
                    class="shrink-0 rounded-l-[5px] border-r border-line bg-panel-elevated/70 px-2 py-1 text-[11px] font-medium text-muted select-none"
                  >
                    Cust
                  </span>
                  <input
                    v-model="cust.customer"
                    type="text"
                    list="design-customer-suggestions"
                    placeholder="GP / Saleh / Jembes"
                    aria-label="Nama customer"
                    class="w-full min-w-0 bg-transparent px-2 py-1 text-xs text-ink placeholder:text-muted focus:outline-none"
                  />
                </div>

                <div class="flex items-center rounded-[6px] border border-line bg-app">
                  <button
                    type="button"
                    aria-label="Kurangi jumlah desain"
                    class="flex size-7 items-center justify-center text-muted hover:text-ink cursor-pointer"
                    @click="stepCount(cust, -1)"
                  >
                    <Minus class="size-3" />
                  </button>
                  <input
                    :value="cust.count"
                    type="number"
                    min="0"
                    aria-label="Jumlah desain"
                    class="w-12 bg-transparent text-center text-xs font-bold tabular-nums text-ink focus:outline-none"
                    @input="
                      cust.count = sanitizeCount(
                        Number(($event.target as HTMLInputElement).value),
                      )
                    "
                  />
                  <button
                    type="button"
                    aria-label="Tambah jumlah desain"
                    class="flex size-7 items-center justify-center text-muted hover:text-ink cursor-pointer"
                    @click="stepCount(cust, 1)"
                  >
                    <Plus class="size-3" />
                  </button>
                </div>

                <button
                  type="button"
                  title="Hapus baris customer"
                  class="flex size-7 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] transition-colors cursor-pointer"
                  @click="removeDesignerCustomer(dIdx, cIdx)"
                >
                  <Trash2 class="size-3" />
                </button>
              </div>

              <button
                type="button"
                class="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer"
                @click="addDesignerCustomer(dIdx)"
              >
                <Plus class="size-3" />
                <span>Tambah Customer</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 2: Update Design (Rotary / Digital / Custom) -->
      <section class="glass-card rounded-[12px] p-4 sm:p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div class="flex items-center gap-2">
            <Settings2 class="size-4 text-primary" />
            <div>
              <h2 class="text-sm font-semibold text-ink">
                Update Design ({{ state.divisionDraft.divisionLabel || 'Rotary' }})
              </h2>
              <p class="text-[11px] text-muted">
                Fleksibel untuk divisi Rotary, Digital, maupun kategori proses kustom.
              </p>
            </div>
          </div>

          <BaseButton type="button" size="sm" variant="secondary" @click="addProcessGroup">
            <Plus class="size-3.5" />
            <span>Tambah Grup Proses</span>
          </BaseButton>
        </div>

        <!-- Division Preset & Input -->
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label class="block text-xs font-medium text-ink-secondary">Divisi / Kategori</label>
            <div class="flex items-center gap-2">
              <div class="inline-flex shrink-0 rounded-[8px] border border-line bg-panel p-0.5">
                <button
                  v-for="preset in DIVISION_PRESETS"
                  :key="preset"
                  type="button"
                  class="rounded-[6px] px-2.5 py-1 text-[11px] font-semibold capitalize transition-colors cursor-pointer"
                  :class="
                    state.divisionDraft.divisionLabel.trim().toLowerCase() === preset.toLowerCase()
                      ? 'bg-primary text-[var(--on-primary)]'
                      : 'text-ink-secondary hover:text-ink'
                  "
                  @click="state.divisionDraft.divisionLabel = preset"
                >
                  {{ preset }}
                </button>
              </div>
              <input
                v-model="state.divisionDraft.divisionLabel"
                type="text"
                placeholder="Rotary / Digital"
                aria-label="Nama divisi update design"
                class="w-full min-w-0 rounded-[8px] border border-line bg-app px-2.5 py-1.5 text-xs font-medium text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <BaseInput
            v-model="state.divisionDraft.reportDate"
            label="Tanggal Update"
            type="date"
          />
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label class="block text-xs font-medium text-ink-secondary">Gambar selesai</label>
            <div class="flex items-center rounded-[8px] border border-line bg-app">
              <button
                type="button"
                class="flex size-9 items-center justify-center text-muted hover:text-ink cursor-pointer"
                @click="stepDivisionMetric('completedDrawings', -1)"
              >
                <Minus class="size-3.5" />
              </button>
              <input
                :value="state.divisionDraft.completedDrawings"
                type="number"
                min="0"
                aria-label="Gambar selesai"
                class="w-full bg-transparent text-center text-sm font-bold tabular-nums text-ink focus:outline-none"
                @input="
                  state.divisionDraft.completedDrawings = sanitizeCount(
                    Number(($event.target as HTMLInputElement).value),
                  )
                "
              />
              <button
                type="button"
                class="flex size-9 items-center justify-center text-muted hover:text-ink cursor-pointer"
                @click="stepDivisionMetric('completedDrawings', 1)"
              >
                <Plus class="size-3.5" />
              </button>
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="block text-xs font-medium text-ink-secondary">Proofingan selesai</label>
            <div class="flex items-center rounded-[8px] border border-line bg-app">
              <button
                type="button"
                class="flex size-9 items-center justify-center text-muted hover:text-ink cursor-pointer"
                @click="stepDivisionMetric('completedProofings', -1)"
              >
                <Minus class="size-3.5" />
              </button>
              <input
                :value="state.divisionDraft.completedProofings"
                type="number"
                min="0"
                aria-label="Proofingan selesai"
                class="w-full bg-transparent text-center text-sm font-bold tabular-nums text-ink focus:outline-none"
                @input="
                  state.divisionDraft.completedProofings = sanitizeCount(
                    Number(($event.target as HTMLInputElement).value),
                  )
                "
              />
              <button
                type="button"
                class="flex size-9 items-center justify-center text-muted hover:text-ink cursor-pointer"
                @click="stepDivisionMetric('completedProofings', 1)"
              >
                <Plus class="size-3.5" />
              </button>
            </div>
          </div>
        </div>

        <!-- Flexible On Proses Groups -->
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div
            v-for="(group, gIdx) in state.divisionDraft.processGroups"
            :key="group.id"
            class="rounded-[10px] border border-line bg-panel/75 p-3 space-y-2.5"
          >
            <div class="flex items-center justify-between gap-2">
              <input
                v-model="group.title"
                type="text"
                placeholder="Nama proses (cth: Proses gambar)"
                aria-label="Nama grup proses"
                class="flex-1 min-w-0 rounded-[6px] border border-line bg-app px-2 py-1 text-xs font-semibold text-ink focus:border-primary focus:outline-none"
              />
              <span
                class="shrink-0 rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-bold tabular-nums text-primary"
              >
                {{ sumCustomerItems(group.items) }}
              </span>
              <button
                type="button"
                title="Hapus grup proses"
                class="flex size-7 shrink-0 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] cursor-pointer"
                @click="removeProcessGroup(gIdx)"
              >
                <Trash2 class="size-3" />
              </button>
            </div>

            <input
              v-model="group.totalLabel"
              type="text"
              placeholder="Label total (cth: Total gambar)"
              aria-label="Label total grup proses"
              class="w-full rounded-[6px] border border-line/80 bg-app/70 px-2 py-1 text-[11px] text-ink-secondary placeholder:text-muted focus:border-primary focus:outline-none"
            />

            <div class="space-y-2">
              <div
                v-for="(item, idx) in group.items"
                :key="item.id"
                class="flex items-center gap-2"
              >
                <input
                  v-model="item.customer"
                  type="text"
                  list="design-customer-suggestions"
                  placeholder="Customer"
                  aria-label="Customer proses"
                  class="flex-1 min-w-0 rounded-[6px] border border-line bg-app px-2.5 py-1.5 text-xs text-ink placeholder:text-muted focus:border-primary focus:outline-none"
                />
                <div class="flex items-center rounded-[6px] border border-line bg-app">
                  <button
                    type="button"
                    class="flex size-7 items-center justify-center text-muted hover:text-ink cursor-pointer"
                    @click="stepCount(item, -1)"
                  >
                    <Minus class="size-3" />
                  </button>
                  <input
                    :value="item.count"
                    type="number"
                    min="0"
                    aria-label="Jumlah proses"
                    class="w-11 bg-transparent text-center text-xs font-bold tabular-nums text-ink focus:outline-none"
                    @input="
                      item.count = sanitizeCount(
                        Number(($event.target as HTMLInputElement).value),
                      )
                    "
                  />
                  <button
                    type="button"
                    class="flex size-7 items-center justify-center text-muted hover:text-ink cursor-pointer"
                    @click="stepCount(item, 1)"
                  >
                    <Plus class="size-3" />
                  </button>
                </div>
                <button
                  type="button"
                  title="Hapus baris"
                  class="flex size-7 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] cursor-pointer"
                  @click="removeProcessRow(gIdx, idx)"
                >
                  <Trash2 class="size-3" />
                </button>
              </div>
            </div>

            <button
              type="button"
              class="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer"
              @click="addProcessRow(gIdx)"
            >
              <Plus class="size-3" />
              <span>Tambah Customer</span>
            </button>
          </div>
        </div>

        <!-- Notes -->
        <div class="space-y-2 border-t border-line pt-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-ink">Catatan Tambahan</span>
            <button
              type="button"
              class="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer"
              @click="addDivisionNote"
            >
              <Plus class="size-3" />
              <span>Tambah Catatan</span>
            </button>
          </div>

          <div class="space-y-2">
            <div
              v-for="(_, nIdx) in state.divisionDraft.notes"
              :key="nIdx"
              class="flex items-center gap-2"
            >
              <input
                v-model="state.divisionDraft.notes[nIdx]"
                type="text"
                placeholder="Catatan..."
                aria-label="Catatan update design"
                class="flex-1 rounded-[6px] border border-line bg-app px-2.5 py-1.5 text-xs text-ink placeholder:text-muted focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                title="Hapus catatan"
                class="flex size-7 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] cursor-pointer"
                @click="removeDivisionNote(nIdx)"
              >
                <Trash2 class="size-3" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Right Pane: Live Previews & Quick Actions -->
    <div class="min-w-0 lg:col-span-5 lg:sticky lg:top-24 space-y-4">
      <!-- Recap Summary Card -->
      <section class="glass-card rounded-[12px] p-4 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <Layers class="size-4 text-primary" />
            <h2 class="text-sm font-semibold text-ink">Ringkasan Otomatis</h2>
          </div>
          <BaseButton type="button" size="sm" variant="secondary" @click="handleResetCounts">
            <RotateCcw class="size-3.5" />
            <span>Reset Angka</span>
          </BaseButton>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <span
            v-for="row in designRecap.rows"
            :key="row.customer"
            class="rounded-full border border-line bg-panel-elevated/70 px-2.5 py-1 text-[11px] font-semibold text-ink"
          >
            Cust {{ row.customer }}: {{ row.total }}
          </span>
          <span v-if="designRecap.rows.length === 0" class="text-[11px] text-muted">
            Belum ada jumlah desain terisi.
          </span>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
          <div class="rounded-[8px] border border-line bg-panel-elevated/50 px-2.5 py-2">
            <span class="text-[10px] text-muted block">Total Desain</span>
            <strong class="text-sm font-bold tabular-nums text-ink">{{ designRecap.grandTotal }}</strong>
          </div>
          <div
            v-for="summary in processSummaries"
            :key="summary.id"
            class="rounded-[8px] border border-line bg-panel-elevated/50 px-2.5 py-2"
          >
            <span class="text-[10px] text-muted block truncate">{{ summary.label }}</span>
            <strong class="text-sm font-bold tabular-nums text-ink">{{ summary.total }}</strong>
          </div>
        </div>
      </section>

      <!-- Preview 1: Laporan Desain -->
      <section class="glass-card rounded-[12px] overflow-hidden">
        <div class="flex items-center justify-between border-b border-line bg-panel-elevated/60 px-4 py-2.5">
          <span class="text-xs font-semibold uppercase tracking-wider text-ink">
            Preview Laporan Desain
          </span>
          <BaseButton type="button" size="sm" variant="primary" @click="copyText('design')">
            <component :is="copiedKey === 'design' ? Check : Copy" class="size-3.5" />
            <span>{{ copiedKey === 'design' ? 'Tersalin!' : 'Salin Desain' }}</span>
          </BaseButton>
        </div>

        <div class="p-3 sm:p-4 bg-app/30">
          <div
            class="max-h-72 overflow-y-auto rounded-[8px] border border-line/80 bg-panel p-3.5 font-mono text-xs leading-relaxed text-ink select-text"
          >
            <pre class="font-mono whitespace-pre-wrap break-words">{{ generatedDesignText }}</pre>
          </div>
        </div>
      </section>

      <!-- Preview 2: Update Design (Rotary / Digital) -->
      <section class="glass-card rounded-[12px] overflow-hidden">
        <div class="flex items-center justify-between border-b border-line bg-panel-elevated/60 px-4 py-2.5">
          <span class="text-xs font-semibold uppercase tracking-wider text-ink">
            Preview Update ({{ state.divisionDraft.divisionLabel || 'Rotary' }})
          </span>
          <BaseButton type="button" size="sm" variant="primary" @click="copyText('division')">
            <component :is="copiedKey === 'division' ? Check : Copy" class="size-3.5" />
            <span>{{ copiedKey === 'division' ? 'Tersalin!' : 'Salin Update' }}</span>
          </BaseButton>
        </div>

        <div class="p-3 sm:p-4 bg-app/30">
          <div
            class="max-h-72 overflow-y-auto rounded-[8px] border border-line/80 bg-panel p-3.5 font-mono text-xs leading-relaxed text-ink select-text"
          >
            <pre class="font-mono whitespace-pre-wrap break-words">{{ generatedDivisionText }}</pre>
          </div>
        </div>

        <div class="border-t border-line/70 px-4 py-2.5 flex justify-end">
          <BaseButton type="button" size="sm" variant="secondary" @click="copyText('all')">
            <component :is="copiedKey === 'all' ? Check : Copy" class="size-3.5" />
            <span>{{ copiedKey === 'all' ? 'Semua Tersalin!' : 'Salin Keduanya' }}</span>
          </BaseButton>
        </div>
      </section>
    </div>
  </div>
</template>
