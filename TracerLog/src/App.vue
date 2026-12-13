<script setup lang="ts">
import { onMounted } from 'vue'
import AppLayout from '@/components/layout/AppLayout.vue'
import PinLockScreen from '@/components/auth/PinLockScreen.vue'
import { useProfileStore } from '@/stores/profileStore'
import { useWorkStore } from '@/stores/workStore'

const profileStore = useProfileStore()
const workStore = useWorkStore()

onMounted(async () => {
  await profileStore.fetchProfile()
  await workStore.fetchWorks()
})
</script>

<template>
  <PinLockScreen v-if="profileStore.isProfileLoaded && !profileStore.isUnlocked" />
  <AppLayout v-if="profileStore.isUnlocked" />
</template>
