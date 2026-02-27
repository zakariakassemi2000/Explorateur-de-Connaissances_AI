import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Search } from 'lucide-react';

interface SearchBarProps {
    onSearch: (topic: string) => void;
    initialValue?: string;
    isGenerating: boolean;
    onValueChange: (val: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, initialValue = '', isGenerating, onValueChange }) => {
    const [query, setQuery] = useState(initialValue);
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<any>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const isManuallyStoppedRef = useRef(false);

    // Sync state reference for the speech recognition callback
    const queryRef = useRef(query);
    useEffect(() => {
        queryRef.current = query;
        onValueChange(query);
    }, [query, onValueChange]);

    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            const recognition = new SpeechRecognition();
            recognition.lang = 'ar';
            recognition.continuous = true;
            recognition.interimResults = true;

            recognition.onstart = () => {
                setIsListening(true);
            };

            recognition.onresult = (event: any) => {
                let finalTranscript = '';
                let interimTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }

                if (finalTranscript) {
                    setQuery((prev) => {
                        const separator = prev && !prev.endsWith(' ') ? ' ' : '';
                        return prev + separator + finalTranscript;
                    });
                }
            };

            recognition.onerror = (event: any) => {
                if (event.error === 'not-allowed') {
                    console.warn("Speech recognition error: not-allowed");
                    setIsListening(false);
                    isManuallyStoppedRef.current = true;
                    alert("تم رفض صلاحية الوصول إلى المايكروفون. يرجى السماح للمتصفح باستخدام المايكروفون والمحاولة مرة أخرى.");
                } else if (event.error === 'no-speech') {
                    // Ignore and let onend restart it
                } else {
                    console.warn("Speech recognition error:", event.error);
                }
            };

            recognition.onend = () => {
                if (!isManuallyStoppedRef.current) {
                    // Restart to avoid silence timeouts
                    try {
                        recognition.start();
                    } catch (e) {
                        console.error("Could not restart recognition automatically", e);
                        setIsListening(false);
                    }
                } else {
                    setIsListening(false);
                }
            };

            recognitionRef.current = recognition;
        }

        return () => {
            if (recognitionRef.current) {
                isManuallyStoppedRef.current = true;
                recognitionRef.current.stop();
            }
        };
    }, []);

    const toggleListening = () => {
        if (!recognitionRef.current) {
            alert("متصفحك لا يدعم التعرف على الصوت.");
            return;
        }

        if (isListening) {
            isManuallyStoppedRef.current = true;
            recognitionRef.current.stop();
        } else {
            isManuallyStoppedRef.current = false;
            try {
                recognitionRef.current.start();
            } catch (e) {
                // Already started
            }
        }
    };

    const adjustTextareaHeight = () => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${Math.max(textarea.scrollHeight, 200)}px`;
        }
    };

    useEffect(() => {
        adjustTextareaHeight();
    }, [query]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setQuery(e.target.value);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            // Allow inserting new line without searching
            // Wait for user to click Search
        }
    };

    const handleSearchClick = () => {
        if (query.trim() && !isGenerating) {
            onSearch(query.trim());
        }
    };

    return (
        <div className="w-full max-w-5xl mx-auto flex flex-col items-center">
            <div className="relative w-full rounded-3xl shadow-sm bg-white border border-gray-200 overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all">
                <textarea
                    ref={textareaRef}
                    value={query}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    placeholder="أدخل أي علم أو تخصص للبدء في استكشافه ... (يمكنك الكتابة أو التحدث بحرية)"
                    className="w-full bg-transparent p-6 pb-20 text-lg leading-relaxed outline-none resize-none min-h-[200px]"
                    dir="rtl"
                />
                <div className="absolute bottom-4 left-4 flex gap-3">
                    <button
                        onClick={toggleListening}
                        className={`flex items-center justify-center p-3 rounded-full transition-colors ${isListening ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        title={isListening ? "إيقاف الاستماع" : "بدء الاستماع"}
                    >
                        {isListening ? <MicOff size={24} /> : <Mic size={24} />}
                    </button>
                    <button
                        onClick={handleSearchClick}
                        disabled={isGenerating || !query.trim()}
                        className="flex items-center justify-center p-3 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        title="بحث"
                    >
                        <Search size={24} />
                    </button>
                </div>
            </div>
            {isListening && (
                <div className="mt-3 text-sm text-indigo-600 animate-pulse flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                    </span>
                    جاري الاستماع... يمكنك التحدث والسكوت بحرية.
                </div>
            )}
        </div>
    );
};
