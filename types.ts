
export enum AppTab {
  DASHBOARD = 'dashboard',
  INVOICES = 'invoices',
  PARTIES = 'parties',
  ITEMS = 'items',
  REPORTS = 'reports',
  SETTINGS = 'settings'
}

export interface BusinessProfile {
  name: string;
  address: string;
  phone: string;
  email: string;
  gstin?: string;
  pan?: string;
  bankName?: string;
  accountNumber?: string;
  ifsc?: string;
}

export interface Party {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  type: 'customer' | 'vendor';
  balance: number;
  gstin?: string;
}

export interface StockHistoryEntry {
  id: string;
  date: string;
  type: 'addition' | 'deduction' | 'adjustment';
  quantity: number;
  reference: string;
  prevStock: number;
  newStock: number;
}

export interface Item {
  id: string;
  name: string;
  code: string;
  price: number;
  purchasePrice: number;
  stock: number;
  unit: string;
  gstRate: number;
  hsnCode?: string;
  stockHistory?: StockHistoryEntry[];
}

export interface InvoiceItem {
  itemId: string;
  name: string;
  quantity: number;
  price: number;
  tax: number;
  cgst: number;
  sgst: number;
  total: number;
  hsnCode?: string;
  ewayBillNumber?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  partyId: string;
  partyName: string;
  partyGstin?: string;
  items: InvoiceItem[];
  totalAmount: number;
  paidAmount: number;
  status: 'paid' | 'unpaid' | 'partial' | 'overdue';
  einvoiceStatus?: 'generated' | 'pending' | 'failed';
  irn?: string;
  ackNo?: string;
  ackDate?: string;
  ewayBillNumber?: string;
}
