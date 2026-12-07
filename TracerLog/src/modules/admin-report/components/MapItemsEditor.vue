<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { ArrowDown, ArrowUp, Plus, Trash2, AlertTriangle } from '@lucide/vue'
import { DESIGN_TYPES, type DesignType } from '@/types'
import type { AdminMapItem } from '../types/admin-report.types'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = withDefaults(
  defineProps<{
    duplicateRNumbers?: string[]
    duplicateKeys?: string[]
  }>(),
  {
    duplicateRNumbers: () => [],
    duplicateKeys: () => [],
  },
)

const emit = defineEmits<{
  periodEdited: []
}>()

const items = defineModel<AdminMapItem[]>({ required: true })
const sppMonth = defineModel<string>('sppMonth', { default: '' })
const sppYear = defineModel<string>('sppYear', { default: '' })
const listRef = ref<HTMLElement | null>(null)
const sppYearInputRef = ref<HTMLInputElement | null>(null)

const formattedSppPeriod = computed(() => {
  const m = sppMonth.value.trim()
  const y = sppYear.value.trim()
  if (!m || !y) return ''
  return `${m.padStart(2, '0')}/${y.padStart(2, '0')}`
})

function handleSppMonthInput(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 2)
  sppMonth.value = digits
  emit('periodEdited')
  if (digits.length === 2) {
    sppYearInputRef.value?.focus()
    sppYearInputRef.value?.select()
  }
}

function handleSppYearInput(value: string) {
  sppYear.value = value.replace(/\D/g, '').slice(0, 2)
  emit('periodEdited')
}

const duplicateKeySet = computed(
  () => new Set(props.duplicateKeys.map((k) => k.trim().toLowerCase())),
)

function getFullCode(item: AdminMapItem): string {
  const r = item.rNumber.trim()
  if (!r) return ''
  if (/^[RSD]-/i.test(r)) return r
  return `${item.designType || 'R'}-${r}`
}

function getFullSpp(item: AdminMapItem): string {
  const spp = item.sppNumber.trim()
  if (!spp) return ''
  if (spp.includes('/')) return spp
  return formattedSppPeriod.value ? `${spp}/${formattedSppPeriod.value}` : spp
}

function isDuplicate(item: AdminMapItem): boolean {
  const code = getFullCode(item).toLowerCase()
  const spp = getFullSpp(item).toLowerCase()
  if (!code || !spp) return false
  return duplicateKeySet.value.has(`${code}::${spp}`)
}

function normalizeOrders(next: AdminMapItem[]): AdminMapItem[] {
  return next.map((item, idx) => ({ ...item, order: idx }))
}

function addItem() {
  const inheritedDesignType: DesignType =
    items.value[items.value.length - 1]?.designType || 'R'

  const next: AdminMapItem[] = [
    ...items.value,
    {
      id: crypto.randomUUID(),
      designType: inheritedDesignType,
      rNumber: '',
      sppNumber: '',
      order: items.value.length,
    },
  ]
  items.value = next

  nextTick(() => {
    const inputs = listRef.value?.querySelectorAll<HTMLInputElement>('input[data-field="rNumber"]')
    if (inputs && inputs.length > 0) {
      inputs[inputs.length - 1]?.focus()
    }
  })
}

function updateField(index: number, field: 'rNumber' | 'sppNumber', value: string) {
  const next = items.value.map((item, idx) =>
    idx === index ? { ...item, [field]: value } : item,
  )
  items.value = next
}

function updateDesignType(index: number, value: DesignType) {
  const next = items.value.map((item, idx) =>
    idx === index ? { ...item, designType: value } : item,
  )
  items.value = next
}

function removeItem(index: number) {
  const next = items.value.filter((_, idx) => idx !== index)
  items.value = normalizeOrders(next)
}

function moveItem(index: number, direction: -1 | 1) {
  const target = index + direction
  if (target < 0 || target >= items.value.length) return
  const next = [...items.value]
  const current = next[index]!
  next[index] = next[target]!
  next[target] = current
  items.value = normalizeOrders(next)
}

