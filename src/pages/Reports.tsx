import React, { useState } from 'react';
import { 
  BarChart3, 
  Calendar, 
  Download, 
  Printer, 
  TrendingUp, 
  DollarSign, 
  Percent, 
  Receipt, 
  UserCheck, 
  PieChart as PieIcon,
  Filter,
  FileSpreadsheet
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { formatCurrency, formatDate } from '../utils/formatters';

type DateRange = 'Today' | 'This Week' | 'This Month' | 'Custom';
type ReportType = 'sales' | 'gst' | 'pnl';

export const Reports: React.FC = () => {
  const { salesInvoices, employees, medicines, setActiveInvoiceModal } = usePharmacy();

  const [dateRange, setDateRange] = useState<DateRange>('This Month');
  const [reportType, setReportType] = useState<ReportType>('sales');
  const [cashierFilter, setCashierFilter] = useState('All');

  // Filter invoices by cashier
  const filteredInvoices = salesInvoices.filter(inv => {
    return cashierFilter === 'All' || inv.cashierName === cashierFilter;
  });

  // Calculate Sales Report metrics
  const totalGrossSales = filteredInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
  const totalSubtotal = filteredInvoices.reduce((sum, inv) => sum + inv.subtotal, 0);
  const totalCGST = filteredInvoices.reduce((sum, inv) => sum + inv.cgst, 0);
  const totalSGST = filteredInvoices.reduce((sum, inv) => sum + inv.sgst, 0);
  const totalTax = totalCGST + totalSGST;
  const totalDiscounts = filteredInvoices.reduce((sum, inv) => sum + inv.discount, 0);

  // Payment Breakdown
  const cashSales = filteredInvoices.filter(i => i.paymentMode === 'Cash').reduce((sum, i) => sum + i.grandTotal, 0);
  const upiSales = filteredInvoices.filter(i => i.paymentMode === 'UPI').reduce((sum, i) => sum + i.grandTotal, 0);
  const cardSales = filteredInvoices.filter(i => i.paymentMode === 'Card').reduce((sum, i) => sum + i.grandTotal, 0);

  // Profit & Loss calculation: revenue minus estimated COGS
  let estimatedCOGS = 0;
  filteredInvoices.forEach(inv => {
    inv.items.forEach(item => {
      // Find cost price from medicine batch
      const med = medicines.find(m => m.id === item.medicineId);
      const batch = med?.batches.find(b => b.id === item.batchId);
      const unitCost = batch?.costPrice || (item.mrp * 0.75); // fallback 75%
      estimatedCOGS += unitCost * item.quantity;
    });
  });

  const grossProfit = totalSubtotal - estimatedCOGS;
  const grossProfitMargin = totalSubtotal > 0 ? (grossProfit / totalSubtotal) * 100 : 0;

  // Export to CSV generator
  const exportToCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";

    if (reportType === 'sales') {
      csvContent += "Invoice No,Date,Customer,Doctor,Payment Mode,Subtotal (INR),CGST (INR),SGST (INR),Discount (INR),Grand Total (INR),Cashier\n";
      filteredInvoices.forEach(inv => {
        csvContent += `"${inv.invoiceNo}","${inv.date}","${inv.customerName}","${inv.doctorName || ''}","${inv.paymentMode}",${inv.subtotal.toFixed(2)},${inv.cgst.toFixed(2)},${inv.sgst.toFixed(2)},${inv.discount.toFixed(2)},${inv.grandTotal.toFixed(2)},"${inv.cashierName}"\n`;
      });
    } else if (reportType === 'gst') {
      csvContent += "Invoice No,Date,Customer,GSTIN (Store),Taxable Value (INR),CGST 6% (INR),SGST 6% (INR),Total GST (INR),Grand Total (INR)\n";
      filteredInvoices.forEach(inv => {
        csvContent += `"${inv.invoiceNo}","${inv.date}","${inv.customerName}","29ABCDE1234F1Z5",${inv.subtotal.toFixed(2)},${inv.cgst.toFixed(2)},${inv.sgst.toFixed(2)},${(inv.cgst + inv.sgst).toFixed(2)},${inv.grandTotal.toFixed(2)}"\n`;
      });
    } else {
      csvContent += "Report,Metric,Amount (INR)\n";
      csvContent += `P&L,Total Revenue (Taxable),${totalSubtotal.toFixed(2)}\n`;
      csvContent += `P&L,Cost of Goods Sold (COGS),${estimatedCOGS.toFixed(2)}\n`;
      csvContent += `P&L,Gross Profit,${grossProfit.toFixed(2)}\n`;
      csvContent += `P&L,Profit Margin %,${grossProfitMargin.toFixed(1)}%\n`;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `PharmDB_${reportType.toUpperCase()}_Report_${dateRange.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Controls: Date Range, Report Type, and Export */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Analytics & Financial Reports</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit sales performance, generate GST-compliant tax registers, and track profit margins
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Date Range Picker */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
            {(['Today', 'This Week', 'This Month', 'Custom'] as DateRange[]).map(range => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  dateRange === range
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          {/* Export Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={exportToCSV}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={exportToPDF}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Report Types Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setReportType('sales')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            reportType === 'sales'
              ? 'bg-primary-50 text-primary-700 border border-primary-200 shadow-2xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Sales & Cashier Report</span>
        </button>

        <button
          onClick={() => setReportType('gst')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            reportType === 'gst'
              ? 'bg-primary-50 text-primary-700 border border-primary-200 shadow-2xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Percent className="w-4 h-4" />
          <span>GST / Tax Filing Register</span>
        </button>

        <button
          onClick={() => setReportType('pnl')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            reportType === 'pnl'
              ? 'bg-primary-50 text-primary-700 border border-primary-200 shadow-2xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Profit & Loss Analysis</span>
        </button>
      </div>

      {/* ================= REPORT TYPE 1: SALES REPORT ================= */}
      {reportType === 'sales' && (
        <div className="space-y-5">
          {/* Cashier Filter & KPI Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gross Sales</span>
              <p className="text-2xl font-black text-slate-900 mt-2">{formatCurrency(totalGrossSales)}</p>
              <p className="text-xs text-slate-400 mt-1">{filteredInvoices.length} transactions</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Taxable Subtotal</span>
              <p className="text-2xl font-black text-slate-900 mt-2">{formatCurrency(totalSubtotal)}</p>
              <p className="text-xs text-slate-400 mt-1">Total GST: {formatCurrency(totalTax)}</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Payment Breakdown</span>
              <div className="mt-2 space-y-1 text-xs">
                <div className="flex justify-between text-slate-700 font-medium">
                  <span>Cash:</span>
                  <span className="font-bold">{formatCurrency(cashSales)}</span>
                </div>
                <div className="flex justify-between text-slate-700 font-medium">
                  <span>UPI:</span>
                  <span className="font-bold text-primary-600">{formatCurrency(upiSales)}</span>
                </div>
                <div className="flex justify-between text-slate-700 font-medium">
                  <span>Card:</span>
                  <span className="font-bold text-purple-600">{formatCurrency(cardSales)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cashier / Staff Filter</span>
                <select
                  value={cashierFilter}
                  onChange={(e) => setCashierFilter(e.target.value)}
                  className="w-full mt-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none"
                >
                  <option value="All">All Cashiers / Pharmacists</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.name}>{emp.name} ({emp.role})</option>
                  ))}
                </select>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">Filter invoices issued by specific staff members</p>
            </div>
          </div>

          {/* Detailed Sales Invoices Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Sales Invoices Register ({filteredInvoices.length})</h3>
              <span className="text-xs text-slate-400">Date Range: {dateRange}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-4">Invoice No</th>
                    <th className="p-4">Date & Time</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Doctor</th>
                    <th className="p-4 text-center">Payment</th>
                    <th className="p-4 text-right">Subtotal (₹)</th>
                    <th className="p-4 text-right">Tax (₹)</th>
                    <th className="p-4 text-right">Grand Total (₹)</th>
                    <th className="p-4">Cashier</th>
                    <th className="p-4 text-center">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredInvoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-mono font-bold text-primary-700">{inv.invoiceNo}</td>
                      <td className="p-4 text-slate-600">{new Date(inv.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                      <td className="p-4 font-bold text-slate-900">{inv.customerName}</td>
                      <td className="p-4 text-slate-600">{inv.doctorName || 'Direct'}</td>
                      <td className="p-4 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {inv.paymentMode}
                        </span>
                      </td>
                      <td className="p-4 text-right font-medium text-slate-700">{formatCurrency(inv.subtotal)}</td>
                      <td className="p-4 text-right text-slate-600">{formatCurrency(inv.cgst + inv.sgst)}</td>
                      <td className="p-4 text-right font-extrabold text-slate-900">{formatCurrency(inv.grandTotal)}</td>
                      <td className="p-4 text-slate-600">{inv.cashierName}</td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => setActiveInvoiceModal(inv)}
                          className="px-2.5 py-1 bg-sky-50 text-primary-700 hover:bg-primary-100 rounded-lg text-xs font-bold transition-colors"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= REPORT TYPE 2: GST / TAX REPORT ================= */}
      {reportType === 'gst' && (
        <div className="space-y-5">
          {/* Tax Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Taxable Value</span>
              <p className="text-2xl font-black text-slate-900 mt-2">{formatCurrency(totalSubtotal)}</p>
              <p className="text-xs text-slate-400 mt-1">Base value before GST</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Central Tax (CGST 6%)</span>
              <p className="text-2xl font-black text-primary-700 mt-2">{formatCurrency(totalCGST)}</p>
              <p className="text-xs text-slate-400 mt-1">To Central Government</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">State Tax (SGST 6%)</span>
              <p className="text-2xl font-black text-primary-700 mt-2">{formatCurrency(totalSGST)}</p>
              <p className="text-xs text-slate-400 mt-1">To Karnataka State Dept</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total GST Liability</span>
              <p className="text-2xl font-black text-emerald-700 mt-2">{formatCurrency(totalTax)}</p>
              <p className="text-xs text-slate-400 mt-1">CGST + SGST total</p>
            </div>
          </div>

          {/* GST Filing Breakdown Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">GSTR-1 Outward Supply Breakdown</h3>
                <p className="text-xs text-slate-400">GSTIN: 29ABCDE1234F1Z5 • All pharmaceutical transactions</p>
              </div>
              <span className="text-xs font-bold bg-slate-100 px-3 py-1 rounded-full text-slate-600 font-mono">
                B2C & B2B Summary
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-4">Invoice No</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Customer Name</th>
                    <th className="p-4 text-right">Taxable Turnover (₹)</th>
                    <th className="p-4 text-center">Rate</th>
                    <th className="p-4 text-right">CGST (₹)</th>
                    <th className="p-4 text-right">SGST (₹)</th>
                    <th className="p-4 text-right">Total GST (₹)</th>
                    <th className="p-4 text-right">Invoice Value (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredInvoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-mono font-bold text-primary-700">{inv.invoiceNo}</td>
                      <td className="p-4 text-slate-600">{formatDate(inv.date)}</td>
                      <td className="p-4 font-bold text-slate-900">{inv.customerName}</td>
                      <td className="p-4 text-right font-semibold text-slate-800">{formatCurrency(inv.subtotal)}</td>
                      <td className="p-4 text-center font-bold text-slate-700">12%</td>
                      <td className="p-4 text-right text-slate-700">{formatCurrency(inv.cgst)}</td>
                      <td className="p-4 text-right text-slate-700">{formatCurrency(inv.sgst)}</td>
                      <td className="p-4 text-right font-bold text-emerald-700">{formatCurrency(inv.cgst + inv.sgst)}</td>
                      <td className="p-4 text-right font-black text-slate-900">{formatCurrency(inv.grandTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= REPORT TYPE 3: PROFIT & LOSS ================= */}
      {reportType === 'pnl' && (
        <div className="space-y-5">
          {/* P&L Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Revenue</span>
              <p className="text-2xl font-black text-slate-900 mt-2">{formatCurrency(totalSubtotal)}</p>
              <p className="text-xs text-slate-400 mt-1">Excluding sales tax</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cost of Goods Sold (COGS)</span>
              <p className="text-2xl font-black text-amber-700 mt-2">{formatCurrency(estimatedCOGS)}</p>
              <p className="text-xs text-slate-400 mt-1">Wholesale procurement cost</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gross Profit</span>
              <p className="text-2xl font-black text-emerald-700 mt-2">{formatCurrency(grossProfit)}</p>
              <p className="text-xs text-emerald-600 font-semibold mt-1">Revenue - COGS</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gross Profit Margin</span>
              <p className="text-2xl font-black text-primary-700 mt-2">{grossProfitMargin.toFixed(1)}%</p>
              <p className="text-xs text-slate-400 mt-1">Industry avg: 22-28%</p>
            </div>
          </div>

          {/* Itemized Profit Margin Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Therapeutic Profit Margin Breakdown</h3>
                <p className="text-xs text-slate-400">Analysis of markups across current inventory catalog</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-4">Medicine Name</th>
                    <th className="p-4">Category</th>
                    <th className="p-4 text-right">Avg Cost Price (₹)</th>
                    <th className="p-4 text-right">MRP (₹)</th>
                    <th className="p-4 text-right">Unit Profit (₹)</th>
                    <th className="p-4 text-center">Markup Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {medicines.map(med => {
                    const avgCost = med.batches.reduce((sum, b) => sum + b.costPrice, 0) / (med.batches.length || 1);
                    const avgMRP = med.batches.reduce((sum, b) => sum + b.mrp, 0) / (med.batches.length || 1);
                    const unitProfit = avgMRP - avgCost;
                    const margin = avgMRP > 0 ? (unitProfit / avgMRP) * 100 : 0;

                    return (
                      <tr key={med.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4">
                          <div className="font-bold text-slate-900 text-sm">{med.name}</div>
                          <div className="text-[11px] text-slate-500 font-normal">{med.genericName}</div>
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                            {med.category}
                          </span>
                        </td>
                        <td className="p-4 text-right text-slate-700 font-mono">{avgCost.toFixed(2)}</td>
                        <td className="p-4 text-right font-bold text-slate-900 font-mono">{avgMRP.toFixed(2)}</td>
                        <td className="p-4 text-right font-extrabold text-emerald-700 font-mono">{unitProfit.toFixed(2)}</td>
                        <td className="p-4 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            margin >= 25 ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-primary-800'
                          }`}>
                            {margin.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
