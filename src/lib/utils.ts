import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from './auth';

export async function getAuthSession() {
    return getServerSession(authOptions);
}

export async function requireAuth() {
    const session = await getAuthSession();
    if (!session?.user) {
        return null;
    }
    return session.user as { id: string; email: string; name?: string | null };
}

export function unauthorizedResponse() {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

export function badRequestResponse(message: string) {
    return NextResponse.json({ error: message }, { status: 400 });
}

export function notFoundResponse(message: string = 'Not found') {
    return NextResponse.json({ error: message }, { status: 404 });
}

export function errorResponse(message: string, status: number = 500) {
    return NextResponse.json({ error: message }, { status });
}

export function successResponse(data: unknown, status: number = 200) {
    return NextResponse.json(data, { status });
}

// Simple in-memory rate limiter
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function rateLimit(
    key: string,
    maxRequests: number = 10,
    windowMs: number = 60000
): boolean {
    const now = Date.now();
    const entry = rateLimitMap.get(key);

    if (!entry || now > entry.resetTime) {
        rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
        return true;
    }

    if (entry.count >= maxRequests) {
        return false;
    }

    entry.count++;
    return true;
}
