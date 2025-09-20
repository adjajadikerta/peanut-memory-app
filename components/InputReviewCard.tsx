'use client';

import { useState, useEffect, useRef } from 'react';
import {
  PhoneNumber,
  ReviewRating,
  comparePhoneNumbers,
  formatPhoneNumber,
  getPhoneNumberPlaceholder,
  calculateInputScore
} from '../app/data/phone-numbers';
import { updateInputAttempt } from '../app/lib/spaced-repetition';

interface InputReviewCardProps {
  phoneNumber: PhoneNumber;
  mode: 'review' | 'reverse' | 'input';
  onComplete: (
    rating: ReviewRating,
    responseTime: number,
    userInput: string,
    correct: boolean,
    inputTime: number
  ) => void;
}

export default function InputReviewCard({ phoneNumber, mode, onComplete }: InputReviewCardProps) {
  const [userInput, setUserInput] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime] = useState(Date.now());
  const [inputStartTime, setInputStartTime] = useState<number | null>(null);
  const [inputTime, setInputTime] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [flashClass, setFlashClass] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus input when component mounts
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    // Track when user starts typing
    if (userInput.length === 1 && inputStartTime === null) {
      setInputStartTime(Date.now());
    }
  }, [userInput, inputStartTime]);

  // Reset state when phoneNumber changes
  useEffect(() => {
    setUserInput('');
    setIsSubmitted(false);
    setIsCorrect(false);
    setInputStartTime(null);
    setInputTime(0);
    setShowFeedback(false);
    setScore(0);
    setFlashClass('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [phoneNumber.id]);

  const handleSubmit = () => {
    if (isSubmitted || !userInput.trim()) return;

    const finalInputTime = inputStartTime ? Date.now() - inputStartTime : 0;
    setInputTime(finalInputTime);

    const correct = comparePhoneNumbers(userInput, phoneNumber.number);
    setIsCorrect(correct);
    setIsSubmitted(true);
    setShowFeedback(true);

    // Flash animation
    setFlashClass(correct ? 'flash-success' : 'flash-error');

    // Update input attempt tracking
    updateInputAttempt(phoneNumber, correct, finalInputTime);
    
    const calculatedScore = calculateInputScore(correct, finalInputTime);
    setScore(calculatedScore);

    // Auto-advance after showing feedback
    setTimeout(() => {
      if (correct) {
        // If correct, rate based on input time
        let rating: ReviewRating = 'good';
        if (finalInputTime < 3000) rating = 'easy';
        else if (finalInputTime > 10000) rating = 'hard';

        onComplete(rating, Date.now() - startTime, userInput, correct, finalInputTime);
      } else {
        setShowFeedback(false);
        // Show correct answer and rating options for incorrect answers
      }
    }, correct ? 1500 : 3000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!isSubmitted) {
        handleSubmit();
      }
    }
  };

  const handleRate = (rating: ReviewRating) => {
    onComplete(rating, Date.now() - startTime, userInput, false, inputTime);
  };

  const handleNext = () => {
    // Clear input and reset for next attempt
    setUserInput('');
    setIsSubmitted(false);
    setIsCorrect(false);
    setInputStartTime(null);
    setInputTime(0);
    setShowFeedback(false);
    setScore(0);
    setFlashClass('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const formatTime = (ms: number) => {
    return (ms / 1000).toFixed(1) + 's';
  };

  const renderPrompt = () => {
    switch (mode) {
      case 'review':
      case 'input':
        return (
          <div className="text-center mb-8">
            <h3 className="text-sm text-muted mb-3 font-medium uppercase tracking-wide">
              Type the phone number for:
            </h3>
            <div className="text-4xl font-bold mb-6" style={{ color: 'var(--secondary)' }}>
              {phoneNumber.label}
            </div>
            {phoneNumber.mnemonic && (
              <div className="text-sm text-muted italic bg-white rounded-lg px-4 py-2 inline-block" style={{ border: '1px solid var(--border)' }}>
                Hint: &quot;{phoneNumber.mnemonic}&quot;
              </div>
            )}
          </div>
        );

      case 'reverse':
        return (
          <div className="text-center mb-8">
            <h3 className="text-sm text-muted mb-3 font-medium uppercase tracking-wide">
              Who does this number belong to?
            </h3>
            <div className="text-2xl font-mono font-bold mb-4" style={{ color: 'var(--secondary)' }}>
              {formatPhoneNumber(phoneNumber.number)}
            </div>
            <div className="text-sm text-muted">
              Type the contact name:
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const renderFeedback = () => {
    if (!showFeedback) return null;

    return (
      <div className={`text-center mb-6 p-6 rounded-2xl transition-all duration-300 ${
        isCorrect
          ? 'bg-white border-2' 
          : 'bg-white border-2'
      }`} style={{ 
        borderColor: isCorrect ? 'var(--accent)' : 'var(--secondary)',
        boxShadow: isCorrect ? '0 4px 12px rgba(200, 107, 74, 0.1)' : '0 4px 12px rgba(46, 74, 60, 0.1)'
      }}>
        <div className={`text-3xl font-bold mb-4 ${
          isCorrect ? 'text-accent' : 'text-secondary'
        }`} style={{ 
          color: isCorrect ? 'var(--accent)' : 'var(--secondary)'
        }}>
          {isCorrect ? '✓ Correct!' : '✗ Incorrect'}
        </div>

        {isCorrect ? (
          <div className="space-y-3">
            <div className="text-xl font-semibold" style={{ color: 'var(--accent)' }}>
              +{score} points
            </div>
            <div className="text-sm text-muted">
              Completed in {formatTime(inputTime)}
            </div>
            <div className="text-xs text-muted">
              Accuracy: {Math.round(phoneNumber.inputAccuracy)}% • Streak: {phoneNumber.streak}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm text-muted font-medium">
              Correct answer:
            </div>
            <div className="text-xl font-mono font-bold" style={{ color: 'var(--secondary)' }}>
              {formatPhoneNumber(phoneNumber.number)}
            </div>
            <div className="text-sm text-muted">
              Your input: {userInput}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderRatingButtons = () => {
    if (isCorrect || !isSubmitted || showFeedback) return null;

    return (
      <div className="space-y-6">
        <div className="text-center text-sm text-muted mb-6 font-medium">
          How well did you know this number?
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => handleRate('again')}
            className="btn-secondary py-4 px-6 rounded-2xl"
          >
            <div className="text-sm font-semibold">Again</div>
            <div className="text-xs opacity-90">&lt;1 day</div>
          </button>

          <button
            onClick={() => handleRate('hard')}
            className="py-4 px-6 rounded-2xl font-medium transition-all duration-200 text-white"
            style={{ background: 'var(--accent)' }}
            onMouseEnter={(e) => (e.target as HTMLElement).style.background = '#B85A3E'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.background = 'var(--accent)'}
          >
            <div className="text-sm font-semibold">Hard</div>
            <div className="text-xs opacity-90">&lt;6 days</div>
          </button>

          <button
            onClick={() => handleRate('good')}
            className="btn-primary py-4 px-6 rounded-2xl"
          >
            <div className="text-sm font-semibold">Good</div>
            <div className="text-xs opacity-90">&lt;10 days</div>
          </button>

          <button
            onClick={() => handleRate('easy')}
            className="py-4 px-6 rounded-2xl font-medium transition-all duration-200 text-white"
            style={{ background: 'var(--secondary)' }}
            onMouseEnter={(e) => (e.target as HTMLElement).style.background = '#1F3328'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.background = 'var(--secondary)'}
          >
            <div className="text-sm font-semibold">Easy</div>
            <div className="text-xs opacity-90">4+ days</div>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-lg mx-auto">
      {/* Card */}
      <div className={`memory-card min-h-[500px] flex flex-col overflow-hidden transition-all duration-300 ${flashClass}`}>
        {/* Progress Indicators */}
        <div className="px-8 pt-6 pb-4">
          <div className="flex justify-between items-center text-sm text-muted mb-4">
            <span className="font-medium">Accuracy: {Math.round(phoneNumber.inputAccuracy)}%</span>
            <span className="font-medium">Streak: {phoneNumber.streak}</span>
            <span className="font-medium">Attempts: {phoneNumber.totalInputAttempts}</span>
          </div>
          <div className="w-full rounded-full h-2" style={{ background: 'var(--border)' }}>
            <div
              className="h-2 rounded-full transition-all duration-500"
              style={{ 
                width: `${Math.min(phoneNumber.inputAccuracy, 100)}%`,
                background: 'var(--accent)'
              }}
            ></div>
          </div>
        </div>

        <div className="flex-1 p-8">
          {renderPrompt()}
          {renderFeedback()}

          {/* Input Field */}
          {!isSubmitted && (
            <div className="mb-8">
              <input
                ref={inputRef}
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={mode === 'reverse' ? 'Enter contact name...' : getPhoneNumberPlaceholder(phoneNumber.number)}
                className={`w-full px-6 py-4 text-xl font-mono text-center border-2 rounded-2xl focus:ring-4 transition-all duration-300 bg-white text-gray-800 ${
                  flashClass === 'flash-success' 
                    ? 'border-accent bg-accent/5' 
                    : flashClass === 'flash-error'
                    ? 'border-secondary bg-secondary/5'
                    : 'border-border focus:border-accent focus:ring-accent/20'
                }`}
                style={{
                  borderColor: flashClass === 'flash-success' ? 'var(--accent)' : 
                              flashClass === 'flash-error' ? 'var(--secondary)' : 'var(--border)',
                  backgroundColor: flashClass === 'flash-success' ? 'rgba(200, 107, 74, 0.05)' : 
                                  flashClass === 'flash-error' ? 'rgba(46, 74, 60, 0.05)' : 'white'
                }}
                autoComplete="off"
                spellCheck="false"
              />
            </div>
          )}

          {/* Submit Button */}
          {!isSubmitted && (
            <div className="text-center">
              <button
                onClick={handleSubmit}
                disabled={!userInput.trim()}
                className="btn-primary text-lg py-4 px-12 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit (Enter)
              </button>
            </div>
          )}

          {/* Rating Buttons for Incorrect Answers */}
          {renderRatingButtons()}

          {/* Next Button for Incorrect Answers */}
          {!isCorrect && isSubmitted && !showFeedback && (
            <div className="text-center mt-6">
              <button
                onClick={handleNext}
                className="py-3 px-8 rounded-2xl font-medium transition-all duration-200 text-white"
                style={{ background: 'var(--secondary)' }}
                onMouseEnter={(e) => (e.target as HTMLElement).style.background = '#1F3328'}
                onMouseLeave={(e) => (e.target as HTMLElement).style.background = 'var(--secondary)'}
              >
                Try Again
              </button>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        {isSubmitted && (
          <div className="px-8 pb-6">
            <div className="w-full rounded-full h-2" style={{ background: 'var(--border)' }}>
              <div
                className="h-2 rounded-full transition-all duration-1000"
                style={{ 
                  width: isCorrect ? '100%' : '50%',
                  background: isCorrect ? 'var(--accent)' : 'var(--secondary)'
                }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Help Text */}
      {!isSubmitted && (
        <div className="text-center mt-6 text-sm text-muted">
          {mode === 'reverse'
            ? 'Enter the contact name for this number'
            : 'Enter with or without spaces/formatting'}
        </div>
      )}
    </div>
  );
}