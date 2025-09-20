export interface SpellingWord {
  id: string;
  word: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  natoSpelling: string;
}

export interface SpellingProgress {
  wordId: string;
  attempts: number;
  successes: number;
  bestTime: number;
  lastAttempt: Date;
  unlocked: boolean;
}

export interface SpellingSession {
  id: string;
  wordId: string;
  word: string;
  userInput: string;
  correct: boolean;
  timeToComplete: number;
  difficulty: string;
  category: string;
  timestamp: Date;
}

export interface SpellingStats {
  totalWords: number;
  wordsCompleted: number;
  currentStreak: number;
  bestStreak: number;
  averageTime: number;
  accuracy: number;
  easyUnlocked: number;
  mediumUnlocked: number;
  hardUnlocked: number;
}

// NATO alphabet mapping
export const NATO_LETTERS: { [key: string]: string } = {
  'A': 'Alpha',
  'B': 'Bravo',
  'C': 'Charlie',
  'D': 'Delta',
  'E': 'Echo',
  'F': 'Foxtrot',
  'G': 'Golf',
  'H': 'Hotel',
  'I': 'India',
  'J': 'Juliet',
  'K': 'Kilo',
  'L': 'Lima',
  'M': 'Mike',
  'N': 'November',
  'O': 'Oscar',
  'P': 'Papa',
  'Q': 'Quebec',
  'R': 'Romeo',
  'S': 'Sierra',
  'T': 'Tango',
  'U': 'Uniform',
  'V': 'Victor',
  'W': 'Whiskey',
  'X': 'X-ray',
  'Y': 'Yankee',
  'Z': 'Zulu'
};

// Word lists by difficulty and category
export const WORD_LISTS: SpellingWord[] = [
  // Easy words (3-4 letters)
  { id: 'e1', word: 'CAR', category: 'Common', difficulty: 'easy', natoSpelling: 'Charlie Alpha Romeo' },
  { id: 'e2', word: 'HELP', category: 'Common', difficulty: 'easy', natoSpelling: 'Hotel Echo Lima Papa' },
  { id: 'e3', word: 'FIRE', category: 'Emergency', difficulty: 'easy', natoSpelling: 'Foxtrot India Romeo Echo' },
  { id: 'e4', word: 'HOME', category: 'Common', difficulty: 'easy', natoSpelling: 'Hotel Oscar Mike Echo' },
  { id: 'e5', word: 'FOOD', category: 'Common', difficulty: 'easy', natoSpelling: 'Foxtrot Oscar Oscar Delta' },
  { id: 'e6', word: 'BOOK', category: 'Common', difficulty: 'easy', natoSpelling: 'Bravo Oscar Oscar Kilo' },
  { id: 'e7', word: 'GAME', category: 'Common', difficulty: 'easy', natoSpelling: 'Golf Alpha Mike Echo' },
  { id: 'e8', word: 'TEAM', category: 'Common', difficulty: 'easy', natoSpelling: 'Tango Echo Alpha Mike' },
  { id: 'e9', word: 'CODE', category: 'Tech', difficulty: 'easy', natoSpelling: 'Charlie Oscar Delta Echo' },
  { id: 'e10', word: 'DATA', category: 'Tech', difficulty: 'easy', natoSpelling: 'Delta Alpha Tango Alpha' },

  // Medium words (5-7 letters)
  { id: 'm1', word: 'FRIEND', category: 'Common', difficulty: 'medium', natoSpelling: 'Foxtrot Romeo India Echo November Delta' },
  { id: 'm2', word: 'PYTHON', category: 'Tech', difficulty: 'medium', natoSpelling: 'Papa Yankee Tango Hotel Oscar November' },
  { id: 'm3', word: 'GITHUB', category: 'Tech', difficulty: 'medium', natoSpelling: 'Golf India Tango Hotel Uniform Bravo' },
  { id: 'm4', word: 'SCHOOL', category: 'Common', difficulty: 'medium', natoSpelling: 'Sierra Charlie Hotel Oscar Oscar Lima' },
  { id: 'm5', word: 'OFFICE', category: 'Common', difficulty: 'medium', natoSpelling: 'Oscar Foxtrot Foxtrot India Charlie Echo' },
  { id: 'm6', word: 'MOBILE', category: 'Tech', difficulty: 'medium', natoSpelling: 'Mike Oscar Bravo India Lima Echo' },
  { id: 'm7', word: 'ROUTER', category: 'Tech', difficulty: 'medium', natoSpelling: 'Romeo Oscar Uniform Tango Echo Romeo' },
  { id: 'm8', word: 'SERVER', category: 'Tech', difficulty: 'medium', natoSpelling: 'Sierra Echo Romeo Victor Echo Romeo' },
  { id: 'm9', word: 'RESCUE', category: 'Emergency', difficulty: 'medium', natoSpelling: 'Romeo Echo Sierra Charlie Uniform Echo' },
  { id: 'm10', word: 'AIRPORT', category: 'Aviation', difficulty: 'medium', natoSpelling: 'Alpha India Romeo Papa Oscar Romeo Tango' },

  // Hard words (8+ letters)
  { id: 'h1', word: 'JAVASCRIPT', category: 'Tech', difficulty: 'hard', natoSpelling: 'Juliet Alpha Victor Alpha Sierra Charlie Romeo India Papa Tango' },
  { id: 'h2', word: 'ALGORITHM', category: 'Tech', difficulty: 'hard', natoSpelling: 'Alpha Lima Golf Oscar Romeo India Tango Hotel Mike' },
  { id: 'h3', word: 'DATABASE', category: 'Tech', difficulty: 'hard', natoSpelling: 'Delta Alpha Tango Alpha Bravo Alpha Sierra Echo' },
  { id: 'h4', word: 'FRAMEWORK', category: 'Tech', difficulty: 'hard', natoSpelling: 'Foxtrot Romeo Alpha Mike Echo Whiskey Oscar Romeo Kilo' },
  { id: 'h5', word: 'EMERGENCY', category: 'Emergency', difficulty: 'hard', natoSpelling: 'Echo Mike Echo Romeo Golf Echo November Charlie Yankee' },
  { id: 'h6', word: 'DEVELOPER', category: 'Tech', difficulty: 'hard', natoSpelling: 'Delta Echo Victor Echo Lima Oscar Papa Echo Romeo' },
  { id: 'h7', word: 'KUBERNETES', category: 'Tech', difficulty: 'hard', natoSpelling: 'Kilo Uniform Bravo Echo Romeo November Echo Tango Echo Sierra' },
  { id: 'h8', word: 'HELICOPTER', category: 'Aviation', difficulty: 'hard', natoSpelling: 'Hotel Echo Lima India Charlie Oscar Papa Tango Echo Romeo' },
  { id: 'h9', word: 'FREQUENCY', category: 'Aviation', difficulty: 'hard', natoSpelling: 'Foxtrot Romeo Echo Quebec Uniform Echo November Charlie Yankee' },
  { id: 'h10', word: 'TYPESCRIPT', category: 'Tech', difficulty: 'hard', natoSpelling: 'Tango Yankee Papa Echo Sierra Charlie Romeo India Papa Tango' }
];

