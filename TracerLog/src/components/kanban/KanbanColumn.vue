<script setup lang="ts">
import { ref } from 'vue'
import { Plus } from '@lucide/vue'
import { WORK_STATUS_LABELS, type Work, type WorkStatus } from '@/types'
import WorkCard from '@/components/work/WorkCard.vue'

const props = withDefaults(
  defineProps<{
    status: WorkStatus
    works: Work[]
    attachmentCounts?: Record<string, number>
    showQuickToggle?: boolean
  }>(),
  {
    attachmentCounts: () => ({}),
    showQuickToggle: false,
  },
)

const emit = defineEmits<{
  (e: 'cardClick', work: Work): void
  (e: 'cardDrop', workId: string, targetStatus: WorkStatus): void
  (e: 'quickAdd', status: WorkStatus): void
  (e: 'toggleStatus', work: Work): void
}>()

const isDragOver = ref(false)

const columnTheme: Record<WorkStatus, { dot: string; border: string; count: string }> = {
  TODO: {
    dot: 'bg-slate-400',
    border: 'border-t-slate-400',
    count: 'bg-slate-100/80 text-slate-700 border-slate-200/80 dark:bg-slate-400/15 dark:text-slate-300 dark:border-slate-400/20',
  },
  IN_PROGRESS: {
    dot: 'bg-amber-500',
    border: 'border-t-amber-500',
    count: 'bg-amber-100/80 text-amber-800 border-amber-200/80 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/20',
  },
  FINISHED: {
    dot: 'bg-emerald-500',
    border: 'border-t-emerald-500',
    count: 'bg-emerald-100/80 text-emerald-800 border-emerald-200/80 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/20',
  },
}

function onDragStart(e: DragEvent, work: Work) {
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', work.id)
  }
}

function onDragOver(e: DragEvent) {
  e.preventDefault()
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'move'
  }
  isDragOver.value = true
}

function onDragLeave(e: DragEvent) {
  const currentTarget = e.currentTarget as HTMLElement
  const relatedTarget = e.relatedTarget as HTMLElement
  if (!currentTarget.contains(relatedTarget)) {
    isDragOver.value = false
  }
}

function onDrop(e: DragEvent) {
  e.preventDefault()
  isDragOver.value = false
  const workId = e.dataTransfer?.getData('text/plain')
  if (workId) {
    emit('cardDrop', workId, props.status)
  }
}
</script>

<template>
  <div
    class="glass-card flex flex-col w-full min-w-0 rounded-[12px] transition-all duration-150 border-t-4"
    :class="[
      columnTheme[status].border,
      isDragOver ? 'ring-2 ring-primary bg-primary-light/20 border-primary' : '',
    ]"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <!-- Column Header -->
    <div class="flex items-center justify-between px-3.5 py-3 rounded-t-[11px] bg-panel-elevated/75 border-b border-line/70">
      <div class="flex items-center gap-2">
        <span class="size-2.5 rounded-full ring-2 ring-panel" :class="columnTheme[status].dot" />
        <h3 class="text-xs font-bold tracking-wider text-ink uppercase">
          {{ WORK_STATUS_LABELS[status] }}
        </h3>
        <span
          class="inline-flex items-center justify-center rounded-full border px-2 py-0.5 text-[11px] font-bold tabular-nums"
          :class="columnTheme[status].count"
        >
          {{ works.length }}
        </span>
      </div>

      <button
        type="button"
        title="Tambah pekerjaan di status ini"
        class="flex size-7 items-center justify-center rounded-[8px] text-muted hover:bg-primary-light hover:text-primary transition-colors cursor-pointer"
        @click="emit('quickAdd', status)"
      >
        <Plus class="size-4" />
      </button>
    </div>

    <!-- Droppable Cards List -->
    <div class="flex-1 p-2.5 space-y-2.5 overflow-y-auto max-h-[calc(100vh-270px)] min-h-[140px] bg-panel-elevated/25">
      <!-- Empty State -->
      <div
        v-if="works.length === 0"
        class="flex h-32 flex-col items-center justify-center rounded-[8px] border border-dashed border-line/80 p-4 text-center transition-colors"
        :class="isDragOver ? 'bg-primary-light/30 border-primary text-primary' : 'text-muted'"
      >
        <p class="text-xs font-medium">
          {{ isDragOver ? 'Lepaskan kartu di sini' : 'Belum ada pekerjaan' }}
        </p>
        <p class="mt-0.5 text-[11px] opacity-75">
          {{ isDragOver ? 'Status otomatis diperbarui' : 'Tarik kartu ke kolom ini' }}
        </p>
      </div>

      <!-- Work Cards -->
      <WorkCard
        v-for="work in works"
        :key="work.id"
        :work="work"
        :attachment-count="attachmentCounts[work.id] || 0"
        :show-quick-toggle="showQuickToggle"
        draggable
        @click="emit('cardClick', work)"
        @dragstart="onDragStart"
        @toggle-status="emit('toggleStatus', work)"
      />
    </div>

    <!-- Bottom Action -->
    <div class="p-2 border-t border-line/60 bg-panel-elevated/40 rounded-b-[11px]">
      <button
        type="button"
        class="flex w-full items-center justify-center gap-1.5 rounded-[8px] py-1.5 text-xs font-semibold text-ink-secondary hover:bg-primary-light hover:text-primary transition-colors cursor-pointer"
        @click="emit('quickAdd', status)"
      >
        <Plus class="size-3.5" />
        <span>Tambah Pekerjaan</span>
      </button>
    </div>
  </div>
</template>
