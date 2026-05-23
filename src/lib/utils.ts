import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Generates a unique Order ID based on the existing orders and settings.
 * @param orders List of existing orders to check against.
 * @param settings Order ID settings (prefix, nextNumber, etc.).
 * @returns An object containing the final formatted ID and the numeric ID used.
 */
export const generateOrderId = (orders: any[], settings?: any) => {
  const prefix = settings?.prefix || "ORD";
  const dateSeparator = settings?.dateSeparator || "-";
  const prefixSeparator = settings?.prefixSeparator || "-";
  const zeroCount = settings?.zeroCount || 4;
  const startNumber = settings?.nextNumber || 1001;

  const now = new Date();
  const dateParts = [];
  if (settings?.includeYear !== false) dateParts.push(now.getFullYear());
  if (settings?.includeMonth !== false)
    dateParts.push(String(now.getMonth() + 1).padStart(2, "0"));
  if (settings?.includeDate !== false)
    dateParts.push(String(now.getDate()).padStart(2, "0"));

  const idPrefix =
    [prefix, dateParts.join(dateSeparator)].filter(Boolean).join(prefixSeparator) +
    prefixSeparator;

  const existingNumbers = orders
    .filter((o: any) => o.orderId && o.orderId.startsWith(idPrefix))
    .map((o: any) => {
      const parts = o.orderId.split(prefixSeparator);
      const lastPart = parts[parts.length - 1];
      const num = parseInt(lastPart, 10);
      return isNaN(num) ? 0 : num;
    });

  const maxExisting =
    existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0;
  const nextNumUsed = Math.max(startNumber, maxExisting + 1);

  const finalId =
    idPrefix + String(nextNumUsed).padStart(zeroCount, "0");

  return { finalId, nextNumUsed };
};

export const getCurrencySymbol = (currency: string, brandingSymbol?: string) => {
  if (brandingSymbol) return brandingSymbol;
  switch (currency) {
    case "USD":
      return "$";
    case "EUR":
      return "€";
    case "GBP":
      return "£";
    default:
      return "£";
  }
};

export function interpolateVariables(text: string, data: Record<string, any>): string {
  if (!text) return text;
  return text.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
    const value = data[key.trim()];
    return value !== undefined && value !== null ? String(value) : match;
  });
}

export function safeJSONParse<T>(key: string, defaultValue: T): T {
  const saved = localStorage.getItem(key);
  if (!saved) return defaultValue;
  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(defaultValue)) {
      return Array.isArray(parsed) ? (parsed as T) : defaultValue;
    }
    if (typeof defaultValue === 'object' && defaultValue !== null && typeof parsed === 'object' && parsed !== null) {
      return { ...defaultValue, ...parsed } as T;
    }
    return parsed !== null && parsed !== undefined ? (parsed as T) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function formatTime24h(dateStr: string): string {
  if (!dateStr) return "";
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      const match = dateStr.match(/(\d{2}):(\d{2})/);
      return match ? `${match[1]}:${match[2]}` : dateStr;
    }
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  } catch (e) {
    return dateStr;
  }
}

export function formatFullSessionRange(startDateStr: string, endDateStr: string): string {
  if (!startDateStr) return "";
  try {
    const start = new Date(startDateStr);
    const end = endDateStr ? new Date(endDateStr) : null;
    if (isNaN(start.getTime())) {
      return `${startDateStr} - ${endDateStr}`;
    }
    
    const dayName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][start.getDay()];
    const day = String(start.getDate()).padStart(2, '0');
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = monthNames[start.getMonth()];
    const year = start.getFullYear();
    const datePart = `${dayName}, ${day} ${month} ${year}`;
    
    const startH = String(start.getHours()).padStart(2, "0");
    const startM = String(start.getMinutes()).padStart(2, "0");
    
    if (end && !isNaN(end.getTime())) {
      const endH = String(end.getHours()).padStart(2, "0");
      const endM = String(end.getMinutes()).padStart(2, "0");
      return `${datePart}, ${startH}:${startM} - ${endH}:${endM}`;
    }
    return `${datePart}, ${startH}:${startM}`;
  } catch (e) {
    return `${startDateStr} - ${endDateStr}`;
  }
}

export function formatDateTime24h(dateStr: string): string {
  if (!dateStr) return "N/A";
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    
    const dayName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getDay()];
    const day = String(date.getDate()).padStart(2, '0');
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    
    return `${dayName}, ${day} ${month} ${year} ${hours}:${minutes}`;
  } catch (e) {
    return dateStr;
  }
}

