import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Eye, 
  User, 
  Stethoscope, 
  ShoppingCart, 
  Calendar, 
  CheckCircle2, 
  Clock,
  Sparkles
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { Prescription } from '../types/pharmacy';
import { formatDate } from '../utils/formatters';
import { PrescriptionDetailsModal } from '../components/prescriptions/PrescriptionDetailsModal';

export const Prescriptions: React.FC = () => {
  const { prescriptions, loadPrescriptionToPOS } = usePharmacy();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredPrescriptions = prescriptions.filter(p => {
    const query = searchQuery.toLowerCase();
    return (
      p.patientName.toLowerCase().includes(query) ||
      p.doctorName.toLowerCase().includes(query) ||
      p.prescriptionCode.toLowerCase().includes(query) ||
      p.diagnosis.toLowerCase().includes(query)
    );
  });

  const handleOpenDetails = (rx: Prescription) => {
    setSelectedPrescription(rx);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Doctor Prescriptions (Rx)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Lookup patient clinical prescriptions, view prescribed dosages, and load directly into POS Billing
          </p>
        </div>

        {/* Search by Patient Name or Doctor Name */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Patient Name or Doctor Name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-4">Prescription ID</th>
                <th className="p-4">Date</th>
                <th className="p-4">Patient</th>
                <th className="p-4">Doctor</th>
                <th className="p-4">Diagnosis</th>
                <th className="p-4 text-center">Items</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredPrescriptions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 text-sm">
                    No prescriptions found matching "{searchQuery}".
                  </td>
                </tr>
              ) : (
                filteredPrescriptions.map(rx => {
                  const isDispensed = rx.status === 'Dispensed';

                  return (
                    <tr key={rx.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-mono font-bold text-primary-700">
                        {rx.prescriptionCode}
                      </td>
                      <td className="p-4 text-slate-600">
                        {formatDate(rx.date)}
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-slate-900">{rx.patientName}</div>
                        <div className="text-[11px] text-slate-400">{rx.patientAge}y, {rx.patientGender} • {rx.patientPhone}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-slate-800">{rx.doctorName}</div>
                        <div className="text-[11px] text-slate-400">{rx.doctorSpecialization}</div>
                      </td>
                      <td className="p-4">
                        <span className="font-semibold text-slate-700 max-w-xs block truncate" title={rx.diagnosis}>
                          {rx.diagnosis}
                        </span>
                      </td>
                      <td className="p-4 text-center font-bold text-slate-700">
                        {rx.items.length} meds
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          isDispensed
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-sky-100 text-primary-800'
                        }`}>
                          {isDispensed ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {rx.status}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenDetails(rx)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>

                          <button
                            onClick={() => loadPrescriptionToPOS(rx)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 rounded-xl text-xs font-bold transition-colors"
                            title="Load into POS Billing Screen"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>Bill Now</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Prescription Details View Modal */}
      <PrescriptionDetailsModal
        prescription={selectedPrescription}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};
