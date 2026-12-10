<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { format, parseISO } from 'date-fns'
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Save,
  Share2,
} from '@lucide/vue'
import { useAdminReportStore } from '../stores/admin-report.store'
import type { AdminMapItem, AdminReport, AdminReportAttachment } from '../types/admin-report.types'
import {
  formatAdminReportDateRange,
  formatSppNumber,
  generateAdminReportText,
} from '../utils/adminReportFormatter'
import { validateAdminReport } from '../utils/adminReportValidator'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import MapItemsEditor from '../components/MapItemsEditor.vue'
import AdminReportAttachments from '../components/AdminReportAttachments.vue'
import AdminReportHistory from '../components/AdminReportHistory.vue'
import DailyRecapReportTab from '../components/DailyRecapReportTab.vue'
import DesignMatchingReportTab from '../components/DesignMatchingReportTab.vue'

const adminReportStore = useAdminReportStore()
const activeTab = ref<'map-engraving' | 'daily-recap' | 'design-matching'>('map-engraving')

const todayStr = format(new Date(), 'yyyy-MM-dd')
const draftReportId = ref<string>(crypto.randomUUID())
const editingReportId = ref<string | null>(null)
const isSaving = ref(false)
const title = ref('Laporan turun map di engraving')
const startDate = ref(todayStr)
const endDate = ref(todayStr)
const sppMonth = ref(format(new Date(), 'MM'))
const sppYear = ref(format(new Date(), 'yy'))
const isSppPeriodManual = ref(false)
const items = ref<AdminMapItem[]>([
  { id: crypto.randomUUID(), designType: 'R', rNumber: '', sppNumber: '', order: 0 },
])

function syncSppPeriodFromDate(dateStr: string) {
  if (!dateStr) return
  try {
    const parsed = parseISO(dateStr)
    if (Number.isNaN(parsed.getTime())) return
    sppMonth.value = format(parsed, 'MM')
    sppYear.value = format(parsed, 'yy')
  } catch {
    // ignore invalid partial date
  }
}

watch([endDate, startDate], ([nextEnd, nextStart]) => {
  if (!isSppPeriodManual.value) {
    syncSppPeriodFromDate(nextEnd || nextStart)
  }
})
const attachments = ref<AdminReportAttachment[]>([])
const isCopied = ref(false)
const toastMessage = ref<string | null>(null)
let toastTimeout: ReturnType<typeof setTimeout> | null = null

function showToast(msg: string) {
  toastMessage.value = msg
  if (toastTimeout) clearTimeout(toastTimeout)
  toastTimeout = setTimeout(() => {
    toastMessage.value = null
  }, 2600)
}

onMounted(async () => {
  await adminReportStore.fetchReports()
})

const dateRangeLabel = computed(() =>
  formatAdminReportDateRange(startDate.value, endDate.value),
)

const dateRangeError = computed(() => {
  if (startDate.value && endDate.value && endDate.value < startDate.value) {
    return 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai'
  }
  return undefined
})

const validation = computed(() =>
  validateAdminReport(
    title.value,
    startDate.value,
    endDate.value,
    items.value,
    defaultSppPeriod.value,
  ),
)

const defaultSppPeriod = computed(() => {
  const m = sppMonth.value.trim()
  const y = sppYear.value.trim()
  if (!m || !y) return ''
  return `${m.padStart(2, '0')}/${y.padStart(2, '0')}`
})

const generatedText = computed(() =>
  generateAdminReportText(
    title.value,
    startDate.value,
    endDate.value,
    items.value,
    defaultSppPeriod.value,
  ),
)

function setTodayDates() {
  startDate.value = todayStr
  endDate.value = todayStr
  isSppPeriodManual.value = false
  syncSppPeriodFromDate(todayStr)
}

function resetDraft(silent = false) {
  draftReportId.value = crypto.randomUUID()
  editingReportId.value = null
  title.value = 'Laporan turun map di engraving'
  startDate.value = todayStr
  endDate.value = todayStr
  isSppPeriodManual.value = false
  syncSppPeriodFromDate(todayStr)
  items.value = [{ id: crypto.randomUUID(), designType: 'R', rNumber: '', sppNumber: '', order: 0 }]
  attachments.value = []
  if (!silent) {
    showToast('Form laporan direset untuk laporan baru.')
  }
}

