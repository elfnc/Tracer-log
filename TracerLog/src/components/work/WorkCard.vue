<script setup lang="ts">
import { FileText, Calendar, Image, CheckCircle2, RotateCcw } from '@lucide/vue'
import { format, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'
import type { Work } from '@/types'
import WorkStatusBadge from './WorkStatusBadge.vue'

withDefaults(
  defineProps<{
    work: Work
    showStatus?: boolean
    draggable?: boolean
    attachmentCount?: number
    showQuickToggle?: boolean
  }>(),
  {
    showStatus: false,
    draggable: false,
    attachmentCount: 0,
    showQuickToggle: false,
  },
)

defineEmits<{
  (e: 'click', work: Work): void
  (e: 'dragstart', event: DragEvent, work: Work): void
  (e: 'dragend', event: DragEvent, work: Work): void
  (e: 'toggleStatus', work: Work): void
}>()

function formatDisplayDate(dateStr: string) {
  try {
    const d = parseISO(dateStr)
    return format(d, 'd MMM yyyy', { locale: id })
  } catch {
    return dateStr
  }
}
</script>

<template>
  <div
    role="button"
    tabindex="0"
    :draggable="draggable"
    class="group flex flex-col gap-2 rounded-[10px] border border-line bg-panel p-3.5 text-left shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md active:scale-[0.99] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
    :class="draggable ? 'cursor-grab active:cursor-grabbing select-none' : 'cursor-pointer'"
    @click="$emit('click', work)"
    @keydown.enter="$emit('click', work)"
    @keydown.space.prevent="$emit('click', work)"
    @dragstart="$emit('dragstart', $event, work)"
    @dragend="$emit('dragend', $event, work)"
  >
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0 flex-1">
        <span class="text-sm font-semibold tracking-tight text-ink group-hover:text-primary transition-colors">
          {{ work.designType || 'R' }}-{{ work.rNumber }}
        </span>
        <p class="text-xs font-medium text-ink-secondary truncate">
          {{ work.customer }}
        </p>
        <p
          v-if="work.description && work.description.trim()"
          class="text-[11px] text-muted truncate mt-0.5"
          :title="work.description"
        >
          {{ work.description }}
        </p>
      </div>

      <div class="flex items-center gap-1.5 shrink-0">
        <!-- Indikator jumlah lampiran gambar -->
        <span
          v-if="attachmentCount > 0"
          :title="`${attachmentCount} lampiran gambar`"
          class="inline-flex items-center gap-1 rounded-[4px] bg-primary-light px-1.5 py-0.5 text-[10px] font-semibold text-primary"
        >
          <Image class="size-3" />
          <span>{{ attachmentCount }}</span>
        </span>
        <!-- Indikator catatan internal jika ada catatan -->
        <span
          v-if="work.notes && work.notes.trim().length > 0"
          title="Tersedia catatan internal"
          class="flex size-5 items-center justify-center rounded-[4px] bg-primary-light text-primary"
        >
          <FileText class="size-3" />
        </span>
      </div>
    </div>

    <div class="flex items-center justify-between gap-2 pt-1 border-t border-line/60 text-[11px] text-muted">
      <div class="flex items-center gap-1.5">
        <Calendar class="size-3 shrink-0" />
        <span>{{ formatDisplayDate(work.workDate) }}</span>
      </div>

      <div class="flex items-center gap-1.5">
        <WorkStatusBadge v-if="showStatus" :status="work.status" />
        <button
          v-if="showQuickToggle"
          type="button"
          :title="work.status === 'PROGRESS' ? 'Tandai Selesai' : 'Kembalikan ke Progress'"
          class="inline-flex items-center gap-1 rounded-[6px] border border-line bg-panel-elevated/70 px-2 py-0.5 text-[11px] font-medium text-ink-secondary transition-colors cursor-pointer"
          :class="
            work.status === 'PROGRESS'
              ? 'hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:border-emerald-400/30 dark:hover:bg-emerald-400/15 dark:hover:text-emerald-300'
              : 'hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 dark:hover:border-amber-400/30 dark:hover:bg-amber-400/15 dark:hover:text-amber-300'
          "
          @click.stop="$emit('toggleStatus', work)"
        >
          <CheckCircle2 v-if="work.status === 'PROGRESS'" class="size-3" />
          <RotateCcw v-else class="size-3" />
          <span>{{ work.status === 'PROGRESS' ? 'Tandai Selesai' : 'Kembalikan' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
