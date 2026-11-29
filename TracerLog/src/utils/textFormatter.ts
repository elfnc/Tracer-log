function capitalizeWord(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1)
}

function transformIfAllLowercase(value: string, transform: (text: string) => string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  return trimmed === trimmed.toLowerCase() ? transform(trimmed) : trimmed
}

/**
 * Mengubah huruf pertama menjadi kapital jika seluruh teks ditulis huruf kecil.
 * Jika sudah mengandung huruf kapital (misal: "GIS", "KHARISMA"), teks dipertahankan.
 */
export function capitalizeIfAllLowercase(value: string): string {
  return transformIfAllLowercase(value, capitalizeWord)
}

/**
 * Memformat teks menjadi Title Case (huruf awal setiap kata kapital).
 * Contoh: "REVISI SELESAI" -> "Revisi Selesai"
 */
export function toTitleCase(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  return trimmed.toLowerCase().split(/\s+/).map(capitalizeWord).join(' ')
}

/**
 * Mengubah teks menjadi Title Case hanya jika seluruh teks ditulis huruf kecil.
 * Jika sudah mengandung huruf kapital (misal: "GIS", "KHARISMA"), teks dipertahankan.
 */
export function toTitleCaseIfAllLowercase(value: string): string {
  return transformIfAllLowercase(value, toTitleCase)
}
