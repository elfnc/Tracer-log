<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'
import { ImagePlus, Trash2, X, AlertCircle, Eye, Download } from '@lucide/vue'
import type { AdminReportAttachment } from '../types/admin-report.types'
import {
  adminReportAttachmentRepository,
  ALLOWED_ADMIN_IMAGE_TYPES,
  MAX_ADMIN_IMAGE_SIZE_BYTES,
} from '../repositories/admin-report-attachment.repository'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = defineProps<{
  reportId: string
}>()

const emit = defineEmits<{
  (e: 'change', items: AdminReportAttachment[]): void
}>()

const attachments = ref<AdminReportAttachment[]>([])
const previewMap = ref<Record<string, string>>({})
const isLoading = ref(false)
const isUploading = ref(false)
const errorMessage = ref<string | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

const previewModalOpen = ref(false)
const activePreview = ref<AdminReportAttachment | null>(null)

let loadSeq = 0
let isUnmounted = false

function revokeAllUrls() {
  for (const url of Object.values(previewMap.value)) {
    URL.revokeObjectURL(url)
  }
  previewMap.value = {}
}

function buildPreviewMap(items: AdminReportAttachment[]) {
  revokeAllUrls()
  const next: Record<string, string> = {}
  for (const item of items) {
    next[item.id] = URL.createObjectURL(item.blob)
  }
  previewMap.value = next
}

async function loadAttachments() {
  if (!props.reportId) return
  const seq = ++loadSeq
  isLoading.value = true
  try {
    const items = await adminReportAttachmentRepository.getByReportId(props.reportId)
    if (seq !== loadSeq || isUnmounted) return
    attachments.value = items
    buildPreviewMap(items)
    emit('change', items)
  } finally {
    if (seq === loadSeq && !isUnmounted) {
      isLoading.value = false
    }
  }
}

watch(
  () => props.reportId,
  () => {
    errorMessage.value = null
    loadAttachments()
  },
  { immediate: true },
)

onUnmounted(() => {
  isUnmounted = true
  loadSeq++
  revokeAllUrls()
})

function triggerFileInput() {
  errorMessage.value = null
  fileInput.value?.click()
}

async function handleFilesSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files || [])
  input.value = ''

  if (files.length === 0) return

  errorMessage.value = null
  const validFiles: File[] = []
  const errors: string[] = []

  for (const file of files) {
    if (!ALLOWED_ADMIN_IMAGE_TYPES.includes(file.type)) {
      errors.push(`${file.name}: Format harus PNG, JPG, atau WEBP`)
      continue
    }
    if (file.size > MAX_ADMIN_IMAGE_SIZE_BYTES) {
      errors.push(`${file.name}: Ukuran maksimal 2 MB per file`)
      continue
    }
    validFiles.push(file)
  }

  if (errors.length > 0) {
    errorMessage.value = errors[0] ?? 'File tidak valid'
  }

  if (validFiles.length === 0) return

  isUploading.value = true
  try {
    const added = await adminReportAttachmentRepository.addFiles(props.reportId, validFiles)
    if (isUnmounted) return
    attachments.value = [...attachments.value, ...added]
    const nextMap = { ...previewMap.value }
    for (const item of added) {
      nextMap[item.id] = URL.createObjectURL(item.blob)
    }
    previewMap.value = nextMap
    emit('change', attachments.value)
  } finally {
    isUploading.value = false
  }
}

async function handleDelete(item: AdminReportAttachment) {
  const deleted = await adminReportAttachmentRepository.deleteById(item.id)
  if (!deleted) return

  const url = previewMap.value[item.id]
  if (url) URL.revokeObjectURL(url)

  const nextMap = { ...previewMap.value }
  delete nextMap[item.id]
  previewMap.value = nextMap
  attachments.value = attachments.value.filter((a) => a.id !== item.id)
  emit('change', attachments.value)

  if (activePreview.value?.id === item.id) {
    previewModalOpen.value = false
    activePreview.value = null
  }
}

