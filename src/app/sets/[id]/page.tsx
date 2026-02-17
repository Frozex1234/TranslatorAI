'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface Word {
    id: string;
    term: string;
    translation: string;
    isNew: boolean;
}

interface StudySet {
    id: string;
    title: string;
    description: string | null;
    language1: string;
    language2: string;
    words: Word[];
    _count: { words: number };
}

interface Stats {
    total: number;
    mastered: number;
    learning: number;
    notStarted: number;
}

export default function SetDetailPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [set, setSet] = useState<StudySet | null>(null);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [editingWord, setEditingWord] = useState<string | null>(null);
    const [editTerm, setEditTerm] = useState('');
    const [editTranslation, setEditTranslation] = useState('');

    useEffect(() => {
        Promise.all([
            fetch(`/api/sets/${id}`).then((r) => r.json()),
            fetch(`/api/progress?setId=${id}`).then((r) => r.json()),
        ]).then(([setData, progressData]) => {
            setSet(setData.set);
            setStats(progressData.stats);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [id]);

    const handleDeleteWord = async (wordId: string) => {
        await fetch(`/api/words/${wordId}`, { method: 'DELETE' });
        setSet((prev) =>
            prev ? { ...prev, words: prev.words.filter((w) => w.id !== wordId), _count: { words: prev._count.words - 1 } } : null
        );
    };

    const handleEditWord = async (wordId: string) => {
        if (!editTerm.trim() || !editTranslation.trim()) return;
        await fetch(`/api/words/${wordId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ term: editTerm, translation: editTranslation }),
        });
        setSet((prev) =>
            prev
                ? {
                    ...prev,
                    words: prev.words.map((w) =>
                        w.id === wordId ? { ...w, term: editTerm, translation: editTranslation } : w
                    ),
                }
                : null
        );
        setEditingWord(null);
    };

    const startEdit = (word: Word) => {
        setEditingWord(word.id);
        setEditTerm(word.term);
        setEditTranslation(word.translation);
    };

    const LANG_FLAGS: Record<string, string> = {
        en: '🇬🇧', uk: '🇺🇦', de: '🇩🇪', fr: '🇫🇷', es: '🇪🇸',
        it: '🇮🇹', pt: '🇵🇹', pl: '🇵🇱', ja: '🇯🇵', ko: '🇰🇷', zh: '🇨🇳',
    };

    if (loading) {
        return (
            <div className="page-container">
                <div className="skeleton h-8 w-48 mb-4" />
                <div className="skeleton h-40 mb-4" />
                <div className="space-y-2">
                    {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-16" />)}
                </div>
            </div>
        );
    }

    if (!set) {
        return (
            <div className="page-container text-center py-16">
                <h2 className="text-xl font-bold text-surface-600 dark:text-surface-300">Set not found</h2>
                <Link href="/sets" className="btn-primary mt-4 inline-flex">Back to Sets</Link>
            </div>
        );
    }

    return (
        <div className="page-container">
            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
                <button
                    onClick={() => router.push('/sets')}
                    className="p-2 rounded-xl bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                </button>
                <div className="flex-1">
                    <h1 className="text-xl font-bold text-surface-900 dark:text-white">{set.title}</h1>
                    <p className="text-xs text-surface-400">
                        {LANG_FLAGS[set.language1]} → {LANG_FLAGS[set.language2]} • {set._count.words} words
                    </p>
                </div>
                <Link
                    href={`/sets/${id}/edit`}
                    className="p-2 rounded-xl bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487z" />
                    </svg>
                </Link>
            </div>

            {/* Progress Stats */}
            {stats && stats.total > 0 && (
                <div className="glass-card p-4 mb-5">
                    <div className="flex gap-3 mb-3">
                        <div className="flex-1 text-center">
                            <div className="text-xl font-bold text-emerald-500">{stats.mastered}</div>
                            <div className="text-[10px] text-surface-400 uppercase tracking-wider">Mastered</div>
                        </div>
                        <div className="flex-1 text-center">
                            <div className="text-xl font-bold text-amber-500">{stats.learning}</div>
                            <div className="text-[10px] text-surface-400 uppercase tracking-wider">Learning</div>
                        </div>
                        <div className="flex-1 text-center">
                            <div className="text-xl font-bold text-surface-400">{stats.notStarted}</div>
                            <div className="text-[10px] text-surface-400 uppercase tracking-wider">New</div>
                        </div>
                    </div>
                    <div className="h-2 bg-surface-200 dark:bg-surface-800 rounded-full overflow-hidden flex">
                        {stats.mastered > 0 && (
                            <div className="bg-emerald-500 h-full" style={{ width: `${(stats.mastered / stats.total) * 100}%` }} />
                        )}
                        {stats.learning > 0 && (
                            <div className="bg-amber-500 h-full" style={{ width: `${(stats.learning / stats.total) * 100}%` }} />
                        )}
                    </div>
                </div>
            )}

            {/* Study Actions */}
            {set.words.length > 0 && (
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <Link
                        href={`/sets/${id}/flashcards`}
                        className="card-hover p-4 text-center"
                    >
                        <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                            <svg className="w-5 h-5 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <span className="text-sm font-semibold text-surface-900 dark:text-white">Flashcards</span>
                    </Link>
                    <Link
                        href={`/sets/${id}/learn`}
                        className="card-hover p-4 text-center"
                    >
                        <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-accent-100 dark:bg-accent-900/30 flex items-center justify-center">
                            <svg className="w-5 h-5 text-accent-600 dark:text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
                            </svg>
                        </div>
                        <span className="text-sm font-semibold text-surface-900 dark:text-white">Learn</span>
                    </Link>
                </div>
            )}

            {/* Word List */}
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-surface-500 uppercase tracking-wider">Words</h2>
            </div>

            {set.words.length === 0 ? (
                <div className="text-center py-8">
                    <p className="text-surface-400">No words yet. Add some from the translator!</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {set.words.map((word) => (
                        <div key={word.id} className="card p-3 group">
                            {editingWord === word.id ? (
                                <div className="space-y-2">
                                    <input
                                        value={editTerm}
                                        onChange={(e) => setEditTerm(e.target.value)}
                                        className="input-field !py-2 text-sm"
                                        autoFocus
                                    />
                                    <input
                                        value={editTranslation}
                                        onChange={(e) => setEditTranslation(e.target.value)}
                                        className="input-field !py-2 text-sm"
                                    />
                                    <div className="flex gap-2">
                                        <button onClick={() => handleEditWord(word.id)} className="btn-primary !py-1.5 !px-3 text-xs flex-1">
                                            Save
                                        </button>
                                        <button onClick={() => setEditingWord(null)} className="btn-secondary !py-1.5 !px-3 text-xs flex-1">
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-surface-900 dark:text-white truncate">{word.term}</span>
                                            {word.isNew && (
                                                <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300">
                                                    NEW
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-sm text-primary-600 dark:text-primary-400">{word.translation}</span>
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => startEdit(word)}
                                            className="p-1.5 rounded-lg text-surface-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-950/50 transition-all"
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487z" />
                                            </svg>
                                        </button>
                                        <button
                                            onClick={() => handleDeleteWord(word.id)}
                                            className="p-1.5 rounded-lg text-surface-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-all"
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
