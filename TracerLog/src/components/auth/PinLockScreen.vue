<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Delete, Lock, ShieldCheck } from '@lucide/vue'
import { useProfileStore } from '@/stores/profileStore'
import { PIN_LENGTH } from '@/utils/pinCrypto'

const props = withDefaults(
  defineProps<{
    forceSetup?: boolean
    allowCancel?: boolean
  }>(),
  {
    forceSetup: false,
    allowCancel: false,
  },
)

const emit = defineEmits<{
  (e: 'unlocked'): void
  (e: 'cancel'): void
}>()

const profileStore = useProfileStore()

const digits = ref('')
const firstPin = ref<string | null>(null)
const errorMsg = ref<string | null>(null)
const isProcessing = ref(false)

const isCreateMode = computed(() => props.forceSetup || !profileStore.hasPin)
const isConfirmStep = computed(() => isCreateMode.value && firstPin.value !== null)

const headingText = computed(() => {
  if (!isCreateMode.value) return 'Layar Terkunci'
  return isConfirmStep.value ? 'Konfirmasi PIN Baru' : 'Buat PIN 6 Digit'
})

const subtitleText = computed(() => {
  if (!isCreateMode.value) {
    return `Masukkan 6 digit PIN untuk membuka DailyLog (${profileStore.profile.name})`
  }
  return isConfirmStep.value
    ? 'Masukkan ulang 6 digit PIN yang sama untuk menyimpan'
    : 'PIN belum diatur pada profil. Buat 6 digit PIN keamanan Anda'
})

const keypadRows = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
]

async function handleCompletePin(pin: string) {
  if (isProcessing.value) return
  isProcessing.value = true
  errorMsg.value = null

  try {
    if (isCreateMode.value) {
      if (firstPin.value === null) {
        firstPin.value = pin
        digits.value = ''
        return
      }

      if (pin !== firstPin.value) {
        errorMsg.value = 'PIN konfirmasi tidak cocok. Silakan ulangi.'
        digits.value = ''
        return
      }

      await profileStore.setupPin(pin)
      digits.value = ''
      firstPin.value = null
      emit('unlocked')
      return
    }

    const ok = await profileStore.unlockWithPin(pin)
    if (ok) {
      digits.value = ''
      emit('unlocked')
    } else {
      errorMsg.value = 'PIN salah. Silakan coba lagi.'
      digits.value = ''
    }
  } finally {
    isProcessing.value = false
  }
}

function pressDigit(num: string) {
  if (isProcessing.value || digits.value.length >= PIN_LENGTH) return
  errorMsg.value = null
  digits.value += num
  if (digits.value.length === PIN_LENGTH) {
    void handleCompletePin(digits.value)
  }
}

function pressBackspace() {
  if (isProcessing.value || digits.value.length === 0) return
  errorMsg.value = null
  digits.value = digits.value.slice(0, -1)
}

function pressResetOrCancel() {
  if (isProcessing.value) return
  errorMsg.value = null
  if (digits.value.length > 0) {
    digits.value = ''
    return
  }
  if (isConfirmStep.value) {
    firstPin.value = null
    return
  }
  if (props.allowCancel) {
    emit('cancel')
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  if (/^[0-9]$/.test(e.key)) {
    e.preventDefault()
    pressDigit(e.key)
  } else if (e.key === 'Backspace') {
    e.preventDefault()
    pressBackspace()
  } else if (e.key === 'Escape' && props.allowCancel) {
    e.preventDefault()
    emit('cancel')
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-app/95 backdrop-blur-md p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Kunci Layar PIN"
  >
    <section class="glass-card w-full max-w-sm rounded-[20px] p-6 sm:p-7 text-center space-y-6">
      <!-- Header -->
      <div class="space-y-2">
        <div
          class="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary-light text-primary"
        >
          <ShieldCheck v-if="isCreateMode" class="size-6" />
          <Lock v-else class="size-6" />
        </div>
        <h1 class="text-lg font-bold tracking-tight text-ink sm:text-xl">
          {{ headingText }}
        </h1>
        <p class="text-xs text-ink-secondary">
          {{ subtitleText }}
        </p>
      </div>

      <!-- 6-Digit PIN Dots -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-center gap-3" aria-label="Indikator 6 digit PIN">
          <span
            v-for="idx in PIN_LENGTH"
            :key="idx"
            class="size-3.5 rounded-full border-2 transition-all duration-150"
            :class="
              idx <= digits.length
                ? 'scale-110 border-primary bg-primary'
                : 'border-line-strong bg-transparent'
            "
          />
        </div>

        <p v-if="errorMsg" class="text-xs font-medium text-[var(--danger)]">
          {{ errorMsg }}
        </p>
        <p v-else-if="isProcessing" class="text-xs font-medium text-primary">
          Memverifikasi PIN...
        </p>
        <p v-else class="text-[11px] text-muted">
          Gunakan keypad di bawah
        </p>
      </div>

      <!-- Numeric Keypad Only -->
      <div class="mx-auto grid max-w-[260px] grid-cols-3 gap-3 select-none">
        <template v-for="(row, rIdx) in keypadRows" :key="rIdx">
          <button
            v-for="num in row"
            :key="num"
            type="button"
            :disabled="isProcessing"
            class="flex h-14 items-center justify-center rounded-2xl border border-line bg-panel text-lg font-bold text-ink shadow-2xs transition active:scale-95 hover:bg-panel-elevated disabled:opacity-50 cursor-pointer"
            @click="pressDigit(num)"
          >
            {{ num }}
          </button>
        </template>

        <button
          type="button"
          :disabled="isProcessing"
          class="flex h-14 items-center justify-center rounded-2xl border border-line bg-panel-elevated/60 text-xs font-semibold text-ink-secondary transition active:scale-95 hover:bg-panel-elevated hover:text-ink disabled:opacity-50 cursor-pointer"
          @click="pressResetOrCancel"
        >
          {{
            digits.length > 0
              ? 'Hapus'
              : isConfirmStep
                ? 'Ulangi'
                : allowCancel
                  ? 'Batal'
                  : 'Reset'
          }}
        </button>

        <button
          type="button"
          :disabled="isProcessing"
          class="flex h-14 items-center justify-center rounded-2xl border border-line bg-panel text-lg font-bold text-ink shadow-2xs transition active:scale-95 hover:bg-panel-elevated disabled:opacity-50 cursor-pointer"
          @click="pressDigit('0')"
        >
          0
        </button>

        <button
          type="button"
          aria-label="Hapus satu digit"
          :disabled="isProcessing || digits.length === 0"
          class="flex h-14 items-center justify-center rounded-2xl border border-line bg-panel-elevated/60 text-ink-secondary transition active:scale-95 hover:bg-panel-elevated hover:text-ink disabled:opacity-35 cursor-pointer"
          @click="pressBackspace"
        >
          <Delete class="size-5" />
        </button>
      </div>
    </section>
  </div>
</template>
