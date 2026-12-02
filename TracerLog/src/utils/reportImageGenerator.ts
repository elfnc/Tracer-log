import { toBlob } from 'html-to-image'

export function buildReportImageFilename(reportDate: string): string {
  const safeDate = (reportDate || 'today').replace(/[^0-9-]/g, '')
  return `dailylog-report-${safeDate || 'today'}.png`
}

async function waitForImagesLoaded(root: HTMLElement): Promise<void> {
  const images = Array.from(root.querySelectorAll('img'))
  await Promise.all(
    images.map((img) => {
      if (img.complete) return Promise.resolve()
      return new Promise<void>((resolve) => {
        const done = () => resolve()
        img.addEventListener('load', done, { once: true })
        img.addEventListener('error', done, { once: true })
      })
    }),
  )
}

export async function generateReportImageBlob(element: HTMLElement): Promise<Blob> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready
  }
  await waitForImagesLoaded(element)

  const blob = await toBlob(element, {
    pixelRatio: 2,
    cacheBust: true,
  })

  if (!blob) {
    throw new Error('Gagal mengonversi kartu laporan menjadi gambar PNG.')
  }

  return blob
}

export function downloadReportImage(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export type ShareImageResult = 'shared' | 'fallback-downloaded' | 'cancelled'

export async function shareReportImage(
  blob: Blob,
  filename: string,
  title = 'Rekap Laporan Harian DailyLog',
): Promise<ShareImageResult> {
  const file = new File([blob], filename, { type: 'image/png' })

  const canShareFiles =
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    typeof navigator.share === 'function' &&
    navigator.canShare({ files: [file] })

  if (canShareFiles) {
    try {
      await navigator.share({
        files: [file],
        title,
      })
      return 'shared'
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled'
      }
      throw err
    }
  }

  downloadReportImage(blob, filename)
  return 'fallback-downloaded'
}
