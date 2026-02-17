import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import {
    requireAuth,
    unauthorizedResponse,
    badRequestResponse,
    notFoundResponse,
    successResponse,
    errorResponse,
} from '@/lib/utils';

// GET /api/sets/[id]/words
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const user = await requireAuth();
    if (!user) return unauthorizedResponse();

    try {
        const set = await prisma.studySet.findFirst({
            where: { id: params.id, userId: user.id },
        });
        if (!set) return notFoundResponse('Study set not found');

        const words = await prisma.word.findMany({
            where: { studySetId: params.id },
            orderBy: { createdAt: 'asc' },
        });

        return successResponse({ words });
    } catch (error) {
        console.error('Error fetching words:', error);
        return errorResponse('Failed to fetch words');
    }
}

// POST /api/sets/[id]/words — add words to a set
export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const user = await requireAuth();
    if (!user) return unauthorizedResponse();

    try {
        const set = await prisma.studySet.findFirst({
            where: { id: params.id, userId: user.id },
        });
        if (!set) return notFoundResponse('Study set not found');

        const { words } = await request.json();

        if (!Array.isArray(words) || words.length === 0) {
            return badRequestResponse('Words array is required');
        }

        const created = await prisma.word.createMany({
            data: words.map((w: { term: string; translation: string }) => ({
                term: w.term.trim(),
                translation: w.translation.trim(),
                isNew: true,
                studySetId: params.id,
            })),
        });

        return successResponse({ count: created.count }, 201);
    } catch (error) {
        console.error('Error adding words:', error);
        return errorResponse('Failed to add words');
    }
}
