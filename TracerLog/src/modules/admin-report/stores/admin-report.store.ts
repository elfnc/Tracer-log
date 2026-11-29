import { defineStore } from 'pinia'
import { ref } from 'vue'
import { format } from 'date-fns'
import type { AdminReport, CreateAdminReportDto } from '../types/admin-report.types'
import { adminReportRepository } from '../repositories/admin-report.repository'

export const useAdminReportStore = defineStore('adminReport', () => {
  const reports = ref<AdminReport[]>([])
  const activeReport = ref<AdminReport | null>(null)
  const selectedDate = ref<string>(format(new Date(), 'yyyy-MM-dd'))
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  function setSelectedDate(date: string) {
    selectedDate.value = date
  }

  async function fetchReports() {
    isLoading.value = true
    error.value = null
    try {
      reports.value = await adminReportRepository.getAll()
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Gagal memuat data laporan admin'
    } finally {
      isLoading.value = false
    }
  }

  async function createReport(dto?: Partial<CreateAdminReportDto>): Promise<AdminReport> {
    isLoading.value = true
    error.value = null
    try {
      const created = await adminReportRepository.create({
        reportDate: dto?.reportDate ?? selectedDate.value,
        rawText: dto?.rawText ?? '',
        designerReports: dto?.designerReports ?? [],
        warnings: dto?.warnings ?? [],
        validationStatus: dto?.validationStatus ?? 'valid',
        generatedContent: dto?.generatedContent ?? '',
      })
      reports.value.unshift(created)
      activeReport.value = created
      return created
    } finally {
      isLoading.value = false
    }
  }

  async function deleteReport(id: string): Promise<boolean> {
    const ok = await adminReportRepository.delete(id)
    if (ok) {
      reports.value = reports.value.filter((r) => r.id !== id)
      if (activeReport.value?.id === id) activeReport.value = null
    }
    return ok
  }

  return {
    reports,
    activeReport,
    selectedDate,
    isLoading,
    error,
    setSelectedDate,
    fetchReports,
    createReport,
    deleteReport,
  }
})
