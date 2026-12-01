/**
 * Phone number utilities for Y3NCHAT
 * Supports Ghana phone numbers: 0... (local) or +233... (international)
 */

export function normalizePhoneNumber(phone: string): string {
  // Remove all non-digit characters except +
  let cleaned = phone.replace(/[^\d+]/g, '');

  // Handle Ghana-specific formats
  if (cleaned.startsWith('0')) {
    // Local format: 0... -> +233...
    cleaned = '+233' + cleaned.substring(1);
  } else if (!cleaned.startsWith('+')) {
    // No country code: add +233 (Ghana)
    cleaned = '+233' + cleaned;
  }

  return cleaned;
}

export function formatPhoneNumber(phone: string): string {
  const normalized = normalizePhoneNumber(phone);
  // Format as +233 XXX XXX XXXX
  if (normalized.startsWith('+233')) {
    const digits = normalized.substring(4);
    if (digits.length === 9) {
      return `+233 ${digits.substring(0, 3)} ${digits.substring(3, 6)} ${digits.substring(6)}`;
    }
  }
  return normalized;
}

export function isValidPhoneNumber(phone: string): boolean {
  const normalized = normalizePhoneNumber(phone);
  // Ghana: +233 followed by 9 digits
  return /^\+233\d{9}$/.test(normalized);
}

export function getLocalPhoneFormat(phone: string): string {
  const normalized = normalizePhoneNumber(phone);
  if (normalized.startsWith('+233')) {
    return '0' + normalized.substring(4);
  }
  return normalized;
}

export function getInternationalPhoneFormat(phone: string): string {
  return normalizePhoneNumber(phone);
}
