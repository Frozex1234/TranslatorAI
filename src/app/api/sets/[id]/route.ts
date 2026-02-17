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

// GET /api/sets/[id] — get set with words
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const user = await requireAuth();
    if (!user) return unauthorizedResponse();

    try {
        const set = await prisma.studySet.findFirst({
            where: { id: params.id, userId: user.id },
            include: {
                words: { orderBy: { createdAt: 'asc' } },
                _count: { select: { words: true } },
            },
        });

        if (!set) return notFoundResponse('Study set not found');

        return successResponse({ set });
    } catch (error) {
        console.error('Error fetching set:', error);
        return errorResponse('Failed to fetch set');
    }
}

// PUT /api/sets/[id] — update set
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const user = await requireAuth();
    if (!user) return unauthorizedResponse();

    try {
        const existing = await prisma.studySet.findFirst({
            where: { id: params.id, userId: user.id },
        });
        if (!existing) return notFoundResponse('Study set not found');

        const { title, description, language1, language2 } = await request.json();

        if (title !== undefined && !title?.trim()) {
            return badRequestResponse('Title cannot be empty');
        }

        const set = await prisma.studySet.update({
            where: { id: params.id },
            data: {
                ...(title && { title: title.trim() }),
                ...(description !== undefined && { description: description?.trim() || null }),
                ...(language1 && { language1 }),
                ...(language2 && { language2 }),
            },
            include: {
                words: true,
                _count: { select: { words: true } },
            },
        });

        return successResponse({ set });
    } catch (error) {
        console.error('Error updating set:', error);
        return errorResponse('Failed to update set');
    }
}

// DELETE /api/sets/[id]
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const user = await requireAuth();
    if (!user) return unauthorizedResponse();

    try {
        const existing = await prisma.studySet.findFirst({
            where: { id: params.id, userId: user.id },
        });
        if (!existing) return notFoundResponse('Study set not found');

        await prisma.studySet.delete({ where: { id: params.id } });

        return successResponse({ message: 'Set deleted' });
    } catch (error) {
        console.error('Error deleting set:', error);
        return errorResponse('Failed to delete set');
    }
}
