'use client';

interface AnswerButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  isSelected?: boolean;
  isCorrect?: boolean;
  isIncorrect?: boolean;
  disabled?: boolean;
}

export default function AnswerButton({
  children,
  onClick,
  isSelected = false,
  isCorrect = false,
  isIncorrect = false,
  disabled = false
}: AnswerButtonProps) {
  let className = "w-full p-4 text-left rounded-lg border-2 transition-all duration-300 font-medium ";

  if (disabled) {
    if (isCorrect) {
      className += "bg-green-100 border-green-500 text-green-800 dark:bg-green-900 dark:text-green-200";
    } else if (isIncorrect) {
      className += "bg-red-100 border-red-500 text-red-800 dark:bg-red-900 dark:text-red-200";
    } else {
      className += "bg-gray-100 border-gray-300 text-gray-600 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-400";
    }
  } else if (isSelected) {
    className += "bg-blue-100 border-blue-500 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
  } else {
    className += "bg-white border-gray-300 text-gray-800 hover:border-blue-400 hover:bg-blue-50 dark:bg-gray-800 dark:border-gray-600 dark:text-white dark:hover:border-blue-400 dark:hover:bg-gray-700";
  }

  return (
    <button
      className={className}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}