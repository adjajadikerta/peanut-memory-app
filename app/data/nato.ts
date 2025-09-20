export interface NATOLetter {
  letter: string;
  word: string;
  pronunciation?: string;
}

export const NATO_ALPHABET: NATOLetter[] = [
  { letter: 'A', word: 'Alpha', pronunciation: 'AL-fah' },
  { letter: 'B', word: 'Bravo', pronunciation: 'BRAH-voh' },
  { letter: 'C', word: 'Charlie', pronunciation: 'CHAR-lee' },
  { letter: 'D', word: 'Delta', pronunciation: 'DELL-tah' },
  { letter: 'E', word: 'Echo', pronunciation: 'ECK-oh' },
  { letter: 'F', word: 'Foxtrot', pronunciation: 'FOKS-trot' },
  { letter: 'G', word: 'Golf', pronunciation: 'golf' },
  { letter: 'H', word: 'Hotel', pronunciation: 'hoh-TELL' },
  { letter: 'I', word: 'India', pronunciation: 'IN-dee-ah' },
  { letter: 'J', word: 'Juliet', pronunciation: 'JEW-lee-ETT' },
  { letter: 'K', word: 'Kilo', pronunciation: 'KEY-loh' },
  { letter: 'L', word: 'Lima', pronunciation: 'LEE-mah' },
  { letter: 'M', word: 'Mike', pronunciation: 'mike' },
  { letter: 'N', word: 'November', pronunciation: 'no-VEM-ber' },
  { letter: 'O', word: 'Oscar', pronunciation: 'OSS-cah' },
  { letter: 'P', word: 'Papa', pronunciation: 'pah-PAH' },
  { letter: 'Q', word: 'Quebec', pronunciation: 'keh-BECK' },
  { letter: 'R', word: 'Romeo', pronunciation: 'ROW-me-oh' },
  { letter: 'S', word: 'Sierra', pronunciation: 'see-AIR-rah' },
  { letter: 'T', word: 'Tango', pronunciation: 'TANG-go' },
  { letter: 'U', word: 'Uniform', pronunciation: 'YOU-nee-form' },
  { letter: 'V', word: 'Victor', pronunciation: 'VIK-tah' },
  { letter: 'W', word: 'Whiskey', pronunciation: 'WISS-key' },
  { letter: 'X', word: 'X-ray', pronunciation: 'ECKS-ray' },
  { letter: 'Y', word: 'Yankee', pronunciation: 'YANG-key' },
  { letter: 'Z', word: 'Zulu', pronunciation: 'ZOO-loo' }
];

export const NUMBERS_NATO: { [key: string]: string } = {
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

export function getRandomLetter(): NATOLetter {
  return NATO_ALPHABET[Math.floor(Math.random() * NATO_ALPHABET.length)];
}

export function getRandomLetters(count: number): NATOLetter[] {
  const letters: NATOLetter[] = [];
  for (let i = 0; i < count; i++) {
    letters.push(getRandomLetter());
  }
  return letters;
}

export function generatePhoneNumber(): string {
  let phone = '';
  for (let i = 0; i < 10; i++) {
    phone += Math.floor(Math.random() * 10).toString();
  }
  return phone;
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}