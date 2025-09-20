'use client';

interface QuizContainerProps {
  children: React.ReactNode;
}

export default function QuizContainer({ children }: QuizContainerProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {children}
      </div>
    </div>
  );
}