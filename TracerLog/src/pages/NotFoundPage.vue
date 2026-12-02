<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Compass, Home } from '@lucide/vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const route = useRoute()
const router = useRouter()

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}
</script>

<template>
  <div class="flex min-h-[65vh] items-center justify-center px-4 py-10">
    <section class="glass-card w-full max-w-md rounded-[16px] p-6 sm:p-8 text-center space-y-5">
      <div
        class="mx-auto flex size-14 items-center justify-center rounded-full bg-primary-light text-primary"
      >
        <Compass class="size-7" />
      </div>

      <div class="space-y-1.5">
        <p class="text-xs font-bold uppercase tracking-widest text-primary">Error 404</p>
        <h1 class="text-xl font-bold tracking-tight text-ink sm:text-2xl">
          Halaman Tidak Ditemukan
        </h1>
        <p class="text-xs text-ink-secondary sm:text-sm">
          Alamat <code class="rounded bg-panel-elevated px-1.5 py-0.5 font-mono text-[11px] text-ink">{{ route.fullPath }}</code> tidak tersedia atau sudah dipindahkan.
        </p>
      </div>

      <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
        <BaseButton variant="secondary" @click="goBack">
          <ArrowLeft class="size-4" />
          <span>Kembali</span>
        </BaseButton>
        <BaseButton variant="primary" @click="router.push('/')">
          <Home class="size-4" />
          <span>Ke Dashboard</span>
        </BaseButton>
      </div>
    </section>
  </div>
</template>
