import React, { useState, useRef } from 'react';
import { performRawOCR } from '../services/tesseractService';
import { parseReceiptText } from '../services/groqService';
import { ReceiptData } from '../types';

interface ScanScreenProps {
  onAnalyzeComplete: (data: Partial<ReceiptData>, image: string) => void;
}

const ScanScreen: React.FC<ScanScreenProps> = ({ onAnalyzeComplete }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;
    
    setIsProcessing(true);
    setProgress(10);
    setStatusMessage("Initializing OCR engine...");

    try {
      // Step 1: Raw OCR with Tesseract
      setStatusMessage("Reading text from image...");
      setProgress(30);
      const rawText = await performRawOCR(selectedImage);
      
      console.log("Raw OCR Text:", rawText);
      setProgress(60);
      setStatusMessage("Parsing with Groq AI...");

      if (!rawText || rawText.trim().length < 5) {
        throw new Error("Could not read any text from the image. Please try a clearer photo.");
      }

      // Step 2: Parse with Groq
      const data = await parseReceiptText(rawText);
      
      console.log("Parsed Data:", data);
      setProgress(100);
      
      if (!data || Object.keys(data).length === 0) {
        throw new Error("Received empty data from parser.");
      }

      onAnalyzeComplete(data, selectedImage);
    } catch (error: any) {
      console.error("Analysis failed:", error);
      
      let message = "Failed to analyze receipt. Please try again.";
      if (error.message.includes("Groq API Key")) {
        message = "Groq API Key missing. Go to Settings.";
      } else if (error.message.includes("401")) {
        message = "Invalid Groq API Key.";
      } else {
        message = error.message;
      }

      alert(message);
    } finally {
      setIsProcessing(false);
      setProgress(0);
      setStatusMessage('');
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-background-light dark:bg-background-dark">
      <header className="safe-pt px-6 pt-6 pb-4 flex justify-between items-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-20 border-b border-slate-100 dark:border-slate-800">
        <div>
          <p className="text-xs font-bold text-primary uppercase tracking-wider mb-0.5">OCR Scanner</p>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Upload Receipt</h1>
        </div>
        <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 dark:text-slate-400">
          <span className="material-icons-round">history</span>
        </button>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-6 py-6 flex flex-col gap-6">
        <div className="bg-primary/5 dark:bg-primary/10 rounded-xl p-4 flex items-start gap-3 border border-primary/10">
          <span className="material-icons-round text-primary mt-0.5">info</span>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Ensure the receipt is well-lit and flat. The clearer the image, the better the text recognition.
          </p>
        </div>

        <div 
          className="relative group cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-full aspect-[4/5] rounded-xl border-2 border-dashed border-primary/30 hover:border-primary bg-slate-50 dark:bg-slate-800/50 flex flex-col items-center justify-center transition-all duration-300 relative overflow-hidden group-hover:bg-primary/5">
            {selectedImage ? (
              <img src={selectedImage} alt="Selected" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center p-6 transition-opacity duration-300 opacity-100 group-hover:scale-105">
                <div className="w-20 h-20 mx-auto bg-white dark:bg-slate-700 rounded-full shadow-lg flex items-center justify-center mb-4 text-primary">
                  <span className="material-icons-round text-4xl">add_a_photo</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Snap or Upload</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Tap here to take a photo or select from library</p>
                <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/50 dark:bg-slate-700/50 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <span>JPG</span>
                  <span className="w-1 h-1 rounded-full bg-slate-400"></span>
                  <span>PNG</span>
                </div>
              </div>
            )}
            <input 
              ref={fileInputRef}
              accept="image/*" 
              className="hidden" 
              type="file" 
              onChange={handleFileChange}
            />
          </div>
        </div>

        {selectedImage && !isProcessing && (
          <div className="bg-white dark:bg-slate-800 rounded-xl p-3 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
            <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-slate-900">
              <img src={selectedImage} alt="Thumbnail" className="w-full h-full object-cover opacity-80" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{fileName}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Selected just now</p>
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); setSelectedImage(null); }}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              <span className="material-icons-round">delete_outline</span>
            </button>
          </div>
        )}

        {isProcessing && (
          <div className="space-y-2 animate-in fade-in">
            <div className="flex justify-between items-end text-xs font-medium">
              <span className="text-primary animate-pulse">{statusMessage || "Processing..."}</span>
              <span className="text-slate-400">{progress}%</span>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300 rounded-full relative overflow-hidden" 
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-white/20 w-full animate-shimmer -translate-x-full" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)' }}></div>
              </div>
            </div>
          </div>
        )}
      </main>

      <div className="p-6 pb-32 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] z-20">
        <button 
          disabled={!selectedImage || isProcessing}
          onClick={handleAnalyze}
          className="w-full bg-primary hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] transition-all text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2 group"
        >
          <span className="material-icons-round group-hover:animate-bounce">document_scanner</span>
          <span>{isProcessing ? 'Analyzing...' : 'Analyze Receipt'}</span>
        </button>
      </div>
    </div>
  );
};

export default ScanScreen;
