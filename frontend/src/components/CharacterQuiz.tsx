import { useState, useEffect } from 'react';
import { quizApi } from '../services/api';
import type { Question, AnswerResult } from '../types';
import { CheckCircle2, XCircle, User, Home } from 'lucide-react';

interface CharacterQuizProps {
  onBackToHome?: () => void;
}

export default function CharacterQuiz({ onBackToHome }: CharacterQuizProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const data = await quizApi.getCharacterQuestions();
      // Shuffle questions for variety
      const shuffled = [...data].sort(() => Math.random() - 0.5);
      setQuestions(shuffled);
      setCurrentIndex(0);
      setSelectedAnswer(null);
      setResult(null);
      setScore(0);
      setShowResult(false);
    } catch (error) {
      console.error('Error loading questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (answer: string) => {
    if (result) return; // Prevent changing answer after submission
    setSelectedAnswer(answer);
  };

  const handleSubmit = async () => {
    if (!selectedAnswer || !questions[currentIndex]) return;

    setLoading(true);
    try {
      const answerResult = await quizApi.checkAnswer({
        question_id: questions[currentIndex].id,
        selected_answer: selectedAnswer,
      });
      setResult(answerResult);
      if (answerResult.is_correct) {
        setScore(score + 1);
      }
      setShowResult(true);
    } catch (error) {
      console.error('Error checking answer:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer(null);
      setResult(null);
      setShowResult(false);
    } else {
      // Quiz completed
      setShowResult(true);
    }
  };

  const handleRestart = () => {
    loadQuestions();
  };

  const handleBackToHome = () => {
    if (onBackToHome) {
      onBackToHome();
    }
  };

  if (loading && questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading questions...</div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">No questions available</div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  const quizCompleted = showResult && isLastQuestion;

  if (quizCompleted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 max-w-md w-full shadow-2xl text-center">
          <h2 className="text-3xl font-bold text-white mb-6">Quiz Completed!</h2>
          <div className="text-6xl font-bold text-yellow-400 mb-4">
            {score}/{questions.length}
          </div>
          <p className="text-white/80 mb-8">
            You got {score} out of {questions.length} questions correct!
          </p>
          <button
            onClick={handleRestart}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-xl transition-all transform hover:scale-105"
          >
            Play Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={handleBackToHome}
          className="mb-4 text-white/80 hover:text-white flex items-center gap-2"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </button>
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-white mb-2">
            <span className="font-semibold">Question {currentIndex + 1} of {questions.length}</span>
            <span className="font-semibold">Score: {score}</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-3">
            <div
              className="bg-yellow-400 h-3 rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl mb-6">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            {currentQuestion.text}
          </h2>

          {/* Character Images Grid */}
          {currentQuestion.options && currentQuestion.options.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswer === option;
                const isCorrect = result && option === result.correct_answer;
                const isWrong = result && !result.is_correct && selectedAnswer === option;

                return (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(option)}
                    disabled={!!result}
                    className={`relative p-4 rounded-xl transition-all transform ${
                      result
                        ? isCorrect
                          ? 'bg-green-500/30 border-2 border-green-500'
                          : isWrong
                          ? 'bg-red-500/30 border-2 border-red-500'
                          : 'bg-white/10 border-2 border-transparent'
                        : isSelected
                        ? 'bg-blue-500/30 border-2 border-blue-500 scale-105'
                        : 'bg-white/10 border-2 border-transparent hover:bg-white/20 hover:scale-105'
                    } ${result ? '' : 'cursor-pointer'}`}
                  >
                    <div className="flex flex-col items-center">
                      <div className={`w-20 h-20 rounded-full mb-3 flex items-center justify-center ${
                        result
                          ? isCorrect
                            ? 'bg-green-500'
                            : isWrong
                            ? 'bg-red-500'
                            : 'bg-gray-500'
                          : isSelected
                          ? 'bg-blue-500'
                          : 'bg-gray-500'
                      }`}>
                        {currentQuestion.image_url ? (
                          <img
                            src={currentQuestion.image_url}
                            alt={option}
                            className="w-full h-full rounded-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const parent = target.parentElement;
                              if (parent) {
                                parent.innerHTML = '<svg class="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>';
                              }
                            }}
                          />
                        ) : (
                          <User className="w-12 h-12 text-white" />
                        )}
                      </div>
                      <span className={`text-sm font-semibold text-center ${
                        result
                          ? isCorrect || isWrong
                            ? 'text-white'
                            : 'text-white/60'
                          : 'text-white'
                      }`}>
                        {option}
                      </span>
                    </div>
                    {isSelected && !result && (
                      <div className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Result Display */}
          {result && (
            <div className={`p-4 rounded-xl mb-4 ${
              result.is_correct ? 'bg-green-500/20 border-2 border-green-500' : 'bg-red-500/20 border-2 border-red-500'
            }`}>
              <div className="flex items-center gap-2 text-white">
                {result.is_correct ? (
                  <CheckCircle2 className="w-6 h-6 text-green-400" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-400" />
                )}
                <span className="font-semibold">
                  {result.is_correct ? 'Correct!' : `Wrong! The correct answer is: ${result.correct_answer}`}
                </span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            {!result ? (
              <button
                onClick={handleSubmit}
                disabled={!selectedAnswer || loading}
                className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl transition-all transform hover:scale-105"
              >
                {loading ? 'Checking...' : 'Submit Answer'}
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-xl transition-all transform hover:scale-105"
              >
                {isLastQuestion ? 'Finish Quiz' : 'Next Question'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

