
import React from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  Users, 
  Package, 
  BarChart3, 
  Settings 
} from 'lucide-react';
import { AppTab, Party, Item, BusinessProfile } from './types';

export const NAV_ITEMS = [
  { id: AppTab.DASHBOARD, label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { id: AppTab.INVOICES, label: 'Invoices', icon: <Receipt size={20} /> },
  { id: AppTab.PARTIES, label: 'Parties', icon: <Users size={20} /> },
  { id: AppTab.ITEMS, label: 'Items', icon: <Package size={20} /> },
  { id: AppTab.REPORTS, label: 'Reports', icon: <BarChart3 size={20} /> },
  { id: AppTab.SETTINGS, label: 'Settings', icon: <Settings size={20} /> },
];

export const DEFAULT_BUSINESS: BusinessProfile = {
  name: 'Acme Solutions',
  address: '123 Business Street, Tech Hub, IN 560001',
  phone: '+91 98765 43210',
  email: 'hello@acme.com',
  gstin: '29ABCDE1234F1Z5'
};

export const INITIAL_PARTIES: Party[] = [
  { id: 'p1', name: 'John Doe', phone: '9988776655', type: 'customer', balance: 1500 },
  { id: 'p2', name: 'Global Traders', phone: '9900112233', type: 'vendor', balance: -5000 },
];

export const INITIAL_ITEMS: Item[] = [
  { id: 'i1', name: 'Wireless Mouse', code: 'WM001', hsnCode: '8471', price: 850, purchasePrice: 600, stock: 15, unit: 'Pcs', gstRate: 18 },
  { id: 'i2', name: 'Mechanical Keyboard', code: 'MK001', hsnCode: '8471', price: 2500, purchasePrice: 1800, stock: 8, unit: 'Pcs', gstRate: 18 },
  { id: 'i3', name: 'USB-C Cable', code: 'UC001', hsnCode: '8544', price: 450, purchasePrice: 300, stock: 50, unit: 'Nos', gstRate: 12 },
];

export const UNITS = ['Pcs', 'Box', 'Nos', 'Kg', 'Mtr', 'Set', 'Pkt'];
