'use client';

import {
  SpellingProgress,
  SpellingSession,
  SpellingStats,
  SpellingWord,
  generateId,
  WORD_LISTS,
  getWordsByDifficulty,
  shouldUnlockNextDifficulty
} from '../data/nato-spelling';

// Progress management
export function getSpellingProgress(): SpellingProgress[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem('natoSpellingProgress');
    if (stored) {
      const progress = JSON.parse(stored);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return progress.map((p: any): SpellingProgress => ({
        ...p,
        lastAttempt: new Date(p.lastAttempt)
      }));
    }
  } catch (error) {
    console.error('Error loading spelling progress:', error);
  }

  return [];
}

export function saveSpellingProgress(progress: SpellingProgress[]): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem('natoSpellingProgress', JSON.stringify(progress));
  } catch (error) {
    console.error('Error saving spelling progress:', error);
  }
}

export function initializeProgress(): SpellingProgress[] {
  const existingProgress = getSpellingProgress();

  // Initialize progress for all words if not exists
  const allProgress: SpellingProgress[] = WORD_LISTS.map(word => {
    const existing = existingProgress.find(p => p.wordId === word.id);
    if (existing) return existing;

    return {
      wordId: word.id,
      attempts: 0,
      successes: 0,
      bestTime: 0,
      lastAttempt: new Date(),
      unlocked: word.difficulty === 'easy' // Start with easy words unlocked
    };
  });

  saveSpellingProgress(allProgress);
  return allProgress;
}

export function updateWordProgress(
  wordId: string,
  correct: boolean,
  timeToComplete: number
): SpellingProgress[] {
  const progress = getSpellingProgress();
  const wordProgress = progress.find(p => p.wordId === wordId);

  if (wordProgress) {
    wordProgress.attempts += 1;
    if (correct) {
      wordProgress.successes += 1;
      if (wordProgress.bestTime === 0 || timeToComplete < wordProgress.bestTime) {
        wordProgress.bestTime = timeToComplete;
      }
    }
    wordProgress.lastAttempt = new Date();
  }

  // Check if we should unlock next difficulty level
  const currentWord = WORD_LISTS.find(w => w.id === wordId);
  if (currentWord && correct) {
    if (currentWord.difficulty === 'easy' && shouldUnlockNextDifficulty(progress, 'easy')) {
      // Unlock medium words
      progress.forEach(p => {
        const word = WORD_LISTS.find(w => w.id === p.wordId);
        if (word?.difficulty === 'medium') {
          p.unlocked = true;
        }
      });
    } else if (currentWord.difficulty === 'medium' && shouldUnlockNextDifficulty(progress, 'medium')) {
      // Unlock hard words
      progress.forEach(p => {
        const word = WORD_LISTS.find(w => w.id === p.wordId);
        if (word?.difficulty === 'hard') {
          p.unlocked = true;
        }
      });
    }
  }

  saveSpellingProgress(progress);
  return progress;
}

// Session management
export function getSpellingSessions(): SpellingSession[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem('natoSpellingSessions');
    if (stored) {
      const sessions = JSON.parse(stored);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return sessions.map((s: any): SpellingSession => ({
        ...s,
        timestamp: new Date(s.timestamp)
      }));
    }
  } catch (error) {
    console.error('Error loading spelling sessions:', error);
  }

  return [];
}

export function saveSpellingSession(session: Omit<SpellingSession, 'id' | 'timestamp'>): void {
  if (typeof window === 'undefined') return;

  try {
    const sessions = getSpellingSessions();
    const newSession: SpellingSession = {
      ...session,
      id: generateId(),
      timestamp: new Date()
    };
    sessions.push(newSession);

    // Keep only last 500 sessions
    if (sessions.length > 500) {
      sessions.splice(0, sessions.length - 500);
    }

    localStorage.setItem('natoSpellingSessions', JSON.stringify(sessions));
  } catch (error) {
    console.error('Error saving spelling session:', error);
  }
}

