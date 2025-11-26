import React from 'react';
import { SupportedLanguage } from '../types';
import { Code, Terminal } from 'lucide-react';

interface HeaderProps {
  currentLanguage: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
}

const Header: React.FC<HeaderProps> = ({ currentLanguage, setLanguage }) => {
  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center px-6 justify-between shrink-0 z-20 relative">
      <div className="flex items-center gap-2">
        <div className="bg-indigo-600 p-2 rounded-lg text-white">
          <Terminal size={20} />
        </div>
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
          CodeFlash
        </h1>
      </div>

      <div className="flex bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setLanguage(SupportedLanguage.PYTHON)}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
            currentLanguage === SupportedLanguage.PYTHON
              ? 'bg-white text-blue-700 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          Python
        </button>
        <button
          onClick={() => setLanguage(SupportedLanguage.JAVASCRIPT)}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
            currentLanguage === SupportedLanguage.JAVASCRIPT
              ? 'bg-white text-yellow-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
          JavaScript
        </button>
      </div>
    </header>
  );
};

export default Header;