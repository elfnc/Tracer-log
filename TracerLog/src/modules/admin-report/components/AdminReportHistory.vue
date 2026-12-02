<script setup lang="ts">
import { computed, ref } from 'vue'
import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { Calendar, Copy, History, Pencil, Search, Trash2, X } from '@lucide/vue'
import type { AdminReport } from '../types/admin-report.types'
import { formatAdminReportDateRange } from '../utils/adminReportFormatter'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'

const props = withDefaults(
  defineProps<{
    reports: AdminReport[]
    activeReportId?: string | null
    isLoading?: boolean
  }>(),
  {
    activeReportId: null,
    isLoading: false,
  },
)

const emit = defineEmits<{
  (e: 'select', report: AdminReport): void
  (e: 'copy', report: AdminReport): void
  (e: 'delete', id: string): void
}>()

const searchQuery = ref('')
const dateFilter = ref('')

const confirmModalOpen = ref(false)
const reportToDelete = ref<AdminReport | null>(null)

const hasActiveFilters = computed(() => Boolean(searchQuery.value.trim() || dateFilter.value))

const filteredReports = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  const targetDate = dateFilter.value

  return props.reports.filter((report) => {
    if (targetDate) {
      const inRange = report.startDate <= targetDate && targetDate <= report.endDate
      if (!inRange) return false
    }

    if (query) {
      const haystack = [
        report.title,
        report.generatedContent,
        ...report.items.map((item) => `${item.designType || 'R'}-${item.rNumber} ${item.sppNumber}`),
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(query)) return false
    }

    return true
  })
})

function resetFilters() {
  searchQuery.value = ''
  dateFilter.value = ''
}

function formatUpdatedAt(isoStr: string): string {
  try {
    return format(parseISO(isoStr), 'd MMM yyyy, HH:mm', { locale: idLocale })
  } catch {
    return isoStr
  }
}

function requestDelete(report: AdminReport) {
  reportToDelete.value = report
  confirmModalOpen.value = true
}

function confirmDelete() {
  if (!reportToDelete.value) return
  emit('delete', reportToDelete.value.id)
  confirmModalOpen.value = false
  reportToDelete.value = null
}
</script>

