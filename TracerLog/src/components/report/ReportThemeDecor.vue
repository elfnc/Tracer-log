<script setup lang="ts">
import type { ReportImageTheme } from '@/types'

defineProps<{
  theme: ReportImageTheme
}>()
</script>

<template>
  <div class="decor-layer" aria-hidden="true">
    <!-- Pearl Glass background elements -->
    <template v-if="theme === 'pearl-glass'">
      <span class="rotary"></span>
      <span class="crop tl"></span>
      <span class="crop tr"></span>
      <span class="crop bl"></span>
      <span class="crop br"></span>
    </template>

    <!-- Clean Korporat geometric shapes (anchored top & bottom, never distorts) -->
    <template v-else-if="theme === 'clean-corporate'">
      <span class="corp-top-bar"></span>
      <svg class="decor-tr" width="300" height="260" viewBox="0 0 300 260">
        <polygon points="60,0 300,0 300,260 160,260" fill="rgba(30, 58, 138, 0.055)" />
        <polygon points="140,0 300,0 300,170 220,170" fill="rgba(37, 99, 235, 0.065)" />
      </svg>
      <svg class="decor-bl" width="240" height="240" viewBox="0 0 240 240">
        <circle
          cx="40"
          cy="200"
          r="110"
          fill="none"
          stroke="rgba(30, 58, 138, 0.055)"
          stroke-width="24"
        />
      </svg>
    </template>

    <!-- Clean Colorful ornaments & elements (repeating dots + anchored top/bottom SVGs) -->
    <template v-else-if="theme === 'clean-colorful'">
      <span class="color-pattern"></span>
      <svg class="decor-tl" width="240" height="160" viewBox="0 0 240 160">
        <rect
          x="20"
          y="18"
          width="46"
          height="14"
          rx="7"
          transform="rotate(-18 43 25)"
          fill="rgba(251, 113, 133, 0.24)"
        />
        <circle cx="24" cy="110" r="28" fill="rgba(52, 211, 153, 0.18)" />
      </svg>
      <svg class="decor-tr" width="240" height="180" viewBox="0 0 240 180">
        <circle cx="192" cy="54" r="64" fill="rgba(56, 189, 248, 0.18)" />
        <circle cx="122" cy="24" r="20" fill="rgba(251, 191, 36, 0.26)" />
        <rect
          x="184"
          y="130"
          width="32"
          height="32"
          rx="9"
          transform="rotate(22 200 146)"
          fill="rgba(139, 92, 246, 0.18)"
        />
      </svg>
      <svg class="decor-bl" width="220" height="160" viewBox="0 0 220 160">
        <circle cx="66" cy="118" r="54" fill="rgba(251, 191, 36, 0.18)" />
        <circle cx="136" cy="128" r="14" fill="rgba(56, 189, 248, 0.22)" />
      </svg>
      <svg class="decor-br" width="220" height="140" viewBox="0 0 220 140">
        <path
          d="M 40 96 Q 80 66 120 96 T 195 96"
          fill="none"
          stroke="rgba(251, 113, 133, 0.26)"
          stroke-width="6"
          stroke-linecap="round"
        />
        <circle cx="176" cy="48" r="22" fill="rgba(139, 92, 246, 0.16)" />
      </svg>
    </template>
  </div>
</template>

<style scoped>
.decor-layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

/* Pearl Glass */
.rotary {
  position: absolute;
  right: -115px;
  top: -115px;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  background: repeating-radial-gradient(
    circle,
    rgba(91, 91, 214, 0.12) 0 1.5px,
    transparent 1.5px 14px
  );
}
.crop {
  position: absolute;
  width: 16px;
  height: 16px;
  border: 0 solid rgba(31, 42, 68, 0.32);
}
.crop.tl {
  left: 14px;
  top: 14px;
  border-width: 1.5px 0 0 1.5px;
}
.crop.tr {
  right: 14px;
  top: 14px;
  border-width: 1.5px 1.5px 0 0;
}
.crop.bl {
  left: 14px;
  bottom: 14px;
  border-width: 0 0 1.5px 1.5px;
}
.crop.br {
  right: 14px;
  bottom: 14px;
  border-width: 0 1.5px 1.5px 0;
}

/* Clean Korporat */
.corp-top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6px;
  background: linear-gradient(90deg, #1e3a8a, #2563eb);
}

/* Clean Colorful */
.color-pattern {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(rgba(139, 92, 246, 0.11) 1.5px, transparent 1.5px),
    radial-gradient(rgba(56, 189, 248, 0.11) 1.5px, transparent 1.5px);
  background-size: 44px 44px;
  background-position:
    0 0,
    22px 22px;
}

/* Anchored corner SVGs */
.decor-tl {
  position: absolute;
  top: 0;
  left: 0;
}
.decor-tr {
  position: absolute;
  top: 0;
  right: 0;
}
.decor-bl {
  position: absolute;
  bottom: 0;
  left: 0;
}
.decor-br {
  position: absolute;
  bottom: 0;
  right: 0;
}
</style>
