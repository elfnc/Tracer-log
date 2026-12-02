<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Columns3,
  Copy,
  Download,
  FileText,
  History,
  Image as ImageIcon,
  Maximize2,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Share2,
  Trash2,
  X,
} from '@lucide/vue'
import { format, parseISO, subDays } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { useWorkStore } from '@/stores/workStore'
import { useProfileStore } from '@/stores/profileStore'
import { useReportStore } from '@/stores/reportStore'
import { generateDailyReportContent, type ReportTimeSlot } from '@/utils/reportGenerator'
import {
  buildReportImageFilename,
  copyReportImageToClipboard,
  downloadReportImage,
  generateReportImageBlob,
  shareReportImage,
} from '@/utils/reportImageGenerator'
import { attachmentRepository } from '@/repositories/attachmentRepository'
import type { CreateWorkDto } from '@/repositories/workRepository'
import type { DailyReport, ReportImageTheme, Work, WorkStatus } from '@/types'
import { REPORT_IMAGE_THEMES, WORK_STATUSES } from '@/types'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import WorkForm from '@/components/work/WorkForm.vue'
import KanbanColumn from '@/components/kanban/KanbanColumn.vue'
import ReportPreview from '@/components/report/ReportPreview.vue'
import ReportImageTemplate from '@/components/report/ReportImageTemplate.vue'

const router = useRouter()
const workStore = useWorkStore()
const profileStore = useProfileStore()
const reportStore = useReportStore()

const isAddModalOpen = ref(false)
const defaultStatusForAdd = ref<WorkStatus>('PROGRESS')

// Mobile switcher ('board' | 'report') and desktop report tab ('text' | 'image')
const mobilePane = ref<'board' | 'report'>('board')
const reportTab = ref<'text' | 'image'>('text')
const isHistoryOpen = ref(false)
const saveSuccess = ref(false)

const IMAGE_THEME_STORAGE_KEY = 'dailylog_report_image_theme'
const savedTheme =
  typeof localStorage !== 'undefined' ? localStorage.getItem(IMAGE_THEME_STORAGE_KEY) : null
const selectedImageTheme = ref<ReportImageTheme>(
  savedTheme === 'clean-corporate' || savedTheme === 'clean-colorful' || savedTheme === 'pearl-glass'
    ? savedTheme
    : 'pearl-glass',
)

watch(selectedImageTheme, (theme) => {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(IMAGE_THEME_STORAGE_KEY, theme)
  }
})

const captureTargetRef = ref<HTMLElement | null>(null)
const isGeneratingImage = ref(false)

// Toast
const toastMessage = ref<string | null>(null)
let toastTimeout: ReturnType<typeof setTimeout> | null = null

function showToast(msg: string) {
  toastMessage.value = msg
  if (toastTimeout) clearTimeout(toastTimeout)
  toastTimeout = setTimeout(() => {
    toastMessage.value = null
  }, 2500)
}

// Time-slot state (24-hour HH:mm)
const slotStart = ref('')
const slotEnd = ref('')
const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/

function normalize24hTime(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  const digits = trimmed.replace(/\D/g, '')
  let candidate = trimmed
  if (/^\d{3,4}$/.test(digits) && !trimmed.includes(':')) {
    const padded = digits.padStart(4, '0')
    candidate = `${padded.slice(0, 2)}:${padded.slice(2, 4)}`
  } else if (/^\d{1,2}:\d{1,2}$/.test(trimmed)) {
    const [h, m] = trimmed.split(':')
    candidate = `${(h ?? '').padStart(2, '0')}:${(m ?? '').padStart(2, '0')}`
  }
  return TIME_24H_REGEX.test(candidate) ? candidate : trimmed
}

function handleTimeInput(target: 'start' | 'end', event: Event) {
  const input = event.target as HTMLInputElement
  let val = input.value.replace(/[^\d:]/g, '')
  if (
    val.length === 2 &&
    !val.includes(':') &&
    (target === 'start' ? slotStart.value : slotEnd.value).length < 2
  ) {
    val = `${val}:`
  }
  if (val.length > 5) val = val.slice(0, 5)
  if (target === 'start') slotStart.value = val
  else slotEnd.value = val
}

function handleTimeBlur(target: 'start' | 'end') {
  if (target === 'start') slotStart.value = normalize24hTime(slotStart.value)
  else slotEnd.value = normalize24hTime(slotEnd.value)
}

