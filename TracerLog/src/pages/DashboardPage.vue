<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Plus, ArrowRight, FileText, CheckCircle2, Clock3, AlertCircle, Layers, Calendar } from '@lucide/vue'
import { useRouter } from 'vue-router'
import { format, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'
import { useWorkStore } from '@/stores/workStore'
import { useProfileStore } from '@/stores/profileStore'
import type { Work } from '@/types'
import type { CreateWorkDto } from '@/repositories/workRepository'
import { attachmentRepository } from '@/repositories/attachmentRepository'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import WorkForm from '@/components/work/WorkForm.vue'
import WorkStatusBadge from '@/components/work/WorkStatusBadge.vue'

const router = useRouter()
const workStore = useWorkStore()
const profileStore = useProfileStore()

const isAddModalOpen = ref(false)

const todayFormatted = format(new Date(), 'EEEE, d MMMM yyyy', { locale: id })

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour >= 4 && hour < 11) return 'Selamat pagi'
  if (hour >= 11 && hour < 15) return 'Selamat siang'
  if (hour >= 15 && hour < 18) return 'Selamat sore'
  return 'Selamat malam'
})

const displayName = computed(() => profileStore.profile.name?.trim() || 'Tracer')

onMounted(async () => {
  await Promise.all([workStore.fetchWorks(), profileStore.fetchProfile()])
})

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

