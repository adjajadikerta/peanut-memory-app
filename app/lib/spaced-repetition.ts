'use client';

import { PhoneNumber, ReviewRating, ReviewSession, generateId } from '../data/phone-numbers';

// Anki-style SM-2 Algorithm Implementation
export function calculateNextReview(
  phoneNumber: PhoneNumber,
  rating: ReviewRating
): PhoneNumber {
  const now = new Date();
  let { interval, repetitions, easeFactor } = phoneNumber;

  // Update ease factor based on rating
  switch (rating) {
    case 'again':
      easeFactor = Math.max(1.3, easeFactor - 0.2);
      repetitions = 0;
      interval = 1;
      break;

    case 'hard':
      easeFactor = Math.max(1.3, easeFactor - 0.15);
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easeFactor * 1.2);
      }
      repetitions += 1;
      break;

    case 'good':
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions += 1;
      break;

    case 'easy':
      easeFactor = Math.min(2.5, easeFactor + 0.15);
      if (repetitions === 0) {
        interval = 4;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easeFactor * 1.3);
      }
      repetitions += 1;
      break;
  }

  // Calculate next review date
  const nextReviewDate = new Date(now);
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);

  // Update statistics
  const isCorrect = rating !== 'again';
  const newStreak = isCorrect ? phoneNumber.streak + 1 : 0;

  // Update priority based on performance
  let priority: 'due' | 'failed' | 'mastered' | 'learning' = 'learning';
  if (rating === 'again') {
    priority = 'failed';
  } else if (repetitions >= 3 && easeFactor > 2.0) {
    priority = 'mastered';
  } else if (nextReviewDate <= now) {
    priority = 'due';
  }

  return {
    ...phoneNumber,
    interval,
    repetitions,
    easeFactor,
    nextReviewDate,
    lastReviewDate: now,
    totalReviews: phoneNumber.totalReviews + 1,
    correctReviews: phoneNumber.correctReviews + (isCorrect ? 1 : 0),
    streak: newStreak,
    maxStreak: Math.max(phoneNumber.maxStreak, newStreak),
    priority,
    lastFailedDate: rating === 'again' ? now : phoneNumber.lastFailedDate
  };
}

export function getPhoneNumbers(): PhoneNumber[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem('phoneNumbers');
    if (stored) {
      const numbers = JSON.parse(stored);
      // Convert date strings back to Date objects
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return numbers.map((num: any): PhoneNumber => ({
        ...num,
        createdAt: new Date(num.createdAt),
        nextReviewDate: new Date(num.nextReviewDate),
        lastReviewDate: num.lastReviewDate ? new Date(num.lastReviewDate) : undefined
      }));
    }
  } catch (error) {
    console.error('Error loading phone numbers:', error);
  }

  return [];
}

export function savePhoneNumbers(numbers: PhoneNumber[]): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem('phoneNumbers', JSON.stringify(numbers));
  } catch (error) {
    console.error('Error saving phone numbers:', error);
  }
}

export function addPhoneNumber(phoneNumber: PhoneNumber): PhoneNumber[] {
  const numbers = getPhoneNumbers();
  numbers.push(phoneNumber);
  savePhoneNumbers(numbers);
  return numbers;
}

export function updatePhoneNumber(updatedNumber: PhoneNumber): PhoneNumber[] {
  const numbers = getPhoneNumbers();
  const index = numbers.findIndex(num => num.id === updatedNumber.id);
  if (index !== -1) {
    numbers[index] = updatedNumber;
    savePhoneNumbers(numbers);
  }
  return numbers;
}

export function deletePhoneNumber(id: string): PhoneNumber[] {
  const numbers = getPhoneNumbers();
  const filtered = numbers.filter(num => num.id !== id);
  savePhoneNumbers(filtered);
  return filtered;
}

export function getDueForReview(): PhoneNumber[] {
  const numbers = getPhoneNumbers();
  const now = new Date();

  return numbers.filter(num => num.nextReviewDate <= now)
    .sort((a, b) => a.nextReviewDate.getTime() - b.nextReviewDate.getTime());
}

