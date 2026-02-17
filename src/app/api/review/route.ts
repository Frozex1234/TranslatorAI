import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import {
    requireAuth,
    unauthorizedResponse,
    badRequestResponse,
    successResponse,
    errorResponse,
} from '@/lib/utils';

// GET /api/review?setId=xxx — get due words for review
export async function GET(request: NextRequest) {
    const user = await requireAuth();
    if (!user) return unauthorizedResponse();

    try {
        const setId = request.nextUrl.searchParams.get('setId');
        if (!setId) return badRequestResponse('setId is required');

        const now = new Date();

        // Get words with progress that are due
        const dueProgress = await prisma.userProgress.findMany({
            where: {
                userId: user.id,
                word: { studySetId: setId },
                nextReviewDate: { lte: now },
            },
            include: { word: true },
            orderBy: { nextReviewDate: 'asc' },
        });

        // Get words without any progress (new words)
        const allWords = await prisma.word.findMany({
            where: { studySetId: setId },
        });

        const reviewedWordIds = new Set(dueProgress.map((p) => p.wordId));
        const newWords = allWords.filter((w) => !reviewedWordIds.has(w.id));

        // New words come first, then due words
        const reviewQueue = [
            ...newWords.map((w) => ({
                ...w,
                progress: null,
            })),
            ...dueProgress.map((p) => ({
                ...p.word,
                progress: {
                    repetitionCount: p.repetitionCount,
                    easeFactor: p.easeFactor,
                    interval: p.interval,
                },
            })),
        ];

        return successResponse({
            words: reviewQueue,
            dueCount: dueProgress.length,
            newCount: newWords.length,
            totalCount: reviewQueue.length,
        });
    } catch (error) {
        console.error('Review error:', error);
        return errorResponse('Failed to get review queue');
    }
}

// POST /api/review — record a review session
export async function POST(request: NextRequest) {
    const user = await requireAuth();
    if (!user) return unauthorizedResponse();

    try {
        const { studySetId, mode, totalWords, correctCount, duration } = await request.json();

        if (!studySetId || !mode || totalWords === undefined) {
            return badRequestResponse('studySetId, mode, and totalWords are required');
        }

        const session = await prisma.reviewSession.create({
            data: {
                userId: user.id,
                studySetId,
                mode,
                totalWords,
                correctCount: correctCount || 0,
                duration: duration || null,
            },
        });

        return successResponse({ session }, 201);
    } catch (error) {
        console.error('Error recording session:', error);
        return errorResponse('Failed to record session');
    }
}
