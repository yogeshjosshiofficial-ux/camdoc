import React, { useState, useEffect } from 'react';
import { Camera, Plus, Search, Settings, MoreVertical, LayoutGrid, List, Check, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Scan, AppState } from './types';
import CameraView from './components/CameraView';
import ImageEditor from './components/ImageEditor';
import ScanHistory from './components/ScanHistory';
import ScanViewer from './components/ScanViewer';
import { jsPDF } from 'jspdf';

import PerspectiveEditor from './components/PerspectiveEditor';

export default function App() {
  const [state, setState] = useState<AppState | 'perspective'>('history');
  const [scans, setScans] = useState<Scan[]>([]);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [selectedScan, setSelectedScan] = useState<Scan | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchScans();
  }, []);

  const fetchScans = async () => {
    try {
      const res = await fetch('/api/scans');
      const data = await res.json();
      setScans(data);
    } catch (err) {
      console.error("Failed to fetch scans:", err);
    }
  };

  const handleCapture = (image: string) => {
    setRawImage(image);
    setState('perspective');
  };

  const handlePerspectiveComplete = (warpedImage: string) => {
    setCurrentImage(warpedImage);
    setState('editor');
  };

  const handleSaveScan = async (processedImage: string, ocrText: string) => {
    try {
      const name = `Scan ${new Date().toLocaleString()}`;
      const res = await fetch('/api/scans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, image_data: processedImage, ocr_text: ocrText })
      });
      if (res.ok) {
        fetchScans();
        setState('history');
        setCurrentImage(null);
      }
    } catch (err) {
      console.error("Failed to save scan:", err);
    }
  };

  const handleDeleteScan = async (id: number) => {
    if (confirm('Are you sure you want to delete this scan?')) {
      try {
        await fetch(`/api/scans/${id}`, { method: 'DELETE' });
        fetchScans();
      } catch (err) {
        console.error("Failed to delete scan:", err);
      }
    }
  };

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const toggleSelection = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const exportMultiPagePDF = () => {
    const selectedScans = scans.filter(s => selectedIds.includes(s.id));
    if (selectedScans.length === 0) return;

    const doc = new jsPDF();
    let processedCount = 0;

    selectedScans.forEach((scan, index) => {
      const img = new Image();
      img.onload = () => {
        if (index > 0) doc.addPage();
        const imgWidth = 190;
        const imgHeight = (img.height * imgWidth) / img.width;
        doc.addImage(scan.image_data, 'PNG', 10, 10, imgWidth, imgHeight);
        
        processedCount++;
        if (processedCount === selectedScans.length) {
          doc.save(`Combined_Scan_${new Date().getTime()}.pdf`);
          setIsSelectionMode(false);
          setSelectedIds([]);
        }
      };
      img.src = scan.image_data;
    });
  };

  const filteredScans = scans.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (s.ocr_text?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-screen bg-[#f5f5f5] text-slate-900 overflow-hidden">
      {/* Header */}
      <header className="bg-white px-6 py-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Camera className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">LensScan AI</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Document Intelligence</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
            <Settings size={20} />
          </button>
          <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
            <MoreVertical size={20} />
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div className="px-6 py-4 flex items-center gap-2">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search documents or text..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm"
          />
        </div>
        <button 
          onClick={() => {
            setIsSelectionMode(!isSelectionMode);
            setSelectedIds([]);
          }}
          className={`p-3 rounded-2xl border transition-all ${isSelectionMode ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'}`}
        >
          <Check size={20} />
        </button>
      </div>

      {isSelectionMode && selectedIds.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-6 pb-2"
        >
          <button 
            onClick={exportMultiPagePDF}
            className="w-full bg-slate-800 text-white py-3 rounded-2xl flex items-center justify-center gap-2 font-semibold shadow-lg"
          >
            <Download size={20} />
            Export {selectedIds.length} Pages to PDF
          </button>
        </motion.div>
      )}

      {/* Main Content */}
      <ScanHistory 
        scans={filteredScans} 
        isSelectionMode={isSelectionMode}
        selectedIds={selectedIds}
        onToggleSelection={toggleSelection}
        onSelect={(scan) => {
          if (isSelectionMode) {
            toggleSelection(scan.id);
          } else {
            setSelectedScan(scan);
            setState('viewer');
          }
        }}
        onDelete={handleDeleteScan}
      />

      {/* Bottom Navigation / Floating Action Button */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setState('camera')}
          className="bg-emerald-500 text-white w-16 h-16 rounded-full shadow-2xl shadow-emerald-500/40 flex items-center justify-center relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          <Plus size={32} className="relative z-10" />
        </motion.button>
      </div>

      {/* Overlays */}
      <AnimatePresence>
        {state === 'camera' && (
          <CameraView 
            onCapture={handleCapture} 
            onClose={() => setState('history')} 
          />
        )}
        {state === 'perspective' && rawImage && (
          <PerspectiveEditor 
            image={rawImage}
            onComplete={handlePerspectiveComplete}
            onCancel={() => {
              setState('history');
              setRawImage(null);
            }}
          />
        )}
        {state === 'editor' && currentImage && (
          <ImageEditor 
            image={currentImage} 
            onSave={handleSaveScan} 
            onCancel={() => {
              setState('history');
              setCurrentImage(null);
            }} 
          />
        )}
        {state === 'viewer' && selectedScan && (
          <ScanViewer 
            scan={selectedScan} 
            onClose={() => {
              setState('history');
              setSelectedScan(null);
            }} 
          />
        )}
      </AnimatePresence>

      {/* Bottom Bar Background */}
      <div className="h-20 bg-white border-t border-slate-100 flex items-center justify-around px-8">
        <button className="flex flex-col items-center gap-1 text-emerald-500">
          <LayoutGrid size={22} />
          <span className="text-[10px] font-bold uppercase">Files</span>
        </button>
        <div className="w-16" /> {/* Spacer for FAB */}
        <button className="flex flex-col items-center gap-1 text-slate-400 hover:text-slate-600 transition-colors">
          <List size={22} />
          <span className="text-[10px] font-bold uppercase">Recent</span>
        </button>
      </div>
    </div>
  );
}
