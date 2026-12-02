<script setup lang="ts">
import { computed } from 'vue'
import type { Profile, Work } from '@/types'
import {
  capitalizeIfAllLowercase,
  toTitleCase,
  toTitleCaseIfAllLowercase,
} from '@/utils/textFormatter'

const props = defineProps<{
  formattedDate: string
  formattedTimeSlot: string
  profile: Profile
  profileInitials: string
  works: Work[]
  selesaiCount: number
  progressCount: number
  completionRate: number
  attachmentsByWorkId: Record<string, string[]>
}>()

const RING_RADIUS = 32
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
const ringDashOffset = computed(() => {
  return RING_CIRCUMFERENCE - (props.completionRate / 100) * RING_CIRCUMFERENCE
})

const useSingleColBento = computed(() => props.works.length === 1)
</script>

<template>
  <div class="color-shell">
    <!-- Playful Studio Header -->
    <header class="color-head">
      <div>
        <h1>Rekap Laporan Harian</h1>
      </div>

      <div class="color-pills">
        <span class="color-pill is-date">{{ formattedDate }}</span>
        <span v-if="formattedTimeSlot" class="color-pill is-time">{{ formattedTimeSlot }}</span>
      </div>
    </header>

    <!-- Bento Overview: Creator Card + Donut & Mini Stat Tiles -->
    <section class="color-bento">
      <div class="color-profile">
        <div class="color-avatar">{{ profileInitials }}</div>
        <div class="color-pinfo">
          <div class="color-pname">{{ profile.name || 'Nama Tracer' }}</div>
          <div class="color-tags">
            <span v-if="profile.division" class="color-tag is-sky">{{ profile.division }}</span>
            <span v-if="profile.position" class="color-tag is-violet">{{ profile.position }}</span>
          </div>
        </div>
      </div>

      <div class="color-stats">
        <div class="color-ring-wrap">
          <svg viewBox="0 0 80 80" class="color-ring">
            <circle
              cx="40"
              cy="40"
              :r="RING_RADIUS"
              fill="none"
              stroke="rgba(139, 92, 246, 0.14)"
              stroke-width="9"
            />
            <circle
              cx="40"
              cy="40"
              :r="RING_RADIUS"
              fill="none"
              stroke="#10b981"
              stroke-width="9"
              stroke-linecap="round"
              :stroke-dasharray="RING_CIRCUMFERENCE"
              :stroke-dashoffset="ringDashOffset"
            />
          </svg>
          <div class="color-ring-val">{{ completionRate }}%</div>
        </div>

        <div class="color-tiles">
          <div class="color-tile is-total">
            <span class="color-tile-num">{{ works.length }}</span>
            <span class="color-tile-lbl">Total Task</span>
          </div>
          <div class="color-tile is-done">
            <span class="color-tile-num">{{ selesaiCount }}</span>
            <span class="color-tile-lbl">Selesai</span>
          </div>
          <div class="color-tile is-prog">
            <span class="color-tile-num">{{ progressCount }}</span>
            <span class="color-tile-lbl">Progress</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Bento Task Grid -->
    <div class="color-sec">
      <span>Pekerjaan Hari Ini</span>
      <span class="color-sec-pill">{{ works.length }} task</span>
    </div>

    <ol v-if="works.length > 0" class="color-grid" :class="{ 'is-single': useSingleColBento }">
      <li
        v-for="(w, idx) in works"
        :key="w.id"
        class="color-card"
        :class="{
          'is-span-2': !useSingleColBento && (attachmentsByWorkId[w.id]?.length || 0) >= 2,
          'is-compact': (attachmentsByWorkId[w.id]?.length || 0) === 0,
        }"
      >
        <div class="color-card-top">
          <span class="color-num">#{{ idx + 1 }}</span>
          <span class="color-rno">{{ w.designType || 'R' }}-{{ w.rNumber }}</span>
          <span
            class="color-status"
            :class="w.status === 'SELESAI' ? 'is-done' : 'is-prog'"
          >
            {{ toTitleCase(w.status) }}
          </span>
        </div>

        <div class="color-cust-row">
          <span class="color-cust">{{ toTitleCaseIfAllLowercase(w.customer) }}</span>
        </div>

        <p v-if="w.description && w.description.trim()" class="color-desc">
          {{ capitalizeIfAllLowercase(w.description) }}
        </p>

        <!-- Bento Photo Collage -->
        <div
          v-if="(attachmentsByWorkId[w.id]?.length || 0) > 0"
          class="color-gallery"
          :data-count="Math.min(attachmentsByWorkId[w.id]?.length || 0, 3)"
        >
          <div
            v-for="(imgUrl, imgIdx) in (attachmentsByWorkId[w.id] || []).slice(0, 3)"
            :key="imgIdx"
            class="color-img"
            :class="{ more: (attachmentsByWorkId[w.id]?.length || 0) > 3 && imgIdx === 2 }"
            :data-more="
              (attachmentsByWorkId[w.id]?.length || 0) > 3 && imgIdx === 2
                ? `+${(attachmentsByWorkId[w.id]?.length || 0) - 2}`
                : undefined
            "
          >
            <img :src="imgUrl" :alt="`${w.rNumber} lampiran ${imgIdx + 1}`" />
          </div>
        </div>
      </li>
    </ol>

    <div v-else class="color-empty">
      <b>Belum ada pekerjaan hari ini</b>
      <span>Catat pekerjaan pertamamu di DailyLog!</span>
    </div>

    <!-- Playful Footer -->
    <footer class="color-foot">
      <span>Generated with <b>DailyLog</b></span>
      <span class="color-dots" aria-hidden="true">
        <i style="background: #38bdf8"></i>
        <i style="background: #fb7185"></i>
        <i style="background: #fbbf24"></i>
        <i style="background: #8b5cf6"></i>
        <i style="background: #34d399"></i>
      </span>
    </footer>
  </div>
