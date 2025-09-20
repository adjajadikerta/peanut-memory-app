'use client';

import { useState } from 'react';
import { PhoneNumber, ReviewRating, chunkPhoneNumber, numberToNATO } from '../app/data/phone-numbers';

interface ReviewCardProps {
  phoneNumber: PhoneNumber;
  mode: 'review' | 'reverse' | 'mnemonic' | 'cram';
  onRate: (rating: ReviewRating, responseTime: number) => void;
  showChunks?: boolean;
  showNATO?: boolean;
}

export default function ReviewCard({ phoneNumber, mode, onRate, showChunks = false, showNATO = false }: ReviewCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [startTime] = useState(Date.now());

  const chunked = chunkPhoneNumber(phoneNumber.number);
  const natoVersion = numberToNATO(phoneNumber.number);

  const handleRate = (rating: ReviewRating) => {
    const responseTime = Date.now() - startTime;
    onRate(rating, responseTime);
  };

  const renderFront = () => {
    switch (mode) {
      case 'review':
        return (
          <div className="text-center">
            <h3 className="text-sm text-gray-500 dark:text-gray-400 mb-4">What is the phone number for:</h3>
            <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-6">
              {phoneNumber.label}
            </div>
            {phoneNumber.mnemonic && (
              <div className="text-sm text-gray-600 dark:text-gray-400 italic">
                Hint: &quot;{phoneNumber.mnemonic}&quot;
              </div>
            )}
          </div>
        );

      case 'reverse':
        return (
          <div className="text-center">
            <h3 className="text-sm text-gray-500 dark:text-gray-400 mb-4">Who does this number belong to:</h3>
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {chunked.chunks.map((chunk, index) => (
                <span
                  key={index}
                  className="px-4 py-2 bg-blue-100 dark:bg-blue-900 rounded-lg font-mono text-xl font-bold text-blue-600 dark:text-blue-400"
                >
                  {chunk}
                </span>
              ))}
            </div>
          </div>
        );

      case 'mnemonic':
        return (
          <div className="text-center">
            <h3 className="text-sm text-gray-500 dark:text-gray-400 mb-4">Recall the mnemonic and number for:</h3>
            <div className="text-4xl font-bold text-purple-600 dark:text-purple-400 mb-6">
              {phoneNumber.label}
            </div>
          </div>
        );

      case 'cram':
        return (
          <div className="text-center">
            <h3 className="text-sm text-gray-500 dark:text-gray-400 mb-4">What is the phone number for:</h3>
            <div className="text-4xl font-bold text-orange-600 dark:text-orange-400 mb-6">
              {phoneNumber.label}
            </div>
            {phoneNumber.mnemonic && (
              <div className="text-sm text-gray-600 dark:text-gray-400 italic">
                Hint: &quot;{phoneNumber.mnemonic}&quot;
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const renderBack = () => {
    switch (mode) {
      case 'review':
        return (
          <div className="text-center">
            <div className="text-2xl font-semibold text-gray-800 dark:text-white mb-6">
              {phoneNumber.label}
            </div>

            {/* Main number display */}
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {chunked.chunks.map((chunk, index) => (
                <span
                  key={index}
                  className="px-4 py-3 bg-green-100 dark:bg-green-900 rounded-lg font-mono text-2xl font-bold text-green-600 dark:text-green-400"
                >
                  {chunk}
                </span>
              ))}
            </div>

            {/* Additional displays */}
            <div className="space-y-4">
              {showChunks && (
                <div className="text-lg text-gray-600 dark:text-gray-400">
                  Formatted: {chunked.formatted}
                </div>
              )}

              {showNATO && (
                <div className="text-sm text-gray-500 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                  NATO: {natoVersion}
                </div>
              )}

              {phoneNumber.mnemonic && (
                <div className="text-sm text-gray-600 dark:text-gray-400 italic">
                  &quot;{phoneNumber.mnemonic}&quot;
                </div>
              )}
            </div>
          </div>
        );

      case 'reverse':
        return (
          <div className="text-center">
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {chunked.chunks.map((chunk, index) => (
                <span
                  key={index}
                  className="px-4 py-3 bg-green-100 dark:bg-green-900 rounded-lg font-mono text-2xl font-bold text-green-600 dark:text-green-400"
                >
                  {chunk}
                </span>
              ))}
            </div>

            <div className="text-4xl font-bold text-green-600 dark:text-green-400 mb-6">
              {phoneNumber.label}
            </div>

            {phoneNumber.mnemonic && (
              <div className="text-sm text-gray-600 dark:text-gray-400 italic">
                &quot;{phoneNumber.mnemonic}&quot;
              </div>
            )}
          </div>
        );

      case 'mnemonic':
        return (
          <div className="text-center">
            <div className="text-2xl font-semibold text-purple-600 dark:text-purple-400 mb-4">
              {phoneNumber.label}
            </div>

            {phoneNumber.mnemonic ? (
              <div className="text-lg text-gray-700 dark:text-gray-300 italic mb-6 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                &quot;{phoneNumber.mnemonic}&quot;
              </div>
            ) : (
              <div className="text-gray-500 dark:text-gray-400 mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                No mnemonic set for this number
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-2">
              {chunked.chunks.map((chunk, index) => (
                <span
                  key={index}
                  className="px-4 py-3 bg-purple-100 dark:bg-purple-900 rounded-lg font-mono text-2xl font-bold text-purple-600 dark:text-purple-400"
                >
                  {chunk}
                </span>
              ))}
            </div>
          </div>
        );

      case 'cram':
        return (
          <div className="text-center">
            <div className="text-2xl font-semibold text-gray-800 dark:text-white mb-6">
              {phoneNumber.label}
            </div>

            {/* Main number display */}
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {chunked.chunks.map((chunk, index) => (
                <span
                  key={index}
                  className="px-4 py-3 bg-orange-100 dark:bg-orange-900 rounded-lg font-mono text-2xl font-bold text-orange-600 dark:text-orange-400"
                >
                  {chunk}
                </span>
              ))}
            </div>

            {/* Additional displays */}
            <div className="space-y-4">
              {showChunks && (
                <div className="text-lg text-gray-600 dark:text-gray-400">
                  Formatted: {chunked.formatted}
                </div>
              )}

              {showNATO && (
                <div className="text-sm text-gray-500 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                  NATO: {natoVersion}
                </div>
              )}

              {phoneNumber.mnemonic && (
                <div className="text-sm text-gray-600 dark:text-gray-400 italic">
                  &quot;{phoneNumber.mnemonic}&quot;
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      {/* Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg min-h-[400px] flex flex-col">
        <div className="flex-1 p-8 flex items-center justify-center">
          {isFlipped ? renderBack() : renderFront()}
        </div>

        {/* Action Area */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700">
          {!isFlipped ? (
            <button
              onClick={() => setIsFlipped(true)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
            >
              Show Answer
            </button>
          ) : (
            <div className="space-y-3">
              <div className="text-center text-sm text-gray-600 dark:text-gray-400 mb-4">
                How well did you remember?
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleRate('again')}
                  className="bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                >
                  <div className="text-sm font-semibold">Again</div>
                  <div className="text-xs opacity-90">&lt;1m</div>
                </button>

                <button
                  onClick={() => handleRate('hard')}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                >
                  <div className="text-sm font-semibold">Hard</div>
                  <div className="text-xs opacity-90">&lt;6m</div>
                </button>

                <button
                  onClick={() => handleRate('good')}
                  className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                >
                  <div className="text-sm font-semibold">Good</div>
                  <div className="text-xs opacity-90">&lt;10m</div>
                </button>

                <button
                  onClick={() => handleRate('easy')}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                >
                  <div className="text-sm font-semibold">Easy</div>
                  <div className="text-xs opacity-90">4d</div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Toggle Options */}
      {isFlipped && (mode === 'review') && (
        <div className="mt-4 flex gap-2 justify-center">
          <button
            onClick={() => showChunks = !showChunks}
            className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
          >
            Toggle Formatting
          </button>
          <span className="text-gray-400">•</span>
          <button
            onClick={() => showNATO = !showNATO}
            className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
          >
            Toggle NATO
          </button>
        </div>
      )}
    </div>
  );
}