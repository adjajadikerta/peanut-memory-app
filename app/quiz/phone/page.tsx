'use client';

import { useState, useEffect, useCallback } from 'react';
import { NUMBERS_NATO, generatePhoneNumber } from '../../data/nato';
import { getQuizStats, updateQuizStats } from '../../lib/scoring';
import QuizContainer from '../../../components/QuizContainer';
import QuizHeader from '../../../components/QuizHeader';
import ScoreDisplay from '../../../components/ScoreDisplay';
import ProgressBar from '../../../components/ProgressBar';

export default function PhoneQuiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [stats, setStats] = useState(getQuizStats('phone'));
  const [questions, setQuestions] = useState<Array<{
    phoneNumber: string;
    correctAnswer: string;
  }>>([]);

  const formatPhoneNumber = (phone: string): string => {
    return `${phone.slice(0, 3)}-${phone.slice(3, 6)}-${phone.slice(6)}`;
  };

  const phoneToNATO = (phone: string): string => {
    return phone.split('').map(digit => {
      if (digit >= '0' && digit <= '9') {
        return NUMBERS_NATO[digit];
      }
      return '';
    }).join(' ');
  };

  const generateQuestion = useCallback(() => {
    const phoneNumber = generatePhoneNumber();
    return {
      phoneNumber,
      correctAnswer: phoneToNATO(phoneNumber)
    };
  }, []);

  const generateQuestions = useCallback((count: number) => {
    const newQuestions = [];
    for (let i = 0; i < count; i++) {
      newQuestions.push(generateQuestion());
    }
    setQuestions(newQuestions);
  }, [generateQuestion]);

  useEffect(() => {
    generateQuestions(10);
    setStats(getQuizStats('phone'));
  }, [generateQuestions]);

  const handleSubmit = () => {
    if (showResult || !userInput.trim()) return;

    setShowResult(true);

    const correctAnswer = questions[currentQuestion]?.correctAnswer.toLowerCase().replace(/\s+/g, '');
    const userAnswer = userInput.toLowerCase().replace(/\s+/g, '');
    const isCorrect = userAnswer === correctAnswer;

    const newStats = updateQuizStats('phone', isCorrect);
    setStats(newStats);

    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setUserInput('');
        setShowResult(false);
      } else {
        // Quiz completed - restart
        setCurrentQuestion(0);
        setUserInput('');
        setShowResult(false);
        generateQuestions(10);
      }
    }, 3000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !showResult && userInput.trim()) {
      handleSubmit();
    }
  };

  if (questions.length === 0) {
    return (
      <QuizContainer>
        <div className="text-center text-gray-600 dark:text-gray-400">
          Loading quiz...
        </div>
      </QuizContainer>
    );
  }

  const currentQ = questions[currentQuestion];
  const correctAnswer = currentQ?.correctAnswer.toLowerCase().replace(/\s+/g, '');
  const userAnswer = userInput.toLowerCase().replace(/\s+/g, '');
  const isCorrect = showResult && userAnswer === correctAnswer;

  return (
    <QuizContainer>
      <QuizHeader
        title="Phone Number Trainer"
        description="Practice spelling out phone numbers using NATO alphabet"
        color="purple"
      />

      <ScoreDisplay
        score={stats.score}
        total={stats.total}
        streak={stats.streak}
        bestStreak={stats.bestStreak}
      />

      <ProgressBar
        current={currentQuestion + 1}
        total={questions.length}
        color="purple"
      />

      <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-lg">
        <div className="text-center mb-8">
          <h2 className="text-sm text-gray-500 dark:text-gray-400 mb-2">
            Spell out this phone number using NATO alphabet:
          </h2>
          <div className="text-4xl font-bold text-purple-600 dark:text-purple-400 mb-4 font-mono">
            {formatPhoneNumber(currentQ.phoneNumber)}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Type the NATO words for each digit (example: &quot;Zero One Two Three...&quot;)
          </div>
        </div>

        <div className="space-y-4">
          <textarea
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your answer here..."
            className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg resize-none h-24 bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:border-purple-500 dark:focus:border-purple-400 focus:outline-none"
            disabled={showResult}
          />

          <button
            onClick={handleSubmit}
            disabled={showResult || !userInput.trim()}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            {showResult ? 'Next Question...' : 'Submit Answer'}
          </button>
        </div>

        {showResult && (
          <div className="mt-6 p-4 rounded-lg bg-gray-50 dark:bg-gray-700">
            <div className="text-center mb-3">
              {isCorrect ? (
                <div className="text-green-600 dark:text-green-400 font-semibold text-lg">
                  ✓ Correct!
                  {stats.streak > 1 && (
                    <span className="ml-2">🔥 {stats.streak} streak!</span>
                  )}
                </div>
              ) : (
                <div className="text-red-600 dark:text-red-400 font-semibold text-lg">
                  ✗ Incorrect
                </div>
              )}
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Correct answer:</div>
              <div className="font-medium text-gray-800 dark:text-white">
                {currentQ.correctAnswer}
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
            Quick Reference:
          </h3>
          <div className="grid grid-cols-5 gap-2 text-xs">
            {Object.entries(NUMBERS_NATO).map(([digit, word]) => (
              <div key={digit} className="text-center">
                <div className="font-mono font-bold">{digit}</div>
                <div className="text-blue-600 dark:text-blue-400">{word}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </QuizContainer>
  );
}