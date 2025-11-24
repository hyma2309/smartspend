import React, { useState, useRef } from 'react';
import { UploadCloud, Loader2, CheckCircle, XCircle, Plus, Image as ImageIcon } from 'lucide-react';
import { parseReceipt } from '../services/gemini';
import { storageService } from '../services/storage';
import { Category, Expense, OCRResult } from '../types';

interface ReceiptUploaderProps {
  onExpenseAdded: () => void;
  currency: string;
}

export const ReceiptUploader: React.FC<ReceiptUploaderProps> = ({ onExpenseAdded, currency }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<OCRResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state for manual editing after OCR
  const [formState, setFormState] = useState({
    merchant: '',
    amount: '',
    date: '',
    category: Category.OTHER,
  });

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (JPG, PNG).');
      return;
    }

    setError(null);
    setIsLoading(true);
    setParsedData(null);

    // Create local preview
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      setPreviewUrl(base64);

      try {
        // Call Gemini Service
        const result = await parseReceipt(base64);
        setParsedData(result);
        setFormState({
          merchant: result.merchant,
          amount: result.amount.toString(),
          date: result.date,
          category: (result.category as Category) || Category.OTHER,
        });
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleSave = () => {
    if (!formState.merchant || !formState.amount) return;

    storageService.addExpense({
      merchant: formState.merchant,
      amount: parseFloat(formState.amount),
      date: formState.date,
      category: formState.category,
      items: parsedData?.items,
      receiptUrl: previewUrl || undefined,
    });

    onExpenseAdded();
    // Reset
    setPreviewUrl(null);
    setParsedData(null);
    setFormState({ merchant: '', amount: '', date: '', category: Category.OTHER });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Upload Receipt</h2>
        <p className="text-gray-500">AI-powered parsing will extract details automatically.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Upload Area */}
        <div className="space-y-4">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`
              border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200
              ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'}
              ${isLoading ? 'opacity-50 pointer-events-none' : ''}
            `}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
            />
            
            {isLoading ? (
              <div className="flex flex-col items-center py-4">
                <Loader2 className="animate-spin text-indigo-600 mb-3" size={48} />
                <p className="text-indigo-600 font-medium">Analyzing receipt with Gemini AI...</p>
              </div>
            ) : previewUrl ? (
               <div className="relative">
                 <img src={previewUrl} alt="Preview" className="max-h-64 mx-auto rounded-lg shadow-md" />
                 <div className="mt-4 flex justify-center">
                   <button 
                     onClick={(e) => { e.stopPropagation(); setPreviewUrl(null); setParsedData(null); }}
                     className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
                   >
                     <XCircle size={16} /> Remove
                   </button>
                 </div>
               </div>
            ) : (
              <div className="py-4">
                <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-600">
                  <UploadCloud size={32} />
                </div>
                <p className="text-lg font-semibold text-gray-700">Click or Drag receipt here</p>
                <p className="text-sm text-gray-500 mt-2">Supports JPG, PNG</p>
              </div>
            )}
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2">
              <XCircle size={20} />
              {error}
            </div>
          )}
        </div>

        {/* Right: Extracted Data Form */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
           <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
             <ImageIcon size={20} className="text-indigo-500" />
             Expense Details
           </h3>

           {parsedData || formState.merchant ? (
             <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Merchant</label>
                  <input
                    type="text"
                    value={formState.merchant}
                    onChange={(e) => setFormState({ ...formState, merchant: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={formState.date}
                      onChange={(e) => setFormState({ ...formState, date: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Amount ({currency})</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formState.amount}
                      onChange={(e) => setFormState({ ...formState, amount: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={formState.category}
                    onChange={(e) => setFormState({ ...formState, category: e.target.value as Category })}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    {Object.values(Category).map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                {parsedData?.items && parsedData.items.length > 0 && (
                  <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-600">
                    <p className="font-semibold mb-2">Detected Items:</p>
                    <ul className="list-disc pl-4 space-y-1">
                      {parsedData.items.map((item, i) => (
                        <li key={i} className="flex justify-between">
                          <span>{item.name}</span>
                          <span>{item.price.toFixed(2)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-4">
                  <button
                    onClick={handleSave}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg font-semibold shadow-md transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={20} />
                    Confirm & Save Expense
                  </button>
                </div>
             </div>
           ) : (
             <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-2 min-h-[300px]">
                <ReceiptIcon className="w-12 h-12 opacity-20" />
                <p>Upload a receipt to auto-fill details</p>
                <button 
                  onClick={() => setFormState({...formState, merchant: 'New Expense'})} // quick hack to show form
                  className="text-indigo-600 text-sm font-medium hover:underline"
                >
                  Or enter manually
                </button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

const ReceiptIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17V7"/>
  </svg>
);