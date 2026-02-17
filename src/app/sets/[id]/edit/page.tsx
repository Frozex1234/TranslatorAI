'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

interface Word {
    term: string;
    translation: string;
}

export default function EditSetPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [newWords, setNewWords] = useState<Word[]>([{ term: '', translation: '' }]);

    useEffect(() => {
        fetch(`/api/sets/${id}`)
            .then((r) => r.json())
            .then((data) => {
                if (data.set) {
                    setTitle(data.set.title);
                    setDescription(data.set.description || '');
                }
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [id]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            // Update set details
            const res = await fetch(`/api/sets/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, description }),
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error);
            }

            // Add new words if any
            const validNewWords = newWords.filter((w) => w.term.trim() && w.translation.trim());
            if (validNewWords.length > 0) {
                const wRes = await fetch(`/api/sets/${id}/words`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ words: validNewWords }),
                });
                if (!wRes.ok) throw new Error('Failed to add words');
            }

            router.push(`/sets/${id}`);
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to save';
            setError(errorMessage);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Delete this set and all its words? This cannot be undone.')) return;
        await fetch(`/api/sets/${id}`, { method: 'DELETE' });
        router.push('/sets');
    };

    if (loading) {
        return (
            <div className="page-container">
                <div className="skeleton h-8 w-48 mb-4" />
                <div className="skeleton h-12 mb-3" />
                <div className="skeleton h-12" />
            </div>
        );
    }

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
                <h1 className="page-header flex-1">Edit Set</h1>
                <button onClick={handleDelete} className="p-2 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-500">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
                {error && (
                    <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 text-sm">
                        {error}
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-1.5">Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="input-field"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-1.5">Description</label>
                    <input
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="input-field"
                    />
                </div>

                {/* Add more words */}
                <div>
                    <label className="block text-sm font-medium text-surface-600 dark:text-surface-300 mb-3">Add New Words</label>
                    <div className="space-y-3">
                        {newWords.map((word, i) => (
                            <div key={i} className="card p-3 flex gap-2 items-start">
                                <div className="flex-1 space-y-2">
                                    <input
                                        type="text"
                                        value={word.term}
                                        onChange={(e) => {
                                            const updated = [...newWords];
                                            updated[i].term = e.target.value;
                                            setNewWords(updated);
                                        }}
                                        placeholder="Term"
                                        className="input-field !py-2 text-sm"
                                    />
                                    <input
                                        type="text"
                                        value={word.translation}
                                        onChange={(e) => {
                                            const updated = [...newWords];
                                            updated[i].translation = e.target.value;
                                            setNewWords(updated);
                                        }}
                                        placeholder="Translation"
                                        className="input-field !py-2 text-sm"
                                    />
                                </div>
                                {newWords.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => setNewWords(newWords.filter((_, idx) => idx !== i))}
                                        className="p-2 text-surface-400 hover:text-red-500"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={() => setNewWords([...newWords, { term: '', translation: '' }])}
                        className="btn-secondary w-full mt-3 text-sm"
                    >
                        + Add Word
                    </button>
                </div>

                <button type="submit" disabled={saving} className="btn-primary w-full">
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </form>
        </div>
    );
}
