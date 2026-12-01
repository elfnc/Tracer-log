<script setup lang="ts">
import { computed } from 'vue'
import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import type { Profile, Work, WorkStatus } from '@/types'
import {
  capitalizeIfAllLowercase,
  toTitleCase,
  toTitleCaseIfAllLowercase,
} from '@/utils/textFormatter'

const props = defineProps<{
  reportDate: string
  timeSlot?: { start: string; end: string }
  profile: Profile
  works: Work[]
  attachmentsByWorkId: Record<string, string[]>
}>()

interface StatusToken {
  c: string
  bg: string
  fg: string
  label: string
}

const STATUS_TOKENS: Record<WorkStatus, StatusToken> = {
  SELESAI: { c: '#3CC9A0', bg: '#DDF6EE', fg: '#12775C', label: 'Selesai' },
  PROGRESS: { c: '#F2B94B', bg: '#FDF1D6', fg: '#85600F', label: 'Progress' },
}

const sortedWorks = computed(() => {
  return [...props.works].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
})

const formattedDate = computed(() => {
  try {
    const parsed = parseISO(props.reportDate)
    return format(parsed, 'EEEE, dd - MM - yyyy', { locale: idLocale })
  } catch {
    return props.reportDate
  }
})

const formattedTimeSlot = computed(() => {
  if (props.timeSlot?.start && props.timeSlot?.end) {
    return `${props.timeSlot.start} – ${props.timeSlot.end}`
  }
  return ''
})

const profileInitials = computed(() => {
  const name = props.profile.name?.trim() || 'DL'
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
})

const statusTally = computed(() => {
  const counts: Partial<Record<WorkStatus, number>> = {}
  for (const w of sortedWorks.value) {
    counts[w.status] = (counts[w.status] || 0) + 1
  }
  return counts
})

const selesaiCount = computed(() => statusTally.value.SELESAI || 0)
const progressCount = computed(() => statusTally.value.PROGRESS || 0)
const completionRate = computed(() => {
  const total = sortedWorks.value.length
  if (total === 0) return 0
  return Math.round((selesaiCount.value / total) * 100)
})

function getWorkImages(workId: string): string[] {
  return props.attachmentsByWorkId[workId] || []
}

function getDisplayCustomer(customer: string): string {
  return toTitleCaseIfAllLowercase(customer)
}

function getDisplayDescription(desc: string): string {
  return capitalizeIfAllLowercase(desc)
}
</script>

