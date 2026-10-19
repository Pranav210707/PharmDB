import React from 'react';
import { Printer, Download, CheckCircle, X, Shield, QrCode } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const InvoiceModal: React.FC = () => {
  const { activeInvoiceModal, setActiveInvoiceModal } = usePharmacy();

  if (!activeInvoiceModal) return null;

  const inv = activeInvoiceModal;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header Bar */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between no-print">
          <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full text-xs font-semibold">
            <CheckCircle className="w-4 h-4" /> Sale Completed Successfully
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5" /> Print Invoice
            </button>
            <button
              onClick={() => setActiveInvoiceModal(null)}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Container */}
        <div className="p-6 overflow-y-auto flex-1 font-mono text-xs text-slate-800" id="printable-receipt">
          {/* Pharmacy Info */}
          <div className="text-center pb-4 border-b border-dashed border-slate-300">
            <h2 className="text-base font-extrabold tracking-wide text-slate-950 font-sans uppercase">
              PharmDB Medico & General Store
            </h2>
            <p className="text-[11px] text-slate-600 font-sans mt-0.5">
              Shop #12, Health Avenue, Medical Square, Bangalore - 560038
            </p>
            <div className="flex justify-center gap-4 text-[10px] text-slate-500 font-sans mt-1">
              <span>GSTIN: <strong>29ABCDE1234F1Z5</strong></span>
              <span>DL No: <strong>KA-BLR-2024-9812</strong></span>
              <span>Phone: <strong>+91 98765 43210</strong></span>
            </div>
          </div>

          {/* Invoice Metadata */}
          <div className="grid grid-cols-2 gap-4 py-3 border-b border-dashed border-slate-300 text-[11px]">
            <div>
              <p><span className="text-slate-500">Invoice No:</span> <strong className="text-slate-900">{inv.invoiceNo}</strong></p>
              <p><span className="text-slate-500">Date/Time:</span> {new Date(inv.date).toLocaleString('en-IN')}</p>
              <p><span className="text-slate-500">Cashier:</span> {inv.cashierName}</p>
              <p><span className="text-slate-500">Payment:</span> <span className="font-bold text-primary-700">{inv.paymentMode}</span></p>
            </div>
            <div className="text-right">
              <p><span className="text-slate-500">Patient:</span> <strong className="text-slate-900">{inv.customerName}</strong></p>
              <p><span className="text-slate-500">Phone:</span> {inv.customerPhone}</p>
              {inv.doctorName && (
                <p><span className="text-slate-500">Doctor:</span> {inv.doctorName}</p>
              )}
              {inv.prescriptionId && (
                <p><span className="text-slate-500">Prescription:</span> #{inv.prescriptionId}</p>
              )}
            </div>
          </div>

          {/* Items Table */}
          <table className="w-full my-3 border-collapse">
            <thead>
              <tr className="border-b border-slate-300 text-slate-600 text-[10px] text-left uppercase">
                <th className="py-1">Item / Description</th>
                <th className="py-1">Batch</th>
                <th className="py-1">Exp</th>
                <th className="py-1 text-center">Qty</th>
                <th className="py-1 text-right">MRP</th>
                <th className="py-1 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inv.items.map((item, idx) => (
                <tr key={idx} className="text-[11px]">
                  <td className="py-1.5 font-sans font-medium text-slate-900">
                    {item.medicineName}
                    <span className="block text-[10px] text-slate-400 font-mono">{item.unit}</span>
                  </td>
                  <td className="py-1.5 font-mono">{item.batchNo}</td>
                  <td className="py-1.5">{formatDate(item.expiryDate)}</td>
                  <td className="py-1.5 text-center font-bold">{item.quantity}</td>
                  <td className="py-1.5 text-right">{item.mrp.toFixed(2)}</td>
                  <td className="py-1.5 text-right font-semibold">{(item.mrp * item.quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals Summary */}
          <div className="border-t border-dashed border-slate-300 pt-3 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500">Taxable Subtotal:</span>
              <span>{formatCurrency(inv.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>CGST (6%):</span>
              <span>{formatCurrency(inv.cgst)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>SGST (6%):</span>
              <span>{formatCurrency(inv.sgst)}</span>
            </div>
            {inv.discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount Applied:</span>
                <span>- {formatCurrency(inv.discount)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-slate-900 text-sm font-bold text-slate-900">
              <span>GRAND TOTAL:</span>
              <span className="text-base font-sans">{formatCurrency(inv.grandTotal)}</span>
            </div>
          </div>

          {/* Footer Terms */}
          <div className="mt-6 pt-3 border-t border-dashed border-slate-300 text-center text-[10px] text-slate-400 font-sans space-y-1">
            <p>Medicines once sold can only be returned within 7 days with original invoice.</p>
            <p>Storage conditions: Store in a cool, dry place away from direct sunlight.</p>
            <p className="font-semibold text-slate-600 mt-2">*** Thank You! Get Well Soon ***</p>
          </div>
        </div>

        {/* Modal Action Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between no-print">
          <span className="text-xs text-slate-500">Receipt saved to sales records</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveInvoiceModal(null)}
              className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
            >
              Close
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
            >
              <Printer className="w-3.5 h-3.5" /> Print Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
