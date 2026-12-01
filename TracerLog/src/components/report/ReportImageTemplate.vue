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
  'REVISI PROGRESS': { c: '#EE7B9B', bg: '#FCE3EA', fg: '#A23659', label: 'Revisi Progress' },
  'REVISI SELESAI': { c: '#5B5BD6', bg: '#E4E4FA', fg: '#3A3AA8', label: 'Revisi Selesai' },
}

const STATUS_ORDER: WorkStatus[] = ['SELESAI', 'PROGRESS', 'REVISI PROGRESS', 'REVISI SELESAI']

const sortedWorks = computed(() => {
  return [...props.works].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
})

const isCompact = computed(() => sortedWorks.value.length > 6)

const formattedDate = computed(() => {
  try {
    const parsed = parseISO(props.reportDate)
    const base = format(parsed, 'EEEE, dd - MM - yyyy', { locale: idLocale })
    if (props.timeSlot?.start && props.timeSlot?.end) {
      return `${base} • ${props.timeSlot.start} - ${props.timeSlot.end}`
    }
    return base
  } catch {
    return props.reportDate
  }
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

const activeStatusKeys = computed(() => {
  return STATUS_ORDER.filter((k) => (statusTally.value[k] || 0) > 0)
})

const DONUT_RADIUS = 42
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS

const donutSegments = computed(() => {
  const total = sortedWorks.value.length
  if (total === 0) return []
  let offset = 0
  return activeStatusKeys.value.map((key) => {
    const count = statusTally.value[key] || 0
    const len = (count / total) * DONUT_CIRCUMFERENCE
    const dash = Math.max(len - 2, 0)
    const seg = {
      key,
      color: STATUS_TOKENS[key].c,
      dasharray: `${dash} ${DONUT_CIRCUMFERENCE - dash}`,
      dashoffset: -offset,
    }
    offset += len
    return seg
  })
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
      <span class="datepill glass">{{ formattedDate }}</span>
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
      <div>
        <div class="total">{{ sortedWorks.length }}</div>
        <div class="tlabel">pekerjaan hari ini</div>
        <div v-if="activeStatusKeys.length > 0" class="legend">
          <span v-for="k in activeStatusKeys" :key="k">
            <em :style="{ background: STATUS_TOKENS[k].c }"></em>
            <b>{{ statusTally[k] }}</b>
            {{ STATUS_TOKENS[k].label }}
          </span>
        </div>
      </div>

      <!-- Adaptive visual: Donut for >= 5 works, Pantone Swatches for 1-4 works -->
      <div v-if="sortedWorks.length >= 5" class="donut">
        <svg viewBox="0 0 112 112">
          <circle
            cx="56"
            cy="56"
            :r="DONUT_RADIUS"
            fill="none"
            stroke="rgba(31,42,68,.08)"
            stroke-width="15"
          />
          <circle
            v-for="seg in donutSegments"
            :key="seg.key"
            cx="56"
            cy="56"
            :r="DONUT_RADIUS"
            fill="none"
            :stroke="seg.color"
            stroke-width="15"
            :stroke-dasharray="seg.dasharray"
            :stroke-dashoffset="seg.dashoffset"
          />
        </svg>
        <div>{{ sortedWorks.length }}</div>
      </div>
      <div v-else-if="sortedWorks.length > 0" class="swatches">
        <div v-for="w in sortedWorks" :key="w.id" class="sw">
          <i :style="{ background: STATUS_TOKENS[w.status].c }"></i>
          <b></b>
        </div>
      </div>
    </div>

    <div class="listh">Detail pekerjaan</div>

    <ol v-if="sortedWorks.length > 0" class="jobs">
      <li v-for="w in sortedWorks" :key="w.id" class="job glass">
        <div>
          <div class="jno">
            <span>{{ w.designType || 'R' }}-{{ w.rNumber }}</span>
            <span class="cust">{{ getDisplayCustomer(w.customer) }}</span>
          </div>
          <div v-if="w.description && w.description.trim()" class="jdesc">
            {{ getDisplayDescription(w.description) }}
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

        <div v-if="getWorkImages(w.id).length > 0" class="thumbs">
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
  min-height: 1000px;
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
  padding: 52px 44px 0;
}
.head h1 {
  margin: 0;
  font-size: 34px;
  line-height: 1.1;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.datepill {
  display: inline-block;
  margin-top: 14px;
  font-size: 14px;
  font-weight: 700;
  padding: 8px 16px;
  border-radius: 999px;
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
  padding: 20px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.total {
  font-size: 48px;
  line-height: 1;
  font-weight: 800;
  letter-spacing: -0.03em;
}
.tlabel {
  font-size: 14px;
  font-weight: 600;
  color: var(--muted);
  margin-top: 4px;
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  margin-top: 12px;
  font-size: 13px;
  font-weight: 600;
  color: #3c4766;
}
.legend span {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}
.legend em {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}
.swatches {
  display: flex;
  gap: 8px;
}
.sw {
  width: 38px;
  height: 48px;
  border-radius: 7px;
  background: #fff;
  box-shadow: 0 3px 10px rgba(31, 42, 68, 0.12);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.sw i {
  flex: 1;
  display: block;
}
.sw b {
  height: 12px;
  display: block;
  background: repeating-linear-gradient(90deg, #e6e9f2 0 4px, #fff 4px 8px);
}
.donut {
  position: relative;
  width: 112px;
  height: 112px;
  flex: none;
}
.donut svg {
  width: 112px;
  height: 112px;
  transform: rotate(-90deg);
}
.donut div {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 26px;
  font-weight: 800;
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
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 14px;
  align-items: center;
  padding: 14px 16px 14px 20px;
  border-radius: 18px;
}
.jno {
  font-size: 19px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  display: flex;
  align-items: center;
  gap: 10px;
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
}
.jdesc {
  font-size: 14px;
  line-height: 1.4;
  color: #4a5472;
  margin-top: 5px;
  overflow-wrap: anywhere;
}
.pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 9px;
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
  display: flex;
  gap: 6px;
}
.th {
  position: relative;
  width: 68px;
  height: 68px;
  border-radius: 12px;
  background-size: cover;
  background-position: center;
  box-shadow:
    0 0 0 2px rgba(255, 255, 255, 0.95),
    0 4px 10px rgba(31, 42, 68, 0.12);
}
.th.more::after {
  content: attr(data-more);
  position: absolute;
  inset: 0;
  border-radius: 12px;
  background: rgba(31, 42, 68, 0.55);
  color: #fff;
  font-weight: 800;
  font-size: 16px;
  display: grid;
  place-items: center;
}

.pearl-card.compact .jobs {
  gap: 7px;
}
.pearl-card.compact .job {
  padding: 10px 14px 10px 18px;
}
.pearl-card.compact .jno {
  font-size: 16.5px;
}
.pearl-card.compact .jdesc {
  font-size: 13px;
  margin-top: 3px;
}
.pearl-card.compact .pill {
  margin-top: 6px;
  padding: 4px 11px;
  font-size: 12px;
}
.pearl-card.compact .th {
  width: 48px;
  height: 48px;
  border-radius: 9px;
}
.pearl-card.compact .th.more::after {
  font-size: 13px;
  border-radius: 9px;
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