const isTimeSlotInvalid = computed(() => {
  const hasStart = slotStart.value.trim().length > 0
  const hasEnd = slotEnd.value.trim().length > 0
  if (hasStart && !TIME_24H_REGEX.test(slotStart.value.trim())) return true
  if (hasEnd && !TIME_24H_REGEX.test(slotEnd.value.trim())) return true
  return false
})

const timeSlot = computed<ReportTimeSlot | undefined>(() => {
  const start = slotStart.value.trim()
  const end = slotEnd.value.trim()
  if (TIME_24H_REGEX.test(start) && TIME_24H_REGEX.test(end)) {
    return { start, end }
  }
  return undefined
})

function clearTimeSlot() {
  slotStart.value = ''
  slotEnd.value = ''
}

// Synchronized report date: if "Semua Tanggal" ('') is active, default report to today
const activeReportDate = computed(() => workStore.selectedDate || workStore.todayStr)
const yesterdayStr = format(subDays(new Date(), 1), 'yyyy-MM-dd')

const isFilterActive = computed(() => {
  return workStore.searchQuery !== '' || workStore.selectedDate !== workStore.todayStr
})

function setTodayFilter() {
  workStore.setSelectedDate(workStore.todayStr)
}

function setYesterdayFilter() {
  workStore.setSelectedDate(yesterdayStr)
}

function setAllDatesFilter() {
  workStore.setSelectedDate('')
}

function resetFilters() {
  workStore.setSearchQuery('')
  workStore.setSelectedDate(workStore.todayStr)
}

function formatDateLabel(dateStr: string) {
  if (!dateStr) return 'Semua Tanggal'
  if (dateStr === workStore.todayStr) return 'Hari Ini'
  if (dateStr === yesterdayStr) return 'Kemarin'
  try {
    return format(parseISO(dateStr), 'd MMMM yyyy', { locale: idLocale })
  } catch {
    return dateStr
  }
}

function formattedReportDate(dateStr: string) {
  try {
    return format(parseISO(dateStr), 'EEEE, d MMMM yyyy', { locale: idLocale })
  } catch {
    return dateStr
  }
}

// Works specifically for the active report date, sorted by creation time
const dateWorks = computed(() => {
  return workStore.works
    .filter((w) => w.workDate === activeReportDate.value)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
})

const generatedReportText = computed(() => {
  return generateDailyReportContent(
    activeReportDate.value,
    dateWorks.value,
    profileStore.profile,
    timeSlot.value,
  )
})

const isCurrentDateSaved = computed(() => {
  return reportStore.savedReports.some((r) => r.reportDate === activeReportDate.value)
})

watch(activeReportDate, () => {
  saveSuccess.value = false
})

// Attachments management for Kanban badges & Live Preview thumbnails
const attachmentsByWorkId = ref<Record<string, string[]>>({})
const attachmentCounts = computed<Record<string, number>>(() => {
  const counts: Record<string, number> = {}
  for (const [workId, urls] of Object.entries(attachmentsByWorkId.value)) {
    counts[workId] = urls.length
  }
  return counts
})

const worksWithAttachments = computed(() => {
  return dateWorks.value.filter((w) => (attachmentsByWorkId.value[w.id]?.length || 0) > 0)
})

// Lightbox modal for thumbnail preview & full-size PNG image card modal
const previewImageModalOpen = ref(false)
const previewImageUrl = ref<string | null>(null)
const previewImageTitle = ref('')
const fullCardModalOpen = ref(false)
const fullCardImageUrl = ref<string | null>(null)
const fullCardImageBlob = ref<Blob | null>(null)
const isLoadingFullCard = ref(false)
const fullCardError = ref<string | null>(null)

function revokeFullCardImage() {
  if (fullCardImageUrl.value) {
    URL.revokeObjectURL(fullCardImageUrl.value)
    fullCardImageUrl.value = null
  }
  fullCardImageBlob.value = null
  fullCardError.value = null
}

watch(fullCardModalOpen, (isOpen) => {
  if (!isOpen) {
    revokeFullCardImage()
  }
})

function openThumbnailPreview(work: Work, url: string) {
  previewImageTitle.value = `${work.designType || 'R'}-${work.rNumber} • ${work.customer}`
  previewImageUrl.value = url
  previewImageModalOpen.value = true
}

function revokeAttachmentUrls() {
  for (const urls of Object.values(attachmentsByWorkId.value)) {
    for (const url of urls) {
      URL.revokeObjectURL(url)
    }
  }
  attachmentsByWorkId.value = {}
}

let attachmentLoadSeq = 0
let isComponentUnmounted = false

