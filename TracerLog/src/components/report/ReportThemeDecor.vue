<script setup lang="ts">
import type { ReportImageTheme } from '@/types'

defineProps<{
  theme: ReportImageTheme
}>()
</script>

<template>
  <!-- Pearl Glass background elements -->
  <template v-if="theme === 'pearl-glass'">
    <span class="rotary" aria-hidden="true"></span>
    <span class="crop tl" aria-hidden="true"></span>
    <span class="crop tr" aria-hidden="true"></span>
    <span class="crop bl" aria-hidden="true"></span>
    <span class="crop br" aria-hidden="true"></span>
  </template>

  <!-- Clean Korporat geometric shapes -->
  <svg
    v-else-if="theme === 'clean-corporate'"
    class="bg-decor"
    viewBox="0 0 800 600"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <polygon points="560,0 800,0 800,260 660,260" fill="rgba(30, 58, 138, 0.055)" />
    <polygon points="640,0 800,0 800,170 720,170" fill="rgba(37, 99, 235, 0.065)" />
    <circle cx="72" cy="540" r="110" fill="none" stroke="rgba(30, 58, 138, 0.06)" stroke-width="24" />
    <rect
      x="-32"
      y="120"
      width="90"
      height="90"
      rx="18"
      transform="rotate(24 13 165)"
      fill="rgba(37, 99, 235, 0.045)"
    />
    <line x1="0" y1="6" x2="800" y2="6" stroke="#2563EB" stroke-width="6" />
  </svg>

  <!-- Clean Colorful ornaments & elements -->
  <svg
    v-else-if="theme === 'clean-colorful'"
    class="bg-decor"
    viewBox="0 0 800 600"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <circle cx="748" cy="58" r="68" fill="rgba(56, 189, 248, 0.16)" />
    <circle cx="678" cy="24" r="22" fill="rgba(251, 191, 36, 0.24)" />
    <rect
      x="26"
      y="18"
      width="44"
      height="14"
      rx="7"
      transform="rotate(-18 48 25)"
      fill="rgba(251, 113, 133, 0.22)"
    />
    <circle cx="24" cy="290" r="34" fill="rgba(52, 211, 153, 0.16)" />
    <rect
      x="750"
      y="290"
      width="38"
      height="38"
      rx="10"
      transform="rotate(22 769 309)"
      fill="rgba(139, 92, 246, 0.16)"
    />
    <circle cx="88" cy="555" r="56" fill="rgba(251, 191, 36, 0.16)" />
    <path
      d="M 650 565 Q 690 535 730 565 T 795 565"
      fill="none"
      stroke="rgba(251, 113, 133, 0.25)"
      stroke-width="6"
      stroke-linecap="round"
    />
    <circle cx="430" cy="36" r="6" fill="rgba(139, 92, 246, 0.25)" />
    <circle cx="456" cy="24" r="4" fill="rgba(56, 189, 248, 0.30)" />
  </svg>
</template>

<style scoped>
/* Rotary cylinder concentric accent (Pearl Glass) */
.rotary {
  position: absolute;
  right: -115px;
  top: -115px;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  pointer-events: none;
  z-index: 0;
  background: repeating-radial-gradient(
    circle,
    rgba(91, 91, 214, 0.12) 0 1.5px,
    transparent 1.5px 14px
  );
}

/* Digital printing crop marks (Pearl Glass) */
.crop {
  position: absolute;
  width: 16px;
  height: 16px;
  border: 0 solid rgba(31, 42, 68, 0.32);
  pointer-events: none;
  z-index: 0;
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

.bg-decor {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}
</style>
