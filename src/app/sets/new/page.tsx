'use client';

import { useState } from 'react';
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

interface WordPair {
    term: string;
    translation: string;
}

export default function NewSetPage() {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [language1, setLanguage1] = useState('en');
    const [language2, setLanguage2] = useState('uk');
    const [words, setWords] = useState<WordPair[]>([
        { term: '', translation: '' },
        { term: '', translation: '' },
    ]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const addWord = () => {
        setWords([...words, { term: '', translation: '' }]);
    };

    const removeWord = (index: number) => {
        if (words.length <= 1) return;
        setWords(words.filter((_, i) => i !== index));
    };

    const updateWord = (index: number, field: 'term' | 'translation', value: string) => {
        const updated = [...words];
        updated[index][field] = value;
        setWords(updated);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!title.trim()) {
            setError('Title is required');
            return;
        }

        const validWords = words.filter((w) => w.term.trim() && w.translation.trim());

        setLoading(true);
        try {
            const res = await fetch('/api/sets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    description,
                    language1,
                    language2,
                    words: validWords,
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            router.push(`/sets/${data.set.id}`);
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to create set';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <div className="flex items-center gap-3 mb-6">
                <button
                    onClick={() => router.back()}
                    className="p-2 rounded-xl bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                </button>
                <h1 className="page-header">New Study Set</h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                    <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 text-sm">
                        {error}
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-1.5">
                        Title
                    </label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Kitchen vocabulary"
                        required
                        className="input-field"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-1.5">
                        Description (optional)
                    </label>
                    <input
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="What is this set about?"
                        className="input-field"
                    />
                </div>

                <div className="flex gap-3">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-1.5">
                            Term Language
                        </label>
                        <select
                            value={language1}
                            onChange={(e) => setLanguage1(e.target.value)}
                            className="input-field"
                        >
                            {LANGUAGES.map((lang) => (
                                <option key={lang.code} value={lang.code}>
                                    {lang.flag} {lang.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-1.5">
                            Translation Language
                        </label>
                        <select
                            value={language2}
                            onChange={(e) => setLanguage2(e.target.value)}
                            className="input-field"
                        >
                            {LANGUAGES.map((lang) => (
                                <option key={lang.code} value={lang.code}>
                                    {lang.flag} {lang.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Words */}
                <div>
                    <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-3">
                        Words ({words.filter((w) => w.term && w.translation).length} valid)
                    </label>
                    <div className="space-y-3">
                        {words.map((word, i) => (
                            <div key={i} className="card p-3 flex gap-2 items-start animate-fade-in">
                                <span className="text-xs font-bold text-surface-300 dark:text-surface-600 mt-3 w-5 text-center">
                                    {i + 1}
                                </span>
                                <div className="flex-1 space-y-2">
                                    <input
                                        type="text"
                                        value={word.term}
                                        onChange={(e) => updateWord(i, 'term', e.target.value)}
                                        placeholder="Term"
                                        className="input-field !py-2 text-sm"
                                    />
                                    <input
                                        type="text"
                                        value={word.translation}
                                        onChange={(e) => updateWord(i, 'translation', e.target.value)}
                                        placeholder="Translation"
                                        className="input-field !py-2 text-sm"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => removeWord(i)}
                                    className="p-2 text-surface-400 hover:text-red-500 transition-colors mt-1"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={addWord}
                        className="btn-secondary w-full mt-3 text-sm"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        Add Word
                    </button>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full">
                    {loading ? (
                        <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                    ) : (
                        'Create Set'
                    )}
                </button>
            </form>
        </div>
    );
}
