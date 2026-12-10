<script setup lang="ts">
import { computed, ref } from 'vue'
import { toPng } from 'html-to-image'
import type {
  DesignMatchingMetrics,
  DesignMatchingOrderItem,
} from '../types/design-matching.types'
import {
  computeOrderRowMetrics,
  formatDurationLabel,
  formatFullIndoDate,
  formatNumberId,
  formatShortIndoDate,
} from '../utils/designMatchingFormatter'

const props = defineProps<{
  reportDate: string
  items: DesignMatchingOrderItem[]
  metrics: DesignMatchingMetrics
}>()

const canvasRef = ref<HTMLElement | null>(null)

const formattedDate = computed(() => formatFullIndoDate(props.reportDate))

const enrichedItems = computed(() =>
  props.items.map((item) => ({
    item,
    calc: computeOrderRowMetrics(item),
  })),
)

function formatAvg(val: number | null): string {
  return val !== null ? `${formatNumberId(val)} hari` : '-'
}

async function exportPngDataUrl(): Promise<string> {
  if (!canvasRef.value) {
    throw new Error('Canvas laporan belum siap.')
  }
  return await toPng(canvasRef.value, {
    pixelRatio: 2,
    backgroundColor: '#f8fafc',
    cacheBust: true,
  })
}

defineExpose({ exportPngDataUrl })
</script>

<template>
  <div
    ref="canvasRef"
    class="w-[1120px] rounded-2xl border border-slate-200 bg-slate-50 p-6 text-slate-900 shadow-sm"
    style="font-family: 'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif"
  >
    <!-- Header -->
    <div class="flex items-center justify-between border-b border-slate-200 pb-4">
      <div>
        <h2 class="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900">
          LAPORAN HARIAN DESIGN &amp; MATCHING
        </h2>
        <p class="mt-0.5 text-xs font-medium text-slate-500">
          {{ formattedDate || '-' }}
        </p>
      </div>

      <div class="flex items-center gap-3">
        <div class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-right">
          <span class="block text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
            Selesai Matching Hari Ini
          </span>
          <strong class="text-lg font-extrabold tabular-nums text-emerald-800">
            {{ metrics.completedMatchingToday }} Order
          </strong>
        </div>
      </div>
    </div>

    <!-- 3-Column Cardlist -->
    <div
      v-if="enrichedItems.length === 0"
      class="my-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-400"
    >
      Belum ada order pada laporan ini.
    </div>

    <div v-else class="my-5 grid grid-cols-3 gap-4">
      <article
        v-for="({ item, calc }, idx) in enrichedItems"
        :key="item.id"
        class="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
      >
        <div>
          <!-- Card Header: Thumbnail + Design Code + Status -->
          <div class="flex items-start gap-3 border-b border-slate-100 pb-3">
            <div
              class="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
            >
              <img
                v-if="item.thumbnailDataUrl"
                :src="item.thumbnailDataUrl"
                :alt="calc.fullCode || 'Thumbnail'"
                class="size-full object-cover"
              />
              <span v-else class="text-[11px] font-semibold text-slate-400">No Img</span>
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-1.5">
                <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  #{{ idx + 1 }}
                </span>
                <span
                  class="rounded-full px-2 py-0.5 text-[10px] font-bold"
                  :class="
                    calc.isMatchingCompleted
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  "
                >
                  {{ calc.isMatchingCompleted ? 'Selesai' : 'Proses Matching' }}
                </span>
              </div>

              <h3 class="mt-1 truncate text-base font-extrabold tracking-tight text-slate-900">
                {{ calc.fullCode || '-' }}
              </h3>
            </div>
          </div>

          <!-- Timeline & Durations -->
          <div class="mt-3 space-y-2 text-xs">
            <div class="flex items-center justify-between">
              <span class="text-slate-500">Order Diterima</span>
              <span class="font-semibold text-slate-800">
                {{ formatShortIndoDate(item.orderReceivedDate) }}
              </span>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-slate-500">Desain Selesai</span>
              <div class="flex items-center gap-1.5">
                <span class="font-semibold text-slate-800">
                  {{ formatShortIndoDate(item.designDoneDate) }}
                </span>
                <span
                  class="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-indigo-700"
                >
                  {{ formatDurationLabel(calc.designDuration) }}
                </span>
              </div>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-slate-500">Matching Selesai</span>
              <div class="flex items-center gap-1.5">
                <span
                  class="font-semibold"
                  :class="item.matchingDoneDate ? 'text-slate-800' : 'text-amber-600'"
                >
                  {{
                    item.matchingDoneDate
                      ? formatShortIndoDate(item.matchingDoneDate)
                      : 'Belum Selesai'
                  }}
                </span>
                <span
                  v-if="calc.matchingDuration !== null"
                  class="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-sky-700"
                >
                  {{ formatDurationLabel(calc.matchingDuration) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Card Footer: Total Lead Time -->
        <div
          class="mt-3 flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-2 border border-slate-100"
        >
          <span class="text-[11px] font-semibold text-slate-500">Total Lead Time</span>
          <strong class="text-xs font-extrabold tabular-nums text-slate-900">
            {{ formatDurationLabel(calc.totalLeadTime) }}
          </strong>
        </div>
      </article>
    </div>

    <!-- Footer Performance Summary (4 Cards) -->
    <div class="grid grid-cols-4 gap-3 border-t border-slate-200 pt-4">
      <div class="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
        <span class="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Selesai Matching Hari Ini
        </span>
        <strong class="mt-0.5 block text-base font-extrabold tabular-nums text-slate-900">
          {{ metrics.completedMatchingToday }} order
        </strong>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
        <span class="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Rata-rata Durasi Desain
        </span>
        <strong class="mt-0.5 block text-base font-extrabold tabular-nums text-indigo-700">
          {{ formatAvg(metrics.avgDesignDaysMonth) }}
        </strong>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
        <span class="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Rata-rata Durasi Matching
        </span>
        <strong class="mt-0.5 block text-base font-extrabold tabular-nums text-sky-700">
          {{ formatAvg(metrics.avgMatchingDaysMonth) }}
        </strong>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
        <span class="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Rata-rata Total Lead Time
        </span>
        <strong class="mt-0.5 block text-base font-extrabold tabular-nums text-emerald-700">
          {{ formatAvg(metrics.avgTotalLeadTimeMonth) }}
        </strong>
      </div>
    </div>
  </div>
</template>
