'use client';

import { useState, useEffect, useRef } from 'react';
import { SpellingWord, validateNATOSpelling, DIFFICULTY_COLORS } from '../app/data/nato-spelling';

interface SpellingCardProps {
  word: SpellingWord;
  resetCounter: number;
  onComplete: (correct: boolean, timeToComplete: number, userInput: string) => void;
  showTimer?: boolean;
}

export default function SpellingCard({ word, resetCounter, onComplete, showTimer = true }: SpellingCardProps) {
  const [userInput, setUserInput] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());
  const [timeElapsed, setTimeElapsed] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Reset component state when resetCounter changes (forces reset even with same word)
  useEffect(() => {
    setUserInput('');
    setIsSubmitted(false);
    setIsCorrect(false);
    setStartTime(Date.now());
    setTimeElapsed(0);

    // Focus input when new word loads
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 50);
  }, [resetCounter]); // Reset when resetCounter changes (guaranteed to change every word)

  useEffect(() => {
    // Timer
    if (showTimer && !isSubmitted) {
      const timer = setInterval(() => {
        setTimeElapsed(Date.now() - startTime);
      }, 100);

      return () => clearInterval(timer);
    }
  }, [startTime, showTimer, isSubmitted]);

  const handleSubmit = () => {
    if (isSubmitted || !userInput.trim()) return;

    const correct = validateNATOSpelling(userInput, word.natoSpelling);
    const timeToComplete = Date.now() - startTime;

    setIsCorrect(correct);
    setIsSubmitted(true);

    // Auto-advance after showing result (faster for better UX)
    setTimeout(() => {
      onComplete(correct, timeToComplete, userInput);
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const deciseconds = Math.floor((ms % 1000) / 100);
    return `${seconds}.${deciseconds}s`;
  };

  const getWordDisplay = () => {
    if (!isSubmitted) return word.word;

    // Show letter-by-letter progress
    const userWords = userInput.toLowerCase().split(' ');
    const correctWords = word.natoSpelling.toLowerCase().split(' ');

    return word.word.split('').map((letter, index) => {
      const userWord = userWords[index]?.trim();
      const correctWord = correctWords[index]?.trim();
      const isLetterCorrect = userWord === correctWord;

      return (
        <span
          key={index}
          className={`inline-block mx-1 px-2 py-1 rounded ${
            isLetterCorrect
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          }`}
        >
          {letter}
        </span>
      );
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${DIFFICULTY_COLORS[word.difficulty]}`}>
                {word.difficulty.toUpperCase()}
              </span>
              <span className="text-sm opacity-90">{word.category}</span>
            </div>
            {showTimer && (
              <div className="text-sm font-mono">
                {formatTime(timeElapsed)}
              </div>
            )}
          </div>

          <div className="text-center">
            <h2 className="text-sm opacity-90 mb-2">Spell this word using NATO alphabet:</h2>
            <div className="text-5xl font-bold tracking-wider">
              {isSubmitted ? getWordDisplay() : word.word}
            </div>
          </div>
        </div>

        {/* Input Section */}
        <div className="p-6">
          <div className="mb-4">
            <label htmlFor="nato-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Your NATO spelling:
            </label>
            <textarea
              ref={inputRef}
              id="nato-input"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="e.g., Hotel Echo Lima Lima Oscar"
              disabled={isSubmitted}
              className={`w-full p-4 border-2 rounded-lg resize-none h-32 text-lg font-mono transition-colors ${
                isSubmitted
                  ? isCorrect
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                    : 'border-red-500 bg-red-50 dark:bg-red-900/20'
                  : 'border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
              } bg-white dark:bg-gray-700 text-gray-800 dark:text-white`}
            />
          </div>

          {/* Submit Button */}
          {!isSubmitted && (
            <div className="text-center">
              <button
                onClick={handleSubmit}
                disabled={!userInput.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-8 rounded-lg transition-colors"
              >
                Submit (Ctrl+Enter)
              </button>
            </div>
          )}

          {/* Result */}
          {isSubmitted && (
            <div className="text-center">
              <div className={`text-2xl font-bold mb-3 ${
                isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {isCorrect ? '✓ Correct!' : '✗ Incorrect'}
              </div>

              {!isCorrect && (
                <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 mb-4">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Correct spelling:</div>
                  <div className="font-mono text-lg text-gray-800 dark:text-white">
                    {word.natoSpelling}
                  </div>
                </div>
              )}

              <div className="text-sm text-gray-500 dark:text-gray-400">
                Completed in {formatTime(Date.now() - startTime)} • Loading next word...
              </div>
            </div>
          )}
        </div>

        {/* Help Text */}
        {!isSubmitted && (
          <div className="bg-gray-50 dark:bg-gray-700 px-6 py-4">
            <div className="text-sm text-gray-600 dark:text-gray-400 text-center">
              <strong>Tip:</strong> Type the exact NATO words separated by spaces.
              Capitalization doesn&apos;t matter, but spelling must be perfect!
            </div>
          </div>
        )}
      </div>
    </div>
  );
}