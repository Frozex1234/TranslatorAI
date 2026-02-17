import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, unauthorizedResponse, badRequestResponse, successResponse, errorResponse } from '@/lib/utils';

// GET /api/sets — list user's study sets
export async function GET() {
    const user = await requireAuth();
    if (!user) return unauthorizedResponse();

    try {
        const sets = await prisma.studySet.findMany({
            where: { userId: user.id },
            include: {
                _count: { select: { words: true } },
            },
            orderBy: { updatedAt: 'desc' },
        });

        return successResponse({ sets });
    } catch (error) {
        console.error('Error fetching sets:', error);
        return errorResponse('Failed to fetch sets');
    }
}

// POST /api/sets — create a study set
export async function POST(request: NextRequest) {
    const user = await requireAuth();
    if (!user) return unauthorizedResponse();

    try {
        const { title, description, language1, language2, words } = await request.json();

        if (!title?.trim()) {
            return badRequestResponse('Title is required');
        }

        const set = await prisma.studySet.create({
            data: {
                title: title.trim(),
                description: description?.trim() || null,
                language1: language1 || 'en',
                language2: language2 || 'uk',
                userId: user.id,
                words: words?.length
                    ? {
                        create: words.map((w: { term: string; translation: string }) => ({
                            term: w.term.trim(),
                            translation: w.translation.trim(),
                            isNew: true,
                        })),
                    }
                    : undefined,
            },
            include: {
                words: true,
                _count: { select: { words: true } },
            },
        });

        return successResponse({ set }, 201);
    } catch (error) {
        console.error('Error creating set:', error);
        return errorResponse('Failed to create set');
    }
}
