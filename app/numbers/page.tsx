'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PhoneNumber } from '../data/phone-numbers';
import {
  getPhoneNumbers,
  addPhoneNumber,
  updatePhoneNumber,
  deletePhoneNumber
} from '../lib/spaced-repetition';
import PhoneNumberCard from '../../components/PhoneNumberCard';
import AddNumberModal from '../../components/AddNumberModal';

export default function NumbersPage() {
  const [numbers, setNumbers] = useState<PhoneNumber[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNumber, setEditingNumber] = useState<PhoneNumber | undefined>();
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setNumbers(getPhoneNumbers());
  }, []);

  const handleAddNumber = (phoneNumber: PhoneNumber) => {
    if (editingNumber) {
      // Update existing
      const updatedNumbers = updatePhoneNumber(phoneNumber);
      setNumbers(updatedNumbers);
      setEditingNumber(undefined);
    } else {
      // Add new
      const updatedNumbers = addPhoneNumber(phoneNumber);
      setNumbers(updatedNumbers);
    }
  };

  const handleEditNumber = (phoneNumber: PhoneNumber) => {
    setEditingNumber(phoneNumber);
    setIsModalOpen(true);
  };

  const handleDeleteNumber = (id: string) => {
    if (confirm('Are you sure you want to delete this phone number?')) {
      const updatedNumbers = deletePhoneNumber(id);
      setNumbers(updatedNumbers);
    }
  };

  const handlePracticeNumber = (phoneNumber: PhoneNumber) => {
    // Navigate to single number practice mode
    window.location.href = `/review?number=${phoneNumber.id}`;
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingNumber(undefined);
  };

  const filteredNumbers = numbers.filter(number =>
    number.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    number.number.includes(searchTerm.replace(/\D/g, ''))
  );

  const dueNumbers = filteredNumbers.filter(num => num.nextReviewDate <= new Date());
  const notDueNumbers = filteredNumbers.filter(num => num.nextReviewDate > new Date());

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/"
              className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-4"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Home
            </Link>
            <h1 className="text-4xl font-bold text-gray-800 dark:text-white">
              Manage Numbers
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              Add, edit, and organize your phone numbers for spaced repetition learning
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Number
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search numbers or labels..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full max-w-md px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
          />
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-center shadow-md">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{numbers.length}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Total Numbers</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-center shadow-md">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">{dueNumbers.length}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Due for Review</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-center shadow-md">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {numbers.filter(n => n.repetitions >= 3 && n.easeFactor > 2.0).length}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Mastered</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 text-center shadow-md">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {numbers.filter(n => n.repetitions > 0 && n.repetitions < 3).length}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Learning</div>
          </div>
        </div>

        {/* Numbers List */}
        {filteredNumbers.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📱</div>
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
              {numbers.length === 0 ? 'No phone numbers yet' : 'No numbers match your search'}
            </h3>
            <p className="text-gray-500 dark:text-gray-500 mb-6">
              {numbers.length === 0
                ? 'Add your first phone number to start learning with spaced repetition'
                : 'Try adjusting your search terms'
              }
            </p>
            {numbers.length === 0 && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Add Your First Number
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Due for Review */}
            {dueNumbers.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
                  <span className="w-3 h-3 bg-red-500 rounded-full mr-3"></span>
                  Due for Review ({dueNumbers.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {dueNumbers.map(number => (
                    <PhoneNumberCard
                      key={number.id}
                      phoneNumber={number}
                      onEdit={handleEditNumber}
                      onDelete={handleDeleteNumber}
                      onPractice={handlePracticeNumber}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Not Due */}
            {notDueNumbers.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
                  <span className="w-3 h-3 bg-green-500 rounded-full mr-3"></span>
                  Up to Date ({notDueNumbers.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {notDueNumbers.map(number => (
                    <PhoneNumberCard
                      key={number.id}
                      phoneNumber={number}
                      onEdit={handleEditNumber}
                      onDelete={handleDeleteNumber}
                      onPractice={handlePracticeNumber}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal */}
        <AddNumberModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onAdd={handleAddNumber}
          editingNumber={editingNumber}
        />
      </div>
    </div>
  );
}