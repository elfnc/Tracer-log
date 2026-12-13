<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Trash2, AlertTriangle, Clock, Check, Save } from '@lucide/vue'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import type { DesignType, TaskType, Work, WorkStatus } from '@/types'
import { DESIGN_TYPES, WORK_STATUSES, WORK_STATUS_LABELS } from '@/types'
import { workRepository } from '@/repositories/workRepository'
import { useWorkStore } from '@/stores/workStore'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseTextarea from '@/components/ui/BaseTextarea.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import WorkAttachments from '@/components/work/WorkAttachments.vue'

const route = useRoute()
const router = useRouter()
const workStore = useWorkStore()

const work = ref<Work | null>(null)
const isLoading = ref(true)
const isSaving = ref(false)
const saveSuccess = ref(false)
const isConfirmingDelete = ref(false)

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
  workDate: '',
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

const displayCode = computed(() => {
  if (!work.value) return ''
  if (work.value.taskType === 'general') {
    return work.value.title || work.value.rNumber || 'Task Umum'
  }
  return `${work.value.designType || 'R'}-${work.value.rNumber}`
})

onMounted(async () => {
  const id = String(route.params.id || '')
  isLoading.value = true
  try {
    const found = await workRepository.getById(id)
    if (found) {
      work.value = found
      form.taskType = found.taskType || 'design'
      form.title = found.title || ''
      form.designType = found.designType || 'R'
      form.rNumber = found.rNumber
      form.customer = found.customer
      form.status = found.status
      form.workDate = found.workDate
      form.description = found.description || ''
      form.notes = found.notes || ''
    }
  } finally {
    isLoading.value = false
  }
})

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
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
  } else if (!form.title.trim()) {
    errors.title = 'Judul task wajib diisi'
    valid = false
  }
  if (!form.workDate) {
    errors.workDate = 'Tanggal pekerjaan harus dipilih'
    valid = false
  }

  return valid
}

async function handleSave() {
  if (!work.value || !validate()) return

  isSaving.value = true
  saveSuccess.value = false
  try {
    const updated = await workStore.updateWork(work.value.id, {
      taskType: form.taskType,
      title: form.title.trim(),
      designType: form.taskType === 'design' ? form.designType : undefined,
      rNumber: form.taskType === 'design' ? form.rNumber.trim() : '',
      customer: form.customer.trim(),
      status: form.status,
      workDate: form.workDate,
      description: form.description.trim(),
      notes: form.notes.trim(),
    })
    if (updated) {
      work.value = updated
      form.taskType = updated.taskType || 'design'
      form.title = updated.title || ''
      form.designType = updated.designType || 'R'
      form.rNumber = updated.rNumber
      form.customer = updated.customer
      form.status = updated.status
      form.workDate = updated.workDate
      form.description = updated.description || ''
      form.notes = updated.notes || ''
      saveSuccess.value = true
      setTimeout(() => {
        saveSuccess.value = false
      }, 2500)
    }
  } finally {
    isSaving.value = false
  }
}

async function handleDelete() {
  if (!work.value) return
  await workStore.deleteWork(work.value.id)
  router.push('/')
}

