import { useState } from 'react';
import { supabase } from '../lib/supabase';

interface UseCopilotProps {
  employeeId: string;
  voiceStyle: 'Empathetic' | 'Direct' | 'Data-Driven';
  recentSignals: string[];
}

interface CopilotResponse {
  reasoning: string;
  suggestion: string;
}

export const useCopilot = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const getSuggestion = async ({ employeeId, voiceStyle, recentSignals }: UseCopilotProps): Promise<CopilotResponse | null> => {
    try {
      setIsLoading(true);
      setError(null);

      // For demo purposes, generate a suggestion without calling the API
      // In a real implementation, this would call the Supabase function
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Check if there are LinkedIn updates in the recent signals
      const hasLinkedInUpdates = recentSignals.some(signal => 
        signal.toLowerCase().includes('linkedin update')
      );
      
      // Extract what was updated on LinkedIn if available
      let linkedInUpdateDetails = '';
      if (hasLinkedInUpdates) {
        const linkedInSignal = recentSignals.find(signal => 
          signal.toLowerCase().includes('linkedin update')
        );
        
        if (linkedInSignal) {
          const parts = linkedInSignal.split(':');
          if (parts.length > 1) {
            linkedInUpdateDetails = parts[1].trim();
          }
        }
      }
      
      // Check for resume uploads
      const hasResumeUploads = recentSignals.some(signal => 
        signal.toLowerCase().includes('resume upload')
      );
      
      // Check for job board activity
      const hasJobBoardActivity = recentSignals.some(signal => 
        signal.toLowerCase().includes('job board activity')
      );
      
      let reasoning = '';
      let suggestion = '';
      
      // Prioritize LinkedIn updates if they exist
      if (hasLinkedInUpdates) {
        switch (voiceStyle) {
          case 'Empathetic':
            reasoning = `The employee has updated their LinkedIn profile${linkedInUpdateDetails ? ` with ${linkedInUpdateDetails}` : ''}. This could indicate they're preparing for job searching or enhancing their professional visibility. Use an empathetic approach to understand their career aspirations.`;
            suggestion = `I noticed you've been developing your professional profile lately. I'd love to hear more about your career goals and how we might better support your growth here. What skills or experiences are you most interested in developing right now?`;
            break;
          case 'Direct':
            reasoning = `LinkedIn updates${linkedInUpdateDetails ? ` (${linkedInUpdateDetails})` : ''} often precede job searching. A direct approach acknowledges their professional development while offering concrete support.`;
            suggestion = `I see you've been updating your professional profile${linkedInUpdateDetails ? ` with ${linkedInUpdateDetails}` : ''}. I want to make sure we're providing you with growth opportunities that align with your career goals. Could we discuss what specific skills or experiences you're looking to develop?`;
            break;
          case 'Data-Driven':
            reasoning = `LinkedIn profile updates${linkedInUpdateDetails ? ` (${linkedInUpdateDetails})` : ''} correlate with increased turnover risk. Use data to frame the conversation around industry trends and development opportunities.`;
            suggestion = `Our team analysis shows that employees with your expertise are in high demand right now. I'd like to review your development plan to ensure we're investing in the right skills for your career trajectory. What areas would you like to focus on in the next 6-12 months?`;
            break;
        }
      }
      // If no LinkedIn updates but has resume uploads (highest risk)
      else if (hasResumeUploads) {
        switch (voiceStyle) {
          case 'Empathetic':
            reasoning = "The employee has recently uploaded their resume to job boards. This is a strong indicator of active job searching. Use an empathetic approach to understand their concerns without directly mentioning the signals.";
            suggestion = "I've been reflecting on how things are going for you here. I value your contributions and want to make sure you feel supported. How are you feeling about your role and the direction of your work lately?";
            break;
          case 'Direct':
            reasoning = "Resume uploads indicate active job searching. A direct approach acknowledges career development while offering concrete support.";
            suggestion = "I want to check in about your career satisfaction. We have some upcoming projects that might align with your skills and interests. Before we discuss those, I'd like to hear your thoughts on your current role and what would make it more fulfilling.";
            break;
          case 'Data-Driven':
            reasoning = "Resume uploads are the strongest predictor of imminent departure. Use data to frame the conversation around retention factors.";
            suggestion = "Our team analysis shows some shifts in the market for professionals with your expertise. I'd like to ensure our compensation and growth opportunities remain competitive. What aspects of your role do you find most and least satisfying?";
            break;
        }
      }
      // If no LinkedIn updates or resume uploads but has job board activity
      else if (hasJobBoardActivity) {
        switch (voiceStyle) {
          case 'Empathetic':
            reasoning = "The employee has been active on job boards. Use an empathetic approach to understand their career aspirations.";
            suggestion = "I've been thinking about your professional growth lately. How are you feeling about your career trajectory here? I'd love to understand what would make your experience more fulfilling.";
            break;
          case 'Direct':
            reasoning = "Job board activity indicates potential interest in new opportunities. A direct approach focuses on career development.";
            suggestion = "I want to make sure we're providing the right opportunities for your growth. What are your career goals for the next year, and how can I help you achieve them here?";
            break;
          case 'Data-Driven':
            reasoning = "Job board activity correlates with increased turnover risk. Use data to frame the conversation around industry trends.";
            suggestion = "The market for talent in your area is quite competitive right now. I'd like to understand how we compare in terms of the opportunities and environment we're providing for you. What would make this the ideal place for your continued growth?";
            break;
        }
      }
      // Default suggestions if no specific signals are detected
      else {
        switch (voiceStyle) {
          case 'Empathetic':
            reasoning = "The employee is showing potential retention risk signals. Use an empathetic approach to understand their concerns.";
            suggestion = "I've been thinking about your career growth lately. How are you feeling about your role and the opportunities here? I'd love to hear your thoughts on what would make your experience better.";
            break;
          case 'Direct':
            reasoning = "A direct approach acknowledges career development while offering support.";
            suggestion = "I want to make sure we're providing the right opportunities for your growth. What are your career goals for the next year, and how can I help you achieve them?";
            break;
          case 'Data-Driven':
            reasoning = "Use data to frame the conversation around industry trends and team development.";
            suggestion = "Our team has been evolving, and I'm working on a development plan for each person. The market is competitive for people with your skills - I'd like to understand what would make this the best place for you to grow your career.";
            break;
        }
      }
      
      return { reasoning, suggestion };
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to get suggestion'));
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    getSuggestion,
    isLoading,
    error
  };
};