import React, { useState, useEffect } from 'react';
import { Flashcard as IFlashcard, CardType, SupportedLanguage } from '../types';
import { Lightbulb, Code2, HelpCircle, CheckCircle2, XCircle, RotateCw } from 'lucide-react';

interface FlashcardProps {
  card: IFlashcard;
  onResult: (correct: boolean) => void;
  isFlipped: boolean;
  setIsFlipped: (flipped: boolean) => void;
}

const Flashcard: React.FC<FlashcardProps> = ({ card, onResult, isFlipped, setIsFlipped }) => {
  const [hasAnswered, setHasAnswered] = useState(false);

  useEffect(() => {
    // Reset local state when card changes
    setHasAnswered(false);
  }, [card]);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleResult = (e: React.MouseEvent, correct: boolean) => {
    e.stopPropagation();
    if (hasAnswered) return;
    setHasAnswered(true);
    onResult(correct);
    if (!isFlipped) setIsFlipped(true);
  };

  const getCardColor = () => {
    return card.language === SupportedLanguage.PYTHON 
      ? 'border-t-4 border-t-brand-py' 
      : 'border-t-4 border-t-brand-js';
  };

  const getIcon = () => {
    switch(card.type) {
      case CardType.CODE_PREDICT: return <Code2 className="w-5 h-5" />;
      case CardType.BOOLEAN: return <HelpCircle className="w-5 h-5" />;
      default: return <Lightbulb className="w-5 h-5" />;
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto h-[500px] perspective-1000">
      <div 
        className={`relative w-full h-full transition-all duration-500 transform-style-3d cursor-pointer ${isFlipped ? 'rotate-y-180' : ''}`}
        onClick={handleFlip}
      >
        {/* Front of Card */}
        <div className={`absolute w-full h-full bg-white rounded-2xl shadow-xl backface-hidden flex flex-col p-8 ${getCardColor()}`}>
          <div className="flex justify-between items-center mb-6 text-gray-500 text-sm font-medium uppercase tracking-wider">
            <span className="flex items-center gap-2">{getIcon()} {card.type}</span>
            <span className="bg-gray-100 px-3 py-1 rounded-full">{card.topic}</span>
          </div>

          <div className="flex-grow flex flex-col justify-center items-center text-center">
            <h2 className="text-2xl md:text-3xl font-semibold text-gray-800 leading-tight mb-6">
              {card.question}
            </h2>
            
            {card.codeSnippet && (
              <div className="w-full bg-gray-900 rounded-lg p-4 text-left overflow-x-auto shadow-inner border border-gray-700">
                <pre className="font-mono text-sm md:text-base text-gray-200">
                  <code>{card.codeSnippet}</code>
                </pre>
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-center text-gray-400 text-sm animate-pulse">
            点击翻转查看答案
          </div>
        </div>

        {/* Back of Card */}
        <div className={`absolute w-full h-full bg-slate-50 rounded-2xl shadow-xl backface-hidden rotate-y-180 flex flex-col p-8 border-t-4 border-green-500`}>
          <div className="flex justify-between items-center mb-4">
             <span className="text-green-600 font-bold text-sm uppercase tracking-wider">答案解析</span>
             <button onClick={(e) => {e.stopPropagation(); handleFlip();}} className="text-gray-400 hover:text-gray-600">
                <RotateCw className="w-5 h-5" />
             </button>
          </div>

          <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar">
            <h3 className="text-xl font-bold text-gray-900 mb-4">{card.answer}</h3>
            <div className="prose prose-sm text-gray-600">
              <p className="whitespace-pre-wrap">{card.explanation}</p>
            </div>
          </div>

          {!hasAnswered && (
             <div className="mt-6 pt-6 border-t border-gray-200 flex gap-4 justify-center">
                <button 
                  onClick={(e) => handleResult(e, false)}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-100 text-red-700 py-3 rounded-xl hover:bg-red-200 transition-colors font-medium"
                >
                  <XCircle className="w-5 h-5" />
                  没答对 / 需复习
                </button>
                <button 
                  onClick={(e) => handleResult(e, true)}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-100 text-green-700 py-3 rounded-xl hover:bg-green-200 transition-colors font-medium"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  已掌握
                </button>
             </div>
          )}
          {hasAnswered && (
             <div className="mt-6 pt-6 border-t border-gray-200 text-center text-gray-500 font-medium">
               已记录！请继续下一张卡片。
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Flashcard;