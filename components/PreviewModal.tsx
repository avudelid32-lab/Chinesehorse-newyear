
import React, { useState, useEffect } from 'react';
import { PromptItem } from '../types';
import { GeminiService } from '../services/geminiService';

interface PreviewModalProps {
  item: PromptItem | null;
  onClose: () => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({ item, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (item) {
      generate();
    }
  }, [item]);

  const generate = async () => {
    if (!item) return;
    setLoading(true);
    setError('');
    try {
      const service = new GeminiService();
      const url = await service.generateImagePreview(item.english);
      setImageUrl(url);
    } catch (err) {
      setError('预览图生成失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/20 hover:bg-black/40 rounded-full flex items-center justify-center text-white transition-colors"
        >
          <i className="fas fa-times text-xl"></i>
        </button>

        <div className="p-8">
          <h2 className="text-2xl font-bold text-center mb-6 text-red-600">
            {item.title} - 封面预览
          </h2>

          <div className="aspect-[2/3] max-h-[60vh] mx-auto rounded-2xl overflow-hidden bg-red-50 border-4 border-amber-400 relative shadow-inner">
            {loading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="w-16 h-16 border-4 border-red-600 border-t-amber-400 rounded-full animate-spin mb-4"></div>
                <p className="text-red-600 font-bold animate-pulse">正在绘制2026年瑞马图...</p>
              </div>
            ) : imageUrl ? (
              <img src={imageUrl} alt="AI Generated" className="w-full h-full object-cover" />
            ) : error ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <i className="fas fa-exclamation-circle text-4xl text-red-500 mb-4"></i>
                <p className="text-gray-600">{error}</p>
                <button onClick={generate} className="mt-4 px-6 py-2 bg-red-600 text-white rounded-full">重试</button>
              </div>
            ) : null}
            
            {/* Red Packet Overlays */}
            {!loading && imageUrl && (
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center">
                 <div className="w-16 h-16 bg-amber-400 rounded-full border-4 border-amber-600 flex items-center justify-center text-2xl font-bold text-amber-900 shadow-lg">
                    開
                 </div>
                 <p className="mt-4 text-white text-xs bg-black/30 px-3 py-1 rounded-full">2026 丙午马年</p>
              </div>
            )}
          </div>

          <div className="mt-6 flex gap-4">
             <button 
               onClick={() => {
                 const link = document.createElement('a');
                 link.href = imageUrl;
                 link.download = `hongbao-2026-${item.id}.png`;
                 link.click();
               }}
               disabled={!imageUrl}
               className="flex-1 py-3 rounded-xl bg-amber-500 text-white font-bold hover:bg-amber-600 disabled:opacity-50 transition-colors"
             >
               保存高清设计
             </button>
             <button 
               onClick={onClose}
               className="flex-1 py-3 rounded-xl border-2 border-red-600 text-red-600 font-bold hover:bg-red-50 transition-colors"
             >
               关闭
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};
