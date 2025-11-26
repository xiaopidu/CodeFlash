import React from 'react';
import { AppMode, SupportedLanguage } from '../types';
import { BookOpen, AlertTriangle, Layers, Hash, Braces, BrainCircuit, Box } from 'lucide-react';

interface SidebarProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
  language: SupportedLanguage;
  currentTopic: string;
  setTopic: (topic: string) => void;
  topics: Record<string, string[]>;
  mistakeCount: number;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentMode, 
  setMode, 
  language, 
  currentTopic, 
  setTopic,
  topics,
  mistakeCount
}) => {
  const currentTopics = topics[language];

  const getIconForTopic = (index: number) => {
    const icons = [<Layers size={16}/>, <Hash size={16}/>, <Braces size={16}/>, <Box size={16}/>, <BrainCircuit size={16}/>];
    return icons[index % icons.length];
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-full flex flex-col shrink-0 hidden md:flex">
      <div className="p-6">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">学习模式</h2>
        <div className="space-y-2">
          <button
            onClick={() => setMode(AppMode.LEARN)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              currentMode === AppMode.LEARN
                ? 'bg-indigo-50 text-indigo-700 font-semibold ring-1 ring-indigo-200'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <BookOpen size={18} />
            学习新知
          </button>
          
          <button
            onClick={() => setMode(AppMode.REVIEW_MISTAKES)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all justify-between ${
              currentMode === AppMode.REVIEW_MISTAKES
                ? 'bg-red-50 text-red-700 font-semibold ring-1 ring-red-200'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
                <AlertTriangle size={18} />
                <span>错题回顾</span>
            </div>
            {mistakeCount > 0 && (
                <span className="bg-red-100 text-red-600 text-xs py-0.5 px-2 rounded-full font-bold">
                    {mistakeCount}
                </span>
            )}
          </button>
        </div>
      </div>

      <div className="p-6 pt-0 flex-1 overflow-y-auto custom-scrollbar">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">知识点 ({language})</h2>
        <div className="space-y-1">
            {currentTopics.map((topic, idx) => (
                <button
                    key={topic}
                    onClick={() => {
                        setMode(AppMode.LEARN); // Switch to learn mode when topic clicked
                        setTopic(topic);
                    }}
                    className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                        currentTopic === topic && currentMode === AppMode.LEARN
                            ? 'bg-gray-100 text-gray-900 font-medium'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                >
                    <span className={currentTopic === topic ? 'text-indigo-500' : 'text-gray-400'}>
                        {getIconForTopic(idx)}
                    </span>
                    {topic}
                </button>
            ))}
        </div>
      </div>
      
      <div className="p-4 border-t border-gray-100 text-xs text-gray-400 text-center">
        由 Google Gemini 驱动
      </div>
    </aside>
  );
};

export default Sidebar;