</template>

<style scoped>
.color-shell {
  display: flex;
  flex-direction: column;
  gap: 16px;
  color: #1e293b;
}

/* Header */
.color-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.color-kicker {
  display: inline-block;
  font-size: 11.5px;
  font-weight: 800;
  color: #7c3aed;
  background: rgba(139, 92, 246, 0.12);
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 5px;
}
.color-head h1 {
  margin: 0;
  font-size: 27px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: #1e293b;
}
.color-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.color-pill {
  font-size: 12.5px;
  font-weight: 800;
  padding: 7px 14px;
  border-radius: 999px;
}
.color-pill.is-date {
  background: #ffffff;
  border: 1.5px solid rgba(56, 189, 248, 0.45);
  color: #0369a1;
  box-shadow: 0 4px 12px rgba(56, 189, 248, 0.12);
}
.color-pill.is-time {
  background: #fef3c7;
  border: 1.5px solid rgba(251, 191, 36, 0.5);
  color: #92400e;
}

/* Bento Overview */
.color-bento {
  display: grid;
  grid-template-columns: 5fr 7fr;
  gap: 12px;
}
.color-profile {
  background: rgba(255, 255, 255, 0.92);
  border: 1.5px solid rgba(251, 113, 133, 0.25);
  border-radius: 18px;
  padding: 15px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 6px 18px rgba(30, 41, 59, 0.05);
}
.color-avatar {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  background: linear-gradient(135deg, #fb7185, #8b5cf6);
  color: #ffffff;
  font-weight: 800;
  font-size: 17px;
  display: grid;
  place-items: center;
  flex: none;
}
.color-pinfo {
  min-width: 0;
  flex: 1;
}
.color-pname {
  font-size: 16px;
  font-weight: 800;
  color: #1e293b;
  overflow-wrap: anywhere;
}
.color-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 6px;
}
.color-tag {
  font-size: 11.5px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
}
.color-tag.is-sky {
  background: #e0f2fe;
  color: #0369a1;
}
.color-tag.is-violet {
  background: #ede9fe;
  color: #6d28d9;
}

