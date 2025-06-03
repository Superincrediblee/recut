import { Signal, FollowUp, RiskResult } from '../types';

/**
 * Calculate the number of weeks between a date and now
 */
export function weeksSince(date: Date): number {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  return diff / (1000 * 60 * 60 * 24 * 7);
}

/**
 * Apply time-based decay to signal scores
 */
export function applyDecay(signals: Signal[], freezeUntil?: Date): number {
  const now = new Date();
  let total = 0;

  for (const signal of signals) {
    const weeks = weeksSince(new Date(signal.date));

    if (freezeUntil && new Date(signal.date) < freezeUntil) {
      continue;
    }

    switch (signal.type) {
      case 'resume':
      case 'Resume Upload': {
        let score = 70 - Math.floor(weeks / 3) * 10;
        total += Math.max(score, 40);
        break;
      }
      case 'linkedin':
      case 'LinkedIn Update': {
        let base = 20;
        if (signal.magnitude && signal.magnitude >= 5) base = 30;
        else if (signal.magnitude && signal.magnitude <= 2) base = 10;
        let score = base - Math.floor(weeks / 2) * 5;
        total += Math.max(score, 0);
        break;
      }
      case 'job_board':
      case 'Job Board Activity': {
        let score = 25 - Math.floor(weeks / 2) * 5;
        total += Math.max(score, 0);
        break;
      }
    }
  }

  return total;
}

/**
 * Calculate risk score and level based on signals and follow-ups
 */
export function calculateRisk(signals: Signal[], followUp?: FollowUp): RiskResult {
  const now = new Date();
  let freezeDecayUntil: Date | undefined;
  let overrideScore: number | undefined;

  if (followUp) {
    const weeksAgo = weeksSince(new Date(followUp.date));

    if (followUp.response === 'Planning to leave' && weeksAgo < 16) {
      overrideScore = 100;
    } else if (followUp.response === 'Recommitted') {
      // Changed from 70 to 10 to reduce risk score when employee recommits
      overrideScore = 10;
    } else if (followUp.response === 'Undecided' && weeksAgo < 4) {
      freezeDecayUntil = new Date(new Date(followUp.date).getTime() + 30 * 24 * 60 * 60 * 1000);
    }
  }

  let score = overrideScore !== undefined
    ? overrideScore
    : applyDecay(signals, freezeDecayUntil);

  // Determine risk level based on score with updated thresholds
  let level: 'LOW' | 'MEDIUM' | 'LOWER' | 'HIGH' = 'LOW';
  
  if (score >= 70 || (followUp?.response === 'Planning to leave')) {
    level = 'HIGH';
  } else if (score >= 50) {
    level = 'MEDIUM';
  } else if (score >= 30) {
    level = 'LOWER';
  }

  return { score, level };
}