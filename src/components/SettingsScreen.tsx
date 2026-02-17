import React, { useState, useEffect } from 'react';

interface SettingsScreenProps {
  onBack: () => void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack }) => {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    const storedKey = localStorage.getItem('groq_api_key');
    if (storedKey) setApiKey(storedKey);
  }, []);

  const handleSave = () => {
    localStorage.setItem('groq_api_key', apiKey);
    alert('Groq API Key saved!');
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all receipt data? This cannot be undone.')) {
      localStorage.removeItem('lens_receipts');
      window.location.reload();
    }
  };

  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setDarkMode(isDark);
  }, []);

  const toggleDarkMode = () => {
    if (darkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    }
    setDarkMode(!darkMode);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-background-light dark:bg-background-dark">
      <header className="px-4 pt-6 pb-2 safe-top bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md sticky top-0 z-10 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between h-12">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full active:bg-slate-200 dark:active:bg-slate-800 transition-colors">
            <span className="material-icons-round text-slate-600 dark:text-slate-300">chevron_left</span>
          </button>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">Settings</h1>
          <div className="w-10"></div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-6 pb-32 no-scrollbar space-y-8">
        <section>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Appearance</h2>
          <div className="bg-white dark:bg-surface-dark rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <span className="material-icons-round text-slate-600 dark:text-slate-300">{darkMode ? 'dark_mode' : 'light_mode'}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Dark Mode</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Adjust screen brightness</p>
              </div>
            </div>
            <button 
              onClick={toggleDarkMode}
              className={`w-12 h-6 rounded-full transition-colors relative ${darkMode ? 'bg-primary' : 'bg-slate-300'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${darkMode ? 'left-7' : 'left-1'}`}></div>
            </button>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">API Configuration</h2>
          <div className="bg-white dark:bg-surface-dark rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/30 rounded-lg p-3 mb-4 flex gap-2">
              <span className="material-icons-round text-amber-500 text-sm mt-0.5">warning</span>
              <p className="text-[10px] text-amber-800 dark:text-amber-200 leading-tight">
                Your API Key is stored locally on your device. Clearing browser data will remove it. Do not share your key.
              </p>
            </div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Groq API Key</label>
            <div className="relative">
              <input 
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg py-2.5 pl-3 pr-10 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 outline-none"
                placeholder="gsk_..."
              />
              <button 
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <span className="material-icons-round text-lg">{showKey ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
            <p className="text-[10px] text-slate-400 mt-2">
              Get your key from <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="text-primary hover:underline">Groq Console</a>.
            </p>
            <button 
              onClick={handleSave}
              className="mt-4 w-full bg-primary text-white font-bold py-2.5 rounded-lg active:scale-[0.98] transition-transform"
            >
              Save API Key
            </button>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Data Management</h2>
          <div className="bg-white dark:bg-surface-dark rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
            <button 
              onClick={handleClearData}
              className="w-full border border-red-200 dark:border-red-900/30 text-red-500 font-bold py-2.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <span className="material-icons-round">delete_forever</span>
              Clear All Data
            </button>
          </div>
        </section>
        
        <div className="text-center text-xs text-slate-400">
          <p>Expendify v1.0.0</p>
        </div>
      </main>
    </div>
  );
};

export default SettingsScreen;
