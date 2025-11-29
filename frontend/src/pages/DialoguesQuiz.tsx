import React, { useEffect, useState } from 'react';
import { getDialogueQuestions } from '../api';
import type { Question } from '../types';
import QuestionCard from '../components/QuestionCard';
import { Button } from '../components/ui/button';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Home as HomeIcon, RefreshCcw } from 'lucide-react';

const DialoguesQuiz: React.FC = () => {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchQuestions = async () => {
            const data = await getDialogueQuestions();
            setQuestions(data);
        };
        fetchQuestions();
    }, []);

    const handleAnswer = (answer: string) => {
        const isCorrect = answer === questions[currentIndex].correct_answer;
        if (isCorrect) setScore(score + 1);

        // Show immediate feedback or move to next? 
        // Let's show result immediately if it's the last question, or move to next

        setTimeout(() => {
            if (currentIndex + 1 < questions.length) {
                setCurrentIndex(currentIndex + 1);
            } else {
                setShowResult(true);
            }
        }, 500); // Small delay for feedback
    };

    if (questions.length === 0) return <div className="min-h-screen bg-black flex items-center justify-center text-white">Loading...</div>;

    if (showResult) {
        return (
            <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="max-w-md w-full bg-gray-900/50 border border-white/10 p-8 rounded-3xl backdrop-blur-xl"
                >
                    <h2 className="text-4xl font-bold text-white mb-4">Quiz Complete!</h2>
                    <p className="text-gray-400 text-xl mb-8">You scored <span className="text-indigo-400 font-bold">{score}</span> out of <span className="text-white">{questions.length}</span></p>

                    <div className="space-y-4">
                        <h3 className="text-lg font-medium text-gray-300 mb-2">Watch the iconic scenes:</h3>
                        <div className="max-h-60 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                            {questions.map((q, idx) => (
                                q.youtube_link && (
                                    <a
                                        key={idx}
                                        href={q.youtube_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center mr-3 group-hover:bg-red-500/30">
                                            <Play className="w-4 h-4 text-red-500 fill-current" />
                                        </div>
                                        <span className="text-sm text-gray-300 truncate flex-1 text-left">{q.text}</span>
                                    </a>
                                )
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-4 mt-8">
                        <Button variant="outline" className="flex-1" onClick={() => navigate('/')}>
                            <HomeIcon className="w-4 h-4 mr-2" /> Home
                        </Button>
                        <Button className="flex-1" onClick={() => window.location.reload()}>
                            <RefreshCcw className="w-4 h-4 mr-2" /> Retry
                        </Button>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black flex flex-col items-center justify-center p-6">
            <AnimatePresence mode="wait">
                <QuestionCard
                    key={currentIndex}
                    question={questions[currentIndex]}
                    onAnswer={handleAnswer}
                    currentQuestionIndex={currentIndex}
                    totalQuestions={questions.length}
                />
            </AnimatePresence>
        </div>
    );
};

export default DialoguesQuiz;
