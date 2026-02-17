'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { QuizCard } from '@/components/QuizCard';

interface Word {
    id: string;
    term: string;
    translation: string;
    isNew: boolean;
}

export default function LearnPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [words, setWords] = useState<Word[]>([]);
    const [loading, setLoading] = useState(true);
    const [completed, setCompleted] = useState(false);
    const [result, setResult] = useState({ correct: 0, total: 0 });

    useEffect(() => {
        fetch(`/api/review?setId=${id}`)
            .then((r) => r.json())
            .then((data) => {
                const reviewWords = (data.words || []).slice(0, 20); // limit to 20 per session
                setWords(reviewWords.length > 0 ? reviewWords : []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [id]);

    const handleComplete = async (results: {
        correct: number;
        total: number;
        answers: { wordId: string; correct: boolean }[];
    }) => {
        setResult({ correct: results.correct, total: results.total });
        setCompleted(true);

        // Update progress for each answer
        for (const answer of results.answers) {
            await fetch('/api/progress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    wordId: answer.wordId,
                    correct: answer.correct,
                }),
            });
        }

        // Record session
        await fetch('/api/review', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                studySetId: id,
                mode: 'learn',
                totalWords: results.total,
                correctCount: results.correct,
            }),
        });
    };

    if (loading) {
        return (
            <div className="page-container flex items-center justify-center min-h-[60vh]">
                <div className="skeleton w-full h-48 rounded-2xl" />
            </div>
        );
    }

    if (words.length === 0) {
        return (
            <div className="page-container text-center py-16 animate-fade-in">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                    <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                    </svg>
                </div>
                <h2 className="text-xl font-bold text-surface-900 dark:text-white mb-2">All caught up!</h2>
                <p className="text-surface-400">No words due for review right now. Come back later!</p>
                <button onClick={() => router.push(`/sets/${id}`)} className="btn-primary mt-4">
                    Back to Set
                </button>
            </div>
        );
    }

    if (completed) {
        const pct = Math.round((result.correct / result.total) * 100);
        return (
            <div className="page-container flex flex-col items-center justify-center min-h-[60vh] animate-fade-in">
                <div className="glass-card p-8 text-center w-full">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center">
                        <span className="text-3xl font-bold text-white">{pct}%</span>
                    </div>
                    <h2 className="text-2xl font-bold text-surface-900 dark:text-white mb-2">
                        {pct >= 80 ? 'Excellent!' : pct >= 50 ? 'Good job!' : 'Keep practicing!'}
                    </h2>
                    <p className="text-surface-400 mb-6">
                        {result.correct} of {result.total} correct
                    </p>
                    <div className="flex gap-3">
                        <button
                            onClick={() => {
                                setCompleted(false);
                                setWords([...words].sort(() => Math.random() - 0.5));
                            }}
                            className="btn-secondary flex-1"
                        >
                            Study Again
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
                <h1 className="text-lg font-bold text-surface-900 dark:text-white">Learn Mode</h1>
            </div>

            <QuizCard words={words} onComplete={handleComplete} />
        </div>
    );
}
