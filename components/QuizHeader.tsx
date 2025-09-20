'use client';

import Link from 'next/link';

interface QuizHeaderProps {
  title: string;
  description: string;
  color: 'blue' | 'green' | 'purple';
}

export default function QuizHeader({ title, description, color }: QuizHeaderProps) {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600'
  };

  return (
    <div className={`bg-gradient-to-r ${colorClasses[color]} text-white p-6 rounded-lg mb-6`}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold mb-2">{title}</h1>
          <p className="text-blue-100">{description}</p>
        </div>
        <Link
          href="/"
          className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors"
        >
          ← Home
        </Link>
      </div>
    </div>
  );
}