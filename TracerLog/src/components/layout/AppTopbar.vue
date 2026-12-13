<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import {
  ClipboardList,
  Columns3,
  History,
  LayoutDashboard,
  Lock,
  Menu,
  Moon,
  Settings,
  Sun,
  User,
  X,
} from '@lucide/vue'
import { useTheme } from '@/composables/useTheme'
import { useProfileStore } from '@/stores/profileStore'

const route = useRoute()
const { isDark, toggle } = useTheme()
const profileStore = useProfileStore()

const isMobileMenuOpen = ref(false)

onMounted(async () => {
  await profileStore.fetchProfile()
})

watch(
  () => route.fullPath,
  () => {
    isMobileMenuOpen.value = false
  },
)

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/workspace', label: 'Workspace', icon: Columns3 },
  { to: '/history', label: 'Work History', icon: History },
]
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-line bg-panel/90 backdrop-blur-md">
    <div class="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 md:px-8">
      <!-- Brand -->
      <RouterLink to="/" class="flex items-center gap-2.5 min-w-0 shrink-0">
        <div
          class="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-primary text-[var(--on-primary)] shadow-xs"
        >
          <ClipboardList class="size-4.5" />
        </div>
        <div class="flex flex-col leading-none">
          <span class="text-base font-semibold tracking-tight text-ink">
            DailyLog<span class="font-extrabold text-accent">.</span>
          </span>
          <span class="hidden text-[10px] text-muted sm:block">Log it. Report it.</span>
        </div>
      </RouterLink>

      <!-- Desktop Navigation -->
      <nav class="hidden md:flex items-center gap-1" aria-label="Navigasi utama">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-2 rounded-[8px] px-3 py-1.5 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:bg-primary-light/70 hover:text-ink"
          active-class="!bg-primary-light !text-primary !font-semibold"
        >
          <component :is="item.icon" class="size-4 shrink-0" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <!-- Right Utilities -->
      <div class="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          title="Kunci Layar"
          aria-label="Kunci Layar"
          class="flex size-9 items-center justify-center rounded-[8px] border border-transparent text-ink-secondary transition-colors hover:border-line hover:bg-panel-elevated hover:text-ink cursor-pointer"
          @click="profileStore.lockScreen()"
        >
          <Lock class="size-4.5" />
        </button>

        <button
          type="button"
          :title="isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'"
          :aria-label="isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'"
          class="flex size-9 items-center justify-center rounded-[8px] border border-transparent text-ink-secondary transition-colors hover:border-line hover:bg-panel-elevated hover:text-ink cursor-pointer"
          @click="toggle"
        >
          <component :is="isDark ? Sun : Moon" class="size-4.5" />
        </button>

        <RouterLink
          to="/settings"
          title="Settings"
          aria-label="Settings"
          class="flex size-9 items-center justify-center rounded-[8px] border border-transparent text-ink-secondary transition-colors hover:border-line hover:bg-panel-elevated hover:text-ink"
          active-class="!bg-primary-light !text-primary"
        >
          <Settings class="size-4.5" />
        </RouterLink>

        <!-- Profile Pill -->
        <RouterLink
          to="/settings"
          title="Lihat pengaturan profil"
          class="flex items-center gap-2 rounded-[8px] border border-line/80 bg-panel-elevated/60 px-2 py-1 transition-colors hover:border-line-strong hover:bg-panel-elevated"
        >
          <div
            class="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary"
          >
            <User class="size-3.5" />
          </div>
          <div class="hidden sm:block max-w-[130px] leading-tight">
            <p class="truncate text-xs font-semibold text-ink">
              {{ profileStore.profile.name || 'Profil' }}
            </p>
            <p class="truncate text-[10px] text-muted">
              {{ profileStore.profile.position || 'Designer' }}
            </p>
          </div>
        </RouterLink>

        <!-- Mobile Menu Toggle -->
        <button
          type="button"
          class="flex size-9 items-center justify-center rounded-[8px] border border-line text-ink-secondary transition-colors hover:bg-panel-elevated hover:text-ink md:hidden cursor-pointer"
          :aria-expanded="isMobileMenuOpen"
          aria-label="Buka menu navigasi"
          @click="isMobileMenuOpen = !isMobileMenuOpen"
        >
          <component :is="isMobileMenuOpen ? X : Menu" class="size-4.5" />
        </button>
      </div>
    </div>

    <!-- Mobile Navigation Dropdown -->
    <div
      v-if="isMobileMenuOpen"
      class="border-t border-line bg-panel px-4 py-3 md:hidden"
    >
      <nav class="space-y-1" aria-label="Navigasi mobile">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-primary-light/70 hover:text-ink"
          active-class="!bg-primary-light !text-primary !font-semibold"
        >
          <component :is="item.icon" class="size-4 shrink-0" />
          <span>{{ item.label }}</span>
        </RouterLink>
        <RouterLink
          to="/settings"
          class="flex items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-primary-light/70 hover:text-ink"
          active-class="!bg-primary-light !text-primary !font-semibold"
        >
          <Settings class="size-4 shrink-0" />
          <span>Settings</span>
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
