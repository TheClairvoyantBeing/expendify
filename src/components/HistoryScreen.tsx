import React from 'react';
import { ReceiptData } from '../types';

interface HistoryScreenProps {
  receipts: ReceiptData[];
  onSelectReceipt: (receipt: ReceiptData) => void;
  onDelete: (id: string) => void;
  onSettings?: () => void;
}

const HistoryScreen: React.FC<HistoryScreenProps> = ({ receipts, onSelectReceipt, onDelete, onSettings }) => {
  const totalExpenses = receipts.reduce((sum, r) => sum + r.total, 0);

  const handleExport = () => {
    const dataStr = JSON.stringify(receipts, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = 'expendify_data.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  return (
    <div className="flex-1 flex flex-col h-full pt-12 pb-24 overflow-y-auto no-scrollbar">
      <header className="px-6 pb-6 pt-2 sticky top-0 z-40 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md">
        <div className="flex justify-between items-end mb-4">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-0.5">Welcome back</p>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Receipts</h1>
          </div>
          <button 
            onClick={onSettings}
            className="w-10 h-10 rounded-full bg-white dark:bg-surface-dark shadow-sm border border-gray-100 dark:border-white/5 flex items-center justify-center text-primary"
          >
            <span className="material-icons-round">settings</span>
          </button>
        </div>

        <div className="flex gap-3 mb-6">
          <div className="flex-1 bg-primary text-white p-4 rounded-2xl shadow-lg relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full blur-2xl"></div>
            <p className="text-primary-100 text-xs font-medium mb-1 opacity-80">Total Expenses</p>
            <h2 className="text-2xl font-bold">${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h2>
            <div className="flex items-center gap-1 mt-2 text-white/80 text-xs">
              <span className="material-icons-round text-sm">trending_up</span>
              <span>+12% this month</span>
            </div>
          </div>
          <div className="flex-1 bg-white dark:bg-surface-dark p-4 rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm">
            <p className="text-gray-500 dark:text-gray-400 text-xs font-medium mb-1">Scanned</p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{receipts.length}</h2>
            <div className="flex items-center gap-1 mt-2 text-primary text-xs font-medium">
              <span className="material-icons-round text-sm">receipt_long</span>
              <span>Receipts</span>
            </div>
          </div>
        </div>

        <button 
          onClick={handleExport}
          className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3.5 px-4 rounded-xl font-semibold shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
        >
          <span className="material-icons-round text-xl">ios_share</span>
          Export All as JSON
        </button>
      </header>

      <div className="px-6 py-2 mb-4">
        <div className="relative">
          <span className="material-icons-round absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
          <input 
            className="w-full bg-white dark:bg-surface-dark border-none ring-1 ring-gray-200 dark:ring-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-gray-700 dark:text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-primary/50 outline-none" 
            placeholder="Search store or date..." 
            type="text"
          />
        </div>
      </div>

      <div className="px-6 grid grid-cols-2 gap-4 pb-8">
        {receipts.map((receipt) => (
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
              <h3 className="font-bold text-gray-900 dark:text-white truncate">{receipt.storeName}</h3>
              <p className="text-xs text-gray-400">{receipt.date}</p>
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50 dark:border-white/5">
              <span className="text-primary font-bold text-lg">${receipt.total.toFixed(2)}</span>
              <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                <button className="w-7 h-7 flex items-center justify-center rounded-full bg-primary/10 hover:bg-primary/20 text-primary transition-colors">
                  <span className="material-icons-round text-sm">download</span>
                </button>
                <button 
                  onClick={() => onDelete(receipt.id)}
                  className="w-7 h-7 flex items-center justify-center rounded-full bg-red-50 dark:bg-red-500/10 hover:bg-red-100 text-red-500 transition-colors"
                >
                  <span className="material-icons-round text-sm">delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center justify-center pb-8 text-gray-400">
        <span className="material-icons-round text-2xl mb-2 opacity-50">check_circle_outline</span>
        <p className="text-xs font-medium">You're all caught up</p>
      </div>
    </div>
  );
};

export default HistoryScreen;
