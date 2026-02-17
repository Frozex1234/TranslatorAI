import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { requireAuth, rateLimit } from '@/lib/utils';

// POST /api/scan — AI OCR via Google Gemini Vision
export async function POST(request: NextRequest) {
    const user = await requireAuth();
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!rateLimit(`scan:${user.id}`, 10, 60000)) {
        return NextResponse.json(
            { error: 'Too many requests. Please wait a moment.' },
            { status: 429 }
        );
    }

    try {
        const apiKey = process.env.GOOGLE_AI_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: 'AI service not configured. Please set GOOGLE_AI_API_KEY.' },
                { status: 503 }
            );
        }

        const { image, mimeType } = await request.json();

        if (!image) {
            return NextResponse.json(
                { error: 'Image is required' },
                { status: 400 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        // Remove data URL prefix if present
        const base64Data = image.replace(/^data:image\/\w+;base64,/, '');

        const result = await model.generateContent([
            {
                inlineData: {
                    mimeType: mimeType || 'image/jpeg',
                    data: base64Data,
                },
            },
            {
                text: `Extract all text visible in this image. Return ONLY the extracted text, nothing else. 
If there are multiple lines or sections of text, preserve the line breaks. 
If the text appears to be vocabulary words or word pairs, format each pair on a separate line.
If no text is found, respond with "NO_TEXT_FOUND".`,
            },
        ]);

        const response = result.response;
        const extractedText = response.text().trim();

        if (extractedText === 'NO_TEXT_FOUND') {
            return NextResponse.json({
                text: '',
                message: 'No text was detected in the image',
            });
        }

        return NextResponse.json({
            text: extractedText,
            message: 'Text extracted successfully',
        });
    } catch (error: unknown) {
        console.error('AI scan error:', error);

        const errorMessage = error instanceof Error ? error.message : 'Unknown error';

        if (errorMessage.includes('API_KEY')) {
            return NextResponse.json(
                { error: 'Invalid API key. Please check your GOOGLE_AI_API_KEY.' },
                { status: 401 }
            );
        }

        return NextResponse.json(
            { error: 'Failed to process image. Please try again.' },
            { status: 500 }
        );
    }
}
