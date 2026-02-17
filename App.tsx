
import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  ExternalLink,
  ChevronRight,
  Receipt,
  Printer,
  Eye,
  Zap,
  Edit3,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  FileDigit,
  RefreshCw,
  MoreVertical,
  Ban
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';
import Dashboard from './components/Dashboard';
import InvoiceBuilder from './components/InvoiceBuilder';
import PrintableInvoice from './components/PrintableInvoice';
import PreviewModal from './components/PreviewModal';
import ItemModal from './components/ItemModal';
import Parties from './components/Parties';
import PartyModal from './components/PartyModal';
import Settings from './components/Settings';
import Reports from './components/Reports';
import { 
  AppTab, 
  Invoice, 
  Item, 
  Party, 
  BusinessProfile,
  StockHistoryEntry
} from './types';
import { 
  INITIAL_ITEMS, 
  INITIAL_PARTIES, 
  DEFAULT_BUSINESS,
  NAV_ITEMS
} from './constants';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [items, setItems] = useState<Item[]>(INITIAL_ITEMS);
  const [parties, setParties] = useState<Party[]>(INITIAL_PARTIES);
  const [business, setBusiness] = useState<BusinessProfile>(() => {
    const saved = localStorage.getItem('sb_business');
    return saved ? JSON.parse(saved) : DEFAULT_BUSINESS;
  });
  
  const [showInvoiceBuilder, setShowInvoiceBuilder] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showPartyModal, setShowPartyModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | undefined>();
  const [editingParty, setEditingParty] = useState<Party | undefined>();
  const [searchTerm, setSearchTerm] = useState('');
  const [invoiceToPrint, setInvoiceToPrint] = useState<Invoice | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [generatingEInvoiceId, setGeneratingEInvoiceId] = useState<string | null>(null);

  useEffect(() => {
    const savedInvoices = localStorage.getItem('sb_invoices');
    if (savedInvoices) setInvoices(JSON.parse(savedInvoices));
    const savedItems = localStorage.getItem('sb_items');
    if (savedItems) setItems(JSON.parse(savedItems));
    const savedParties = localStorage.getItem('sb_parties');
    if (savedParties) setParties(JSON.parse(savedParties));
  }, []);

  useEffect(() => {
    localStorage.setItem('sb_invoices', JSON.stringify(invoices));
    localStorage.setItem('sb_items', JSON.stringify(items));
    localStorage.setItem('sb_parties', JSON.stringify(parties));
    localStorage.setItem('sb_business', JSON.stringify(business));
  }, [invoices, items, parties, business]);

  useEffect(() => {
    if (invoiceToPrint) {
      const timer = setTimeout(() => {
        window.print();
        setInvoiceToPrint(null);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [invoiceToPrint]);

  const handleSaveInvoice = (newInvoice: Invoice, shouldPrint = false) => {
    const invoiceWithStatus: Invoice = { ...newInvoice, einvoiceStatus: 'pending' };
    setInvoices([invoiceWithStatus, ...invoices]);
    setItems(prev => prev.map(item => {
      const soldItem = newInvoice.items.find(i => i.itemId === item.id);
      if (soldItem) {
        const historyEntry: StockHistoryEntry = {
          id: Math.random().toString(36).substr(2, 9),
          date: newInvoice.date,
          type: 'deduction',
          quantity: soldItem.quantity,
          reference: `Invoice #${newInvoice.invoiceNumber}`,
          prevStock: item.stock,
          newStock: item.stock - soldItem.quantity
        };
        return { 
          ...item, 
          stock: item.stock - soldItem.quantity,
          stockHistory: [historyEntry, ...(item.stockHistory || [])]
        };
      }
      return item;
    }));
    setParties(prev => prev.map(p => {
      if (p.id === newInvoice.partyId) {
        const remaining = newInvoice.totalAmount - newInvoice.paidAmount;
        return { ...p, balance: p.balance + remaining };
      }
      return p;
    }));
    setShowInvoiceBuilder(false);
    if (shouldPrint) setInvoiceToPrint(invoiceWithStatus);
  };

  const generateEInvoice = async (invoiceId: string) => {
    const inv = invoices.find(i => i.id === invoiceId);
    if (!inv) return;

    if (!business.gstin) {
      alert("Registration Error: Please update your Business GSTIN in Settings before generating e-invoices.");
      return;
    }

    setGeneratingEInvoiceId(invoiceId);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      setInvoices(prev => prev.map(inv => {
        if (inv.id === invoiceId) {
          return {
            ...inv,
            einvoiceStatus: 'generated',
            irn: Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('').toUpperCase(),
            ackNo: Math.floor(100000000000000 + Math.random() * 900000000000000).toString(),
            ackDate: new Date().toISOString()
          };
        }
        return inv;
      }));
    } catch (err) {
      console.error("E-Invoice API Failure:", err);
      setInvoices(prev => prev.map(inv => inv.id === invoiceId ? { ...inv, einvoiceStatus: 'failed' } : inv));
    } finally {
      setGeneratingEInvoiceId(null);
    }
  };

  const bulkGenerateEInvoice = async () => {
    const pendingInvoices = invoices.filter(inv => inv.einvoiceStatus === 'pending' || inv.einvoiceStatus === 'failed');
    if (pendingInvoices.length === 0) {
      alert("Operational Log: No pending or failed transactions detected for synchronization.");
      return;
    }
    
    if (confirm(`Authorize API synchronization for ${pendingInvoices.length} transactions?`)) {
      for (const inv of pendingInvoices) {
        await generateEInvoice(inv.id);
      }
    }
  };

  const handleSaveItem = (item: Item) => {
    setItems(prev => {
      const existingItem = prev.find(i => i.id === item.id);
      if (existingItem) {
        return prev.map(i => i.id === item.id ? item : i);
      } else {
        return [item, ...prev];
      }
    });
    setShowItemModal(false);
    setEditingItem(undefined);
  };

  const handleSaveParty = (party: Party) => {
    setParties(prev => {
      const existing = prev.find(p => p.id === party.id);
      if (existing) {
        return prev.map(p => p.id === party.id ? party : p);
      } else {
        return [party, ...prev];
      }
    });
    setShowPartyModal(false);
    setEditingParty(undefined);
  };

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.DASHBOARD:
        return (
          <Dashboard 
            invoices={invoices} 
            items={items} 
            parties={parties} 
            onPrintInvoice={setInvoiceToPrint}
            onPreviewInvoice={setPreviewInvoice}
          />
        );
      
      case AppTab.SETTINGS:
        return <Settings profile={business} onSave={setBusiness} />;

      case AppTab.PARTIES:
        return (
          <Parties 
            parties={parties} 
            onAddParty={() => setShowPartyModal(true)} 
            onEditParty={(p) => {
              setEditingParty(p);
              setShowPartyModal(true);
            }} 
          />
        );

      case AppTab.REPORTS:
        return (
          <Reports 
            invoices={invoices} 
            items={items} 
            parties={parties} 
          />
        );

      case AppTab.INVOICES:
        return (
          <div className="space-y-6 no-print">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-2 sm:px-0">
              <div>
                <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tighter">Tax Invoices</h2>
                <p className="text-gray-400 font-bold uppercase text-[9px] sm:text-[10px] tracking-widest">Compliance-Verified Records</p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <button 
                  onClick={bulkGenerateEInvoice}
                  className="flex-1 sm:flex-none bg-indigo-50 text-indigo-600 px-3 py-2.5 rounded-xl font-black text-[9px] sm:text-[10px] uppercase tracking-widest hover:bg-indigo-100 flex items-center justify-center gap-2 border border-indigo-100 transition-all active:scale-95 shadow-sm"
                >
                  <RefreshCw size={14} className={invoices.some(i => generatingEInvoiceId === i.id) ? "animate-spin" : ""} /> Sync Batch
                </button>
                <button 
                  onClick={() => setShowInvoiceBuilder(true)}
                  className="flex-1 sm:flex-none bg-blue-600 text-white px-5 py-2.5 rounded-xl font-black uppercase text-[9px] sm:text-[10px] tracking-widest flex items-center justify-center gap-2 hover:bg-blue-700 shadow-xl shadow-blue-100 active:scale-95 transition-all"
                >
                  <Plus size={16} /> New Bill
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border shadow-sm overflow-hidden mx-2 sm:mx-0">
              <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center justify-between bg-gray-50/50">
                <div className="relative flex-1 w-full max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search invoice or customer..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border-2 rounded-xl focus:border-blue-600 outline-none bg-white transition-all font-bold text-sm"
                  />
                </div>
              </div>

              {/* Responsive Invoice List */}
              <div className="overflow-x-auto hidden sm:block">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-400 uppercase text-[10px] font-black tracking-[0.2em] border-b">
                    <tr>
                      <th className="px-6 py-4 text-left">Invoice #</th>
                      <th className="px-6 py-4 text-left">Customer</th>
                      <th className="px-6 py-4 text-left">Date</th>
                      <th className="px-6 py-4 text-right">Amount</th>
                      <th className="px-6 py-4 text-center">e-Invoice</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {invoices.filter(i => i.invoiceNumber.includes(searchTerm) || i.partyName.includes(searchTerm)).map((inv) => (
                      <tr key={inv.id} className="hover:bg-gray-50/80 transition-all group">
                        <td className="px-6 py-4 font-black text-blue-600">#{inv.invoiceNumber}</td>
                        <td className="px-6 py-4 font-bold uppercase">{inv.partyName}</td>
                        <td className="px-6 py-4 text-gray-500 font-bold">{new Date(inv.date).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-right font-black font-mono">₹{inv.totalAmount.toLocaleString()}</td>
                        <td className="px-6 py-4 text-center">
                          {inv.einvoiceStatus === 'generated' ? (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-[8px] font-black uppercase tracking-widest border border-emerald-100">Generated</span>
                          ) : (
                            <span className="px-2 py-0.5 bg-orange-50 text-orange-700 rounded-full text-[8px] font-black uppercase tracking-widest border border-orange-100">Pending</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-1">
                            <button onClick={() => setPreviewInvoice(inv)} className="p-2 text-gray-400 hover:text-blue-600"><Eye size={18} /></button>
                            <button onClick={() => setInvoiceToPrint(inv)} className="p-2 text-gray-400 hover:text-blue-600"><Printer size={18} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="sm:hidden divide-y">
                {invoices.filter(i => i.invoiceNumber.includes(searchTerm) || i.partyName.includes(searchTerm)).map((inv) => (
                  <div key={inv.id} className="p-4 bg-white flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-black text-blue-600">#{inv.invoiceNumber}</p>
                        <p className="font-bold uppercase text-xs mt-0.5">{inv.partyName}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-black font-mono text-sm">₹{inv.totalAmount.toLocaleString()}</p>
                        <p className="text-[10px] text-gray-400 font-bold">{new Date(inv.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                       {inv.einvoiceStatus === 'generated' ? (
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-[8px] font-black uppercase tracking-widest border border-emerald-100">Certified</span>
                      ) : (
                        <span className="px-2 py-0.5 bg-orange-50 text-orange-700 rounded-full text-[8px] font-black uppercase tracking-widest border border-orange-100">Pending</span>
                      )}
                      <div className="flex gap-1">
                        <button onClick={() => setPreviewInvoice(inv)} className="p-2 bg-gray-50 rounded-lg text-gray-600 active:bg-gray-100"><Eye size={16} /></button>
                        <button onClick={() => setInvoiceToPrint(inv)} className="p-2 bg-gray-50 rounded-lg text-gray-600 active:bg-gray-100"><Printer size={16} /></button>
                        <button onClick={() => generateEInvoice(inv.id)} className="p-2 bg-blue-50 rounded-lg text-blue-600 active:bg-blue-100"><Zap size={16} /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case AppTab.ITEMS:
        return (
          <div className="space-y-6 no-print px-2 sm:px-0">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tighter">Inventory</h2>
                <p className="text-[9px] sm:text-[10px] font-black uppercase text-gray-400 tracking-widest mt-1">Live Stock Status</p>
              </div>
              <button 
                onClick={() => {
                  setEditingItem(undefined);
                  setShowItemModal(true);
                }}
                className="bg-blue-600 text-white px-4 py-2.5 rounded-xl font-black uppercase text-[9px] sm:text-[10px] tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-100 active:scale-95"
              >
                <Plus size={16} /> Add Asset
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {items.map(item => (
                <div key={item.id} className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-transparent hover:border-blue-600 shadow-sm transition-all group relative overflow-hidden">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex flex-col gap-1">
                      <div className="bg-gray-100 text-gray-800 px-2.5 py-1 rounded-lg font-black text-[9px] tracking-widest border">{item.code}</div>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-gray-400 uppercase font-black tracking-widest">In Stock</p>
                      <p className={`text-xl sm:text-2xl font-black font-mono ${item.stock < 10 ? 'text-red-500' : 'text-gray-900'}`}>
                        {item.stock} <span className="text-[9px] uppercase font-black opacity-30">{item.unit || 'Pcs'}</span>
                      </p>
                    </div>
                  </div>
                  <h3 className="text-base sm:text-lg font-black uppercase mb-4 text-gray-800 flex justify-between items-center">
                    {item.name}
                    <button onClick={() => { setEditingItem(item); setShowItemModal(true); }} className="sm:opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-blue-600 transition-all">
                      <Edit3 size={16} />
                    </button>
                  </h3>
                  <div className="flex justify-between items-center pt-5 border-t border-gray-100">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Sale Price</span>
                      <span className="text-lg sm:text-xl font-black text-blue-600 font-mono mt-1">₹{item.price.toLocaleString()}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-[10px] text-gray-700">{item.gstRate}% GST</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return <div className="p-20 text-center text-gray-300 font-black uppercase tracking-widest opacity-30">Tab Coming Soon</div>;
    }
  };

  return (
    <div className="flex min-h-screen relative bg-[#f8fafc] pb-20 lg:pb-0">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="flex-1 p-3 sm:p-8 min-h-screen overflow-y-auto no-print">
        <header className="flex justify-between items-center mb-6 sm:mb-10 px-2 sm:px-0">
          <div>
            <h1 className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tighter uppercase leading-none">
              {NAV_ITEMS.find(n => n.id === activeTab)?.label}
            </h1>
            <p className="text-blue-600 font-black uppercase text-[8px] sm:text-[10px] tracking-[0.4em] mt-1.5 sm:mt-2">SmartBill Intelligence</p>
          </div>
          <div className="flex items-center gap-2">
             <button onClick={() => setShowInvoiceBuilder(true)} className="bg-black text-white px-4 py-2.5 rounded-xl font-black text-[9px] sm:text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all">
               Rapid Bill
             </button>
          </div>
        </header>

        {renderContent()}

        {showInvoiceBuilder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 no-print">
            <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-md" onClick={() => setShowInvoiceBuilder(false)} />
            <div className="relative w-full h-full sm:h-auto sm:max-w-6xl z-10 sm:animate-in sm:zoom-in-95 duration-300">
              <InvoiceBuilder 
                items={items} 
                parties={parties} 
                business={business}
                onPreview={setPreviewInvoice}
                onSave={handleSaveInvoice}
                onCancel={() => setShowInvoiceBuilder(false)}
              />
            </div>
          </div>
        )}

        {showItemModal && (
          <ItemModal 
            item={editingItem}
            onSave={handleSaveItem}
            onClose={() => {
              setShowItemModal(false);
              setEditingItem(undefined);
            }}
          />
        )}

        {showPartyModal && (
          <PartyModal 
            party={editingParty}
            onSave={handleSaveParty}
            onClose={() => {
              setShowPartyModal(false);
              setEditingParty(undefined);
            }}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {invoiceToPrint && (
        <div className="absolute inset-0 z-[100] bg-white pointer-events-none opacity-0">
          <PrintableInvoice invoice={invoiceToPrint} business={business} />
        </div>
      )}

      {previewInvoice && (
        <PreviewModal
          invoice={previewInvoice}
          business={business}
          onClose={() => setPreviewInvoice(null)}
          onPrint={() => setInvoiceToPrint(previewInvoice)}
        />
      )}
    </div>
  );
};

export default App;
