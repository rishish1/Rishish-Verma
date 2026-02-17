
import React, { useState } from 'react';
import { 
  X, 
  Save, 
  UserPlus, 
  Phone, 
  Mail, 
  MapPin, 
  ShieldCheck, 
  AlertCircle,
  Briefcase,
  Wallet
} from 'lucide-react';
import { Party } from '../types';

interface PartyModalProps {
  party?: Party;
  onSave: (party: Party) => void;
  onClose: () => void;
}

const PartyModal: React.FC<PartyModalProps> = ({ party, onSave, onClose }) => {
  const [formData, setFormData] = useState<Partial<Party>>(
    party || {
      name: '',
      phone: '',
      email: '',
      address: '',
      type: 'customer',
      balance: 0,
      gstin: ''
    }
  );

  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      setError("Please enter the legal name of the party.");
      return;
    }
    if (!formData.phone?.trim()) {
      setError("Contact phone number is required.");
      return;
    }

    onSave({
      ...formData as Party,
      id: formData.id || Math.random().toString(36).substr(2, 9),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50">
          <h3 className="text-xl font-black uppercase flex items-center gap-3 tracking-tighter">
            <div className="p-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-100">
              <UserPlus size={20} />
            </div>
            {party ? 'Update Account' : 'Register New Party'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-all hover:rotate-90 p-1">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="bg-rose-50 border-2 border-rose-100 p-4 rounded-xl flex items-center gap-3 text-rose-700 font-bold text-xs uppercase tracking-tight">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                Legal Entity Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full border-2 rounded-xl px-4 py-3 focus:border-blue-600 outline-none font-bold transition-all shadow-sm"
                placeholder="e.g., Global Logistics Pvt Ltd"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                <Briefcase size={12} /> Account Category
              </label>
              <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                {(['customer', 'vendor'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setFormData({ ...formData, type: t })}
                    className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                      formData.type === t ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                <Phone size={12} /> Contact Number
              </label>
              <input
                type="text"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                className="w-full border-2 rounded-xl px-4 py-3 focus:border-blue-600 outline-none font-bold"
                placeholder="+91 00000 00000"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                <Mail size={12} /> Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                className="w-full border-2 rounded-xl px-4 py-3 focus:border-blue-600 outline-none font-bold"
                placeholder="billing@company.com"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                <ShieldCheck size={12} /> GSTIN (Optional)
              </label>
              <input
                type="text"
                value={formData.gstin}
                onChange={e => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                className="w-full border-2 rounded-xl px-4 py-3 focus:border-blue-600 outline-none font-bold uppercase"
                placeholder="29ABCDE1234F1Z5"
              />
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                <MapPin size={12} /> Billing Address
              </label>
              <textarea
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
                className="w-full border-2 rounded-xl px-4 py-3 focus:border-blue-600 outline-none font-bold"
                rows={3}
                placeholder="Registered office address..."
              />
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                <Wallet size={12} /> Opening Balance
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">₹</span>
                <input
                  type="number"
                  value={formData.balance}
                  onChange={e => setFormData({ ...formData, balance: parseFloat(e.target.value) || 0 })}
                  className="w-full border-2 rounded-xl pl-8 pr-4 py-3 focus:border-blue-600 outline-none font-black font-mono"
                  placeholder="0.00"
                />
              </div>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter mt-1">Positive for Customer Receivable, Negative for Vendor Payable.</p>
            </div>
          </div>

          <div className="pt-6 border-t flex gap-4 bg-gray-50 -mx-8 -mb-8 p-8">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-4 rounded-2xl font-black uppercase text-xs tracking-widest border-2 hover:bg-white transition-all active:scale-95"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-[2] bg-blue-600 text-white px-6 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-200 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Save size={18} /> Save Party Info
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PartyModal;