// New function for continuous practice mode
export function getNumbersForPractice(includeKnown: boolean = false): PhoneNumber[] {
  const numbers = getPhoneNumbers();

  let practiceNumbers = numbers;

  if (!includeKnown) {
    // Exclude mastered numbers unless specifically requested
    practiceNumbers = numbers.filter(num => num.priority !== 'mastered');
  }

  // Sort by priority: due > failed > learning > mastered
  return practiceNumbers.sort((a, b) => {
    const priorityOrder = { due: 0, failed: 1, learning: 2, mastered: 3 };
    const aPriority = priorityOrder[a.priority];
    const bPriority = priorityOrder[b.priority];

    if (aPriority !== bPriority) {
      return aPriority - bPriority;
    }

    // Within same priority, sort by specific criteria
    switch (a.priority) {
      case 'due':
        return a.nextReviewDate.getTime() - b.nextReviewDate.getTime();
      case 'failed':
        return (b.lastFailedDate?.getTime() || 0) - (a.lastFailedDate?.getTime() || 0);
      case 'learning':
        return a.totalReviews - b.totalReviews; // Less reviewed first
      case 'mastered':
        return (a.lastReviewDate?.getTime() || 0) - (b.lastReviewDate?.getTime() || 0);
      default:
        return 0;
    }
  });
}

// Update phone number with input attempt data
export function updateInputAttempt(
  phoneNumber: PhoneNumber,
  correct: boolean,
  inputTime: number
): PhoneNumber {
  const totalAttempts = phoneNumber.totalInputAttempts + 1;
  const correctAttempts = phoneNumber.correctInputAttempts + (correct ? 1 : 0);
  const inputAccuracy = (correctAttempts / totalAttempts) * 100;
  const fastestTime = correct && inputTime < phoneNumber.fastestInputTime
    ? inputTime
    : phoneNumber.fastestInputTime;

  return {
    ...phoneNumber,
    totalInputAttempts: totalAttempts,
    correctInputAttempts: correctAttempts,
    inputAccuracy,
    fastestInputTime: fastestTime === Infinity ? inputTime : fastestTime
  };
}

export function getReviewSessions(): ReviewSession[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem('reviewSessions');
    if (stored) {
      const sessions = JSON.parse(stored);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return sessions.map((session: any): ReviewSession => ({
        ...session,
        timestamp: new Date(session.timestamp)
      }));
    }
  } catch (error) {
    console.error('Error loading review sessions:', error);
  }

  return [];
}

export function saveReviewSession(session: Omit<ReviewSession, 'id' | 'timestamp'>): void {
  if (typeof window === 'undefined') return;

  try {
    const sessions = getReviewSessions();
    const newSession: ReviewSession = {
      ...session,
      id: generateId(),
      timestamp: new Date()
    };
    sessions.push(newSession);

    // Keep only last 1000 sessions to prevent localStorage bloat
    if (sessions.length > 1000) {
      sessions.splice(0, sessions.length - 1000);
    }

    localStorage.setItem('reviewSessions', JSON.stringify(sessions));
  } catch (error) {
    console.error('Error saving review session:', error);
  }
}

export function getStats() {
  const numbers = getPhoneNumbers();
  const sessions = getReviewSessions();

  const totalNumbers = numbers.length;
  const masteredNumbers = numbers.filter(num => num.priority === 'mastered').length;
  const learningNumbers = numbers.filter(num => num.priority === 'learning').length;
  const failedNumbers = numbers.filter(num => num.priority === 'failed').length;
  const dueToday = getDueForReview().length;

  const totalReviews = sessions.length;
  const todaySessions = sessions.filter(session => {
    const today = new Date();
    const sessionDate = session.timestamp;
    return sessionDate.toDateString() === today.toDateString();
  });

  const todayReviews = todaySessions.length;
  const todayAccuracy = todayReviews > 0
    ? (todaySessions.filter(s => s.rating !== 'again').length / todayReviews) * 100
    : 0;

  // Input-specific stats
  const inputSessions = sessions.filter(s => s.mode === 'input');
  const todayInputSessions = todaySessions.filter(s => s.mode === 'input');
  const inputAccuracy = inputSessions.length > 0
    ? (inputSessions.filter(s => s.correctInput).length / inputSessions.length) * 100
    : 0;
  const todayInputAccuracy = todayInputSessions.length > 0
    ? (todayInputSessions.filter(s => s.correctInput).length / todayInputSessions.length) * 100
    : 0;

  // Calculate average input time
  const correctInputSessions = inputSessions.filter(s => s.correctInput && s.inputTime);
  const avgInputTime = correctInputSessions.length > 0
    ? correctInputSessions.reduce((sum, s) => sum + (s.inputTime || 0), 0) / correctInputSessions.length
    : 0;

  return {
    totalNumbers,
    masteredNumbers,
    learningNumbers,
    failedNumbers,
    dueToday,
    totalReviews,
    todayReviews,
    todayAccuracy,
    inputAccuracy,
    todayInputAccuracy,
    avgInputTime
  };
}