<template>
  <div class="pearl-card">
    <span class="rotary" aria-hidden="true"></span>
    <span class="crop tl" aria-hidden="true"></span>
    <span class="crop tr" aria-hidden="true"></span>
    <span class="crop bl" aria-hidden="true"></span>
    <span class="crop br" aria-hidden="true"></span>

    <!-- Horizontal Compact Header -->
    <header class="head">
      <div class="head-title">
        <!-- <span class="eyebrow">DailyLog Editorial Report</span> -->
        <h1>Rekap Laporan Harian</h1>
      </div>

      <div class="meta-pills">
        <span class="datepill glass">{{ formattedDate }}</span>
        <span v-if="formattedTimeSlot" class="timepill">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>{{ formattedTimeSlot }}</span>
        </span>
      </div>
    </header>

    <!-- Profile (40%) & Summary (60%) Horizontal Section -->
    <section class="overview-grid">
      <div class="profile glass">
        <div class="avatar">{{ profileInitials }}</div>
        <div class="pinfo">
          <div class="pname">{{ profile.name || 'Nama Tracer' }}</div>
          <div class="chips">
            <span v-if="profile.division" class="chip">{{ profile.division }}</span>
            <span v-if="profile.position" class="chip">{{ profile.position }}</span>
          </div>
        </div>
      </div>

      <div class="summary glass">
        <div class="sum-top">
          <div class="sum-count">
            <span class="total">{{ sortedWorks.length }}</span>
            <span class="tlabel">pekerjaan</span>
          </div>

          <div class="sum-pills">
            <span class="sum-pill">
              <em :style="{ background: STATUS_TOKENS.SELESAI.c }"></em>
              <b>{{ selesaiCount }}</b>
              <span>Selesai</span>
            </span>
            <span class="sum-pill">
              <em :style="{ background: STATUS_TOKENS.PROGRESS.c }"></em>
              <b>{{ progressCount }}</b>
              <span>Progress</span>
            </span>
          </div>
        </div>

        <div class="pbar-wrap">
          <div class="pbar">
            <div class="pbar-fill" :style="{ width: `${completionRate}%` }"></div>
          </div>
          <span class="pbar-pct">{{ completionRate }}% Selesai</span>
        </div>
      </div>
    </section>

    <!-- Task List -->
    <div class="listh">
      <span>Detail Pekerjaan</span>
      <span class="list-count">{{ sortedWorks.length }} item</span>
    </div>

    <ol v-if="sortedWorks.length > 0" class="jobs">
      <li
        v-for="w in sortedWorks"
        :key="w.id"
        class="job glass"
        :class="{ 'is-compact': getWorkImages(w.id).length === 0 }"
      >
        <!-- Left: Work Info -->
        <div class="job-info">
          <div class="job-head">
            <span class="jno">{{ w.designType || 'R' }}-{{ w.rNumber }}</span>
            <span class="cust-chip">{{ getDisplayCustomer(w.customer) }}</span>
            <span
              class="pill"
              :style="{
                '--bg': STATUS_TOKENS[w.status].bg,
                '--fg': STATUS_TOKENS[w.status].fg,
                '--c': STATUS_TOKENS[w.status].c,
              }"
            >
              {{ toTitleCase(w.status) }}
            </span>
          </div>

          <p v-if="w.description && w.description.trim()" class="jdesc">
            {{ getDisplayDescription(w.description) }}
          </p>
        </div>

        <!-- Bottom: Full-width Thumbnail Gallery -->
        <div
          v-if="getWorkImages(w.id).length > 0"
          class="thumbs"
          :data-count="Math.min(getWorkImages(w.id).length, 3)"
        >
          <div
            v-for="(imgUrl, idx) in getWorkImages(w.id).slice(0, 3)"
            :key="idx"
            class="th"
            :class="{ more: getWorkImages(w.id).length > 3 && idx === 2 }"
            :data-more="
              getWorkImages(w.id).length > 3 && idx === 2
                ? `+${getWorkImages(w.id).length - 2}`
                : undefined
            "
          >
            <img :src="imgUrl" :alt="`${w.rNumber} lampiran ${idx + 1}`" />
          </div>
        </div>
      </li>
    </ol>

    <div v-else class="empty glass">
      <b>Belum ada pekerjaan tercatat</b>
      <span>Tambah pekerjaan di DailyLog, lalu buat laporan lagi.</span>
    </div>

    <!-- Footer -->
    <footer class="foot">
      <span>Generated with <b>DailyLog</b></span>
      <span class="cmyk" aria-hidden="true">
        <i style="background: #6fc9dc"></i>
        <i style="background: #ee7b9b"></i>
        <i style="background: #f2c94c"></i>
        <i style="background: #1f2a44"></i>
      </span>
    </footer>
  </div>
</template>

<style scoped>
.pearl-card {
  --ink: #1f2a44;
  --muted: #5a6580;
  position: relative;
  width: 800px;
  flex-shrink: 0;
  height: auto;
  min-height: 0;
  padding: 36px 40px;
  border-radius: 24px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 18px;
  color: var(--ink);
  font-family:
    'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI',
    sans-serif;
  background:
    radial-gradient(560px 380px at 0% 0%, rgba(154, 219, 232, 0.85), transparent 70%),
    radial-gradient(480px 420px at 100% 25%, rgba(205, 189, 244, 0.75), transparent 70%),
    radial-gradient(520px 380px at 0% 100%, rgba(255, 214, 196, 0.8), transparent 70%),
    radial-gradient(420px 300px at 100% 100%, rgba(196, 236, 222, 0.65), transparent 70%),
    #f4f6fa;
  box-shadow: 0 20px 44px rgba(31, 42, 68, 0.16);
}

/* Textile twill micro-texture */
.pearl-card::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.85;
  background:
    repeating-linear-gradient(45deg, rgba(31, 42, 68, 0.022) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(31, 42, 68, 0.018) 0 2px, transparent 2px 6px);
}

/* Rotary cylinder concentric accent */
.rotary {
  position: absolute;
  right: -115px;
  top: -115px;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  pointer-events: none;
  background: repeating-radial-gradient(
    circle,
    rgba(91, 91, 214, 0.12) 0 1.5px,
    transparent 1.5px 14px
  );
}