// Statistics
export function getSpellingStats(): SpellingStats {
  const progress = getSpellingProgress();
  const sessions = getSpellingSessions();

  const totalWords = WORD_LISTS.length;
  const wordsCompleted = progress.filter(p => p.successes >= 1).length;

  // Calculate current streak
  let currentStreak = 0;
  const recentSessions = sessions.slice(-20).reverse(); // Last 20 sessions, most recent first
  for (const session of recentSessions) {
    if (session.correct) {
      currentStreak++;
    } else {
      break;
    }
  }

  // Calculate best streak
  let bestStreak = 0;
  let tempStreak = 0;
  for (const session of sessions) {
    if (session.correct) {
      tempStreak++;
      bestStreak = Math.max(bestStreak, tempStreak);
    } else {
      tempStreak = 0;
    }
  }

  // Calculate average time (for correct answers only)
  const correctSessions = sessions.filter(s => s.correct);
  const averageTime = correctSessions.length > 0
    ? correctSessions.reduce((sum, s) => sum + s.timeToComplete, 0) / correctSessions.length
    : 0;

  // Calculate accuracy
  const accuracy = sessions.length > 0
    ? (correctSessions.length / sessions.length) * 100
    : 0;

  // Count unlocked words by difficulty
  const easyWords = getWordsByDifficulty('easy');
  const mediumWords = getWordsByDifficulty('medium');
  const hardWords = getWordsByDifficulty('hard');

  const easyUnlocked = progress.filter(p =>
    easyWords.some(w => w.id === p.wordId) && p.unlocked
  ).length;

  const mediumUnlocked = progress.filter(p =>
    mediumWords.some(w => w.id === p.wordId) && p.unlocked
  ).length;

  const hardUnlocked = progress.filter(p =>
    hardWords.some(w => w.id === p.wordId) && p.unlocked
  ).length;

  return {
    totalWords,
    wordsCompleted,
    currentStreak,
    bestStreak,
    averageTime,
    accuracy,
    easyUnlocked,
    mediumUnlocked,
    hardUnlocked
  };
}

export function resetSpellingProgress(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem('natoSpellingProgress');
    localStorage.removeItem('natoSpellingSessions');
  } catch (error) {
    console.error('Error resetting spelling progress:', error);
  }
}

// Get next word to practice
export function getNextWord(difficulty?: 'easy' | 'medium' | 'hard', category?: string): {
  word: SpellingWord;
  progress: SpellingProgress | undefined;
} {
  const progress = getSpellingProgress();
  let availableWords = WORD_LISTS.filter(word => {
    const wordProgress = progress.find(p => p.wordId === word.id);
    return wordProgress?.unlocked;
  });

  if (difficulty) {
    availableWords = availableWords.filter(word => word.difficulty === difficulty);
  }

  if (category) {
    availableWords = availableWords.filter(word => word.category === category);
  }

  if (availableWords.length === 0) {
    // Fallback to easy words
    availableWords = WORD_LISTS.filter(word => word.difficulty === 'easy');
  }

  // Prioritize words that haven't been attempted recently or have lower success rates
  availableWords.sort((a, b) => {
    const aProgress = progress.find(p => p.wordId === a.id);
    const bProgress = progress.find(p => p.wordId === b.id);

    const aSuccessRate = aProgress ? (aProgress.attempts > 0 ? aProgress.successes / aProgress.attempts : 0) : 0;
    const bSuccessRate = bProgress ? (bProgress.attempts > 0 ? bProgress.successes / bProgress.attempts : 0) : 0;

    // Prioritize words with lower success rates
    return aSuccessRate - bSuccessRate;
  });

  const selectedWord = availableWords[0];
  const wordProgress = progress.find(p => p.wordId === selectedWord.id);

  return {
    word: selectedWord,
    progress: wordProgress
  };
}