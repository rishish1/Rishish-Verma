
import React, { useMemo } from 'react';
import { 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  Download, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar,
  DollarSign,
  Package,
  ShieldCheck
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Invoice, Item, Party } from '../types';

interface ReportsProps {
  invoices: Invoice[];
  items: Item[];
  parties: Party[];
}

const Reports: React.FC<ReportsProps> = ({ invoices, items, parties }) => {
  const financialSummary = useMemo(() => {
    const totalSales = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const totalTax = invoices.reduce((sum, inv) => {
      return sum + inv.items.reduce((itemSum, item) => itemSum + item.tax, 0);
    }, 0);
    
    const totalCost = invoices.reduce((sum, inv) => {
      return sum + inv.items.reduce((itemSum, invItem) => {
        const baseItem = items.find(i => i.id === invItem.itemId);
        return itemSum + ((baseItem?.purchasePrice || 0) * invItem.quantity);
      }, 0);
    }, 0);

    const netProfit = totalSales - totalTax - totalCost;
    const margin = totalSales > 0 ? (netProfit / totalSales) * 100 : 0;

    return { totalSales, totalTax, netProfit, margin };
  }, [invoices, items]);

  const salesTrendData = useMemo(() => {
    const last14Days = Array.from({ length: 14 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (13 - i));
      return date.toISOString().split('T')[0];
    });

    return last14Days.map(date => {
      const daySales = invoices
        .filter(inv => inv.date.startsWith(date))
        .reduce((sum, inv) => sum + inv.totalAmount, 0);
      return { 
        name: new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }), 
        amount: daySales 
      };
    });
  }, [invoices]);

  const topItemsData = useMemo(() => {
    const itemSales: Record<string, { name: string, total: number }> = {};
    
    invoices.forEach(inv => {
      inv.items.forEach(item => {
        if (!itemSales[item.itemId]) {
          itemSales[item.itemId] = { name: item.name, total: 0 };
        }
        itemSales[item.itemId].total += item.total;
      });
    });

    return Object.values(itemSales)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [invoices]);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-2 sm:px-0">
        <div>
          <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tighter">Analytics</h2>
          <p className="text-[9px] sm:text-[10px] font-black uppercase text-gray-400 tracking-widest mt-1">Intelligence & Insights</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button className="flex-1 sm:flex-none px-4 py-2.5 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-blue-100">
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      {/* Primary Financial KPIs - Grid Responsive */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 px-2 sm:px-0">
        <ReportCard 
          label="Revenue" 
          value={`₹${financialSummary.totalSales >= 100000 ? (financialSummary.totalSales/1000).toFixed(0) + 'k' : financialSummary.totalSales.toLocaleString()}`} 
          subText="Total Sales" 
          icon={<TrendingUp size={16} />}
          color="blue"
        />
        <ReportCard 
          label="Profit" 
          value={`₹${financialSummary.netProfit >= 100000 ? (financialSummary.netProfit/1000).toFixed(0) + 'k' : financialSummary.netProfit.toLocaleString()}`} 
          subText={`${financialSummary.margin.toFixed(0)}% Margin`} 
          icon={<DollarSign size={16} />}
          color="emerald"
        />
        <ReportCard 
          label="GST" 
          value={`₹${financialSummary.totalTax >= 100000 ? (financialSummary.totalTax/1000).toFixed(0) + 'k' : financialSummary.totalTax.toLocaleString()}`} 
          subText="Liability" 
          icon={<ShieldCheck size={16} />}
          color="indigo"
        />
        <ReportCard 
          label="Inventory" 
          value={`₹${(items.reduce((s, i) => s + (i.purchasePrice * i.stock), 0) / 1000).toFixed(0)}k`} 
          subText="At Cost" 
          icon={<Package size={16} />}
          color="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 px-2 sm:px-0">
        {/* Sales Trend - Fixed width-1 height-1 error with explicit wrapper height */}
        <div className="bg-white p-5 sm:p-8 rounded-3xl border shadow-sm flex flex-col h-[350px] sm:h-[450px]">
          <div className="mb-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Revenue Stream</h3>
            <p className="text-lg font-black tracking-tight text-gray-900">14 Day Velocity</p>
          </div>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrendData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 9, fontWeight: 'bold' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 9, fontWeight: 'bold' }}
                  tickFormatter={(val) => `₹${val >= 1000 ? (val/1000).toFixed(0) + 'k' : val}`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold', fontSize: '11px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#2563eb" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorAmount)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products - Fixed width-1 height-1 error */}
        <div className="bg-white p-5 sm:p-8 rounded-3xl border shadow-sm flex flex-col h-[350px] sm:h-[450px]">
          <div className="mb-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Productivity</h3>
            <p className="text-lg font-black tracking-tight text-gray-900">Top Performers</p>
          </div>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topItemsData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f1f1" />
                <XAxis 
                  type="number" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 9, fontWeight: 'bold' }}
                />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#4b5563', fontSize: 9, fontWeight: 'black' }}
                  width={100}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold', fontSize: '11px' }}
                />
                <Bar dataKey="total" radius={[0, 4, 4, 0]} barSize={24}>
                  {topItemsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#4f46e5' : '#818cf8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const ReportCard = ({ label, value, subText, icon, color }: any) => (
  <div className="bg-white p-4 sm:p-6 rounded-2xl border shadow-sm group hover:border-blue-200 transition-all flex flex-col justify-between">
    <div className={`p-2 bg-${color}-50 text-${color}-600 rounded-lg w-fit mb-3 group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
    <div>
      <p className="text-[8px] sm:text-[10px] font-black uppercase text-gray-400 tracking-widest mb-0.5">{label}</p>
      <h4 className="text-sm sm:text-xl font-black text-gray-900 font-mono tracking-tighter leading-none">{value}</h4>
      <p className={`text-[7px] sm:text-[9px] font-bold uppercase mt-1.5 text-${color}-600 tracking-tight`}>{subText}</p>
    </div>
  </div>
);

export default Reports;
