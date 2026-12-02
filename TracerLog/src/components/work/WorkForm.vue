<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick, onUnmounted } from 'vue'
import { format } from 'date-fns'
import { ImagePlus, X, AlertCircle } from '@lucide/vue'
import { useWorkStore } from '@/stores/workStore'
import type { DesignType, Work, WorkStatus } from '@/types'
import { DESIGN_TYPES, WORK_STATUSES } from '@/types'
import type { CreateWorkDto } from '@/repositories/workRepository'
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from '@/repositories/attachmentRepository'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseTextarea from '@/components/ui/BaseTextarea.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = withDefaults(
  defineProps<{
    initialData?: Partial<Work>
    submitLabel?: string
    isSubmitting?: boolean
    allowSaveAndAddMore?: boolean
  }>(),
  {
    initialData: undefined,
    submitLabel: 'Simpan Pekerjaan',
    isSubmitting: false,
    allowSaveAndAddMore: false,
  },
)

const emit = defineEmits<{
  (e: 'submit', data: CreateWorkDto, files: File[], addMore?: boolean): void
  (e: 'cancel'): void
}>()

const workStore = useWorkStore()
const formRef = ref<HTMLFormElement | null>(null)
const customerDatalistId = `customer-history-${Math.random().toString(36).slice(2, 8)}`

const form = reactive<{
  designType: DesignType
  rNumber: string
  customer: string
  status: WorkStatus
  workDate: string
  description: string
  notes: string
}>({
  designType: 'R',
  rNumber: '',
  customer: '',
  status: 'PROGRESS',
  workDate: format(new Date(), 'yyyy-MM-dd'),
  description: '',
  notes: '',
})

const errors = reactive<{
  rNumber?: string
  customer?: string
  workDate?: string
}>({})

// History suggestions from recent works (most recent first, case-insensitive deduplicated)
const sortedRecentWorks = computed(() => {
  return [...workStore.works].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
})

function buildRecentUniqueList(extractor: (w: Work) => string, limit: number): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const w of sortedRecentWorks.value) {
    const val = extractor(w).trim()
    if (!val) continue
    const key = val.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    result.push(val)
    if (result.length >= limit) break
  }
  return result
}

const customerHistory = computed(() => buildRecentUniqueList((w) => w.customer, 12))
const descriptionHistory = computed(() => buildRecentUniqueList((w) => w.description || '', 6))

// Image attachment state
const selectedFiles = ref<File[]>([])
const filePreviews = ref<string[]>([])
const imageError = ref<string | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

onUnmounted(() => {
  clearFiles()
})

function initForm() {
  if (props.initialData) {
    form.designType = props.initialData.designType || 'R'
    form.rNumber = props.initialData.rNumber || ''
    form.customer = props.initialData.customer || ''
    form.status = props.initialData.status || 'PROGRESS'
    form.workDate = props.initialData.workDate || format(new Date(), 'yyyy-MM-dd')
    form.description = props.initialData.description || ''
    form.notes = props.initialData.notes || ''
  } else {
    form.designType = 'R'
    form.rNumber = ''
    form.customer = ''
    form.status = 'PROGRESS'
    form.workDate = format(new Date(), 'yyyy-MM-dd')
    form.description = ''
    form.notes = ''
  }
  errors.rNumber = undefined
  errors.customer = undefined
  errors.workDate = undefined
  clearFiles()
}

watch(() => props.initialData, initForm, { immediate: true })

function clearFiles() {
  for (const url of filePreviews.value) {
    URL.revokeObjectURL(url)
  }
  selectedFiles.value = []
  filePreviews.value = []
  imageError.value = null
}

function triggerFileInput() {
  imageError.value = null
  fileInput.value?.click()
}

function handleFilesSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files || [])
  input.value = ''

  if (files.length === 0) return

  imageError.value = null
  const errorMessages: string[] = []

  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      errorMessages.push(`${file.name}: Format harus PNG, JPG, atau WEBP`)
      continue
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      errorMessages.push(`${file.name}: Ukuran maksimal 2 MB per file`)
      continue
    }
    selectedFiles.value.push(file)
    filePreviews.value.push(URL.createObjectURL(file))
  }

  if (errorMessages.length > 0) {
    imageError.value = errorMessages[0] ?? 'File tidak valid'
  }
}

function removeFile(index: number) {
  URL.revokeObjectURL(filePreviews.value[index]!)
  selectedFiles.value.splice(index, 1)
  filePreviews.value.splice(index, 1)
}

function validate(): boolean {
  let valid = true
  errors.rNumber = undefined
  errors.customer = undefined
  errors.workDate = undefined

  if (!form.rNumber.trim()) {
    errors.rNumber = 'Nomor design wajib diisi'
    valid = false
  }

  if (!form.customer.trim()) {
    errors.customer = 'Nama customer wajib diisi'
    valid = false
  }

  if (!form.workDate) {
    errors.workDate = 'Tanggal pekerjaan harus dipilih'
    valid = false
  }

  return valid
}

function handleSubmit(addMore = false) {
  if (!validate()) return

  emit(
    'submit',
    {
      designType: form.designType,
      rNumber: form.rNumber.trim(),
      customer: form.customer.trim(),
      status: form.status,
      workDate: form.workDate,
      description: form.description.trim(),
      notes: form.notes.trim(),
    },
    [...selectedFiles.value],
    addMore,
  )

  if (addMore) {
    form.rNumber = ''
    form.customer = ''
    form.description = ''
    form.notes = ''
    errors.rNumber = undefined
    errors.customer = undefined
    clearFiles()
    nextTick(() => {
      formRef.value?.querySelector<HTMLInputElement>('input[type="text"]')?.focus()
    })
  }
}
</script>

