'use client';

import { useState, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { AddToSetModal } from '@/components/AddToSetModal';

export default function ScanPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [image, setImage] = useState<string | null>(null);
    const [extractedText, setExtractedText] = useState('');
    const [translatedText, setTranslatedText] = useState('');
    const [pairs, setPairs] = useState<{ term: string; translation: string }[]>([]);
    const [scanning, setScanning] = useState(false);
    const [translating, setTranslating] = useState(false);
    const [error, setError] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [fromLang, setFromLang] = useState('en');
    const [toLang, setToLang] = useState('uk');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) { setError('Please select an image'); return; }
        if (file.size > 10 * 1024 * 1024) { setError('Image too large (max 10MB)'); return; }
        const reader = new FileReader();
        reader.onloadend = () => { setImage(reader.result as string); setExtractedText(''); setTranslatedText(''); setPairs([]); setError(''); };
        reader.readAsDataURL(file);
    };

    const handleScan = async () => {
        if (!image) return;
        setScanning(true); setError('');
        try {
            const res = await fetch('/api/scan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image, mimeType: 'image/jpeg' }) });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            if (!data.text) setError('No text detected'); else setExtractedText(data.text);
        } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Scan failed'); }
        finally { setScanning(false); }
    };

    const handleTranslate = async () => {
        if (!extractedText) return;
        setTranslating(true); setError('');
        try {
            const res = await fetch('/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: extractedText, from: fromLang, to: toLang }) });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setTranslatedText(data.translatedText); setPairs(data.pairs || []);
        } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Translation failed'); }
        finally { setTranslating(false); }
    };

    const handleAddToSet = async (setId: string, isNew: boolean, newTitle?: string) => {
        if (!session) { router.push('/login'); return; }
        try {
            if (isNew && newTitle) {
                const res = await fetch('/api/sets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: newTitle, language1: fromLang, language2: toLang, words: pairs }) });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error);
                setShowAddModal(false); router.push(`/sets/${data.set.id}`);
            } else {
                const res = await fetch(`/api/sets/${setId}/words`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ words: pairs }) });
                if (!res.ok) throw new Error('Failed to add words');
                setShowAddModal(false); router.push(`/sets/${setId}`);
            }
        } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Failed to save'); }
    };

    const reset = () => { setImage(null); setExtractedText(''); setTranslatedText(''); setPairs([]); setError(''); };

    return (
        <div className="page-container">
            <h1 className="page-header mb-2">AI Photo Scan</h1>
            <p className="text-sm text-surface-400 mb-6">Upload a photo to extract text using AI</p>

            <div onClick={() => fileInputRef.current?.click()} className="glass-card p-8 text-center cursor-pointer border-2 border-dashed border-surface-300 dark:border-surface-600 hover:border-primary-400 transition-colors mb-4">
                {image ? (
                    <img src={image} alt="Uploaded" className="max-h-48 mx-auto rounded-xl object-contain" />
                ) : (
                    <div>
                        <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-primary-50 dark:bg-primary-950/50 flex items-center justify-center">
                            <svg className="w-8 h-8 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" /><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" /></svg>
                        </div>
                        <p className="font-medium text-surface-600 dark:text-surface-300">Tap to upload or take a photo</p>
                        <p className="text-xs text-surface-400 mt-1">JPG, PNG up to 10MB</p>
                    </div>
                )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="hidden" />

            {image && !extractedText && (
                <button onClick={handleScan} disabled={scanning} className="btn-primary w-full mb-4">
                    {scanning ? <span className="flex items-center gap-2"><svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Scanning...</span> : '✨ Extract Text with AI'}
                </button>
            )}

            {error && <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 text-sm">{error}</div>}

            {extractedText && (
                <div className="glass-card p-4 mb-4 animate-fade-in">
                    <h3 className="text-sm font-semibold text-surface-500 mb-2">Extracted Text</h3>
                    <p className="text-surface-900 dark:text-white whitespace-pre-wrap">{extractedText}</p>
                    <div className="flex gap-2 mt-4">
                        <select value={fromLang} onChange={(e) => setFromLang(e.target.value)} className="input-field !py-2 text-sm flex-1">
                            <option value="en">🇬🇧 EN</option><option value="uk">🇺🇦 UK</option><option value="de">🇩🇪 DE</option><option value="fr">🇫🇷 FR</option><option value="es">🇪🇸 ES</option>
                        </select>
                        <span className="flex items-center text-surface-400">→</span>
                        <select value={toLang} onChange={(e) => setToLang(e.target.value)} className="input-field !py-2 text-sm flex-1">
                            <option value="uk">🇺🇦 UK</option><option value="en">🇬🇧 EN</option><option value="de">🇩🇪 DE</option><option value="fr">🇫🇷 FR</option><option value="es">🇪🇸 ES</option>
                        </select>
                    </div>
                    <button onClick={handleTranslate} disabled={translating} className="btn-primary w-full mt-3">
                        {translating ? 'Translating...' : 'Translate Text'}
                    </button>
                </div>
            )}

            {translatedText && (
                <div className="glass-card p-4 mb-4 animate-fade-in">
                    <h3 className="text-sm font-semibold text-surface-500 mb-2">Translation</h3>
                    <p className="text-surface-900 dark:text-white">{translatedText}</p>
                    {session && pairs.length > 0 && (
                        <button onClick={() => setShowAddModal(true)} className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all">
                            + Add to Study Set
                        </button>
                    )}
                </div>
            )}

            {image && <button onClick={reset} className="btn-secondary w-full">Scan Another Photo</button>}

            <AddToSetModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} wordPairs={pairs} onSave={handleAddToSet} />
        </div>
    );
}