.color-stats {
  background: rgba(255, 255, 255, 0.92);
  border: 1.5px solid rgba(139, 92, 246, 0.22);
  border-radius: 18px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 6px 18px rgba(30, 41, 59, 0.05);
}
.color-ring-wrap {
  position: relative;
  width: 72px;
  height: 72px;
  flex: none;
}
.color-ring {
  width: 72px;
  height: 72px;
  transform: rotate(-90deg);
}
.color-ring-val {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 15px;
  font-weight: 800;
  color: #059669;
  font-variant-numeric: tabular-nums;
}
.color-tiles {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.color-tile {
  border-radius: 12px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.color-tile.is-total {
  background: #f3e8ff;
  color: #6d28d9;
}
.color-tile.is-done {
  background: #d1fae5;
  color: #065f46;
}
.color-tile.is-prog {
  background: #fef3c7;
  color: #92400e;
}
.color-tile-num {
  font-size: 20px;
  font-weight: 800;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.color-tile-lbl {
  font-size: 10.5px;
  font-weight: 700;
  margin-top: 2px;
}

/* Section Heading */
.color-sec {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  font-weight: 800;
  color: #1e293b;
}
.color-sec-pill {
  font-size: 12px;
  font-weight: 800;
  color: #be123c;
  background: #ffe4e6;
  padding: 3px 10px;
  border-radius: 999px;
}

/* Bento 2-Col Task Grid */
.color-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.color-grid.is-single {
  grid-template-columns: minmax(0, 1fr);
}
.color-card {
  background: rgba(255, 255, 255, 0.94);
  border: 1.5px solid rgba(15, 23, 42, 0.08);
  border-radius: 18px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: 0 6px 18px rgba(30, 41, 59, 0.05);
}
.color-card.is-compact {
  padding: 12px 16px;
  gap: 6px;
}
.color-card.is-span-2 {
  grid-column: span 2;
}
.color-card-top {
  display: flex;
  align-items: center;
  gap: 8px;
}
.color-num {
  font-size: 11.5px;
  font-weight: 800;
  color: #7c3aed;
  background: #ede9fe;
  padding: 2px 7px;
  border-radius: 6px;
}
.color-rno {
  font-size: 18px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: #1e293b;
}
.color-status {
  margin-left: auto;
  font-size: 12px;
  font-weight: 800;
  padding: 4px 11px;
  border-radius: 999px;
}
.color-status.is-done {
  background: #d1fae5;
  color: #065f46;
}
.color-status.is-prog {
  background: #fef3c7;
  color: #92400e;
}
.color-cust-row {
  display: flex;
}
.color-cust {
  font-size: 14px;
  font-weight: 800;
  color: #1e293b;
  background: #f1f5f9;
  padding: 3px 10px;
  border-radius: 8px;
  overflow-wrap: anywhere;
}
.color-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.4;
  color: #475569;
  overflow-wrap: anywhere;
}

/* Bento Photo Collage */
.color-gallery {
  display: grid;
  gap: 8px;
  margin-top: 2px;
}
.color-gallery[data-count='1'] {
  grid-template-columns: minmax(0, 1fr);
}
.color-gallery[data-count='2'] {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.color-gallery[data-count='3'] {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.color-img {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  aspect-ratio: 4 / 3;
  border: 2px solid #ffffff;
  box-shadow: 0 4px 10px rgba(30, 41, 59, 0.1);
}
.color-gallery[data-count='1'] .color-img {
  aspect-ratio: 16 / 10;
  max-height: 200px;
}
.color-img img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.color-img.more::after {
  content: attr(data-more);
  position: absolute;
  inset: 0;
  background: rgba(109, 40, 217, 0.6);
  color: #ffffff;
  font-weight: 800;
  font-size: 18px;
  display: grid;
  place-items: center;
}

.color-empty {
  background: rgba(255, 255, 255, 0.85);
  border: 2px dashed rgba(139, 92, 246, 0.28);
  border-radius: 18px;
  padding: 28px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13.5px;
  color: #64748b;
}
.color-empty b {
  color: #1e293b;
  font-size: 15px;
}

/* Footer */
.color-foot {
  padding-top: 8px;
  border-top: 1px dashed rgba(30, 41, 59, 0.14);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  font-weight: 600;
  color: #64748b;
}
.color-foot b {
  color: #7c3aed;
  font-weight: 800;
}
.color-dots {
  display: flex;
  gap: 5px;
}
.color-dots i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  display: block;
}
</style>
