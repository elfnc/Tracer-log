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

const isCompact = computed(() => sortedWorks.value.length > 6)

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
  <div class="pearl-card" :class="{ compact: isCompact }">
    <span class="rotary" aria-hidden="true"></span>
    <span class="crop tl" aria-hidden="true"></span>
    <span class="crop tr" aria-hidden="true"></span>
    <span class="crop bl" aria-hidden="true"></span>
    <span class="crop br" aria-hidden="true"></span>

    <div class="head">
      <h1>Rekap Laporan<br />Harian</h1>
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
    </div>

    <div class="profile glass">
      <div class="avatar">{{ profileInitials }}</div>
      <div>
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
          <span class="tlabel">pekerjaan hari ini</span>
        </div>

        <div class="sum-pills">
          <span class="sum-pill is-done">
            <em :style="{ background: STATUS_TOKENS.SELESAI.c }"></em>
            <b>{{ selesaiCount }}</b>
            <span>Selesai</span>
          </span>
          <span class="sum-pill is-prog">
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

    <div class="listh">Detail pekerjaan</div>

    <ol v-if="sortedWorks.length > 0" class="jobs">
      <li v-for="w in sortedWorks" :key="w.id" class="job glass">
        <div class="job-top">
          <div class="jno">
            <span>{{ w.designType || 'R' }}-{{ w.rNumber }}</span>
            <span class="cust">{{ getDisplayCustomer(w.customer) }}</span>
          </div>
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

        <div v-if="w.description && w.description.trim()" class="jdesc">
          {{ getDisplayDescription(w.description) }}
        </div>

        <div
          v-if="!isCompact && getWorkImages(w.id).length > 0"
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
            :style="{ backgroundImage: `url('${imgUrl}')` }"
          ></div>
        </div>
      </li>
    </ol>

    <div v-else class="empty">
      <b>Belum ada pekerjaan tercatat</b>
      Tambah pekerjaan di DailyLog, lalu buat laporan lagi.
    </div>

    <div class="spacer"></div>

    <div class="foot">
      <span><b>DailyLog</b> Log it. Report it.</span>
      <span class="cmyk" aria-hidden="true">
        <i style="background: #6fc9dc"></i>
        <i style="background: #ee7b9b"></i>
        <i style="background: #f2c94c"></i>
        <i style="background: #1f2a44"></i>
      </span>
    </div>
  </div>
</template>

<style scoped>
.pearl-card {
  --ink: #1f2a44;
  --muted: #66708a;
  position: relative;
  width: 720px;
  min-height: 0;
  border-radius: 26px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  color: var(--ink);
  font-family: 'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
  background:
    radial-gradient(520px 420px at 0% 0%, rgba(154, 219, 232, 0.85), transparent 70%),
    radial-gradient(460px 460px at 100% 32%, rgba(205, 189, 244, 0.75), transparent 70%),
    radial-gradient(520px 420px at 0% 100%, rgba(255, 214, 196, 0.8), transparent 70%),
    radial-gradient(380px 300px at 100% 100%, rgba(196, 236, 222, 0.6), transparent 70%),
    #f4f6fa;
  box-shadow: 0 22px 48px rgba(31, 42, 68, 0.18);
}

/* Textile twill micro-texture */
.pearl-card::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.9;
  background:
    repeating-linear-gradient(45deg, rgba(31, 42, 68, 0.025) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(31, 42, 68, 0.02) 0 2px, transparent 2px 6px);
}

/* Rotary cylinder concentric accent (Digital Indigo) */
.rotary {
  position: absolute;
  right: -110px;
  top: -110px;
  width: 340px;
  height: 340px;
  border-radius: 50%;
  pointer-events: none;
  background: repeating-radial-gradient(
    circle,
    rgba(91, 91, 214, 0.13) 0 1.5px,
    transparent 1.5px 14px
  );
}

/* Digital printing crop marks */
.crop {
  position: absolute;
  width: 18px;
  height: 18px;
  border: 0 solid rgba(31, 42, 68, 0.35);
  pointer-events: none;
}
.crop.tl {
  left: 16px;
  top: 16px;
  border-width: 1.5px 0 0 1.5px;
}
.crop.tr {
  right: 16px;
  top: 16px;
  border-width: 1.5px 1.5px 0 0;
}
.crop.bl {
  left: 16px;
  bottom: 16px;
  border-width: 0 0 1.5px 1.5px;
}
.crop.br {
  right: 16px;
  bottom: 16px;
  border-width: 0 1.5px 1.5px 0;
}

.pearl-card > *:not(.rotary):not(.crop) {
  position: relative;
  z-index: 1;
}

