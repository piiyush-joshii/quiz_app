import { useState } from 'react';
import DialoguesQuiz from './components/DialoguesQuiz';
import CharacterQuiz from './components/CharacterQuiz';
import { MessageSquare, Users } from 'lucide-react';

type QuizType = 'home' | 'dialogues' | 'characters';

function App() {
  const [currentQuiz, setCurrentQuiz] = useState<QuizType>('home');

  if (currentQuiz === 'dialogues') {
    return <DialoguesQuiz onBackToHome={() => setCurrentQuiz('home')} />;
  }

  if (currentQuiz === 'characters') {
    return <CharacterQuiz onBackToHome={() => setCurrentQuiz('home')} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">🎬 Quiz App</h1>
          <p className="text-xl text-white/80">Test your knowledge of famous dialogues and characters!</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Dialogues Quiz Card */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl hover:bg-white/15 transition-all transform hover:scale-105 cursor-pointer"
               onClick={() => setCurrentQuiz('dialogues')}>
            <div className="flex items-center justify-center w-16 h-16 bg-blue-500 rounded-full mb-6 mx-auto">
              <MessageSquare className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-4 text-center">Dialogues Quiz</h2>
            <p className="text-white/80 text-center mb-4">
              Guess which movie these famous dialogues are from!
            </p>
            <ul className="text-white/70 text-sm space-y-2 mb-6">
              <li>✨ Easy mode - Super famous dialogues</li>
              <li>🔥 Hard mode - Niche cult movies</li>
              <li>🎥 YouTube clips after correct answers</li>
            </ul>
            <button className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-xl transition-all">
              Start Quiz
            </button>
          </div>

          {/* Character Quiz Card */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl hover:bg-white/15 transition-all transform hover:scale-105 cursor-pointer"
               onClick={() => setCurrentQuiz('characters')}>
            <div className="flex items-center justify-center w-16 h-16 bg-green-500 rounded-full mb-6 mx-auto">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-4 text-center">Who Said This?</h2>
            <p className="text-white/80 text-center mb-4">
              Match quotes to characters from movies and shows!
            </p>
            <ul className="text-white/70 text-sm space-y-2 mb-6">
              <li>🎭 Marvel, Harry Potter, Bollywood & more</li>
              <li>🖼️ Character images to help you guess</li>
              <li>🎯 Multiple choice questions</li>
            </ul>
            <button className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-xl transition-all">
              Start Quiz
            </button>
          </div>
        </div>

        <div className="mt-8 text-center text-white/60 text-sm">
          <p>Choose a quiz type above to begin your challenge!</p>
        </div>
      </div>
    </div>
  );
}

export default App;
