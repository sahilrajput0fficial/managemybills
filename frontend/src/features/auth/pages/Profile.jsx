import React, { useState } from 'react';
import { useSelector } from 'react-redux';

const API_BASE = 'http://localhost:3000/api/v1/auth';

const Profile = () => {
    const { user } = useSelector(state => state.auth);
    const userName = user?.name || 'User';
    const userInitial = userName.charAt(0).toUpperCase();
    const userImage = user?.avatarUrl || null;
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        if (newPassword !== confirmPassword) {
            setError('New passwords do not match');
            return;
        }

        if (newPassword.length < 6) {
            setError('New password must be at least 6 characters');
            return;
        }

        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('auth_token');
            const res = await fetch(`${API_BASE}/update-password`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ currentPassword, newPassword }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Failed to update password');
            }

            setMessage('Password updated successfully');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '—';
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    return (
        <main className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
            <header>
                <h1 className="text-3xl font-extrabold mb-2 text-slate-900 dark:text-white">My Profile</h1>
                <p className="text-slate-500 dark:text-slate-400">Manage your account information and security settings.</p>
            </header>

            {/* Account Information Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-8">
                <div className="flex items-center gap-3 mb-6">
                    <span className="material-symbols-outlined text-[#372fa2]">person</span>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Account Information</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Avatar + Name */}
                    <div className="flex items-center gap-4">
                        {userImage ? (
                            <div className="h-16 w-16 rounded-full overflow-hidden border-2 border-[#372fa2]/20">
                                <img src={userImage} alt="User" className="w-full h-full object-cover" />
                            </div>
                        ) : (
                            <div className="h-16 w-16 rounded-full bg-[#372fa2]/10 flex items-center justify-center text-[#372fa2] font-black text-2xl border-2 border-[#372fa2]/20">
                                {userInitial}
                            </div>
                        )}
                        <div>
                            <p className="text-lg font-bold text-slate-900 dark:text-white">{user?.name || 'User'}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email || '—'}</p>
                        </div>
                    </div>

                    {/* Details */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <span className="material-symbols-outlined text-slate-400 text-lg">calendar_today</span>
                            <div>
                                <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">Member Since</p>
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{formatDate(user?.createdAt)}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="material-symbols-outlined text-slate-400 text-lg">mail</span>
                            <div>
                                <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">Email Address</p>
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{user?.email || '—'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Change Password Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-8">
                <div className="flex items-center gap-3 mb-6">
                    <span className="material-symbols-outlined text-[#372fa2]">lock</span>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Change Password</h2>
                </div>

                {message && (
                    <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-500/10 dark:border-emerald-500/20 p-3">
                        <p className="text-sm text-emerald-700 dark:text-emerald-400">{message}</p>
                    </div>
                )}
                {error && (
                    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 dark:bg-red-500/10 dark:border-red-500/20 p-3">
                        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                    </div>
                )}

                <form onSubmit={handlePasswordChange} className="max-w-md space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="currentPassword" className="text-sm font-medium leading-none text-slate-700 dark:text-slate-300">
                            Current Password
                        </label>
                        <input
                            id="currentPassword"
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                            placeholder="Enter current password"
                            className="flex h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 px-3 py-3 text-sm text-slate-900 dark:text-white shadow-sm transition-shadow placeholder:text-slate-400 focus:ring-2 focus:ring-[#372fa2]/10 focus:border-[#372fa2] outline-none"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label htmlFor="newPassword" className="text-sm font-medium leading-none text-slate-700 dark:text-slate-300">
                            New Password
                        </label>
                        <input
                            id="newPassword"
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            minLength={6}
                            placeholder="At least 6 characters"
                            className="flex h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 px-3 py-3 text-sm text-slate-900 dark:text-white shadow-sm transition-shadow placeholder:text-slate-400 focus:ring-2 focus:ring-[#372fa2]/10 focus:border-[#372fa2] outline-none"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label htmlFor="confirmPassword" className="text-sm font-medium leading-none text-slate-700 dark:text-slate-300">
                            Confirm New Password
                        </label>
                        <input
                            id="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            minLength={6}
                            placeholder="Re-enter new password"
                            className="flex h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 px-3 py-3 text-sm text-slate-900 dark:text-white shadow-sm transition-shadow placeholder:text-slate-400 focus:ring-2 focus:ring-[#372fa2]/10 focus:border-[#372fa2] outline-none"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-[#372fa2] text-white hover:bg-[#372fa2]/90 h-10 px-6 py-2 shadow-sm mt-2"
                    >
                        {isSubmitting ? 'Updating...' : 'Update Password'}
                    </button>
                </form>
            </div>
        </main>
    );
};

export default Profile;



