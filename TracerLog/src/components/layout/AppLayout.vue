<script setup lang="ts">
import AppTopbar from './AppTopbar.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col text-ink">
    <AppTopbar />
    <main class="flex-1">
      <div class="mx-auto max-w-[1440px] p-4 md:p-8">
        <RouterView v-slot="{ Component }">
          <Transition name="page" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </div>
    </main>
  </div>
</template>
