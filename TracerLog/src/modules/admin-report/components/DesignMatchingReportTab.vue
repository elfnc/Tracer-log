<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { format } from 'date-fns'
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  Copy,
  Download,
  History,
  ImagePlus,
  Plus,
  RotateCcw,
  Save,
  Share2,
  Trash2,
  X,
} from '@lucide/vue'
import { DESIGN_TYPES, type DesignType } from '@/types'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import DesignMatchingReportCanvas from './DesignMatchingReportCanvas.vue'
import { designMatchingRepository } from '../repositories/design-matching.repository'
import type {
  DesignMatchingOrderItem,
  DesignMatchingReport,
} from '../types/design-matching.types'
import {
  computeMonthlyPerformance,
  computeOrderRowMetrics,
  formatDurationLabel,
  formatFullIndoDate,
  generateDesignMatchingWhatsAppText,
} from '../utils/designMatchingFormatter'

const emit = defineEmits<{
  (e: 'toast', message: string): void
}>()

const todayStr = format(new Date(), 'yyyy-MM-dd')

function createEmptyOrder(index: number, prefix: DesignType = 'R'): DesignMatchingOrderItem {
  return {
    id: crypto.randomUUID(),
    designType: prefix,
    designNumber: '',
    orderReceivedDate: todayStr,
    designDoneDate: todayStr,
    matchingDoneDate: '',
    order: index,
  }
}

const reportId = ref<string>(crypto.randomUUID())
const reportDate = ref<string>(todayStr)
const items = ref<DesignMatchingOrderItem[]>([createEmptyOrder(0, 'R')])
const savedReports = ref<DesignMatchingReport[]>([])
const isSaving = ref(false)
const isExporting = ref(false)
const isCopied = ref(false)
const canvasComponentRef = ref<InstanceType<typeof DesignMatchingReportCanvas> | null>(null)

async function fetchMonthlyReports() {
  const ym = reportDate.value ? reportDate.value.slice(0, 7) : ''
  savedReports.value = ym
    ? await designMatchingRepository.getByMonth(ym)
    : await designMatchingRepository.getAll()
}

onMounted(fetchMonthlyReports)
watch(
  () => reportDate.value.slice(0, 7),
  () => {
    fetchMonthlyReports()
  },
)

const metrics = computed(() =>
  computeMonthlyPerformance(reportDate.value, items.value, savedReports.value),
)

const generatedWhatsAppText = computed(() =>
  generateDesignMatchingWhatsAppText(reportDate.value, metrics.value),
)

function addOrder() {
  const inheritedPrefix: DesignType = items.value[items.value.length - 1]?.designType || 'R'
  items.value.push(createEmptyOrder(items.value.length, inheritedPrefix))
}

function removeOrder(index: number) {
  items.value.splice(index, 1)
  items.value.forEach((item, idx) => {
    item.order = idx
  })
}

function moveOrder(index: number, direction: -1 | 1) {
  const target = index + direction
  if (target < 0 || target >= items.value.length) return
  const next = [...items.value]
  const current = next[index]!
  next[index] = next[target]!
  next[target] = current
  items.value = next.map((item, idx) => ({ ...item, order: idx }))
}

function resetForm() {
  reportId.value = crypto.randomUUID()
  reportDate.value = todayStr
  items.value = [createEmptyOrder(0, 'R')]
  emit('toast', 'Form Design & Color Matching direset.')
}

async function resizeImageToDataUrl(file: File, maxSize = 180): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Format gambar tidak valid.'))
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(String(reader.result))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/webp', 0.85))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

async function handleThumbnailChange(index: number, event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    emit('toast', 'Format thumbnail harus PNG, JPG, atau WEBP.')
    return
  }

  try {
    const dataUrl = await resizeImageToDataUrl(file)
    const target = items.value[index]
    if (!target) return
    target.thumbnailDataUrl = dataUrl
    target.thumbnailFileName = file.name
  } catch {
    emit('toast', 'Gagal memproses thumbnail gambar.')
  }
}

function removeThumbnail(index: number) {
  const target = items.value[index]
  if (!target) return
  target.thumbnailDataUrl = undefined
  target.thumbnailFileName = undefined
}

function hasRowDateError(item: DesignMatchingOrderItem): string | null {
  if (item.orderReceivedDate && item.designDoneDate && item.designDoneDate < item.orderReceivedDate) {
    return 'Tanggal Desain Selesai tidak boleh lebih awal dari Order Diterima.'
  }
  if (item.designDoneDate && item.matchingDoneDate && item.matchingDoneDate < item.designDoneDate) {
    return 'Tanggal Matching Selesai tidak boleh lebih awal dari Desain Selesai.'
  }
  return null
}

