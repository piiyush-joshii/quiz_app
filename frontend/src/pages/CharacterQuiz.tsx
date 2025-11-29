import React, { useEffect, useState } from 'react';
import { getCharacterQuestions } from '../api';
import type { Question } from '../types';
import QuestionCard from '../components/QuestionCard';
import { Button } from '../components/ui/button';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home as HomeIcon, RefreshCcw } from 'lucide-react';

const CharacterQuiz: React.FC = () => {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchQuestions = async () => {
            const data = await getCharacterQuestions();
            setQuestions(data);
        };
        fetchQuestions();
    }, []);

    const handleAnswer = (answer: string) => {
        if (answer === questions[currentIndex].correct_answer) {
            setScore(score + 1);
        }

        if (currentIndex + 1 < questions.length) {
            setCurrentIndex(currentIndex + 1);
        } else {
            setShowResult(true);
        }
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
                    <p className="text-gray-400 text-xl mb-8">You scored <span className="text-pink-400 font-bold">{score}</span> out of <span className="text-white">{questions.length}</span></p>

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

export default CharacterQuiz;
