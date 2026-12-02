<script setup lang="ts">
import type { Profile, Work } from '@/types'
import {
  capitalizeIfAllLowercase,
  toTitleCase,
  toTitleCaseIfAllLowercase,
} from '@/utils/textFormatter'

defineProps<{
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

function formatIndex(idx: number): string {
  return String(idx + 1).padStart(2, '0')
}
</script>

<template>
  <div class="corp-shell">
    <!-- Top Executive Header -->
    <header class="corp-head">
      <div class="corp-title-wrap">
        <h1>Rekap Laporan Harian</h1>
      </div>

      <div class="corp-meta">
        <div class="corp-meta-box">
          <span class="corp-meta-label">Tanggal</span>
          <span class="corp-meta-val">{{ formattedDate }}</span>
        </div>
        <div v-if="formattedTimeSlot" class="corp-meta-box is-accent">
          <span class="corp-meta-label">Jam Kerja</span>
          <span class="corp-meta-val">{{ formattedTimeSlot }}</span>
        </div>
      </div>
    </header>

    <!-- Employee Identity Strip -->
    <section class="corp-employee">
      <div class="corp-avatar">{{ profileInitials }}</div>
      <div class="corp-emp-info">
        <div class="corp-emp-name">{{ profile.name || 'Nama Tracer' }}</div>
        <div class="corp-emp-role">
          <span v-if="profile.division">{{ profile.division }}</span>
          <span v-if="profile.division && profile.position" class="corp-sep">•</span>
          <span v-if="profile.position">{{ profile.position }}</span>
        </div>
      </div>
      <div class="corp-emp-badge">TRACER LOG</div>
    </section>

    <!-- 3-Column KPI Strip -->
    <section class="corp-kpi-wrap">
      <div class="corp-kpi-grid">
        <div class="corp-kpi">
          <span class="corp-kpi-label">Total Pekerjaan</span>
          <span class="corp-kpi-num">{{ works.length }}</span>
        </div>
        <div class="corp-kpi is-done">
          <span class="corp-kpi-label">Selesai</span>
          <div class="corp-kpi-row">
            <span class="corp-kpi-num">{{ selesaiCount }}</span>
            <span class="corp-kpi-pct">{{ completionRate }}%</span>
          </div>
        </div>
        <div class="corp-kpi is-prog">
          <span class="corp-kpi-label">Dalam Progress</span>
          <span class="corp-kpi-num">{{ progressCount }}</span>
        </div>
      </div>
      <div class="corp-bar-track">
        <div class="corp-bar-fill" :style="{ width: `${completionRate}%` }"></div>
      </div>
    </section>

    <!-- Structured Ledger Task List -->
    <div class="corp-sec-title">
      <span>Daftar Pekerjaan</span>
      <span class="corp-sec-count">{{ works.length }} Item</span>
    </div>

    <ol v-if="works.length > 0" class="corp-list">
      <li
        v-for="(w, idx) in works"
        :key="w.id"
        class="corp-row"
        :class="w.status === 'SELESAI' ? 'is-done' : 'is-prog'"
      >
        <div class="corp-row-index">{{ formatIndex(idx) }}</div>

        <div class="corp-row-main">
          <div class="corp-row-top">
            <span class="corp-rno">{{ w.designType || 'R' }}-{{ w.rNumber }}</span>
            <span class="corp-cust">{{ toTitleCaseIfAllLowercase(w.customer) }}</span>
            <span class="corp-status" :class="w.status === 'SELESAI' ? 'is-done' : 'is-prog'">
              {{ toTitleCase(w.status) }}
            </span>
          </div>
          <p v-if="w.description && w.description.trim()" class="corp-desc">
            {{ capitalizeIfAllLowercase(w.description) }}
          </p>
        </div>

        <!-- Side Square Thumbnails -->
        <div v-if="(attachmentsByWorkId[w.id]?.length || 0) > 0" class="corp-thumbs">
          <div
            v-for="(imgUrl, imgIdx) in (attachmentsByWorkId[w.id] || []).slice(0, 3)"
            :key="imgIdx"
            class="corp-th"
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

    <div v-else class="corp-empty">
      <b>Belum ada pekerjaan tercatat</b>
      <span>Tambah pekerjaan di DailyLog untuk menyusun laporan harian.</span>
    </div>

    <!-- Executive Footer -->
    <footer class="corp-foot">
      <span>Generated with <b>DailyLog</b></span>
    </footer>
  </div>
</template>

<style scoped>
.corp-shell {
  display: flex;
  flex-direction: column;
  gap: 16px;
  color: #0f172a;
}

/* Header */
.corp-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 14px;
  border-bottom: 2px solid #e2e8f0;
}
.corp-tag {
  display: inline-block;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: #1d4ed8;
  margin-bottom: 4px;
}
.corp-head h1 {
  margin: 0;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #0f172a;
  line-height: 1.15;
}
.corp-meta {
  display: flex;
  gap: 8px;
}
.corp-meta-box {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 6px 12px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.corp-meta-box.is-accent {
  background: #eff6ff;
  border-color: #bfdbfe;
}
.corp-meta-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
}
.corp-meta-val {
  font-size: 12.5px;
  font-weight: 700;
  color: #0f172a;
}
.corp-meta-box.is-accent .corp-meta-val {
  color: #1d4ed8;
}

