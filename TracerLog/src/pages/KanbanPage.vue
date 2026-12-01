<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Search, Calendar, X, RotateCcw } from '@lucide/vue'
import { format, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'
import { useWorkStore } from '@/stores/workStore'
import type { Work, WorkStatus } from '@/types'
import { WORK_STATUSES } from '@/types'
import type { CreateWorkDto } from '@/repositories/workRepository'
import { attachmentRepository } from '@/repositories/attachmentRepository'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import WorkForm from '@/components/work/WorkForm.vue'
import KanbanColumn from '@/components/kanban/KanbanColumn.vue'

const router = useRouter()
const workStore = useWorkStore()

const isAddModalOpen = ref(false)
const defaultStatusForAdd = ref<WorkStatus>('PROGRESS')

onMounted(async () => {
  await workStore.fetchWorks()
})

const isFilterActive = computed(() => {
  return workStore.searchQuery !== '' || workStore.selectedDate !== workStore.todayStr
})

function setTodayFilter() {
  workStore.setSelectedDate(workStore.todayStr)
}

function setAllDatesFilter() {
  workStore.setSelectedDate('')
}

function resetFilters() {
  workStore.setSearchQuery('')
  workStore.setSelectedDate(workStore.todayStr)
}

function openAddModal(status: WorkStatus = 'PROGRESS') {
  defaultStatusForAdd.value = status
  isAddModalOpen.value = true
}

async function handleCreateWork(data: CreateWorkDto, files: File[]) {
  const created = await workStore.addWork(data)
  if (files.length > 0 && created) {
    await attachmentRepository.addFiles(created.id, files)
  }
  isAddModalOpen.value = false
}

function openDetail(work: Work) {
  router.push(`/work/${work.id}`)
}

async function handleCardDrop(workId: string, targetStatus: WorkStatus) {
  const currentWork = workStore.works.find((w) => w.id === workId)
  if (!currentWork || currentWork.status === targetStatus) return

  await workStore.updateStatus(workId, targetStatus)
}

function formatDateLabel(dateStr: string) {
  if (!dateStr) return 'Semua Tanggal'
  if (dateStr === workStore.todayStr) return 'Hari Ini'
  try {
    return format(parseISO(dateStr), 'd MMMM yyyy', { locale: id })
  } catch {
    return dateStr
  }
}
</script>

<template>
  <div class="space-y-5">
    <!-- Page Header (Title: Task Management in English, Subtitle in Indonesian) -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-xl font-bold tracking-tight text-ink md:text-2xl">Task Management</h1>
        <p class="mt-0.5 text-xs text-ink-secondary md:text-sm">
          Kelola alur pekerjaan dan geser kartu antar status secara langsung
        </p>
      </div>

      <div class="flex items-center gap-2">
        <BaseButton variant="primary" @click="openAddModal('PROGRESS')">
          <Plus class="size-4" />
          <span>Tambah Pekerjaan</span>
        </BaseButton>
      </div>
    </div>

    <!-- Filter & Search Toolbar -->
    <div class="glass-card flex flex-col gap-3 rounded-[12px] p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <!-- Search Input -->
      <div class="relative flex-1 max-w-md">
        <Search class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          :value="workStore.searchQuery"
          type="text"
          placeholder="Cari no. design atau nama customer..."
          class="w-full rounded-[8px] border border-line bg-panel/80 pl-9 pr-8 py-1.5 text-xs text-ink placeholder:text-muted hover:border-line-strong focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors"
          @input="workStore.setSearchQuery(($event.target as HTMLInputElement).value)"
        />
        <button
          v-if="workStore.searchQuery"
          type="button"
          class="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink cursor-pointer"
          @click="workStore.setSearchQuery('')"
        >
          <X class="size-3.5" />
        </button>
      </div>

      <!-- Date Filters -->
      <div class="flex flex-wrap items-center gap-2">
        <!-- Preset: Hari Ini -->
        <button
          type="button"
          class="rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
          :class="
            workStore.selectedDate === workStore.todayStr
              ? 'bg-primary text-[var(--on-primary)] shadow-2xs'
              : 'border border-line bg-panel/80 text-ink-secondary hover:bg-panel-elevated hover:border-line-strong hover:text-ink'
          "
          @click="setTodayFilter"
        >
          Hari Ini
        </button>

        <!-- Preset: Semua Tanggal -->
        <button
          type="button"
          class="rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
          :class="
            workStore.selectedDate === ''
              ? 'bg-primary text-[var(--on-primary)] shadow-2xs'
              : 'border border-line bg-panel/80 text-ink-secondary hover:bg-panel-elevated hover:border-line-strong hover:text-ink'
          "
          @click="setAllDatesFilter"
        >
          Semua Tanggal
        </button>

        <!-- Custom Date Input -->
        <div class="relative flex items-center">
          <Calendar class="pointer-events-none absolute left-2.5 size-3.5 text-muted" />
          <input
            :value="workStore.selectedDate"
            type="date"
            class="rounded-[8px] border border-line bg-panel/80 pl-8 pr-2.5 py-1.5 text-xs text-ink hover:border-line-strong focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:[color-scheme:dark]"
            @input="workStore.setSelectedDate(($event.target as HTMLInputElement).value)"
          />
        </div>

        <!-- Reset Button -->
        <button
          v-if="isFilterActive"
          type="button"
          title="Kembalikan ke filter hari ini"
          class="flex items-center gap-1 rounded-[8px] border border-line bg-panel/80 px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-panel-elevated hover:border-line-strong hover:text-ink transition-colors cursor-pointer"
          @click="resetFilters"
        >
          <RotateCcw class="size-3" />
          <span class="hidden sm:inline">Reset</span>
        </button>
      </div>
    </div>

    <!-- Filter Summary -->
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted px-1">
      <div class="flex flex-wrap items-center gap-2">
        <span>Menampilkan pekerjaan:</span>
        <span class="inline-flex items-center rounded-full border border-line bg-panel-elevated px-2.5 py-0.5 font-semibold text-ink">
          {{ formatDateLabel(workStore.selectedDate) }}
        </span>
        <span v-if="workStore.searchQuery" class="text-ink-secondary">
          • Hasil pencarian "{{ workStore.searchQuery }}"
        </span>
      </div>
      <span class="tabular-nums">Total: <strong class="text-ink">{{ workStore.filteredWorks.length }}</strong> pekerjaan</span>
    </div>

    <!-- Kanban Columns Grid -->
    <div class="flex items-start gap-4 overflow-x-auto pb-6 scrollbar-thin">
      <KanbanColumn
        v-for="status in WORK_STATUSES"
        :key="status"
        :status="status"
        :works="workStore.worksByStatus[status]"
        @card-click="openDetail"
        @card-drop="handleCardDrop"
        @quick-add="openAddModal"
      />
    </div>

    <!-- Modal Tambah Pekerjaan -->
    <BaseModal v-model="isAddModalOpen" title="Tambah Pekerjaan Baru">
      <WorkForm
        :initial-data="{ status: defaultStatusForAdd, workDate: workStore.selectedDate || workStore.todayStr }"
        submit-label="Tambah ke Papan"
        @submit="handleCreateWork"
        @cancel="isAddModalOpen = false"
      />
    </BaseModal>
  </div>
</template>
