'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { PhoneNumber, ReviewRating, QuizMode } from '../data/phone-numbers';
import {
  getNumbersForPractice,
  getPhoneNumbers,
  updatePhoneNumber,
  calculateNextReview,
  saveReviewSession
} from '../lib/spaced-repetition';
import ReviewCard from '../../components/ReviewCard';
import InputReviewCard from '../../components/InputReviewCard';

function ReviewPageContent() {
  const searchParams = useSearchParams();
  const specificNumberId = searchParams.get('number');

  const [numbers, setNumbers] = useState<PhoneNumber[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mode, setMode] = useState<QuizMode>('input');
  const [isLoading, setIsLoading] = useState(true);
  const [includeKnown, setIncludeKnown] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    reviewed: 0,
    correct: 0,
    totalTime: 0,
    inputAccuracy: 0,
    avgInputTime: 0
  });

  useEffect(() => {
    const loadNumbers = () => {
      if (specificNumberId) {
        // Practice specific number
        const allNumbers = getPhoneNumbers();
        const specificNumber = allNumbers.find(n => n.id === specificNumberId);
        setNumbers(specificNumber ? [specificNumber] : []);
      } else {
        // Load numbers for continuous practice
        setNumbers(getNumbersForPractice(includeKnown));
      }
      setIsLoading(false);
    };

    loadNumbers();
  }, [specificNumberId, includeKnown]);

  // Reload numbers when includeKnown changes
  useEffect(() => {
    if (!specificNumberId) {
      setNumbers(getNumbersForPractice(includeKnown));
      setCurrentIndex(0);
    }
  }, [includeKnown, specificNumberId]);

  const handleRating = (rating: ReviewRating, responseTime: number, userInput: string = '', correct: boolean = false, inputTime: number = 0) => {
    const currentNumber = numbers[currentIndex];
    if (!currentNumber) return;

    // Update the phone number with new spaced repetition data
    const updatedNumber = calculateNextReview(currentNumber, rating);
    updatePhoneNumber(updatedNumber);

    // Save review session with input data
    saveReviewSession({
      phoneNumberId: currentNumber.id,
      rating,
      responseTime,
      mode,
      userInput,
      correctInput: correct,
      inputTime
    });

    // Update session stats
    const isCorrect = rating !== 'again';
    setSessionStats(prev => {
      const newReviewed = prev.reviewed + 1;
      const newCorrect = prev.correct + (isCorrect ? 1 : 0);
      const newTotalTime = prev.totalTime + responseTime;
      const newInputAccuracy = mode === 'input' 
        ? ((prev.inputAccuracy * (newReviewed - 1) + (correct ? 100 : 0)) / newReviewed)
        : prev.inputAccuracy;
      const newAvgInputTime = mode === 'input' && correct
        ? ((prev.avgInputTime * (newReviewed - 1) + inputTime) / newReviewed)
        : prev.avgInputTime;

      return {
        reviewed: newReviewed,
        correct: newCorrect,
        totalTime: newTotalTime,
        inputAccuracy: newInputAccuracy,
        avgInputTime: newAvgInputTime
      };
    });

    // Move to next number
    if (currentIndex < numbers.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Session complete - reload numbers for continuous practice
      if (specificNumberId) {
        // Single number practice - go back to numbers page
        window.location.href = '/numbers';
      } else {
        // Continuous practice - reload numbers
        const newNumbers = getNumbersForPractice(includeKnown);
        if (newNumbers.length > 0) {
          setNumbers(newNumbers);
          setCurrentIndex(0);
        } else {
          // All done!
          setNumbers([]);
        }
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--background)' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--accent)' }}></div>
          <div className="text-muted">Loading numbers...</div>
        </div>
      </div>
    );
  }

  if (numbers.length === 0) {
    return (
      <div className="min-h-screen" style={{ background: 'var(--background)' }}>
        <div className="container mx-auto px-4 py-8">
          <Link
            href="/"
            className="inline-flex items-center text-muted hover:text-accent mb-8 transition-colors"
            style={{ color: 'var(--text-light)' }}
            onMouseEnter={(e) => (e.target as HTMLElement).style.color = 'var(--accent)'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.color = 'var(--text-light)'}
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>

          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-8 rounded-full flex items-center justify-center" style={{ background: 'var(--accent)' }}>
              <span className="text-4xl">🎉</span>
            </div>
            <h1 className="heading-primary mb-6">
              All Caught Up!
            </h1>
            <p className="text-xl text-muted mb-12 max-w-2xl mx-auto">
              No numbers are due for review right now. Come back later or practice specific numbers.
            </p>

            {sessionStats.reviewed > 0 && (
              <div className="memory-card p-8 max-w-md mx-auto mb-12">
                <h3 className="heading-secondary mb-6 text-center">
                  Session Complete!
                </h3>
                <div className="grid grid-cols-3 gap-6 text-center">
                  <div>
                    <div className="stats-number text-3xl">
                      {sessionStats.reviewed}
                    </div>
                    <div className="stats-label">Reviewed</div>
                  </div>
                  <div>
                    <div className="stats-number text-3xl" style={{ color: 'var(--accent)' }}>
                      {Math.round((sessionStats.correct / sessionStats.reviewed) * 100)}%
                    </div>
                    <div className="stats-label">Accuracy</div>
                  </div>
                  <div>
                    <div className="stats-number text-3xl" style={{ color: 'var(--secondary)' }}>
                      {Math.round(sessionStats.totalTime / sessionStats.reviewed / 1000)}s
                    </div>
                    <div className="stats-label">Avg Time</div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-6 justify-center">
              <Link href="/numbers" className="btn-primary">
                Manage Numbers
              </Link>
              <Link href="/modes" className="btn-secondary">
                Other Study Modes
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentNumber = numbers[currentIndex];

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <Link
            href="/"
            className="inline-flex items-center text-muted hover:text-accent transition-colors"
            style={{ color: 'var(--text-light)' }}
            onMouseEnter={(e) => (e.target as HTMLElement).style.color = 'var(--accent)'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.color = 'var(--text-light)'}
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>

          <div className="text-center">
            <div className="text-sm text-muted font-medium">
              {currentIndex + 1} of {numbers.length}
            </div>
            <div className="w-40 rounded-full h-2 mt-2" style={{ background: 'var(--border)' }}>
              <div
                className="h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${((currentIndex + 1) / numbers.length) * 100}%`,
                  background: 'var(--accent)'
                }}
              ></div>
            </div>
          </div>

          <div className="flex gap-4 items-center">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as QuizMode)}
              className="px-4 py-2 text-sm border rounded-xl bg-white text-gray-800 transition-colors focus:outline-none focus:ring-2"
              style={{ 
                borderColor: 'var(--border)',
                color: 'var(--text)'
              }}
            >
              <option value="input">Input Practice</option>
              <option value="review">Review</option>
              <option value="reverse">Reverse</option>
              <option value="mnemonic">Mnemonic</option>
            </select>
            
            {!specificNumberId && (
              <label className="flex items-center text-sm text-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeKnown}
                  onChange={(e) => setIncludeKnown(e.target.checked)}
                  className="mr-3 rounded w-4 h-4"
                  style={{ accentColor: 'var(--accent)' }}
                />
                Include mastered
              </label>
            )}
          </div>
        </div>

        {/* Session Stats */}
        {sessionStats.reviewed > 0 && (
          <div className="memory-card p-6 mb-8 max-w-2xl mx-auto">
            <div className={`grid gap-6 text-center ${
              mode === 'input' ? 'grid-cols-4' : 'grid-cols-3'
            }`}>
              <div>
                <div className="stats-number text-2xl">
                  {sessionStats.reviewed}
                </div>
                <div className="stats-label">Reviewed</div>
              </div>
              <div>
                <div className="stats-number text-2xl" style={{ color: 'var(--accent)' }}>
                  {Math.round((sessionStats.correct / sessionStats.reviewed) * 100)}%
                </div>
                <div className="stats-label">Accuracy</div>
              </div>
              {mode === 'input' && (
                <div>
                  <div className="stats-number text-2xl" style={{ color: 'var(--secondary)' }}>
                    {Math.round(sessionStats.inputAccuracy)}%
                  </div>
                  <div className="stats-label">Input Acc</div>
                </div>
              )}
              <div>
                <div className="stats-number text-2xl" style={{ color: 'var(--accent)' }}>
                  {mode === 'input' && sessionStats.avgInputTime > 0
                    ? `${Math.round(sessionStats.avgInputTime / 1000)}s`
                    : `${Math.round(sessionStats.totalTime / sessionStats.reviewed / 1000)}s`
                  }
                </div>
                <div className="stats-label">
                  {mode === 'input' ? 'Avg Input' : 'Avg Time'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Review Card */}
        {mode === 'input' ? (
          <InputReviewCard
            phoneNumber={currentNumber}
            mode={mode}
            onComplete={handleRating}
          />
        ) : (
          <ReviewCard
            phoneNumber={currentNumber}
            mode={mode}
            onRate={handleRating}
          />
        )}

        {/* Help Text */}
        <div className="text-center mt-12 text-sm text-muted">
          {mode === 'input' 
            ? 'Type the phone number as fast and accurately as possible'
            : 'Try to recall the number before revealing the answer'
          }
        </div>
      </div>
    </div>
  );
}

export default function ReviewPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-gray-600 dark:text-gray-400">Loading review...</div>
        </div>
      </div>
    }>
      <ReviewPageContent />
    </Suspense>
  );
}