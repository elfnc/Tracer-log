<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { FileSpreadsheet, Sparkles, ArrowLeft, Calendar } from '@lucide/vue'
import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { useAdminReportStore } from '../stores/admin-report.store'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()
const adminReportStore = useAdminReportStore()

onMounted(async () => {
  await adminReportStore.fetchReports()
})

function formatSelectedDate(dateStr: string) {
  try {
    return format(parseISO(dateStr), 'EEEE, d MMMM yyyy', { locale: idLocale })
  } catch {
    return dateStr
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header (Title: Admin Report in English, Subtitle in Indonesian) -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-xl font-semibold tracking-tight text-ink md:text-2xl">Admin Report</h1>
        <p class="text-xs text-ink-secondary md:text-sm">
          Catat daftar map turun ke engraving, lampirkan foto bukti, dan salin teks laporan WhatsApp
        </p>
      </div>

      <div class="flex items-center gap-1.5 rounded-full bg-primary-light/60 px-3 py-1 text-[11px] font-medium text-primary self-start sm:self-auto">
        <Calendar class="size-3.5" />
        <span>{{ formatSelectedDate(adminReportStore.selectedDate) }}</span>
      </div>
    </div>

    <!-- Coming Soon Card -->
    <div class="glass-card rounded-[12px] p-8 sm:p-12 text-center max-w-2xl mx-auto">
      <div class="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary-light text-primary mb-4">
        <FileSpreadsheet class="size-7" />
      </div>

      <div class="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary-light/60 px-3 py-1 text-[11px] font-semibold text-primary mb-3">
        <Sparkles class="size-3.5" />
        <span>Coming Soon</span>
      </div>

      <h2 class="text-lg font-semibold text-ink sm:text-xl">
        Modul Admin Report Sedang Dikembangkan
      </h2>

      <p class="mt-2 text-xs sm:text-sm text-ink-secondary leading-relaxed max-w-md mx-auto">
        Fitur ini akan memudahkan admin mencatat data map (nomor R# &amp; nomor SPP) satu per satu, melampirkan foto bukti (multiple), lalu menghasilkan caption teks laporan siap kirim ke WhatsApp.
      </p>

      <div class="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-muted">
        <span class="rounded-[6px] border border-line bg-panel px-2.5 py-1">1. Buat Laporan</span>
        <span>→</span>
        <span class="rounded-[6px] border border-line bg-panel px-2.5 py-1">2. Tambah Map (R# &amp; SPP)</span>
        <span>→</span>
        <span class="rounded-[6px] border border-line bg-panel px-2.5 py-1">3. Upload Foto Bukti</span>
        <span>→</span>
        <span class="rounded-[6px] border border-line bg-panel px-2.5 py-1">4. Salin &amp; Kirim WA</span>
      </div>

      <div class="mt-7 flex justify-center">
        <BaseButton variant="secondary" @click="router.push('/')">
          <ArrowLeft class="size-4" />
          <span>Kembali ke Dashboard</span>
        </BaseButton>
      </div>
    </div>
  </div>
</template>
