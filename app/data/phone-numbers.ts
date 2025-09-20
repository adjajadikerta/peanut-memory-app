export interface PhoneNumber {
  id: string;
  label: string;
  number: string;
  mnemonic: string;
  createdAt: Date;

  // Spaced repetition data
  interval: number; // days until next review
  repetitions: number; // number of successful reviews
  easeFactor: number; // ease of remembering (1.3 - 2.5)
  nextReviewDate: Date;
  lastReviewDate?: Date;

  // Enhanced statistics
  totalReviews: number;
  correctReviews: number;
  streak: number;
  maxStreak: number;
  averageTime?: number; // seconds to recall

  // New input-based tracking
  totalInputAttempts: number;
  correctInputAttempts: number;
  inputAccuracy: number; // percentage
  fastestInputTime: number; // milliseconds

  // Priority for continuous practice
  priority: 'due' | 'failed' | 'mastered' | 'learning';
  lastFailedDate?: Date;
}

export interface ReviewSession {
  id: string;
  phoneNumberId: string;
  rating: ReviewRating;
  responseTime: number; // milliseconds
  mode: QuizMode;
  timestamp: Date;

  // New input tracking
  userInput?: string;
  correctInput: boolean;
  inputTime?: number; // milliseconds for typing
}

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export type QuizMode = 'review' | 'reverse' | 'mnemonic' | 'cram' | 'input';

export interface ChunkedNumber {
  chunks: string[];
  formatted: string;
}

// NATO phonetic for digits
export const DIGIT_NATO: { [key: string]: string } = {
  '0': 'Zero',
  '1': 'One',
  '2': 'Two',
  '3': 'Three',
  '4': 'Four',
  '5': 'Five',
  '6': 'Six',
  '7': 'Seven',
  '8': 'Eight',
  '9': 'Nine'
};

