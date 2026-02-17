
import React from 'react';
import { Save, Building2, CreditCard, MapPin, Globe } from 'lucide-react';
import { BusinessProfile } from '../types';

interface SettingsProps {
  profile: BusinessProfile;
  onSave: (profile: BusinessProfile) => void;
}

const Settings: React.FC<SettingsProps> = ({ profile, onSave }) => {
  const [localProfile, setLocalProfile] = React.useState(profile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(localProfile);
    alert("Business Profile Updated Successfully!");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-6 border-b bg-gray-50 flex justify-between items-center">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Building2 className="text-blue-600" /> Business Settings
          </h3>
          <button 
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
          >
            <Save size={18} /> Save Changes
          </button>
        </div>
        
        <form className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h4 className="text-sm font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
              <Building2 size={14} /> Basic Info
            </h4>
            <div>
              <label className="text-xs font-bold text-gray-500 mb-1 block">Business Name</label>
              <input 
                type="text" 
                value={localProfile.name}
                onChange={e => setLocalProfile({...localProfile, name: e.target.value})}
                className="w-full border rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 mb-1 block">GST Number (GSTIN)</label>
              <input 
                type="text" 
                value={localProfile.gstin}
                onChange={e => setLocalProfile({...localProfile, gstin: e.target.value})}
                className="w-full border rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none uppercase"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
              <MapPin size={14} /> Location & Contact
            </h4>
            <div>
              <label className="text-xs font-bold text-gray-500 mb-1 block">Full Address</label>
              <textarea 
                rows={3}
                value={localProfile.address}
                onChange={e => setLocalProfile({...localProfile, address: e.target.value})}
                className="w-full border rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-4 md:col-span-2 pt-6 border-t">
            <h4 className="text-sm font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
              <CreditCard size={14} /> Bank Details (For Invoice Printing)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-500 mb-1 block">Bank Name</label>
                <input 
                  type="text" 
                  value={localProfile.bankName}
                  onChange={e => setLocalProfile({...localProfile, bankName: e.target.value})}
                  className="w-full border rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 mb-1 block">Account Number</label>
                <input 
                  type="text" 
                  value={localProfile.accountNumber}
                  onChange={e => setLocalProfile({...localProfile, accountNumber: e.target.value})}
                  className="w-full border rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 mb-1 block">IFSC Code</label>
                <input 
                  type="text" 
                  value={localProfile.ifsc}
                  onChange={e => setLocalProfile({...localProfile, ifsc: e.target.value})}
                  className="w-full border rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