<template>
  <form ref="formRef" class="space-y-4" @submit.prevent="handleSubmit(false)">
    <!-- Radio Group Horizontal Kategori Design -->
    <div class="space-y-1.5">
      <label class="block text-xs font-medium text-ink-secondary">
        Kategori Design <span class="text-[var(--danger)]">*</span>
      </label>
      <div class="flex flex-wrap items-center gap-4 py-1">
        <label
          v-for="item in DESIGN_TYPES"
          :key="item.value"
          class="flex items-center gap-2 cursor-pointer text-xs font-medium text-ink"
        >
          <input
            v-model="form.designType"
            type="radio"
            :value="item.value"
            class="size-4 accent-primary cursor-pointer"
          />
          <span>{{ item.label }}</span>
        </label>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <BaseInput
        v-model="form.rNumber"
        :label="`Nomor Design (${form.designType}-)`"
        placeholder="Contoh: 2610240"
        :error="errors.rNumber"
        required
      />

      <div class="space-y-1.5">
        <BaseInput
          v-model="form.customer"
          label="Nama Pelanggan (Customer)"
          placeholder="Contoh: GIS"
          :list="customerDatalistId"
          :error="errors.customer"
          required
        />
        <datalist :id="customerDatalistId">
          <option v-for="cust in customerHistory" :key="cust" :value="cust" />
        </datalist>
        <div v-if="customerHistory.length > 0" class="flex flex-wrap items-center gap-1">
          <span class="text-[10px] text-muted mr-0.5">Riwayat:</span>
          <button
            v-for="cust in customerHistory.slice(0, 5)"
            :key="cust"
            type="button"
            class="rounded-full border border-line bg-panel-elevated/70 px-2 py-0.5 text-[10px] font-medium text-ink-secondary hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
            @click="form.customer = cust"
          >
            {{ cust }}
          </button>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <BaseSelect
        v-model="form.status"
        label="Status Pengerjaan"
        :options="WORK_STATUSES"
        required
      />

      <BaseInput
        v-model="form.workDate"
        label="Tanggal Pekerjaan"
        type="date"
        :error="errors.workDate"
        required
      />
    </div>

    <div class="space-y-1.5">
      <BaseTextarea
        v-model="form.description"
        label="Keterangan Pekerjaan (Opsional)"
        placeholder="Contoh: Mengerjakan Produksi Rotary, lanjut design baru..."
        hint="Muncul di laporan WhatsApp sebelum status (opsional)"
        :rows="2"
      />
      <div v-if="descriptionHistory.length > 0" class="flex flex-wrap items-center gap-1">
        <span class="text-[10px] text-muted mr-0.5">Riwayat:</span>
        <button
          v-for="desc in descriptionHistory.slice(0, 5)"
          :key="desc"
          type="button"
          class="max-w-[220px] truncate rounded-full border border-line bg-panel-elevated/70 px-2 py-0.5 text-[10px] font-medium text-ink-secondary hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
          :title="desc"
          @click="form.description = desc"
        >
          {{ desc }}
        </button>
      </div>
    </div>

    <BaseTextarea
      v-model="form.notes"
      label="Catatan Internal (Opsional)"
      placeholder="Catatan nomor area SO, instruksi cetak, detail revisi, dll..."
      hint="Internal only — aman dan tidak akan dikirim ke laporan WhatsApp"
      :rows="3"
    />

    <!-- Image Attachments (Optional) -->
    <div class="space-y-2 pt-1 border-t border-line/60">
      <div class="flex items-center justify-between pt-2">
        <div>
          <label class="block text-xs font-medium text-ink-secondary">
            Lampiran Gambar (Opsional)
          </label>
          <p class="text-[11px] text-muted mt-0.5">PNG, JPG, atau WEBP • Maks. 2 MB per file</p>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-[6px] border border-line px-2.5 py-1 text-xs font-medium text-ink-secondary hover:bg-panel-elevated hover:border-line-strong transition-colors cursor-pointer"
          @click="triggerFileInput"
        >
          <ImagePlus class="size-3.5" />
          <span>Pilih Gambar</span>
        </button>
        <input
          ref="fileInput"
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          class="hidden"
          @change="handleFilesSelected"
        />
      </div>

      <!-- Image Error -->
      <div
        v-if="imageError"
        class="flex items-start gap-2 rounded-[6px] border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-2.5 text-xs text-[var(--danger)]"
      >
        <AlertCircle class="size-3.5 shrink-0 mt-0.5" />
        <span class="flex-1">{{ imageError }}</span>
        <button
          type="button"
          class="shrink-0 opacity-70 hover:opacity-100 cursor-pointer"
          @click="imageError = null"
        >
          <X class="size-3" />
        </button>
      </div>

      <!-- Image Previews -->
      <div v-if="filePreviews.length > 0" class="flex flex-wrap gap-2">
        <div
          v-for="(url, idx) in filePreviews"
          :key="idx"
          class="group relative size-16 overflow-hidden rounded-[6px] border border-line bg-panel-elevated"
        >
          <img :src="url" :alt="selectedFiles[idx]?.name" class="h-full w-full object-cover" />
          <button
            type="button"
            class="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            title="Hapus gambar"
            @click="removeFile(idx)"
          >
            <X class="size-4 text-white" />
          </button>
        </div>
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-end gap-2 pt-2">
      <BaseButton type="button" variant="ghost" @click="emit('cancel')">
        Batal
      </BaseButton>
      <BaseButton
        v-if="allowSaveAndAddMore"
        type="button"
        variant="secondary"
        :disabled="isSubmitting"
        @click="handleSubmit(true)"
      >
        Simpan &amp; Tambah Lagi
      </BaseButton>
      <BaseButton type="submit" variant="primary" :disabled="isSubmitting">
        {{ isSubmitting ? 'Menyimpan...' : submitLabel }}
      </BaseButton>
    </div>
  </form>
</template>