// Utility functions
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function formatPhoneNumber(number: string): string {
  // Remove all non-digits except + for international
  const hasPlus = number.startsWith('+');
  const digits = number.replace(/\D/g, '');

  // Australian phone number formatting
  if (hasPlus && digits.length === 13 && digits.startsWith('61')) {
    // International Australian: +61 403 489 052
    return `+${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  } else if (digits.length === 10 && digits.startsWith('04')) {
    // Australian mobile: 0403 489 052 (4-3-3 format)
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  } else if (digits.length === 10 && (digits.startsWith('02') || digits.startsWith('03') || digits.startsWith('07') || digits.startsWith('08'))) {
    // Australian landline: 02 9876 5432 (2-4-4 format)
    return `${digits.slice(0, 2)} ${digits.slice(2, 6)} ${digits.slice(6)}`;
  } else if (digits.length === 10) {
    // US format fallback: XXX-XXX-XXXX
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  } else if (digits.length === 11 && digits[0] === '1') {
    // US with country code: +1 XXX-XXX-XXXX
    return `+1 ${digits.slice(1, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`;
  }

  // For other lengths, chunk into groups of 3-4
  const chunks = [];
  for (let i = 0; i < digits.length; i += 3) {
    chunks.push(digits.slice(i, i + 3));
  }
  return chunks.join('-');
}

export function chunkPhoneNumber(number: string): ChunkedNumber {
  const hasPlus = number.startsWith('+');
  const digits = number.replace(/\D/g, '');
  const chunks: string[] = [];

  // Australian phone number chunking
  if (hasPlus && digits.length === 13 && digits.startsWith('61')) {
    // International Australian: +61 403 489 052
    chunks.push(`+${digits.slice(0, 2)}`);
    chunks.push(digits.slice(2, 5));
    chunks.push(digits.slice(5, 8));
    chunks.push(digits.slice(8));
  } else if (digits.length === 10 && digits.startsWith('04')) {
    // Australian mobile: 0403 489 052 (4-3-3 format)
    chunks.push(digits.slice(0, 4));
    chunks.push(digits.slice(4, 7));
    chunks.push(digits.slice(7));
  } else if (digits.length === 10 && (digits.startsWith('02') || digits.startsWith('03') || digits.startsWith('07') || digits.startsWith('08'))) {
    // Australian landline: 02 9876 5432 (2-4-4 format)
    chunks.push(digits.slice(0, 2));
    chunks.push(digits.slice(2, 6));
    chunks.push(digits.slice(6));
  } else if (digits.length === 10) {
    // US format fallback
    chunks.push(digits.slice(0, 3));
    chunks.push(digits.slice(3, 6));
    chunks.push(digits.slice(6));
  } else if (digits.length === 11 && digits[0] === '1') {
    // US with country code
    chunks.push(digits.slice(0, 1));
    chunks.push(digits.slice(1, 4));
    chunks.push(digits.slice(4, 7));
    chunks.push(digits.slice(7));
  } else {
    // Default chunking for other formats
    for (let i = 0; i < digits.length; i += 3) {
      chunks.push(digits.slice(i, i + 3));
    }
  }

  return {
    chunks,
    formatted: formatPhoneNumber(number)
  };
}

export function digitToNATO(digit: string): string {
  return DIGIT_NATO[digit] || digit;
}

export function numberToNATO(number: string): string {
  return number.replace(/\D/g, '').split('').map(digit => digitToNATO(digit)).join(' ');
}

// Helper functions for input validation and comparison
export function normalizePhoneInput(input: string): string {
  // Remove all non-digits except + for international numbers
  if (input.trim().startsWith('+')) {
    return input.replace(/[^\d+]/g, '');
  }
  return input.replace(/\D/g, '');
}

export function comparePhoneNumbers(input: string, target: string): boolean {
  const normalizedInput = normalizePhoneInput(input);
  const normalizedTarget = normalizePhoneInput(target);

  // Direct match
  if (normalizedInput === normalizedTarget) return true;

  // Handle Australian international vs domestic equivalence
  // +61 403 489 052 should match 0403 489 052
  if (normalizedTarget.startsWith('+61') && normalizedInput.startsWith('0')) {
    const intlNumber = normalizedTarget.slice(3); // Remove +61
    const domesticNumber = normalizedInput.slice(1); // Remove 0
    return intlNumber === domesticNumber;
  }

  if (normalizedInput.startsWith('+61') && normalizedTarget.startsWith('0')) {
    const intlNumber = normalizedInput.slice(3); // Remove +61
    const domesticNumber = normalizedTarget.slice(1); // Remove 0
    return intlNumber === domesticNumber;
  }

  return false;
}

export function getPhoneNumberPlaceholder(number: string): string {
  const hasPlus = number.startsWith('+');
  const digits = number.replace(/\D/g, '');

  if (hasPlus && digits.length === 13 && digits.startsWith('61')) {
    return '+61 XXX XXX XXX';
  } else if (digits.length === 10 && digits.startsWith('04')) {
    return '0XXX XXX XXX';
  } else if (digits.length === 10 && (digits.startsWith('02') || digits.startsWith('03') || digits.startsWith('07') || digits.startsWith('08'))) {
    return '0X XXXX XXXX';
  }

  return 'Enter phone number...';
}

export function calculateInputScore(correct: boolean, timeMs: number): number {
  if (!correct) return 0;

  // Base score for correct answer
  let score = 100;

  // Time bonus (faster = more points)
  if (timeMs < 3000) score += 50; // Under 3 seconds
  else if (timeMs < 5000) score += 30; // Under 5 seconds
  else if (timeMs < 10000) score += 10; // Under 10 seconds

  return Math.round(score);
}

export function createNewPhoneNumber(label: string, number: string, mnemonic: string = ''): PhoneNumber {
  const now = new Date();
  // Keep original formatting for international numbers with +
  const cleanedNumber = number.startsWith('+') ? number : number.replace(/\D/g, '');

  return {
    id: generateId(),
    label,
    number: cleanedNumber,
    mnemonic,
    createdAt: now,

    // Initial spaced repetition values
    interval: 1, // Start with 1 day
    repetitions: 0,
    easeFactor: 2.5, // Default ease factor
    nextReviewDate: now, // Available immediately

    // Statistics
    totalReviews: 0,
    correctReviews: 0,
    streak: 0,
    maxStreak: 0,

    // New input-based tracking
    totalInputAttempts: 0,
    correctInputAttempts: 0,
    inputAccuracy: 0,
    fastestInputTime: Infinity,

    // Priority for continuous practice
    priority: 'learning'
  };
}