function formatDate(isoString?: string) {
  if (!isoString) return '-'
  try {
    return format(new Date(isoString), 'd MMM yyyy, HH:mm', { locale: idLocale })
  } catch {
    return isoString
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Top Bar -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <BaseButton type="button" variant="secondary" size="sm" @click="goBack">
          <ArrowLeft class="size-4" />
          <span>Kembali</span>
        </BaseButton>
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="text-xl font-bold tracking-tight text-ink">Task Detail</h1>
          <span
            v-if="work"
            class="rounded-[6px] border border-line bg-panel-elevated px-2.5 py-0.5 text-xs font-bold tabular-nums text-ink"
          >
            {{ displayCode }}
          </span>
          <BaseBadge v-if="work" :status="work.status" />
        </div>
      </div>

      <BaseButton
        v-if="work && !isConfirmingDelete"
        type="button"
        variant="ghost"
        size="sm"
        class="text-[var(--danger)] hover:bg-[var(--danger-soft)]"
        @click="isConfirmingDelete = true"
      >
        <Trash2 class="size-4" />
        <span>Hapus Pekerjaan</span>
      </BaseButton>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="glass-card rounded-[12px] p-10 text-center text-sm text-muted">
      Memuat detail pekerjaan...
    </div>

    <!-- Not Found -->
    <div
      v-else-if="!work"
      class="glass-card rounded-[12px] p-10 text-center space-y-3"
    >
      <p class="text-base font-semibold text-ink">Pekerjaan tidak ditemukan</p>
      <p class="text-xs text-muted">
        Data pekerjaan mungkin sudah dihapus atau URL tidak valid.
      </p>
      <div class="pt-1">
        <BaseButton type="button" variant="primary" size="sm" @click="router.push('/')">
          Kembali ke Dashboard
        </BaseButton>
      </div>
    </div>

    <!-- Main Content -->
    <template v-else>
      <!-- Delete Confirmation Banner -->
      <div
        v-if="isConfirmingDelete"
        class="rounded-[10px] border border-[var(--danger)]/35 bg-[var(--danger-soft)] p-4 text-xs text-[var(--danger)]"
      >
        <div class="flex items-start gap-3">
          <AlertTriangle class="size-5 shrink-0 mt-0.5" />
          <div class="flex-1 space-y-1.5">
            <p class="text-sm font-semibold">
              Hapus pekerjaan {{ displayCode }}?
            </p>
            <p class="leading-relaxed opacity-90">
              Pekerjaan ini beserta seluruh catatan internal dan lampiran gambarnya akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
            </p>
            <div class="flex items-center gap-2 pt-2">
              <BaseButton size="sm" variant="danger" @click="handleDelete">
                Ya, Hapus Sekarang
              </BaseButton>
              <BaseButton size="sm" variant="ghost" @click="isConfirmingDelete = false">
                Batal
              </BaseButton>
            </div>
          </div>
        </div>
      </div>

      <!-- 2-Column Detail & Attachments -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- Left: Form Edit Pekerjaan (7 cols) -->
        <form
          class="glass-card rounded-[12px] p-5 space-y-4 lg:col-span-7"
          @submit.prevent="handleSave"
        >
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

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

            <BaseInput
              v-model="form.customer"
              :label="form.taskType === 'design' ? 'Nama Pelanggan (Customer)' : 'Customer / Terkait (Opsional)'"
              placeholder="Contoh: GIS"
              :error="errors.customer"
              :required="form.taskType === 'design'"
            />
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

          <BaseTextarea
            v-model="form.description"
            label="Keterangan Pekerjaan"
            placeholder="Contoh: Mengerjakan Produksi Rotary, lanjut design baru..."
            hint="Muncul di laporan WhatsApp sebelum status (opsional)"
            :rows="2"
          />

          <BaseTextarea
            v-model="form.notes"
            label="Catatan Internal"
            placeholder="Catatan nomor area SO, instruksi cetak, atau detail revisi..."
            hint="Internal only — aman dan tidak akan dikirim ke laporan WhatsApp"
            :rows="4"
          />

          <!-- Timestamp Metadata & Save -->
          <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-line/60">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
              <div class="flex items-center gap-1.5">
                <Clock class="size-3" />
                <span>Dibuat: {{ formatDate(work.createdAt) }}</span>
              </div>
              <span>Diperbarui: {{ formatDate(work.updatedAt) }}</span>
            </div>

            <div class="flex items-center gap-2.5">
              <span
                v-if="saveSuccess"
                class="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
              >
                <Check class="size-3.5" />
                Tersimpan
              </span>
              <BaseButton type="submit" variant="primary" :disabled="isSaving">
                <Save class="size-4" />
                <span>{{ isSaving ? 'Menyimpan...' : 'Simpan Perubahan' }}</span>
              </BaseButton>
            </div>
          </div>
        </form>

        <!-- Right: Lampiran Gambar (5 cols) -->
        <div class="glass-card rounded-[12px] p-5 lg:col-span-5">
          <WorkAttachments :work-id="work.id" />
        </div>
      </div>
    </template>
  </div>
</template>
