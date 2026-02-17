'use client';

import { useState, useEffect, useCallback } from 'react';

interface Word {
    id: string;
    term: string;
    translation: string;
    isNew: boolean;
}

type QuizMode = 'choice' | 'typing';

interface QuizCardProps {
    words: Word[];
    onComplete: (results: { correct: number; total: number; answers: { wordId: string; correct: boolean }[] }) => void;
}

export function QuizCard({ words, onComplete }: QuizCardProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [mode, setMode] = useState<QuizMode>('choice');
    const [typedAnswer, setTypedAnswer] = useState('');
    const [choices, setChoices] = useState<string[]>([]);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [answers, setAnswers] = useState<{ wordId: string; correct: boolean }[]>([]);
    const [showAnswer, setShowAnswer] = useState(false);

    const currentWord = words[currentIndex];

    const generateChoices = useCallback(() => {
        if (!currentWord) return;
        const correct = currentWord.translation;
        const wrong = words
            .filter((w) => w.id !== currentWord.id)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3)
            .map((w) => w.translation);

        const allChoices = [...wrong, correct].sort(() => Math.random() - 0.5);
        setChoices(allChoices);
    }, [currentWord, words]);

    useEffect(() => {
        if (mode === 'choice') generateChoices();
        setSelectedAnswer(null);
        setIsCorrect(null);
        setTypedAnswer('');
        setShowAnswer(false);
    }, [currentIndex, mode, generateChoices]);

    // Alternate mode every 2 questions
    useEffect(() => {
        if (words.length < 4) {
            setMode('typing');
        } else {
            setMode(currentIndex % 4 < 2 ? 'choice' : 'typing');
        }
    }, [currentIndex, words.length]);

    const handleAnswer = (answer: string, correct: boolean) => {
        setSelectedAnswer(answer);
        setIsCorrect(correct);
        setShowAnswer(true);

        const newAnswers = [...answers, { wordId: currentWord.id, correct }];
        setAnswers(newAnswers);

        setTimeout(() => {
            if (currentIndex < words.length - 1) {
                setCurrentIndex(currentIndex + 1);
            } else {
                onComplete({
                    correct: newAnswers.filter((a) => a.correct).length,
                    total: words.length,
                    answers: newAnswers,
                });
            }
        }, correct ? 800 : 1500);
    };

    const handleChoiceSelect = (choice: string) => {
        if (selectedAnswer) return;
        const correct = choice === currentWord.translation;
        handleAnswer(choice, correct);
    };

    const handleTypingSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!typedAnswer.trim() || selectedAnswer) return;
        const correct = typedAnswer.trim().toLowerCase() === currentWord.translation.toLowerCase();
        handleAnswer(typedAnswer, correct);
    };

    if (!currentWord) return null;

    const progress = ((currentIndex) / words.length) * 100;

    return (
        <div className="flex flex-col gap-6 w-full animate-fade-in">
            {/* Progress */}
            <div className="flex items-center gap-3">
                <div className="flex-1 h-1.5 bg-surface-200 dark:bg-surface-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <span className="text-sm font-medium text-surface-400">
                    {currentIndex + 1}/{words.length}
                </span>
            </div>

            {/* Question */}
            <div className="glass-card p-8 text-center">
                <span className="text-xs font-medium text-primary-400 uppercase tracking-wider">
                    {mode === 'choice' ? 'Choose the translation' : 'Type the translation'}
                </span>
                <p className="text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white mt-4">
                    {currentWord.term}
                </p>
                {currentWord.isNew && (
                    <span className="inline-block mt-3 px-2.5 py-0.5 text-[10px] font-semibold rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300">
                        NEW WORD
                    </span>
                )}
            </div>

            {/* Answer area */}
            {mode === 'choice' ? (
                <div className="grid gap-3">
                    {choices.map((choice, i) => {
                        let className =
                            'w-full p-4 text-left rounded-xl border-2 font-medium transition-all duration-200 active:scale-[0.98]';

                        if (showAnswer) {
                            if (choice === currentWord.translation) {
                                className += ' border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300';
                            } else if (choice === selectedAnswer && !isCorrect) {
                                className += ' border-red-500 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300';
                            } else {
                                className += ' border-surface-200 dark:border-surface-700 text-surface-400 opacity-50';
                            }
                        } else {
                            className +=
                                ' border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-900 dark:text-surface-100 hover:border-primary-300 dark:hover:border-primary-600 cursor-pointer';
                        }

                        return (
                            <button
                                key={i}
                                onClick={() => handleChoiceSelect(choice)}
                                disabled={selectedAnswer !== null}
                                className={className}
                            >
                                <span className="text-xs text-surface-400 mr-2">{String.fromCharCode(65 + i)}</span>
                                {choice}
                            </button>
                        );
                    })}
                </div>
            ) : (
                <form onSubmit={handleTypingSubmit} className="flex flex-col gap-3">
                    <input
                        type="text"
                        value={typedAnswer}
                        onChange={(e) => setTypedAnswer(e.target.value)}
                        placeholder="Type translation..."
                        autoFocus
                        disabled={selectedAnswer !== null}
                        className={`input-field text-lg ${showAnswer
                                ? isCorrect
                                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                                    : 'border-red-500 bg-red-50 dark:bg-red-950/50'
                                : ''
                            }`}
                    />
                    {showAnswer && !isCorrect && (
                        <p className="text-sm text-surface-500">
                            Correct answer: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{currentWord.translation}</span>
                        </p>
                    )}
                    {!selectedAnswer && (
                        <button type="submit" className="btn-primary" disabled={!typedAnswer.trim()}>
                            Check Answer
                        </button>
                    )}
                </form>
            )}

            {/* Feedback */}
            {showAnswer && (
                <div
                    className={`text-center py-3 rounded-xl font-semibold animate-bounce-in ${isCorrect
                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                            : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                        }`}
                >
                    {isCorrect ? '✓ Correct!' : '✗ Incorrect'}
                </div>
            )}
        </div>
    );
}
