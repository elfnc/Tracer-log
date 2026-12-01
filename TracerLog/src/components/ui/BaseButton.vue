<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
    size?: 'sm' | 'md'
    type?: 'button' | 'submit'
    disabled?: boolean
  }>(),
  { variant: 'primary', size: 'md', type: 'button', disabled: false },
)

const variants = {
  primary:
    'bg-primary text-[var(--on-primary)] hover:bg-primary-hover shadow-xs hover:shadow-sm',
  secondary:
    'border border-line-strong/80 bg-panel text-ink hover:bg-panel-elevated hover:border-primary/40 hover:text-primary shadow-2xs',
  ghost: 'text-ink-secondary hover:bg-primary-light/70 hover:text-ink',
  danger: 'bg-[var(--danger)] text-white hover:opacity-90 shadow-xs',
}
const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="inline-flex items-center justify-center gap-2 rounded-[8px] font-semibold transition-all duration-150 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 cursor-pointer"
    :class="[variants[variant], sizes[size]]"
  >
    <slot />
  </button>
</template>
