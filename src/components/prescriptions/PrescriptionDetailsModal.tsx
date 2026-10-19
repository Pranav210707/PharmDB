import React from 'react';
import { Modal } from '../common/Modal';
import { Prescription } from '../../types/pharmacy';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatDate } from '../../utils/formatters';
import { User, Stethoscope, Calendar, Activity, ShoppingCart, CheckCircle, FileText } from 'lucide-react';

interface PrescriptionDetailsModalProps {
  prescription: Prescription | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PrescriptionDetailsModal: React.FC<PrescriptionDetailsModalProps> = ({
  prescription,
  isOpen,
  onClose
}) => {
  const { loadPrescriptionToPOS } = usePharmacy();

  if (!prescription) return null;

  const handleDispenseInPOS = () => {
    loadPrescriptionToPOS(prescription);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Prescription #${prescription.prescriptionCode}`}
      subtitle={`Prescribed on ${formatDate(prescription.date)}`}
      maxWidth="2xl"
    >
      <div className="space-y-5">
        {/* Patient & Doctor Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <User className="w-3.5 h-3.5 text-primary-600" /> Patient Information
            </div>
            <p className="text-sm font-bold text-slate-900">{prescription.patientName}</p>
            <p className="text-xs text-slate-600">
              {prescription.patientAge} Yrs, {prescription.patientGender} • Phone: {prescription.patientPhone}
            </p>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <Stethoscope className="w-3.5 h-3.5 text-primary-600" /> Prescribing Doctor
            </div>
            <p className="text-sm font-bold text-slate-900">{prescription.doctorName}</p>
            <p className="text-xs text-slate-600">{prescription.doctorSpecialization}</p>
          </div>
        </div>

        {/* Clinical Diagnosis */}
        <div className="p-3 bg-sky-50/70 border border-sky-100 rounded-xl flex items-start gap-2.5">
          <Activity className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" />
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary-800">Clinical Diagnosis</span>
            <p className="text-xs font-semibold text-slate-800 mt-0.5">{prescription.diagnosis}</p>
          </div>
        </div>

        {/* Prescription Items Table */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Prescribed Medications ({prescription.items.length})
          </h4>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                <tr>
                  <th className="p-3">Medicine Name</th>
                  <th className="p-3 text-center">Dosage</th>
                  <th className="p-3 text-center">Timing</th>
                  <th className="p-3 text-center">Duration</th>
                  <th className="p-3 text-right">Prescribed Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {prescription.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="p-3 font-semibold text-slate-900">{item.medicineName}</td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-mono font-bold rounded-md">
                        {item.dosage}
                      </span>
                    </td>
                    <td className="p-3 text-center text-slate-600">{item.timing}</td>
                    <td className="p-3 text-center text-slate-600">{item.duration}</td>
                    <td className="p-3 text-right font-bold text-slate-900">{item.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Status & Actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Status:</span>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
              prescription.status === 'Dispensed'
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-sky-100 text-primary-700'
            }`}>
              {prescription.status}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleDispenseInPOS}
              className="flex items-center gap-1.5 px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
            >
              <ShoppingCart className="w-4 h-4" /> Load into POS & Bill
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
