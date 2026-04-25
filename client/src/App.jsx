import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Camera, Sparkles, Moon, Sun } from 'lucide-react';
import UploadModal from './components/UploadModal';
import WardrobeGallery from './components/WardrobeGallery';
import ChatInterface from './components/ChatInterface';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [items, setItems] = useState([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const fetchItems = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/clothes`);
      setItems(response.data);
    } catch (error) {
      console.error("Failed to fetch clothes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleUploadSuccess = (newItem) => {
    setItems(prev => [...prev, newItem]);
    setIsUploadOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary-600 dark:text-primary-500" />
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">Closet Genie</h1>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium ml-8">Your AI Genie for the Perfect Outfit</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => setIsUploadOpen(true)}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-full font-medium transition-colors shadow-sm"
          >
            <Camera className="w-4 h-4" />
            Add Item
          </button>
        </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-2/3 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 transition-colors">My Closet</h2>
            <span className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 px-3 py-1 rounded-full text-sm font-medium shadow-sm transition-colors">
              {items.length} items
            </span>
          </div>
          {isLoading ? (
            <div className="flex justify-center items-center h-64 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 dark:border-primary-500"></div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex-1 transition-colors">
                <WardrobeGallery items={items} />
            </div>
          )}
        </div>
        
        <div className="w-full lg:w-1/3 flex flex-col">
           <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6 transition-colors">Stylist</h2>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex-1 overflow-hidden flex flex-col h-[600px] lg:h-auto transition-colors">
             <ChatInterface apiBaseUrl={API_BASE_URL} />
          </div>
        </div>
      </main>

      {isUploadOpen && (
        <UploadModal 
          onClose={() => setIsUploadOpen(false)} 
          onSuccess={handleUploadSuccess}
          apiBaseUrl={API_BASE_URL}
        />
      )}
    </div>
  );
}

export default App;
