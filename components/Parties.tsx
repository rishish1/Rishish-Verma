
import React, { useState } from 'react';
import { 
  Search, 
  Users, 
  UserPlus, 
  Phone, 
  ArrowUpRight, 
  ArrowDownLeft, 
  MoreVertical,
  Filter,
  ExternalLink,
  Edit3,
  Trash2,
  Mail
} from 'lucide-react';
import { Party } from '../types';

interface PartiesProps {
  parties: Party[];
  onAddParty: () => void;
  onEditParty: (party: Party) => void;
}

const Parties: React.FC<PartiesProps> = ({ parties, onAddParty, onEditParty }) => {
  const [filter, setFilter] = useState<'all' | 'customer' | 'vendor'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredParties = parties.filter(p => {
    const matchesFilter = filter === 'all' || p.type === filter;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         p.phone.includes(searchTerm) || 
                         (p.gstin && p.gstin.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const totalReceivable = parties.filter(p => p.type === 'customer' && p.balance > 0).reduce((s, p) => s + p.balance, 0);
  const totalPayable = parties.filter(p => p.type === 'vendor' && p.balance < 0).reduce((s, p) => s + Math.abs(p.balance), 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 px-2 sm:px-0">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-2xl border shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between group hover:border-blue-200 transition-all gap-2">
          <div>
            <p className="text-[8px] sm:text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">To Receive</p>
            <h4 className="text-sm sm:text-2xl font-black text-emerald-600 font-mono leading-none">₹{totalReceivable.toLocaleString()}</h4>
          </div>
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-110 transition-transform">
            <ArrowUpRight size={18} />
          </div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-2xl border shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between group hover:border-blue-200 transition-all gap-2">
          <div>
            <p className="text-[8px] sm:text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">To Pay</p>
            <h4 className="text-sm sm:text-2xl font-black text-rose-600 font-mono leading-none">₹{totalPayable.toLocaleString()}</h4>
          </div>
          <div className="p-2 bg-rose-50 text-rose-600 rounded-xl group-hover:scale-110 transition-transform">
            <ArrowDownLeft size={18} />
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex gap-2 p-1 bg-gray-100 rounded-xl w-full sm:w-auto">
          {(['all', 'customer', 'vendor'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all ${
                filter === t ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t}s
            </button>
          ))}
        </div>
        <button 
          onClick={onAddParty}
          className="w-full sm:w-auto bg-blue-600 text-white px-6 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 hover:bg-blue-700 shadow-xl shadow-blue-100 active:scale-95 transition-all"
        >
          <UserPlus size={16} /> Add Party
        </button>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center justify-between bg-gray-50/50">
          <div className="relative flex-1 w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name, phone..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border-2 rounded-xl focus:border-blue-600 outline-none bg-white transition-all font-bold text-sm"
            />
          </div>
        </div>

        {/* Desktop View Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-400 uppercase text-[10px] font-black tracking-[0.2em] border-b">
              <tr>
                <th className="px-6 py-4 text-left">Party Details</th>
                <th className="px-6 py-4 text-left">Contact Info</th>
                <th className="px-6 py-4 text-left">Tax Identity</th>
                <th className="px-6 py-4 text-right">Balance</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredParties.map((party) => (
                <tr key={party.id} className="hover:bg-gray-50/80 transition-all group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shadow-sm ${
                        party.type === 'customer' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                      }`}>
                        {party.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-black uppercase text-gray-900">{party.name}</p>
                        <p className={`text-[9px] font-black uppercase tracking-widest ${
                          party.type === 'customer' ? 'text-emerald-500' : 'text-indigo-500'
                        }`}>{party.type}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1 text-gray-500 font-bold">
                      <span className="flex items-center gap-1.5"><Phone size={12} className="text-gray-300" /> {party.phone}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {party.gstin ? (
                      <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-[10px] font-black tracking-widest border">{party.gstin}</span>
                    ) : (
                      <span className="text-gray-300 text-[10px] font-black uppercase">Unregistered</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <p className={`text-sm font-black font-mono ${
                      party.balance > 0 ? 'text-emerald-600' : party.balance < 0 ? 'text-rose-600' : 'text-gray-400'
                    }`}>
                      ₹{Math.abs(party.balance).toLocaleString()}
                      <span className="text-[9px] ml-1 uppercase">{party.balance >= 0 ? 'To Get' : 'To Pay'}</span>
                    </p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => onEditParty(party)} className="p-2 text-gray-400 hover:text-blue-600"><Edit3 size={18} /></button>
                      <button className="p-2 text-gray-300 hover:text-rose-600"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile View Cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {filteredParties.map((party) => (
            <div key={party.id} className="p-4 flex flex-col gap-3 hover:bg-gray-50 transition-colors">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shadow-sm ${
                    party.type === 'customer' ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'
                  }`}>
                    {party.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-black uppercase text-sm text-gray-900 leading-tight">{party.name}</p>
                    <p className={`text-[9px] font-black uppercase tracking-widest mt-0.5 ${
                      party.type === 'customer' ? 'text-emerald-500' : 'text-indigo-500'
                    }`}>{party.type}</p>
                  </div>
                </div>
                <div className="text-right">
                   <p className={`text-xs font-black font-mono leading-tight ${
                      party.balance > 0 ? 'text-emerald-600' : party.balance < 0 ? 'text-rose-600' : 'text-gray-400'
                    }`}>
                      ₹{Math.abs(party.balance).toLocaleString()}
                    </p>
                    <p className="text-[9px] font-black uppercase text-gray-400 mt-1">{party.balance >= 0 ? 'Receivable' : 'Payable'}</p>
                </div>
              </div>
              
              <div className="flex justify-between items-center bg-gray-50/50 p-2 rounded-xl border border-gray-100">
                <div className="flex gap-4">
                  <a href={`tel:${party.phone}`} className="flex items-center gap-1.5 text-blue-600 font-bold text-xs active:scale-95 transition-transform">
                    <Phone size={14} /> Call
                  </a>
                  {party.email && (
                    <a href={`mailto:${party.email}`} className="flex items-center gap-1.5 text-gray-600 font-bold text-xs active:scale-95 transition-transform">
                      <Mail size={14} /> Email
                    </a>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => onEditParty(party)} className="p-2 text-gray-400 bg-white rounded-lg border shadow-sm active:scale-95"><Edit3 size={14} /></button>
                  <button className="p-2 text-rose-400 bg-white rounded-lg border shadow-sm active:scale-95"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {filteredParties.length === 0 && (
          <div className="px-6 py-20 text-center opacity-30">
            <Users className="mx-auto mb-4 text-gray-400" size={48} />
            <p className="font-black uppercase tracking-widest text-xs">No matching parties</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Parties;
