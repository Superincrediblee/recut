import React, { useState, useEffect } from 'react';
import { MessageCircle, Loader, Copy, Check } from 'lucide-react';
import { useCopilot } from '../../hooks/useCopilot';

interface CopilotPanelProps {
  employeeId: string;
  recentSignals: string[];
}

interface CopilotResponse {
  reasoning: string;
  suggestion: string;
}

export const CopilotPanel: React.FC<CopilotPanelProps> = ({ employeeId, recentSignals }) => {
  const [voiceStyle, setVoiceStyle] = useState<'Empathetic' | 'Direct' | 'Data-Driven'>('Empathetic');
  const [suggestion, setSuggestion] = useState<CopilotResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const { getSuggestion, isLoading, error } = useCopilot();

  useEffect(() => {
    const fetchSuggestion = async () => {
      const newSuggestion = await getSuggestion({
        employeeId,
        voiceStyle,
        recentSignals
      });
      setSuggestion(newSuggestion);
    };

    fetchSuggestion();
  }, [employeeId, voiceStyle, recentSignals]);

  const handleCopy = async () => {
    if (suggestion?.suggestion) {
      await navigator.clipboard.writeText(suggestion.suggestion);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      
      // Log the copy action (in a real app, this would call the API)
      console.log('Copied suggestion:', {
        employeeId,
        voiceStyle,
        action: 'copied'
      });
    }
  };

  // Check if there are LinkedIn updates in the signals
  const hasLinkedInUpdates = recentSignals.some(signal => 
    signal.toLowerCase().includes('linkedin update')
  );

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
      <div className="px-4 py-5 sm:px-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg leading-6 font-medium text-gray-900">AI Copilot Suggestions</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Personalized conversation guidance based on engagement patterns
            </p>
          </div>
          <div>
            <select
              value={voiceStyle}
              onChange={(e) => setVoiceStyle(e.target.value as typeof voiceStyle)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="Empathetic">Empathetic Voice</option>
              <option value="Data-Driven">Data-Driven Voice</option>
              <option value="Direct">Direct Voice</option>
            </select>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-200">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader className="h-6 w-6 text-indigo-600 animate-spin" />
            <span className="ml-2 text-sm text-gray-500">Generating suggestion...</span>
          </div>
        ) : error ? (
          <div className="text-red-600 text-sm p-4">
            Error: {error.message}
          </div>
        ) : suggestion ? (
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-200">
            <div className="p-4">
              <div className="flex items-center mb-3">
                <MessageCircle className="h-5 w-5 text-indigo-600 mr-2" />
                <h4 className="text-sm font-medium text-gray-900">Instructions for Manager</h4>
              </div>
              <p className="text-sm text-gray-600">{suggestion.reasoning}</p>
              {hasLinkedInUpdates && (
                <div className="mt-3 p-2 bg-indigo-50 rounded-md">
                  <p className="text-xs font-medium text-indigo-700">
                    LinkedIn updates detected in recent activity. This suggestion focuses on addressing these professional profile changes.
                  </p>
                </div>
              )}
            </div>
            <div className="p-4 relative">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-gray-900">Suggested Conversation Starter</h4>
                <button
                  onClick={handleCopy}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  title="Copy to clipboard"
                >
                  {copied ? (
                    <Check className="h-5 w-5 text-green-500" />
                  ) : (
                    <Copy className="h-5 w-5" />
                  )}
                </button>
              </div>
              <div className="bg-gray-50 rounded-md p-3">
                <p className="text-sm text-gray-800">{suggestion.suggestion}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-gray-500 text-center py-4">
            No suggestion available
          </div>
        )}
      </div>
    </div>
  );
};