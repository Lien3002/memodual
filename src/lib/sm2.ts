/**
 * SM-2 Spaced Repetition Algorithm
 * Based on the SuperMemo SM-2 algorithm.
 * 
 * Quality ratings (q):
 *   0 — Blackout, complete failure
 *   1 — Incorrect response, but upon seeing the answer it was easy to recall
 *   2 — Incorrect response, but the correct answer seemed easy to recall
 *   3 — Correct response with serious difficulty
 *   4 — Correct response after hesitation
 *   5 — Perfect response
 */

export interface SM2Card {
  repetitionCount: number; // n
  easeFactor: number;      // EF — starts at 2.5
  intervalDays: number;    // I — days until next review
}

export interface SM2Result extends SM2Card {
  nextReviewAt: Date;
  reviewedAt: Date;
}

/**
 * Calculate the next review date for a card.
 * @param card  Current state of the card
 * @param quality  Rating 0-5 (see scale above)
 * @returns Updated card state with the next review date
 */
export function calculateNextReview(card: SM2Card, quality: number): SM2Result {
  const now = new Date();
  let { repetitionCount, easeFactor, intervalDays } = card;

  if (quality < 0 || quality > 5) {
    throw new Error("Quality must be between 0 and 5");
  }

  if (quality >= 3) {
    // Successful recall — advance the interval
    if (repetitionCount === 0) {
      intervalDays = 1;
    } else if (repetitionCount === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }

    repetitionCount += 1;

    // Update ease factor (EF)
    // EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
    easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3; // minimum EF
  } else {
    // Failed recall — reset repetitions, keep EF
    repetitionCount = 0;
    intervalDays = 1;
  }

  const nextReviewAt = new Date(now);
  nextReviewAt.setDate(nextReviewAt.getDate() + intervalDays);
  // Schedule reviews at 8:00 AM local time
  nextReviewAt.setHours(8, 0, 0, 0);

  return {
    repetitionCount,
    easeFactor: parseFloat(easeFactor.toFixed(2)),
    intervalDays,
    nextReviewAt,
    reviewedAt: now,
  };
}

/**
 * Initialize a new card with default SM-2 values.
 */
export function createNewCard(): SM2Card {
  return {
    repetitionCount: 0,
    easeFactor: 2.5,
    intervalDays: 0,
  };
}

/**
 * Get the initial review schedule for a newly completed mind map.
 * Reviews are scheduled at: 1 day → 6 days → 14 days → 30 days → 66 days.
 * This simulates the Ebbinghaus Forgetting Curve critical points.
 */
export function getInitialSchedule(startDate: Date = new Date()): Date[] {
  const criticalIntervals = [1, 6, 14, 30, 66];
  return criticalIntervals.map((days) => {
    const date = new Date(startDate);
    date.setDate(date.getDate() + days);
    date.setHours(8, 0, 0, 0);
    return date;
  });
}
