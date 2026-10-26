import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  Bell, 
  PlusCircle, 
  User, 
  ChevronDown, 
  AlertTriangle, 
  Clock, 
  Package, 
  CheckCircle,
  ExternalLink,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatCurrency, isExpiringSoon } from '../../utils/formatters';

export const Header: React.FC = () => {
  const { 
    medicines, 
    notifications, 
    markNotificationAsRead, 
    markAllNotificationsRead, 
    setActivePage, 
    setInventoryTab, 
    employees, 
    addToCart,
    isApiConnected
  } = usePharmacy();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close popovers on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter medicines by name or generic name
  const filteredMedicines = searchQuery.trim() === '' 
    ? [] 
    : medicines.filter(m => 
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        m.genericName.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 6);

  const unreadNotifCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-20 px-6 flex items-center justify-between shadow-xs">
      {/* Global Search Bar */}
      <div className="relative w-96 max-w-full" ref={searchRef}>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search medicines by name or salt composition... (Ctrl+K)"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            onFocus={() => setIsSearchOpen(true)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 bg-slate-200 hover:bg-slate-300 rounded-full w-4 h-4 flex items-center justify-center"
            >
              ×
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {isSearchOpen && searchQuery.trim() !== '' && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden z-50">
            <div className="p-2 border-b border-slate-100 flex items-center justify-between bg-slate-50 text-xs text-slate-500 font-semibold px-3">
              <span>Matching Medicines ({filteredMedicines.length})</span>
              <span className="text-[11px] text-slate-400">Press Esc to close</span>
            </div>

            {filteredMedicines.length === 0 ? (
              <div className="p-4 text-center text-sm text-slate-500">
                No medicines found for "{searchQuery}".
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {filteredMedicines.map(med => {
                  const totalStock = med.batches.reduce((sum, b) => sum + b.currentStock, 0);
                  const isLow = totalStock <= med.reorderLevel;
                  const availableBatch = med.batches.find(b => b.currentStock > 0);

                  return (
                    <div
                      key={med.id}
                      className="p-3 hover:bg-sky-50/50 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900 truncate">{med.name}</h4>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                            {med.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{med.genericName}</p>
                        <div className="flex items-center gap-3 text-xs mt-1 text-slate-500">
                          <span className={`font-semibold ${isLow ? 'text-amber-600' : 'text-emerald-600'}`}>
                            Stock: {totalStock} {med.unit}
                          </span>
                          {availableBatch && (
                            <span>MRP: {formatCurrency(availableBatch.mrp)}</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {availableBatch && (
                          <button
                            onClick={() => {
                              addToCart(med, availableBatch, 1);
                              setActivePage('pos');
                              setIsSearchOpen(false);
                              setSearchQuery('');
                            }}
                            className="px-2.5 py-1.5 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1"
                          >
                            + Bill Now
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setActivePage('inventory');
                            setIsSearchOpen(false);
                          }}
                          className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                          title="View in Inventory"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Header Actions */}
      <div className="flex items-center gap-3">
        {/* Database Status Indicator */}
        <div 
          className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
            isApiConnected === true
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : isApiConnected === false
              ? 'bg-amber-50 border-amber-200 text-amber-700'
              : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}
          title={
            isApiConnected === true
              ? 'Connected to MySQL Database via REST API (Port 5001)'
              : 'Backend server not responding on Port 5001. Using offline cache. Run `npm run server` to sync with MySQL.'
          }
        >
          <span className={`w-2 h-2 rounded-full ${
            isApiConnected === true ? 'bg-emerald-500 animate-pulse' : isApiConnected === false ? 'bg-amber-500' : 'bg-slate-400'
          }`} />
          <span>{isApiConnected === true ? 'DB Live' : isApiConnected === false ? 'Offline Mode' : 'Checking DB...'}</span>
        </div>

        {/* Quick Bill Button */}
        <button
          onClick={() => setActivePage('pos')}
          className="flex items-center gap-2 bg-gradient-to-r from-primary-500 to-sky-600 hover:from-primary-600 hover:to-sky-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-primary-500/20 transition-all transform active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Quick Bill</span>
          <span className="hidden sm:inline text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-mono">F2</span>
        </button>

        {/* Notification Bell Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[11px] font-bold rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                {unreadNotifCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 top-full mt-2 w-84 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50">
              <div className="p-3 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-slate-900">Notifications</h4>
                  {unreadNotifCount > 0 && (
                    <span className="bg-rose-100 text-rose-700 text-[11px] font-bold px-2 py-0.5 rounded-full">
                      {unreadNotifCount} new
                    </span>
                  )}
                </div>
                {unreadNotifCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-xs text-primary-600 hover:underline font-medium"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-sm text-slate-400">
                    No active notifications.
                  </div>
                ) : (
                  notifications.map(notif => {
                    const isExpiry = notif.type === 'EXPIRY';
                    return (
                      <div
                        key={notif.id}
                        onClick={() => {
                          markNotificationAsRead(notif.id);
                          if (isExpiry) {
                            setInventoryTab('expiring');
                          } else {
                            setInventoryTab('low');
                          }
                          setActivePage('inventory');
                          setIsNotifOpen(false);
                        }}
                        className={`p-3.5 hover:bg-slate-50 cursor-pointer transition-colors flex items-start gap-3 ${
                          !notif.isRead ? 'bg-sky-50/30' : ''
                        }`}
                      >
                        <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                          isExpiry ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
                        }`}>
                          {isExpiry ? <Clock className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h5 className="text-xs font-bold text-slate-900 truncate">{notif.title}</h5>
                            <span className="text-[10px] text-slate-400">{notif.timestamp}</span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{notif.message}</p>
                          <span className="text-[11px] text-primary-600 font-medium inline-block mt-1">
                            Click to review in Inventory →
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2 p-1.5 pl-2 pr-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-xs">
              VJ
            </div>
            <div className="hidden md:flex flex-col text-left">
              <span className="text-xs font-bold text-slate-900 leading-tight">Vikram Joshi</span>
              <span className="text-[10px] text-slate-400 font-medium">Store Manager</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-50">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-900">Vikram Joshi</p>
                <p className="text-[11px] text-slate-500">vikram.mgr@pharmdb.io</p>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" /> Licensed Pharmacist
                </div>
              </div>

              <div className="py-1">
                <div className="px-4 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Active Shift
                </div>
                <div className="px-4 py-1 text-xs text-slate-700 flex justify-between">
                  <span>Terminal:</span>
                  <span className="font-semibold">POS Counter #1</span>
                </div>
                <div className="px-4 py-1 text-xs text-slate-700 flex justify-between">
                  <span>Register:</span>
                  <span className="font-semibold text-emerald-600">Open (₹5,000)</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-1 mt-1">
                <button
                  onClick={() => {
                    setActivePage('masters');
                    setIsProfileOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium flex items-center gap-2"
                >
                  <User className="w-3.5 h-3.5" /> Staff & Directory
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
