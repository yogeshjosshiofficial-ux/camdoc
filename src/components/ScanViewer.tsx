import React from 'react';
import { X, Download, FileText, Share2, Copy } from 'lucide-react';
import { Scan } from '../types';
import { motion } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { jsPDF } from 'jspdf';

interface ScanViewerProps {
  scan: Scan;
  onClose: () => void;
}

export default function ScanViewer({ scan, onClose }: ScanViewerProps) {
  const downloadPDF = () => {
    const doc = new jsPDF();
    const img = new Image();
    img.onload = () => {
      const imgWidth = 190;
      const imgHeight = (img.height * imgWidth) / img.width;
      doc.addImage(scan.image_data, 'PNG', 10, 10, imgWidth, imgHeight);
      
      if (scan.ocr_text) {
        doc.addPage();
        doc.setFontSize(12);
        const splitText = doc.splitTextToSize(scan.ocr_text, 180);
        doc.text(splitText, 10, 20);
      }
      
      doc.save(`${scan.name}.pdf`);
    };
    img.src = scan.image_data;
  };

  const copyText = () => {
    if (scan.ocr_text) {
      navigator.clipboard.writeText(scan.ocr_text);
      alert('Text copied to clipboard!');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 bg-slate-900/95 backdrop-blur-sm z-50 flex flex-col"
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
        <button onClick={onClose} className="text-white/70 hover:text-white">
          <X size={24} />
        </button>
        <h2 className="text-white font-medium truncate max-w-[200px]">{scan.name}</h2>
        <div className="flex items-center gap-2">
          <button onClick={downloadPDF} className="p-2 text-white/70 hover:text-emerald-400 transition-colors">
            <Download size={22} />
          </button>
          <button className="p-2 text-white/70 hover:text-emerald-400 transition-colors">
            <Share2 size={22} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div className="bg-white rounded-lg shadow-2xl overflow-hidden max-w-2xl mx-auto">
          <img 
            src={scan.image_data} 
            alt={scan.name} 
            className="w-full h-auto"
            referrerPolicy="no-referrer"
          />
        </div>

        {scan.ocr_text && (
          <div className="max-w-2xl mx-auto bg-slate-800 rounded-2xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-emerald-400">
                <FileText size={20} />
                <span className="font-semibold uppercase tracking-wider text-xs">Extracted Text</span>
              </div>
              <button 
                onClick={copyText}
                className="flex items-center gap-1.5 text-xs text-white/50 hover:text-white transition-colors"
              >
                <Copy size={14} />
                Copy
              </button>
            </div>
            <div className="prose prose-invert prose-sm max-w-none text-slate-300">
              <ReactMarkdown>{scan.ocr_text}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
