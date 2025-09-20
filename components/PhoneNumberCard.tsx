'use client';

import { PhoneNumber, chunkPhoneNumber } from '../app/data/phone-numbers';

interface PhoneNumberCardProps {
  phoneNumber: PhoneNumber;
  onEdit: (phoneNumber: PhoneNumber) => void;
  onDelete: (id: string) => void;
  onPractice: (phoneNumber: PhoneNumber) => void;
}

export default function PhoneNumberCard({ phoneNumber, onEdit, onDelete, onPractice }: PhoneNumberCardProps) {
  const chunked = chunkPhoneNumber(phoneNumber.number);
  const accuracyRate = phoneNumber.totalReviews > 0
    ? Math.round((phoneNumber.correctReviews / phoneNumber.totalReviews) * 100)
    : 0;

  const isDue = phoneNumber.nextReviewDate <= new Date();

  const getMasteryLevel = () => {
    if (phoneNumber.repetitions >= 5 && phoneNumber.easeFactor > 2.2) return 'Mastered';
    if (phoneNumber.repetitions >= 3) return 'Familiar';
    if (phoneNumber.repetitions >= 1) return 'Learning';
    return 'New';
  };

  const getMasteryColor = () => {
    const level = getMasteryLevel();
    switch (level) {
      case 'Mastered': return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900';
      case 'Familiar': return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900';
      case 'Learning': return 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900';
      default: return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800';
    }
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border-l-4 ${
      isDue ? 'border-l-red-500' : 'border-l-blue-500'
    }`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
            {phoneNumber.label}
          </h3>

          {/* Chunked number display */}
          <div className="flex flex-wrap gap-2 mb-3">
            {chunked.chunks.map((chunk, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-md font-mono text-lg font-semibold text-gray-800 dark:text-gray-200"
              >
                {chunk}
              </span>
            ))}
          </div>

          {phoneNumber.mnemonic && (
            <p className="text-sm text-gray-600 dark:text-gray-400 italic mb-3">
              &quot;{phoneNumber.mnemonic}&quot;
            </p>
          )}
        </div>

        <div className="flex flex-col items-end space-y-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMasteryColor()}`}>
            {getMasteryLevel()}
          </span>
          {isDue && (
            <span className="px-2 py-1 bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 rounded-full text-xs font-medium">
              Due for Review
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-4 text-center">
        <div>
          <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
            {phoneNumber.totalReviews}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Reviews</div>
        </div>
        <div>
          <div className="text-lg font-bold text-green-600 dark:text-green-400">
            {accuracyRate}%
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Accuracy</div>
        </div>
        <div>
          <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
            {phoneNumber.streak}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Streak</div>
        </div>
        <div>
          <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
            {phoneNumber.interval}d
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Interval</div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => onPractice(phoneNumber)}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          Practice
        </button>
        <button
          onClick={() => onEdit(phoneNumber)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(phoneNumber.id)}
          className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  );
}