// Utility functions
export function wordToNATO(word: string): string {
  return word.toUpperCase().split('').map(letter => NATO_LETTERS[letter] || letter).join(' ');
}

export function validateNATOSpelling(userInput: string, correctSpelling: string): boolean {
  const normalizeSpelling = (text: string) =>
    text.toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim();

  return normalizeSpelling(userInput) === normalizeSpelling(correctSpelling);
}

export function getWordsByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): SpellingWord[] {
  return WORD_LISTS.filter(word => word.difficulty === difficulty);
}

export function getWordsByCategory(category: string): SpellingWord[] {
  return WORD_LISTS.filter(word => word.category === category);
}

export function getRandomWord(difficulty?: 'easy' | 'medium' | 'hard', category?: string): SpellingWord {
  let words = WORD_LISTS;

  if (difficulty) {
    words = words.filter(word => word.difficulty === difficulty);
  }

  if (category) {
    words = words.filter(word => word.category === category);
  }

  if (words.length === 0) {
    words = WORD_LISTS.filter(word => word.difficulty === 'easy');
  }

  return words[Math.floor(Math.random() * words.length)];
}

export function getUnlockedWords(progress: SpellingProgress[]): SpellingWord[] {
  const unlockedIds = progress.filter(p => p.unlocked).map(p => p.wordId);
  return WORD_LISTS.filter(word => unlockedIds.includes(word.id));
}

export function shouldUnlockNextDifficulty(progress: SpellingProgress[], currentDifficulty: 'easy' | 'medium' | 'hard'): boolean {
  const difficultyWords = getWordsByDifficulty(currentDifficulty);
  const completedWords = progress.filter(p =>
    difficultyWords.some(w => w.id === p.wordId) && p.successes >= 3
  );

  // Unlock next difficulty when 70% of current difficulty is completed
  return completedWords.length >= Math.ceil(difficultyWords.length * 0.7);
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export const CATEGORIES = Array.from(new Set(WORD_LISTS.map(word => word.category)));

export const DIFFICULTY_COLORS = {
  easy: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  medium: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  hard: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
};