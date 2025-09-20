'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { getStats } from "./lib/spaced-repetition";

export default function Home() {
  const [stats, setStats] = useState({
    totalNumbers: 0,
    masteredNumbers: 0,
    learningNumbers: 0,
    dueToday: 0,
    todayReviews: 0
  });

  useEffect(() => {
    setStats(getStats());
  }, []);

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-16">
          <div className="mb-6">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ background: 'var(--accent)' }}>
              <span className="text-3xl">🥜</span>
            </div>
            <h1 className="heading-primary mb-4">
              Peanut&apos;s Memory App
            </h1>
          </div>
          <p className="text-xl text-muted mb-8 max-w-2xl mx-auto">
            Master phone numbers & NATO spelling with elegant spaced repetition
          </p>
          <div className="w-24 h-1 mx-auto rounded-full" style={{ background: 'var(--accent)' }}></div>
        </div>

        {/* Quick Stats */}
        <div className="max-w-4xl mx-auto grid gap-6 md:grid-cols-4 mb-12">
          <div className="stats-card">
            <div className="stats-number">{stats.totalNumbers}</div>
            <div className="stats-label">Total Numbers</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">{stats.masteredNumbers}</div>
            <div className="stats-label">Mastered</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">{stats.dueToday}</div>
            <div className="stats-label">Due Today</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">{stats.todayReviews}</div>
            <div className="stats-label">Today&apos;s Reviews</div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto grid gap-8 md:grid-cols-2 lg:grid-cols-5">
          <Link href="/numbers" className="group">
            <div className="memory-card p-8 text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform" style={{ background: 'var(--secondary)', color: 'white' }}>
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h3 className="heading-secondary mb-3">
                Manage Numbers
              </h3>
              <p className="text-muted mb-6">
                Add, edit, and organize your phone numbers
              </p>
              <div className="btn-primary">
                Manage Numbers
              </div>
            </div>
          </Link>

          <Link href="/review" className="group">
            <div className="memory-card p-8 text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform" style={{ background: 'var(--accent)', color: 'white' }}>
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="heading-secondary mb-3">
                Review
              </h3>
              <p className="text-muted mb-6">
                Practice numbers due for review
              </p>
              <div className="btn-primary">
                Study ({stats.dueToday})
              </div>
            </div>
          </Link>

          <Link href="/nato-spelling" className="group">
            <div className="memory-card p-8 text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform" style={{ background: 'var(--secondary)', color: 'white' }}>
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <h3 className="heading-secondary mb-3">
                NATO Spelling
              </h3>
              <p className="text-muted mb-6">
                Precision spelling with NATO alphabet
              </p>
              <div className="btn-primary">
                Train
              </div>
            </div>
          </Link>

          <Link href="/modes" className="group">
            <div className="memory-card p-8 text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform" style={{ background: 'var(--accent)', color: 'white' }}>
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="heading-secondary mb-3">
                Study Modes
              </h3>
              <p className="text-muted mb-6">
                Different ways to practice
              </p>
              <div className="btn-primary">
                Explore
              </div>
            </div>
          </Link>

          <Link href="/stats" className="group">
            <div className="memory-card p-8 text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform" style={{ background: 'var(--secondary)', color: 'white' }}>
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="heading-secondary mb-3">
                Statistics
              </h3>
              <p className="text-muted mb-6">
                Track your progress and streaks
              </p>
              <div className="btn-primary">
                View Stats
              </div>
            </div>
          </Link>
        </div>

        <div className="mt-20 text-center">
          <div className="max-w-3xl mx-auto memory-card p-12">
            <h2 className="heading-secondary mb-6">
              Why Peanut&apos;s Memory App?
            </h2>
            <p className="text-lg text-muted mb-8 leading-relaxed">
              Uses proven spaced repetition algorithms to help you memorize important phone numbers efficiently. 
              Plus, master NATO phonetic alphabet spelling with precision training challenges.
            </p>
            <div className="grid gap-8 md:grid-cols-3 mt-10">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ background: 'var(--accent)', color: 'white' }}>
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div className="text-sm font-medium text-muted uppercase tracking-wide">Smart Memory</div>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ background: 'var(--secondary)', color: 'white' }}>
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="text-sm font-medium text-muted uppercase tracking-wide">Visual Chunks</div>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ background: 'var(--accent)', color: 'white' }}>
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div className="text-sm font-medium text-muted uppercase tracking-wide">Track Progress</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
