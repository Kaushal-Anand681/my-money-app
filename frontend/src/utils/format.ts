// Indian number & currency formatting + date helpers
export function formatINR(amount: number, opts: { compact?: boolean; sign?: boolean; decimals?: number } = {}): string {
  const { compact = false, sign = false, decimals = 0 } = opts;
  const neg = amount < 0;
  const abs = Math.abs(amount);
  let formatted: string;
  if (compact) {
    if (abs >= 10000000) formatted = `${(abs / 10000000).toFixed(2)} Cr`;
    else if (abs >= 100000) formatted = `${(abs / 100000).toFixed(2)} L`;
    else if (abs >= 1000) formatted = `${(abs / 1000).toFixed(1)}K`;
    else formatted = abs.toFixed(decimals);
  } else {
    // Indian grouping: last 3, then groups of 2
    const [int, dec] = abs.toFixed(decimals).split('.');
    const last3 = int.slice(-3);
    const rest = int.slice(0, -3);
    const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3 : last3;
    formatted = dec ? `${grouped}.${dec}` : grouped;
  }
  const prefix = sign ? (neg ? '- ' : '+ ') : (neg ? '- ' : '');
  return `${prefix}₹${formatted}`;
}

export function parseAmount(s: string): number {
  const cleaned = s.replace(/[^0-9.-]/g, '');
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

// Date helpers (DD/MM/YYYY)
export function formatDate(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatDateLong(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function monthKey(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function monthName(key: string): string {
  const [y, m] = key.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[parseInt(m) - 1]} ${y}`;
}

export function todayISO(): string { return new Date().toISOString(); }
export function daysBetween(a: string | Date, b: string | Date): number {
  const da = typeof a === 'string' ? new Date(a) : a;
  const db = typeof b === 'string' ? new Date(b) : b;
  return Math.round((db.getTime() - da.getTime()) / 86400000);
}
export function addMonths(iso: string | Date, months: number): Date {
  const d = new Date(typeof iso === 'string' ? iso : iso.toISOString());
  d.setMonth(d.getMonth() + months);
  return d;
}
