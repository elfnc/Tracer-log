/**
 * Mengubah huruf pertama menjadi kapital jika seluruh teks ditulis huruf kecil.
 * Jika sudah mengandung huruf kapital (misal: "GIS", "KHARISMA"), teks dipertahankan.
 */
export function capitalizeIfAllLowercase(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (trimmed === trimmed.toLowerCase()) {
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
  }
  return trimmed
}

/**
 * Memformat teks menjadi Title Case (huruf awal setiap kata kapital).
 * Contoh: "REVISI SELESAI" -> "Revisi Selesai"
 */
export function toTitleCase(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  return trimmed
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
