import React from 'react';
import { FileText, Trash2, Calendar, ChevronRight, Check } from 'lucide-react';
import { Scan } from '../types';
import { motion } from 'motion/react';

interface ScanHistoryProps {
  scans: Scan[];
  isSelectionMode: boolean;
  selectedIds: number[];
  onToggleSelection: (id: number) => void;
  onSelect: (scan: Scan) => void;
  onDelete: (id: number) => void;
}

export default function ScanHistory({ scans, isSelectionMode, selectedIds, onToggleSelection, onSelect, onDelete }: ScanHistoryProps) {
  if (scans.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
        <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center mb-4">
          <FileText size={40} className="text-slate-400" />
        </div>
        <h3 className="text-lg font-medium text-slate-600">No scans yet</h3>
        <p className="text-sm mt-1">Tap the camera button to start scanning documents.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {scans.map((scan, index) => {
        const isSelected = selectedIds.includes(scan.id);
        return (
          <motion.div
            key={scan.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`bg-white rounded-2xl p-4 shadow-sm border transition-all cursor-pointer flex items-center gap-4 group ${isSelected ? 'border-emerald-500 ring-2 ring-emerald-500/10' : 'border-slate-100 hover:shadow-md'}`}
            onClick={() => onSelect(scan)}
          >
            {isSelectionMode && (
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300'}`}>
                {isSelected && <Check size={14} className="text-white" />}
              </div>
            )}

            <div className="w-16 h-20 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0 border border-slate-200">
            <img 
              src={scan.image_data} 
              alt={scan.name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-slate-800 truncate">{scan.name}</h4>
            <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                {new Date(scan.created_at).toLocaleDateString()}
              </span>
              <span className="flex items-center gap-1">
                <FileText size={12} />
                {scan.ocr_text ? 'OCR Ready' : 'Image Only'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDelete(scan.id);
              }}
              className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
            >
              <Trash2 size={18} />
            </button>
            <ChevronRight size={20} className="text-slate-300 group-hover:text-emerald-500 transition-colors" />
          </div>
        </motion.div>
      );
    })}
  </div>
  );
}
