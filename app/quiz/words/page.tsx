'use client';

import { useState, useEffect, useCallback } from 'react';
import { NATO_ALPHABET, shuffleArray } from '../../data/nato';
import { getQuizStats, updateQuizStats } from '../../lib/scoring';
import QuizContainer from '../../../components/QuizContainer';
import QuizHeader from '../../../components/QuizHeader';
import ScoreDisplay from '../../../components/ScoreDisplay';
import ProgressBar from '../../../components/ProgressBar';
import AnswerButton from '../../../components/AnswerButton';

export default function WordsQuiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState(false);
  const [stats, setStats] = useState(getQuizStats('words'));
  const [questions, setQuestions] = useState<Array<{
    word: string;
    correct: string;
    options: string[];
  }>>([]);

  const generateQuestion = useCallback(() => {
    const targetItem = NATO_ALPHABET[Math.floor(Math.random() * NATO_ALPHABET.length)];
    const wrongOptions = NATO_ALPHABET
      .filter(item => item.word !== targetItem.word)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(item => item.letter);

    const options = shuffleArray([targetItem.letter, ...wrongOptions]);

    return {
      word: targetItem.word,
      correct: targetItem.letter,
      options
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
    setStats(getQuizStats('words'));
  }, [generateQuestions]);

  const handleAnswer = (answer: string) => {
    if (showResult) return;

    setSelectedAnswer(answer);
    setShowResult(true);

    const isCorrect = answer === questions[currentQuestion]?.correct;
    const newStats = updateQuizStats('words', isCorrect);
    setStats(newStats);

    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer('');
        setShowResult(false);
      } else {
        // Quiz completed - restart
        setCurrentQuestion(0);
        setSelectedAnswer('');
        setShowResult(false);
        generateQuestions(10);
      }
    }, 1500);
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

  return (
    <QuizContainer>
      <QuizHeader
        title="NATO Word to Letter"
        description="See a NATO word and choose the correct letter"
        color="green"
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
        color="green"
      />

      <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-lg">
        <div className="text-center mb-8">
          <h2 className="text-sm text-gray-500 dark:text-gray-400 mb-2">
            What letter does this NATO word represent:
          </h2>
          <div className="text-4xl font-bold text-green-600 dark:text-green-400 mb-4">
            {currentQ.word}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {currentQ.options.map((option, index) => (
            <AnswerButton
              key={index}
              onClick={() => handleAnswer(option)}
              isSelected={selectedAnswer === option}
              isCorrect={showResult && option === currentQ.correct}
              isIncorrect={showResult && selectedAnswer === option && option !== currentQ.correct}
              disabled={showResult}
            >
              <div className="text-center text-2xl font-bold">
                {option}
              </div>
            </AnswerButton>
          ))}
        </div>

        {showResult && (
          <div className="mt-6 text-center">
            {selectedAnswer === currentQ.correct ? (
              <div className="text-green-600 dark:text-green-400 font-semibold">
                ✓ Correct!
                {stats.streak > 1 && (
                  <span className="ml-2">🔥 {stats.streak} streak!</span>
                )}
              </div>
            ) : (
              <div className="text-red-600 dark:text-red-400 font-semibold">
                ✗ Incorrect. The answer was &quot;{currentQ.correct}&quot;
              </div>
            )}
          </div>
        )}
      </div>
    </QuizContainer>
  );
}