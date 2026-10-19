import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { usePharmacy } from '../../context/PharmacyContext';

interface AdjustStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMedicineId?: string;
}

export const AdjustStockModal: React.FC<AdjustStockModalProps> = ({
  isOpen,
  onClose,
  defaultMedicineId
}) => {
  const { medicines, adjustStock } = usePharmacy();

  const [selectedMedId, setSelectedMedId] = useState<string>(defaultMedicineId || (medicines[0]?.id ?? ''));
  const selectedMed = medicines.find(m => m.id === selectedMedId) || medicines[0];

  const [selectedBatchNo, setSelectedBatchNo] = useState<string>(selectedMed?.batches[0]?.batchNo ?? '');
  const [adjustType, setAdjustType] = useState<'add' | 'deduct'>('add');
  const [quantity, setQuantity] = useState<number>(10);
  const [reason, setReason] = useState<string>('Physical inventory audit correction');

  // When medicine changes, update batch
  const handleMedChange = (medId: string) => {
    setSelectedMedId(medId);
    const med = medicines.find(m => m.id === medId);
    if (med && med.batches.length > 0) {
      setSelectedBatchNo(med.batches[0].batchNo);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMed || !selectedBatchNo || quantity <= 0) {
      alert('Please fill all required fields');
      return;
    }

    const delta = adjustType === 'add' ? quantity : -quantity;
    adjustStock(selectedMed.id, selectedBatchNo, delta, reason);
    onClose();
  };

  const currentBatch = selectedMed?.batches.find(b => b.batchNo === selectedBatchNo);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Adjust Stock Quantity"
      subtitle="Manually correct stock levels for audit, damages, or stock corrections."
      maxWidth="md"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Medicine Name</label>
          <select
            value={selectedMedId}
            onChange={(e) => handleMedChange(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-medium"
          >
            {medicines.map(m => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.unit})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Select Batch</label>
            <select
              value={selectedBatchNo}
              onChange={(e) => setSelectedBatchNo(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-mono"
            >
              {selectedMed?.batches.map(b => (
                <option key={b.id} value={b.batchNo}>
                  {b.batchNo} (Qty: {b.currentStock})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Current Stock</label>
            <div className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-sm font-bold text-slate-700">
              {currentBatch ? `${currentBatch.currentStock} units` : 'N/A'}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Adjustment Action</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setAdjustType('add')}
              className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                adjustType === 'add'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              + Add Units (In)
            </button>
            <button
              type="button"
              onClick={() => setAdjustType('deduct')}
              className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                adjustType === 'deduct'
                  ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              - Deduct Units (Out)
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Quantity to Adjust</label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 0))}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-bold"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Reason for Adjustment</label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Broken bottle, audit difference, expired write-off"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            required
          />
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
          >
            Save Stock Adjustment
          </button>
        </div>
      </form>
    </Modal>
  );
};
