
import React, { useState } from 'react';
import { 
  X, 
  Save, 
  Package, 
  Percent, 
  Tag, 
  Hash, 
  ShieldCheck, 
  History, 
  ArrowUp, 
  ArrowDown, 
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Plus,
  Minus,
  Check
} from 'lucide-react';
import { Item, StockHistoryEntry } from '../types';
import { UNITS } from '../constants';

interface ItemModalProps {
  item?: Item;
  onSave: (item: Item) => void;
  onClose: () => void;
}

interface ValidationErrors {
  name?: string;
  code?: string;
  price?: string;
  purchasePrice?: string;
  stock?: string;
  gstRate?: string;
}

const ItemModal: React.FC<ItemModalProps> = ({ item, onSave, onClose }) => {
  const [formData, setFormData] = useState<Partial<Item>>(
    item || {
      name: '',
      code: '',
      hsnCode: '',
      price: 0,
      purchasePrice: 0,
      stock: 0,
      unit: 'Pcs',
      gstRate: 18,
      stockHistory: []
    }
  );

  // Adjustment State
  const [adjQty, setAdjQty] = useState<number>(0);
  const [adjReason, setAdjReason] = useState<string>('');
  const [adjType, setAdjType] = useState<'addition' | 'deduction'>('addition');
  const [adjError, setAdjError] = useState<string | null>(null);

  const [errors, setErrors] = useState<ValidationErrors>({});

  const validate = (): boolean => {
    const newErrors: ValidationErrors = {};
    
    if (!formData.name?.trim()) {
      newErrors.name = "Product name is required";
    }
    
    if (!formData.code?.trim()) {
      newErrors.code = "Item code is required";
    }

    if (formData.price === undefined || formData.price < 0) {
      newErrors.price = "Sale price must be 0 or greater";
    }

    if (formData.purchasePrice === undefined || formData.purchasePrice < 0) {
      newErrors.purchasePrice = "Purchase price must be 0 or greater";
    }

    if (formData.stock === undefined || formData.stock < 0) {
      newErrors.stock = "Stock quantity cannot be negative";
    }

    if (formData.gstRate === undefined || formData.gstRate < 0 || formData.gstRate > 100) {
      newErrors.gstRate = "GST Rate must be between 0 and 100%";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirmAdjustment = () => {
    if (adjQty <= 0) {
      setAdjError("Quantity must be greater than 0");
      return;
    }
    if (!adjReason.trim()) {
      setAdjError("Reason is required for manual adjustment");
      return;
    }

    const currentStock = formData.stock || 0;
    const change = adjType === 'addition' ? adjQty : -adjQty;
    const newStock = currentStock + change;

    if (newStock < 0) {
      setAdjError("Stock cannot fall below zero");
      return;
    }

    const historyEntry: StockHistoryEntry = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      type: adjType === 'addition' ? 'addition' : 'deduction',
      quantity: adjQty,
      reference: adjReason,
      prevStock: currentStock,
      newStock: newStock
    };

    setFormData({
      ...formData,
      stock: newStock,
      stockHistory: [historyEntry, ...(formData.stockHistory || [])]
    });

    // Reset Adjustment UI
    setAdjQty(0);
    setAdjReason('');
    setAdjError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave({
        ...formData as Item,
        id: formData.id || Math.random().toString(36).substr(2, 9),
      });
    }
  };

  const getHistoryIcon = (type: StockHistoryEntry['type']) => {
    switch (type) {
      case 'addition': return <ArrowUp size={12} className="text-emerald-500" />;
      case 'deduction': return <ArrowDown size={12} className="text-rose-500" />;
      case 'adjustment': return <RefreshCw size={12} className="text-amber-500" />;
    }
  };

  const getHistoryColor = (type: StockHistoryEntry['type']) => {
    switch (type) {
      case 'addition': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'deduction': return 'bg-rose-50 text-rose-700 border-rose-100';
      case 'adjustment': return 'bg-amber-50 text-amber-700 border-amber-100';
    }
  };

  const ErrorMessage = ({ message }: { message?: string }) => {
    if (!message) return null;
    return (
      <div className="flex items-center gap-1 mt-1 text-rose-500">
        <AlertCircle size={10} />
        <span className="text-[9px] font-bold uppercase tracking-tight">{message}</span>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50 flex-shrink-0">
          <h3 className="text-xl font-black uppercase flex items-center gap-3 tracking-tighter">
            <div className="p-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-100">
              <Package size={20} />
            </div>
            {item ? 'Asset Maintenance' : 'New Inventory Asset'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-all hover:rotate-90 p-1">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          <form id="item-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            {/* Left Column: Input Fields */}
            <div className="lg:col-span-3 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                    <Tag size={12} /> Product / Service Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className={`w-full border-2 rounded-xl px-4 py-3 focus:border-blue-600 outline-none font-bold transition-all shadow-sm ${errors.name ? 'border-rose-300 bg-rose-50' : ''}`}
                    placeholder="e.g., Logitech MX Master 3S"
                  />
                  <ErrorMessage message={errors.name} />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                    <Hash size={12} /> Item Code
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={e => setFormData({ ...formData, code: e.target.value })}
                    className={`w-full border-2 rounded-xl px-4 py-3 focus:border-blue-600 outline-none font-bold uppercase ${errors.code ? 'border-rose-300 bg-rose-50' : ''}`}
                    placeholder="SKU-001"
                  />
                  <ErrorMessage message={errors.code} />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                    <ShieldCheck size={12} className="text-blue-500" /> HSN Code
                  </label>
                  <input
                    type="text"
                    value={formData.hsnCode}
                    onChange={e => setFormData({ ...formData, hsnCode: e.target.value })}
                    className="w-full border-2 rounded-xl px-4 py-3 focus:border-blue-600 outline-none font-bold"
                    placeholder="e.g., 8471"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Sale Price (Incl. GST)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">₹</span>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                      className={`w-full border-2 rounded-xl pl-8 pr-4 py-3 focus:border-blue-600 outline-none font-black font-mono text-lg ${errors.price ? 'border-rose-300 bg-rose-50' : ''}`}
                    />
                  </div>
                  <ErrorMessage message={errors.price} />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Current Inventory Stock</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={formData.stock}
                      readOnly
                      className={`flex-1 border-2 rounded-xl px-4 py-3 bg-gray-50 text-gray-400 font-black font-mono text-lg outline-none cursor-not-allowed`}
                    />
                    <select
                      value={formData.unit}
                      onChange={e => setFormData({ ...formData, unit: e.target.value })}
                      className="w-24 border-2 rounded-xl px-2 py-3 bg-white focus:border-blue-600 outline-none font-bold text-sm"
                    >
                      {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  <p className="text-[8px] font-black text-gray-400 uppercase tracking-tighter mt-1">Managed via Stock Movement Ledger</p>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                    <Percent size={12} /> GST Rate (%)
                  </label>
                  <select
                    value={formData.gstRate}
                    onChange={e => setFormData({ ...formData, gstRate: parseInt(e.target.value) })}
                    className="w-full border-2 rounded-xl px-4 py-3 bg-white focus:border-blue-600 outline-none font-bold"
                  >
                    {[0, 5, 12, 18, 28].map(r => <option key={r} value={r}>{r}%</option>)}
                  </select>
                  <ErrorMessage message={errors.gstRate} />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Purchase Price (Net)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">₹</span>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.purchasePrice}
                      onChange={e => setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) || 0 })}
                      className={`w-full border-2 rounded-xl pl-8 pr-4 py-3 focus:border-blue-600 outline-none font-bold font-mono text-gray-600 ${errors.purchasePrice ? 'border-rose-300 bg-rose-50' : ''}`}
                    />
                  </div>
                  <ErrorMessage message={errors.purchasePrice} />
                </div>
              </div>
            </div>

            {/* Right Column: Stock History Ledger */}
            <div className="lg:col-span-2 flex flex-col min-h-[400px]">
              <div className="flex items-center justify-between mb-4 flex-shrink-0">
                <h4 className="text-[11px] font-black uppercase text-gray-400 tracking-[0.2em] flex items-center gap-2">
                  <History size={14} className="text-blue-500" /> Stock Movement Ledger
                </h4>
                <div className="h-1 flex-1 mx-4 bg-gray-100 rounded-full"></div>
              </div>

              {/* Manual Adjustment Tool */}
              <div className="bg-white border-2 border-blue-100 rounded-2xl p-4 mb-6 shadow-sm">
                <p className="text-[9px] font-black uppercase text-blue-600 tracking-widest mb-3 flex items-center gap-1.5">
                   Quick Stock Adjustment
                </p>
                <div className="space-y-3">
                  <div className="flex gap-2 p-1 bg-gray-50 rounded-xl border">
                    <button
                      type="button"
                      onClick={() => setAdjType('addition')}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${adjType === 'addition' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      <Plus size={12} /> Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjType('deduction')}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${adjType === 'deduction' ? 'bg-rose-600 text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      <Minus size={12} /> Deduct
                    </button>
                  </div>
                  
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <input
                        type="number"
                        min="1"
                        value={adjQty || ''}
                        onChange={(e) => setAdjQty(parseInt(e.target.value) || 0)}
                        placeholder="Qty"
                        className="w-full border-2 rounded-xl px-3 py-2 text-sm font-black font-mono focus:border-blue-600 outline-none"
                      />
                    </div>
                    <div className="flex-[2]">
                      <input
                        type="text"
                        value={adjReason}
                        onChange={(e) => setAdjReason(e.target.value)}
                        placeholder="Reason (e.g., Damaged)"
                        className="w-full border-2 rounded-xl px-3 py-2 text-sm font-bold focus:border-blue-600 outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleConfirmAdjustment}
                      className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-100"
                    >
                      <Check size={18} />
                    </button>
                  </div>
                  {adjError && (
                    <p className="text-[8px] font-black text-rose-500 uppercase tracking-tighter flex items-center gap-1">
                      <AlertCircle size={10} /> {adjError}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex-1 bg-gray-50/50 rounded-2xl border-2 border-dashed border-gray-200 p-4 overflow-y-auto space-y-3">
                {formData.stockHistory && formData.stockHistory.length > 0 ? (
                  formData.stockHistory.map((entry) => (
                    <div key={entry.id} className="bg-white p-3 rounded-xl border shadow-sm group hover:border-blue-200 transition-all">
                      <div className="flex justify-between items-start mb-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border flex items-center gap-1.5 ${getHistoryColor(entry.type)}`}>
                          {getHistoryIcon(entry.type)}
                          {entry.type}
                        </span>
                        <span className="text-[10px] font-mono text-gray-400">
                          {new Date(entry.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-gray-800 flex items-center gap-1 group-hover:text-blue-600 transition-colors">
                            {entry.reference}
                            <ExternalLink size={10} className="opacity-0 group-hover:opacity-30" />
                          </span>
                          <span className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">
                            {entry.prevStock} → {entry.newStock} {formData.unit}
                          </span>
                        </div>
                        <div className={`text-sm font-black font-mono ${entry.type === 'deduction' ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {entry.type === 'deduction' ? '-' : '+'}{entry.quantity}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-30">
                    <RefreshCw size={32} className="mb-3 animate-reverse-spin" />
                    <p className="text-[10px] font-black uppercase tracking-widest">No Movement History</p>
                    <p className="text-[8px] mt-1">Transactions will appear here automatically.</p>
                  </div>
                )}
              </div>
            </div>
          </form>
        </div>

        <div className="p-6 border-t flex gap-4 bg-gray-50 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-6 py-4 rounded-2xl font-black uppercase text-xs tracking-widest border-2 hover:bg-white transition-all active:scale-95"
          >
            Cancel
          </button>
          <button
            form="item-form"
            type="submit"
            className="flex-[2] bg-blue-600 text-white px-6 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-200 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <Save size={18} /> Update Ledger & Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default ItemModal;
