'use client';

export interface QuizStats {
  score: number;
  total: number;
  streak: number;
  bestStreak: number;
  lastPlayed: string;
}

export interface AllStats {
  letters: QuizStats;
  words: QuizStats;
  phone: QuizStats;
}

const defaultStats: QuizStats = {
  score: 0,
  total: 0,
  streak: 0,
  bestStreak: 0,
  lastPlayed: new Date().toISOString()
};

const defaultAllStats: AllStats = {
  letters: { ...defaultStats },
  words: { ...defaultStats },
  phone: { ...defaultStats }
};

export function getQuizStats(quizType: keyof AllStats): QuizStats {
  if (typeof window === 'undefined') return defaultStats;

  try {
    const stored = localStorage.getItem('natoTrainerStats');
    if (stored) {
      const allStats: AllStats = JSON.parse(stored);
      return allStats[quizType] || defaultStats;
    }
  } catch (error) {
    console.error('Error loading stats:', error);
  }

  return defaultStats;
}

export function updateQuizStats(quizType: keyof AllStats, isCorrect: boolean): QuizStats {
  if (typeof window === 'undefined') return defaultStats;

  try {
    const stored = localStorage.getItem('natoTrainerStats');
    const allStats: AllStats = stored ? JSON.parse(stored) : { ...defaultAllStats };

    const currentStats = allStats[quizType] || { ...defaultStats };

    const newStats: QuizStats = {
      score: currentStats.score + (isCorrect ? 1 : 0),
      total: currentStats.total + 1,
      streak: isCorrect ? currentStats.streak + 1 : 0,
      bestStreak: isCorrect
        ? Math.max(currentStats.bestStreak, currentStats.streak + 1)
        : currentStats.bestStreak,
      lastPlayed: new Date().toISOString()
    };

    allStats[quizType] = newStats;
    localStorage.setItem('natoTrainerStats', JSON.stringify(allStats));

    return newStats;
  } catch (error) {
    console.error('Error saving stats:', error);
    return defaultStats;
  }
}

export function resetQuizStats(quizType: keyof AllStats): void {
  if (typeof window === 'undefined') return;

  try {
    const stored = localStorage.getItem('natoTrainerStats');
    const allStats: AllStats = stored ? JSON.parse(stored) : { ...defaultAllStats };

    allStats[quizType] = { ...defaultStats };
    localStorage.setItem('natoTrainerStats', JSON.stringify(allStats));
  } catch (error) {
    console.error('Error resetting stats:', error);
  }
}