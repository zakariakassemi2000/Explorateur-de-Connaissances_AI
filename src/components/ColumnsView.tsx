import React from 'react';
import { Download, Copy, X } from 'lucide-react';
import { CategorizedQuestion, KnowledgeLevel } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface ColumnsViewProps {
    categorized: Record<KnowledgeLevel, CategorizedQuestion[]>;
    onClose: () => void;
    isOpen: boolean;
}

export const ColumnsView: React.FC<ColumnsViewProps> = ({ categorized, onClose, isOpen }) => {
    const exportAll = () => {
        let content = "--- نظرة عامة على المعرفة ---\n\n";
        content += "=== لا أعرف ===\n";
        categorized.dont_know.forEach(q => { content += `- ${q.question}\n  ${q.explanation}\n\n`; });
        content += "=== أعرف بشكل جزئي ===\n";
        categorized.partially_know.forEach(q => { content += `- ${q.question}\n  ${q.explanation}\n\n`; });
        content += "=== أعرف ===\n";
        categorized.know.forEach(q => { content += `- ${q.question}\n  ${q.explanation}\n\n`; });
        downloadBlob(content, 'knowledge_overview.txt');
    };

    const copyAll = async () => {
        let content = "--- نظرة عامة على المعرفة ---\n\n";
        content += "=== لا أعرف ===\n";
        categorized.dont_know.forEach(q => { content += `- ${q.question}\n  ${q.explanation}\n\n`; });
        content += "=== أعرف بشكل جزئي ===\n";
        categorized.partially_know.forEach(q => { content += `- ${q.question}\n  ${q.explanation}\n\n`; });
        content += "=== أعرف ===\n";
        categorized.know.forEach(q => { content += `- ${q.question}\n  ${q.explanation}\n\n`; });
        try {
            await navigator.clipboard.writeText(content);
            alert("تم نسخ الكل بنجاح");
        } catch (err) {
            console.error(err);
        }
    };

    const exportColumn = (level: KnowledgeLevel, title: string) => {
        let content = `=== ${title} ===\n\n`;
        categorized[level].forEach(q => {
            content += `- ${q.question}\n  ${q.explanation}\n\n`;
        });
        downloadBlob(content, `${level}.txt`);
    };

    const copyColumn = async (level: KnowledgeLevel, title: string) => {
        let content = `=== ${title} ===\n\n`;
        categorized[level].forEach(q => {
            content += `- ${q.question}\n  ${q.explanation}\n\n`;
        });
        try {
            await navigator.clipboard.writeText(content);
            alert(`تم نسخ عمود ${title} بنجاح`);
        } catch (err) {
            console.error(err);
        }
    };

    const downloadBlob = (content: string, filename: string) => {
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const Column = ({ title, level, colorClass }: { title: string, level: KnowledgeLevel, colorClass: string }) => (
        <div className={`flex flex-col h-full bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex-1 min-w-[300px]`}>
            <div className={`p-4 border-b ${colorClass} bg-opacity-10 font-bold text-gray-800 flex justify-between items-center bg-gray-50`}>
                <div className="flex gap-2">
                    <button onClick={() => exportColumn(level, title)} className="p-2 hover:bg-black/5 rounded-full transition-colors text-gray-500 hover:text-gray-700" title="تصدير العمود">
                        <Download size={16} />
                    </button>
                    <button onClick={() => copyColumn(level, title)} className="p-2 hover:bg-black/5 rounded-full transition-colors text-gray-500 hover:text-gray-700" title="نسخ العمود">
                        <Copy size={16} />
                    </button>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-sm">({categorized[level].length})</span>
                    <span>{title}</span>
                    {level === 'dont_know' && <span className="w-2 h-2 rounded-full bg-red-500 font-bold" />}
                    {level === 'partially_know' && <span className="w-2 h-2 rounded-full bg-orange-500 font-bold" />}
                    {level === 'know' && <span className="w-2 h-2 rounded-full bg-emerald-500 font-bold" />}
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {categorized[level].map((q, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-gray-50 bg-gray-50/50 hover:bg-gray-50 transition-colors">
                        <h4 className="font-bold text-gray-800 mb-2">{q.question}</h4>
                        <p className="text-sm text-gray-600 leading-relaxed">{q.explanation}</p>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 bg-white flex flex-col pt-12"
                    dir="rtl"
                >
                    {/* Header */}
                    <div className="fixed top-0 inset-x-0 h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 z-10">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={exportAll}
                                className="flex items-center gap-2 font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-full transition-colors text-sm"
                            >
                                <Download size={16} /> تصدير الكل
                            </button>
                            <button
                                onClick={copyAll}
                                className="flex items-center gap-2 font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-full transition-colors text-sm"
                            >
                                <Copy size={16} /> نسخ الكل
                            </button>
                        </div>
                        <h2 className="font-bold text-xl text-gray-800 absolute left-1/2 -translate-x-1/2">
                            نظرة عامة على المعرفة
                        </h2>
                    </div>

                    <div className="flex-1 w-full bg-gray-50 p-6 flex gap-6 overflow-x-auto pt-6 h-[calc(100vh-64px)] overflow-y-hidden">
                        <Column title="أعرف" level="know" colorClass="border-emerald-200" />
                        <Column title="أعرف بشكل جزئي" level="partially_know" colorClass="border-orange-200" />
                        <Column title="لا أعرف" level="dont_know" colorClass="border-red-200" />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
