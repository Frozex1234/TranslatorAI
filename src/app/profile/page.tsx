'use client';

import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/components/Providers';

export default function ProfilePage() {
    const { data: session } = useSession();
    const router = useRouter();
    const { theme, toggleTheme } = useTheme();

    if (!session) {
        router.push('/login');
        return null;
    }

    return (
        <div className="page-container">
            <h1 className="page-header mb-6">Profile</h1>

            <div className="glass-card p-6 mb-6 text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-3xl font-bold text-white shadow-xl shadow-primary-500/25">
                    {session.user?.name?.[0]?.toUpperCase() || session.user?.email?.[0]?.toUpperCase() || 'U'}
                </div>
                <h2 className="text-xl font-bold text-surface-900 dark:text-white">
                    {session.user?.name || 'User'}
                </h2>
                <p className="text-sm text-surface-400">{session.user?.email}</p>
            </div>

            <div className="space-y-3">
                <div className="card p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center">
                            {theme === 'dark' ? '🌙' : '☀️'}
                        </div>
                        <span className="font-medium text-surface-900 dark:text-white">Dark Mode</span>
                    </div>
                    <button
                        onClick={toggleTheme}
                        className={`w-12 h-7 rounded-full transition-colors duration-200 relative ${theme === 'dark' ? 'bg-primary-500' : 'bg-surface-300'
                            }`}
                    >
                        <span
                            className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform duration-200 ${theme === 'dark' ? 'translate-x-5' : 'translate-x-0.5'
                                }`}
                        />
                    </button>
                </div>

                <button
                    onClick={() => signOut({ callbackUrl: '/login' })}
                    className="card p-4 flex items-center gap-3 w-full text-left hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors group"
                >
                    <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/50 flex items-center justify-center">
                        <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                        </svg>
                    </div>
                    <span className="font-medium text-red-600 dark:text-red-400">Sign Out</span>
                </button>
            </div>
        </div>
    );
}