/* Digital printing crop marks */
.crop {
  position: absolute;
  width: 16px;
  height: 16px;
  border: 0 solid rgba(31, 42, 68, 0.32);
  pointer-events: none;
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

.pearl-card > *:not(.rotary):not(.crop) {
  position: relative;
  z-index: 1;
}

.glass {
  background: rgba(255, 255, 255, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: 18px;
  box-shadow:
    0 8px 24px rgba(31, 42, 68, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.95);
}

/* Header */
.head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.head-title {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #5b5bd6;
}
.head h1 {
  margin: 0;
  font-size: 28px;
  line-height: 1.15;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.meta-pills {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.datepill {
  display: inline-flex;
  align-items: center;
  font-size: 13px;
  font-weight: 700;
  padding: 7px 14px;
  border-radius: 999px;
}
.timepill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  padding: 7px 13px;
  border-radius: 999px;
  background: rgba(91, 91, 214, 0.13);
  border: 1px solid rgba(91, 91, 214, 0.25);
  color: #3a3aa8;
}
.timepill svg {
  width: 14px;
  height: 14px;
  flex: none;
}

/* Profile (40%) + Summary (60%) */
.overview-grid {
  display: grid;
  grid-template-columns: 2fr 3fr;
  gap: 14px;
  align-items: stretch;
}

.profile {
  padding: 16px 18px;
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}
.avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  flex: none;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 17px;
  color: #fff;
  background:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.16) 0 3px, transparent 3px 7px),
    linear-gradient(135deg, #6fc9dc, #8f7fe0);
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.85);
}
.pinfo {
  min-width: 0;
  flex: 1;
}
.pname {
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1.2;
  overflow-wrap: anywhere;
}
.chips {
  display: flex;
  gap: 6px;
  margin-top: 6px;
  flex-wrap: wrap;
}
.chip {
  font-size: 12px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.82);
  box-shadow: inset 0 0 0 1px rgba(31, 42, 68, 0.08);
  color: #3c4766;
}

.summary {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
}
.sum-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.sum-count {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.total {
  font-size: 32px;
  line-height: 1;
  font-weight: 800;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}
.tlabel {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--muted);
}
.sum-pills {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.sum-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.82);
  box-shadow: inset 0 0 0 1px rgba(31, 42, 68, 0.08);
  color: #2f3a56;
}
.sum-pill em {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}
.pbar-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}
.pbar {
  flex: 1;
  height: 9px;
  border-radius: 999px;
  background: rgba(31, 42, 68, 0.09);
  overflow: hidden;
}
.pbar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #3cc9a0, #2ab58d);
}
.pbar-pct {
  font-size: 12.5px;
  font-weight: 800;
  color: #12775c;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* Task List Header */
.listh {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 800;
}
.listh::after {
  content: '';
  flex: 1;
  height: 1.5px;
  background: linear-gradient(90deg, rgba(31, 42, 68, 0.2), transparent);
}
.list-count {
  order: 2;
  font-size: 12px;
  font-weight: 700;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

/* Vertical Task Cards (Info Top, Full-width Gallery Bottom) */
.jobs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.job {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 15px 18px;
}
.job.is-compact {
  padding: 11px 18px;
  gap: 6px;
}
.job-info {
  min-width: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.job-head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.jno {
  font-size: 20px;
  line-height: 1.15;
  font-weight: 800;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  color: var(--ink);
}
.cust-chip {
  font-size: 15.5px;
  font-weight: 800;
  line-height: 1.2;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: inset 0 0 0 1px rgba(31, 42, 68, 0.14);
  color: var(--ink);
  max-width: 100%;
  overflow-wrap: anywhere;
}
.pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13.5px;
  font-weight: 800;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--bg);
  color: var(--fg);
  box-shadow: inset 0 0 0 1px rgba(31, 42, 68, 0.06);
  margin-left: auto;
}
.pill::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--c);
}
.jdesc {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  color: #424c68;
  overflow-wrap: anywhere;
}

/* Full-width Thumbnails Below Info */
.thumbs {
  width: 100%;
  display: grid;
  gap: 10px;
}
.thumbs[data-count='1'] {
  grid-template-columns: minmax(0, 1fr);
}
.thumbs[data-count='2'] {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.thumbs[data-count='3'] {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.th {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 12px;
  overflow: hidden;
  box-shadow:
    0 0 0 2px rgba(255, 255, 255, 0.95),
    0 4px 12px rgba(31, 42, 68, 0.12);
}
.thumbs[data-count='1'] .th {
  aspect-ratio: 16 / 9;
  max-height: 260px;
}
.th img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.th.more::after {
  content: attr(data-more);
  position: absolute;
  inset: 0;
  background: rgba(31, 42, 68, 0.58);
  color: #fff;
  font-weight: 800;
  font-size: 20px;
  display: grid;
  place-items: center;
}

/* Empty state */
.empty {
  padding: 32px 20px;
  text-align: center;
  border: 2px dashed rgba(31, 42, 68, 0.2);
  color: var(--muted);
  font-weight: 600;
  font-size: 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.empty b {
  color: var(--ink);
  font-size: 16px;
}

/* Footer */
.foot {
  padding-top: 6px;
  border-top: 1px solid rgba(31, 42, 68, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--muted);
}
.foot b {
  color: #3a3aa8;
  font-weight: 800;
  letter-spacing: -0.01em;
}
.cmyk {
  display: flex;
  gap: 5px;
  align-items: center;
}
.cmyk i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  display: block;
}
</style>