async function loadAttachments() {
  const seq = ++attachmentLoadSeq
  const visibleIds = new Set<string>([
    ...workStore.filteredWorks.map((w) => w.id),
    ...dateWorks.value.map((w) => w.id),
  ])
  const workIds = Array.from(visibleIds)

  revokeAttachmentUrls()
  if (workIds.length === 0) return

  const grouped = await attachmentRepository.getAllByWorkIds(workIds)
  if (seq !== attachmentLoadSeq || isComponentUnmounted) return

  const nextMap: Record<string, string[]> = {}
  for (const [workId, items] of Object.entries(grouped)) {
    nextMap[workId] = items.map((item) => URL.createObjectURL(item.blob))
  }
  attachmentsByWorkId.value = nextMap
}

watch(
  [() => workStore.filteredWorks, dateWorks],
  () => {
    loadAttachments()
  },
  { flush: 'post' },
)

onMounted(async () => {
  await Promise.all([
    workStore.fetchWorks(),
    profileStore.fetchProfile(),
    reportStore.fetchSavedReports(),
  ])
})

onUnmounted(() => {
  isComponentUnmounted = true
  attachmentLoadSeq++
  revokeAttachmentUrls()
  revokeFullCardImage()
})

// CRUD & Status handlers
function openAddModal(status: WorkStatus = 'PROGRESS') {
  defaultStatusForAdd.value = status
  isAddModalOpen.value = true
}

async function handleCreateWork(dto: CreateWorkDto, files: File[], addMore = false) {
  const created = await workStore.addWork(dto)
  if (files.length > 0 && created) {
    await attachmentRepository.addFiles(created.id, files)
  }
  if (!addMore) {
    isAddModalOpen.value = false
  }
  await loadAttachments()
  showToast(`Pekerjaan ${dto.designType || 'R'}-${dto.rNumber} berhasil ditambahkan.`)
}

function openDetail(work: Work) {
  router.push(`/work/${work.id}`)
}

async function handleCardDrop(workId: string, targetStatus: WorkStatus) {
  const currentWork = workStore.works.find((w) => w.id === workId)
  if (!currentWork || currentWork.status === targetStatus) return
  await workStore.updateStatus(workId, targetStatus)
  showToast(
    `${currentWork.designType || 'R'}-${currentWork.rNumber} dipindahkan ke ${targetStatus}.`,
  )
}

async function handleToggleStatus(work: Work) {
  const nextStatus: WorkStatus = work.status === 'PROGRESS' ? 'SELESAI' : 'PROGRESS'
  await workStore.updateStatus(work.id, nextStatus)
  showToast(`${work.designType || 'R'}-${work.rNumber} ditandai ${nextStatus}.`)
}

// Report actions
async function handleCopy() {
  const ok = await reportStore.copyToClipboard(generatedReportText.value)
  if (ok) {
    showToast('Laporan tersalin! Siap dipaste ke WhatsApp.')
  }
}

async function handleSaveReport() {
  await reportStore.saveReport(activeReportDate.value, generatedReportText.value)
  saveSuccess.value = true
  showToast('Laporan harian berhasil disimpan ke riwayat.')
}

async function handleDeleteHistoryReport(id: string) {
  await reportStore.deleteReport(id)
  showToast('Riwayat laporan berhasil dihapus.')
}

async function copyFromHistory(report: DailyReport) {
  const ok = await reportStore.copyToClipboard(report.content)
  if (ok) {
    showToast(`Laporan tanggal ${report.reportDate} berhasil disalin!`)
  }
}

async function getActiveReportPngBlob(): Promise<Blob> {
  if (fullCardModalOpen.value && fullCardImageBlob.value) {
    return fullCardImageBlob.value
  }
  if (!captureTargetRef.value) {
    throw new Error('Elemen kartu laporan belum siap.')
  }
  return await generateReportImageBlob(captureTargetRef.value)
}

async function openFullCardPreview() {
  fullCardModalOpen.value = true
  revokeFullCardImage()
  if (!captureTargetRef.value) return

  isLoadingFullCard.value = true
  try {
    const blob = await generateReportImageBlob(captureTargetRef.value)
    if (!fullCardModalOpen.value) return
    fullCardImageBlob.value = blob
    fullCardImageUrl.value = URL.createObjectURL(blob)
  } catch (err) {
    fullCardError.value =
      err instanceof Error ? err.message : 'Gagal membuat preview gambar PNG.'
  } finally {
    isLoadingFullCard.value = false
  }
}

