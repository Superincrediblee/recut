/* import React, { useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface FollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  employeeId: string;
  onSuccess: () => void;
}

export const FollowUpModal: React.FC<FollowUpModalProps> = ({
  isOpen,
  onClose,
  employeeId,
  onSuccess
}) => {
  const { user } = useAuth();
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'recommitted' | 'undecided' | 'leaving'>('undecided');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // Get company_id from the employee record
      const { data: employeeData, error: employeeError } = await supabase
        .from('employees')
        .select('company_id')
        .eq('id', employeeId)
        .single();

      if (employeeError) throw employeeError;
      
      if (!employeeData?.company_id) {
        throw new Error('Could not determine company ID for this employee');
      }

      // Insert the follow-up record with company_id
      const { error: submitError } = await supabase
        .from('manager_followups')
        .insert({
          employee_id: employeeId,
          manager_id: user?.id,
          notes,
          status,
          company_id: employeeData.company_id
        });

      if (submitError) throw submitError;

      // Also create a signal to show in the employee timeline
      const { error: signalError } = await supabase
        .from('signals')
        .insert({
          employee_id: employeeId,
          company_id: employeeData.company_id,
          type: 'Manager Follow-up',
          source: 'Internal',
          data: {
            description: `Manager follow-up: ${status}`,
            notes: notes,
            status: status,
            event_date: new Date().toISOString().split('T')[0]
          }
        });

      if (signalError) {
        console.error('Error creating signal:', signalError);
        // Continue even if signal creation fails
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error('Error in follow-up submission:', err);
      setError(err instanceof Error ? err.message : 'Failed to save follow-up');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500 bg-opacity-75">
      <div className="w-full max-w-lg mx-4 bg-white rounded-lg shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="text-lg font-medium text-gray-900">Log Follow-Up Conversation</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Conversation Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="block w-full mt-1 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="Enter notes from your conversation..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Outcome
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
                className="block w-full py-2 pl-3 pr-10 mt-1 text-base border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              >
                <option value="recommitted">Employee seems recommitted</option>
                <option value="undecided">Employee is still undecided</option>
                <option value="leaving">Employee indicates they intend to leave</option>
              </select>
            </div>

            {error && (
              <div className="text-sm text-red-600">
                {error}
              </div>
            )}
          </div>

          <div className="flex justify-end mt-6 space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Follow-Up'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}; */
'use client';

import type React from 'react';
import { useState, useEffect } from 'react';
import { X, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface FollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  employeeId: string;
  onSuccess: () => void;
}

interface FollowUpData {
  id: string;
  notes: string;
  status: 'recommitted' | 'undecided' | 'leaving';
  created_at: string;
}

export const FollowUpModal: React.FC<FollowUpModalProps> = ({
  isOpen,
  onClose,
  employeeId,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'recommitted' | 'undecided' | 'leaving'>(
    'undecided'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setNotes('');
      setStatus('undecided');
      setError(null);
      setShowSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Function to save to localStorage
  const saveToLocalStorage = (followUpData: FollowUpData) => {
    try {
      const storageKey = `followups_${employeeId}`;
      const existingFollowUps = localStorage.getItem(storageKey);
      const followUps: FollowUpData[] = existingFollowUps
        ? JSON.parse(existingFollowUps)
        : [];

      // Add new follow-up to the beginning of the array (newest first)
      followUps.unshift(followUpData);

      // Keep only the last 50 follow-ups to prevent localStorage from getting too large
      const limitedFollowUps = followUps.slice(0, 50);

      localStorage.setItem(storageKey, JSON.stringify(limitedFollowUps));

      console.log(
        'Follow-up saved to localStorage successfully:',
        followUpData
      );
      return true;
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setShowSuccess(false);

    // Simulate a brief delay for better UX
    await new Promise((resolve) => setTimeout(resolve, 500));

    try {
      // Create follow-up data object
      const followUpData: FollowUpData = {
        id: crypto.randomUUID(), // Generate a unique ID
        notes: notes.trim(),
        status,
        created_at: new Date().toISOString(),
      };

      // Save to localStorage
      const saved = saveToLocalStorage(followUpData);

      if (!saved) {
        throw new Error('Failed to save follow-up to local storage');
      }

      // Show success message
      setShowSuccess(true);

      // Wait a moment to show the success message, then close
      setTimeout(() => {
        onSuccess();
        onClose();
        // Reset form
        setNotes('');
        setStatus('undecided');
        setShowSuccess(false);
        setError(null);
      }, 1500);
    } catch (err) {
      console.error('Error saving follow-up:', err);
      setError(err instanceof Error ? err.message : 'Failed to save follow-up');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setNotes('');
      setStatus('undecided');
      setError(null);
      setShowSuccess(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500 bg-opacity-75">
      <div className="w-full max-w-lg mx-4 bg-white rounded-lg shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="text-lg font-medium text-gray-900">
            Log Follow-Up Conversation
          </h3>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="text-gray-400 hover:text-gray-500 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {showSuccess ? (
          <div className="p-6">
            <div className="flex items-center justify-center">
              <div className="flex flex-col items-center space-y-4">
                <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <div className="text-center">
                  <h3 className="text-lg font-medium text-gray-900">
                    Follow-up Saved!
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Your conversation notes have been recorded successfully.
                  </p>
                </div>
                <div className="w-full h-1 bg-green-200 rounded-full">
                  <div
                    className="h-1 bg-green-600 rounded-full animate-pulse"
                    style={{ width: '100%' }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Conversation Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  className="block w-full mt-1 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter notes from your conversation..."
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Outcome
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as typeof status)}
                  className="block w-full py-2 pl-3 pr-10 mt-1 text-base border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  required
                  disabled={isSubmitting}
                >
                  <option value="recommitted">
                    Employee seems recommitted
                  </option>
                  <option value="undecided">Employee is still undecided</option>
                  <option value="leaving">
                    Employee indicates they intend to leave
                  </option>
                </select>
              </div>

              {error && (
                <div className="p-4 rounded-md bg-red-50">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <X className="w-5 h-5 text-red-400" />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">
                        Error saving follow-up
                      </h3>
                      <div className="mt-2 text-sm text-red-700">
                        <p>{error}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end mt-6 space-x-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !notes.trim()}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 mr-2 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                    Saving...
                  </div>
                ) : (
                  'Save Follow-Up'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
