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

// PUT /api/words/[id] — update a word
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const user = await requireAuth();
    if (!user) return unauthorizedResponse();

    try {
        const word = await prisma.word.findFirst({
            where: { id: params.id },
            include: { studySet: { select: { userId: true } } },
        });

        if (!word || word.studySet.userId !== user.id) {
            return notFoundResponse('Word not found');
        }

        const { term, translation } = await request.json();

        if (!term?.trim() && !translation?.trim()) {
            return badRequestResponse('At least one field to update is required');
        }

        const updated = await prisma.word.update({
            where: { id: params.id },
            data: {
                ...(term && { term: term.trim() }),
                ...(translation && { translation: translation.trim() }),
            },
        });

        return successResponse({ word: updated });
    } catch (error) {
        console.error('Error updating word:', error);
        return errorResponse('Failed to update word');
    }
}

// DELETE /api/words/[id]
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const user = await requireAuth();
    if (!user) return unauthorizedResponse();

    try {
        const word = await prisma.word.findFirst({
            where: { id: params.id },
            include: { studySet: { select: { userId: true } } },
        });

        if (!word || word.studySet.userId !== user.id) {
            return notFoundResponse('Word not found');
        }

        await prisma.word.delete({ where: { id: params.id } });

        return successResponse({ message: 'Word deleted' });
    } catch (error) {
        console.error('Error deleting word:', error);
        return errorResponse('Failed to delete word');
    }
}