async function handleCopyImage() {
  if (isGeneratingImage.value || isLoadingFullCard.value) return
  isGeneratingImage.value = true
  try {
    const blob = await getActiveReportPngBlob()
    const copied = await copyReportImageToClipboard(blob)
    if (copied) {
      showToast('Gambar disalin ke clipboard! Tinggal Ctrl+V di WhatsApp.')
    } else {
      showToast('Browser tidak mendukung salin gambar otomatis. Gunakan klik kanan → Copy Image.')
    }
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Gagal menyalin gambar PNG.')
  } finally {
    isGeneratingImage.value = false
  }
}

async function handleDownloadPng() {
  if (isGeneratingImage.value || isLoadingFullCard.value) return
  isGeneratingImage.value = true
  try {
    const blob = await getActiveReportPngBlob()
    const filename = buildReportImageFilename(activeReportDate.value)
    downloadReportImage(blob, filename)
    showToast(`Gambar ${filename} berhasil diunduh!`)
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Gagal membuat gambar PNG.')
  } finally {
    isGeneratingImage.value = false
  }
}

async function handleShareWhatsAppImage() {
  if (isGeneratingImage.value || isLoadingFullCard.value) return
  isGeneratingImage.value = true
  try {
    const blob = await getActiveReportPngBlob()
    const filename = buildReportImageFilename(activeReportDate.value)
    const result = await shareReportImage(
      blob,
      filename,
      `Rekap Laporan ${activeReportDate.value} — DailyLog`,
    )
    if (result === 'shared') {
      showToast('Gambar laporan berhasil dibagikan!')
    } else if (result === 'fallback-downloaded') {
      showToast('PNG diunduh — silakan kirim gambar ke grup WhatsApp.')
    }
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Gagal membagikan gambar laporan.')
  } finally {
    isGeneratingImage.value = false
  }
}

async function handleRefreshImagePreview() {
  await loadAttachments()
  showToast('Preview kartu gambar diperbarui.')
}
</script>

