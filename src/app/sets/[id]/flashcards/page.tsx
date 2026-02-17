'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { FlashCard } from '@/components/FlashCard';

interface Word {
    id: string;
    term: string;
    translation: string;
    isNew: boolean;
}

export default function FlashcardsPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [words, setWords] = useState<Word[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [results, setResults] = useState({ know: 0, learning: 0 });
    const [finished, setFinished] = useState(false);

    useEffect(() => {
        fetch(`/api/sets/${id}`)
            .then((r) => r.json())
            .then((data) => {
                if (data.set?.words) {
                    // Shuffle words
                    const shuffled = [...data.set.words].sort(() => Math.random() - 0.5);
                    setWords(shuffled);
                }
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [id]);

    const handleKnow = async () => {
        setResults((r) => ({ ...r, know: r.know + 1 }));
        await fetch('/api/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ wordId: words[currentIndex].id, correct: true }),
        });
        advance();
    };

    const handleDontKnow = async () => {
        setResults((r) => ({ ...r, learning: r.learning + 1 }));
        await fetch('/api/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ wordId: words[currentIndex].id, correct: false }),
        });
        advance();
    };

    const advance = () => {
        if (currentIndex < words.length - 1) {
            setCurrentIndex(currentIndex + 1);
        } else {
            setFinished(true);
            fetch('/api/review', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studySetId: id,
                    mode: 'flashcards',
                    totalWords: words.length,
                    correctCount: results.know + 1,
                }),
            });
        }
    };

    if (loading) {
        return (
            <div className="page-container flex items-center justify-center min-h-[60vh]">
                <div className="skeleton w-full aspect-[3/2] max-w-sm rounded-2xl" />
            </div>
        );
    }

    if (words.length === 0) {
        return (
            <div className="page-container text-center py-16">
                <h2 className="text-xl font-bold text-surface-600 dark:text-surface-300">No words in this set</h2>
                <button onClick={() => router.back()} className="btn-primary mt-4">Go Back</button>
            </div>
        );
    }

    if (finished) {
        const knowPct = Math.round((results.know / words.length) * 100);
        return (
            <div className="page-container flex flex-col items-center justify-center min-h-[60vh] animate-fade-in">
                <div className="glass-card p-8 text-center w-full max-w-sm">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                        <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-surface-900 dark:text-white mb-2">Session Complete!</h2>
                    <div className="flex gap-6 justify-center my-6">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-emerald-500">{results.know}</div>
                            <div className="text-xs text-surface-400">Know it</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-amber-500">{results.learning}</div>
                            <div className="text-xs text-surface-400">Learning</div>
                        </div>
                    </div>
                    <div className="h-2 bg-surface-200 dark:bg-surface-800 rounded-full overflow-hidden mb-2">
                        <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${knowPct}%` }} />
                    </div>
                    <p className="text-sm text-surface-400 mb-6">{knowPct}% mastery</p>
                    <div className="flex gap-3">
                        <button
                            onClick={() => {
                                setCurrentIndex(0);
                                setResults({ know: 0, learning: 0 });
                                setFinished(false);
                                setWords([...words].sort(() => Math.random() - 0.5));
                            }}
                            className="btn-secondary flex-1"
                        >
                            Again
                        </button>
                        <button onClick={() => router.push(`/sets/${id}`)} className="btn-primary flex-1">
                            Done
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="flex items-center gap-3 mb-6">
                <button
                    onClick={() => router.push(`/sets/${id}`)}
                    className="p-2 rounded-xl bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                <h1 className="text-lg font-bold text-surface-900 dark:text-white">Flashcards</h1>
            </div>

            <FlashCard
                term={words[currentIndex].term}
                translation={words[currentIndex].translation}
                index={currentIndex}
                total={words.length}
                onNext={() => currentIndex < words.length - 1 && setCurrentIndex(currentIndex + 1)}
                onPrev={() => currentIndex > 0 && setCurrentIndex(currentIndex - 1)}
                onKnow={handleKnow}
                onDontKnow={handleDontKnow}
            />
        </div>
    );
}
