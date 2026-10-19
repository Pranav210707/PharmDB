import React from 'react';
import { 
  DollarSign, 
  ShoppingBag, 
  AlertTriangle, 
  Clock, 
  TrendingUp, 
  ArrowRight, 
  ChevronRight,
  Receipt,
  FileCheck2,
  Calendar
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';
import { usePharmacy } from '../context/PharmacyContext';
import { formatCurrency, formatDate, getDaysToExpiry, isExpiringSoon } from '../utils/formatters';
import { salesTrend7Days, salesByCategory } from '../data/mockData';

export const Dashboard: React.FC = () => {
  const { 
    kpis, 
    setActivePage, 
    setInventoryTab, 
    salesInvoices, 
    medicines, 
    setActiveInvoiceModal 
  } = usePharmacy();

  // Find critical expiry items (< 30 days)
  const criticalExpiryItems: {
    medicineName: string;
    batchNo: string;
    expiryDate: string;
    currentStock: number;
    daysLeft: number;
  }[] = [];

  medicines.forEach(m => {
    m.batches.forEach(b => {
      if (b.currentStock > 0 && isExpiringSoon(b.expiryDate, 30)) {
        criticalExpiryItems.push({
          medicineName: m.name,
          batchNo: b.batchNo,
          expiryDate: b.expiryDate,
          currentStock: b.currentStock,
          daysLeft: getDaysToExpiry(b.expiryDate)
        });
      }
    });
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-sky-500 via-primary-500 to-teal-500 rounded-3xl p-6 text-white shadow-lg shadow-primary-500/15">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full backdrop-blur-xs">
            Live Pharmacy Overview
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold mt-2 tracking-tight">
            PharmDB Healthcare Terminal
          </h1>
          <p className="text-sm text-sky-100 mt-1 max-w-xl">
            Real-time stock synchronization, POS checkout, GST compliance, and predictive inventory warnings.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={() => setActivePage('pos')}
            className="flex items-center gap-2 bg-white text-primary-700 hover:bg-sky-50 px-5 py-2.5 rounded-2xl text-sm font-bold shadow-md transition-all active:scale-95"
          >
            <Receipt className="w-4 h-4" />
            Open Billing POS
          </button>
        </div>
      </div>

      {/* Top Row: KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today's Sales */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-primary-200 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Today's Sales</span>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-primary-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-3 tracking-tight">
            {formatCurrency(kpis.todaySales)}
          </p>
          <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold mt-2">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+14.8% vs yesterday</span>
          </div>
        </div>

        {/* Total Orders Today */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-primary-200 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Orders</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-3 tracking-tight">
            {kpis.totalOrdersToday} Invoices
          </p>
          <p className="text-xs text-slate-400 mt-2 font-medium">Avg ticket: ₹435 per sale</p>
        </div>

        {/* Low Stock Items (Clickable) */}
        <div
          onClick={() => {
            setInventoryTab('low');
            setActivePage('inventory');
          }}
          className="bg-white p-5 rounded-2xl border border-amber-200/80 hover:border-amber-400 shadow-xs cursor-pointer transition-all hover:shadow-md group"
          role="button"
          tabIndex={0}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider flex items-center gap-1">
              Low Stock Items
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-amber-900 mt-3 tracking-tight">
            {kpis.lowStockCount} Medicines
          </p>
          <div className="flex items-center justify-between text-xs text-amber-600 font-semibold mt-2">
            <span>Below reorder level</span>
            <span className="flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
              Review <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>

        {/* Expiring in 30 Days (Clickable) */}
        <div
          onClick={() => {
            setInventoryTab('expiring');
            setActivePage('inventory');
          }}
          className="bg-white p-5 rounded-2xl border border-rose-200/80 hover:border-rose-400 shadow-xs cursor-pointer transition-all hover:shadow-md group"
          role="button"
          tabIndex={0}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1">
              Expiring &lt; 30 Days
            </span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-rose-900 mt-3 tracking-tight">
            {kpis.expiring30DaysCount} Batches
          </p>
          <div className="flex items-center justify-between text-xs text-rose-600 font-semibold mt-2">
            <span>Action required</span>
            <span className="flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
              Inspect <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>

      {/* Middle Row: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend (Last 7 Days) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Sales Trend (Last 7 Days)</h3>
              <p className="text-xs text-slate-500 mt-0.5">Daily gross billing revenue & order volume</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg">
              <Calendar className="w-3.5 h-3.5 text-primary-600" />
              <span>Oct 13 - Oct 19, 2026</span>
            </div>
          </div>

          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesTrend7Days} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis 
                  dataKey="day" 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }} 
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                />
                <Tooltip 
                  formatter={(val: number) => [formatCurrency(val), 'Sales']}
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    borderRadius: '12px', 
                    border: '1px solid #e2e8f0', 
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                    fontSize: '12px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#0ea5e9" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#0ea5e9', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 7, fill: '#0284c7' }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sales by Category (Donut Chart) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">Sales by Category</h3>
            <p className="text-xs text-slate-500 mt-0.5">Revenue distribution across therapy classes</p>
          </div>

          <div className="w-full h-56 flex-1 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={salesByCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {salesByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(val: number) => [formatCurrency(val), 'Revenue']}
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    borderRadius: '10px', 
                    border: '1px solid #e2e8f0',
                    fontSize: '12px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-xs">
            {salesByCategory.map(cat => (
              <div key={cat.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                <span className="text-slate-600 truncate">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Table: Recent Sales Invoices */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Sales Invoices</h3>
              <p className="text-xs text-slate-500 mt-0.5">Latest customer billing transactions</p>
            </div>
            <button
              onClick={() => setActivePage('reports')}
              className="text-xs text-primary-600 font-bold hover:underline flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="p-3.5">Invoice No</th>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5 text-right">Total</th>
                  <th className="p-3.5 text-center">Payment</th>
                  <th className="p-3.5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {salesInvoices.slice(0, 5).map(inv => (
                  <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-primary-700">
                      {inv.invoiceNo}
                    </td>
                    <td className="p-3.5">
                      <p className="font-semibold text-slate-900">{inv.customerName}</p>
                      <p className="text-[10px] text-slate-400">{new Date(inv.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </td>
                    <td className="p-3.5 text-right font-bold text-slate-900">
                      {formatCurrency(inv.grandTotal)}
                    </td>
                    <td className="p-3.5 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {inv.paymentMode}
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => setActiveInvoiceModal(inv)}
                        className="px-2.5 py-1 bg-sky-50 text-primary-700 hover:bg-primary-100 rounded-lg text-[11px] font-bold transition-colors"
                      >
                        Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Table: Critical Expiry Alerts */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <div>
                <h3 className="text-base font-bold text-slate-900">Critical Expiry Alerts</h3>
                <p className="text-xs text-slate-500 mt-0.5">Batches expiring within 30 days</p>
              </div>
            </div>
            <button
              onClick={() => {
                setInventoryTab('expiring');
                setActivePage('inventory');
              }}
              className="text-xs text-rose-600 font-bold hover:underline flex items-center gap-1"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="p-3.5">Medicine</th>
                  <th className="p-3.5">Batch</th>
                  <th className="p-3.5">Expiry Date</th>
                  <th className="p-3.5 text-center">Stock</th>
                  <th className="p-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {criticalExpiryItems.slice(0, 5).map((item, idx) => (
                  <tr key={idx} className="hover:bg-rose-50/30 transition-colors">
                    <td className="p-3.5 font-semibold text-slate-900">{item.medicineName}</td>
                    <td className="p-3.5 font-mono text-slate-600">{item.batchNo}</td>
                    <td className="p-3.5 text-slate-700 font-medium">{formatDate(item.expiryDate)}</td>
                    <td className="p-3.5 text-center font-bold text-slate-900">{item.currentStock}</td>
                    <td className="p-3.5 text-right">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                        {item.daysLeft} days left
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
