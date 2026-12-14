<script setup lang="ts">
import { WORK_STATUS_LABELS, type WorkStatus } from '@/types'

defineProps<{ status: WorkStatus }>()

const styles: Record<WorkStatus, string> = {
  TODO:
    'bg-slate-100 text-slate-700 border border-slate-200/80 dark:bg-slate-400/15 dark:text-slate-300 dark:border-slate-400/25',
  IN_PROGRESS:
    'bg-amber-100 text-amber-800 border border-amber-200/80 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/25',
  FINISHED:
    'bg-emerald-100 text-emerald-800 border border-emerald-200/80 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/25',
}
</script>

<template>
  <span
    class="inline-flex items-center rounded-[4px] px-2 py-0.5 text-[11px] font-semibold tracking-wide select-none"
    :class="styles[status]"
  >
    {{ WORK_STATUS_LABELS[status] }}
  </span>
</template>
