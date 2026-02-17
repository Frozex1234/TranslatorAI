'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useTheme } from '@/components/Providers';
import { AddToSetModal } from '@/components/AddToSetModal';
import { useRouter } from 'next/navigation';

const LANGUAGES = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'uk', name: 'Ukrainian', flag: '🇺🇦' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'it', name: 'Italian', flag: '🇮🇹' },
    { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
    { code: 'pl', name: 'Polish', flag: '🇵🇱' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
    { code: 'ko', name: 'Korean', flag: '🇰🇷' },
    { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
];

export default function TranslatePage() {
    const { data: session } = useSession();
    const { theme, toggleTheme } = useTheme();
    const router = useRouter();

    const [text, setText] = useState('');
    const [fromLang, setFromLang] = useState('en');
    const [toLang, setToLang] = useState('uk');
    const [translation, setTranslation] = useState('');
    const [pairs, setPairs] = useState<{ term: string; translation: string }[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);

    const swapLanguages = () => {
        setFromLang(toLang);
        setToLang(fromLang);
        setText(translation);
        setTranslation(text);
    };

    const handleTranslate = async () => {
        if (!text.trim()) return;
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, from: fromLang, to: toLang }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Translation failed');
            }

            setTranslation(data.translatedText);
            setPairs(data.pairs || []);
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Translation failed';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToSet = async (setId: string, isNew: boolean, newTitle?: string) => {
        if (!session) {
            router.push('/login');
            return;
        }

        try {
            let targetSetId = setId;

            if (isNew && newTitle) {
                const res = await fetch('/api/sets', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        title: newTitle,
                        language1: fromLang,
                        language2: toLang,
                        words: pairs,
                    }),
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error);
                targetSetId = data.set.id;
            } else {
                const res = await fetch(`/api/sets/${targetSetId}/words`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ words: pairs }),
                });
                if (!res.ok) {
                    const data = await res.json();
                    throw new Error(data.error);
                }
            }

            setShowAddModal(false);
            router.push(`/sets/${targetSetId}`);
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to save words';
            setError(errorMessage);
        }
    };

    const fromFlag = LANGUAGES.find((l) => l.code === fromLang)?.flag || '';
    const toFlag = LANGUAGES.find((l) => l.code === toLang)?.flag || '';

    return (
        <div className="page-container">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="page-header">Перекладач</h1>
                    <p className="text-sm text-surface-400 mt-1">Translate & learn new words</p>
                </div>
                <button
                    onClick={toggleTheme}
                    className="p-2.5 rounded-xl bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 transition-all hover:bg-surface-200 dark:hover:bg-surface-700"
                >
                    {theme === 'dark' ? (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                        </svg>
                    ) : (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                        </svg>
                    )}
                </button>
            </div>

            {/* Language Selector */}
            <div className="flex items-center gap-2 mb-4">
                <div className="flex-1">
                    <select
                        value={fromLang}
                        onChange={(e) => setFromLang(e.target.value)}
                        className="input-field text-center font-medium"
                    >
                        {LANGUAGES.map((lang) => (
                            <option key={lang.code} value={lang.code}>
                                {lang.flag} {lang.name}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    onClick={swapLanguages}
                    className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-950/50 text-primary-500 transition-all hover:bg-primary-100 dark:hover:bg-primary-900/50 active:scale-90"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                    </svg>
                </button>

                <div className="flex-1">
                    <select
                        value={toLang}
                        onChange={(e) => setToLang(e.target.value)}
                        className="input-field text-center font-medium"
                    >
                        {LANGUAGES.map((lang) => (
                            <option key={lang.code} value={lang.code}>
                                {lang.flag} {lang.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Input */}
            <div className="glass-card p-4 mb-3">
                <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{fromFlag}</span>
                    <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">
                        {LANGUAGES.find((l) => l.code === fromLang)?.name}
                    </span>
                </div>
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Enter text to translate..."
                    rows={4}
                    className="w-full bg-transparent text-surface-900 dark:text-white text-lg placeholder-surface-400 outline-none resize-none"
                />
                {text && (
                    <button
                        onClick={() => { setText(''); setTranslation(''); setPairs([]); }}
                        className="text-xs text-surface-400 hover:text-surface-600 transition-colors"
                    >
                        Clear
                    </button>
                )}
            </div>

            {/* Translate button */}
            <button
                onClick={handleTranslate}
                disabled={!text.trim() || loading}
                className="btn-primary w-full mb-4"
            >
                {loading ? (
                    <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Translating...
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 21l5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 01-3.827-5.802" />
                        </svg>
                        Translate
                    </div>
                )}
            </button>

            {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 text-sm">
                    {error}
                </div>
            )}

            {/* Translation Result */}
            {translation && (
                <div className="glass-card p-4 mb-4 animate-fade-in">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{toFlag}</span>
                        <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">
                            {LANGUAGES.find((l) => l.code === toLang)?.name}
                        </span>
                    </div>
                    <p className="text-lg text-surface-900 dark:text-white leading-relaxed">
                        {translation}
                    </p>

                    {/* Add to set button */}
                    {session && pairs.length > 0 && (
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-500/25 transition-all hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                            Add to Study Set ({pairs.length} word{pairs.length > 1 ? 's' : ''})
                        </button>
                    )}

                    {!session && pairs.length > 0 && (
                        <button
                            onClick={() => router.push('/login')}
                            className="mt-4 w-full btn-secondary text-sm"
                        >
                            Sign in to save words
                        </button>
                    )}
                </div>
            )}

            {/* Word Pairs Preview */}
            {pairs.length > 1 && (
                <div className="space-y-2 animate-fade-in">
                    <h3 className="text-sm font-semibold text-surface-400 dark:text-surface-500">
                        Detected word pairs
                    </h3>
                    {pairs.map((pair, i) => (
                        <div
                            key={i}
                            className="flex items-center justify-between px-4 py-3 rounded-xl bg-white dark:bg-surface-900 border border-surface-100 dark:border-surface-800"
                        >
                            <span className="font-medium text-surface-900 dark:text-white">{pair.term}</span>
                            <span className="text-primary-500">→</span>
                            <span className="text-primary-600 dark:text-primary-400 font-medium">{pair.translation}</span>
                        </div>
                    ))}
                </div>
            )}

            <AddToSetModal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                wordPairs={pairs}
                onSave={handleAddToSet}
            />
        </div>
    );
}
