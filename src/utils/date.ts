// Date parsing utilities

const MONTHS: Record<string, number> = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11,
  // Short forms
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  sept: 8,
  oct: 9,
  nov: 10,
  dec: 11,
}

/**
 * Parse a date string like "2 February" or "15 Jan" into a Date object.
 * Assumes current year, but if the date is in the future, uses previous year.
 */
export function parseDate(day: number, monthStr: string): Date {
  const monthLower = monthStr.toLowerCase()
  const month = MONTHS[monthLower]
  
  if (month === undefined) {
    throw new Error(`Unknown month: ${monthStr}`)
  }
  
  const now = new Date()
  const currentYear = now.getFullYear()
  
  // Create date with current year
  let date = new Date(currentYear, month, day)
  
  // If date is in the future, use previous year
  if (date > now) {
    date = new Date(currentYear - 1, month, day)
  }
  
  return date
}

/**
 * Format a date for display
 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Format a date for chart axis
 */
export function formatDateShort(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}
