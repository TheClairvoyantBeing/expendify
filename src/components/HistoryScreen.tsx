import React, { useState, useMemo } from 'react';
import { ReceiptData } from '../types';

interface HistoryScreenProps {
  receipts: ReceiptData[];
  onSelectReceipt: (receipt: ReceiptData) => void;
  onDelete: (id: string) => void;
  onSettings?: () => void;
}

const HistoryScreen: React.FC<HistoryScreenProps> = ({ receipts, onSelectReceipt, onDelete, onSettings }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredReceipts = useMemo(() => {
    if (!searchQuery.trim()) return receipts;
    const q = searchQuery.toLowerCase();
    return receipts.filter(r => 
      r.storeName.toLowerCase().includes(q) ||
      r.date.toLowerCase().includes(q) ||
      r.items.some(item => item.name.toLowerCase().includes(q))
    );
  }, [receipts, searchQuery]);

  const totalExpenses = receipts.reduce((sum, r) => sum + r.total, 0);

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(receipts, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', 'expendify_expenses.json');
    linkElement.click();
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Store Name', 'Date', 'Time', 'Subtotal', 'Tax', 'Total', 'Item Count', 'Status'];
    const rows = receipts.map(r => [
      `"${r.id}"`,
      `"${r.storeName.replace(/"/g, '""')}"`,
      `"${r.date}"`,
      `"${r.time || ''}"`,
      r.subtotal.toFixed(2),
      r.tax.toFixed(2),
      r.total.toFixed(2),
      r.items.length,
      `"${r.status}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'expendify_expenses.csv');
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex flex-col h-full pt-12 pb-28 overflow-y-auto no-scrollbar">
      <header className="px-6 pb-6 pt-2 sticky top-0 z-40 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md">
        <div className="flex justify-between items-end mb-4">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-0.5">Personal Finances</p>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Expendify</h1>
          </div>
          <button 
            onClick={onSettings}
            className="w-10 h-10 rounded-full bg-white dark:bg-surface-dark shadow-sm border border-gray-100 dark:border-white/5 flex items-center justify-center text-primary hover:scale-105 active:scale-95 transition-all"
            aria-label="Open Settings"
          >
            <span className="material-icons-round">settings</span>
          </button>
        </div>

        <div className="flex gap-3 mb-4">
          <div className="flex-1 bg-primary text-white p-4 rounded-2xl shadow-lg relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full blur-2xl"></div>
            <p className="text-primary-100 text-xs font-medium mb-1 opacity-80">Total Expenses</p>
            <h2 className="text-2xl font-bold">${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
            <div className="flex items-center gap-1 mt-2 text-white/80 text-xs">
              <span className="material-icons-round text-sm">trending_up</span>
              <span>Tracked In App</span>
            </div>
          </div>
          <div className="flex-1 bg-white dark:bg-surface-dark p-4 rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm">
            <p className="text-gray-500 dark:text-gray-400 text-xs font-medium mb-1">Total Logs</p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{receipts.length}</h2>
            <div className="flex items-center gap-1 mt-2 text-primary text-xs font-medium">
              <span className="material-icons-round text-sm">receipt_long</span>
              <span>Receipts</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={handleExportCSV}
            className="flex-1 bg-primary hover:bg-primary-dark text-white py-2.5 px-3 rounded-xl text-xs font-semibold shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
          >
            <span className="material-icons-round text-base">table_view</span>
            Export CSV
          </button>
          <button 
            onClick={handleExportJSON}
            className="flex-1 bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-2.5 px-3 rounded-xl text-xs font-semibold shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
          >
            <span className="material-icons-round text-base">code</span>
            Export JSON
          </button>
        </div>
      </header>

      {/* Live Search Input */}
      <div className="px-6 py-2 mb-2">
        <div className="relative">
          <span className="material-icons-round absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
          <input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-surface-dark border-none ring-1 ring-gray-200 dark:ring-white/10 rounded-xl py-2.5 pl-10 pr-8 text-sm text-gray-700 dark:text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-primary/50 outline-none transition-all" 
            placeholder="Search stores, dates, or items..." 
            type="text"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <span className="material-icons-round text-base">close</span>
            </button>
          )}
        </div>
      </div>

      {/* Receipt Grid */}
      {filteredReceipts.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center text-gray-400">
          <span className="material-icons-round text-4xl mb-2 opacity-50">receipt_long</span>
          <p className="text-sm font-medium">No receipts match your search.</p>
        </div>
      ) : (
        <div className="px-6 grid grid-cols-2 gap-4 pb-8">
          {filteredReceipts.map((receipt) => (
            <div 
              key={receipt.id}
              onClick={() => onSelectReceipt(receipt)}
              className="bg-white dark:bg-surface-dark rounded-2xl p-3 shadow-sm border border-gray-100 dark:border-white/5 group relative overflow-hidden transition-all hover:shadow-md cursor-pointer"
            >
              <div className="aspect-[4/3] bg-gray-100 dark:bg-gray-800 rounded-lg mb-3 overflow-hidden relative">
                {receipt.imageUrl ? (
                  <img src={receipt.imageUrl} alt={receipt.storeName} className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <span className="material-icons-round text-4xl">receipt</span>
                  </div>
                )}
                {receipt.status === 'scanned' && (
                  <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm text-white text-[10px] px-1.5 py-0.5 rounded font-medium">OCR</div>
                )}
              </div>
              <div className="mb-2">
                <h3 className="font-bold text-gray-900 dark:text-white text-sm truncate">{receipt.storeName}</h3>
                <p className="text-gray-400 text-xs">{receipt.date}</p>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-gray-50 dark:border-white/5">
                <span className="font-bold text-primary text-sm">${receipt.total.toFixed(2)}</span>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(receipt.id);
                  }}
                  className="text-gray-400 hover:text-red-500 p-1 rounded-full transition-colors"
                  aria-label="Delete Receipt"
                >
                  <span className="material-icons-round text-base">delete_outline</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryScreen;
