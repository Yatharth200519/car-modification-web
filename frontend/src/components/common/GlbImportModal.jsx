import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { UploadCloud, Check, AlertCircle, FileBox, X } from 'lucide-react';

export function GlbImportModal() {
  const { isGlbImportModalOpen, setIsGlbImportModalOpen, loadCustomGlbFile } = useCustomizer();

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isGlbImportModalOpen) return null;

  const handleMount = () => {
    if (selectedFile) {
      loadCustomGlbFile(selectedFile);
      setIsGlbImportModalOpen(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateAndProcessFile = (file) => {
    setError('');
    setSuccess('');

    // Safety validation 1: Extension check
    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith('.glb') && !fileName.endsWith('.gltf') && !fileName.endsWith('.obj')) {
      setError('Invalid file format. Please upload a safe .glb, .gltf, or .obj 3D automotive model file.');
      return;
    }

    // Safety validation 2: Max file size (50 MB)
    const MAX_SIZE = 50 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setError(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 50 MB.`);
      return;
    }

    setSelectedFile(file);
    setSuccess(`Valid 3D car model: ${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB). Ready to render!`);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md glass-card rounded-3xl border border-white/10 shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <div className="p-2 rounded-xl bg-tuner-neon/20 text-tuner-neon">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Import Custom 3D Model</h3>
              <p className="text-[11px] text-slate-400">Load high-fidelity .GLB / .GLTF Indian car models</p>
            </div>
          </div>
          <button
            onClick={() => setIsGlbImportModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drag & Drop Zone */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
            dragActive
              ? 'border-tuner-neon bg-tuner-neon/10'
              : 'border-white/15 bg-carbon-900/60 hover:border-white/30'
          }`}
        >
          <input
            type="file"
            id="glb-input"
            accept=".glb,.gltf,.obj"
            onChange={handleChange}
            className="hidden"
          />

          <FileBox className="w-10 h-10 text-slate-500 mx-auto mb-2" />
          <div className="text-xs font-semibold text-slate-200">
            Drag & drop your 3D Thar or vehicle here
          </div>
          <p className="text-[10px] text-slate-400 mt-1 mb-3">
            Supports binary .glb or .gltf files (max 50MB)
          </p>

          <label
            htmlFor="glb-input"
            className="inline-block px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer transition-colors"
          >
            Browse Computer
          </label>
        </div>

        {/* Error Feedback */}
        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2 rtl:space-x-reverse">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Success Feedback */}
        {success && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center space-x-2 rtl:space-x-reverse">
            <Check className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-white/10 flex justify-end space-x-2 rtl:space-x-reverse">
          <button
            onClick={() => setIsGlbImportModalOpen(false)}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            onClick={handleMount}
            disabled={!selectedFile}
            className="px-5 py-2 rounded-xl bg-tuner-neon text-carbon-950 font-bold text-xs disabled:opacity-50 hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all cursor-pointer"
          >
            Mount in 3D Bay
          </button>
        </div>
      </div>
    </div>
  );
}