async function handleSaveReport() {
  if (!reportDate.value) {
    emit('toast', 'Tanggal laporan wajib diisi.')
    return
  }
  const validItems = items.value.filter((i) => i.designNumber.trim().length > 0)
  if (validItems.length === 0) {
    emit('toast', 'Tambahkan minimal 1 order dengan Nomor Design.')
    return
  }

  isSaving.value = true
  try {
    const saved = await designMatchingRepository.save({
      id: reportId.value,
      reportDate: reportDate.value,
      items: validItems.map((i, idx) => ({
        ...i,
        designNumber: i.designNumber.trim(),
        order: idx,
      })),
    })
    reportId.value = saved.id
    await fetchMonthlyReports()
    emit('toast', 'Laporan Design & Color Matching berhasil disimpan!')
  } finally {
    isSaving.value = false
  }
}

function loadSavedReport(report: DesignMatchingReport) {
  reportId.value = report.id
  reportDate.value = report.reportDate
  items.value = report.items.map((item, idx) => ({
    ...item,
    order: typeof item.order === 'number' ? item.order : idx,
  }))
  window.scrollTo({ top: 0, behavior: 'smooth' })
  emit('toast', `Laporan tanggal ${formatFullIndoDate(report.reportDate)} dimuat.`)
}

async function deleteSavedReport(id: string) {
  const ok = await designMatchingRepository.delete(id)
  if (ok) {
    if (reportId.value === id) {
      resetForm()
    }
    await fetchMonthlyReports()
    emit('toast', 'Laporan Design & Matching berhasil dihapus.')
  }
}

async function handleDownloadPng() {
  if (!canvasComponentRef.value) return
  isExporting.value = true
  try {
    const dataUrl = await canvasComponentRef.value.exportPngDataUrl()
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = `laporan-design-matching-${reportDate.value || 'draft'}.png`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    emit('toast', 'Gambar PNG laporan berhasil diunduh!')
  } catch {
    emit('toast', 'Gagal mengexport gambar PNG laporan.')
  } finally {
    isExporting.value = false
  }
}

async function handleSharePng() {
  if (!canvasComponentRef.value) return
  isExporting.value = true
  try {
    const dataUrl = await canvasComponentRef.value.exportPngDataUrl()
    const res = await fetch(dataUrl)
    const blob = await res.blob()
    const fileName = `laporan-design-matching-${reportDate.value || 'draft'}.png`
    const file = new File([blob], fileName, { type: 'image/png' })

    const canShareFiles =
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      typeof navigator.share === 'function' &&
      navigator.canShare({ files: [file] })

    if (canShareFiles) {
      try {
        await navigator.share({
          files: [file],
          title: 'Laporan Harian Design & Color Matching',
          text: generatedWhatsAppText.value,
        })
        emit('toast', 'Gambar & ringkasan laporan berhasil dibagikan!')
        return
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return
      }
    }

    const a = document.createElement('a')
    a.href = dataUrl
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    emit('toast', 'Browser tidak mendukung share langsung — PNG diunduh untuk dikirim ke WA.')
  } catch {
    emit('toast', 'Gagal membagikan gambar PNG.')
  } finally {
    isExporting.value = false
  }
}

