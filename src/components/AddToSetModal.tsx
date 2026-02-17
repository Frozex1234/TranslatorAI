'use client';

import { useState, useEffect } from 'react';
import { Modal } from './Modal';

interface StudySet {
    id: string;
    title: string;
}

interface AddToSetModalProps {
    isOpen: boolean;
    onClose: () => void;
    wordPairs: { term: string; translation: string }[];
    onSave: (setId: string, isNew: boolean, newTitle?: string) => void;
}

export function AddToSetModal({ isOpen, onClose, wordPairs, onSave }: AddToSetModalProps) {
    const [sets, setSets] = useState<StudySet[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSetId, setSelectedSetId] = useState<string>('');
    const [createNew, setCreateNew] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetch('/api/sets')
                .then((res) => res.json())
                .then((data) => {
                    setSets(data.sets || []);
                    setLoading(false);
                })
                .catch(() => setLoading(false));
        }
    }, [isOpen]);

    const handleSave = async () => {
        if (createNew && !newTitle.trim()) return;
        if (!createNew && !selectedSetId) return;

        setSaving(true);
        try {
            onSave(selectedSetId, createNew, newTitle);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add to Study Set">
            <div className="flex flex-col gap-4">
                {/* Preview words */}
                <div>
                    <h3 className="text-sm font-semibold text-surface-500 dark:text-surface-400 mb-2">
                        Words to add ({wordPairs.length})
                    </h3>
                    <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
                        {wordPairs.map((pair, i) => (
                            <div
                                key={i}
                                className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface-50 dark:bg-surface-800/50 text-sm"
                            >
                                <span className="font-medium text-surface-900 dark:text-white">{pair.term}</span>
                                <span className="text-surface-400">→</span>
                                <span className="text-primary-600 dark:text-primary-400">{pair.translation}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <hr className="border-surface-100 dark:border-surface-800" />

                {/* Select set or create new */}
                <div className="flex gap-2">
                    <button
                        onClick={() => setCreateNew(false)}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${!createNew
                                ? 'bg-primary-500 text-white'
                                : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300'
                            }`}
                    >
                        Existing Set
                    </button>
                    <button
                        onClick={() => setCreateNew(true)}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${createNew
                                ? 'bg-primary-500 text-white'
                                : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300'
                            }`}
                    >
                        New Set
                    </button>
                </div>

                {createNew ? (
                    <input
                        type="text"
                        placeholder="Set title..."
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        className="input-field"
                        autoFocus
                    />
                ) : loading ? (
                    <div className="space-y-2">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="skeleton h-12" />
                        ))}
                    </div>
                ) : sets.length === 0 ? (
                    <p className="text-sm text-surface-400 text-center py-4">
                        No sets yet. Create a new one!
                    </p>
                ) : (
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                        {sets.map((set) => (
                            <button
                                key={set.id}
                                onClick={() => setSelectedSetId(set.id)}
                                className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all ${selectedSetId === set.id
                                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/50'
                                        : 'border-surface-200 dark:border-surface-700 hover:border-primary-300 dark:hover:border-primary-600'
                                    }`}
                            >
                                <span className="font-medium text-surface-900 dark:text-white">{set.title}</span>
                            </button>
                        ))}
                    </div>
                )}

                <button
                    onClick={handleSave}
                    disabled={saving || (createNew ? !newTitle.trim() : !selectedSetId)}
                    className="btn-primary w-full mt-2"
                >
                    {saving ? (
                        <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                    ) : (
                        `Add ${wordPairs.length} word${wordPairs.length > 1 ? 's' : ''}`
                    )}
                </button>
            </div>
        </Modal>
    );
}
