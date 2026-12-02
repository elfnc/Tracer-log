<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { ArrowDown, ArrowUp, Plus, Trash2, AlertTriangle } from '@lucide/vue'
import type { AdminMapItem } from '../types/admin-report.types'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = withDefaults(
  defineProps<{
    duplicateRNumbers?: string[]
  }>(),
  {
    duplicateRNumbers: () => [],
  },
)

const items = defineModel<AdminMapItem[]>({ required: true })
const listRef = ref<HTMLElement | null>(null)

const duplicateSet = computed(
  () => new Set(props.duplicateRNumbers.map((r) => r.trim().toLowerCase())),
)

function isDuplicate(rNumber: string): boolean {
  const key = rNumber.trim().toLowerCase()
  return key.length > 0 && duplicateSet.value.has(key)
}

function normalizeOrders(next: AdminMapItem[]): AdminMapItem[] {
  return next.map((item, idx) => ({ ...item, order: idx }))
}

function addItem() {
  const next: AdminMapItem[] = [
    ...items.value,
    {
      id: crypto.randomUUID(),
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
          Tekan <kbd class="rounded border border-line px-1 font-mono text-[10px]">Enter</kbd> di kolom SPP baris terakhir untuk menambah baris baru.
        </p>
      </div>

      <BaseButton type="button" size="sm" variant="secondary" @click="addItem">
        <Plus class="size-3.5" />
        <span>Tambah Map</span>
      </BaseButton>
    </div>

    <!-- Empty State -->
    <div
      v-if="items.length === 0"
      class="rounded-[10px] border border-dashed border-line-strong bg-panel-elevated/40 p-6 text-center"
    >
      <p class="text-xs font-medium text-ink">Belum ada item map</p>
      <p class="mt-0.5 text-[11px] text-muted">
        Klik <strong>Tambah Map</strong> untuk mulai memasukkan Nomor R# dan Nomor SPP.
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
          isDuplicate(item.rNumber)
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
            <div class="relative">
              <input
                :value="item.rNumber"
                data-field="rNumber"
                type="text"
                placeholder="Nomor R# (cth: R-2609233)"
                aria-label="Nomor R#"
                class="w-full rounded-[6px] border border-line bg-app px-2.5 py-1.5 text-xs font-semibold text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                @input="updateField(index, 'rNumber', ($event.target as HTMLInputElement).value)"
              />
              <span
                v-if="isDuplicate(item.rNumber)"
                title="Nomor R# duplikat"
                class="absolute right-2 top-1/2 -translate-y-1/2 text-amber-600 dark:text-amber-400"
              >
                <AlertTriangle class="size-3.5" />
              </span>
            </div>

            <input
              :value="item.sppNumber"
              data-field="sppNumber"
              type="text"
              placeholder="Nomor SPP (cth: 1595/11/26)"
              aria-label="Nomor SPP"
              class="w-full rounded-[6px] border border-line bg-app px-2.5 py-1.5 text-xs font-medium text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              @input="updateField(index, 'sppNumber', ($event.target as HTMLInputElement).value)"
              @keydown.enter.prevent="handleSppEnter(index)"
            />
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
