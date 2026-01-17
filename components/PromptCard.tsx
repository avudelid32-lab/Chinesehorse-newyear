
import React from 'react';
import { PromptItem } from '../types';

interface PromptCardProps {
  item: PromptItem;
  onPreview: (item: PromptItem) => void;
}

export const PromptCard: React.FC<PromptCardProps> = ({ item, onPreview }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-red-100 hover:shadow-xl transition-all duration-300 group">
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <span className="bg-red-50 text-red-600 text-xs font-bold px-2 py-1 rounded-full border border-red-200">
            {item.style}
          </span>
          <button 
            onClick={() => onPreview(item)}
            className="text-amber-500 hover:text-amber-600 transition-colors"
          >
            <i className="fas fa-magic text-xl"></i>
          </button>
        </div>
        
        <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-red-600 transition-colors">
          {item.title}
        </h3>
        
        <div className="space-y-3">
          <div>
            <p className="text-sm font-semibold text-gray-500 mb-1">中文提示词</p>
            <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-2 rounded border border-gray-100 italic">
              {item.chinese}
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-500 mb-1">English Prompt</p>
            <p className="text-xs text-gray-500 leading-relaxed bg-gray-50 p-2 rounded border border-gray-100">
              {item.english}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {item.tags.map((tag, idx) => (
            <span key={idx} className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-100">
              #{tag}
            </span>
          ))}
        </div>
      </div>
      
      <button 
        onClick={() => onPreview(item)}
        className="w-full py-3 bg-red-600 text-white font-bold hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
      >
        <i className="fas fa-image"></i>
        生成AI预览预览图
      </button>
    </div>
  );
};