async function handleSaveReport() {
  if (validation.value.status === 'invalid') {
    showToast(validation.value.errors[0] || 'Lengkapi data laporan sebelum menyimpan.')
    return
  }

  isSaving.value = true
  try {
    const normalizedItems: AdminMapItem[] = items.value.map((item, idx) => ({
      id: item.id,
      designType: item.designType || 'R',
      rNumber: item.rNumber.trim(),
      sppNumber: formatSppNumber(item.sppNumber, defaultSppPeriod.value),
      order: idx,
    }))

    if (editingReportId.value) {
      const updated = await adminReportStore.updateReport(editingReportId.value, {
        title: title.value.trim(),
        startDate: startDate.value,
        endDate: endDate.value,
        items: normalizedItems,
        generatedContent: generatedText.value,
      })
      if (updated) {
        items.value = updated.items.map((item) => ({ ...item }))
        showToast('Perubahan laporan berhasil disimpan!')
      }
    } else {
      const created = await adminReportStore.createReport({
        id: draftReportId.value,
        title: title.value.trim(),
        startDate: startDate.value,
        endDate: endDate.value,
        items: normalizedItems,
        generatedContent: generatedText.value,
      })
      editingReportId.value = created.id
      items.value = created.items.map((item) => ({ ...item }))
      showToast('Laporan berhasil disimpan ke riwayat!')
    }
  } finally {
    isSaving.value = false
  }
}

function handleLoadReport(report: AdminReport) {
  editingReportId.value = report.id
  draftReportId.value = report.id
  title.value = report.title
  startDate.value = report.startDate
  endDate.value = report.endDate
  isSppPeriodManual.value = false
  syncSppPeriodFromDate(report.endDate || report.startDate)
  items.value = report.items.map((item, idx) => ({
    ...item,
    designType: item.designType || 'R',
    order: typeof item.order === 'number' ? item.order : idx,
  }))
  window.scrollTo({ top: 0, behavior: 'smooth' })
  showToast('Laporan tersimpan dimuat ke editor.')
}

async function handleCopyHistoryReport(report: AdminReport) {
  try {
    await navigator.clipboard.writeText(report.generatedContent)
    showToast('Teks laporan dari riwayat berhasil disalin!')
  } catch {
    showToast('Gagal menyalin teks ke clipboard.')
  }
}

async function handleDeleteHistoryReport(id: string) {
  const deleted = await adminReportStore.deleteReport(id)
  if (deleted) {
    if (editingReportId.value === id) {
      resetDraft(true)
    }
    showToast('Laporan dan foto bukti terkait berhasil dihapus.')
  }
}

async function handleCopyText() {
  try {
    await navigator.clipboard.writeText(generatedText.value)
    isCopied.value = true
    showToast('Teks laporan berhasil disalin! Siap dipaste ke WhatsApp.')
    setTimeout(() => {
      isCopied.value = false
    }, 2000)
  } catch {
    showToast('Gagal menyalin teks ke clipboard.')
  }
}

function downloadAttachmentList(list: AdminReportAttachment[]) {
  list.forEach((att, idx) => {
    setTimeout(() => {
      const url = URL.createObjectURL(att.blob)
      const a = document.createElement('a')
      a.href = url
      a.download = att.fileName
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }, idx * 180)
  })
}

function handleDownloadPhotos() {
  if (attachments.value.length === 0) return
  downloadAttachmentList(attachments.value)
  showToast(`Mengunduh ${attachments.value.length} foto bukti...`)
}

async function handleSharePhotos() {
  if (attachments.value.length === 0) return

  const files = attachments.value.map(
    (att) => new File([att.blob], att.fileName, { type: att.mimeType }),
  )

  const canShareFiles =
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    typeof navigator.share === 'function' &&
    navigator.canShare({ files })

  if (canShareFiles) {
    try {
      await navigator.share({
        files,
        title: title.value.trim() || 'Laporan Map Engraving',
        text: generatedText.value,
      })
      showToast('Foto bukti berhasil dibagikan!')
      return
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return
    }
  }

  downloadAttachmentList(attachments.value)
  showToast('Browser tidak mendukung share file langsung — foto bukti diunduh untuk dikirim ke WA.')
}
</script>

