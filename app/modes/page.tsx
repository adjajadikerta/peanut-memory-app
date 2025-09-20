'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getPhoneNumbers, getDueForReview } from '../lib/spaced-repetition';

export default function ModesPage() {
  const [stats, setStats] = useState({
    total: 0,
    due: 0
  });

  useEffect(() => {
    const numbers = getPhoneNumbers();
    const due = getDueForReview();
    setStats({
      total: numbers.length,
      due: due.length
    });
  }, []);

  const modes = [
    {
      id: 'review',
      title: 'Review Mode',
      description: 'See a label, recall the phone number',
      icon: '🧠',
      color: 'bg-green-600 hover:bg-green-700',
      href: '/review',
      count: stats.due,
      countLabel: 'due for review'
    },
    {
      id: 'reverse',
      title: 'Reverse Mode',
      description: 'See a phone number, recall the label',
      icon: '🔄',
      color: 'bg-blue-600 hover:bg-blue-700',
      href: '/review?mode=reverse',
      count: stats.total,
      countLabel: 'numbers available'
    },
    {
      id: 'mnemonic',
      title: 'Mnemonic Mode',
      description: 'Practice using your memory tricks',
      icon: '💭',
      color: 'bg-purple-600 hover:bg-purple-700',
      href: '/review?mode=mnemonic',
      count: stats.total,
      countLabel: 'numbers available'
    },
    {
      id: 'cram',
      title: 'Cram Mode',
      description: 'Rapid-fire practice session',
      icon: '⚡',
      color: 'bg-orange-600 hover:bg-orange-700',
      href: '/cram',
      count: stats.total,
      countLabel: 'numbers available'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-12">
          <Link
            href="/"
            className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-6"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>

          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">
            Study Modes
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Choose how you want to practice your phone numbers
          </p>
        </div>

        {/* Mode Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 max-w-4xl mx-auto">
          {modes.map((mode) => (
            <Link key={mode.id} href={mode.href}>
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-2 border-transparent hover:border-blue-200 group">
                <div className="text-center">
                  <div className="text-5xl mb-4">{mode.icon}</div>
                  <h3 className="text-2xl font-semibold text-gray-800 dark:text-white mb-3">
                    {mode.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                    {mode.description}
                  </p>

                  <div className="mb-6">
                    <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                      {mode.count}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {mode.countLabel}
                    </div>
                  </div>

                  <button
                    className={`w-full ${mode.color} text-white font-medium py-3 px-6 rounded-lg transition-colors`}
                  >
                    Start Practice
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Info Section */}
        <div className="mt-16 max-w-2xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-6 text-center">
              How Each Mode Works
            </h2>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="text-2xl">🧠</div>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white">Review Mode</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">
                    The main study mode. You&apos;ll see a contact name and need to recall their phone number.
                    Uses spaced repetition to show you numbers when you&apos;re about to forget them.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="text-2xl">🔄</div>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white">Reverse Mode</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">
                    Test your recognition skills. You&apos;ll see a phone number and need to identify whose number it is.
                    Great for building stronger associations.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="text-2xl">💭</div>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white">Mnemonic Mode</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">
                    Practice using your personal memory tricks. Perfect for reinforcing the mnemonics you&apos;ve created
                    for each number.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="text-2xl">⚡</div>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white">Cram Mode</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">
                    Rapid practice without spaced repetition. Good for last-minute review or when you want to
                    practice specific numbers intensively.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {stats.total === 0 && (
          <div className="text-center mt-12">
            <div className="text-4xl mb-4">📱</div>
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-4">
              No Numbers Yet
            </h3>
            <p className="text-gray-500 dark:text-gray-500 mb-6">
              Add some phone numbers first to start practicing
            </p>
            <Link
              href="/numbers"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
            >
              Add Numbers
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}