import React, { useState, useRef } from 'react';
import axios from 'axios';
import { X, Upload, Image as ImageIcon, Loader2 } from 'lucide-react';

const UploadModal = ({ onClose, onSuccess, apiBaseUrl }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select an image to upload.");
      return;
    }

    setIsUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await axios.post(`${apiBaseUrl}/clothes/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onSuccess(response.data);
    } catch (err) {
      console.error(err);
      setError("Failed to process and upload image.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden transform transition-all border border-transparent dark:border-slate-800">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50 transition-colors">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Add to Closet</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6">
          {!preview ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-950/20 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-primary-400 dark:hover:border-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-all h-64 group"
            >
              <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center shadow-sm mb-4 text-primary-500 dark:text-primary-400 group-hover:scale-110 transition-transform">
                <Upload className="w-8 h-8" />
              </div>
              <p className="text-primary-800 dark:text-primary-300 font-medium text-center transition-colors">Click to browse</p>
              <p className="text-primary-600/70 dark:text-primary-400/70 text-sm text-center mt-2 px-4 transition-colors">Upload a clear photo of your clothing item</p>
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 h-64 shadow-inner border border-slate-200 dark:border-slate-700 transition-colors">
              <img src={preview} alt="Preview" className="w-full h-full object-contain" />
              <button 
                onClick={() => { setFile(null); setPreview(''); }}
                className="absolute top-3 right-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm p-2 rounded-full shadow-md text-slate-700 dark:text-slate-300 hover:text-red-500 dark:hover:text-red-400 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <input 
            type="file" 
            accept="image/*" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
          />

          {error && <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg border border-red-100 dark:border-red-800/30 transition-colors">{error}</div>}
          
          <button 
            onClick={handleUpload} 
            disabled={!file || isUploading}
            className="w-full mt-6 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 disabled:cursor-not-allowed text-white font-medium py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md shadow-primary-600/20"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing with AI...
              </>
            ) : (
              <>
                <ImageIcon className="w-5 h-5" />
                Upload & Analyze
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadModal;