<template>
  <section class="glass-card rounded-[12px] p-4 sm:p-5 space-y-4">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-line pb-3">
      <div class="flex items-center gap-2">
        <History class="size-4 text-primary" />
        <h2 class="text-sm font-semibold text-ink">
          Riwayat Laporan Tersimpan
          <span
            class="ml-1.5 inline-flex items-center rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-bold tabular-nums text-primary"
          >
            {{ filteredReports.length }}
          </span>
        </h2>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="relative flex-1 sm:w-56 sm:flex-none">
          <Search class="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari judul, R#, atau SPP..."
            aria-label="Cari riwayat laporan"
            class="w-full rounded-[6px] border border-line bg-app py-1.5 pl-8 pr-2.5 text-xs text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div class="relative">
          <Calendar class="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
          <input
            v-model="dateFilter"
            type="date"
            aria-label="Filter tanggal laporan"
            class="rounded-[6px] border border-line bg-app py-1.5 pl-8 pr-2.5 text-xs text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <button
          v-if="hasActiveFilters"
          type="button"
          class="inline-flex items-center gap-1 rounded-[6px] border border-line bg-panel px-2.5 py-1.5 text-[11px] font-medium text-ink-secondary hover:bg-panel-elevated hover:text-ink cursor-pointer"
          @click="resetFilters"
        >
          <X class="size-3" />
          <span>Reset</span>
        </button>
      </div>
    </div>

    <div v-if="isLoading" class="py-8 text-center text-xs text-muted">
      Memuat riwayat laporan admin...
    </div>

    <div
      v-else-if="reports.length === 0"
      class="rounded-[10px] border border-dashed border-line-strong bg-panel-elevated/40 p-6 text-center"
    >
      <p class="text-xs font-medium text-ink">Belum ada laporan admin yang tersimpan</p>
      <p class="mt-0.5 text-[11px] text-muted">
        Klik <strong>Simpan Laporan</strong> setelah mengisi daftar map untuk menyimpannya ke riwayat lokal.
      </p>
    </div>

    <div
      v-else-if="filteredReports.length === 0"
      class="rounded-[10px] border border-dashed border-line-strong bg-panel-elevated/40 p-6 text-center"
    >
      <p class="text-xs font-medium text-ink">Tidak ada riwayat yang cocok dengan filter</p>
      <p class="mt-0.5 text-[11px] text-muted">
        Ubah kata kunci pencarian atau pilih tanggal lain.
      </p>
    </div>

    <div v-else class="grid grid-cols-1 gap-3 md:grid-cols-2">
      <article
        v-for="report in filteredReports"
        :key="report.id"
        class="flex flex-col justify-between gap-3 rounded-[10px] border p-3.5 transition-colors"
        :class="
          report.id === activeReportId
            ? 'border-primary/60 bg-primary-light/25'
            : 'border-line bg-panel/70 hover:bg-panel-elevated/50'
        "
      >
        <div class="space-y-1.5">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <h3 class="truncate text-xs font-semibold text-ink sm:text-sm">
                  {{ report.title }}
                </h3>
                <span
                  v-if="report.id === activeReportId"
                  class="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-[var(--on-primary)]"
                >
                  Sedang Diedit
                </span>
              </div>
              <p class="mt-0.5 text-[11px] font-medium text-ink-secondary">
                {{ formatAdminReportDateRange(report.startDate, report.endDate) }}
              </p>
            </div>

            <span
              class="shrink-0 rounded-full bg-panel-elevated px-2 py-0.5 text-[11px] font-bold tabular-nums text-ink-secondary"
            >
              {{ report.items.length }} map
            </span>
          </div>

          <p class="line-clamp-2 whitespace-pre-line rounded-[6px] border border-line/70 bg-app/70 px-2.5 py-1.5 font-mono text-[11px] text-ink-secondary">
            {{ report.generatedContent }}
          </p>
        </div>

        <div class="flex items-center justify-between gap-2 border-t border-line/70 pt-2.5">
          <span class="text-[10px] text-muted">
            Diperbarui {{ formatUpdatedAt(report.updatedAt) }}
          </span>

          <div class="flex items-center gap-1.5">
            <BaseButton type="button" size="sm" variant="secondary" @click="emit('copy', report)">
              <Copy class="size-3" />
              <span>Salin</span>
            </BaseButton>
            <BaseButton type="button" size="sm" variant="primary" @click="emit('select', report)">
              <Pencil class="size-3" />
              <span>Edit</span>
            </BaseButton>
            <button
              type="button"
              title="Hapus laporan"
              class="flex size-7 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] transition-colors cursor-pointer"
              @click="requestDelete(report)"
            >
              <Trash2 class="size-3.5" />
            </button>
          </div>
        </div>
      </article>
    </div>

    <!-- Delete Confirmation Modal -->
    <BaseModal v-model="confirmModalOpen" title="Hapus Laporan Admin">
      <div class="space-y-4">
        <p class="text-xs text-ink-secondary sm:text-sm">
          Yakin ingin menghapus laporan
          <strong class="text-ink">{{ reportToDelete?.title }}</strong>
          ({{ reportToDelete ? formatAdminReportDateRange(reportToDelete.startDate, reportToDelete.endDate) : '' }})?
          Seluruh foto bukti yang terlampir pada laporan ini juga akan ikut dihapus secara permanen.
        </p>

        <div class="flex justify-end gap-2">
          <BaseButton type="button" variant="secondary" @click="confirmModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton type="button" variant="danger" @click="confirmDelete">
            <Trash2 class="size-3.5" />
            <span>Hapus Permanen</span>
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </section>
</template>
