import React, { useState } from 'react';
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
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h3 className="text-lg font-medium text-gray-900">Log Follow-Up Conversation</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500"
          >
            <X className="h-5 w-5" />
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
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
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

          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Follow-Up'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};