function handleSppEnter(index: number) {
  if (index === items.value.length - 1) {
    addItem()
  }
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 class="text-sm font-semibold text-ink">
          Daftar Map
          <span
            class="ml-1.5 inline-flex items-center rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-bold tabular-nums text-primary"
          >
            {{ items.length }} map
          </span>
        </h2>
        <p class="text-[11px] text-muted mt-0.5">
          Pilih prefix <span class="font-semibold text-ink-secondary">R- / S- / D-</span> &amp; ketik nomor SPP saja (tanpa <code class="font-mono">/</code>). Tekan <kbd class="rounded border border-line px-1 font-mono text-[10px]">Enter</kbd> di SPP untuk tambah baris.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div
          class="flex items-center gap-1 rounded-[6px] border border-line bg-app px-2 py-1 text-[11px]"
          title="Periode default bulan/tahun untuk nomor SPP"
        >
          <span class="text-muted font-medium">Periode SPP:</span>
          <input
            :value="sppMonth"
            type="text"
            inputmode="numeric"
            maxlength="2"
            placeholder="MM"
            aria-label="Bulan SPP default"
            class="w-6 bg-transparent text-center font-semibold tabular-nums text-ink focus:outline-none"
            @input="handleSppMonthInput(($event.target as HTMLInputElement).value)"
          />
          <span class="text-muted font-semibold">/</span>
          <input
            ref="sppYearInputRef"
            :value="sppYear"
            type="text"
            inputmode="numeric"
            maxlength="2"
            placeholder="YY"
            aria-label="Tahun SPP default"
            class="w-6 bg-transparent text-center font-semibold tabular-nums text-ink focus:outline-none"
            @input="handleSppYearInput(($event.target as HTMLInputElement).value)"
          />
        </div>

        <BaseButton type="button" size="sm" variant="secondary" @click="addItem">
          <Plus class="size-3.5" />
          <span>Tambah Map</span>
        </BaseButton>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-if="items.length === 0"
      class="rounded-[10px] border border-dashed border-line-strong bg-panel-elevated/40 p-6 text-center"
    >
      <p class="text-xs font-medium text-ink">Belum ada item map</p>
      <p class="mt-0.5 text-[11px] text-muted">
        Klik <strong>Tambah Map</strong> untuk mulai memasukkan Nomor Design dan Nomor SPP.
      </p>
      <BaseButton type="button" size="sm" variant="primary" class="mt-3" @click="addItem">
        <Plus class="size-3.5" />
        <span>Tambah Map Pertama</span>
      </BaseButton>
    </div>

    <!-- Compact Inline Rows -->
    <div v-else ref="listRef" class="space-y-2">
      <div
        v-for="(item, index) in items"
        :key="item.id"
        class="flex flex-col gap-2 rounded-[8px] border bg-panel/80 p-2.5 sm:flex-row sm:items-center"
        :class="
          isDuplicate(item)
            ? 'border-amber-400/70 bg-amber-50/40 dark:bg-amber-950/20'
            : 'border-line'
        "
      >
        <div class="flex items-center gap-2 flex-1 min-w-0">
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-panel-elevated text-[11px] font-bold tabular-nums text-ink-secondary"
          >
            {{ index + 1 }}
          </span>

          <div class="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
            <!-- Prefix + Number Only Input -->
            <div
              class="relative flex items-center rounded-[6px] border border-line bg-app focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
            >
              <select
                :value="item.designType || 'R'"
                aria-label="Prefix Kategori Design"
                class="h-full shrink-0 rounded-l-[5px] border-r border-line bg-panel-elevated/70 px-2 py-1.5 text-xs font-bold text-primary focus:outline-none cursor-pointer"
                @change="
                  updateDesignType(
                    index,
                    ($event.target as HTMLSelectElement).value as DesignType,
                  )
                "
              >
                <option v-for="dt in DESIGN_TYPES" :key="dt.value" :value="dt.value">
                  {{ dt.value }}-
                </option>
              </select>

              <input
                :value="item.rNumber"
                data-field="rNumber"
                type="text"
                placeholder="2609233"
                aria-label="Nomor Design"
                class="w-full min-w-0 bg-transparent px-2.5 py-1.5 text-xs font-semibold text-ink placeholder:text-muted focus:outline-none"
                @input="updateField(index, 'rNumber', ($event.target as HTMLInputElement).value)"
              />

              <span
                v-if="isDuplicate(item)"
                title="Nomor Design duplikat"
                class="pr-2 text-amber-600 dark:text-amber-400 shrink-0"
              >
                <AlertTriangle class="size-3.5" />
              </span>
            </div>

            <!-- SPP Number Input with auto /MM/YY suffix -->
            <div
              class="relative flex items-center rounded-[6px] border border-line bg-app focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
            >
              <span
                class="shrink-0 rounded-l-[5px] border-r border-line bg-panel-elevated/70 px-2 py-1.5 text-[11px] font-semibold text-muted select-none"
              >
                SPP
              </span>

              <input
                :value="item.sppNumber"
                data-field="sppNumber"
                type="text"
                placeholder="1595"
                aria-label="Nomor SPP"
                class="w-full min-w-0 bg-transparent px-2.5 py-1.5 text-xs font-medium text-ink placeholder:text-muted focus:outline-none"
                @input="updateField(index, 'sppNumber', ($event.target as HTMLInputElement).value)"
                @keydown.enter.prevent="handleSppEnter(index)"
              />

              <span
                v-if="formattedSppPeriod && !item.sppNumber.includes('/')"
                class="shrink-0 pr-2.5 text-[11px] font-medium tabular-nums text-muted select-none"
                title="Periode otomatis (ketik '/' manual jika baris ini berbeda)"
              >
                /{{ formattedSppPeriod }}
              </span>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-end gap-1 shrink-0">
          <button
            type="button"
            title="Geser ke atas"
            :disabled="index === 0"
            class="flex size-7 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:bg-panel-elevated hover:text-ink disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            @click="moveItem(index, -1)"
          >
            <ArrowUp class="size-3.5" />
          </button>
          <button
            type="button"
            title="Geser ke bawah"
            :disabled="index === items.length - 1"
            class="flex size-7 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:bg-panel-elevated hover:text-ink disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            @click="moveItem(index, 1)"
          >
            <ArrowDown class="size-3.5" />
          </button>
          <button
            type="button"
            title="Hapus baris map"
            class="flex size-7 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] transition-colors cursor-pointer"
            @click="removeItem(index)"
          >
            <Trash2 class="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
