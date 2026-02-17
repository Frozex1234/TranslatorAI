'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface StudySet {
    id: string;
    title: string;
    description: string | null;
    language1: string;
    language2: string;
    updatedAt: string;
    _count: { words: number };
}

export default function SetsPage() {
    const router = useRouter();
    const [sets, setSets] = useState<StudySet[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetch('/api/sets')
            .then((res) => res.json())
            .then((data) => {
                setSets(data.sets || []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const filteredSets = sets.filter(
        (set) =>
            set.title.toLowerCase().includes(search.toLowerCase()) ||
            set.description?.toLowerCase().includes(search.toLowerCase())
    );

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!confirm('Delete this study set? This cannot be undone.')) return;

        await fetch(`/api/sets/${id}`, { method: 'DELETE' });
        setSets(sets.filter((s) => s.id !== id));
    };

    const LANG_FLAGS: Record<string, string> = {
        en: '🇬🇧', uk: '🇺🇦', de: '🇩🇪', fr: '🇫🇷', es: '🇪🇸',
        it: '🇮🇹', pt: '🇵🇹', pl: '🇵🇱', ja: '🇯🇵', ko: '🇰🇷', zh: '🇨🇳',
    };

    return (
        <div className="page-container">
            <div className="flex items-center justify-between mb-6">
                <h1 className="page-header">My Sets</h1>
                <Link href="/sets/new" className="btn-primary !py-2.5 !px-4 text-sm">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    New Set
                </Link>
            </div>

            {/* Search */}
            <div className="relative mb-5">
                <svg
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search sets..."
                    className="input-field pl-10"
                />
            </div>

            {/* Sets list */}
            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="skeleton h-24 rounded-2xl" />
                    ))}
                </div>
            ) : filteredSets.length === 0 ? (
                <div className="text-center py-16">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 mb-4">
                        <svg className="w-8 h-8 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 7.125C2.25 6.504 2.754 6 3.375 6h6c.621 0 1.125.504 1.125 1.125v3.75c0 .621-.504 1.125-1.125 1.125h-6a1.125 1.125 0 01-1.125-1.125v-3.75z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-surface-600 dark:text-surface-300">
                        {search ? 'No sets found' : 'No study sets yet'}
                    </h3>
                    <p className="text-sm text-surface-400 mt-1">
                        {search ? 'Try a different search' : 'Create your first set to start learning'}
                    </p>
                    {!search && (
                        <Link href="/sets/new" className="btn-primary mt-4 inline-flex">
                            Create First Set
                        </Link>
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredSets.map((set) => (
                        <div
                            key={set.id}
                            onClick={() => router.push(`/sets/${set.id}`)}
                            className="card-hover p-4 flex items-center gap-4 group"
                        >
                            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/10 to-accent-500/10 dark:from-primary-500/20 dark:to-accent-500/20 flex items-center justify-center text-lg">
                                {LANG_FLAGS[set.language1] || '📚'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-surface-900 dark:text-white truncate">
                                    {set.title}
                                </h3>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-xs text-surface-400">
                                        {set._count.words} word{set._count.words !== 1 ? 's' : ''}
                                    </span>
                                    <span className="text-surface-300 dark:text-surface-600">•</span>
                                    <span className="text-xs text-surface-400">
                                        {LANG_FLAGS[set.language1]} → {LANG_FLAGS[set.language2]}
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={(e) => handleDelete(set.id, e)}
                                className="opacity-0 group-hover:opacity-100 p-2 rounded-lg text-surface-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-all"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                                </svg>
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
