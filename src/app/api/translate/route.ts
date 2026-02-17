import { NextRequest, NextResponse } from 'next/server';
import { rateLimit } from '@/lib/utils';

// POST /api/translate — translate text using MyMemory API
export async function POST(request: NextRequest) {
    try {
        const ip = request.headers.get('x-forwarded-for') || 'anonymous';
        if (!rateLimit(`translate:${ip}`, 30, 60000)) {
            return NextResponse.json(
                { error: 'Too many requests. Please wait a moment.' },
                { status: 429 }
            );
        }

        const { text, from, to } = await request.json();

        if (!text?.trim()) {
            return NextResponse.json(
                { error: 'Text is required' },
                { status: 400 }
            );
        }

        if (text.length > 5000) {
            return NextResponse.json(
                { error: 'Text is too long (max 5000 characters)' },
                { status: 400 }
            );
        }

        const sourceLang = from || 'en';
        const targetLang = to || 'uk';

        // Use MyMemory free translation API
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
            text.trim()
        )}&langpair=${sourceLang}|${targetLang}`;

        const response = await fetch(url);
        const data = await response.json();

        if (data.responseStatus !== 200) {
            return NextResponse.json(
                { error: 'Translation failed' },
                { status: 502 }
            );
        }

        const translatedText = data.responseData.translatedText;

        // Split into word pairs if input has multiple words/lines
        const sourceWords = text
            .trim()
            .split(/[\n,;]+/)
            .map((w: string) => w.trim())
            .filter((w: string) => w);
        const translatedWords = translatedText
            .split(/[\n,;]+/)
            .map((w: string) => w.trim())
            .filter((w: string) => w);

        const pairs = sourceWords.map((word: string, i: number) => ({
            term: word,
            translation: translatedWords[i] || translatedText,
        }));

        return NextResponse.json({
            translatedText,
            pairs,
            from: sourceLang,
            to: targetLang,
        });
    } catch (error) {
        console.error('Translation error:', error);
        return NextResponse.json(
            { error: 'Translation service unavailable' },
            { status: 503 }
        );
    }
}
