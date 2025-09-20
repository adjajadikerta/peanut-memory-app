'use client';

import { useState } from 'react';
import { PhoneNumber, createNewPhoneNumber } from '../app/data/phone-numbers';

interface AddNumberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (phoneNumber: PhoneNumber) => void;
  editingNumber?: PhoneNumber;
}

export default function AddNumberModal({ isOpen, onClose, onAdd, editingNumber }: AddNumberModalProps) {
  const [label, setLabel] = useState(editingNumber?.label || '');
  const [number, setNumber] = useState(editingNumber?.number || '');
  const [mnemonic, setMnemonic] = useState(editingNumber?.mnemonic || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!label.trim() || !number.trim()) return;

    const cleanNumber = number.replace(/\D/g, '');
    if (cleanNumber.length < 7) {
      alert('Please enter a valid phone number with at least 7 digits');
      return;
    }

    let phoneNumberData: PhoneNumber;

    if (editingNumber) {
      // Update existing number
      phoneNumberData = {
        ...editingNumber,
        label: label.trim(),
        number: cleanNumber,
        mnemonic: mnemonic.trim()
      };
    } else {
      // Create new number
      phoneNumberData = createNewPhoneNumber(
        label.trim(),
        cleanNumber,
        mnemonic.trim()
      );
    }

    onAdd(phoneNumberData);

    // Reset form
    setLabel('');
    setNumber('');
    setMnemonic('');
    onClose();
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    // Allow only digits, spaces, dashes, parentheses, and plus
    const cleaned = input.replace(/[^\d\s\-\(\)\+]/g, '');
    setNumber(cleaned);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
            {editingNumber ? 'Edit Phone Number' : 'Add Phone Number'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="label" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Label *
              </label>
              <input
                type="text"
                id="label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g., Mom, Dad, Emergency, Work"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                required
              />
            </div>

            <div>
              <label htmlFor="number" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                id="number"
                value={number}
                onChange={handleNumberChange}
                placeholder="e.g., (555) 123-4567"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                required
              />
            </div>

            <div>
              <label htmlFor="mnemonic" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Personal Mnemonic (Optional)
              </label>
              <textarea
                id="mnemonic"
                value={mnemonic}
                onChange={(e) => setMnemonic(e.target.value)}
                placeholder="Memory trick to help remember this number..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-800 dark:text-white resize-none"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                {editingNumber ? 'Update' : 'Add'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}