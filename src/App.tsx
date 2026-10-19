import React, { useEffect } from 'react';
import { PharmacyProvider, usePharmacy } from './context/PharmacyContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Dashboard } from './pages/Dashboard';
import { POSBilling } from './pages/POSBilling';
import { Inventory } from './pages/Inventory';
import { Purchases } from './pages/Purchases';
import { Prescriptions } from './pages/Prescriptions';
import { Masters } from './pages/Masters';
import { Reports } from './pages/Reports';
import { InvoiceModal } from './components/invoices/InvoiceModal';
import { StockLedgerDrawer } from './components/inventory/StockLedgerDrawer';

const AppContent: React.FC = () => {
  const { activePage, setActivePage, isSidebarCollapsed } = usePharmacy();

  // Keyboard shortcut listener: F2 for Quick Billing
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        setActivePage('pos');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setActivePage]);

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'pos':
        return <POSBilling />;
      case 'inventory':
        return <Inventory />;
      case 'purchases':
        return <Purchases />;
      case 'prescriptions':
        return <Prescriptions />;
      case 'masters':
        return <Masters />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex">
      {/* Fixed Collapsible Left Sidebar */}
      <Sidebar />

      {/* Main Content Area (offset dynamically by sidebar width) */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
        isSidebarCollapsed ? 'pl-20' : 'pl-64'
      }`}>
        {/* Sticky Top Header */}
        <Header />

        {/* Dynamic Page Content */}
        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderActivePage()}
        </main>
      </div>

      {/* Global Modals & Side Drawers */}
      <InvoiceModal />
      <StockLedgerDrawer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <PharmacyProvider>
      <AppContent />
    </PharmacyProvider>
  );
};

export default App;
