'use client';

interface ScoreDisplayProps {
  score: number;
  total: number;
  streak: number;
  bestStreak: number;
}

export default function ScoreDisplay({ score, total, streak, bestStreak }: ScoreDisplayProps) {
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-md mb-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        <div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {score}/{total}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Score</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {percentage}%
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Accuracy</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {streak}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Current Streak</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {bestStreak}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Best Streak</div>
        </div>
      </div>
    </div>
  );
}