function formatDisplayDate(dateStr: string) {
  try {
    return format(parseISO(dateStr), 'd MMM yyyy', { locale: id })
  } catch {
    return dateStr
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header (Title: Dashboard in English, Subtitle in Indonesian) -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p class="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <span class="size-2 rounded-full bg-[var(--accent)]" />
          <span>{{ greeting }}, {{ displayName }}</span>
        </p>
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="text-xl font-bold tracking-tight text-ink md:text-2xl">Dashboard</h1>
          <div class="flex items-center gap-1.5 rounded-full border border-line bg-panel-elevated px-2.5 py-0.5 text-[11px] font-semibold text-ink-secondary">
            <Calendar class="size-3 text-primary" />
            <span>{{ todayFormatted }}</span>
          </div>
        </div>
        <p class="mt-1 text-xs text-ink-secondary md:text-sm">
          Ringkasan aktivitas pekerjaan dan pelaporan hari ini
        </p>
      </div>

      <div class="flex items-center gap-2">
        <BaseButton variant="primary" @click="isAddModalOpen = true">
          <Plus class="size-4" />
          <span>Tambah Pekerjaan</span>
        </BaseButton>
      </div>
    </div>

    <!-- Stats Cards Grid -->
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      <div class="glass-card rounded-[12px] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-ink-secondary">Total Hari Ini</span>
          <span class="flex size-7 items-center justify-center rounded-[8px] bg-primary-light text-primary">
            <Layers class="size-3.5" />
          </span>
        </div>
        <p class="mt-2.5 text-2xl font-bold tracking-tight tabular-nums text-ink">
          {{ workStore.todayStats.total }}
        </p>
      </div>

      <div class="glass-card rounded-[12px] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-ink-secondary">Selesai</span>
          <span class="flex size-7 items-center justify-center rounded-[8px] bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
            <CheckCircle2 class="size-3.5" />
          </span>
        </div>
        <p class="mt-2.5 text-2xl font-bold tracking-tight tabular-nums text-ink">
          {{ workStore.todayStats.selesai }}
        </p>
      </div>

      <div class="glass-card rounded-[12px] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-ink-secondary">Dalam Proses</span>
          <span class="flex size-7 items-center justify-center rounded-[8px] bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300">
            <Clock3 class="size-3.5" />
          </span>
        </div>
        <p class="mt-2.5 text-2xl font-bold tracking-tight tabular-nums text-ink">
          {{ workStore.todayStats.progress }}
        </p>
      </div>

      <div class="glass-card rounded-[12px] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-ink-secondary">Revisi</span>
          <span class="flex size-7 items-center justify-center rounded-[8px] bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300">
            <AlertCircle class="size-3.5" />
          </span>
        </div>
        <p class="mt-2.5 text-2xl font-bold tracking-tight tabular-nums text-ink">
          {{ workStore.todayStats.revisi }}
        </p>
      </div>
    </div>

    <!-- Recent Work & Daily Report Quick Card -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <!-- Recent Work List (2 Cols) -->
      <div class="glass-card rounded-[12px] p-5 lg:col-span-2">
        <div class="flex items-center justify-between pb-3 border-b border-line">
          <div>
            <h2 class="text-sm font-semibold text-ink">Pekerjaan Terbaru</h2>
            <p class="text-xs text-muted">Pekerjaan yang baru saja Anda catat</p>
          </div>
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-[6px] px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary-light transition-colors cursor-pointer"
            @click="router.push('/kanban')"
          >
            <span>Buka Task</span>
            <ArrowRight class="size-3.5" />
          </button>
        </div>

        <!-- Empty state -->
        <div
          v-if="workStore.works.length === 0"
          class="flex flex-col items-center justify-center py-10 text-center"
        >
          <div class="flex size-10 items-center justify-center rounded-full bg-primary-light text-primary mb-2">
            <Plus class="size-5" />
          </div>
          <p class="text-sm font-medium text-ink">Belum ada pekerjaan yang dicatat</p>
          <p class="mt-0.5 text-xs text-muted">Mulai catat pekerjaan pertama Anda hari ini agar tertata rapi!</p>
          <BaseButton variant="primary" class="mt-4" @click="isAddModalOpen = true">
            <Plus class="size-4" />
            <span>Tambah Pekerjaan Baru</span>
          </BaseButton>
        </div>

        <!-- Recent list -->
        <div v-else class="divide-y divide-line/60 pt-1">
          <div
            v-for="work in workStore.recentWorks"
            :key="work.id"
            role="button"
            tabindex="0"
            class="group flex items-center justify-between gap-3 py-3 transition-colors hover:bg-panel-elevated/80 px-2.5 rounded-[8px] cursor-pointer"
            @click="openDetail(work)"
            @keydown.enter="openDetail(work)"
          >
            <div class="min-w-0 flex items-center gap-2.5">
              <span class="text-sm font-semibold tabular-nums text-ink group-hover:text-primary transition-colors">
                {{ work.designType || 'R' }}-{{ work.rNumber }}
              </span>
              <span class="text-xs text-muted">/</span>
              <span class="truncate text-xs font-medium text-ink-secondary">{{ work.customer }}</span>
              <span
                v-if="work.notes"
                title="Tersedia catatan internal"
                class="flex size-4.5 shrink-0 items-center justify-center rounded-[4px] bg-primary-light text-primary"
              >
                <FileText class="size-2.5" />
              </span>
            </div>

            <div class="flex shrink-0 items-center gap-3">
              <span class="hidden text-xs text-muted sm:inline">{{ formatDisplayDate(work.workDate) }}</span>
              <WorkStatusBadge :status="work.status" />
            </div>
          </div>
        </div>
      </div>

      <!-- Daily Report Quick Card (1 Col) -->
      <div class="glass-card flex flex-col justify-between rounded-[12px] p-5">
        <div class="space-y-3">
          <div class="flex size-9 items-center justify-center rounded-[8px] bg-primary-light text-primary">
            <FileText class="size-5" />
          </div>
          <div>
            <h2 class="text-sm font-semibold text-ink">Laporan Harian</h2>
            <p class="mt-1 text-xs text-ink-secondary leading-relaxed">
              Buat rekap format laporan harian siap salin ke WhatsApp grup kantor secara otomatis.
            </p>
          </div>
          <div class="rounded-[8px] bg-panel-elevated/80 p-3 text-xs text-ink-secondary border border-line">
            <span class="font-medium text-ink">Status Hari Ini:</span>
            <p class="mt-1 text-muted">
              {{ workStore.todayWorks.length }} pekerjaan siap dimasukkan ke dalam format rekap.
            </p>
          </div>
        </div>

        <div class="pt-4">
          <BaseButton
            variant="secondary"
            class="w-full justify-between"
            @click="router.push('/report')"
          >
            <span>Buka Laporan Harian</span>
            <ArrowRight class="size-4" />
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- Modal Tambah Pekerjaan -->
    <BaseModal v-model="isAddModalOpen" title="Tambah Pekerjaan Baru">
      <WorkForm
        submit-label="Tambah Pekerjaan"
        @submit="handleCreateWork"
        @cancel="isAddModalOpen = false"
      />
    </BaseModal>
  </div>
</template>