/* Employee Strip */
.corp-employee {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.corp-avatar {
  width: 42px;
  height: 42px;
  border-radius: 8px;
  background: linear-gradient(135deg, #0f172a, #1d4ed8);
  color: #ffffff;
  font-weight: 800;
  font-size: 15px;
  display: grid;
  place-items: center;
  flex: none;
}
.corp-emp-info {
  flex: 1;
  min-width: 0;
}
.corp-emp-name {
  font-size: 16px;
  font-weight: 800;
  color: #0f172a;
}
.corp-emp-role {
  font-size: 12.5px;
  font-weight: 600;
  color: #475569;
  margin-top: 2px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.corp-sep {
  color: #94a3b8;
}
.corp-emp-badge {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: #475569;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  padding: 4px 10px;
  border-radius: 6px;
}

/* 3-Column KPI Strip */
.corp-kpi-wrap {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
}
.corp-kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.corp-kpi {
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  border-right: 1px solid #e2e8f0;
}
.corp-kpi:last-child {
  border-right: none;
}
.corp-kpi-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
}
.corp-kpi-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.corp-kpi-num {
  font-size: 28px;
  font-weight: 800;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: #0f172a;
}
.corp-kpi.is-done .corp-kpi-num {
  color: #059669;
}
.corp-kpi.is-prog .corp-kpi-num {
  color: #d97706;
}
.corp-kpi-pct {
  font-size: 12px;
  font-weight: 800;
  color: #059669;
  background: #d1fae5;
  padding: 2px 8px;
  border-radius: 4px;
}
.corp-bar-track {
  height: 5px;
  background: #e2e8f0;
}
.corp-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981, #059669);
}

/* Section Title */
.corp-sec-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #334155;
  margin-top: 2px;
}
.corp-sec-count {
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  text-transform: none;
  letter-spacing: 0;
}

/* Structured Ledger List */
.corp-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.corp-row {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-left: 4px solid #cbd5e1;
  border-radius: 8px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 14px;
}
.corp-row.is-done {
  border-left-color: #10b981;
}
.corp-row.is-prog {
  border-left-color: #f59e0b;
}
.corp-row-index {
  font-size: 13px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: #94a3b8;
  width: 22px;
  flex: none;
}
.corp-row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.corp-row-top {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.corp-rno {
  font-size: 17px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: #0f172a;
}
.corp-cust {
  font-size: 14.5px;
  font-weight: 800;
  color: #1e293b;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  padding: 2px 10px;
  border-radius: 6px;
  overflow-wrap: anywhere;
}
.corp-status {
  margin-left: auto;
  font-size: 12px;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 6px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.corp-status.is-done {
  background: #d1fae5;
  color: #065f46;
}
.corp-status.is-prog {
  background: #fef3c7;
  color: #92400e;
}
.corp-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.4;
  color: #475569;
  overflow-wrap: anywhere;
}

/* Side Square Thumbnails */
.corp-thumbs {
  flex: none;
  display: flex;
  gap: 6px;
}
.corp-th {
  position: relative;
  width: 68px;
  height: 68px;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #cbd5e1;
}
.corp-th img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.corp-th.more::after {
  content: attr(data-more);
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.65);
  color: #ffffff;
  font-weight: 800;
  font-size: 14px;
  display: grid;
  place-items: center;
}

.corp-empty {
  background: #ffffff;
  border: 1.5px dashed #cbd5e1;
  border-radius: 10px;
  padding: 28px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13.5px;
  color: #64748b;
}
.corp-empty b {
  color: #0f172a;
  font-size: 15px;
}

/* Footer */
.corp-foot {
  padding-top: 10px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
}
.corp-foot b {
  color: #1d4ed8;
  font-weight: 800;
}
.corp-foot-right {
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: #94a3b8;
}
</style>
