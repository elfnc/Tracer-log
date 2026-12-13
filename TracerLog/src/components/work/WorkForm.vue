<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick, onUnmounted } from 'vue'
import { format } from 'date-fns'
import { ImagePlus, X, AlertCircle } from '@lucide/vue'
import { useWorkStore } from '@/stores/workStore'
import type { DesignType, TaskType, Work, WorkStatus } from '@/types'
import { DESIGN_TYPES, WORK_STATUSES, WORK_STATUS_LABELS } from '@/types'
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
const showCustomerHistory = ref(false)
const showDescHistory = ref(false)

const form = reactive<{
  taskType: TaskType
  title: string
  designType: DesignType
  rNumber: string
  customer: string
  status: WorkStatus
  workDate: string
  description: string
  notes: string
}>({
  taskType: 'design',
  title: '',
  designType: 'R',
  rNumber: '',
  customer: '',
  status: 'TODO',
  workDate: format(new Date(), 'yyyy-MM-dd'),
  description: '',
  notes: '',
})

const statusOptions = WORK_STATUSES.map((s) => ({ value: s, label: WORK_STATUS_LABELS[s] }))

const errors = reactive<{
  title?: string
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
const descriptionHistory = computed(() => buildRecentUniqueList((w) => w.description || '', 10))

const filteredCustomerHistory = computed(() => {
  const q = form.customer.trim().toLowerCase()
  if (!q) return customerHistory.value
  return customerHistory.value.filter(
    (c) => c.toLowerCase().includes(q) && c.toLowerCase() !== q,
  )
})

const filteredDescriptionHistory = computed(() => {
  const q = form.description.trim().toLowerCase()
  if (!q) return descriptionHistory.value
  return descriptionHistory.value.filter(
    (d) => d.toLowerCase().includes(q) && d.toLowerCase() !== q,
  )
})

function selectCustomerHistory(cust: string) {
  form.customer = cust
  showCustomerHistory.value = false
}

function selectDescHistory(desc: string) {
  form.description = desc
  showDescHistory.value = false
}

function handleWrapperFocusOut(e: FocusEvent, target: 'customer' | 'description') {
  const wrapper = e.currentTarget as HTMLElement | null
  const nextFocused = e.relatedTarget as Node | null
  if (wrapper && nextFocused && wrapper.contains(nextFocused)) return
  if (target === 'customer') showCustomerHistory.value = false
  else showDescHistory.value = false
}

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
    form.taskType = props.initialData.taskType || 'design'
    form.title = props.initialData.title || ''
    form.designType = props.initialData.designType || 'R'
    form.rNumber = props.initialData.rNumber || ''
    form.customer = props.initialData.customer || ''
    form.status = props.initialData.status || 'TODO'
    form.workDate = props.initialData.workDate || format(new Date(), 'yyyy-MM-dd')
    form.description = props.initialData.description || ''
    form.notes = props.initialData.notes || ''
  } else {
    form.taskType = 'design'
    form.title = ''
    form.designType = 'R'
    form.rNumber = ''
    form.customer = ''
    form.status = 'TODO'
    form.workDate = format(new Date(), 'yyyy-MM-dd')
    form.description = ''
    form.notes = ''
  }
  errors.title = undefined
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
  errors.title = undefined
  errors.rNumber = undefined
  errors.customer = undefined
  errors.workDate = undefined

  if (form.taskType === 'design') {
    if (!form.rNumber.trim()) {
      errors.rNumber = 'Nomor design wajib diisi'
      valid = false
    }

    if (!form.customer.trim()) {
      errors.customer = 'Nama customer wajib diisi'
      valid = false
    }
  } else {
    if (!form.title.trim()) {
      errors.title = 'Judul task wajib diisi'
      valid = false
    }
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
      taskType: form.taskType,
      title: form.title.trim(),
      designType: form.taskType === 'design' ? form.designType : undefined,
      rNumber: form.taskType === 'design' ? form.rNumber.trim() : '',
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
    form.title = ''
    form.rNumber = ''
    form.customer = ''
    form.description = ''
    form.notes = ''
    errors.title = undefined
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
    <!-- Jenis Task Selector -->
    <div class="space-y-1.5">
      <label class="block text-xs font-medium text-ink-secondary">Jenis Task</label>
      <div class="inline-flex rounded-[8px] border border-line bg-panel-elevated/60 p-1">
        <button
          type="button"
          class="rounded-[6px] px-3 py-1 text-xs font-semibold transition-colors cursor-pointer"
          :class="
            form.taskType === 'design'
              ? 'bg-primary text-[var(--on-primary)] shadow-2xs'
              : 'text-ink-secondary hover:text-ink'
          "
          @click="form.taskType = 'design'"
        >
          Design Task
        </button>
        <button
          type="button"
          class="rounded-[6px] px-3 py-1 text-xs font-semibold transition-colors cursor-pointer"
          :class="
            form.taskType === 'general'
              ? 'bg-primary text-[var(--on-primary)] shadow-2xs'
              : 'text-ink-secondary hover:text-ink'
          "
          @click="form.taskType = 'general'"
        >
          General Task
        </button>
      </div>
    </div>

    <!-- Radio Group Horizontal Kategori Design (Design Task only) -->
    <div v-if="form.taskType === 'design'" class="space-y-1.5">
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
        v-if="form.taskType === 'design'"
        v-model="form.rNumber"
        :label="`Nomor Design (${form.designType}-)`"
        placeholder="Contoh: 2610240"
        :error="errors.rNumber"
        required
      />
      <BaseInput
        v-else
        v-model="form.title"
        label="Judul Task"
        placeholder="Contoh: Rapikan arsip folder produksi"
        :error="errors.title"
        required
      />

      <div
        class="relative"
        @focusin="showCustomerHistory = true"
        @click="showCustomerHistory = true"
        @focusout="handleWrapperFocusOut($event, 'customer')"
        @keydown.escape="showCustomerHistory = false"
      >
        <BaseInput
          v-model="form.customer"
          :label="form.taskType === 'design' ? 'Nama Pelanggan (Customer)' : 'Customer / Terkait (Opsional)'"
          placeholder="Contoh: GIS"
          :error="errors.customer"
          :required="form.taskType === 'design'"
        />
        <div
          v-if="showCustomerHistory && filteredCustomerHistory.length > 0"
          class="absolute left-0 right-0 top-full z-20 mt-1 max-h-44 overflow-y-auto rounded-[8px] border border-line bg-panel p-1 shadow-lg"
        >
          <p class="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
            Riwayat Customer
          </p>
          <button
            v-for="cust in filteredCustomerHistory"
            :key="cust"
            type="button"
            class="flex w-full items-center rounded-[6px] px-2.5 py-1.5 text-left text-xs font-medium text-ink hover:bg-primary-light hover:text-primary transition-colors cursor-pointer"
            @mousedown.prevent="selectCustomerHistory(cust)"
          >
            <span class="truncate">{{ cust }}</span>
          </button>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <BaseSelect
        v-model="form.status"
        label="Status Pengerjaan"
        :options="statusOptions"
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

    <div
      class="relative"
      @focusin="showDescHistory = true"
      @click="showDescHistory = true"
      @focusout="handleWrapperFocusOut($event, 'description')"
      @keydown.escape="showDescHistory = false"
    >
      <BaseTextarea
        v-model="form.description"
        label="Keterangan Pekerjaan (Opsional)"
        placeholder="Contoh: Mengerjakan Produksi Rotary, lanjut design baru..."
        hint="Muncul di laporan WhatsApp sebelum status (opsional)"
        :rows="2"
      />
      <div
        v-if="showDescHistory && filteredDescriptionHistory.length > 0"
        class="absolute left-0 right-0 top-full z-20 mt-1 max-h-44 overflow-y-auto rounded-[8px] border border-line bg-panel p-1 shadow-lg"
      >
        <p class="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
          Riwayat Keterangan
        </p>
        <button
          v-for="desc in filteredDescriptionHistory"
          :key="desc"
          type="button"
          class="flex w-full items-center rounded-[6px] px-2.5 py-1.5 text-left text-xs text-ink hover:bg-primary-light hover:text-primary transition-colors cursor-pointer"
          @mousedown.prevent="selectDescHistory(desc)"
        >
          <span class="truncate">{{ desc }}</span>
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
