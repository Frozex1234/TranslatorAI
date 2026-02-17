import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { calculateSM2, getQualityFromAnswer } from '@/lib/sm2';
import {
    requireAuth,
    unauthorizedResponse,
    badRequestResponse,
    successResponse,
    errorResponse,
} from '@/lib/utils';

// POST /api/progress — update word progress via SM-2
export async function POST(request: NextRequest) {
    const user = await requireAuth();
    if (!user) return unauthorizedResponse();

    try {
        const { wordId, correct, responseTimeMs } = await request.json();

        if (!wordId || correct === undefined) {
            return badRequestResponse('wordId and correct are required');
        }

        // Find the word and check ownership
        const word = await prisma.word.findFirst({
            where: { id: wordId },
            include: { studySet: { select: { userId: true } } },
        });

        if (!word || word.studySet.userId !== user.id) {
            return badRequestResponse('Word not found');
        }

        // Get or create progress entry
        let progress = await prisma.userProgress.findUnique({
            where: { userId_wordId: { userId: user.id, wordId } },
        });

        const quality = getQualityFromAnswer(correct, responseTimeMs, word.isNew);

        if (!progress) {
            // First review — create new progress record
            const sm2Result = calculateSM2({
                repetitionCount: 0,
                easeFactor: 2.5,
                interval: 0,
                quality,
            });

            progress = await prisma.userProgress.create({
                data: {
                    userId: user.id,
                    wordId,
                    repetitionCount: sm2Result.repetitionCount,
                    easeFactor: sm2Result.easeFactor,
                    interval: sm2Result.interval,
                    nextReviewDate: sm2Result.nextReviewDate,
                    lastReviewDate: new Date(),
                    correctCount: correct ? 1 : 0,
                    incorrectCount: correct ? 0 : 1,
                },
            });
        } else {
            // Update existing progress
            const sm2Result = calculateSM2({
                repetitionCount: progress.repetitionCount,
                easeFactor: progress.easeFactor,
                interval: progress.interval,
                quality,
            });

            progress = await prisma.userProgress.update({
                where: { id: progress.id },
                data: {
                    repetitionCount: sm2Result.repetitionCount,
                    easeFactor: sm2Result.easeFactor,
                    interval: sm2Result.interval,
                    nextReviewDate: sm2Result.nextReviewDate,
                    lastReviewDate: new Date(),
                    correctCount: { increment: correct ? 1 : 0 },
                    incorrectCount: { increment: correct ? 0 : 1 },
                },
            });
        }

        // Mark word as not new after first review
        if (word.isNew) {
            await prisma.word.update({
                where: { id: wordId },
                data: { isNew: false },
            });
        }

        return successResponse({ progress });
    } catch (error) {
        console.error('Progress error:', error);
        return errorResponse('Failed to update progress');
    }
}

// GET /api/progress?setId=xxx — get progress for a set
export async function GET(request: NextRequest) {
    const user = await requireAuth();
    if (!user) return unauthorizedResponse();

    try {
        const setId = request.nextUrl.searchParams.get('setId');

        if (!setId) {
            return badRequestResponse('setId is required');
        }

        const progress = await prisma.userProgress.findMany({
            where: {
                userId: user.id,
                word: { studySetId: setId },
            },
            include: {
                word: true,
            },
            orderBy: { nextReviewDate: 'asc' },
        });

        const total = await prisma.word.count({ where: { studySetId: setId } });
        const mastered = progress.filter((p) => p.repetitionCount >= 3).length;
        const learning = progress.filter((p) => p.repetitionCount > 0 && p.repetitionCount < 3).length;
        const notStarted = total - progress.length;

        return successResponse({
            progress,
            stats: { total, mastered, learning, notStarted },
        });
    } catch (error) {
        console.error('Error fetching progress:', error);
        return errorResponse('Failed to fetch progress');
    }
}
