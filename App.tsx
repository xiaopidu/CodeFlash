import React, { useState, useEffect, useCallback } from 'react';
import { SupportedLanguage, AppMode, Flashcard as IFlashcard, LearningStats } from './types';
import { generateFlashcards } from './services/geminiService';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Flashcard from './components/Flashcard';
import Stats from './components/Stats';
import { ArrowRight, ArrowLeft, RefreshCw, Loader2, Sparkles, Menu } from 'lucide-react';

// Hardcoded topics for structure in Chinese
const TOPICS = {
  [SupportedLanguage.PYTHON]: [
    '变量与数据类型',
    '列表与字典 (Lists & Dicts)',
    '流程控制 (循环/If)',
    '函数与 Lambda',
    '类与面向对象 (OOP)',
    '异常处理 (Error Handling)'
  ],
  [SupportedLanguage.JAVASCRIPT]: [
    '变量声明 (Let/Const/Var)',
    '数组与对象 (Arrays & Objects)',
    '箭头函数 (Arrow Functions)',
    '异步编程 (Promises & Async)',
    'DOM 操作',
    '事件循环 (Event Loop)'
  ]
};

const App: React.FC = () => {
  // State
  const [language, setLanguage] = useState<SupportedLanguage>(SupportedLanguage.PYTHON);
  const [mode, setMode] = useState<AppMode>(AppMode.LEARN);
  const [topic, setTopic] = useState<string>(TOPICS[SupportedLanguage.PYTHON][0]);
  
  const [cards, setCards] = useState<IFlashcard[]>([]);
  const [mistakes, setMistakes] = useState<IFlashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const [loading, setLoading] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  
  const [stats, setStats] = useState<LearningStats>({
    totalReviewed: 0,
    correctCount: 0,
    mistakeCount: 0,
    streak: 0
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load mistakes from local storage on mount
  useEffect(() => {
    const savedMistakes = localStorage.getItem('codeflash_mistakes');
    if (savedMistakes) {
      setMistakes(JSON.parse(savedMistakes));
    }
  }, []);

  // Save mistakes when changed
  useEffect(() => {
    localStorage.setItem('codeflash_mistakes', JSON.stringify(mistakes));
  }, [mistakes]);

  // Update default topic when language changes
  useEffect(() => {
    setTopic(TOPICS[language][0]);
    setCards([]);
    setCurrentIndex(0);
    setMode(AppMode.LEARN);
  }, [language]);

  // Fetch cards logic
  const fetchCards = useCallback(async () => {
    setLoading(true);
    setCards([]); // Clear current cards
    setCurrentIndex(0);
    setIsFlipped(false);
    
    // Slight delay for visual smoothness
    const fetchedCards = await generateFlashcards(language, topic, 5);
    setCards(fetchedCards);
    setLoading(false);
  }, [language, topic]);

  // Trigger fetch when entering Learn mode or changing topic
  useEffect(() => {
    if (mode === AppMode.LEARN) {
      fetchCards();
    } else if (mode === AppMode.REVIEW_MISTAKES) {
        // Filter mistakes for current language
        const languageMistakes = mistakes.filter(m => m.language === language);
        setCards(languageMistakes);
        setCurrentIndex(0);
        setIsFlipped(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, topic, language, fetchCards]); 
  // Intentional: we only want to fetch when mode/topic changes, not when mistakes list updates

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev + 1), 150); // Delay for transition
    } else {
        // End of deck
        // If learn mode, maybe fetch more? For now, just stay.
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev - 1), 150);
    }
  };

  const handleCardResult = (correct: boolean) => {
    setStats(prev => ({
        totalReviewed: prev.totalReviewed + 1,
        correctCount: correct ? prev.correctCount + 1 : prev.correctCount,
        mistakeCount: !correct ? prev.mistakeCount + 1 : prev.mistakeCount,
        streak: correct ? prev.streak + 1 : 0
    }));

    if (!correct) {
        const currentCard = cards[currentIndex];
        // Add to mistakes if not already there
        setMistakes(prev => {
            if (!prev.find(m => m.id === currentCard.id)) {
                return [...prev, { ...currentCard, isMistake: true }];
            }
            return prev;
        });
    } else if (mode === AppMode.REVIEW_MISTAKES) {
        // If in review mode and got it right, remove from mistakes!
        const currentCard = cards[currentIndex];
        setMistakes(prev => prev.filter(m => m.id !== currentCard.id));
        
        // Note: We don't remove it from the *current* card view immediately to avoid jumping UI
        // It will disappear next time they enter review mode.
    }
  };

  const currentCard = cards[currentIndex];
  const isEndOfDeck = currentIndex === cards.length - 1;

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans">
      <Header currentLanguage={language} setLanguage={setLanguage} />
      
      <div className="flex flex-1 overflow-hidden relative">
        {/* Mobile Menu Toggle */}
        <button 
            className="md:hidden absolute top-4 left-4 z-30 p-2 bg-white rounded-lg shadow-sm border"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
            <Menu size={20} />
        </button>

        {/* Sidebar (Responsive) */}
        <div className={`
            absolute md:relative z-20 h-full transition-transform duration-300 transform 
            ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} 
            md:translate-x-0 bg-white shadow-xl md:shadow-none
        `}>
             <Sidebar 
                currentMode={mode} 
                setMode={(m) => { setMode(m); setMobileMenuOpen(false); }}
                language={language}
                currentTopic={topic}
                setTopic={(t) => { setTopic(t); setMobileMenuOpen(false); }}
                topics={TOPICS}
                mistakeCount={mistakes.filter(m => m.language === language).length}
            />
        </div>

        {/* Overlay for mobile sidebar */}
        {mobileMenuOpen && (
            <div 
                className="absolute inset-0 bg-black/20 z-10 md:hidden backdrop-blur-sm"
                onClick={() => setMobileMenuOpen(false)}
            />
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col items-center">
            <div className="max-w-4xl w-full flex flex-col md:flex-row gap-8">
                {/* Left/Top: Flashcard Area */}
                <div className="flex-1 flex flex-col">
                    <div className="mb-6 flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">
                                {mode === AppMode.LEARN ? topic : '错题回顾'}
                            </h2>
                            <p className="text-gray-500 text-sm mt-1">
                                {cards.length > 0 ? `第 ${currentIndex + 1} / ${cards.length} 张卡片` : '暂无卡片'}
                            </p>
                        </div>
                        {mode === AppMode.LEARN && (
                             <button 
                                onClick={fetchCards} 
                                disabled={loading}
                                className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 text-sm font-medium disabled:opacity-50"
                            >
                                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                                重新生成
                            </button>
                        )}
                    </div>

                    <div className="flex-1 min-h-[500px] relative">
                        {loading ? (
                            <div className="w-full h-[500px] bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-gray-400">
                                <Loader2 className="w-10 h-10 animate-spin mb-4 text-indigo-500" />
                                <p className="font-medium animate-pulse">正在生成题目...</p>
                            </div>
                        ) : cards.length > 0 ? (
                            <Flashcard 
                                card={currentCard} 
                                onResult={handleCardResult} 
                                isFlipped={isFlipped}
                                setIsFlipped={setIsFlipped}
                            />
                        ) : (
                            <div className="w-full h-[500px] bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                                {mode === AppMode.REVIEW_MISTAKES ? (
                                    <>
                                        <Sparkles className="w-12 h-12 text-yellow-400 mb-4" />
                                        <h3 className="text-lg font-bold text-gray-700">太棒了！</h3>
                                        <p>{language} 暂无错题记录。继续保持！</p>
                                        <button 
                                            onClick={() => setMode(AppMode.LEARN)}
                                            className="mt-6 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
                                        >
                                            进入学习模式
                                        </button>
                                    </>
                                ) : (
                                    <div className="text-red-400">加载失败，请重试。</div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Navigation Controls */}
                    <div className="mt-8 flex justify-between items-center max-w-2xl mx-auto w-full px-4">
                        <button 
                            onClick={handlePrev} 
                            disabled={currentIndex === 0 || loading || cards.length === 0}
                            className="p-3 rounded-full bg-white border border-gray-200 text-gray-600 disabled:opacity-30 hover:bg-gray-50 hover:shadow-md transition-all"
                        >
                            <ArrowLeft size={24} />
                        </button>

                        <div className="h-1.5 flex-1 mx-8 bg-gray-200 rounded-full overflow-hidden">
                             <div 
                                className="h-full bg-indigo-500 transition-all duration-300"
                                style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
                             />
                        </div>

                        <button 
                             onClick={handleNext}
                             disabled={isEndOfDeck || loading || cards.length === 0}
                             className="p-3 rounded-full bg-indigo-600 border border-indigo-600 text-white disabled:opacity-30 disabled:bg-gray-200 disabled:border-gray-200 disabled:text-gray-400 hover:bg-indigo-700 hover:shadow-md transition-all"
                        >
                            <ArrowRight size={24} />
                        </button>
                    </div>
                </div>

                {/* Right/Bottom: Stats Panel */}
                <div className="w-full md:w-80 shrink-0">
                    <Stats stats={stats} />
                    
                    {/* Quick Info Panel */}
                    <div className="bg-indigo-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
                         <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Sparkles size={100} />
                         </div>
                         <h3 className="font-bold text-lg mb-2">学习小贴士</h3>
                         <p className="text-indigo-200 text-sm leading-relaxed">
                            {language === SupportedLanguage.PYTHON 
                                ? "Python 使用缩进来定义代码块，这与 JS 使用大括号不同。保持一致的缩进非常重要！" 
                                : "JavaScript 是单线程的，但它使用事件循环（Event Loop）来高效地处理异步操作。"}
                         </p>
                    </div>
                </div>
            </div>
        </main>
      </div>
    </div>
  );
};

export default App;