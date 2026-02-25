import React, { useState, useRef, useEffect } from 'react';
import { Check, X, RotateCcw, Wand2, Type, FileDown, FileText } from 'lucide-react';
import { motion } from 'motion/react';
import { performOCR } from '../services/gemini';

interface ImageEditorProps {
  image: string;
  onSave: (processedImage: string, ocrText: string) => void;
  onCancel: () => void;
}

export default function ImageEditor({ image, onSave, onCancel }: ImageEditorProps) {
  const [filter, setFilter] = useState<'none' | 'grayscale' | 'contrast' | 'magic' | 'bw'>('none');
  const [isProcessing, setIsProcessing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    applyFilter();
  }, [filter, image]);

  const applyFilter = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      if (filter === 'grayscale') {
        for (let i = 0; i < data.length; i += 4) {
          const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
          data[i] = avg;
          data[i + 1] = avg;
          data[i + 2] = avg;
        }
      } else if (filter === 'bw') {
        // True Black & White (Thresholding)
        for (let i = 0; i < data.length; i += 4) {
          const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
          const val = avg > 128 ? 255 : 0;
          data[i] = val;
          data[i + 1] = val;
          data[i + 2] = val;
        }
      } else if (filter === 'contrast') {
        const factor = (259 * (128 + 255)) / (255 * (259 - 128));
        for (let i = 0; i < data.length; i += 4) {
          data[i] = factor * (data[i] - 128) + 128;
          data[i + 1] = factor * (data[i + 1] - 128) + 128;
          data[i + 2] = factor * (data[i] - 128) + 128;
        }
      } else if (filter === 'magic') {
        // Magic Color: Boost saturation and contrast
        for (let i = 0; i < data.length; i += 4) {
          // Increase contrast
          data[i] = (data[i] - 128) * 1.2 + 128;
          data[i + 1] = (data[i + 1] - 128) * 1.2 + 128;
          data[i + 2] = (data[i + 2] - 128) * 1.2 + 128;
          
          // Boost brightness slightly
          data[i] += 10;
          data[i + 1] += 10;
          data[i + 2] += 10;
        }
      }

      ctx.putImageData(imageData, 0, 0);
    };
    img.src = image;
  };

  const handleSave = async () => {
    setIsProcessing(true);
    try {
      const processedImage = canvasRef.current?.toDataURL('image/png') || image;
      const ocrText = await performOCR(processedImage);
      onSave(processedImage, ocrText);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed inset-0 bg-slate-900 z-50 flex flex-col"
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
        <button onClick={onCancel} className="text-white/70 hover:text-white">
          <X size={24} />
        </button>
        <h2 className="text-white font-medium">Edit Scan</h2>
        <button 
          onClick={handleSave} 
          disabled={isProcessing}
          className="bg-emerald-500 text-white px-4 py-1.5 rounded-full flex items-center gap-2 hover:bg-emerald-600 disabled:opacity-50"
        >
          {isProcessing ? <RotateCcw className="animate-spin" size={18} /> : <Check size={18} />}
          {isProcessing ? 'Processing...' : 'Save'}
        </button>
      </div>

      <div className="flex-1 p-4 flex items-center justify-center overflow-auto">
        <canvas ref={canvasRef} className="max-w-full max-h-full shadow-2xl rounded-sm" />
      </div>

      <div className="h-24 bg-slate-800/50 backdrop-blur-xl border-t border-white/10 flex items-center justify-center gap-6 px-4">
        <FilterButton 
          active={filter === 'none'} 
          onClick={() => setFilter('none')} 
          icon={<RotateCcw size={20} />} 
          label="Original" 
        />
        <FilterButton 
          active={filter === 'magic'} 
          onClick={() => setFilter('magic')} 
          icon={<Wand2 size={20} />} 
          label="Magic Color" 
        />
        <FilterButton 
          active={filter === 'grayscale'} 
          onClick={() => setFilter('grayscale')} 
          icon={<Type size={20} />} 
          label="Grayscale" 
        />
        <FilterButton 
          active={filter === 'bw'} 
          onClick={() => setFilter('bw')} 
          icon={<FileText size={20} />} 
          label="B&W" 
        />
      </div>
    </motion.div>
  );
}

function FilterButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1.5 transition-all ${active ? 'text-emerald-400 scale-110' : 'text-white/50 hover:text-white/80'}`}
    >
      <div className={`p-3 rounded-xl ${active ? 'bg-emerald-500/20' : 'bg-white/5'}`}>
        {icon}
      </div>
      <span className="text-[10px] uppercase tracking-wider font-bold">{label}</span>
    </button>
  );
}
