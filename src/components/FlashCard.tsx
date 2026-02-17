'use client';

import { useState, useEffect, useCallback } from 'react';

interface FlashCardProps {
    term: string;
    translation: string;
    index: number;
    total: number;
    onNext: () => void;
    onPrev: () => void;
    onKnow: () => void;
    onDontKnow: () => void;
}

export function FlashCard({
    term,
    translation,
    index,
    total,
    onNext,
    onPrev,
    onKnow,
    onDontKnow,
}: FlashCardProps) {
    const [isFlipped, setIsFlipped] = useState(false);
    const [touchStart, setTouchStart] = useState<number | null>(null);
    const [touchDiff, setTouchDiff] = useState(0);

    useEffect(() => {
        setIsFlipped(false);
        setTouchDiff(0);
    }, [index]);

    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchStart(e.touches[0].clientX);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (touchStart === null) return;
        const diff = e.touches[0].clientX - touchStart;
        setTouchDiff(diff);
    };

    const handleTouchEnd = () => {
        if (Math.abs(touchDiff) > 80) {
            if (touchDiff > 0) onPrev();
            else onNext();
        }
        setTouchStart(null);
        setTouchDiff(0);
    };

    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            setIsFlipped((f) => !f);
        } else if (e.key === 'ArrowRight') {
            onNext();
        } else if (e.key === 'ArrowLeft') {
            onPrev();
        }
    }, [onNext, onPrev]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    const swipeStyle = touchDiff !== 0
        ? {
            transform: `translateX(${touchDiff}px) rotate(${touchDiff * 0.05}deg)`,
            transition: 'none',
        }
        : {
            transform: 'translateX(0) rotate(0deg)',
            transition: 'transform 0.3s ease-out',
        };

    return (
        <div className="flex flex-col items-center gap-6 w-full">
            {/* Progress */}
            <div className="w-full flex items-center gap-3">
                <div className="flex-1 h-1.5 bg-surface-200 dark:bg-surface-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${((index + 1) / total) * 100}%` }}
                    />
                </div>
                <span className="text-sm font-medium text-surface-400">
                    {index + 1}/{total}
                </span>
            </div>

            {/* Card */}
            <div
                className="flip-card w-full aspect-[3/2] max-h-[60vh] cursor-pointer select-none"
                onClick={() => setIsFlipped(!isFlipped)}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                style={swipeStyle}
            >
                <div className={`flip-card-inner ${isFlipped ? 'flipped' : ''}`}>
                    {/* Front */}
                    <div className="flip-card-front glass-card flex flex-col items-center justify-center p-8">
                        <span className="text-xs font-medium text-primary-400 uppercase tracking-wider mb-4">Term</span>
                        <p className="text-2xl sm:text-3xl font-bold text-center text-surface-900 dark:text-white leading-relaxed">
                            {term}
                        </p>
                        <span className="mt-6 text-xs text-surface-400 flex items-center gap-1">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                            </svg>
                            Tap to flip
                        </span>
                    </div>
                    {/* Back */}
                    <div className="flip-card-back glass-card flex flex-col items-center justify-center p-8 bg-gradient-to-br from-primary-500/5 to-accent-500/5 dark:from-primary-500/10 dark:to-accent-500/10">
                        <span className="text-xs font-medium text-accent-400 uppercase tracking-wider mb-4">Translation</span>
                        <p className="text-2xl sm:text-3xl font-bold text-center text-surface-900 dark:text-white leading-relaxed">
                            {translation}
                        </p>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 w-full">
                <button
                    onClick={onDontKnow}
                    className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 font-semibold transition-all hover:bg-red-100 dark:hover:bg-red-950/80 active:scale-95"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Learning
                </button>
                <button
                    onClick={onKnow}
                    className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 font-semibold transition-all hover:bg-emerald-100 dark:hover:bg-emerald-950/80 active:scale-95"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Know it
                </button>
            </div>

            {/* Navigation arrows */}
            <div className="flex items-center gap-6">
                <button
                    onClick={onPrev}
                    disabled={index === 0}
                    className="p-3 rounded-full bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 disabled:opacity-30 transition-all hover:bg-surface-200 dark:hover:bg-surface-700 active:scale-90"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                </button>
                <button
                    onClick={onNext}
                    disabled={index === total - 1}
                    className="p-3 rounded-full bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 disabled:opacity-30 transition-all hover:bg-surface-200 dark:hover:bg-surface-700 active:scale-90"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
