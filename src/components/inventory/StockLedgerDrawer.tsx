import React from 'react';
import { X, ArrowDownRight, ArrowUpRight, RefreshCw, AlertCircle, Calendar, Hash } from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatDate } from '../../utils/formatters';

export const StockLedgerDrawer: React.FC = () => {
  const { activeLedgerMedicineId, setActiveLedgerMedicineId, medicines, stockLedger } = usePharmacy();

  if (!activeLedgerMedicineId) return null;

  const medicine = medicines.find(m => m.id === activeLedgerMedicineId);
  if (!medicine) return null;

  // Filter ledger entries for this medicine
  const entries = stockLedger.filter(
    e => e.medicineId === medicine.id || e.medicineName.toLowerCase() === medicine.name.toLowerCase()
  );

  const totalStock = medicine.batches.reduce((sum, b) => sum + b.currentStock, 0);

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'PURCHASE_IN':
        return {
          icon: ArrowDownRight,
          label: 'Purchase IN',
          color: 'bg-emerald-50 text-emerald-700 border-emerald-200'
        };
      case 'SALE_OUT':
        return {
          icon: ArrowUpRight,
          label: 'Sale OUT',
          color: 'bg-blue-50 text-blue-700 border-blue-200'
        };
      case 'ADJUSTMENT':
        return {
          icon: RefreshCw,
          label: 'Adjustment',
          color: 'bg-amber-50 text-amber-700 border-amber-200'
        };
      default:
        return {
          icon: AlertCircle,
          label: 'Damage/Return',
          color: 'bg-rose-50 text-rose-700 border-rose-200'
        };
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div 
        className="absolute inset-0" 
        onClick={() => setActiveLedgerMedicineId(null)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-lg bg-white shadow-2xl flex flex-col border-l border-slate-200">
          {/* Header */}
          <div className="p-6 border-b border-slate-100 bg-slate-50/70">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">
                  Stock Ledger & Audit
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">{medicine.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{medicine.genericName}</p>
              </div>
              <button
                onClick={() => setActiveLedgerMedicineId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Stats Banner */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-xs">
                <span className="text-[11px] text-slate-500">Current Balance</span>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">
                  {totalStock} <span className="text-xs font-normal text-slate-500">{medicine.unit}</span>
                </p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-xs">
                <span className="text-[11px] text-slate-500">Reorder Threshold</span>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">
                  {medicine.reorderLevel} <span className="text-xs font-normal text-slate-500">{medicine.unit}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Ledger History List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Transaction History ({entries.length})
            </h4>

            {entries.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                No stock ledger records found for this item.
              </div>
            ) : (
              <div className="space-y-3">
                {entries.map(entry => {
                  const badge = getTypeBadge(entry.type);
                  const Icon = badge.icon;
                  const isPositive = entry.quantityChange > 0;

                  return (
                    <div
                      key={entry.id}
                      className="p-3.5 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition-colors shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md border ${badge.color}`}>
                          <Icon className="w-3.5 h-3.5" />
                          {badge.label}
                        </span>
                        <span className={`text-sm font-extrabold ${isPositive ? 'text-emerald-600' : 'text-slate-800'}`}>
                          {isPositive ? `+${entry.quantityChange}` : entry.quantityChange} units
                        </span>
                      </div>

                      <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <Hash className="w-3.5 h-3.5 text-slate-400" />
                          <span>Batch: <strong>{entry.batchNo}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{entry.timestamp}</span>
                        </div>
                      </div>

                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-slate-500 truncate max-w-[200px]" title={entry.notes}>
                          {entry.notes || `Ref: #${entry.referenceNo}`}
                        </span>
                        <span className="font-semibold text-slate-700">
                          Balance: {entry.balanceAfter}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
            <button
              onClick={() => setActiveLedgerMedicineId(null)}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-semibold transition-colors"
            >
              Close Drawer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