<template>
  <div class="space-y-5">
    <!-- Toast Notification -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 translate-y-2"
      >
        <div
          v-if="toastMessage"
          class="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-[10px] border border-primary/40 bg-panel px-4 py-3 text-xs font-medium text-ink shadow-lg dark:bg-panel-elevated"
        >
          <div
            class="flex size-5 items-center justify-center rounded-full bg-primary text-[var(--on-primary)]"
          >
            <Check class="size-3" />
          </div>
          <span>{{ toastMessage }}</span>
        </div>
      </Transition>
    </Teleport>

    <!-- Workspace Header -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-xl font-bold tracking-tight text-ink md:text-2xl">Workspace</h1>
        <p class="mt-0.5 text-xs text-ink-secondary md:text-sm">
          Input pekerjaan, perbarui status, dan salin laporan harian dalam satu tempat
        </p>
      </div>

      <div class="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <BaseButton variant="secondary" class="w-full sm:w-auto justify-center" @click="handleCopy">
          <Copy class="size-4" />
          <span>Salin Laporan</span>
        </BaseButton>
        <BaseButton variant="primary" class="w-full sm:w-auto justify-center" @click="openAddModal('PROGRESS')">
          <Plus class="size-4" />
          <span>Tambah Pekerjaan</span>
        </BaseButton>
      </div>
    </div>

    <!-- Shared Filter & Date Toolbar -->
    <div
      class="glass-card flex flex-col gap-3 rounded-[12px] p-3.5 sm:flex-row sm:items-center sm:justify-between"
    >
      <!-- Search Input -->
      <div class="relative flex-1 max-w-md">
        <Search
          class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
        />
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

        <button
          type="button"
          class="rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
          :class="
            workStore.selectedDate === yesterdayStr
              ? 'bg-primary text-[var(--on-primary)] shadow-2xs'
              : 'border border-line bg-panel/80 text-ink-secondary hover:bg-panel-elevated hover:border-line-strong hover:text-ink'
          "
          @click="setYesterdayFilter"
        >
          Kemarin
        </button>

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

        <div class="relative flex flex-1 items-center sm:flex-none">
          <Calendar class="pointer-events-none absolute left-2.5 size-3.5 text-muted" />
          <input
            :value="workStore.selectedDate"
            type="date"
            aria-label="Pilih tanggal"
            class="w-full rounded-[8px] border border-line bg-panel/80 pl-8 pr-2.5 py-1.5 text-xs text-ink hover:border-line-strong focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:[color-scheme:dark] sm:w-auto"
            @input="workStore.setSelectedDate(($event.target as HTMLInputElement).value)"
          />
        </div>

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

    <!-- Mobile / Tablet Pane Switcher -->
    <div class="flex rounded-[10px] border border-line bg-panel-elevated/70 p-1 lg:hidden">
      <button
        type="button"
        class="flex flex-1 items-center justify-center gap-1.5 rounded-[8px] py-2 text-xs font-semibold transition-colors cursor-pointer"
        :class="
          mobilePane === 'board'
            ? 'bg-panel text-primary shadow-2xs'
            : 'text-ink-secondary hover:text-ink'
        "
        @click="mobilePane = 'board'"
      >
        <Columns3 class="size-3.5" />
        <span>Papan Kerja ({{ workStore.filteredWorks.length }})</span>
      </button>
      <button
        type="button"
        class="flex flex-1 items-center justify-center gap-1.5 rounded-[8px] py-2 text-xs font-semibold transition-colors cursor-pointer"
        :class="
          mobilePane === 'report'
            ? 'bg-panel text-primary shadow-2xs'
            : 'text-ink-secondary hover:text-ink'
        "
        @click="mobilePane = 'report'"
      >
        <FileText class="size-3.5" />
        <span>Daily Report ({{ dateWorks.length }})</span>
      </button>
    </div>

    <!-- Main 2-Pane Split Workspace -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      <!-- Left Pane: 2-Column Kanban Board -->
      <div
        class="min-w-0 lg:col-span-7 xl:col-span-8 space-y-3"
        :class="mobilePane === 'board' ? 'block' : 'hidden lg:block'"
      >
        <!-- Filter Summary -->
        <div class="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted">
          <div class="flex flex-wrap items-center gap-2">
            <span>Menampilkan:</span>
            <span
              class="inline-flex items-center rounded-full border border-line bg-panel-elevated px-2.5 py-0.5 font-semibold text-ink"
            >
              {{ formatDateLabel(workStore.selectedDate) }}
            </span>
            <span v-if="workStore.searchQuery" class="text-ink-secondary">
              • "{{ workStore.searchQuery }}"
            </span>
          </div>
          <span class="tabular-nums">
            Total: <strong class="text-ink">{{ workStore.filteredWorks.length }}</strong> pekerjaan
          </span>
        </div>

        <!-- 2 Columns Grid (PROGRESS & SELESAI) -->
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2 items-start">
          <KanbanColumn
            v-for="status in WORK_STATUSES"
            :key="status"
            :status="status"
            :works="workStore.worksByStatus[status]"
            :attachment-counts="attachmentCounts"
            :show-quick-toggle="true"
            @card-click="openDetail"
            @card-drop="handleCardDrop"
            @quick-add="openAddModal"
            @toggle-status="handleToggleStatus"
          />
        </div>
      </div>

      <!-- Right Pane: Live Daily Report -->
      <div
        class="min-w-0 lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 space-y-4"
        :class="mobilePane === 'report' ? 'block' : 'hidden lg:block'"
      >
        <div class="glass-card rounded-[12px] overflow-hidden">
          <!-- Report Tab Switcher + Active Report Date -->
          <div class="border-b border-line bg-panel-elevated/60 px-4 pt-3 pb-2.5 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <p class="text-[11px] font-medium text-muted">Laporan Tanggal</p>
                <p class="truncate text-xs font-bold text-ink">
                  {{ formattedReportDate(activeReportDate) }}
                </p>
              </div>
              <span
                v-if="workStore.selectedDate === ''"
                class="shrink-0 rounded-full bg-primary-light px-2 py-0.5 text-[10px] font-semibold text-primary"
              >
                Hari Ini
              </span>
            </div>

            <div class="flex rounded-[8px] border border-line bg-panel/80 p-1">
              <button
                type="button"
                class="flex flex-1 items-center justify-center gap-1.5 rounded-[6px] py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                :class="
                  reportTab === 'text'
                    ? 'bg-primary text-[var(--on-primary)] shadow-2xs'
                    : 'text-ink-secondary hover:text-ink'
                "
                @click="reportTab = 'text'"
              >
                <FileText class="size-3.5" />
                <span>Teks WhatsApp</span>
              </button>
              <button
                type="button"
                class="flex flex-1 items-center justify-center gap-1.5 rounded-[6px] py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                :class="
                  reportTab === 'image'
                    ? 'bg-primary text-[var(--on-primary)] shadow-2xs'
                    : 'text-ink-secondary hover:text-ink'
                "
                @click="reportTab = 'image'"
              >
                <ImageIcon class="size-3.5" />
                <span>Kartu Gambar</span>
              </button>
            </div>
          </div>

          <!-- Tab 1: Teks WhatsApp -->
          <div v-if="reportTab === 'text'" class="p-3 sm:p-4 space-y-4">
            <ReportPreview
              :content="generatedReportText"
              :work-count="dateWorks.length"
              :is-copied="reportStore.isCopied"
              :is-saved="isCurrentDateSaved || saveSuccess"
              @copy="handleCopy"
              @save="handleSaveReport"
              @regenerate="() => showToast('Format laporan telah diperbarui ulang.')"
            >
              <template #controls>
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
                    <Clock class="size-3.5 text-primary" />
                    <span>Slot Waktu 24 Jam</span>
                  </div>

                  <div class="flex items-center gap-1.5">
                    <input
                      :value="slotStart"
                      type="text"
                      inputmode="numeric"
                      maxlength="5"
                      placeholder="08:00"
                      aria-label="Jam mulai (format 24 jam)"
                      class="w-[68px] rounded-[6px] border border-line bg-app px-2 py-1 text-center font-mono text-xs font-medium text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      @input="handleTimeInput('start', $event)"
                      @blur="handleTimeBlur('start')"
                    />
                    <span class="text-xs font-medium text-muted">—</span>
                    <input
                      :value="slotEnd"
                      type="text"
                      inputmode="numeric"
                      maxlength="5"
                      placeholder="10:00"
                      aria-label="Jam selesai (format 24 jam)"
                      class="w-[68px] rounded-[6px] border border-line bg-app px-2 py-1 text-center font-mono text-xs font-medium text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      @input="handleTimeInput('end', $event)"
                      @blur="handleTimeBlur('end')"
                    />
                    <button
                      v-if="slotStart || slotEnd"
                      type="button"
                      title="Hapus slot waktu"
                      class="flex size-6 items-center justify-center rounded-[4px] border border-line bg-app text-muted hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer dark:hover:bg-red-950/40"
                      @click="clearTimeSlot"
                    >
                      <X class="size-3" />
                    </button>
                  </div>
                </div>
                <p v-if="isTimeSlotInvalid" class="mt-1 text-right text-[11px] text-red-500">
                  Gunakan format 24 jam HH:mm (00:00 – 23:59)
                </p>
              </template>
            </ReportPreview>

            <!-- Lampiran Gambar per Task di Live Preview -->
            <div class="space-y-2.5 border-t border-line pt-3.5">
              <div class="flex items-center justify-between">
                <h3 class="text-xs font-semibold text-ink">Lampiran Gambar per Task</h3>
                <span class="text-[11px] text-muted tabular-nums">
                  {{ worksWithAttachments.length }} task bergambar
                </span>
              </div>

              <p v-if="worksWithAttachments.length === 0" class="text-[11px] text-muted">
                Belum ada gambar terlampir pada pekerjaan di tanggal ini.
              </p>

              <div v-else class="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                <div
                  v-for="work in worksWithAttachments"
                  :key="work.id"
                  class="rounded-[8px] border border-line bg-panel-elevated/40 p-2.5 space-y-2"
                >
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <span class="font-semibold text-ink truncate">
                      {{ work.designType || 'R' }}-{{ work.rNumber }} • {{ work.customer }}
                    </span>
                    <button
                      type="button"
                      class="shrink-0 text-[11px] font-medium text-primary hover:underline cursor-pointer"
                      @click="openDetail(work)"
                    >
                      Detail
                    </button>
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    <button
                      v-for="(url, idx) in attachmentsByWorkId[work.id]"
                      :key="idx"
                      type="button"
                      class="size-12 overflow-hidden rounded-[6px] border border-line bg-panel hover:border-primary transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
                      title="Klik untuk perbesar gambar"
                      @click="openThumbnailPreview(work, url)"
                    >
                      <img
                        :src="url"
                        :alt="`${work.rNumber} lampiran ${idx + 1}`"
                        class="h-full w-full object-cover"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Collapsible Riwayat Laporan Tersimpan -->
            <div class="border-t border-line pt-3">
              <button
                type="button"
                class="flex w-full items-center justify-between text-xs font-semibold text-ink hover:text-primary transition-colors cursor-pointer"
                @click="isHistoryOpen = !isHistoryOpen"
              >
                <span class="flex items-center gap-1.5">
                  <History class="size-3.5 text-muted" />
                  <span>Riwayat Laporan Tersimpan ({{ reportStore.savedReports.length }})</span>
                </span>
                <component :is="isHistoryOpen ? ChevronUp : ChevronDown" class="size-4 text-muted" />
              </button>

              <div v-if="isHistoryOpen" class="mt-2.5 space-y-2 max-h-[200px] overflow-y-auto pr-1">
                <p
                  v-if="reportStore.savedReports.length === 0"
                  class="py-2 text-center text-[11px] text-muted"
                >
                  Belum ada laporan tersimpan.
                </p>

                <div
                  v-for="report in reportStore.savedReports"
                  :key="report.id"
                  class="flex items-center justify-between rounded-[6px] border border-line bg-panel-elevated/40 p-2 text-xs"
                >
                  <div class="min-w-0 flex-1">
                    <p class="font-semibold text-ink">{{ report.reportDate }}</p>
                    <p class="text-[10px] text-muted">
                      {{ format(parseISO(report.createdAt), 'dd/MM/yyyy HH:mm') }}
                    </p>
                  </div>

                  <div class="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      title="Salin laporan"
                      class="flex size-7 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:bg-primary-light hover:text-primary transition-colors cursor-pointer"
                      @click="copyFromHistory(report)"
                    >
                      <Copy class="size-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Hapus riwayat"
                      class="flex size-7 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] transition-colors cursor-pointer"
                      @click="handleDeleteHistoryReport(report.id)"
                    >
                      <Trash2 class="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Tab 2: Kartu Gambar -->
          <div v-else class="p-3 sm:p-4 space-y-3">
            <!-- Template Theme Selector -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-semibold text-ink-secondary">Pilih Tema Kartu</span>
                <button
                  type="button"
                  title="Perbarui preview gambar"
                  class="inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-[11px] font-medium text-muted hover:bg-panel-elevated hover:text-ink transition-colors cursor-pointer"
                  @click="handleRefreshImagePreview"
                >
                  <RefreshCw class="size-3" />
                  <span>Perbarui</span>
                </button>
              </div>
              <div class="grid grid-cols-3 gap-1.5">
                <button
                  v-for="themeItem in REPORT_IMAGE_THEMES"
                  :key="themeItem.id"
                  type="button"
                  :title="themeItem.desc"
                  class="flex flex-col items-start gap-1 rounded-[8px] border p-2 text-left transition-all cursor-pointer"
                  :class="
                    selectedImageTheme === themeItem.id
                      ? 'border-primary bg-primary-light/60 text-primary shadow-2xs'
                      : 'border-line bg-panel/80 text-ink-secondary hover:border-line-strong hover:text-ink'
                  "
                  @click="selectedImageTheme = themeItem.id"
                >
                  <span class="flex items-center gap-1">
                    <span
                      v-for="(swatch, idx) in themeItem.swatches"
                      :key="idx"
                      class="size-2.5 rounded-full border border-black/10"
                      :style="{ backgroundColor: swatch }"
                    />
                  </span>
                  <span class="text-[11px] font-semibold leading-tight truncate w-full">
                    {{ themeItem.label }}
                  </span>
                </button>
              </div>
            </div>

            <!-- Live Scaled Preview -->
            <div class="overflow-x-auto rounded-[10px] border border-line bg-[#F4F6FA] p-2">
              <div class="report-preview-scale origin-top-left">
                <ReportImageTemplate
                  :report-date="activeReportDate"
                  :time-slot="timeSlot"
                  :profile="profileStore.profile"
                  :works="dateWorks"
                  :attachments-by-work-id="attachmentsByWorkId"
                  :theme="selectedImageTheme"
                />
              </div>
            </div>

            <!-- Image Actions: Download PNG, Share WhatsApp, Ukuran Penuh -->
            <div class="grid grid-cols-2 gap-2">
              <BaseButton
                size="sm"
                variant="secondary"
                class="w-full justify-center"
                :disabled="isGeneratingImage"
                @click="handleDownloadPng"
              >
                <Download class="size-3.5" />
                <span>{{ isGeneratingImage ? 'Memproses...' : 'Download PNG' }}</span>
              </BaseButton>

              <BaseButton
                size="sm"
                variant="primary"
                class="w-full justify-center"
                :disabled="isGeneratingImage"
                @click="handleShareWhatsAppImage"
              >
                <Share2 class="size-3.5" />
                <span>{{ isGeneratingImage ? 'Memproses...' : 'Share WhatsApp' }}</span>
              </BaseButton>
            </div>

            <BaseButton
              size="sm"
              variant="ghost"
              class="w-full justify-center border border-line"
              @click="openFullCardPreview"
            >
              <Maximize2 class="size-3.5" />
              <span>Preview Ukuran Penuh (PNG)</span>
            </BaseButton>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Tambah Pekerjaan -->
    <BaseModal v-model="isAddModalOpen" title="Tambah Pekerjaan Baru">
      <WorkForm
        :initial-data="{
          status: defaultStatusForAdd,
          workDate: activeReportDate,
        }"
        submit-label="Simpan Pekerjaan"
        allow-save-and-add-more
        @submit="handleCreateWork"
        @cancel="isAddModalOpen = false"
      />
    </BaseModal>

    <!-- Modal Preview Thumbnail Gambar -->
    <BaseModal
      v-model="previewImageModalOpen"
      :title="previewImageTitle"
      max-width-class="max-w-3xl"
    >
      <div v-if="previewImageUrl" class="flex items-center justify-center rounded-[8px] bg-panel-elevated p-2">
        <img
          :src="previewImageUrl"
          :alt="previewImageTitle"
          class="max-h-[75vh] w-auto max-w-full rounded-[6px] object-contain"
        />
      </div>
      <template #footer>
        <BaseButton variant="secondary" size="sm" @click="previewImageModalOpen = false">
          Tutup
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Modal Kartu Gambar Ukuran Penuh (Auto-generate PNG) -->
    <BaseModal
      v-model="fullCardModalOpen"
      title="Preview Gambar Laporan (PNG)"
      max-width-class="max-w-[880px]"
    >
      <div class="space-y-3 py-1">
        <!-- Loading State -->
        <div
          v-if="isLoadingFullCard"
          class="flex flex-col items-center justify-center gap-2 rounded-[10px] border border-line bg-panel-elevated/50 py-16 text-xs text-ink-secondary"
        >
          <RefreshCw class="size-5 animate-spin text-primary" />
          <span>Menyiapkan gambar PNG...</span>
        </div>

        <!-- Error State -->
        <div
          v-else-if="fullCardError"
          class="flex flex-col items-center justify-center gap-3 rounded-[10px] border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-6 text-center text-xs text-[var(--danger)]"
        >
          <span>{{ fullCardError }}</span>
          <BaseButton size="sm" variant="secondary" @click="openFullCardPreview">
            <RefreshCw class="size-3.5" />
            <span>Coba Lagi</span>
          </BaseButton>
        </div>

        <!-- Generated PNG Image -->
        <div v-else-if="fullCardImageUrl" class="space-y-2">
          <div class="overflow-x-auto rounded-[10px] border border-line bg-panel-elevated/40 p-2">
            <img
              :src="fullCardImageUrl"
              :alt="`Rekap Laporan ${activeReportDate}`"
              class="mx-auto block w-[800px] max-w-full rounded-[12px] shadow-sm"
            />
          </div>
          <p class="text-center text-[11px] text-muted">
            Klik kanan gambar → <strong>Copy Image</strong>, atau klik <strong>Copy Gambar</strong> di bawah untuk langsung paste ke WhatsApp.
          </p>
        </div>
      </div>

      <template #footer>
        <div class="flex flex-wrap items-center justify-end gap-2 w-full">
          <BaseButton
            variant="secondary"
            size="sm"
            :disabled="isGeneratingImage || isLoadingFullCard || !fullCardImageBlob"
            @click="handleCopyImage"
          >
            <Copy class="size-3.5" />
            <span>Copy Gambar</span>
          </BaseButton>
          <BaseButton
            variant="secondary"
            size="sm"
            :disabled="isGeneratingImage || isLoadingFullCard || !fullCardImageBlob"
            @click="handleDownloadPng"
          >
            <Download class="size-3.5" />
            <span>{{ isGeneratingImage ? 'Memproses...' : 'Download PNG' }}</span>
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :disabled="isGeneratingImage || isLoadingFullCard || !fullCardImageBlob"
            @click="handleShareWhatsAppImage"
          >
            <Share2 class="size-3.5" />
            <span>{{ isGeneratingImage ? 'Memproses...' : 'Share WhatsApp' }}</span>
          </BaseButton>
          <BaseButton variant="ghost" size="sm" @click="fullCardModalOpen = false">
            Tutup
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- Hidden 1:1 Capture Target (tanpa CSS zoom agar hasil PNG tajam & proporsional) -->
    <div class="fixed -left-[9999px] top-0 pointer-events-none" aria-hidden="true">
      <div ref="captureTargetRef">
        <ReportImageTemplate
          :report-date="activeReportDate"
          :time-slot="timeSlot"
          :profile="profileStore.profile"
          :works="dateWorks"
          :attachments-by-work-id="attachmentsByWorkId"
          :theme="selectedImageTheme"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.report-preview-scale {
  zoom: 0.37;
}

@media (min-width: 640px) {
  .report-preview-scale {
    zoom: 0.5;
  }
}
</style>
