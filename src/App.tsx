import React, { useState, useEffect } from 'react';
import { AppScreen, ReceiptData } from './types';
import { INITIAL_HISTORY } from './constants';
import HistoryScreen from './components/HistoryScreen';
import ScanScreen from './components/ScanScreen';
import VerifyScreen from './components/VerifyScreen';
import SettingsScreen from './components/SettingsScreen';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>(AppScreen.HISTORY);
  const [receipts, setReceipts] = useState<ReceiptData[]>([]);
  const [pendingReceipt, setPendingReceipt] = useState<{data: Partial<ReceiptData>, image: string} | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('lens_receipts');
    if (saved) {
    if (saved) {
      setReceipts(JSON.parse(saved));
    } else {
      setReceipts(INITIAL_HISTORY);
    }

    const theme = localStorage.getItem('theme');
    if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    if (receipts.length > 0) {
      localStorage.setItem('lens_receipts', JSON.stringify(receipts));
    }
  }, [receipts]);

  const handleAnalyzeComplete = (data: Partial<ReceiptData>, image: string) => {
    setPendingReceipt({ data, image });
    setCurrentScreen(AppScreen.VERIFY);
  };

  const handleSaveReceipt = (data: ReceiptData) => {
    const finalData = { ...data, imageUrl: pendingReceipt?.image || data.imageUrl };
    setReceipts(prev => [finalData, ...prev]);
    setPendingReceipt(null);
    setCurrentScreen(AppScreen.HISTORY);
  };

  const handleDeleteReceipt = (id: string) => {
    setReceipts(prev => prev.filter(r => r.id !== id));
  };

  const handleSelectHistoryReceipt = (receipt: ReceiptData) => {
    setPendingReceipt({ data: receipt, image: receipt.imageUrl || '' });
    setCurrentScreen(AppScreen.VERIFY);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case AppScreen.SCAN:
        return <ScanScreen onAnalyzeComplete={handleAnalyzeComplete} />;
      case AppScreen.VERIFY:
        return (
          <VerifyScreen 
            initialData={pendingReceipt?.data || {}} 
            onSave={handleSaveReceipt} 
            onBack={() => {
              setPendingReceipt(null);
              setCurrentScreen(AppScreen.HISTORY);
            }} 
          />
        );
      case AppScreen.SETTINGS:
        return <SettingsScreen onBack={() => setCurrentScreen(AppScreen.HISTORY)} />;
      case AppScreen.HISTORY:
      default:
        return (
          <HistoryScreen 
            receipts={receipts} 
            onSelectReceipt={handleSelectHistoryReceipt}
            onDelete={handleDeleteReceipt}
            onSettings={() => setCurrentScreen(AppScreen.SETTINGS)}
          />
        );
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-0 md:p-4 bg-slate-200 dark:bg-slate-950">
      <div className="relative w-full max-w-[414px] h-[100dvh] md:h-[896px] bg-background-light dark:bg-background-dark overflow-hidden rounded-none md:rounded-[2.5rem] shadow-2xl md:border-8 border-gray-900 ring-1 ring-gray-400/20">
        
        {renderScreen()}

        {/* Floating Bottom Navigation */}
        {currentScreen !== AppScreen.VERIFY && currentScreen !== AppScreen.SETTINGS && (
          <div className="absolute bottom-6 left-6 right-6 z-50">
            <div className="bg-white/90 dark:bg-surface-dark/90 backdrop-blur-lg rounded-2xl shadow-xl border border-gray-200 dark:border-white/10 p-2 flex justify-between items-center px-6">
              <button 
                onClick={() => setCurrentScreen(AppScreen.HISTORY)}
                className={`flex flex-col items-center justify-center p-2 ${currentScreen === AppScreen.HISTORY ? 'text-primary' : 'text-gray-400'}`}
              >
                <span className="material-icons-round text-2xl">history</span>
                <span className="text-[10px] font-semibold mt-0.5">History</span>
              </button>
              
              <button 
                onClick={() => setCurrentScreen(AppScreen.SCAN)}
                className="relative -top-8 bg-primary hover:bg-primary-dark text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg shadow-primary/40 transition-transform active:scale-95 border-4 border-background-light dark:border-background-dark"
              >
                <span className="material-icons-round text-3xl">add_a_photo</span>
              </button>

              <button 
                onClick={() => setCurrentScreen(AppScreen.SETTINGS)}
                className={`flex flex-col items-center justify-center p-2 ${currentScreen === AppScreen.SETTINGS ? 'text-primary' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'}`}
              >
                <span className="material-icons-round text-2xl">person</span>
                <span className="text-[10px] font-medium mt-0.5">Profile</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
