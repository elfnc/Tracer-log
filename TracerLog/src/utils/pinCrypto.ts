export const PIN_LENGTH = 6
const PBKDF2_ITERATIONS = 100_000

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const clean = hex.trim()
  const buffer = new ArrayBuffer(clean.length / 2)
  const out = new Uint8Array(buffer)
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16)
  }
  return out
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

export function isValidPinFormat(pin: string): boolean {
  return /^\d{6}$/.test(pin)
}

export function generatePinSalt(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength)
  globalThis.crypto.getRandomValues(bytes)
  return bytesToHex(bytes)
}

export async function hashPin(pin: string, saltHex: string): Promise<string> {
  if (!isValidPinFormat(pin)) {
    throw new Error('PIN harus terdiri dari 6 digit angka.')
  }
  const encoder = new TextEncoder()
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const derivedBits = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  )
  return bytesToHex(new Uint8Array(derivedBits))
}

export async function createPinCredentials(
  pin: string,
): Promise<{ pinHash: string; pinSalt: string }> {
  const pinSalt = generatePinSalt()
  const pinHash = await hashPin(pin, pinSalt)
  return { pinHash, pinSalt }
}

export async function verifyPin(
  pin: string,
  expectedHash: string,
  saltHex: string,
): Promise<boolean> {
  if (!isValidPinFormat(pin) || !expectedHash || !saltHex) return false
  const computed = await hashPin(pin, saltHex)
  return constantTimeEqual(computed, expectedHash)
}