.head {
  padding: 46px 44px 0;
}
.head h1 {
  margin: 0;
  font-size: 34px;
  line-height: 1.1;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.meta-pills {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
}
.datepill {
  display: inline-flex;
  align-items: center;
  font-size: 13.5px;
  font-weight: 700;
  padding: 7px 15px;
  border-radius: 999px;
}
.timepill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 700;
  padding: 7px 14px;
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

.glass {
  background: rgba(255, 255, 255, 0.58);
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: 20px;
  box-shadow:
    0 10px 30px rgba(31, 42, 68, 0.09),
    inset 0 1px 0 rgba(255, 255, 255, 0.95);
}

.profile {
  margin: 24px 44px 0;
  padding: 16px 22px;
  display: flex;
  align-items: center;
  gap: 16px;
}
.avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  flex: none;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 19px;
  color: #fff;
  background:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.16) 0 3px, transparent 3px 7px),
    linear-gradient(135deg, #6fc9dc, #8f7fe0);
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.85);
}
.pname {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.01em;
}
.chips {
  display: flex;
  gap: 8px;
  margin-top: 6px;
  flex-wrap: wrap;
}
.chip {
  font-size: 12.5px;
  font-weight: 600;
  padding: 4px 11px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.75);
  box-shadow: inset 0 0 0 1px rgba(31, 42, 68, 0.08);
  color: #3c4766;
}

.summary {
  margin: 14px 44px 0;
  padding: 18px 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.sum-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.sum-count {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.total {
  font-size: 36px;
  line-height: 1;
  font-weight: 800;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}
.tlabel {
  font-size: 14px;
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
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.78);
  box-shadow: inset 0 0 0 1px rgba(31, 42, 68, 0.08);
  color: #2f3a56;
}
.sum-pill em {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  display: inline-block;
}
.pbar-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
}
.pbar {
  flex: 1;
  height: 10px;
  border-radius: 999px;
  background: rgba(31, 42, 68, 0.08);
  overflow: hidden;
}
.pbar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #3cc9a0, #2ab58d);
  transition: width 220ms ease;
}
.pbar-pct {
  font-size: 12.5px;
  font-weight: 700;
  color: #12775c;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.listh {
  margin: 26px 44px 12px;
  font-size: 15px;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 12px;
}
.listh::after {
  content: '';
  flex: 1;
  height: 1.5px;
  background: linear-gradient(90deg, rgba(31, 42, 68, 0.22), transparent);
}
.jobs {
  list-style: none;
  margin: 0 44px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.job {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 18px;
  border-radius: 18px;
}
.job-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.jno {
  min-width: 0;
  flex: 1;
  font-size: 19px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  display: flex;
  align-items: center;
  gap: 8px 10px;
  flex-wrap: wrap;
}
.cust {
  font-size: 12.5px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.8);
  box-shadow: inset 0 0 0 1px rgba(31, 42, 68, 0.08);
  color: #3c4766;
  max-width: 100%;
  overflow-wrap: anywhere;
}
.jdesc {
  font-size: 14px;
  line-height: 1.4;
  color: #4a5472;
  overflow-wrap: anywhere;
}
.pill {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12.5px;
  font-weight: 700;
  padding: 6px 13px;
  border-radius: 999px;
  background: var(--bg);
  color: var(--fg);
}
.pill::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--c);
}
.thumbs {
  display: grid;
  gap: 8px;
  width: 100%;
}
.thumbs[data-count='1'] {
  grid-template-columns: minmax(0, 340px);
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
  border-radius: 12px;
  background-size: cover;
  background-position: center;
  box-shadow:
    0 0 0 2px rgba(255, 255, 255, 0.95),
    0 4px 10px rgba(31, 42, 68, 0.12);
}
.thumbs[data-count='1'] .th {
  aspect-ratio: 16 / 9;
}
.thumbs[data-count='2'] .th,
.thumbs[data-count='3'] .th {
  aspect-ratio: 4 / 3;
}
.th.more::after {
  content: attr(data-more);
  position: absolute;
  inset: 0;
  border-radius: 12px;
  background: rgba(31, 42, 68, 0.55);
  color: #fff;
  font-weight: 800;
  font-size: 18px;
  display: grid;
  place-items: center;
}

.pearl-card.compact .jobs {
  gap: 7px;
}
.pearl-card.compact .job {
  padding: 10px 16px;
  gap: 6px;
}
.pearl-card.compact .jno {
  font-size: 16.5px;
}
.pearl-card.compact .jdesc {
  font-size: 13px;
}
.pearl-card.compact .pill {
  padding: 4px 11px;
  font-size: 12px;
}

.empty {
  margin: 0 44px;
  padding: 44px 20px;
  text-align: center;
  border: 2px dashed rgba(31, 42, 68, 0.2);
  border-radius: 20px;
  color: var(--muted);
  font-weight: 600;
  font-size: 15px;
}
.empty b {
  display: block;
  color: var(--ink);
  font-size: 17px;
  margin-bottom: 4px;
}

.spacer {
  flex: 1;
  min-height: 34px;
}
.foot {
  padding: 0 44px 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--muted);
}
.foot b {
  color: var(--ink);
  font-weight: 800;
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
