import React from 'react';
import type { Question } from '../types';
import { Button } from './ui/button';
import { motion } from 'framer-motion';

interface QuestionCardProps {
    question: Question;
    onAnswer: (answer: string) => void;
    currentQuestionIndex: number;
    totalQuestions: number;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, onAnswer, currentQuestionIndex, totalQuestions }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-2xl mx-auto p-8 rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl"
        >
            <div className="flex justify-between items-center mb-6 text-gray-400 text-sm font-medium tracking-wider uppercase">
                <span>Question {currentQuestionIndex + 1} / {totalQuestions}</span>
                <span className="bg-white/10 px-3 py-1 rounded-full text-xs">{question.difficulty || 'Normal'}</span>
            </div>

            <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 leading-tight text-center">
                {question.text}
            </h2>

            {question.image_url && (
                <div className="mb-8 rounded-2xl overflow-hidden shadow-2xl border border-white/10 aspect-video relative group">
                    <img
                        src={question.image_url}
                        alt="Question context"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {question.options?.map((option, index) => (
                    <Button
                        key={index}
                        variant="glass"
                        size="lg"
                        onClick={() => onAnswer(option)}
                        className="w-full justify-start text-left h-auto py-4 px-6 text-lg hover:scale-[1.02] transition-transform duration-200"
                    >
                        <span className="opacity-50 mr-4 text-sm font-mono">0{index + 1}</span>
                        {option}
                    </Button>
                ))}
            </div>
        </motion.div>
    );
};

export default QuestionCard;
