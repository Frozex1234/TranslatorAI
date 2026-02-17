/**
 * Simplified SM-2 Spaced Repetition Algorithm
 *
 * Based on the SuperMemo SM-2 algorithm.
 * Quality grades: 0–5
 *   0 – Complete blackout
 *   1 – Incorrect; remembered upon seeing answer
 *   2 – Incorrect; answer seemed easy to recall
 *   3 – Correct with serious difficulty
 *   4 – Correct with some hesitation
 *   5 – Perfect response
 */

export interface SM2Result {
    repetitionCount: number;
    easeFactor: number;
    interval: number; // in days
    nextReviewDate: Date;
}

export interface SM2Input {
    repetitionCount: number;
    easeFactor: number;
    interval: number;
    quality: number; // 0-5
}

export function calculateSM2(input: SM2Input): SM2Result {
    const { quality } = input;
    let { repetitionCount, easeFactor, interval } = input;

    // Clamp quality to 0-5
    const q = Math.max(0, Math.min(5, Math.round(quality)));

    if (q >= 3) {
        // Correct response
        if (repetitionCount === 0) {
            interval = 1;
        } else if (repetitionCount === 1) {
            interval = 6;
        } else {
            interval = Math.round(interval * easeFactor);
        }
        repetitionCount += 1;
    } else {
        // Incorrect response — reset
        repetitionCount = 0;
        interval = 1;
    }

    // Update ease factor
    easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3;

    // Calculate next review date
    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + interval);

    return {
        repetitionCount,
        easeFactor: Math.round(easeFactor * 100) / 100,
        interval,
        nextReviewDate,
    };
}

/**
 * Convert a binary correct/incorrect into a quality grade.
 * New words get a slight priority boost (lower initial ease).
 */
export function getQualityFromAnswer(
    isCorrect: boolean,
    responseTimeMs?: number,
    isNewWord?: boolean
): number {
    if (!isCorrect) {
        return isNewWord ? 0 : 1;
    }

    // Fast response = higher quality
    if (responseTimeMs !== undefined) {
        if (responseTimeMs < 3000) return 5;
        if (responseTimeMs < 6000) return 4;
        return 3;
    }

    return isNewWord ? 3 : 4;
}

/**
 * Get words due for review, sorted by priority.
 * New words and overdue words come first.
 */
export function sortByReviewPriority<
    T extends {
        nextReviewDate: Date;
        isNew?: boolean;
        repetitionCount: number;
    }
>(words: T[]): T[] {
    const now = new Date();
    return [...words].sort((a, b) => {
        // New words first
        if (a.isNew && !b.isNew) return -1;
        if (!a.isNew && b.isNew) return 1;

        // Then by overdue amount (most overdue first)
        const aOverdue = now.getTime() - new Date(a.nextReviewDate).getTime();
        const bOverdue = now.getTime() - new Date(b.nextReviewDate).getTime();
        return bOverdue - aOverdue;
    });
}
