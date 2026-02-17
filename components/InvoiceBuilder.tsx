
import React, { useState } from 'react';
import { 
  Trash2, 
  X, 
  Wand2,
  Receipt,
  Loader2,
  ChevronDown,
  Truck
} from 'lucide-react';
import { Item, Party, Invoice, InvoiceItem, BusinessProfile } from '../types';
import { parseSmartBillingText } from '../services/geminiService';

interface InvoiceBuilderProps {
  items: Item[];
  parties: Party[];
  business: BusinessProfile;
  onSave: (invoice: Invoice, shouldPrint?: boolean) => void;
  onPreview: (invoice: Invoice) => void;
  onCancel: () => void;
}

const InvoiceBuilder: React.FC<InvoiceBuilderProps> = ({ items, parties, business, onSave, onPreview, onCancel }) => {
  const [selectedParty, setSelectedParty] = useState<string>('');
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  });
  const [smartInput, setSmartInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [ewayBillNumber, setEwayBillNumber] = useState<string>('');

  const calculateItemComponents = (inclusivePrice: number, quantity: number, gstRate: number) => {
    const totalInclusive = inclusivePrice * quantity;
    const taxableValueTotal = totalInclusive / (1 + (gstRate / 100));
    const taxTotal = totalInclusive - taxableValueTotal;
    const unitTaxableValue = taxableValueTotal / quantity;
    
    return {
      unitPrice: unitTaxableValue,
      tax: taxTotal,
      cgst: taxTotal / 2,
      sgst: taxTotal / 2,
      total: totalInclusive
    };
  };

  const handleSmartAdd = async () => {
    if (!smartInput.trim()) return;
    setIsProcessing(true);
    try {
      const result = await parseSmartBillingText(smartInput, items, parties);
      if (result) {
        if (result.partyId) setSelectedParty(result.partyId);
        if (result.items && Array.isArray(result.items)) {
          const newItems = result.items.map((sItem: any) => {
            const baseItem = items.find(i => i.id === sItem.itemId);
            if (!baseItem) return null;
            const qty = sItem.quantity || 1;
            const components = calculateItemComponents(sItem.price || baseItem.price, qty, baseItem.gstRate);
            return {
              itemId: baseItem.id,
              name: baseItem.name,
              quantity: qty,
              price: components.unitPrice,
              tax: components.tax,
              cgst: components.cgst,
              sgst: components.sgst,
              total: components.total,
              hsnCode: baseItem.hsnCode,
            };
          }).filter(Boolean) as InvoiceItem[];
          if (newItems.length > 0) setInvoiceItems(prev => [...prev, ...newItems]);
        }
        setSmartInput('');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const addItem = (itemId: string) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return;
    const components = calculateItemComponents(item.price, 1, item.gstRate);
    setInvoiceItems(prev => [...prev, {
      itemId: item.id,
      name: item.name,
      quantity: 1,
      price: components.unitPrice,
      tax: components.tax,
      cgst: components.cgst,
      sgst: components.sgst,
      total: components.total,
      hsnCode: item.hsnCode,
    }]);
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...invoiceItems];
    if (field === 'quantity') {
      const quantity = Math.max(0, parseInt(value) || 0);
      const item = items.find(i => i.id === newItems[index].itemId);
      if (!item) return;
      const components = calculateItemComponents(item.price, quantity, item.gstRate);
      newItems[index] = { ...newItems[index], quantity, ...components };
    } else {
      newItems[index] = { ...newItems[index], [field]: value };
    }
    setInvoiceItems(newItems);
  };

  const removeItem = (index: number) => {
    setInvoiceItems(prev => prev.filter((_, i) => i !== index));
  };

  const totalAmount = invoiceItems.reduce((sum, item) => sum + item.total, 0);
  const totalTaxAmount = invoiceItems.reduce((sum, item) => sum + item.tax, 0);

  const handleSave = (shouldPrint = false) => {
    if (!selectedParty || invoiceItems.length === 0) {
      alert("Select customer and items.");
      return;
    }
    const party = parties.find(p => p.id === selectedParty);
    const inv: Invoice = {
      id: Math.random().toString(36).substr(2, 9),
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      date, dueDate,
      partyId: selectedParty,
      partyName: party?.name || '',
      partyGstin: party?.gstin,
      items: invoiceItems,
      totalAmount,
      paidAmount: totalAmount,
      status: 'paid',
      ewayBillNumber: ewayBillNumber.trim() || undefined
    };
    onSave(inv, shouldPrint);
  };

  return (
    <div className="bg-white rounded-none sm:rounded-2xl border shadow-2xl flex flex-col h-full sm:h-[90vh] max-w-6xl mx-auto overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b flex justify-between items-center bg-gray-50 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-600 rounded-lg sm:rounded-xl flex items-center justify-center">
            <Receipt size={18} className="text-white" />
          </div>
          <div>
            <h3 className="text-sm sm:text-lg font-black tracking-tighter uppercase leading-none">Compliant Invoice</h3>
            <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest mt-1">GST & Tax Ready</p>
          </div>
        </div>
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 p-2 transition-transform active:scale-90">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {/* Smart AI Input Bar */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 p-4 rounded-2xl shadow-lg flex flex-col gap-3">
          <label className="text-[9px] font-black text-blue-100 uppercase tracking-widest">AI Magic Entry (Items + Customer)</label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. '3 Mouse to Acme Solutions'"
              value={smartInput}
              onChange={(e) => setSmartInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSmartAdd()}
              className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white placeholder:text-white/40 outline-none text-sm font-medium focus:bg-white/20 transition-all"
            />
            <button onClick={handleSmartAdd} disabled={isProcessing} className="bg-white text-blue-700 px-4 rounded-xl active:scale-95 transition-all flex items-center justify-center min-w-[50px]">
              {isProcessing ? <Loader2 size={20} className="animate-spin" /> : <Wand2 size={20} />}
            </button>
          </div>
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest px-1">Customer Selection</label>
            <select
              value={selectedParty}
              onChange={(e) => setSelectedParty(e.target.value)}
              className="w-full border-2 rounded-xl px-4 py-3 font-bold text-sm outline-none focus:border-blue-600 appearance-none bg-white shadow-sm"
            >
              <option value="">Select a customer...</option>
              {parties.map(p => <option key={p.id} value={p.id}>{p.name} ({p.type})</option>)}
            </select>
          </div>
          <div className="flex gap-3">
            <div className="flex-1 space-y-1.5">
               <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest px-1">Bill Date</label>
               <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full border-2 rounded-xl px-4 py-3 font-bold text-sm outline-none focus:border-blue-600 bg-white" />
            </div>
            <div className="flex-1 space-y-1.5">
               <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest px-1 text-red-400">Due Date</label>
               <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full border-2 rounded-xl px-4 py-3 font-bold text-sm outline-none focus:border-blue-600 bg-white" />
            </div>
          </div>
          
          {/* E-Way Bill Field */}
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest px-1 flex items-center gap-1.5">
              <Truck size={12} className="text-blue-500" /> NIC e-Way Bill Number (Transit Compliance)
            </label>
            <input 
              type="text" 
              maxLength={12}
              value={ewayBillNumber} 
              onChange={e => setEwayBillNumber(e.target.value.replace(/\D/g, ''))} 
              placeholder="Enter 12-digit E-Way Bill Number"
              className="w-full border-2 rounded-xl px-4 py-3 font-bold text-sm outline-none focus:border-blue-600 bg-white shadow-sm" 
            />
          </div>
        </div>

        {/* Manual Add Trigger */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
           <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400">Invoice Items Breakdown</h4>
           <div className="relative group">
              <button className="bg-blue-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-blue-700 transition-all shadow-md active:scale-95">
                + Select Product <ChevronDown size={14} />
              </button>
              <div className="hidden group-hover:block absolute right-0 top-full mt-2 bg-white border-2 shadow-2xl rounded-2xl w-72 max-h-64 overflow-y-auto z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                {items.length > 0 ? items.map(i => (
                  <button key={i.id} onClick={() => addItem(i.id)} className="w-full text-left p-4 hover:bg-blue-50 border-b last:border-0 flex flex-col gap-1 transition-colors">
                    <div className="flex justify-between items-center">
                      <span className="font-black text-xs uppercase text-gray-800">{i.name}</span>
                      <span className="font-black text-blue-600 text-xs font-mono">₹{i.price}</span>
                    </div>
                    <span className="text-[9px] font-bold text-gray-400 uppercase">Stock: {i.stock} {i.unit} | GST: {i.gstRate}%</span>
                  </button>
                )) : (
                  <div className="p-8 text-center text-gray-300 font-black text-[10px] uppercase">No items found</div>
                )}
              </div>
           </div>
        </div>

        {/* Detailed Items List */}
        <div className="space-y-4">
          {invoiceItems.map((item, idx) => {
            const baseItem = items.find(i => i.id === item.itemId);
            const gstRate = baseItem?.gstRate || 0;
            return (
              <div key={idx} className="bg-white border-2 rounded-2xl p-4 shadow-sm hover:border-blue-100 transition-all group overflow-hidden relative">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <p className="font-black text-xs uppercase text-gray-900 tracking-tight">{item.name}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest">HSN: {item.hsnCode || '---'}</p>
                      <div className="flex items-center gap-1">
                        <Truck size={10} className="text-gray-300" />
                        <input 
                          type="text"
                          placeholder="Item E-Way No."
                          value={item.ewayBillNumber || ''}
                          onChange={e => updateItem(idx, 'ewayBillNumber', e.target.value)}
                          className="text-[9px] font-bold outline-none border-b border-transparent focus:border-blue-200 bg-transparent placeholder:text-gray-300"
                        />
                      </div>
                    </div>
                  </div>
                  <button onClick={() => removeItem(idx)} className="text-gray-300 hover:text-red-500 p-1.5 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-end">
                  {/* Qty & Taxable Price */}
                  <div className="space-y-1.5">
                    <label className="text-[8px] font-black uppercase text-gray-400 tracking-tighter">Qty & Base Rate</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={e => updateItem(idx, 'quantity', e.target.value)}
                        className="w-16 border-2 rounded-lg px-2 py-1.5 text-xs font-black text-center focus:border-blue-600 outline-none"
                      />
                      <span className="text-[10px] font-bold text-gray-400">@ ₹{item.price.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* GST Breakdown */}
                  <div className="flex flex-col gap-1 sm:col-span-2 bg-gray-50/50 p-2 rounded-xl border border-gray-100">
                    <div className="flex justify-between items-center text-[9px] font-bold text-gray-500">
                      <span>CGST ({gstRate/2}%)</span>
                      <span className="font-mono text-gray-700">₹{item.cgst.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-[9px] font-bold text-gray-500">
                      <span>SGST ({gstRate/2}%)</span>
                      <span className="font-mono text-gray-700">₹{item.sgst.toFixed(2)}</span>
                    </div>
                    <div className="pt-1 mt-1 border-t border-gray-200 flex justify-between items-center text-[9px] font-black text-blue-600 uppercase">
                      <span>Total Tax</span>
                      <span>₹{item.tax.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Item Total */}
                  <div className="text-right">
                    <label className="text-[8px] font-black uppercase text-gray-400 tracking-tighter block mb-1">Item Total</label>
                    <p className="font-black font-mono text-base text-gray-900 leading-none">₹{item.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                  </div>
                </div>
              </div>
            );
          })}
          
          {invoiceItems.length === 0 && (
            <div className="py-16 text-center text-[10px] font-black uppercase text-gray-300 tracking-[0.2em] border-2 border-dashed rounded-3xl bg-gray-50/30 flex flex-col items-center gap-4">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-200">
                <Receipt size={24} />
              </div>
              Begin by adding items or using the AI Magic bar
            </div>
          )}
        </div>
      </div>

      {/* Footer / Summary */}
      <div className="p-4 sm:p-8 bg-white border-t flex flex-col sm:flex-row justify-between items-center gap-6 sm:gap-12 flex-shrink-0 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)]">
        <div className="grid grid-cols-2 sm:grid-cols-1 gap-6 w-full sm:w-auto">
          <div className="text-left sm:text-right">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Tax</p>
            <p className="text-lg font-black text-blue-600 font-mono tracking-tighter leading-none">₹{totalTaxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Grand Total</p>
            <p className="text-3xl sm:text-4xl font-black text-gray-900 font-mono tracking-tighter leading-none">₹{totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
          </div>
        </div>
        
        <div className="flex gap-3 w-full sm:w-auto">
          <button 
            onClick={() => handleSave(false)} 
            disabled={invoiceItems.length === 0 || !selectedParty}
            className="flex-1 sm:flex-none bg-gray-900 text-white px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-black transition-all active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
          >
            Save Invoice
          </button>
          <button 
            onClick={() => handleSave(true)} 
            disabled={invoiceItems.length === 0 || !selectedParty}
            className="flex-1 sm:flex-none bg-blue-600 text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
          >
            Save & Print
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceBuilder;
