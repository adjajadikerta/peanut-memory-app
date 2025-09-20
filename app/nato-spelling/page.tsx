'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { SpellingWord } from '../data/nato-spelling';
import {
  initializeProgress,
  getNextWord,
  updateWordProgress,
  saveSpellingSession,
  getSpellingStats
} from '../lib/nato-spelling-storage';
import SpellingCard from '../../components/SpellingCard';

export default function NATOSpellingPage() {
  const [currentWord, setCurrentWord] = useState<SpellingWord | null>(null);
  const [resetCounter, setResetCounter] = useState(0);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | undefined>('easy');
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [sessionStats, setSessionStats] = useState({
    wordsCompleted: 0,
    correct: 0,
    currentStreak: 0,
    sessionTime: 0
  });
  const [globalStats, setGlobalStats] = useState({
    totalWords: 0,
    wordsCompleted: 0,
    currentStreak: 0,
    bestStreak: 0,
    averageTime: 0,
    accuracy: 0,
    easyUnlocked: 0,
    mediumUnlocked: 0,
    hardUnlocked: 0
  });
  const [sessionStartTime] = useState(Date.now());

  const updateGlobalStats = () => {
    setGlobalStats(getSpellingStats());
  };

  const loadNextWord = useCallback(() => {
    let selectedWord;
    let attempts = 0;

    // Try to get a different word, up to 5 attempts to avoid repeating the same word
    do {
      const { word } = getNextWord(difficulty, category);
      selectedWord = word;
      attempts++;
    } while (selectedWord.id === currentWord?.id && attempts < 5);

    setCurrentWord(selectedWord);
    setResetCounter(prev => prev + 1); // Force component reset regardless of word
  }, [difficulty, category, currentWord?.id, currentWord?.word]);

  useEffect(() => {
    // Initialize progress and load first word
    initializeProgress();
    loadNextWord();
    updateGlobalStats();
  }, [loadNextWord]);

  const handleWordComplete = (correct: boolean, timeToComplete: number, userInput: string) => {
    if (!currentWord) return;

    // Update progress
    updateWordProgress(currentWord.id, correct, timeToComplete);

    // Save session
    saveSpellingSession({
      wordId: currentWord.id,
      word: currentWord.word,
      userInput,
      correct,
      timeToComplete,
      difficulty: currentWord.difficulty,
      category: currentWord.category
    });

    // Update session stats
    setSessionStats(prev => ({
      wordsCompleted: prev.wordsCompleted + 1,
      correct: prev.correct + (correct ? 1 : 0),
      currentStreak: correct ? prev.currentStreak + 1 : 0,
      sessionTime: Date.now() - sessionStartTime
    }));

    // Update global stats
    updateGlobalStats();

    // Load next word
    loadNextWord();
  };

  const resetSession = () => {
    setSessionStats({
      wordsCompleted: 0,
      correct: 0,
      currentStreak: 0,
      sessionTime: 0
    });
    loadNextWord();
  };

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-6"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>

          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
              NATO Spelling Trainer
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Master precision spelling using the NATO phonetic alphabet
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="grid gap-4 md:grid-cols-3">
              {/* Difficulty Selector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Difficulty
                </label>
                <select
                  value={difficulty || ''}
                  onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard' || undefined)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                >
                  <option value="">All Difficulties</option>
                  <option value="easy">Easy (3-4 letters)</option>
                  <option value="medium" disabled={globalStats.mediumUnlocked === 0}>
                    Medium (5-7 letters) {globalStats.mediumUnlocked === 0 ? '🔒' : ''}
                  </option>
                  <option value="hard" disabled={globalStats.hardUnlocked === 0}>
                    Hard (8+ letters) {globalStats.hardUnlocked === 0 ? '🔒' : ''}
                  </option>
                </select>
              </div>

              {/* Category Selector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Category
                </label>
                <select
                  value={category || ''}
                  onChange={(e) => setCategory(e.target.value || undefined)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                >
                  <option value="">All Categories</option>
                  <option value="Common">Common Words</option>
                  <option value="Tech">Technology</option>
                  <option value="Emergency">Emergency</option>
                  <option value="Aviation">Aviation</option>
                </select>
              </div>

              {/* Reset Button */}
              <div className="flex items-end">
                <button
                  onClick={resetSession}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Reset Session
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Session Stats */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Session Progress</h3>
            <div className="grid gap-4 md:grid-cols-5">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {sessionStats.wordsCompleted}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Words</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {sessionStats.wordsCompleted > 0
                    ? Math.round((sessionStats.correct / sessionStats.wordsCompleted) * 100)
                    : 0}%
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Accuracy</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                  {sessionStats.currentStreak}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Current Streak</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {formatTime(sessionStats.sessionTime)}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Session Time</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                  {globalStats.bestStreak}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Best Streak</div>
              </div>
            </div>
          </div>
        </div>

        {/* Global Stats */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Overall Progress</h3>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                  {globalStats.wordsCompleted}/{globalStats.totalWords}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Words Completed</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-green-600 dark:text-green-400">
                  {Math.round(globalStats.accuracy)}%
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Overall Accuracy</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
                  {globalStats.easyUnlocked}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Easy Unlocked</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                  {globalStats.averageTime > 0 ? (globalStats.averageTime / 1000).toFixed(1) : 0}s
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Avg Time</div>
              </div>
            </div>

            {/* Unlock Progress */}
            <div className="mt-6 grid gap-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Medium Difficulty</span>
                <span className={`text-sm font-medium ${
                  globalStats.mediumUnlocked > 0 ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {globalStats.mediumUnlocked > 0 ? `${globalStats.mediumUnlocked} Unlocked 🔓` : 'Complete more easy words to unlock 🔒'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Hard Difficulty</span>
                <span className={`text-sm font-medium ${
                  globalStats.hardUnlocked > 0 ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {globalStats.hardUnlocked > 0 ? `${globalStats.hardUnlocked} Unlocked 🔓` : 'Complete more medium words to unlock 🔒'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Current Word */}
        {currentWord && (
          <SpellingCard
            word={currentWord}
            resetCounter={resetCounter}
            onComplete={handleWordComplete}
            showTimer={true}
          />
        )}

        {/* Instructions */}
        <div className="max-w-2xl mx-auto mt-12">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">How to Play</h3>
            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-start gap-3">
                <span className="font-bold text-blue-600 dark:text-blue-400">1.</span>
                <span>Look at the target word displayed at the top</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="font-bold text-blue-600 dark:text-blue-400">2.</span>
                <span>Type the exact NATO phonetic spelling in the text area</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="font-bold text-blue-600 dark:text-blue-400">3.</span>
                <span>Spelling must be perfect - no partial credit!</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="font-bold text-blue-600 dark:text-blue-400">4.</span>
                <span>Build streaks by getting consecutive words correct</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="font-bold text-blue-600 dark:text-blue-400">5.</span>
                <span>Unlock harder difficulties by mastering easier ones</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}