async function handleCopyWhatsApp() {
  try {
    await navigator.clipboard.writeText(generatedWhatsAppText.value)
    isCopied.value = true
    emit('toast', 'Teks ringkasan WhatsApp berhasil disalin!')
    setTimeout(() => {
      isCopied.value = false
    }, 2000)
  } catch {
    emit('toast', 'Gagal menyalin teks ke clipboard.')
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Top Section: Order Input + WhatsApp Summary -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      <!-- Left: Header & Orders Form -->
      <div class="min-w-0 lg:col-span-7 space-y-4">
        <section class="glass-card rounded-[12px] p-4 sm:p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <div class="flex items-center gap-2">
              <Calendar class="size-4 text-primary" />
              <div>
                <h2 class="text-sm font-semibold text-ink">Input Order Design &amp; Matching</h2>
                <p class="text-[11px] text-muted">
                  Isi tanggal proses &amp; upload thumbnail; durasi dan rata-rata bulanan dihitung otomatis.
                </p>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <BaseButton type="button" size="sm" variant="secondary" @click="resetForm">
                <RotateCcw class="size-3.5" />
                <span>Reset</span>
              </BaseButton>
              <BaseButton
                type="button"
                size="sm"
                variant="primary"
                :disabled="isSaving"
                @click="handleSaveReport"
              >
                <Save class="size-3.5" />
                <span>Simpan Laporan</span>
              </BaseButton>
            </div>
          </div>

          <div class="flex flex-wrap items-end justify-between gap-3">
            <div class="w-full sm:w-60">
              <BaseInput v-model="reportDate" label="Tanggal Laporan" type="date" required />
            </div>

            <BaseButton type="button" size="sm" variant="secondary" @click="addOrder">
              <Plus class="size-3.5" />
              <span>Tambah Order</span>
            </BaseButton>
          </div>

          <!-- Order Rows -->
          <div class="space-y-3">
            <div
              v-for="(item, index) in items"
              :key="item.id"
              class="rounded-[10px] border border-line bg-panel/80 p-3.5 space-y-3"
            >
              <div class="flex flex-wrap items-start justify-between gap-3">
                <!-- Thumbnail + Order Code -->
                <div class="flex items-center gap-3 flex-1 min-w-[220px]">
                  <!-- Thumbnail Uploader -->
                  <div class="relative shrink-0">
                    <label
                      class="flex size-14 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[8px] border border-dashed border-line-strong bg-app hover:border-primary transition-colors"
                      :title="item.thumbnailDataUrl ? 'Ganti thumbnail' : 'Upload thumbnail'"
                    >
                      <img
                        v-if="item.thumbnailDataUrl"
                        :src="item.thumbnailDataUrl"
                        alt="Thumbnail"
                        class="size-full object-cover"
                      />
                      <template v-else>
                        <ImagePlus class="size-4 text-muted" />
                        <span class="mt-0.5 text-[9px] font-medium text-muted">Foto</span>
                      </template>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        class="hidden"
                        @change="handleThumbnailChange(index, $event)"
                      />
                    </label>
                    <button
                      v-if="item.thumbnailDataUrl"
                      type="button"
                      title="Hapus thumbnail"
                      class="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-[var(--danger)] text-white shadow cursor-pointer"
                      @click="removeThumbnail(index)"
                    >
                      <X class="size-3" />
                    </button>
                  </div>

                  <!-- Prefix + Design Number -->
                  <div class="flex-1 min-w-0 space-y-1">
                    <span class="text-[11px] font-medium text-ink-secondary block">
                      Order #{{ index + 1 }} — Nomor Design
                    </span>
                    <div
                      class="flex items-center rounded-[6px] border border-line bg-app focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
                    >
                      <select
                        v-model="item.designType"
                        aria-label="Prefix Design"
                        class="h-full shrink-0 rounded-l-[5px] border-r border-line bg-panel-elevated/70 px-2 py-1.5 text-xs font-bold text-primary focus:outline-none cursor-pointer"
                      >
                        <option v-for="dt in DESIGN_TYPES" :key="dt.value" :value="dt.value">
                          {{ dt.value }}-
                        </option>
                      </select>
                      <input
                        v-model="item.designNumber"
                        type="text"
                        placeholder="001 / 2609233"
                        aria-label="Nomor Design"
                        class="w-full min-w-0 bg-transparent px-2.5 py-1.5 text-xs font-semibold text-ink placeholder:text-muted focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <!-- Row Controls -->
                <div class="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    title="Geser ke atas"
                    :disabled="index === 0"
                    class="flex size-7 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:text-ink disabled:opacity-35 cursor-pointer"
                    @click="moveOrder(index, -1)"
                  >
                    <ArrowUp class="size-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Geser ke bawah"
                    :disabled="index === items.length - 1"
                    class="flex size-7 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:text-ink disabled:opacity-35 cursor-pointer"
                    @click="moveOrder(index, 1)"
                  >
                    <ArrowDown class="size-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Hapus order"
                    class="flex size-7 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] cursor-pointer"
                    @click="removeOrder(index)"
                  >
                    <Trash2 class="size-3.5" />
                  </button>
                </div>
              </div>

              <!-- Dates Grid -->
              <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <BaseInput v-model="item.orderReceivedDate" label="Order Diterima" type="date" />
                <BaseInput v-model="item.designDoneDate" label="Desain Selesai" type="date" />
                <BaseInput
                  v-model="item.matchingDoneDate"
                  label="Matching Selesai (Opsional)"
                  type="date"
                />
              </div>

              <!-- Auto Duration Badges -->
              <div class="flex flex-wrap items-center gap-2 text-[11px]">
                <span class="rounded-full bg-panel-elevated px-2.5 py-0.5 font-medium text-ink-secondary">
                  Durasi Desain:
                  <strong class="text-ink">{{
                    formatDurationLabel(computeOrderRowMetrics(item).designDuration)
                  }}</strong>
                </span>
                <span class="rounded-full bg-panel-elevated px-2.5 py-0.5 font-medium text-ink-secondary">
                  Durasi Matching:
                  <strong class="text-ink">{{
                    formatDurationLabel(computeOrderRowMetrics(item).matchingDuration)
                  }}</strong>
                </span>
                <span class="rounded-full bg-primary-light px-2.5 py-0.5 font-semibold text-primary">
                  Total Lead Time:
                  <strong>{{
                    formatDurationLabel(computeOrderRowMetrics(item).totalLeadTime)
                  }}</strong>
                </span>
                <span
                  v-if="!computeOrderRowMetrics(item).isMatchingCompleted"
                  class="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300"
                >
                  Belum selesai matching
                </span>
              </div>

              <p
                v-if="hasRowDateError(item)"
                class="flex items-center gap-1.5 text-[11px] font-medium text-[var(--danger)]"
              >
                <AlertCircle class="size-3.5 shrink-0" />
                <span>{{ hasRowDateError(item) }}</span>
              </p>
            </div>
          </div>
        </section>
      </div>

      <!-- Right: WhatsApp Executive Summary & Monthly History -->
      <div class="min-w-0 lg:col-span-5 lg:sticky lg:top-24 space-y-4">
        <section class="glass-card rounded-[12px] overflow-hidden">
          <div class="flex items-center justify-between border-b border-line bg-panel-elevated/60 px-4 py-3">
            <span class="text-xs font-semibold uppercase tracking-wider text-ink">
              Output 2 — Teks WhatsApp
            </span>
            <BaseButton type="button" variant="primary" size="sm" @click="handleCopyWhatsApp">
              <component :is="isCopied ? Check : Copy" class="size-3.5" />
              <span>{{ isCopied ? 'Tersalin!' : 'Salin Teks' }}</span>
            </BaseButton>
          </div>

          <div class="p-3 sm:p-4 bg-app/30">
            <div
              class="rounded-[8px] border border-line/80 bg-panel p-3.5 font-mono text-xs leading-relaxed text-ink select-text"
            >
              <pre class="font-mono whitespace-pre-wrap break-words">{{ generatedWhatsAppText }}</pre>
            </div>
          </div>
        </section>

        <!-- Saved Reports This Month -->
        <section class="glass-card rounded-[12px] p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <History class="size-4 text-primary" />
              <h3 class="text-xs font-semibold uppercase tracking-wider text-ink">
                Riwayat Bulan Ini
              </h3>
            </div>
            <span class="text-[11px] text-muted tabular-nums">{{ savedReports.length }} laporan</span>
          </div>

          <p v-if="savedReports.length === 0" class="text-[11px] text-muted">
            Belum ada laporan tersimpan untuk bulan ini. Simpan laporan agar rata-rata bulanan terhitung antar hari.
          </p>

          <div v-else class="space-y-2 max-h-56 overflow-y-auto pr-1">
            <div
              v-for="rep in savedReports"
              :key="rep.id"
              class="flex items-center justify-between gap-2 rounded-[8px] border border-line bg-panel/70 px-3 py-2 text-xs"
            >
              <button
                type="button"
                class="min-w-0 flex-1 text-left hover:text-primary cursor-pointer"
                @click="loadSavedReport(rep)"
              >
                <span class="block truncate font-semibold text-ink">
                  {{ formatFullIndoDate(rep.reportDate) }}
                </span>
                <span class="text-[11px] text-muted">{{ rep.items.length }} order</span>
              </button>
              <button
                type="button"
                title="Hapus laporan"
                class="flex size-7 shrink-0 items-center justify-center rounded-[6px] border border-line bg-panel text-muted hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] cursor-pointer"
                @click="deleteSavedReport(rep.id)"
              >
                <Trash2 class="size-3.5" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- Output 1: Landscape 3-Column Cardlist PNG Preview & Export -->
    <section class="glass-card rounded-[12px] p-4 sm:p-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <h2 class="text-sm font-semibold text-ink">
            Output 1 — Preview Gambar Laporan (Cardlist 3 Kolom)
          </h2>
          <p class="text-[11px] text-muted">
            Format PNG landscape siap kirim ke WhatsApp bersama teks ringkasan di atas.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton
            type="button"
            variant="secondary"
            size="sm"
            :disabled="isExporting"
            @click="handleDownloadPng"
          >
            <Download class="size-3.5" />
            <span>Unduh PNG</span>
          </BaseButton>
          <BaseButton
            type="button"
            variant="primary"
            size="sm"
            :disabled="isExporting"
            @click="handleSharePng"
          >
            <Share2 class="size-3.5" />
            <span>Share ke WA</span>
          </BaseButton>
        </div>
      </div>

      <div class="overflow-x-auto pb-2">
        <DesignMatchingReportCanvas
          ref="canvasComponentRef"
          :report-date="reportDate"
          :items="items"
          :metrics="metrics"
        />
      </div>
    </section>
  </div>
</template>
