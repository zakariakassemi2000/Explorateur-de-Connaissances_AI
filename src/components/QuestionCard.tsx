import React from 'react';
import { motion } from 'motion/react';
import { Question, KnowledgeLevel } from '../types';

interface QuestionCardProps {
    question: Question;
    onAnswer: (question: Question, level: KnowledgeLevel) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({ question, onAnswer }) => {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between"
        >
            <div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">{question.question}</h3>
                <p className="text-gray-600 text-sm leading-relaxed mb-6">{question.explanation}</p>
            </div>
            <div className="flex w-full mt-auto gap-2">
                <button
                    onClick={() => onAnswer(question, 'dont_know')}
                    className="flex-1 py-2 rounded-xl text-red-600 font-medium hover:bg-red-50 hover:text-red-700 transition-colors"
                >
                    لا أعرف
                </button>
                <button
                    onClick={() => onAnswer(question, 'partially_know')}
                    className="flex-1 py-2 rounded-xl text-orange-500 font-medium hover:bg-orange-50 hover:text-orange-600 transition-colors"
                >
                    أعرف بشكل جزئي
                </button>
                <button
                    onClick={() => onAnswer(question, 'know')}
                    className="flex-1 py-2 rounded-xl text-emerald-600 font-medium hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                >
                    أعرف
                </button>
            </div>
        </motion.div>
    );
};
