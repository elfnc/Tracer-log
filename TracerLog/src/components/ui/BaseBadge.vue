<script setup lang="ts">
import type { WorkStatus } from '@/types'
import { toTitleCase } from '@/utils/textFormatter'

defineProps<{ status: WorkStatus }>()

const styles: Record<WorkStatus, string> = {
  PROGRESS:
    'bg-amber-100 text-amber-800 border border-amber-200/80 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/25',
  SELESAI:
    'bg-emerald-100 text-emerald-800 border border-emerald-200/80 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/25',
  'REVISI PROGRESS':
    'bg-rose-100 text-rose-800 border border-rose-200/80 dark:bg-rose-400/15 dark:text-rose-300 dark:border-rose-400/25',
  'REVISI SELESAI':
    'bg-sky-100 text-sky-800 border border-sky-200/80 dark:bg-sky-400/15 dark:text-sky-200 dark:border-sky-400/25',
}
</script>

<template>
  <span
    class="inline-flex items-center rounded-[4px] px-2 py-0.5 text-[11px] font-semibold tracking-wide select-none"
    :class="styles[status]"
  >
    {{ toTitleCase(status) }}
  </span>
</template>
