/**
 * Date and Time Utilities for IASSET System
 * Configured strictly to WIB (Waktu Indonesia Barat / Asia/Jakarta - UTC+7)
 */

export const TIMEZONE_WIB = 'Asia/Jakarta';

/**
 * Format any Date / timestamp string into WIB format (YYYY-MM-DD HH:mm:ss WIB)
 */
export const formatToWIB = (
  dateInput?: Date | string | number | null,
  includeSeconds = true,
  includeZoneLabel = true
): string => {
  if (!dateInput) return '-';
  
  let date: Date;
  if (dateInput instanceof Date) {
    date = dateInput;
  } else if (typeof dateInput === 'string' && dateInput.includes('WIB')) {
    // Already formatted string
    return dateInput;
  } else {
    date = new Date(dateInput);
  }

  if (isNaN(date.getTime())) return String(dateInput);

  try {
    const formatter = new Intl.DateTimeFormat('id-ID', {
      timeZone: TIMEZONE_WIB,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: includeSeconds ? '2-digit' : undefined,
      hour12: false
    });

    const parts = formatter.formatToParts(date);
    const getPart = (type: string) => parts.find(p => p.type === type)?.value || '00';

    const day = getPart('day');
    const month = getPart('month');
    const year = getPart('year');
    const hour = getPart('hour');
    const minute = getPart('minute');
    const second = getPart('second');

    const dateStr = `${year}-${month}-${day}`;
    const timeStr = includeSeconds ? `${hour}:${minute}:${second}` : `${hour}:${minute}`;

    return includeZoneLabel ? `${dateStr} ${timeStr} WIB` : `${dateStr} ${timeStr}`;
  } catch {
    return String(dateInput);
  }
};

/**
 * Get current WIB timestamp string (YYYY-MM-DD HH:mm:ss WIB)
 */
export const getWIBTimestamp = (includeSeconds = true, includeZoneLabel = true): string => {
  return formatToWIB(new Date(), includeSeconds, includeZoneLabel);
};

/**
 * Get current WIB time formatted as HH:mm:ss WIB or HH:mm WIB
 */
export const getWIBTimeString = (includeSeconds = true): string => {
  try {
    const formatter = new Intl.DateTimeFormat('id-ID', {
      timeZone: TIMEZONE_WIB,
      hour: '2-digit',
      minute: '2-digit',
      second: includeSeconds ? '2-digit' : undefined,
      hour12: false
    });
    return `${formatter.format(new Date())} WIB`;
  } catch {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    return includeSeconds ? `${h}:${m}:${s} WIB` : `${h}:${m} WIB`;
  }
};

/**
 * Format a date string to Indonesian readable format in WIB timezone
 * e.g., "13 Agustus 2026, 15:42 WIB"
 */
export const formatWIBReadable = (dateInput?: Date | string | number | null): string => {
  if (!dateInput) return '-';
  const date = typeof dateInput === 'string' || typeof dateInput === 'number'
    ? new Date(dateInput)
    : dateInput;

  if (isNaN(date.getTime())) return String(dateInput);

  try {
    const formatter = new Intl.DateTimeFormat('id-ID', {
      timeZone: TIMEZONE_WIB,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });

    return `${formatter.format(date)} WIB`;
  } catch {
    return String(dateInput);
  }
};
