
import React, { useMemo, useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Wallet, 
  AlertCircle,
  Sparkles,
  Loader2,
  Printer,
  Eye,
  ChevronRight,
  Clock,
  Zap
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { Invoice, Item, Party } from '../types';
import { getBusinessInsights } from '../services/geminiService';

interface DashboardProps {
  invoices: Invoice[];
  items: Item[];
  parties: Party[];
  onPrintInvoice?: (invoice: Invoice) => void;
  onPreviewInvoice?: (invoice: Invoice) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ invoices, items, parties, onPrintInvoice, onPreviewInvoice }) => {
  const [insights, setInsights] = useState<string | undefined>('');
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    const fetchInsights = async () => {
      if (invoices.length > 0) {
        setLoadingInsights(true);
        try {
          const res = await getBusinessInsights(invoices, items);
          setInsights(res);
        } catch (e) {
          console.error(e);
        } finally {
          setLoadingInsights(false);
        }
      }
    };
    fetchInsights();
  }, [invoices, items]);

  const stats = useMemo(() => {
    const today = new Date();
    const totalSales = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const totalCollected = invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
    
    const overdueTotal = invoices
      .filter(inv => inv.status !== 'paid' && new Date(inv.dueDate) < today)
      .reduce((sum, inv) => sum + (inv.totalAmount - inv.paidAmount), 0);

    const lowStock = items.filter(i => i.stock < 10).length;

    return { totalSales, totalCollected, overdueTotal, lowStock };
  }, [invoices, items]);

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    return last7Days.map(date => {
      const daySales = invoices
        .filter(inv => inv.date.startsWith(date))
        .reduce((sum, inv) => sum + inv.totalAmount, 0);
      return { 
        name: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }), 
        sales: daySales 
      };
    });
  }, [invoices]);

  return (
    <div className="space-y-6 px-1 sm:px-0 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight uppercase">Performance</h2>
          <p className="text-[9px] sm:text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Real-Time Insights</p>
        </div>
        <div className="hidden sm:flex">
          <div className="bg-orange-50 text-orange-700 px-4 py-2 rounded-xl flex items-center gap-2 font-black text-[10px] uppercase tracking-widest border border-orange-100 shadow-sm">
            <Clock size={14} /> Active Period
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <StatCard 
          title="Revenue" 
          value={`₹${stats.totalSales >= 100000 ? (stats.totalSales/1000).toFixed(0) + 'k' : stats.totalSales.toLocaleString()}`} 
          trend="+12%" 
          positive={true}
          icon={<TrendingUp className="text-green-600" size={18} />}
        />
        <StatCard 
          title="Cash" 
          value={`₹${stats.totalCollected >= 100000 ? (stats.totalCollected/1000).toFixed(0) + 'k' : stats.totalCollected.toLocaleString()}`} 
          trend="+5%" 
          positive={true}
          icon={<Wallet className="text-blue-600" size={18} />}
        />
        <StatCard 
          title="Overdue" 
          value={`₹${stats.overdueTotal >= 100000 ? (stats.overdueTotal/1000).toFixed(0) + 'k' : stats.overdueTotal.toLocaleString()}`} 
          trend="Risk" 
          positive={stats.overdueTotal === 0}
          icon={<AlertCircle className={stats.overdueTotal > 0 ? "text-red-600" : "text-gray-400"} size={18} />}
          urgent={stats.overdueTotal > 0}
        />
        <StatCard 
          title="Low Stock" 
          value={stats.lowStock.toString()} 
          trend="Stock" 
          positive={stats.lowStock === 0}
          icon={<Zap className={stats.lowStock > 0 ? "text-orange-600" : "text-green-600"} size={18} />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border shadow-sm flex flex-col h-[300px] sm:h-[400px]">
          <h3 className="text-[10px] sm:text-sm font-black uppercase tracking-widest text-gray-400 mb-6">Sales Trend</h3>
          {/* Explicit wrapper with width and height for ResponsiveContainer */}
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 'bold' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 'bold' }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold', fontSize: '11px' }}
                />
                <Bar dataKey="sales" radius={[4, 4, 0, 0]} barSize={28}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 6 ? '#2563eb' : '#bfdbfe'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gradient-to-br from-gray-900 to-blue-900 p-6 rounded-2xl text-white flex flex-col shadow-2xl relative overflow-hidden group min-h-[300px]">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-white/10 rounded-lg backdrop-blur-md border border-white/10">
              <Sparkles size={18} className="text-yellow-400 fill-yellow-400" />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest">AI Coach</h3>
              <p className="text-[9px] text-blue-300 font-bold uppercase mt-1">Insights</p>
            </div>
          </div>
          {loadingInsights ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
              <Loader2 className="animate-spin text-blue-400" size={24} />
              <p className="text-[9px] font-black uppercase tracking-widest text-blue-300">Analyzing...</p>
            </div>
          ) : (
            <div className="space-y-4 flex-1 overflow-y-auto max-h-[250px] scrollbar-hide">
              <div className="text-[12px] space-y-3 leading-relaxed font-medium">
                {insights ? insights.split('\n').map((line, i) => (
                  <p key={i} className="bg-white/5 p-3 rounded-xl border border-white/5">
                    {line.replace(/^\d\.\s*/, '')}
                  </p>
                )) : (
                  <div className="text-center py-10 opacity-40 italic text-xs">
                    Processing your trail...
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-gray-50/50 flex justify-between items-center">
          <h3 className="text-[10px] sm:text-sm font-black uppercase tracking-[0.2em] text-gray-400 flex items-center gap-2">Audit Trail</h3>
          <button className="text-blue-600 text-[9px] sm:text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
            Full View <ChevronRight size={14} />
          </button>
        </div>

        <div className="divide-y">
          {invoices.slice(0, 5).map((inv) => (
            <div key={inv.id} className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
              <div>
                <p className="text-[10px] font-black text-blue-600 leading-none">#{inv.invoiceNumber}</p>
                <p className="text-[11px] font-bold uppercase text-gray-800 mt-1">{inv.partyName}</p>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-xs font-black font-mono">₹{inv.totalAmount.toLocaleString()}</p>
                <button onClick={() => onPreviewInvoice?.(inv)} className="p-1.5 text-gray-400 bg-gray-50 rounded-lg active:scale-90 transition-transform"><Eye size={14} /></button>
              </div>
            </div>
          ))}
          {invoices.length === 0 && (
             <div className="p-10 text-center opacity-20 text-[10px] font-black uppercase">No Recent Records</div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, positive, icon, urgent }: any) => (
  <div className={`bg-white p-3 sm:p-5 rounded-2xl border shadow-sm group relative overflow-hidden ${urgent ? 'ring-1 ring-red-100' : ''}`}>
    <div className={`p-1.5 sm:p-2.5 rounded-xl w-fit mb-3 ${urgent ? 'bg-red-50' : 'bg-gray-50'}`}>{icon}</div>
    <p className="text-gray-400 text-[8px] sm:text-[10px] font-black uppercase tracking-[0.2em] mb-0.5">{title}</p>
    <h4 className="text-sm sm:text-xl font-black text-gray-900 font-mono tracking-tighter leading-none">{value}</h4>
  </div>
);

export default Dashboard;
