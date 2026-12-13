import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Profile } from '@/types'
import { profileRepository, DEFAULT_PROFILE } from '@/repositories/profileRepository'
import { createPinCredentials, verifyPin } from '@/utils/pinCrypto'

export const useProfileStore = defineStore('profile', () => {
  const profile = ref<Profile>({ ...DEFAULT_PROFILE })
  const isLoading = ref<boolean>(false)
  const isProfileLoaded = ref<boolean>(false)
  const isUnlocked = ref<boolean>(false)

  const hasPin = computed(() => Boolean(profile.value.pinHash && profile.value.pinSalt))

  async function fetchProfile() {
    isLoading.value = true
    try {
      profile.value = await profileRepository.getProfile()
      isProfileLoaded.value = true
    } finally {
      isLoading.value = false
    }
  }

  async function updateProfile(data: Partial<Omit<Profile, 'id'>>) {
    isLoading.value = true
    try {
      profile.value = await profileRepository.updateProfile(data)
    } finally {
      isLoading.value = false
    }
  }

  async function setupPin(pin: string) {
    const { pinHash, pinSalt } = await createPinCredentials(pin)
    await updateProfile({ pinHash, pinSalt })
    isUnlocked.value = true
  }

  async function unlockWithPin(pin: string): Promise<boolean> {
    const { pinHash, pinSalt } = profile.value
    if (!pinHash || !pinSalt) return false
    const ok = await verifyPin(pin, pinHash, pinSalt)
    if (ok) {
      isUnlocked.value = true
    }
    return ok
  }

  function lockScreen() {
    isUnlocked.value = false
  }

  return {
    profile,
    isLoading,
    isProfileLoaded,
    isUnlocked,
    hasPin,
    fetchProfile,
    updateProfile,
    setupPin,
    unlockWithPin,
    lockScreen,
  }
})
