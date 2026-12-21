export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `${num.toLocaleString('uz-UZ').replace(/,/g, ' ')} so'm`;
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${day}.${month}.${year} ${hours}:${minutes}`;
}

export function isToday(isoString) {
  if (!isoString) return false;
  const date = new Date(isoString);
  const now = new Date();
  return (
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
}

/**
 * Mahsulot holatini aniqlaydi:
 * - quantity <= 0 => 'out' ("Tugadi")
 * - quantity < minLimit => 'low' ("Kam qoldi")
 * - aks holda => 'ok' ("Yetarli")
 *
 * Eslatma: talabga ko'ra "qoldig'i minimal limitdan kam bo'lgan mahsulotlar"
 * tugayotgan hisoblanadi (quantity <= minLimit ham ogohlantirishga kirishi mumkin,
 * lekin "kam" deganda <= minLimit qulay va amaliy — keling <= minLimit ni low deb olamiz,
 * shunda qoldiq minimal limitga yetganda ham darhol ogohlantirish beradi).
 */
export function getProductStatus(product) {
  const qty = Number(product.quantity) || 0;
  const limit = Number(product.minLimit) || 0;

  if (qty <= 0) {
    return { key: 'out', label: 'Tugadi', variant: 'danger' };
  }
  if (qty <= limit) {
    return { key: 'low', label: 'Kam qoldi', variant: 'warning' };
  }
  return { key: 'ok', label: 'Yetarli', variant: 'success' };
}

export function isLowStock(product) {
  const status = getProductStatus(product);
  return status.key === 'low' || status.key === 'out';
}