<template>
  <div class="space-y-5">
    <!-- Toast -->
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

    <!-- Page Header -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-xl font-bold tracking-tight text-ink md:text-2xl">Admin Report</h1>
        <p class="mt-0.5 text-xs text-ink-secondary md:text-sm">
          Catat daftar map (Nomor Design &amp; SPP), lampirkan foto bukti, dan salin teks laporan WhatsApp
        </p>
      </div>

      <div v-if="activeTab === 'map-engraving'" class="flex flex-wrap items-center gap-2">
        <span
          v-if="editingReportId"
          class="rounded-full bg-primary-light px-2.5 py-1 text-[11px] font-semibold text-primary"
        >
          Mode Edit Tersimpan
        </span>
        <BaseButton variant="secondary" size="sm" @click="resetDraft()">
          <RotateCcw class="size-3.5" />
          <span>Buat Laporan Baru</span>
        </BaseButton>
        <BaseButton
          variant="primary"
          size="sm"
          :disabled="isSaving"
          @click="handleSaveReport"
        >
          <Save class="size-3.5" />
          <span>{{ editingReportId ? 'Simpan Perubahan' : 'Simpan Laporan' }}</span>
        </BaseButton>
      </div>
    </div>

    <!-- Tab Switcher -->
    <div
      class="inline-flex flex-wrap items-center gap-1 rounded-[10px] border border-line bg-panel/70 p-1"
      role="tablist"
      aria-label="Jenis Laporan Admin"
    >
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'map-engraving'"
        class="rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
        :class="
          activeTab === 'map-engraving'
            ? 'bg-primary text-[var(--on-primary)] shadow-2xs'
            : 'text-ink-secondary hover:bg-panel-elevated hover:text-ink'
        "
        @click="activeTab = 'map-engraving'"
      >
        Turun Map Engraving
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'daily-recap'"
        class="rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
        :class="
          activeTab === 'daily-recap'
            ? 'bg-primary text-[var(--on-primary)] shadow-2xs'
            : 'text-ink-secondary hover:bg-panel-elevated hover:text-ink'
        "
        @click="activeTab = 'daily-recap'"
      >
        Laporan Desain &amp; Update
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'design-matching'"
        class="rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
        :class="
          activeTab === 'design-matching'
            ? 'bg-primary text-[var(--on-primary)] shadow-2xs'
            : 'text-ink-secondary hover:bg-panel-elevated hover:text-ink'
        "
        @click="activeTab = 'design-matching'"
      >
        Design &amp; Color Matching
      </button>
    </div>

    <template v-if="activeTab === 'map-engraving'">
    <!-- Main 2-Pane Layout -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      <!-- Left Pane: Header Form, Map Items, Proof Photos -->
      <div class="min-w-0 lg:col-span-7 space-y-5">
        <!-- Report Header Form -->
        <section class="glass-card rounded-[12px] p-4 sm:p-5 space-y-4">
          <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-line">
            <div class="flex items-center gap-2">
              <FileSpreadsheet class="size-4 text-primary" />
              <h2 class="text-sm font-semibold text-ink">Informasi Laporan</h2>
            </div>
            <button
              type="button"
              class="rounded-[6px] border border-line bg-panel px-2.5 py-1 text-[11px] font-medium text-ink-secondary hover:bg-panel-elevated hover:text-ink transition-colors cursor-pointer"
              @click="setTodayDates"
            >
              Hari Ini
            </button>
          </div>

          <BaseInput
            v-model="title"
            label="Judul Laporan"
            placeholder="Contoh: Laporan turun map di engraving"
            required
          />

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BaseInput v-model="startDate" label="Tanggal Mulai" type="date" required />
            <BaseInput
              v-model="endDate"
              label="Tanggal Selesai"
              type="date"
              :error="dateRangeError"
              required
            />
          </div>

          <div
            v-if="dateRangeLabel"
            class="rounded-[8px] border border-line bg-panel-elevated/60 px-3 py-2 text-xs text-ink-secondary"
          >
            <span class="text-muted">Format tanggal: </span>
            <strong class="text-ink">{{ dateRangeLabel }}</strong>
          </div>
        </section>

        <!-- Manual Map Items Editor -->
        <section class="glass-card rounded-[12px] p-4 sm:p-5">
          <MapItemsEditor
            v-model="items"
            v-model:spp-month="sppMonth"
            v-model:spp-year="sppYear"
            :duplicate-r-numbers="validation.duplicateRNumbers"
            :duplicate-keys="validation.duplicateKeys"
            @period-edited="isSppPeriodManual = true"
          />
        </section>

        <!-- Multiple Proof Photos -->
        <section class="glass-card rounded-[12px] p-4 sm:p-5">
          <AdminReportAttachments
            :report-id="draftReportId"
            @change="(list) => (attachments = list)"
          />
        </section>
      </div>

      <!-- Right Pane: Validation Summary, Live WA Text & Photo Actions -->
      <div class="min-w-0 lg:col-span-5 lg:sticky lg:top-24 space-y-4">
        <!-- Validation & Review Summary -->
        <section class="glass-card rounded-[12px] p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-sm font-semibold text-ink">Review &amp; Validasi</h2>
            <span
              class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              :class="
                validation.status === 'valid'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300'
                  : validation.status === 'needs_attention'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300'
              "
            >
              <CheckCircle2 v-if="validation.status === 'valid'" class="size-3" />
              <AlertTriangle v-else-if="validation.status === 'needs_attention'" class="size-3" />
              <AlertCircle v-else class="size-3" />
              <span>
                {{
                  validation.status === 'valid'
                    ? 'Siap Kirim'
                    : validation.status === 'needs_attention'
                      ? 'Perlu Cek'
                      : 'Belum Lengkap'
                }}
              </span>
            </span>
          </div>

          <div class="grid grid-cols-2 gap-2 text-xs">
            <div class="rounded-[8px] border border-line bg-panel-elevated/50 px-3 py-2">
              <span class="text-[11px] text-muted block">Total Map</span>
              <strong class="text-base font-bold tabular-nums text-ink">
                {{ validation.totalMaps }}
              </strong>
            </div>
            <div class="rounded-[8px] border border-line bg-panel-elevated/50 px-3 py-2">
              <span class="text-[11px] text-muted block">Foto Bukti</span>
              <strong class="text-base font-bold tabular-nums text-ink">
                {{ attachments.length }}
              </strong>
            </div>
          </div>

          <!-- Errors -->
          <ul
            v-if="validation.errors.length > 0"
            class="space-y-1 rounded-[8px] border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-2.5 text-[11px] text-[var(--danger)]"
          >
            <li v-for="err in validation.errors" :key="err">• {{ err }}</li>
          </ul>

          <!-- Warnings (e.g. duplicate R#) -->
          <ul
            v-if="validation.warnings.length > 0"
            class="space-y-1 rounded-[8px] border border-amber-300 bg-amber-50 p-2.5 text-[11px] text-amber-800 dark:border-amber-400/30 dark:bg-amber-950/30 dark:text-amber-300"
          >
            <li v-for="warn in validation.warnings" :key="warn">• {{ warn }}</li>
          </ul>
        </section>

        <!-- Live WhatsApp Text Preview -->
        <section class="glass-card rounded-[12px] overflow-hidden">
          <div class="flex items-center justify-between border-b border-line bg-panel-elevated/60 px-4 py-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink">
              Preview Teks WhatsApp
            </span>
            <span class="text-[11px] font-medium text-muted tabular-nums">
              {{ validation.validItemCount }} item
            </span>
          </div>

          <div class="p-3 sm:p-4 bg-app/30">
            <div
              class="rounded-[8px] border border-line/80 bg-panel p-3.5 font-mono text-xs leading-relaxed text-ink shadow-2xs select-text"
            >
              <pre class="font-mono whitespace-pre-wrap break-words">{{ generatedText }}</pre>
            </div>
          </div>

          <div class="border-t border-line/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <span class="text-[11px] text-muted">
              Salin teks lalu kirim bersama foto bukti di WhatsApp.
            </span>
            <BaseButton variant="primary" size="sm" @click="handleCopyText">
              <component :is="isCopied ? Check : Copy" class="size-3.5" />
              <span>{{ isCopied ? 'Tersalin!' : 'Salin Teks Laporan' }}</span>
            </BaseButton>
          </div>
        </section>

        <!-- Proof Photos Export & Share -->
        <section class="glass-card rounded-[12px] p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-semibold uppercase tracking-wider text-ink">
              Foto Bukti WhatsApp
            </h3>
            <span class="text-[11px] text-muted tabular-nums">{{ attachments.length }} file</span>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <BaseButton
              variant="secondary"
              size="sm"
              class="w-full justify-center"
              :disabled="attachments.length === 0"
              @click="handleDownloadPhotos"
            >
              <Download class="size-3.5" />
              <span>Unduh Foto</span>
            </BaseButton>
            <BaseButton
              variant="primary"
              size="sm"
              class="w-full justify-center"
              :disabled="attachments.length === 0"
              @click="handleSharePhotos"
            >
              <Share2 class="size-3.5" />
              <span>Share ke WA</span>
            </BaseButton>
          </div>
        </section>
      </div>
    </div>

    <!-- Saved Reports History -->
    <AdminReportHistory
      :reports="adminReportStore.reports"
      :active-report-id="editingReportId"
      :is-loading="adminReportStore.isLoading"
      @select="handleLoadReport"
      @copy="handleCopyHistoryReport"
      @delete="handleDeleteHistoryReport"
    />
    </template>

    <DailyRecapReportTab v-else-if="activeTab === 'daily-recap'" @toast="showToast" />
    <DesignMatchingReportTab v-else @toast="showToast" />
  </div>
</template>
