import { useState, useEffect } from 'react';
import { quizApi } from '../services/api';
import type { Question, AnswerResult } from '../types';
import { Play, CheckCircle2, XCircle, ExternalLink, Home } from 'lucide-react';

interface DialoguesQuizProps {
  onBackToHome?: () => void;
}

export default function DialoguesQuiz({ onBackToHome }: DialoguesQuizProps) {
  const [difficulty, setDifficulty] = useState<'easy' | 'hard' | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (difficulty) {
      loadQuestions();
    }
  }, [difficulty]);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const data = await quizApi.getDialogueQuestions(difficulty || undefined);
      setQuestions(data);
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
    setDifficulty(null);
    setQuestions([]);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setResult(null);
    setScore(0);
    setShowResult(false);
  };

  const handleBackToHome = () => {
    if (onBackToHome) {
      onBackToHome();
    }
  };

  if (!difficulty) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 max-w-md w-full shadow-2xl">
          <button
            onClick={handleBackToHome}
            className="mb-4 text-white/80 hover:text-white flex items-center gap-2"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </button>
          <h2 className="text-3xl font-bold text-white mb-6 text-center">Dialogues Quiz</h2>
          <p className="text-white/80 mb-8 text-center">Choose your difficulty level</p>
          <div className="space-y-4">
            <button
              onClick={() => setDifficulty('easy')}
              className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-4 px-6 rounded-xl transition-all transform hover:scale-105 shadow-lg"
            >
              Easy - Super Famous Dialogues
            </button>
            <button
              onClick={() => setDifficulty('hard')}
              className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-4 px-6 rounded-xl transition-all transform hover:scale-105 shadow-lg"
            >
              Hard - Niche Cult Movies
            </button>
          </div>
        </div>
      </div>
    );
  }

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
      <div className="max-w-2xl mx-auto">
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
          <div className="mb-6">
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
              difficulty === 'easy' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
            }`}>
              {difficulty.toUpperCase()}
            </span>
          </div>
          
          <h2 className="text-3xl font-bold text-white mb-8 text-center">
            "{currentQuestion.text}"
          </h2>

          {/* Options */}
          <div className="space-y-3 mb-6">
            {currentQuestion.options?.map((option, index) => {
              const isSelected = selectedAnswer === option;
              const isCorrect = result && option === result.correct_answer;
              const isWrong = result && !result.is_correct && selectedAnswer === option;

              return (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(option)}
                  disabled={!!result}
                  className={`w-full text-left p-4 rounded-xl font-semibold transition-all transform ${
                    result
                      ? isCorrect
                        ? 'bg-green-500 text-white'
                        : isWrong
                        ? 'bg-red-500 text-white'
                        : 'bg-white/20 text-white/60'
                      : isSelected
                      ? 'bg-blue-500 text-white hover:bg-blue-600 scale-105'
                      : 'bg-white/20 text-white hover:bg-white/30 hover:scale-105'
                  } ${result ? '' : 'cursor-pointer'}`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {/* Result Display */}
          {result && (
            <div className={`p-4 rounded-xl mb-4 ${
              result.is_correct ? 'bg-green-500/20 border-2 border-green-500' : 'bg-red-500/20 border-2 border-red-500'
            }`}>
              <div className="flex items-center gap-2 text-white mb-2">
                {result.is_correct ? (
                  <CheckCircle2 className="w-6 h-6 text-green-400" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-400" />
                )}
                <span className="font-semibold">
                  {result.is_correct ? 'Correct!' : `Wrong! The correct answer is: ${result.correct_answer}`}
                </span>
              </div>
              
              {/* YouTube Link */}
              {result.is_correct && result.youtube_link && (
                <a
                  href={result.youtube_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-yellow-400 hover:text-yellow-300 font-semibold mt-2"
                >
                  <Play className="w-4 h-4" />
                  Watch the scene on YouTube
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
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

