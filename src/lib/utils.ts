import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Re-exported for existing callers; lives on its own so code that only needs
// these (the header search) does not pull tailwind-merge into the entry chunk.
export { encodeCounselorId, decodeCounselorId } from './counselorId'

export function formatAcademicYearLabel(year?: string | number | null, fallback = ''): string {
  if (year === null || year === undefined || year === '') {
    return fallback;
  }

  const normalizedYear = String(year).trim();
  const numericYear = Number(normalizedYear);

  if (!Number.isFinite(numericYear)) {
    return `${normalizedYear} year`;
  }

  const lastTwoDigits = numericYear % 100;
  const lastDigit = numericYear % 10;
  const suffix =
    lastTwoDigits >= 11 && lastTwoDigits <= 13
      ? 'th'
      : lastDigit === 1
        ? 'st'
        : lastDigit === 2
          ? 'nd'
          : lastDigit === 3
            ? 'rd'
            : 'th';

  return `${normalizedYear}${suffix} year`;
}
