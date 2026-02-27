import { useState, useEffect, useCallback } from 'react';
import { SearchBar } from './components/SearchBar';
import { QuestionCard } from './components/QuestionCard';
import { ColumnsView } from './components/ColumnsView';
import { generateQuestions } from './services/gemini';
import { Question, CategorizedQuestion, KnowledgeLevel } from './types';
import { Activity, RotateCcw, LayoutDashboard, Loader2 } from 'lucide-react';
import { AnimatePresence } from 'motion/react';

// Persist key
const STORAGE_KEY = 'knowledge_explorer_state_v1';

interface AppState {
    topic: string;
    query: string;
    activeQuestions: Question[];
    history: string[];
    categorized: Record<KnowledgeLevel, CategorizedQuestion[]>;
}

const getInitialState = (): AppState => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            console.error("Failed to parse stored state", e);
        }
    }
    return {
        topic: '',
        query: '',
        activeQuestions: [],
        history: [],
        categorized: {
            know: [],
            partially_know: [],
            dont_know: []
        }
    };
};

function App() {
    const [state, setState] = useState<AppState>(getInitialState);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isColumnsOpen, setIsColumnsOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Save to localStorage on change
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }, [state]);

    const handleSearch = async (newTopic: string) => {
        if (!newTopic.trim()) return;

        // If it's a completely new topic, reset everything except the query text
        if (newTopic !== state.topic) {
            setState(prev => ({
                ...prev,
                topic: newTopic,
                activeQuestions: [],
                history: [],
                categorized: {
                    know: [],
                    partially_know: [],
                    dont_know: []
                }
            }));
        }

        setIsGenerating(true);
        setError(null);

        // We pass an empty history if it's a new topic, otherwise current history
        const currentHistory = newTopic !== state.topic ? [] : state.history;

        const questions = await generateQuestions(newTopic, currentHistory);
        setIsGenerating(false);

        if (questions && questions.length > 0) {
            setState(prev => ({
                ...prev,
                topic: newTopic,
                activeQuestions: [...prev.activeQuestions, ...questions],
                history: [...prev.history, ...questions.map(q => q.question)]
            }));
        } else {
            setError('حدث خطأ أثناء جلب الأسئلة. يرجى المحاولة مرة أخرى.');
        }
    };

    const handleFetchMore = useCallback(async () => {
        if (isGenerating || !state.topic) return;

        setIsGenerating(true);
        const questions = await generateQuestions(state.topic, state.history);
        setIsGenerating(false);

        if (questions && questions.length > 0) {
            setState(prev => ({
                ...prev,
                activeQuestions: [...prev.activeQuestions, ...questions],
                history: [...prev.history, ...questions.map(q => q.question)]
            }));
        }
    }, [state.topic, state.history, isGenerating]);

    const handleAnswer = (question: Question, level: KnowledgeLevel) => {
        setState(prev => {
            const newActive = prev.activeQuestions.filter(q => q.question !== question.question);
            const newCategorized = {
                ...prev.categorized,
                [level]: [{ ...question, level }, ...prev.categorized[level]]
            };

            return {
                ...prev,
                activeQuestions: newActive,
                categorized: newCategorized
            };
        });
    };

    // Proactive fetching / Infinite scroll logic
    useEffect(() => {
        if (state.topic && state.activeQuestions.length > 0 && state.activeQuestions.length <= 3 && !isGenerating) {
            handleFetchMore();
        }
    }, [state.activeQuestions.length, state.topic, isGenerating, handleFetchMore]);

    const handleReset = () => {
        if (window.confirm("هل أنت متأكد أنك تريد تصفير جميع البيانات والبدء من جديد؟")) {
            setState({
                topic: '',
                query: '',
                activeQuestions: [],
                history: [],
                categorized: {
                    know: [],
                    partially_know: [],
                    dont_know: []
                }
            });
            localStorage.removeItem(STORAGE_KEY);
            setError(null);
        }
    };

    const totalCategorized =
        state.categorized.dont_know.length +
        state.categorized.partially_know.length +
        state.categorized.know.length;

    return (
        <div className="min-h-screen pb-20 font-sans" dir="rtl">
            {/* Header */}
            <header className="fixed top-0 inset-x-0 h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 z-40 flex items-center justify-between px-6 shadow-sm shadow-indigo-500/5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/30">
                        <Activity size={24} />
                    </div>
                    <h1 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-l from-indigo-700 to-indigo-500 tracking-tight">
                        مستكشف المعرفة
                    </h1>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={handleReset}
                        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-800 transition-colors px-3 py-2 rounded-lg hover:bg-gray-100"
                    >
                        <RotateCcw size={16} /> تصفير
                    </button>

                    <button
                        onClick={() => setIsColumnsOpen(true)}
                        className="flex items-center gap-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-all transform hover:-translate-y-0.5"
                    >
                        <LayoutDashboard size={18} /> النتائج
                        {totalCategorized > 0 && (
                            <span className="bg-white text-indigo-600 px-2 py-0.5 rounded-full text-xs ml-1">
                                {totalCategorized}
                            </span>
                        )}
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="pt-32 px-6 max-w-7xl mx-auto flex flex-col items-center">

                <div className="w-full text-center space-y-4 mb-10 max-w-3xl">
                    <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-tight">
                        ما الذي تريد استكشافه اليوم؟
                    </h2>
                    <p className="text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
                        أدخل أي علم، تخصص، أو موضوع دقيق. سنقوم بتوليد أسئلة ومفاهيم لا نهائية لاختبار وتوسيع حدود معرفتك.
                    </p>
                </div>

                <div className="w-full max-w-5xl relative z-10 mb-12">
                    <SearchBar
                        onSearch={handleSearch}
                        initialValue={state.query}
                        isGenerating={isGenerating}
                        onValueChange={(val) => setState(prev => ({ ...prev, query: val }))}
                    />
                </div>

                {error && (
                    <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-xl border border-red-200 w-full max-w-md text-center">
                        {error}
                    </div>
                )}

                {/* Questions Grid */}
                <div className="w-full relative min-h-[400px]">
                    {isGenerating && state.activeQuestions.length === 0 ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                            <Loader2 size={48} className="animate-spin text-indigo-500" />
                            <p className="text-gray-500 font-medium">جاري استخراج المعرفة العميقة...</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <AnimatePresence>
                                {state.activeQuestions.map((q) => (
                                    <QuestionCard
                                        key={q.question}
                                        question={q}
                                        onAnswer={handleAnswer}
                                    />
                                ))}
                            </AnimatePresence>
                        </div>
                    )}

                    {/* Loading more indicator */}
                    {isGenerating && state.activeQuestions.length > 0 && (
                        <div className="flex justify-center mt-12 mb-8">
                            <span className="flex items-center bg-indigo-50 text-indigo-600 px-6 py-2 rounded-full font-medium gap-2 text-sm shadow-sm border border-indigo-100">
                                <Loader2 size={16} className="animate-spin" /> جاري جلب المزيد من المفاهيم...
                            </span>
                        </div>
                    )}
                </div>
            </main>

            {/* Columns Modal */}
            <ColumnsView
                isOpen={isColumnsOpen}
                onClose={() => setIsColumnsOpen(false)}
                categorized={state.categorized}
            />
        </div>
    );
}

export default App;
