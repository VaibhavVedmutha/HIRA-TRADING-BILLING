export interface SlipRow {
  p: string; // Particulars (item name or code)
  r: string; // Rate
  s: string; // Size
  q: string; // Qty
  auto?: boolean; // True when item name was auto-carried from previous row and row is not yet filled
}

export interface Slip {
  id: number;
  no?: number;
  name: string;
  place: string;
  transport?: string;
  mob: string;
  date: string;
  gst: boolean;
  saved: boolean;
  rows: SlipRow[];
}

export interface Customer {
  name: string;
  place: string;
  mob: string;
  transport?: string;
}

export interface CatalogItem {
  n: string; // Item name
  c: string; // Quick numeric/short code
}

export interface StoreState {
  slips: Slip[];
  customers: Customer[];
  items: CatalogItem[];
  sizes: string[];
  next: number;
  theme?: 'light' | 'dark';
}

export type ViewMode = 'slip' | 'prev' | 'items' | 'cust';

export type ActiveField =
  | { kind: 'cell'; row: number; col: 0 | 1 | 2 | 3 }
  | { kind: 'header'; field: 'name' | 'place' | 'transport' | 'mob' | 'date' }
  | null;

export const STORAGE_KEY = 'slipmaker1';

export const PRINT_ROWS_PER_PAGE = 18;

export const DEFAULT_SIZES: string[] = [
  'S',
  'M',
  'L',
  'XL',
  'XXL',
  '3XL',
  'Free',
  '18/24',
  '26/30',
  '32/36',
];

export const DEFAULT_ITEMS: CatalogItem[] = [
  { n: 'Hoodie', c: '1120' },
  { n: 'Sweatshirt', c: '1121' },
  { n: 'T-Shirt', c: '1122' },
];

export function todayISO(): string {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

export function createBlankRow(): SlipRow {
  return { p: '', r: '', s: '', q: '' };
}

export function createFreshSlip(): Slip {
  return {
    id: Date.now(),
    name: '',
    place: '',
    transport: '',
    mob: '',
    date: todayISO(),
    gst: false,
    saved: false,
    rows: Array.from({ length: 6 }, () => createBlankRow()),
  };
}

export function formatINR(value: number | string): string {
  const num = Number(value) || 0;
  return num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

export function isRowUsed(row: SlipRow): boolean {
  if (row.r.trim() || row.q.trim()) return true;
  if (row.auto) return Boolean(row.s.trim());
  return Boolean(row.p.trim());
}

export function isSlipUsed(slip: Slip): boolean {
  return slip.rows.some(isRowUsed);
}

export function calcRowsTotals(rows: SlipRow[], gst: boolean) {
  let subtotal = 0;
  let qtyTotal = 0;
  for (const row of rows) {
    const rate = Number(row.r) || 0;
    const qty = Number(row.q) || 0;
    subtotal += rate * qty;
    qtyTotal += qty;
  }
  const gstAmount = gst ? subtotal * 0.05 : 0;
  const pageTotal = subtotal + gstAmount;
  return { subtotal, qtyTotal, gstAmount, pageTotal };
}

export function calcSlipTotals(slip: Slip) {
  const { subtotal, qtyTotal, gstAmount, pageTotal } = calcRowsTotals(slip.rows, slip.gst);
  return { subtotal, qtyTotal, gstAmount, grandTotal: pageTotal };
}

export function paginateSlipRows(rows: SlipRow[], rowsPerPage = PRINT_ROWS_PER_PAGE): SlipRow[][] {
  const used = rows.filter(isRowUsed);
  if (used.length === 0) return [[]];
  const pages: SlipRow[][] = [];
  for (let i = 0; i < used.length; i += rowsPerPage) {
    pages.push(used.slice(i, i + rowsPerPage));
  }
  return pages;
}

export function loadStore(): StoreState {
  const fallback: StoreState = {
    slips: [],
    customers: [],
    items: DEFAULT_ITEMS.map((item) => ({ ...item })),
    sizes: [...DEFAULT_SIZES],
    next: 1,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    const items = Array.isArray(parsed.items)
      ? parsed.items.map((x) => ({ n: String(x.n ?? ''), c: String(x.c ?? '') }))
      : fallback.items;
    const sizes =
      Array.isArray(parsed.sizes) && parsed.sizes.length > 0
        ? parsed.sizes.map((s) => String(s).trim()).filter(Boolean)
        : fallback.sizes;
    return {
      slips: Array.isArray(parsed.slips) ? parsed.slips : [],
      customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      items,
      sizes,
      next: typeof parsed.next === 'number' && parsed.next >= 1 ? parsed.next : 1,
      theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : undefined,
    };
  } catch {
    return fallback;
  }
}

export function saveStore(state: StoreState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded or unavailable
  }
}
