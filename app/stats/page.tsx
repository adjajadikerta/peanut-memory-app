'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getStats, getPhoneNumbers, getReviewSessions } from '../lib/spaced-repetition';
import { PhoneNumber } from '../data/phone-numbers';

export default function StatsPage() {
  const [stats, setStats] = useState({
    totalNumbers: 0,
    masteredNumbers: 0,
    learningNumbers: 0,
    failedNumbers: 0,
    dueToday: 0,
    totalReviews: 0,
    todayReviews: 0,
    todayAccuracy: 0,
    inputAccuracy: 0,
    todayInputAccuracy: 0,
    avgInputTime: 0
  });

  const [numbers, setNumbers] = useState<PhoneNumber[]>([]);
  const [sessions, setSessions] = useState<Array<{
    id: string;
    phoneNumberId: string;
    rating: string;
    responseTime: number;
    mode: string;
    timestamp: Date;
    userInput?: string;
    correctInput: boolean;
    inputTime?: number;
  }>>([]);

  useEffect(() => {
    setStats(getStats());
    setNumbers(getPhoneNumbers());
    setSessions(getReviewSessions().slice(-10)); // Last 10 sessions
  }, []);

  const getMasteryLevel = (phoneNumber: PhoneNumber) => {
    if (phoneNumber.repetitions >= 5 && phoneNumber.easeFactor > 2.2) return 'Mastered';
    if (phoneNumber.repetitions >= 3) return 'Familiar';
    if (phoneNumber.repetitions >= 1) return 'Learning';
    return 'New';
  };


  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-16">
          <Link
            href="/"
            className="inline-flex items-center text-muted hover:text-accent mb-8 transition-colors"
            style={{ color: 'var(--text-light)' }}
            onMouseEnter={(e) => (e.target as HTMLElement).style.color = 'var(--accent)'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.color = 'var(--text-light)'}
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>

          <h1 className="heading-primary mb-6">
            Statistics
          </h1>
          <p className="text-xl text-muted max-w-2xl">
            Track your learning progress and performance
          </p>
        </div>

        {/* Overview Stats */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 mb-16">
          <div className="stats-card">
            <div className="stats-number">{stats.totalNumbers}</div>
            <div className="stats-label">Total Numbers</div>
          </div>

          <div className="stats-card">
            <div className="stats-number" style={{ color: 'var(--accent)' }}>{stats.masteredNumbers}</div>
            <div className="stats-label">Mastered</div>
          </div>

          <div className="stats-card">
            <div className="stats-number" style={{ color: 'var(--secondary)' }}>{stats.dueToday}</div>
            <div className="stats-label">Due Today</div>
          </div>

          <div className="stats-card">
            <div className="stats-number" style={{ color: 'var(--accent)' }}>{Math.round(stats.todayAccuracy)}%</div>
            <div className="stats-label">Today&apos;s Accuracy</div>
          </div>
        </div>

        {/* Input Practice Stats */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 mb-16">
          <div className="stats-card">
            <div className="stats-number" style={{ color: 'var(--secondary)' }}>{Math.round(stats.inputAccuracy)}%</div>
            <div className="stats-label">Input Accuracy</div>
          </div>

          <div className="stats-card">
            <div className="stats-number" style={{ color: 'var(--accent)' }}>{Math.round(stats.todayInputAccuracy)}%</div>
            <div className="stats-label">Today&apos;s Input Acc</div>
          </div>

          <div className="stats-card">
            <div className="stats-number" style={{ color: 'var(--secondary)' }}>
              {stats.avgInputTime > 0 ? `${Math.round(stats.avgInputTime / 1000)}s` : 'N/A'}
            </div>
            <div className="stats-label">Avg Input Time</div>
          </div>

          <div className="stats-card">
            <div className="stats-number" style={{ color: 'var(--accent)' }}>{stats.failedNumbers}</div>
            <div className="stats-label">Failed Numbers</div>
          </div>
        </div>

        {/* Review Activity */}
        <div className="grid gap-8 lg:grid-cols-2 mb-16">
          <div className="memory-card p-8">
            <h2 className="heading-secondary mb-6">
              Review Activity
            </h2>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-muted font-medium">Total Reviews</span>
                <span className="font-bold text-xl" style={{ color: 'var(--secondary)' }}>{stats.totalReviews}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted font-medium">Today&apos;s Reviews</span>
                <span className="font-bold text-xl" style={{ color: 'var(--accent)' }}>{stats.todayReviews}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted font-medium">Learning Numbers</span>
                <span className="font-bold text-xl" style={{ color: 'var(--secondary)' }}>{stats.learningNumbers}</span>
              </div>
            </div>
          </div>

          <div className="memory-card p-8">
            <h2 className="heading-secondary mb-6">
              Mastery Distribution
            </h2>
            <div className="space-y-6">
              {['Mastered', 'Familiar', 'Learning', 'New'].map(level => {
                const count = numbers.filter(n => getMasteryLevel(n) === level).length;
                const percentage = stats.totalNumbers > 0 ? (count / stats.totalNumbers) * 100 : 0;

                return (
                  <div key={level}>
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-semibold text-lg" style={{ color: 'var(--text)' }}>{level}</span>
                      <span className="text-muted font-medium">{count}</span>
                    </div>
                    <div className="w-full rounded-full h-3" style={{ background: 'var(--border)' }}>
                      <div
                        className="h-3 rounded-full transition-all duration-500"
                        style={{ 
                          width: `${percentage}%`,
                          background: level === 'Mastered' ? 'var(--accent)' :
                                     level === 'Familiar' ? 'var(--secondary)' :
                                     level === 'Learning' ? 'var(--accent)' : 'var(--text-light)'
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Individual Number Stats */}
        <div className="memory-card p-8 mb-12">
          <h2 className="heading-secondary mb-8">
            Number Performance
          </h2>

          {numbers.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-muted text-lg">No numbers added yet</div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2" style={{ borderColor: 'var(--border)' }}>
                    <th className="text-left py-4 text-muted font-semibold">Label</th>
                    <th className="text-center py-4 text-muted font-semibold">Reviews</th>
                    <th className="text-center py-4 text-muted font-semibold">Accuracy</th>
                    <th className="text-center py-4 text-muted font-semibold">Input Acc</th>
                    <th className="text-center py-4 text-muted font-semibold">Streak</th>
                    <th className="text-center py-4 text-muted font-semibold">Fastest</th>
                    <th className="text-center py-4 text-muted font-semibold">Level</th>
                    <th className="text-center py-4 text-muted font-semibold">Next Review</th>
                  </tr>
                </thead>
                <tbody>
                  {numbers.map(number => {
                    const accuracy = number.totalReviews > 0
                      ? Math.round((number.correctReviews / number.totalReviews) * 100)
                      : 0;
                    const inputAccuracy = Math.round(number.inputAccuracy);
                    const level = getMasteryLevel(number);
                    const nextReview = number.nextReviewDate;
                    const isOverdue = nextReview <= new Date();
                    const fastestTime = number.fastestInputTime === Infinity ? 'N/A' : `${Math.round(number.fastestInputTime / 1000)}s`;

                    return (
                      <tr key={number.id} className="border-b" style={{ borderColor: 'var(--border)' }}>
                        <td className="py-4">
                          <div className="font-semibold text-lg" style={{ color: 'var(--text)' }}>
                            {number.label}
                          </div>
                          <div className="text-sm text-muted font-mono">
                            {number.number}
                          </div>
                        </td>
                        <td className="text-center py-4 font-semibold" style={{ color: 'var(--text)' }}>
                          {number.totalReviews}
                        </td>
                        <td className="text-center py-4">
                          <span className="font-semibold" style={{
                            color: accuracy >= 80 ? 'var(--accent)' :
                                   accuracy >= 60 ? 'var(--secondary)' : 'var(--text-light)'
                          }}>
                            {accuracy}%
                          </span>
                        </td>
                        <td className="text-center py-4">
                          <span className="font-semibold" style={{
                            color: inputAccuracy >= 80 ? 'var(--accent)' :
                                   inputAccuracy >= 60 ? 'var(--secondary)' : 'var(--text-light)'
                          }}>
                            {inputAccuracy}%
                          </span>
                        </td>
                        <td className="text-center py-4 font-semibold" style={{ color: 'var(--text)' }}>
                          {number.streak}
                        </td>
                        <td className="text-center py-4 text-muted">
                          {fastestTime}
                        </td>
                        <td className="text-center py-4">
                          <span className="font-semibold px-3 py-1 rounded-full text-sm" style={{
                            color: level === 'Mastered' ? 'var(--accent)' :
                                   level === 'Familiar' ? 'var(--secondary)' :
                                   level === 'Learning' ? 'var(--accent)' : 'var(--text-light)',
                            backgroundColor: level === 'Mastered' ? 'rgba(200, 107, 74, 0.1)' :
                                           level === 'Familiar' ? 'rgba(46, 74, 60, 0.1)' :
                                           level === 'Learning' ? 'rgba(200, 107, 74, 0.1)' : 'rgba(107, 107, 107, 0.1)'
                          }}>
                            {level}
                          </span>
                        </td>
                        <td className="text-center py-4">
                          <span className={`text-sm font-medium ${
                            isOverdue ? 'text-red-600' : 'text-muted'
                          }`} style={{
                            color: isOverdue ? 'var(--accent)' : 'var(--text-light)'
                          }}>
                            {isOverdue ? 'Overdue' : `${number.interval}d`}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Sessions */}
        {sessions.length > 0 && (
          <div className="memory-card p-8">
            <h2 className="heading-secondary mb-8">
              Recent Review Sessions
            </h2>
            <div className="space-y-4">
              {sessions.map((session, index) => {
                const phoneNumber = numbers.find(n => n.id === session.phoneNumberId);
                const timeAgo = new Date(session.timestamp).toLocaleDateString();

                return (
                  <div key={index} className="flex justify-between items-center p-4 rounded-2xl" style={{ 
                    background: 'var(--primary)',
                    border: '1px solid var(--border)'
                  }}>
                    <div>
                      <div className="font-semibold text-lg" style={{ color: 'var(--text)' }}>
                        {phoneNumber?.label || 'Unknown'}
                      </div>
                      <div className="text-sm text-muted">
                        {timeAgo} • {session.mode} mode
                        {session.mode === 'input' && session.userInput && (
                          <span className="ml-2 text-xs">
                            Input: &quot;{session.userInput}&quot;
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{
                        backgroundColor: session.rating === 'easy' ? 'rgba(200, 107, 74, 0.1)' :
                                       session.rating === 'good' ? 'rgba(200, 107, 74, 0.1)' :
                                       session.rating === 'hard' ? 'rgba(200, 107, 74, 0.1)' : 'rgba(46, 74, 60, 0.1)',
                        color: session.rating === 'again' ? 'var(--secondary)' : 'var(--accent)'
                      }}>
                        {session.rating}
                      </span>
                      {session.mode === 'input' && session.correctInput !== undefined && (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{
                          backgroundColor: session.correctInput ? 'rgba(200, 107, 74, 0.1)' : 'rgba(46, 74, 60, 0.1)',
                          color: session.correctInput ? 'var(--accent)' : 'var(--secondary)'
                        }}>
                          {session.correctInput ? '✓' : '✗'}
                        </span>
                      )}
                      <span className="text-sm text-muted font-medium">
                        {session.mode === 'input' && session.inputTime 
                          ? `${Math.round(session.inputTime / 1000)}s`
                          : `${Math.round(session.responseTime / 1000)}s`
                        }
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}