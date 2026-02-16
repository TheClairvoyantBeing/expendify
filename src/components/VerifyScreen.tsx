import React, { useState } from 'react';
import { ReceiptData, ReceiptItem } from '../types';

interface VerifyScreenProps {
  initialData: Partial<ReceiptData>;
  onSave: (data: ReceiptData) => void;
  onBack: () => void;
}

const VerifyScreen: React.FC<VerifyScreenProps> = ({ initialData, onSave, onBack }) => {
  const [activeTab, setActiveTab] = useState<'parsed' | 'raw'>('parsed');
  const [data, setData] = useState<Partial<ReceiptData>>(initialData);

  const updateItem = (id: string, updates: Partial<ReceiptItem>) => {
    setData(prev => ({
      ...prev,
      items: prev.items?.map(it => it.id === id ? { ...it, ...updates } : it)
    }));
  };

  const removeItem = (id: string) => {
    setData(prev => ({
      ...prev,
      items: prev.items?.filter(it => it.id !== id)
    }));
  };

  const addItem = () => {
    const newItem: ReceiptItem = {
      id: `manual-${Date.now()}`,
      name: '',
      price: 0
    };
    setData(prev => ({
      ...prev,
      items: [...(prev.items || []), newItem]
    }));
  };

  const handleSave = () => {
    const finalData: ReceiptData = {
      id: data.id || `rec-${Date.now()}`,
      storeName: data.storeName || 'Unknown Store',
      date: data.date || new Date().toLocaleDateString(),
      time: data.time || '',
      items: data.items || [],
      subtotal: data.subtotal || 0,
      tax: data.tax || 0,
      total: data.total || 0,
      imageUrl: data.imageUrl,
      status: 'scanned'
    };
    onSave(finalData);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-background-light dark:bg-background-dark overflow-hidden">
      <header className="px-4 pt-6 pb-2 safe-top bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md sticky top-0 z-10 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between h-12">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full active:bg-slate-200 dark:active:bg-slate-800 transition-colors">
            <span className="material-icons-round text-slate-600 dark:text-slate-300">chevron_left</span>
          </button>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">Verify Receipt</h1>
          <button className="w-10 h-10 flex items-center justify-center rounded-full active:bg-slate-200 dark:active:bg-slate-800 transition-colors">
            <span className="material-icons-round text-primary">more_horiz</span>
          </button>
        </div>
        
        <div className="mt-4 p-1 bg-slate-200 dark:bg-slate-800 rounded-lg flex relative">
          <div 
            className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white dark:bg-slate-700 rounded shadow-sm z-0 transition-transform duration-200 ${activeTab === 'raw' ? 'translate-x-full' : 'translate-x-0'}`}
          ></div>
          <button 
            onClick={() => setActiveTab('parsed')}
            className={`flex-1 relative z-10 py-1.5 text-sm font-semibold text-center transition-colors ${activeTab === 'parsed' ? 'text-primary' : 'text-slate-500'}`}
          >
            Parsed Data
          </button>
          <button 
            onClick={() => setActiveTab('raw')}
            className={`flex-1 relative z-10 py-1.5 text-sm font-semibold text-center transition-colors ${activeTab === 'raw' ? 'text-primary' : 'text-slate-500'}`}
          >
            Raw Text
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6 pb-32 no-scrollbar">
        {activeTab === 'parsed' ? (
          <div className="bg-white dark:bg-slate-800/50 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden relative">
            <div className="h-2 bg-primary/20 dark:bg-primary/10 w-full relative overflow-hidden">
              <div className="absolute inset-0 opacity-30 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#647ded_10px,#647ded_20px)]"></div>
            </div>

            <div className="p-5 border-b border-dashed border-slate-200 dark:border-slate-700">
              <div className="mb-4">
                <label className="block text-xs font-semibold text-primary uppercase tracking-wider mb-1">Store Name</label>
                <div className="flex items-center gap-2 group">
                  <input 
                    className="w-full bg-transparent text-xl font-bold text-slate-900 dark:text-white border-none p-0 focus:ring-0 placeholder-slate-400" 
                    type="text" 
                    value={data.storeName}
                    onChange={e => setData(prev => ({ ...prev, storeName: e.target.value }))}
                  />
                  <span className="material-icons-round text-slate-300 group-hover:text-primary transition-colors text-sm cursor-pointer">edit</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Date</label>
                  <div className="flex items-center gap-2 group border-b border-transparent hover:border-slate-200 dark:hover:border-slate-600 pb-0.5 transition-colors">
                    <span className="material-icons-round text-slate-400 text-sm">calendar_today</span>
                    <input 
                      className="w-full bg-transparent text-sm font-medium text-slate-700 dark:text-slate-200 border-none p-0 focus:ring-0" 
                      type="text" 
                      value={data.date}
                      onChange={e => setData(prev => ({ ...prev, date: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Time</label>
                  <div className="flex items-center gap-2 group border-b border-transparent hover:border-slate-200 dark:hover:border-slate-600 pb-0.5 transition-colors">
                    <span className="material-icons-round text-slate-400 text-sm">schedule</span>
                    <input 
                      className="w-full bg-transparent text-sm font-medium text-slate-700 dark:text-slate-200 border-none p-0 focus:ring-0" 
                      type="text" 
                      value={data.time}
                      onChange={e => setData(prev => ({ ...prev, time: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Items</h3>
                <span className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full font-medium">Confidence: 94%</span>
              </div>
              
              {data.items?.map((item) => (
                <div key={item.id} className="flex gap-3 items-start group relative">
                  <div className="flex-1">
                    <input 
                      className={`w-full bg-transparent text-sm font-medium text-slate-800 dark:text-slate-200 border-none p-0 focus:ring-0 border-b border-transparent hover:border-slate-200 dark:hover:border-slate-600 focus:border-primary transition-colors ${item.confidence && item.confidence < 0.9 ? 'bg-amber-50 dark:bg-amber-900/10' : ''}`}
                      type="text" 
                      value={item.name}
                      onChange={e => updateItem(item.id, { name: e.target.value })}
                    />
                  </div>
                  <div className="w-20 text-right">
                    <input 
                      className="w-full bg-transparent text-sm font-medium text-slate-800 dark:text-slate-200 border-none p-0 focus:ring-0 text-right font-mono border-b border-transparent hover:border-slate-200 dark:hover:border-slate-600 focus:border-primary transition-colors"
                      type="number" 
                      step="0.01"
                      value={item.price}
                      onChange={e => updateItem(item.id, { price: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="text-slate-300 hover:text-red-500 transition-colors p-1 rounded-full opacity-0 group-hover:opacity-100 absolute -right-8"
                  >
                    <span className="material-icons-round text-lg">close</span>
                  </button>
                </div>
              ))}

              <button 
                onClick={addItem}
                className="w-full py-2 flex items-center justify-center gap-2 text-sm text-primary font-medium hover:bg-primary/5 rounded-lg border border-dashed border-primary/30 hover:border-primary transition-all mt-4"
              >
                <span className="material-icons-round text-lg">add</span>
                Add Missing Item
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/30 p-5 border-t border-slate-200 dark:border-slate-700">
              <div className="flex justify-between items-center mb-2 text-sm text-slate-500 dark:text-slate-400">
                <span>Subtotal</span>
                <span className="font-mono">${data.subtotal?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center mb-4 text-sm text-slate-500 dark:text-slate-400">
                <span>Tax</span>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-slate-300 cursor-pointer hover:text-primary">Edit</span>
                  <input 
                    className="w-16 bg-transparent text-right font-mono border-b border-slate-200 dark:border-slate-600 focus:border-primary p-0 text-sm focus:ring-0" 
                    type="number"
                    step="0.01"
                    value={data.tax}
                    onChange={e => setData(prev => ({ ...prev, tax: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
              </div>
              <div className="flex justify-between items-end pt-4 border-t border-slate-200 dark:border-slate-700">
                <span className="text-base font-bold text-slate-900 dark:text-white">Total</span>
                <div className="flex items-center gap-1 text-primary">
                  <span className="text-lg font-bold">$</span>
                  <input 
                    className="w-24 bg-transparent text-right text-2xl font-bold border-none p-0 focus:ring-0 text-primary" 
                    type="number"
                    step="0.01"
                    value={data.total}
                    onChange={e => setData(prev => ({ ...prev, total: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
              </div>
            </div>
            
            <div className="h-4 bg-transparent relative w-full overflow-hidden">
              <div className="absolute inset-0 block dark:hidden bg-[radial-gradient(circle,transparent_50%,#f6f6f8_50%)] bg-[length:16px_16px] bg-top bg-repeat-x rotate-180"></div>
              <div className="absolute inset-0 hidden dark:block bg-[radial-gradient(circle,transparent_50%,#111421_50%)] bg-[length:16px_16px] bg-top bg-repeat-x rotate-180"></div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900 text-slate-300 rounded-xl p-4 font-mono text-xs overflow-auto h-[400px] shadow-inner">
            <pre className="whitespace-pre-wrap">
              {data.rawText || "No raw text available."}
            </pre>
          </div>
        )}
        
        <p className="text-center text-xs text-slate-400 mt-6 mb-8 px-8">
          Review the extracted data carefully. Tap on any highlighted field to correct OCR errors before saving.
        </p>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 p-4 pt-2 bg-gradient-to-t from-background-light via-background-light to-transparent dark:from-background-dark dark:via-background-dark safe-bottom z-20">
        <button 
          onClick={handleSave}
          className="w-full bg-primary hover:bg-primary/90 active:scale-[0.98] text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 flex items-center justify-center gap-3 transition-all duration-200"
        >
          <span className="material-icons-round">save_alt</span>
          Save Receipt
        </button>
      </footer>
    </div>
  );
};

export default VerifyScreen;