function downloadSingle(item: AdminReportAttachment) {
  const url = URL.createObjectURL(item.blob)
  const a = document.createElement('a')
  a.href = url
  a.download = item.fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function openPreview(item: AdminReportAttachment) {
  activePreview.value = item
  previewModalOpen.value = true
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between gap-2">
      <div>
        <h2 class="text-sm font-semibold text-ink">
          Foto Bukti (Multiple)
          <span
            v-if="attachments.length > 0"
            class="ml-1.5 inline-flex items-center rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-bold tabular-nums text-primary"
          >
            {{ attachments.length }} foto
          </span>
        </h2>
        <p class="text-[11px] text-muted mt-0.5">PNG, JPG, atau WEBP • Maks. 2 MB per foto</p>
      </div>

      <BaseButton
        type="button"
        size="sm"
        variant="secondary"
        :disabled="isUploading"
        @click="triggerFileInput"
      >
        <ImagePlus class="size-3.5" />
        <span>{{ isUploading ? 'Mengunggah...' : 'Tambah Foto' }}</span>
      </BaseButton>
      <input
        ref="fileInput"
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp"
        class="hidden"
        @change="handleFilesSelected"
      />
    </div>

    <div
      v-if="errorMessage"
      class="flex items-start gap-2 rounded-[6px] border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-2.5 text-xs text-[var(--danger)]"
    >
      <AlertCircle class="size-4 shrink-0 mt-0.5" />
      <span class="flex-1">{{ errorMessage }}</span>
      <button
        type="button"
        class="shrink-0 opacity-70 hover:opacity-100 cursor-pointer"
        @click="errorMessage = null"
      >
        <X class="size-3.5" />
      </button>
    </div>

    <div v-if="isLoading" class="py-6 text-center text-xs text-muted">
      Memuat foto bukti...
    </div>

    <button
      v-else-if="attachments.length === 0"
      type="button"
      class="w-full rounded-[10px] border border-dashed border-line-strong bg-panel-elevated/40 p-5 text-center transition-colors hover:border-primary/60 hover:bg-primary-light/30 cursor-pointer"
      @click="triggerFileInput"
    >
      <ImagePlus class="mx-auto size-6 text-muted mb-1.5" />
      <p class="text-xs font-medium text-ink">Belum ada foto bukti</p>
      <p class="text-[11px] text-muted mt-0.5">
        Klik untuk memilih satu atau beberapa foto bukti turun map
      </p>
    </button>

    <div v-else class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
      <div
        v-for="item in attachments"
        :key="item.id"
        class="group relative aspect-square overflow-hidden rounded-[8px] border border-line bg-panel-elevated"
      >
        <button
          type="button"
          class="h-full w-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
          :title="item.fileName"
          @click="openPreview(item)"
        >
          <img
            v-if="previewMap[item.id]"
            :src="previewMap[item.id]"
            :alt="item.fileName"
            class="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
          <span
            class="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/25 group-hover:opacity-100"
          >
            <Eye class="size-4 text-white drop-shadow" />
          </span>
        </button>

        <button
          type="button"
          class="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity hover:bg-[var(--danger)] group-hover:opacity-100 focus:opacity-100 cursor-pointer"
          title="Hapus foto"
          @click.stop="handleDelete(item)"
        >
          <Trash2 class="size-3" />
        </button>
      </div>
    </div>

    <BaseModal
      v-model="previewModalOpen"
      :title="activePreview?.fileName || 'Preview Foto Bukti'"
      max-width-class="max-w-3xl"
    >
      <div v-if="activePreview" class="space-y-3">
        <div class="flex items-center justify-center rounded-[8px] bg-panel-elevated p-2">
          <img
            v-if="previewMap[activePreview.id]"
            :src="previewMap[activePreview.id]"
            :alt="activePreview.fileName"
            class="max-h-[75vh] w-auto max-w-full rounded-[4px] object-contain"
          />
        </div>
        <div class="flex items-center justify-between text-xs text-muted">
          <span class="truncate">{{ activePreview.fileName }}</span>
          <span class="shrink-0 ml-3">{{ formatSize(activePreview.size) }}</span>
        </div>
      </div>

      <template #footer>
        <div class="flex w-full items-center justify-between gap-2">
          <BaseButton
            v-if="activePreview"
            type="button"
            variant="danger"
            size="sm"
            @click="handleDelete(activePreview)"
          >
            <Trash2 class="size-3.5" />
            <span>Hapus Foto</span>
          </BaseButton>
          <div class="flex items-center gap-2">
            <BaseButton
              v-if="activePreview"
              type="button"
              variant="secondary"
              size="sm"
              @click="downloadSingle(activePreview)"
            >
              <Download class="size-3.5" />
              <span>Unduh</span>
            </BaseButton>
            <BaseButton type="button" variant="ghost" size="sm" @click="previewModalOpen = false">
              Tutup
            </BaseButton>
          </div>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
